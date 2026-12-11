import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Icon, AgentTile, PersonAvatar, StatusLine } from '../ui.js';
import { me, people } from '../data.js';

export function Conversation({ agent, room, agents, messages, typing, detailsOpen, actions }) {
  const key = agent ? agent.id : 'room:' + room.id;
  const name = agent ? agent.name : room.name;
  const scroller = useRef(null);
  const [ready, setReady] = useState(false);

  // Only messages that arrive after the first paint animate in.
  useEffect(() => { requestAnimationFrame(() => setReady(true)); }, []);
  useEffect(() => {
    const el = scroller.current;
    el.scrollTo({ top: el.scrollHeight, behavior: ready ? 'smooth' : 'instant' });
  }, [messages.length, typing]);

  const sender = (id) => (id === 'me' ? me : people[id] || agents.find((a) => a.id === id));

  return html`
    <div class="conversation">
      <div class="thread" ref=${scroller} data-ready=${ready}>
        <header class="toolbar">
          <button class="icon-btn nav-toggle" onClick=${actions.toggleNav} aria-label="Show agents and rooms"><${Icon} name="panel-left" /></button>
          ${agent ? html`<${AgentTile} agent=${agent} size=${28} />` : html`<span class="side-icon big"><${Icon} name="hash" /></span>`}
          <div class="toolbar-title">
            <h1>${name}</h1>
            ${agent
              ? html`<${StatusLine} agent=${agent} live />`
              : html`<p class="status-line">${room.members.map((m) => { const s = sender(m); return s.icon ? s.name : s.name.split(' ')[0]; }).join(', ')}</p>`}
          </div>
          <div class="toolbar-actions">
            <button class="btn secondary" onClick=${actions.toggleDetails} aria-pressed=${detailsOpen}><${Icon} name="panel-right" size=${14} /><span class="btn-label">Details</span></button>
            ${agent && (agent.status === 'running'
              ? html`<button key="stop" class="btn secondary swap" onClick=${() => actions.stop(agent.id)}><${Icon} name="square" size=${14} />Stop</button>`
              : html`<button key="run" class="btn primary swap" onClick=${() => actions.runNow(agent.id)}><${Icon} name="play" size=${14} />Run now</button>`)}
          </div>
        </header>

        <ol class="messages" role="list" aria-label="Messages">
          ${messages.map((m, i) => html`<${Message} key=${i} m=${m} sender=${m.from && sender(m.from)} agent=${agent} actions=${actions} />`)}
          ${typing === key && html`<li class="typing" aria-live="polite">${name} is writing</li>`}
        </ol>
      </div>
      <${Composer} key=${key} name=${name} isRoom=${!agent} onSend=${(text) => actions.send(key, text)} />
    </div>`;
}

function Message({ m, sender, agent, actions }) {
  if (m.day) return html`<li class="day">${m.day}</li>`;
  if (m.event) return html`<li class="event">${m.event}</li>`;
  if (m.from === 'me') return html`<li class="msg mine"><p class="bubble">${m.text}</p><span class="sr-only">sent ${m.at}</span></li>`;
  const isAgent = !!sender.icon;
  return html`
    <li class="msg">
      ${isAgent ? html`<${AgentTile} agent=${sender} size=${28} />` : html`<${PersonAvatar} person=${sender} size=${28} />`}
      <div class="msg-body">
        <p class="msg-who">${sender.name}<time>${m.at}</time></p>
        ${m.error
          ? html`<div class="notice" role="alert"><${Icon} name="circle-alert" /><p>${m.text}</p>
              ${agent && agent.status !== 'running' && html`<button class="btn secondary small" onClick=${() => actions.runNow(agent.id)}>Run again</button>`}</div>`
          : html`<p>${m.text}</p>`}
        ${m.card && html`
          <section class="result-card" aria-label=${m.card.title}>
            <h3>${m.card.title}</h3>
            <dl>${m.card.rows.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
          </section>`}
      </div>
    </li>`;
}

function Composer({ name, isRoom, onSend }) {
  const [text, setText] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
  };
  return html`
    <form class="composer" onSubmit=${submit}>
      <div class="composer-box">
        <label class="sr-only" for="composer-input">Message ${name}</label>
        <textarea id="composer-input" rows="1" placeholder="Message ${name}" value=${text}
          onInput=${(e) => setText(e.currentTarget.value)}
          onKeyDown=${(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) submit(e); }}></textarea>
        <button class="send" type="submit" disabled=${!text.trim()} aria-label="Send"><${Icon} name="arrow-up" size=${16} /></button>
      </div>
      <p class="composer-note">${isRoom ? 'Everyone in this room sees your message' : 'Runs on Luna, on this laptop'}</p>
    </form>`;
}
