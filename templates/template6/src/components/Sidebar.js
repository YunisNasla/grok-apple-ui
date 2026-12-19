import { html } from 'htm/preact';
import { useState, useRef, useLayoutEffect } from 'preact/hooks';
import { Icon, Avatar, PersonAvatar, StatusLine, StatusDot, statusLine, usePresence, RoomMark } from '../ui.js';
import { ContextMenu } from './ContextMenu.js';
import { ConfirmDelete } from './ConfirmDelete.js';
import { me } from '../data.js';

const isMac = /Mac/.test(navigator.platform);
const MAX_PINS = 3;
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --ease-out in tokens.css
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- FLIP: when tiles or rows come and go, everything else slides from where it was ----
// [data-flip] marks each block that can move. An agent moving between a tile and a row is a
// new block at the other end; its avatar (data-flip="avatar-<id>") flies across and its label fades in.
const rects = (root) => new Map([...root.querySelectorAll('[data-flip]')].map((el) => [el.dataset.flip, el.getBoundingClientRect()]));
const play = (el, frames, duration, delay = 0) =>
  el.animate(frames, { duration, delay, easing: EASE, fill: 'backwards', id: 'flip' });
function move(el, was, now, scale) {
  const dx = was.left - now.left, dy = was.top - now.top, s = scale ? was.width / now.width : 1;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && s === 1) return;
  play(el, [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], 320); // 320ms = --duration
}
function flip(root, before) {
  // Start from wherever things are now, mid-flight included: `before` was read with any running transform.
  root.getAnimations({ subtree: true }).forEach((a) => a.id === 'flip' && a.cancel());
  const after = rects(root);
  const reduce = still();
  for (const el of root.querySelectorAll('[data-flip]')) {
    const key = el.dataset.flip;
    if (key.startsWith('avatar-')) continue; // moves with its tile or row, below
    if (before.has(key)) { if (!reduce) move(el, before.get(key), after.get(key)); continue; }
    const av = el.querySelector('[data-flip^="avatar-"]');
    const from = av && before.get(av.dataset.flip);
    if (!from) { play(el, [{ opacity: 0, transform: reduce ? 'none' : 'scale(0.95)' }, { opacity: 1, transform: 'none' }], 240); continue; }
    if (!reduce) move(av, from, after.get(av.dataset.flip), true);
    // The avatar leads; name, status dot and selection land just behind it.
    el.querySelectorAll('.flip-fade').forEach((f) => play(f, [{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'none' }], 240, 60));
    el.querySelectorAll('.pin-avatar .dot').forEach((d) => play(d, [{ opacity: 0, transform: reduce ? 'none' : 'scale(0.6)' }, { opacity: 1, transform: 'none' }], 200, 180));
    el.querySelectorAll('[aria-current]').forEach((s) => play(s, [{ backgroundColor: 'transparent' }], 240));
  }
}

