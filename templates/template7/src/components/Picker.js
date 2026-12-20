import { html } from 'htm/preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Icon, Avatar, usePresence, formatTime } from '../ui.js';
import { AGENT_ICONS, TINTS } from '../agent-icons.js';

// App-drawn dropdowns, so they look the same on macOS and Windows. The popup is a manual popover: the top layer puts it
// above the modal sheet and out of reach of the sheet body's scroll clipping. Its shell is the right-click .menu.
export function usePopup({ matchWidth, onOpen }) {
  const pop = usePresence(false, 100); // 100ms = .menu[data-closing] in app.css
  const trigger = useRef(null), panel = useRef(null);
  const shown = pop.open && !pop.closing;
  const close = (refocus) => { pop.hide(); if (refocus) trigger.current.focus(); };

  useLayoutEffect(() => {
    if (!shown) return;
    const el = panel.current;
    if (!el.matches(':popover-open')) el.showPopover();
    const t = trigger.current.getBoundingClientRect();
    if (matchWidth) el.style.minWidth = `${t.width}px`;
    const r = el.getBoundingClientRect();
    // Below the field; above it when there's no room, growing from the edge that touches the field.
    const up = t.bottom + 6 + r.height > innerHeight - 8 && t.top - 6 - r.height > 8;
    const left = Math.max(8, Math.min(t.left, innerWidth - 8 - r.width));
    el.style.left = `${left}px`;
    el.style.top = `${up ? t.top - 6 - r.height : t.bottom + 6}px`;
    el.style.transformOrigin = `${t.left + t.width / 2 - left}px ${up ? '100%' : '0'}`; // grows out of the trigger
    onOpen(el);

    const away = (e) => { if (!el.contains(e.target) && !trigger.current.contains(e.target)) close(); };
    const scrolled = (e) => { if (!el.contains(e.target)) close(); }; // scrolling a time column keeps it open
    const quit = () => close();
    addEventListener('pointerdown', away, true);
    addEventListener('scroll', scrolled, true);
    addEventListener('resize', quit);
    addEventListener('blur', quit);
    return () => {
      removeEventListener('pointerdown', away, true);
      removeEventListener('scroll', scrolled, true);
      removeEventListener('resize', quit);
      removeEventListener('blur', quit);
    };
  }, [shown]);

  // Escape closes only the popup: stopping it here keeps the sheet's dialog open.
  const panelKeys = (e, own) => {
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); close(true); }
    else own(e);
  };
  const triggerKeys = (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pop.show(); } };
  return { ...pop, shown, trigger, panel, close, panelKeys, triggerKeys };
}

const Trigger = ({ p, id, disabled, popup, icon, children }) => html`
  <button type="button" id=${id} class="picker-trigger" ref=${p.trigger} disabled=${disabled}
    aria-haspopup=${popup} aria-expanded=${p.shown} onClick=${p.toggle} onKeyDown=${p.triggerKeys}>
    <span>${children}</span><${Icon} name=${icon} size=${16} />
  </button>`;

// options: [[value, label], …]. The highlight follows the pointer and the arrow keys alike, as in the right-click menu.
export function Select({ id, label, value, options, onChange, disabled }) {
  const p = usePopup({ matchWidth: true, onOpen: (el) => el.querySelector('[aria-selected="true"]').focus() });
  const pick = (v) => { onChange(v); p.close(true); };
  const keys = (e) => {
    const all = [...p.panel.current.querySelectorAll('[role="option"]')];
    const i = all.indexOf(document.activeElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, to))].focus(); }
    else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); pick(options[i][0]); }
  };
  return html`
    <${Trigger} p=${p} id=${id} disabled=${disabled} popup="listbox" icon="chevron-down">${options.find(([v]) => v === value)?.[1]}<//>
    ${p.open && html`
      <div class="menu picker-pop" popover="manual" ref=${p.panel} role="listbox" aria-label=${label}
        data-closing=${p.closing || null} onKeyDown=${(e) => p.panelKeys(e, keys)}>
        ${options.map(([v, text]) => html`
          <div class="menu-item" role="option" tabindex="-1" aria-selected=${v === value}
            onPointerMove=${(e) => e.currentTarget.focus()} onClick=${() => pick(v)}>
            <span class="picker-check">${v === value && html`<${Icon} name="check" size=${16} />`}</span><span>${text}</span>
          </div>`)}
      </div>`}`;
}

const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const toHHMM = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // 12 first, so each column reads in time order
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

