import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Icon, Avatar, statusShort, RoomMark } from '../ui.js';

export function CommandBar({ agents, rooms, theme, actions, onClose, closing }) {
  const ref = useRef(null);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);

  useEffect(() => { ref.current.showModal(); }, []);

  const all = [
    ...agents.map((a) => ({ group: 'Agents', label: a.name, meta: statusShort(a), agent: a, run: () => actions.open({ kind: 'agent', id: a.id }) })),
    ...rooms.map((r) => ({ group: 'Rooms', label: r.name, room: r, run: () => actions.open({ kind: 'room', id: r.id }) })),
    { group: 'Actions', label: 'Open activity', icon: 'activity', run: () => actions.open({ kind: 'activity' }) },
    { group: 'Actions', label: 'Manage agents', icon: 'settings-2', run: () => actions.open({ kind: 'manager' }) },
    { group: 'Actions', label: 'New agent', icon: 'plus', run: actions.newAgent },
    { group: 'Actions', label: 'New room', icon: 'plus', run: actions.createRoom },
    { group: 'Actions', label: theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme', icon: theme === 'light' ? 'moon' : 'sun', run: actions.toggleTheme },
  ];
  const needle = q.trim().toLowerCase();
  const items = needle ? all.filter((i) => i.label.toLowerCase().includes(needle)) : all;
  // Act first, then fade out, so navigation never waits on the exit.
  const pick = (i) => { i.run(); onClose(); };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); pick(items[sel]); }
  };

  useEffect(() => {
    ref.current.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  let lastGroup = null;
  return html`
    <dialog class="palette" ref=${ref} aria-label="Search or jump to" data-closing=${closing || null}
      onCancel=${(e) => { e.preventDefault(); onClose(); }}
      onClick=${(e) => { if (e.target === ref.current) onClose(); }}>
      <div class="palette-input">
        <${Icon} name="search" />
        <input autofocus value=${q} placeholder="Search agents, rooms and actions" role="combobox"
          aria-expanded="true" aria-controls="palette-list" aria-activedescendant=${items[sel] ? 'opt-' + sel : null}
          onInput=${(e) => { setQ(e.currentTarget.value); setSel(0); }} onKeyDown=${onKey} />
      </div>
      <ul class="palette-list" id="palette-list" role="listbox" aria-label="Results">
        ${items.length === 0 && html`<li class="palette-empty" role="presentation">No matches for “${q.trim()}”</li>`}
        ${items.map((i, n) => {
          const head = i.group !== lastGroup ? (lastGroup = i.group) : null;
          return html`
            ${head && html`<li class="palette-group" role="presentation">${head}</li>`}
            <li id=${'opt-' + n} role="option" aria-selected=${n === sel} class="palette-item"
              onMouseMove=${() => n !== sel && setSel(n)} onClick=${() => pick(i)}>
              ${i.agent ? html`<${Avatar} agent=${i.agent} size=${22} />` : i.room ? html`<${RoomMark} />` : html`<span class="side-icon"><${Icon} name=${i.icon} /></span>`}
              <span>${i.label}</span>
              ${i.meta && html`<span class="side-meta">${i.meta}</span>`}
            </li>`;
        })}
      </ul>
    </dialog>`;
}