// ---- Eyes: the hovered agent's Roxie turns to look at the pointer ----
// She looks every way but straight up or down: `gate` is 1 up to 55° off level and fades to 0 at 75°, so in the
// band above or below her she stays at rest, eyes included. She leans toward the pointer's side from her base, and
// her .face slides toward it, up and down too, like a head turning; the pupils look on top of that. Each .pupils group moves in its parent's own units (fit() scales Roxie, Meteor
// tilts her), so the pointer is mapped into that space first. Rest offset (0.19r, 0.29r) is baked into face();
// 0.67r keeps pupils in the whites. Lean, face and pupils share one spring: from rest they ease into tracking,
// trail the pointer a touch, and settle back with a hint of overshoot. Retargets keep their speed, so nothing snaps.
const STIFFNESS = 250, DAMPING = 2 * 0.75 * Math.sqrt(STIFFNESS); // damping ratio 0.75: settles in about 400ms
const LEAN = 7, SLIDE = 1.6, SLIDE_Y = 1; // full turn: degrees of lean, face slide in icon units (of 40); less up/down so the cap bill doesn't swallow her eyes
const springs = new Map(); // element -> { x, y, vx, vy, tx, ty, draw }
let frame = 0, then = 0;
function aim(el, tx, ty, draw) {
  const s = springs.get(el) || { x: 0, y: 0, vx: 0, vy: 0 };
  Object.assign(s, { tx, ty, draw });
  springs.set(el, s);
  frame ||= requestAnimationFrame(step);
}
function step(now) {
  const dt = Math.min(0.032, then ? (now - then) / 1000 : 1 / 60); // a long gap (hidden tab) can't explode the spring
  then = now;
  for (const [el, s] of springs) {
    s.vx += ((s.tx - s.x) * STIFFNESS - s.vx * DAMPING) * dt; s.x += s.vx * dt;
    s.vy += ((s.ty - s.y) * STIFFNESS - s.vy * DAMPING) * dt; s.y += s.vy * dt;
    const home = s.tx === 0 && s.ty === 0 && Math.hypot(s.x, s.y, s.vx, s.vy) < 0.01;
    s.draw(home ? null : s);
    if (home) springs.delete(el);
  }
  frame = springs.size ? requestAnimationFrame(step) : (then = 0);
}
const drawPupils = (p) => (s) => { p.style.translate = s ? `${s.x}px ${s.y}px` : ''; };
const drawTurn = (svg) => (s) => {
  svg.querySelector('.lean').style.rotate = s ? `${s.x * LEAN}deg` : '';
  svg.querySelectorAll('.face').forEach((f) => { f.style.translate = s ? `${s.x * SLIDE}px ${s.y * SLIDE_Y}px` : ''; });
};
let watching = null;
function rest(svg) {
  if (!svg) return;
  aim(svg, 0, 0, drawTurn(svg));
  svg.querySelectorAll('.pupils').forEach((p) => aim(p, 0, 0, drawPupils(p)));
}
function lookAt(e) {
  const svg = e.pointerType === 'mouse' && !still() ? e.target.closest('.pin, .agent-row')?.querySelector('svg.avatar') : null;
  if (svg !== watching) { rest(watching); watching = svg; }
  if (!svg) return;
  const box = svg.getBoundingClientRect();
  const sx = e.clientX - (box.left + box.width / 2), sy = e.clientY - (box.top + box.height / 2);
  const t = Math.min(1, Math.max(0, (75 - Math.atan2(Math.abs(sy), Math.abs(sx)) * 180 / Math.PI) / 20));
  const gate = t * t * (3 - 2 * t); // smoothstep: 1 up to 55° off level, 0 from 75°
  const dist = Math.hypot(sx, sy) || 1, reach = Math.min(1, dist / 24) * gate / dist; // 24px: no flip-flop over her middle
  aim(svg, sx * reach, sy * reach, drawTurn(svg));
  for (const p of svg.querySelectorAll('.pupils')) {
    const m = p.parentNode.getScreenCTM();
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const pb = p.getBBox(), r = +p.firstElementChild.getAttribute('r');
    const dx = at.x - (pb.x + pb.width / 2), dy = at.y - (pb.y + pb.height / 2);
    const d = Math.hypot(dx, dy) || 1, near = 12 / Math.hypot(m.a, m.b); // 12px, in these units
    const k = 0.67 * r * Math.min(1, d / near);
    // `gate` blends from rest (0, 0) to the full look, so the eyes give up exactly as the body does.
    aim(p, gate * ((dx / d) * k - 0.19 * r), gate * ((dy / d) * k - 0.29 * r), drawPupils(p));
  }
}
const stopLooking = () => { rest(watching); watching = null; };

