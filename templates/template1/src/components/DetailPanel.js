import { html } from 'htm/preact';
import { Icon } from '../icons.js';
import { MemberAvatar } from './Avatar.js';
import { active, isRoom, panelOpen, editing, toggleRoutine, findAgent } from '../state.js';
import { me } from '../data.js';

/** What the agent worked on last, newest first (the latest item is set in medium weight). Board data (Jira) lists the in-progress ticket first. */
function Recent({ agent }) {
  const peek = agent.peek || [];
  const items = peek.cols ? [...(peek.cols[1]?.[1] || []), ...(peek.cols[0]?.[1] || []), ...(peek.cols[2]?.[1] || [])] : peek;
  const label = agent.status === 'running' ? 'Working now' : agent.status === 'paused' ? 'Paused' : null;
  return html`<section class="panel-section">
    <h3>Recent${label && html`<span class="muted"> · ${label}</span>`}</h3>
    ${items.length === 0
      ? html`<p class="panel-empty">No activity yet.</p>`
      : html`<ul class="recent">${items.slice(0, 5).map((t, i) => html`<li class=${i === 0 ? 'is-latest' : ''}>
          <span class="recent-text">${t}</span>${i === 0 && html`<span class="sr-only"> (latest)</span>`}
        </li>`)}</ul>`}
  </section>`;
}

function AgentDetails({ a }) {
  return html`
    <${Recent} agent=${a} />
    <section class="panel-section">
      <h3>Routines</h3>
      ${a.routines.length === 0 && html`<p class="panel-empty">No routines yet. Add one to run ${a.name} on a schedule.</p>`}
      <ul class="routines">
        ${a.routines.map((r) => html`<li class=${`routine ${r.on ? '' : 'is-off'}`}>
          <span class="routine-icon"><${Icon} name=${r.on ? 'clock' : 'pause'} size=${16} /></span>
          <span class="routine-body"><span class="routine-title">${r.title}</span><span class="routine-when">${r.on ? r.when : 'Paused'}</span></span>
          <input type="checkbox" class="toggle toggle-xs toggle-primary" checked=${r.on} aria-label=${`${r.title} ${r.on ? 'on' : 'off'}`}
            onChange=${() => toggleRoutine(a.id, r.id)} />
        </li>`)}
      </ul>
    </section>
    <section class="panel-section">
      <h3>Data sources</h3>
      ${a.sources.filter((s) => s.on).length === 0 && html`<p class="panel-empty">No data sources connected.</p>`}
      <ul class="sources">
        ${a.sources.filter((s) => s.on).map((s) => html`<li><${Icon} name=${s.kind === 'folder' ? 'folder-simple' : 'plugs'} size=${16} />${s.label}</li>`)}
      </ul>
    </section>
    <section class="panel-section">
      <h3>Instructions</h3>
      <p class="instructions">${a.instructions || html`<span class="muted">No instructions yet.</span>`}</p>
    </section>
    <button class="btn btn-sm btn-block panel-edit" onClick=${() => (editing.value = true)}><${Icon} name="pencil-simple" size=${16} />Edit agent</button>`;
}

function RoomDetails({ r }) {
  return html`<section class="panel-section">
    <h3>Members</h3>
    <ul class="members">
      <li><${MemberAvatar} id=${me.name} size="md" /><span>${me.name} <span class="muted">(you)</span></span></li>
      ${r.members.map((id) => html`<li><${MemberAvatar} id=${id} size="md" /><span>${findAgent(id)?.name || id}${findAgent(id) && html` <span class="muted">· agent</span>`}</span></li>`)}
    </ul>
  </section>`;
}

export function DetailPanel() {
  const c = active.value;
  const room = isRoom.value;
  return html`<aside class=${`panel ${panelOpen.value ? 'is-open' : ''}`} data-theme="space-pane" aria-label="Details" inert=${!panelOpen.value}>
    <div class="panel-inner">
      <header class="panel-head">
        <h2>${room ? 'Room' : 'Agent'} details</h2>
        <button class="btn btn-ghost btn-square btn-sm" aria-label="Close details" onClick=${() => (panelOpen.value = false)}><${Icon} name="x" /></button>
      </header>
      <div class="panel-scroll">${room ? html`<${RoomDetails} r=${c} />` : html`<${AgentDetails} a=${c} />`}</div>
    </div>
  </aside>`;
}
