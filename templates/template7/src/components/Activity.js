import { html } from 'htm/preact';
import { useState } from 'preact/hooks';
import { Avatar, itemState } from '../ui.js';

const FILTERS = [
  ['all', 'All', () => true],
  ['needs', 'Awaiting approval', (state) => state === 'awaiting'],
  ['failed', 'Failed', (state) => state === 'failed'],
];
// Tag by itemState: [label, data-tone].
const TAGS = {
  awaiting: ['Awaiting approval'],
  approved: ['Approved', 'success'],
  connected: ['Connected', 'success'],
  denied: ['Denied', 'muted'],
  failed: ['Failed', 'danger'],
};
const EMPTY = {
  needs: ['Nothing awaiting approval', 'Results that ask for a reply or a decision show up here.'],
  failed: ['No failed runs', 'When a run fails, it shows up here with the reason.'],
  all: ['No results yet', 'Each agent posts its results here after a run.'],
};

export function Activity({ agents, items, threads, actions }) {
  const [filter, setFilter] = useState('all');
  const keep = FILTERS.find((f) => f[0] === filter)[2];
  const shown = items.filter((i) => keep(itemState(i, threads)) && agents.some((a) => a.id === i.agent));
  const days = [...new Set(shown.map((i) => i.day))];

  return html`
    <div class="conversation">
      <div class="thread">
        <header class="toolbar">
          <div class="segmented" role="radiogroup" aria-label="Filter results"
            style=${{ '--i': FILTERS.findIndex((f) => f[0] === filter), '--n': FILTERS.length }}>
            ${FILTERS.map(([id, label]) => html`
              <button role="radio" aria-checked=${filter === id} onClick=${() => setFilter(id)}>${label}</button>`)}
          </div>
        </header>

        <div class="activity">
          <div class="page-head"><h1>Activity</h1><p class="description">Results from all your agents</p></div>
          ${shown.length === 0 && html`
            <div class="empty"><h2>${EMPTY[filter][0]}</h2><p>${EMPTY[filter][1]}</p></div>`}
          ${days.map((day) => html`
            <section key=${day} aria-label=${day}>
              <h2 class="group-title">${day}</h2>
              <ul class="group" role="list">
                ${shown.filter((i) => i.day === day).map((i) => {
                  const a = agents.find((x) => x.id === i.agent);
                  const state = itemState(i, threads);
                  const [label, tone] = TAGS[state] ?? [];
                  return html`<li key=${i.id}>
                    <button class="activity-row" onClick=${() => actions.open({ kind: 'agent', id: a.id, item: i.id })}>
                      <span class="activity-avatar"><${Avatar} agent=${a} size=${32} />${i.unread && html`<span class="dot"><span class="sr-only">New</span></span>`}</span>
                      <span class="activity-text">
                        <span class="activity-agent">${a.name}</span>
                        <span class="activity-title" data-tone=${state === 'failed' ? 'danger' : null}>${i.title}</span>
                      </span>
                      ${label && html`<span class="tag" data-tone=${tone}>${label}</span>`}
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