// Below 860px the sidebar becomes an icon rail (see app.css); `title` keeps every row named there.
export function Sidebar({ agents, rooms, view, theme, actions }) {
  const on = (kind, id) => view.kind === kind && view.id === id;
  const failed = agents.filter((a) => a.status === 'failed').length;
  const pinned = agents.filter((a) => a.pinned).sort((a, b) => a.pinned - b.pinned);
  const rest = agents.filter((a) => !a.pinned);
  const go = (next) => (e) => { e.preventDefault(); actions.open(next); };

  const scroll = useRef(null);
  const shot = useRef({ key: null, rects: null });
  const layoutKey = [pinned, rest, rooms].map((list) => list.map((x) => x.id).join()).join('|');
  // Read the old layout here, during render: the DOM has not been patched yet. Only list changes trigger it.
  if (shot.current.key !== null && shot.current.key !== layoutKey && scroll.current) shot.current.rects = rects(scroll.current);
  shot.current.key = layoutKey;
  useLayoutEffect(() => {
    if (shot.current.rects) { flip(scroll.current, shot.current.rects); shot.current.rects = null; }
  }, [layoutKey]);

  // Agents and rooms share one menu and one delete confirmation. `kind` is 'agent' or 'room'.
  const [menu, setMenu] = useState(null); // { kind, item, x, y, kb, from }
  const [doomed, setDoomed] = useState(null); // { kind, item } waiting on the delete confirmation
  const pop = usePresence(false, 100); // 100ms = .menu[data-closing] in app.css
  const openMenu = (kind, item) => (e) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    // The keyboard menu key has no pointer position: anchor to the row instead.
    const kb = !(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
    setMenu({ kind, item, from: e.currentTarget, kb, x: kb ? r.left + 12 : e.clientX, y: kb ? r.bottom - 4 : e.clientY, n: (menu?.n || 0) + 1 });
    pop.show();
  };
  const closeMenu = (refocus) => { pop.hide(); if (refocus === true) menu.from.focus(); };
  // Act first, then fade the menu out, so nothing waits on the exit.
  const pick = (fn) => () => { fn(); pop.hide(); };
  const linkOf = (kind, id) => scroll.current?.querySelector(kind === 'room'
    ? `[data-flip="room-${id}"] a` : `[data-flip="pin-${id}"] a, [data-flip="row-${id}"] a`);
  // The row leaves first, then the list closes the gap (flip above).
  const remove = ({ kind, item }) => {
    const block = linkOf(kind, item.id)?.closest('li');
    const done = () => {
      (kind === 'room' ? actions.removeRoom : actions.remove)(item.id);
      scroll.current?.querySelector('[data-flip="activity"]').focus();
    };
    if (!block) return done();
    block.style.pointerEvents = 'none';
    block.animate([{ opacity: 0, transform: still() ? 'none' : 'scale(0.96)' }], { duration: 160, easing: EASE, fill: 'forwards' }).finished.then(done, done);
  };
  const menuItems = ({ kind, item: a }) => {
    if (kind === 'room') return [
      { label: 'Edit room', icon: 'pencil', run: pick(() => actions.editRoom(a)) },
      'sep',
      { label: 'Delete room', icon: 'trash-2', danger: true, run: pick(() => setDoomed({ kind, item: a })) },
    ];
    const full = !a.pinned && pinned.length >= MAX_PINS;
    return [
      { label: a.pinned ? 'Unpin' : 'Pin', icon: a.pinned ? 'pin-off' : 'pin', disabled: full, hint: full && `${MAX_PINS} max`,
        run: pick(() => { actions.togglePin(a.id); requestAnimationFrame(() => linkOf(kind, a.id)?.focus()); }) },
      { label: 'Edit agent', icon: 'pencil', run: pick(() => actions.edit(a)) },
      'sep',
      { label: 'Delete agent', icon: 'trash-2', danger: true, run: pick(() => setDoomed({ kind, item: a })) },
    ];
  };

  return html`
    <nav class="sidebar" aria-label="Rooms and agents">
      <button class="search-field" onClick=${actions.openPalette} title="Search or jump to">
        <${Icon} name="search" size=${14} />
        <span class="rail-hide">Search or jump to</span>
        <kbd class="rail-hide">${isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      <div class="side-scroll" ref=${scroll} onPointerMove=${lookAt} onPointerLeave=${stopLooking}>
        ${pinned.length > 0 && html`
          <ul class="pinned" role="list" aria-label="Pinned agents" style=${{ '--n': pinned.length }}>
            ${pinned.map((a) => html`
              <li key=${a.id} data-flip=${'pin-' + a.id}>
                <a class="pin" href="#" data-tint=${a.tint} aria-current=${on('agent', a.id) ? 'page' : null} title=${`${a.name} · ${statusLine(a)}`}
                  onClick=${go({ kind: 'agent', id: a.id })} onContextMenu=${openMenu('agent', a)}>
                  <span class="pin-avatar" data-flip=${'avatar-' + a.id}><${Avatar} agent=${a} size=${48} /><${StatusDot} status=${a.status} /></span>
                  <span class="pin-name flip-fade">${a.name}</span>
                  <span class="sr-only">, ${statusLine(a)}</span>
                </a>
              </li>`)}
          </ul>`}

        <a class="side-row" href="#" data-flip="activity" aria-current=${view.kind === 'activity' ? 'page' : null} title="Activity" onClick=${go({ kind: 'activity' })}>
          <span class="side-icon"><${Icon} name="activity" /></span>
          <span class="side-name">Activity</span>
          ${failed > 0 && html`<span class="side-meta" data-tone="danger">${failed} failed</span>`}
        </a>

        <div class="side-head" data-flip="rooms-head">
          <h2>Rooms</h2>
          <button class="icon-btn small" onClick=${actions.createRoom} aria-label="New room" title="New room"><${Icon} name="plus" size=${16} /></button>
        </div>
        <ul role="list">
          ${rooms.map((r) => html`
            <li key=${r.id} data-flip=${'room-' + r.id}>
              <a class="side-row" href="#" aria-current=${on('room', r.id) ? 'page' : null} title=${r.name}
                onClick=${go({ kind: 'room', id: r.id })} onContextMenu=${openMenu('room', r)}>
                <${RoomMark} room=${r} />
                <span class="side-name">${r.name}</span>
              </a>
            </li>`)}
        </ul>

        <div class="side-head" data-flip="agents-head">
          <h2>Agents</h2>
          <button class="icon-btn small" onClick=${actions.create} aria-label="New agent" title="New agent"><${Icon} name="plus" size=${16} /></button>
        </div>
        <ul role="list">
          ${rest.map((a) => html`
            <li key=${a.id} data-flip=${'row-' + a.id}>
              <a class="side-row agent-row" href="#" aria-current=${on('agent', a.id) ? 'page' : null} title=${a.name}
                onClick=${go({ kind: 'agent', id: a.id })} onContextMenu=${openMenu('agent', a)}>
                <span class="row-avatar" data-flip=${'avatar-' + a.id}><${Avatar} agent=${a} size=${32} /></span>
                <span class="side-text flip-fade">
                  <span class="side-name">${a.name}</span>
                  <${StatusLine} agent=${a} short />
                </span>
              </a>
            </li>`)}
        </ul>
      </div>

      <div class="side-foot">
        <${PersonAvatar} person=${me} size=${24} />
        <span class="side-name">${me.name}</span>
        <button class="icon-btn small" onClick=${actions.toggleTheme}
          aria-label=${theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          title=${theme === 'light' ? 'Dark theme' : 'Light theme'}>
          <${Icon} name=${theme === 'light' ? 'moon' : 'sun'} size=${14} />
        </button>
      </div>

      ${pop.open && menu && html`<${ContextMenu} key=${menu.n} x=${menu.x} y=${menu.y} kb=${menu.kb} label=${menu.item.name}
        items=${menuItems(menu)} closing=${pop.closing} onClose=${closeMenu} />`}
      ${doomed && html`<${ConfirmDelete} name=${doomed.item.name}
        art=${doomed.kind === 'room'
          ? html`<${RoomMark} room=${doomed.item} cls="huge" size=${24} />`
          : html`<${Avatar} agent=${doomed.item} size=${48} />`}
        body=${doomed.kind === 'room'
          ? 'Its conversation goes away for everyone in it. You can\'t undo this.'
          : 'It stops running and leaves its rooms. You can\'t undo this.'}
        onConfirm=${() => { setDoomed(null); remove(doomed); }}
        onClose=${() => { setDoomed(null); requestAnimationFrame(() => linkOf(doomed.kind, doomed.item.id)?.focus()); }} />`}
    </nav>`;
}
