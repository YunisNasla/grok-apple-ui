import { html } from 'htm/preact';
import { useState } from 'preact/hooks';
import { Icon, AgentTile } from '../ui.js';

const FILTERS = [
  ['all', 'All', () => true],
  ['needs', 'Needs you', (i) => i.needsYou],
  ['failed', 'Failed', (i) => i.failed],
];
const EMPTY = {
  needs: ['Nothing needs you', 'Results that ask for a reply or a decision show up here.'],
  failed: ['No failed runs', 'When a run fails, it shows up here with the reason.'],
  all: ['No results yet', 'Each agent posts its results here after a run.'],
};

export function Activity({ agents, items, actions }) {
  const [filter, setFilter] = useState('all');
  const keep = FILTERS.find((f) => f[0] === filter)[2];
  const shown = items.filter((i) => keep(i) && agents.some((a) => a.id === i.agent));
  const days = [...new Set(shown.map((i) => i.day))];

  return html`
    <div class="conversation">
      <div class="thread">
        <header class="toolbar">
          <button class="icon-btn nav-toggle" onClick=${actions.toggleNav} aria-label="Show agents and rooms"><${Icon} name="panel-left" /></button>
          <div class="toolbar-title"><h1>Activity</h1><p class="status-line">Results from all your agents</p></div>
          <div class="segmented" role="radiogroup" aria-label="Filter results"
            style=${{ '--i': FILTERS.findIndex((f) => f[0] === filter), '--n': FILTERS.length }}>
            ${FILTERS.map(([id, label]) => html`
              <button role="radio" aria-checked=${filter === id} onClick=${() => setFilter(id)}>${label}</button>`)}
          </div>
        </header>

        <div class="activity">
          ${shown.length === 0 && html`
            <div class="empty"><h2>${EMPTY[filter][0]}</h2><p>${EMPTY[filter][1]}</p></div>`}
          ${days.map((day) => html`
            <section key=${day} aria-label=${day}>
              <h2 class="group-title">${day}</h2>
              <ul class="group" role="list">
                ${shown.filter((i) => i.day === day).map((i) => {
                  const a = agents.find((x) => x.id === i.agent);
                  return html`<li key=${i.id}>
                    <button class="activity-row" onClick=${() => actions.open({ kind: 'agent', id: a.id })}>
                      <${AgentTile} agent=${a} size=${32} />
                      <span class="activity-text">
                        <span class="activity-agent">${a.name}</span>
                        <span class="activity-title" data-tone=${i.failed ? 'danger' : null}>${i.title}</span>
                      </span>
                      ${i.needsYou && html`<span class="tag">Needs you</span>`}
                      ${i.failed && html`<span class="tag" data-tone="danger">Failed</span>`}
                      <time>${i.at}</time>
                    </button>
                  </li>`;
                })}
              </ul>
            </section>`)}
        </div>
      </div>
    </div>`;
}
