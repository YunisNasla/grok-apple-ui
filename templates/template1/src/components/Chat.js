import { html } from 'htm/preact';
import { useEffect, useRef } from 'preact/hooks';
import { Icon } from '../icons.js';
import { AgentTile, MemberAvatar, RoomTile } from './Avatar.js';
import { Composer } from './Composer.js';
import { active, isRoom, panelOpen, thinking, send, runNow, findAgent, fmtTime } from '../state.js';

const STATUS = { running: 'Running now', paused: 'Paused', idle: null };

function nextRun(agent) {
  const r = agent.routines.find((x) => x.on);
  return r ? `Next: ${r.title.toLowerCase()}, ${r.when.charAt(0).toLowerCase() + r.when.slice(1)}` : 'No routines scheduled';
}

function Header() {
  const c = active.value;
  const room = isRoom.value;
  return html`<header class="chat-head">
    ${room ? html`<${RoomTile} room=${c} />` : html`<${AgentTile} agent=${c} size="md" />`}
    <div class="chat-title">
      <h1>${c.name}</h1>
      <p>${room ? `${c.members.length + 1} members` : STATUS[c.status] || nextRun(c)}</p>
    </div>
    <div class="chat-actions">
      ${!room && html`<button class="btn btn-ghost btn-sm" disabled=${c.status === 'running'} onClick=${() => runNow(c.id)}>
        ${c.status === 'running' ? html`<span class="loading loading-spinner loading-xs" />Running` : html`<${Icon} name="play" size=${16} />Run now`}
      </button>`}
      <button class=${`btn btn-ghost btn-square btn-sm ${panelOpen.value ? 'btn-active' : ''}`}
        aria-label=${panelOpen.value ? 'Hide details' : 'Show details'} aria-pressed=${panelOpen.value}
        onClick=${() => (panelOpen.value = !panelOpen.value)}>
        <${Icon} name=${panelOpen.value ? 'sidebar-simple-fill' : 'sidebar-simple'} class="flip-x" />
      </button>
    </div>
  </header>`;
}

function FileCard({ file }) {
  return html`<div class="file-card">
    <span class="file-icon"><${Icon} name="file-pdf" size=${22} /></span>
    <span class="file-body"><span class="file-name">${file.name}</span><span class="file-meta">${file.meta}</span></span>
    <button class="btn btn-ghost btn-square btn-sm" aria-label=${`Download ${file.name}`}><${Icon} name="download-simple" /></button>
  </div>`;
}

function Message({ m, prev, room }) {
  const mine = m.from === 'user';
  const grouped = prev && prev.from === m.from && m.time - prev.time < 5 * 60_000;
  const sender = room && !mine && !grouped;
  const who = findAgent(m.from)?.name || m.from;
  return html`<div class=${`msg ${mine ? 'is-mine' : 'is-theirs'} ${grouped ? 'is-grouped' : ''} ${m.fresh ? 'is-fresh' : ''}`}>
    ${room && !mine && html`<span class="msg-avatar">${!grouped && html`<${MemberAvatar} id=${m.from} size="xs" />`}</span>`}
    <div class="msg-stack">
      ${sender && html`<span class="msg-sender">${who}</span>`}
      ${m.text && html`<div class=${`bubble ${m.streaming ? 'is-streaming' : ''}`}>${m.text}</div>`}
      ${m.file && html`<${FileCard} file=${m.file} />`}
    </div>
  </div>`;
}

function Thread() {
  const c = active.value;
  const end = useRef();
  const last = c.thread.at(-1);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [c.id, c.thread.length, last?.text, thinking.value]);
  return html`<div class="thread" role="log" aria-live="polite" aria-label=${`Conversation with ${c.name}`}>
    ${c.thread[0] && html`<p class="day-mark">${fmtTime(c.thread[0].time)}</p>`}
    ${c.thread.map((m, i) => html`<${Message} key=${m.id} m=${m} prev=${c.thread[i - 1]} room=${isRoom.value} />`)}
    ${thinking.value === c.id && html`<div class="msg is-theirs is-fresh"><div class="bubble bubble-thinking" aria-label="Thinking"><span class="loading loading-dots loading-sm" /></div></div>`}
    <div ref=${end} />
  </div>`;
}

function EmptyState() {
  const a = active.value;
  return html`<div class="empty">
    <${AgentTile} agent=${a} size="lg" />
    <h2>${a.name}</h2>
    <p class="empty-desc">${a.desc || 'Send a message to give this agent its first task.'}</p>
    <p class="empty-meta">
      ${a.sources.filter((s) => s.on).map((s) => html`<span class="chip"><${Icon} name=${s.kind === 'folder' ? 'folder-simple' : 'plugs'} size=${14} />${s.label}</span>`)}
    </p>
    ${a.suggestions.length > 0 && html`<ul class="suggestions" aria-label="Suggested requests">
      ${a.suggestions.map((s) => html`<li><button class="suggestion" onClick=${() => send(s)}>${s}<${Icon} name="arrow-up" size=${14} /></button></li>`)}
    </ul>`}
  </div>`;
}

export function Chat() {
  const c = active.value;
  const empty = c.thread.length === 0 && thinking.value !== c.id;
  return html`<main class="chat">
    <${Header} />
    <div class="chat-scroll">
      <div class="column">${empty ? html`<${EmptyState} />` : html`<${Thread} />`}</div>
    </div>
    <div class="column composer-wrap"><${Composer} name=${c.name} /></div>
  </main>`;
}
