import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Icon, Avatar, PersonAvatar, StatusLine, stopTitle } from '../ui.js';
import { me, people } from '../data.js';

export function Conversation({ agent, room, agents, messages, typing, detailsOpen, actions }) {
  const key = agent ? agent.id : 'room:' + room.id;
  const name = agent ? agent.name : room.name;
  const scroller = useRef(null);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  // Only messages that arrive after the first paint animate in.
  useEffect(() => { requestAnimationFrame(() => setReady(true)); }, []);
  useEffect(() => {
    const el = scroller.current;
    el.scrollTo({ top: el.scrollHeight, behavior: ready ? 'smooth' : 'instant' });
  }, [messages.length, typing]);

  // Stop replaces Send while anything here is working: this agent's run or reply, or any running agent in the room.
  const runningIds = agent ? [] : agents.filter((a) => !a.deleted && a.status === 'running' && room.members.includes(a.id)).map((a) => a.id);
  const busy = agent ? agent.status === 'running' || typing === key : runningIds.length > 0;
  const stop = () => (agent ? actions.stop(agent.id) : actions.stopAll(key, runningIds));
  const sender = (id) => (id === 'me' ? me : people[id] || agents.find((a) => a.id === id));
  const copy = async () => {
    const lines = messages.filter((m) => m.from && m.text).map((m) => `${m.from === 'me' ? 'You' : sender(m.from).name}: ${m.text}`);
    await navigator.clipboard.writeText(lines.join('\n\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return html`
    <div class="conversation">
      <div class="thread" ref=${scroller} data-ready=${ready}>
        <header class="toolbar">
          ${agent ? html`<${Avatar} agent=${agent} size=${30} thinking=${agent.status === 'running' || typing === key} />` : html`<span class="side-icon big"><${Icon} name="hash" /></span>`}
          <div class="toolbar-title">
            <h1>${name}</h1>
            ${agent
              ? html`<${StatusLine} agent=${agent} live />`
              : html`<p class="status-line">${room.members.map((m) => { const s = sender(m); return s.icon ? s.name : s.name.split(' ')[0]; }).join(', ')}</p>`}
          </div>
          <div class="toolbar-actions">
            <button class="icon-btn" onClick=${copy} aria-label=${copied ? 'Copied' : 'Copy conversation'} title="Copy conversation">
              <span class="icon-swap" key=${copied}><${Icon} name=${copied ? 'check' : 'copy'} /></span>
            </button>
            <button class="btn secondary" onClick=${actions.toggleDetails} aria-pressed=${detailsOpen}><${Icon} name="panel-right" size=${14} /><span class="btn-label">Details</span></button>
            ${agent && (agent.status === 'running'
              ? html`<button key="stop" class="btn secondary swap" onClick=${() => actions.stop(agent.id)}
                  title=${stopTitle(agent)}><${Icon} name="square" size=${14} />Stop</button>`
              : html`<button key="run" class="btn primary swap" onClick=${() => actions.runNow(agent.id)}><${Icon} name="play" size=${14} />Run now</button>`)}
          </div>
        </header>

        <ol class="messages" role="list" aria-label="Messages">
          ${messages.map((m, i) => html`<${Message} key=${i} m=${m} i=${i} first=${m.from !== messages[i - 1]?.from}
            sender=${m.from && sender(m.from)} thread=${key} agent=${agent} actions=${actions} />`)}
          ${typing === key && html`
            <li class="thinking" data-tint=${agent?.tint} aria-live="polite">
              <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>${name} is thinking
            </li>`}
        </ol>
      </div>
      <${Composer} key=${key} name=${name} isRoom=${!agent} ready=${ready} busy=${busy} onStop=${stop} onSend=${(text) => actions.send(key, text)} />
    </div>`;
}

// Plain text only: paragraphs, "- " bullets and @mentions. Never render agent output as HTML.
const withMentions = (line) => line.split(/(@\w+)/).map((part) => (part[0] === '@' ? html`<span class="mention">${part}</span>` : part));

function Text({ text }) {
  return text.split('\n\n').map((para) => {
    const lines = para.split('\n');
    const bullets = lines.filter((l) => l.startsWith('- '));
    const lead = lines.filter((l) => !l.startsWith('- '));
    return html`
      ${lead.length > 0 && html`<p>${withMentions(lead.join(' '))}</p>`}
      ${bullets.length > 0 && html`<ul>${bullets.map((b) => html`<li>${withMentions(b.slice(2))}</li>`)}</ul>`}`;
  });
}

function Message({ m, i, first, sender, thread, agent, actions }) {
  if (m.day) return html`<li class="day">${m.day}</li>`;
  if (m.event) return html`<li class="event">${m.event}</li>`;
  if (m.new) return html`<li class="new-divider"><span>New</span></li>`;
  if (m.from === 'me') return html`<li class="msg mine" data-first=${first} data-tint=${agent?.tint}><div class="bubble"><${Text} text=${m.text} /></div><span class="sr-only">sent ${m.at}</span></li>`;
  const isAgent = !!sender.icon;
  return html`
    <li class="msg" data-first=${first}>
      ${first ? (isAgent ? html`<${Avatar} agent=${sender} size=${30} />` : html`<${PersonAvatar} person=${sender} size=${30} />`) : html`<span></span>`}
      <div class="msg-body">
        ${first ? html`<p class="msg-who">${sender.name}<time>${m.at}</time></p>` : html`<span class="sr-only">${sender.name}, ${m.at}</span>`}
        ${m.error
          ? html`<div class="notice" role="alert"><${Icon} name="circle-alert" /><p>${m.text}</p>
              ${agent && agent.status !== 'running' && html`<button class="btn secondary small" onClick=${() => actions.runNow(agent.id)}>Run again</button>`}</div>`
          : html`<div class="bubble"><${Text} text=${m.text} /></div>`}
        ${m.checks && html`
          <ul class="checks" aria-label="Done">
            ${m.checks.map(([label, rest]) => html`<li><${Icon} name="check" size=${14} /><span><strong>${label}</strong> ${rest}</span></li>`)}
          </ul>`}
        ${m.card && html`
          <section class="result-card" aria-label=${m.card.title}>
            <h3>${m.card.title}</h3>
            <dl>${m.card.rows.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
          </section>`}
        ${m.approval && html`<${Approval} a=${m.approval} id=${`approval-${thread}-${i}`} onAnswer=${(choice) => actions.approve(thread, i, choice)} />`}
        ${m.connect && html`
          <section class="result-card connect" aria-label=${m.connect.name}>
            <span class="source-icon" data-tint=${sender.tint}><${Icon} name="database" size=${20} /></span>
            <span class="connect-text"><h3>${m.connect.name}</h3><span class="card-meta">${m.connect.desc}</span></span>
            <button class="btn primary small" disabled=${m.connect.connected} onClick=${() => actions.connect(thread, i)}>
              ${m.connect.connected ? 'Connected' : 'Connect'}
            </button>
          </section>
          <p class="caption">${m.connect.note}</p>`}
      </div>
    </li>`;
}

// An action waiting on your OK. Edge, wash and label follow the state (app.css .approval);
// Preview shows what the action will do, before and after you answer.
function Approval({ a, id, onAnswer }) {
  const [open, setOpen] = useState(false);
  const s = a.state || 'pending';
  const label = { pending: 'Needs your OK', sending: 'Approved', approved: 'Approved', failed: a.failed, denied: 'Denied' }[s];
  return html`
    <section class="result-card approval" data-state=${s} aria-label=${a.title}>
      <p class="card-label" key=${label}>${label}</p>
      <h3>${a.title}</h3>
      <p class="card-meta">${a.meta}</p>
      <div class="draft" id=${id} data-open=${open} inert=${!open}>
        <div class="draft-inner">
          <dl>${a.preview.rows.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
          ${a.preview.body && html`<p class="draft-body">${a.preview.body}</p>`}
        </div>
      </div>
      <div class="card-actions" aria-live="polite">
        ${s === 'pending' || s === 'failed'
          ? html`<button key="yes" class="btn primary small swap" onClick=${() => onAnswer('approve')}>${s === 'failed' ? 'Try again' : 'Approve'}</button>
                 <button key="no" class="btn secondary small swap" onClick=${() => onAnswer('deny')}>Deny</button>`
          : html`<p key=${s} class="card-done" data-state=${s}>${s === 'sending' ? html`<span class="spinner" aria-hidden="true"></span>${a.doing}…`
              : s === 'approved' ? html`<${Icon} name="check" size=${14} />${a.done}` : a.notDone}</p>`}
        <button class="btn small ghost push" aria-expanded=${open} aria-controls=${id} onClick=${() => setOpen(!open)}>Preview<${Icon} name="chevron-down" size=${14} /></button>
      </div>
    </section>`;
}

function Composer({ name, isRoom, ready, busy, onStop, onSend }) {
  const [text, setText] = useState('');
  const file = useRef(null);
  const submit = (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return; // the draft waits until the run ends or is stopped
    onSend(t);
    setText('');
  };
  // shortcut: sends the file name only; upload once the agent service takes files.
  const attach = (e) => { const f = e.currentTarget.files[0]; if (f) onSend(`Attached ${f.name}`); e.currentTarget.value = ''; };
  return html`
    <form class="composer" onSubmit=${submit} data-ready=${ready}>
      <div class="composer-box">
        <input type="file" ref=${file} hidden onChange=${attach} />
        <button type="button" class="attach" disabled=${busy} onClick=${() => file.current.click()} aria-label="Attach a file" title="Attach a file"><${Icon} name="plus" /></button>
        <label class="sr-only" for="composer-input">Message ${name}</label>
        <textarea id="composer-input" rows="1" placeholder="Message ${name}" value=${text}
          onInput=${(e) => setText(e.currentTarget.value)}
          onKeyDown=${(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) submit(e); }}></textarea>
        <button class="send" type=${busy ? 'button' : 'submit'} data-busy=${busy} disabled=${!busy && !text.trim()}
          onClick=${busy ? (e) => { e.preventDefault(); onStop(); } : null}
          aria-label=${busy ? (isRoom ? 'Stop all agents' : 'Stop') : 'Send'} title=${busy ? (isRoom ? 'Stop all agents' : 'Stop') : null}>
          <span class="send-icon arrow"><${Icon} name="arrow-up" size=${16} /></span>
          <span class="send-icon stop"><${Icon} name="square" size=${12} /></span>
        </button>
      </div>
    </form>`;
}
