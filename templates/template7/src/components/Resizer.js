import { html } from 'htm/preact';
import { useRef, useEffect } from 'preact/hooks';

// Drag the sidebar's or Details' border to resize it (WAI-ARIA window splitter). Grok Bot's limits: the sidebar runs
// 240–440 and snaps to the 96px icon rail below 168; Details runs from 330 to half of what the sidebar leaves, so the
// chat is never narrower than it. That cap lives in tokens.css too, so window resizes and sidebar drags squeeze Details
// and give it back without any script. Widths last for the visit: every load starts at the tokens' 300 / 352.
const root = document.documentElement;
export const RAIL = 96;
const MIN = 240, MAX = 440, SNAP = (RAIL + MIN) / 2, DETAILS_MIN = 330;
const narrow = matchMedia('(max-width: 860px)'); // the window forces the rail (app.css)
const PROP = { sidebar: '--sidebar-pref', details: '--details-pref' };

const pref = (side) => parseFloat(root.style.getPropertyValue(PROP[side]));
const syncRail = () => root.toggleAttribute('data-rail', narrow.matches || pref('sidebar') === RAIL);
['sa4-sidebar-width', 'sa4-details-width'].forEach((k) => localStorage.removeItem(k)); // widths saved by an earlier build
syncRail();
narrow.addEventListener('change', syncRail);

const widthOf = (sel) => document.querySelector(sel)?.getBoundingClientRect().width ?? 0;
const cap = () => Math.max(DETAILS_MIN, (innerWidth - widthOf('.sidebar')) / 2);
let snapTimer;

// One drag at a time, app-wide. Only the handle starts it; the window hears the rest, so every way a drag can stop
// (release or cancel anywhere, the window losing focus, a move with no button held after a release we never heard,
// the handle unmounting) clears data-resizing and its ↔ cursor (app.css).
let active = null; // { owner, listeners }
function endDrag() {
  if (!active) return;
  for (const [type, fn, capture] of active.listeners) removeEventListener(type, fn, capture);
  active = null;
  delete root.dataset.resizing;
}

export function Resizer({ side }) {
  const ref = useRef();
  const token = useRef({}); // this handle, to end its own drag if it unmounts mid-drag
  useEffect(() => () => { if (active?.owner === token) endDrag(); }, []);
  const isSide = side === 'sidebar';
  const width = () => widthOf(isSide ? '.sidebar' : '.details');
  const sync = () => {
    ref.current.setAttribute('aria-valuenow', Math.round(width()));
    if (!isSide) ref.current.setAttribute('aria-valuemax', Math.round(cap()));
  };
  const set = (w) => {
    w = Math.round(isSide ? (w < SNAP ? RAIL : Math.min(MAX, Math.max(MIN, w))) : Math.min(cap(), Math.max(DETAILS_MIN, w)));
    root.style.setProperty(PROP[side], w + 'px');
    if (isSide && (w === RAIL) !== root.hasAttribute('data-rail')) {
      // The snap eases like the window's rail switch: the .app grid transition runs for this one change (app.css).
      root.dataset.snap = '';
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => delete root.dataset.snap, 240); // 240ms = .app transition
      syncRail();
    }
    ref.current?.setAttribute('aria-valuenow', w);
    if (!isSide) ref.current?.setAttribute('aria-valuemax', Math.round(cap()));
  };

  const down = (e) => {
    if (active || e.button !== 0) return; // one pointer at a time
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const id = e.pointerId, x = e.clientX, w0 = width();
    const move = (m) => {
      if (m.pointerId !== id) return;
      if (!(m.buttons & 1)) return endDrag(); // released where we couldn't hear it (outside the window)
      set(w0 + (isSide ? m.clientX - x : x - m.clientX));
    };
    const end = (u) => { if (u.pointerId === id) endDrag(); };
    active = { owner: token, listeners: [['pointermove', move, true], ['pointerup', end, true], ['pointercancel', end, true], ['blur', endDrag, false]] };
    for (const [type, fn, capture] of active.listeners) addEventListener(type, fn, capture);
    root.dataset.resizing = '';
  };
  const key = (e) => {
    const step = { ArrowLeft: -16, ArrowRight: 16 }[e.key];
    if (!step || active) return;
    e.preventDefault();
    let w = width() + (isSide ? step : -step);
    if (isSide) w = step < 0 ? (w < MIN ? RAIL : w) : Math.max(w, MIN); // one press leaves or enters the rail
    // Keyboard steps land at once (no grid easing); a rail snap still eases.
    root.dataset.resizing = '';
    set(w);
    document.body.offsetHeight; // apply the new width now, while the transition is off
    requestAnimationFrame(() => delete root.dataset.resizing);
  };

  return html`
    <div class="resizer" data-side=${side} ref=${ref} role="separator" aria-orientation="vertical" tabindex="0"
      aria-label=${isSide ? 'Resize sidebar' : 'Resize details'}
      aria-valuemin=${isSide ? RAIL : DETAILS_MIN} aria-valuemax=${isSide ? MAX : null} aria-valuenow=${isSide ? 300 : 352}
      onPointerDown=${down} onKeyDown=${key} onFocus=${sync} />`;
}
