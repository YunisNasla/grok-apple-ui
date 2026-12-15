import { html } from 'htm/preact';
import { Icon, Avatar, PersonAvatar, StatusLine, StatusDot, statusLine } from '../ui.js';
import { me } from '../data.js';

const isMac = /Mac/.test(navigator.platform);

// Below 860px the sidebar becomes an icon rail (see app.css); `title` keeps every row named there.
export function Sidebar({ agents, rooms, view, theme, actions }) {
  const on = (kind, id) => view.kind === kind && view.id === id;
  const failed = agents.filter((a) => a.status === 'failed').length;
  const pinned = agents.filter((a) => a.pinned).slice(0, 3);
  const rest = agents.filter((a) => !pinned.includes(a));
  const go = (next) => (e) => { e.preventDefault(); actions.open(next); };

  return html`
    <nav class="sidebar" aria-label="Agents and rooms">
      <button class="search-field" onClick=${actions.openPalette} title="Search or jump to">
        <${Icon} name="search" size=${14} />
        <span class="rail-hide">Search or jump to</span>
        <kbd class="rail-hide">${isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      <div class="side-scroll">
        ${pinned.length > 0 && html`
          <ul class="pinned" role="list" aria-label="Pinned agents">
            ${pinned.map((a) => html`
              <li key=${a.id}>
                <a class="pin" href="#" aria-current=${on('agent', a.id) ? 'page' : null} title=${`${a.name} · ${statusLine(a)}`} onClick=${go({ kind: 'agent', id: a.id })}>
                  <span class="pin-avatar"><${Avatar} agent=${a} size=${48} /><${StatusDot} status=${a.status} /></span>
                  <span class="pin-name">${a.name}</span>
                  <span class="sr-only">, ${statusLine(a)}</span>
                </a>
              </li>`)}
          </ul>`}

        <a class="side-row" href="#" aria-current=${view.kind === 'activity' ? 'page' : null} title="Activity" onClick=${go({ kind: 'activity' })}>
          <span class="side-icon"><${Icon} name="activity" /></span>
          <span class="side-name">Activity</span>
          ${failed > 0 && html`<span class="side-meta" data-tone="danger">${failed} failed</span>`}
        </a>

        <div class="side-head">
          <h2>Agents</h2>
          <button class="icon-btn small" onClick=${actions.create} aria-label="New agent" title="New agent"><${Icon} name="plus" size=${14} /></button>
        </div>
        <ul role="list">
          ${rest.map((a) => html`
            <li key=${a.id}>
              <a class="side-row agent-row" href="#" aria-current=${on('agent', a.id) ? 'page' : null} title=${a.name} onClick=${go({ kind: 'agent', id: a.id })}>
                <${Avatar} agent=${a} size=${32} />
                <span class="side-text">
                  <span class="side-name">${a.name}</span>
                  <${StatusLine} agent=${a} short />
                </span>
              </a>
            </li>`)}
        </ul>

        <div class="side-head"><h2>Rooms</h2></div>
        <ul role="list">
          ${rooms.map((r) => html`
            <li key=${r.id}>
              <a class="side-row" href="#" aria-current=${on('room', r.id) ? 'page' : null} title=${r.name} onClick=${go({ kind: 'room', id: r.id })}>
                <span class="side-icon"><${Icon} name="hash" /></span>
                <span class="side-name">${r.name}</span>
                ${r.unread > 0 && html`<span class="side-meta count" aria-label="${r.unread} unread">${r.unread}</span>`}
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
    </nav>`;
}