// Hour, minute and AM/PM columns. Any minute of the day, limited to min…max (minutes since midnight): choices that
// can't land inside are greyed out, and a switch that would still leave the range (flipping AM/PM) is clamped to it.
export function TimePicker({ id, label, value, min = 0, max = 1439, onChange, disabled }) {
  const p = usePopup({ matchWidth: false, onOpen: (el) => {
    for (const col of el.querySelectorAll('.time-col')) { // each column opens with its value in the middle
      const s = col.querySelector('[aria-selected="true"]');
      col.scrollTop = s.offsetTop - (col.clientHeight - s.offsetHeight) / 2;
    }
    el.querySelector('[aria-selected="true"]').focus({ preventScroll: true });
  } });
  const t = toMin(value), h24 = Math.floor(t / 60), m = t % 60, pm = h24 >= 12;
  const set = (H, M) => onChange(toHHMM(Math.max(min, Math.min(max, H * 60 + M))));
  const out = (from, to) => to < min || from > max; // a span of minutes entirely outside the range

  const cols = [
    { name: 'Hour', opts: HOURS.map((h) => {
      const H = (h % 12) + (pm ? 12 : 0);
      return { text: h, on: H === h24, off: out(H * 60, H * 60 + 59), pick: () => set(H, m) };
    }) },
    { name: 'Minute', opts: MINUTES.map((mm) => ({
      text: String(mm).padStart(2, '0'), on: mm === m, off: out(h24 * 60 + mm, h24 * 60 + mm), pick: () => set(h24, mm) })) },
    { name: 'AM or PM', opts: [['AM', 0], ['PM', 12]].map(([text, base]) => ({
      text, on: pm === !!base, off: out(base * 60, base * 60 + 719), pick: () => set((h24 % 12) + base, m) })) },
  ];

  const keys = (e) => {
    const opt = document.activeElement.closest('[role="option"]');
    if (!opt) return;
    const col = opt.parentElement, all = [...p.panel.current.querySelectorAll('.time-col')], ci = all.indexOf(col);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const live = [...col.querySelectorAll('[role="option"]:not([aria-disabled="true"])')];
      const next = live[live.indexOf(opt) + (e.key === 'ArrowDown' ? 1 : -1)];
      if (next) { next.click(); next.focus(); }
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      all[ci + (e.key === 'ArrowRight' ? 1 : -1)]?.querySelector('[aria-selected="true"]').focus();
    } else if (e.key === 'Enter') { e.preventDefault(); p.close(true); }
  };

  return html`
    <${Trigger} p=${p} id=${id} disabled=${disabled} popup="dialog" icon="clock">${formatTime(value)}<//>
    ${p.open && html`
      <div class="menu picker-pop time-pop" popover="manual" ref=${p.panel} role="dialog" aria-label=${label}
        data-closing=${p.closing || null} onKeyDown=${(e) => p.panelKeys(e, keys)}>
        <div class="time-cols">
          ${cols.map((c) => html`
            <div class="time-col" role="listbox" aria-label=${c.name} data-scroll=${c.opts.length > 2 || null}>
              ${c.opts.map((o) => html`
                <div class="time-opt" role="option" tabindex=${o.off ? null : -1} aria-selected=${o.on} aria-disabled=${o.off}
                  onClick=${() => !o.off && o.pick()}>${o.text}</div>`)}
            </div>`)}
        </div>
      </div>`}`;
}

// The pencil badge on an agent's Roxie or a room's tile: an icon pool and a tint, in a popover.
// Agents pass nothing extra (the Roxie pool); rooms pass ROOM_ICONS and draw each as a Lucide icon.
// Tab moves between the icon and color rows, so only Escape, a click outside or tabbing out of it closes it.
const roxie = (id, tint) => html`<${Avatar} agent=${{ icon: id, tint }} size=${52} />`;
export function IconPicker({ agent, onChange, icons = AGENT_ICONS.map((i) => [i.id, i.label]), renderIcon = roxie }) {
  // Icons animate only once you pick one, so the preselected icon stays still when the picker opens.
  const [picked, setPicked] = useState(false);
  const p = usePopup({ matchWidth: false, onOpen: (el) => el.querySelector('input:checked').focus() });
  const keys = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); p.close(true); } };
  const left = (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) p.close(); };
  return html`
    <button type="button" class="avatar-badge" ref=${p.trigger} aria-label="Change icon and color"
      aria-haspopup="dialog" aria-expanded=${p.shown} onClick=${p.toggle} onKeyDown=${p.triggerKeys}><${Icon} name="pencil" size=${14} /></button>
    ${p.open && html`
      <div class="menu picker-pop icon-pop" popover="manual" ref=${p.panel} role="dialog" aria-label="Icon and color"
        data-closing=${p.closing || null} onKeyDown=${keys} onFocusOut=${left}>
        <div class="appearance" data-tint=${agent.tint}>
          <div class="icon-grid" role="radiogroup" aria-label="Icon" data-picked=${picked || null}>
            ${icons.map(([id, label]) => html`
              <label class="icon-choice" title=${label}>
                <input type="radio" name="icon" value=${id} checked=${agent.icon === id} onChange=${() => { onChange({ icon: id }); setPicked(true); }} />
                ${renderIcon(id, agent.tint)}
                <span class="sr-only">${label}</span>
              </label>`)}
          </div>
          <div class="tint-row" role="radiogroup" aria-label="Color">
            ${TINTS.map((t) => html`
              <label class="tint-choice" title=${t}>
                <input type="radio" name="tint" value=${t} checked=${agent.tint === t} onChange=${() => onChange({ tint: t })} />
                <span data-tint=${t}></span><span class="sr-only">${t === 'ink' ? 'Black or white' : t}</span>
              </label>`)}
          </div>
        </div>
      </div>`}`;
}
