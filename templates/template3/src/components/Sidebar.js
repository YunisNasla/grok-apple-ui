import { useState } from 'preact/hooks';
import { html } from 'htm/preact';
import { Avatar } from '../agent-icons.js';
import { Icon } from '../icons.js';

const preview = (thread = []) => [...thread].reverse().find((m) => m.from === 'agent')?.text.split('\n')[0] || '';

export function Sidebar({ agents, threads, active, me, onOpen, onCreate }) {
  const [query, setQuery] = useState(null); // null = search closed
  const q = (query || '').trim().toLowerCase();
  const shown = agents.filter((a) => a.name.toLowerCase().includes(q));
  const pinned = shown.filter((a) => a.pinned).slice(0, 3);
  const rest = shown.filter((a) => !pinned.includes(a));

  return html`
    <aside class="sidebar">
      <div class="side-top">
        ${query !== null
          ? html`<input class="search" type="search" placeholder="Search agents" aria-label="Search agents" value=${query} ref=${(el) => el && el.focus()}
              onInput=${(e) => setQuery(e.target.value)} onKeyDown=${(e) => e.key === 'Escape' && setQuery(null)} />`
          : html`<button class="round" title="Search agents" aria-label="Search agents" onClick=${() => setQuery('')}><${Icon} name="search" /></button>`}
        <button class="round" title="New agent" aria-label="New agent" onClick=${onCreate}><${Icon} name="plus" /></button>
      </div>

      <nav class="agents" aria-label="Agents">
        ${pinned.length > 0 && html`<div class="pinned">
          ${pinned.map((a) => html`
            <button class="tile" aria-current=${a.id === active} onClick=${() => onOpen(a.id)}>
              <${Avatar} agent=${a} size=${56} />
              <span class="tile-name">${a.name}</span>
            </button>`)}
        </div>`}
        ${rest.map((a) => html`
          <button class="row" aria-current=${a.id === active} onClick=${() => onOpen(a.id)}>
            <${Avatar} agent=${a} size=${40} />
            <span class="row-text">
              <span class="row-name">${a.name}</span>
              <span class="row-preview">${preview(threads[a.id])}</span>
            </span>
          </button>`)}
        ${shown.length === 0 && html`<p class="empty">No agents match “${query}”.</p>`}
      </nav>

      <div class="me">
        <span class="initials" aria-hidden="true">${me.initials}</span>
        <span class="me-name">${me.name}</span>
      </div>
    </aside>`;
}
