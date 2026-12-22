import { html } from 'htm/preact';
import { useRef, useEffect } from 'preact/hooks';
import { Icon, Avatar, lookToward, lookAway, PersonAvatar, RoomMark, formatTime, isManual, scheduleLabel } from '../ui.js';
import { me, FREQUENCIES, M365, M365_ACCESS, SOURCES } from '../data.js';

export function Details({ agent, room, agents, actions, closing }) {
  return html`
    <aside class="details" aria-label="Details" data-closing=${closing || null}>
      <h2 class="sr-only">Details</h2>
      ${agent ? html`<${AgentDetails} agent=${agent} actions=${actions} />` : html`<${RoomDetails} room=${room} agents=${agents} actions=${actions} />`}
    </aside>`;
}

function AgentDetails({ agent: a, actions }) {
  const paused = a.status === 'paused' || a.wasPaused; // wasPaused: a manual run on a paused agent
  // Microsoft 365 services first (with their access, worded as in the Edit sheet), then company sources, in catalogue order.
  const sources = [...M365.filter((m) => a.m365?.[m.id]).map((m) => ({ ...m, icon: 'cloud', access: M365_ACCESS.find(([k]) => k === a.m365[m.id])?.[1] })), ...SOURCES.filter((s) => a.sources.includes(s.id))];
  // Roxie turns toward the pointer anywhere in a band as tall as her and nearly as wide as the panel.
  const zone = useRef(null);
  const roxie = () => zone.current?.querySelector('svg.avatar');
  // The panel can close while she's turned. Hold her now: by unmount the ref is already cleared.
  useEffect(() => { const svg = roxie(); return () => lookAway(svg); }, []);
  return html`
    <div class="details-body">
      <div class="identity" data-tint=${a.tint}>
        <div class="avatar-zone" ref=${zone} onPointerMove=${(e) => lookToward(roxie(), e)} onPointerLeave=${() => lookAway(roxie())}>
          <button type="button" class="avatar-hit has-tip" aria-label="Edit agent" onClick=${() => actions.edit(a)}>
            <${Avatar} agent=${a} size=${72} />
            <span class="avatar-pencil" aria-hidden="true"><${Icon} name="pencil" size=${20} /></span>
            <span class="tip" aria-hidden="true">Edit agent</span>
          </button>
        </div>
        <h3>${a.name}</h3>
        <p class="description">${a.description}</p>
      </div>

      ${a.status === 'failed' && a.error && html`<div class="notice" role="alert"><${Icon} name="circle-alert" /><p>${a.error}</p></div>`}

      <section>
        <h4 class="group-title">Schedule</h4>
        <div class="group">
          ${isManual(a) ? html`<div class="muted">None yet</div>` : html`
            <label class="routine">
              <${Icon} name="clock" />
              <span class="toggle-text">
                <span>${scheduleLabel(a)} · ${FREQUENCIES.find(([m]) => m === a.every)[1]}</span>
                <span class="routine-sub" id="routine-sub" key=${paused ? 'paused' : a.from + a.until}>${paused ? 'Paused' : `${formatTime(a.from)} – ${formatTime(a.until)}`}</span>
              </span>
              <input type="checkbox" role="switch" class="switch" checked=${!paused} aria-label="Run on schedule" aria-describedby="routine-sub"
                onChange=${(e) => (e.currentTarget.checked ? actions.resume(a.id) : actions.pause(a.id))} />
            </label>`}
        </div>
      </section>

      <section>
        <h4 class="group-title">Data sources</h4>
        <ul class="group" role="list">
          ${sources.length === 0 && html`<li class="muted">None yet</li>`}
          ${sources.map((s) => html`<li><${Icon} name=${s.icon} />${s.name}${s.access && html`<span class="muted push">${s.access}</span>`}</li>`)}
        </ul>
      </section>

      ${a.folders?.length > 0 && html`
        <section>
          <h4 class="group-title">Files & folders</h4>
          <ul class="group folders" role="list">
            ${a.folders.map((f) => html`<li key=${f.path} title=${f.path}><${Icon} name="folder" />${f.name}<span class="muted push">${f.access === 'write' ? 'Read and write' : 'Read only'}</span></li>`)}
          </ul>
        </section>`}

      <section>
        <h4 class="group-title">Instructions</h4>
        <p class="group instructions">${a.instructions || 'No instructions yet.'}</p>
      </section>
    </div>`;
}

function RoomDetails({ room, agents, actions }) {
  const member = (id) => (id === 'me' ? { ...me, name: me.name + ' (you)' } : agents.find((a) => a.id === id));
  return html`
    <div class="details-body">
      <div class="identity">
        <button type="button" class="avatar-hit has-tip" aria-label="Edit room" onClick=${() => actions.editRoom(room)}>
          <${RoomMark} cls="huge" size=${24} />
          <span class="avatar-pencil" aria-hidden="true"><${Icon} name="pencil" size=${20} /></span>
          <span class="tip" aria-hidden="true">Edit room</span>
        </button>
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
