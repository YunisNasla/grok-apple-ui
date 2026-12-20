import { html } from 'htm/preact';
import { useRef, useEffect } from 'preact/hooks';
import { Icon, Avatar, lookToward, lookAway, PersonAvatar, RoomMark, StatusLine, formatTime, stopTitle, isManual, scheduleLabel } from '../ui.js';
import { me, FREQUENCIES, M365, SOURCES } from '../data.js';

export function Details({ agent, room, agents, actions, closing }) {
  return html`
    <aside class="details" aria-label="Details" data-closing=${closing || null}>
      <h2 class="sr-only">Details</h2>
      ${agent ? html`<${AgentDetails} agent=${agent} actions=${actions} />` : html`<${RoomDetails} room=${room} agents=${agents} />`}
    </aside>`;
}

function AgentDetails({ agent: a, actions }) {
  const paused = a.status === 'paused' || a.wasPaused; // wasPaused: a manual run on a paused agent
  // Microsoft 365 services first, then company sources, in catalogue order.
  const sources = [...M365.filter((m) => a.m365?.[m.id]).map((m) => ({ ...m, icon: 'cloud' })), ...SOURCES.filter((s) => a.sources.includes(s.id))];
  // Roxie turns toward the pointer anywhere in a band as tall as her and nearly as wide as the panel.
  const zone = useRef(null);
  const roxie = () => zone.current?.querySelector('svg.avatar');
  // The panel can close while she's turned. Hold her now: by unmount the ref is already cleared.
  useEffect(() => { const svg = roxie(); return () => lookAway(svg); }, []);
  return html`
    <div class="details-body">
      <div class="identity" data-tint=${a.tint}>
        <div class="avatar-zone" ref=${zone} onPointerMove=${(e) => lookToward(roxie(), e)} onPointerLeave=${() => lookAway(roxie())}>
          <${Avatar} agent=${a} size=${72} />
        </div>
        <h3>${a.name}</h3>
        <${StatusLine} agent=${a} />
        <p class="description">${a.description}</p>
      </div>

      ${a.status === 'failed' && a.error && html`<div class="notice" role="alert"><${Icon} name="circle-alert" /><p>${a.error}</p></div>`}

      <div class="details-actions">
        ${a.status === 'running'
          ? html`<button key="stop" class="btn secondary swap" onClick=${() => actions.stop(a.id)} title=${stopTitle(a)}><${Icon} name="square" size=${14} />Stop</button>`
          : a.status === 'paused'
          ? html`<button key="resume" class="btn secondary swap" onClick=${() => actions.resume(a.id)}><${Icon} name="play" size=${14} />Resume</button>`
          : html`<button key="pause" class="btn secondary swap" onClick=${() => actions.pause(a.id)}
              title="Skips scheduled runs until you resume"><${Icon} name="pause" size=${14} />Pause</button>`}
        <button class="btn secondary" onClick=${() => actions.edit(a)}><${Icon} name="pencil" size=${14} />Edit</button>
      </div>

      <section>
        <h4 class="group-title schedule-title" key=${paused ? 'paused' : 'on'} data-tone=${paused ? 'danger' : null}>${paused ? 'Schedule paused' : 'Schedule'}</h4>
        <dl class="group">
          ${isManual(a) ? html`<div><dt>Repeats</dt><dd>Only when you start it</dd></div>` : html`
            <div><dt>Days</dt><dd class="swap-value" key=${scheduleLabel(a)}>${scheduleLabel(a)}</dd></div>
            <div><dt>How often</dt><dd class="swap-value" key=${a.every}>${FREQUENCIES.find(([m]) => m === a.every)[1]}</dd></div>
            <div><dt>Window</dt><dd class="swap-value" key=${a.from + a.until}>${formatTime(a.from)} – ${formatTime(a.until)}</dd></div>`}
          ${a.next && html`<div class="next-row"><dt>Next run</dt><dd>${a.next}</dd></div>`}
        </dl>
      </section>

      <section>
        <h4 class="group-title">Data sources</h4>
        <ul class="group" role="list">
          ${sources.length === 0 && html`<li class="muted">None yet</li>`}
          ${sources.map((s) => html`<li><${Icon} name=${s.icon} />${s.name}</li>`)}
        </ul>
      </section>

      <section>
        <h4 class="group-title">Instructions</h4>
        <p class="group instructions">${a.instructions || 'No instructions yet.'}</p>
      </section>

      <section>
        <h4 class="group-title">Recent runs</h4>
        <dl class="group runs">
          ${a.runs.length === 0 && html`<div><dt class="muted">No runs yet</dt></div>`}
          ${a.runs.map(([when, result]) => html`<div><dt>${when}</dt><dd data-tone=${result === 'Failed' ? 'danger' : null}>${result}</dd></div>`)}
        </dl>
      </section>
    </div>`;
}

function RoomDetails({ room, agents }) {
  const member = (id) => (id === 'me' ? { ...me, name: me.name + ' (you)' } : agents.find((a) => a.id === id));
  return html`
    <div class="details-body">
      <div class="identity">
        <${RoomMark} room=${room} cls="huge" size=${24} />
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
