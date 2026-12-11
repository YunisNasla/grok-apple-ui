import { html } from 'htm/preact';
import { Icon } from '../icons.js';
import { AgentTile } from './Avatar.js';
import { agents, select, lastTime, fmtTime } from '../state.js';

/** Latest result from every agent, newest first. */
export function Activity() {
  const items = agents.value.filter((a) => a.thread.some((m) => m.from !== 'user')).sort((a, b) => lastTime(b) - lastTime(a));
  return html`<main class="chat">
    <header class="chat-head">
      <span class="row-icon"><${Icon} name="tray" size=${20} /></span>
      <div class="chat-title"><h1>Activity</h1><p>What your agents did lately</p></div>
    </header>
    <div class="chat-scroll"><div class="column">
      <ul class="activity">
        ${items.map((a) => {
          const m = a.thread.findLast((x) => x.from !== 'user');
          return html`<li><button class="activity-item" onClick=${() => select(a.id)}>
            <${AgentTile} agent=${a} size="sm" />
            <span class="activity-body">
              <span class="row-top"><span class="row-name">${a.name}</span><time class="row-time">${fmtTime(m.time)}</time></span>
              <span class="activity-text">${m.text}</span>
            </span>
            ${a.unread > 0 && html`<span class="unread" aria-label="Unread" />`}
          </button></li>`;
        })}
      </ul>
    </div></div>
  </main>`;
}
