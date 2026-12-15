import { html } from 'htm/preact';
import { Icon, Avatar, PersonAvatar, StatusLine, formatTime } from '../ui.js';
import { me, people } from '../data.js';

export function Details({ agent, room, agents, actions, closing }) {
  return html`
    <aside class="details" aria-label="Details" data-closing=${closing || null}>
      <div class="details-head">
        <h2 class="sr-only">Details</h2>
        <button class="icon-btn" onClick=${actions.toggleDetails} aria-label="Hide details"><${Icon} name="x" /></button>
      </div>
      ${agent ? html`<${AgentDetails} agent=${agent} actions=${actions} />` : html`<${RoomDetails} room=${room} agents=${agents} />`}
    </aside>`;
}

function AgentDetails({ agent: a, actions }) {
  return html`
    <div class="details-body">
      <div class="identity">
        <${Avatar} agent=${a} size=${56} />
        <h3>${a.name}</h3>
        <${StatusLine} agent=${a} />
        <p class="description">${a.description}</p>
      </div>

      ${a.status === 'failed' && a.error && html`<div class="notice" role="alert"><${Icon} name="circle-alert" /><p>${a.error}</p></div>`}

      <div class="details-actions">
        ${a.status === 'paused'
          ? html`<button class="btn secondary" onClick=${() => actions.resume(a.id)}><${Icon} name="play" size=${14} />Resume</button>`
          : html`<button class="btn secondary" onClick=${() => actions.pause(a.id)}
              title=${a.status === 'running' ? 'Stops this run and skips scheduled runs until you resume' : 'Skips scheduled runs until you resume'}><${Icon} name="pause" size=${14} />Pause</button>`}
        <button class="btn secondary" onClick=${() => actions.edit(a)}><${Icon} name="pencil" size=${14} />Edit</button>
      </div>

      <section>
        <h4 class="group-title">Schedule</h4>
        <dl class="group">
          <div><dt>Repeats</dt><dd>${a.schedule}</dd></div>
          ${a.schedule !== 'Only when I run it' && html`<div><dt>Time</dt><dd>${formatTime(a.time)}</dd></div>`}
          ${a.next && html`<div><dt>Next run</dt><dd>${a.next}</dd></div>`}
        </dl>
      </section>

      <section>
        <h4 class="group-title">Data sources</h4>
        <ul class="group" role="list">
          ${a.sources.length === 0 && html`<li class="muted">None yet</li>`}
          ${a.sources.map((s) => html`<li><${Icon} name=${s === 'Documents folder' ? 'folder' : s === 'Calendar' ? 'calendar' : s === 'Telemetry archive' ? 'database' : 'message-circle'} />${s}</li>`)}
        </ul>
      </section>

      <section>
        <h4 class="group-title">Instructions</h4>
        <p class="group instructions">${a.instructions || 'No instructions yet.'}</p>
      </section>

      <section>
        <h4 class="group-title">Recent runs</h4>
        <dl class="group">
          ${a.runs.length === 0 && html`<div><dt class="muted">No runs yet</dt></div>`}
          ${a.runs.map(([when, result]) => html`<div><dt>${when}</dt><dd data-tone=${result === 'Failed' ? 'danger' : null}>${result}</dd></div>`)}
        </dl>
      </section>
    </div>`;
}

function RoomDetails({ room, agents }) {
  const member = (id) => (id === 'me' ? { ...me, name: me.name + ' (you)' } : people[id] || agents.find((a) => a.id === id));
  return html`
    <div class="details-body">
      <div class="identity">
        <span class="side-icon huge"><${Icon} name="users" size=${24} /></span>
        <h3>${room.name}</h3>
        <p class="description">${room.members.length} members</p>
      </div>
      <section>
        <h4 class="group-title">Members</h4>
        <ul class="group" role="list">
          ${room.members.map((id) => {
            const m = member(id);
            return html`<li>${m.icon ? html`<${Avatar} agent=${m} size=${24} />` : html`<${PersonAvatar} person=${m} size=${24} />`}${m.name}${m.icon && html`<span class="muted push">Agent</span>`}</li>`;
          })}
        </ul>
      </section>
    </div>`;
}
