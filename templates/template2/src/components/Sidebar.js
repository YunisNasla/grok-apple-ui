import { html } from 'htm/preact';
import { Icon, AgentTile, PersonAvatar, StatusLine } from '../ui.js';
import { me } from '../data.js';

const isMac = /Mac/.test(navigator.platform);

export function Sidebar({ agents, rooms, view, theme, actions }) {
  const on = (kind, id) => view.kind === kind && view.id === id;
  const needsYou = agents.filter((a) => a.status === 'failed').length;

  return html`
    <nav class="sidebar" aria-label="Agents and rooms">
      <button class="search-field" onClick=${actions.openPalette}>
        <${Icon} name="search" size=${14} />
        <span>Search or jump to</span>
        <kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>

      <div class="side-scroll">
        <a class="side-row" href="#" aria-current=${view.kind === 'activity' ? 'page' : null}
          onClick=${(e) => { e.preventDefault(); actions.open({ kind: 'activity' }); }}>
          <span class="side-icon"><${Icon} name="activity" /></span>
          <span class="side-name">Activity</span>
          ${needsYou > 0 && html`<span class="side-meta" data-tone="danger">${needsYou} failed</span>`}
        </a>

        <div class="side-head">
          <h2>Agents</h2>
          <button class="icon-btn small" onClick=${actions.create} aria-label="New agent" title="New agent"><${Icon} name="plus" size=${14} /></button>
        </div>
        <ul role="list">
          ${agents.map((a) => html`
            <li key=${a.id}>
              <a class="side-row agent-row" href="#" aria-current=${on('agent', a.id) ? 'page' : null}
                onClick=${(e) => { e.preventDefault(); actions.open({ kind: 'agent', id: a.id }); }}>
                <${AgentTile} agent=${a} size=${28} />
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
              <a class="side-row" href="#" aria-current=${on('room', r.id) ? 'page' : null}
                onClick=${(e) => { e.preventDefault(); actions.open({ kind: 'room', id: r.id }); }}>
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
