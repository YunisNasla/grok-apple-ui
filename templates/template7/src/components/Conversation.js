import { html } from 'htm/preact';
import { useState, useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { Icon, Avatar, PersonAvatar, StatusLine, stopTitle, RoomMark, clock, stamp, isAwaiting } from '../ui.js';
import { me } from '../data.js';

const MANAGER = { id: 'manager', name: 'Manager' };

// manager: the Manage agents chat, with the built-in manager. It has no agent record, no Details and no name over its messages.
export function Conversation({ agent, room, manager, agents, messages, typing, detailsOpen, actions }) {
  const key = agent ? agent.id : manager ? 'manager' : 'room:' + room.id;
  const name = agent ? agent.name : manager ? 'Manage agents' : room.name;
  const scroller = useRef(null);
  const [ready, setReady] = useState(false);

  // Only messages that arrive after the first paint animate in.
  useEffect(() => { requestAnimationFrame(() => setReady(true)); }, []);
  useEffect(() => {
    const el = scroller.current;
    el.scrollTo({ top: el.scrollHeight, behavior: ready ? 'smooth' : 'instant' });
  }, [messages.length, typing]);

  // Stop replaces Send while anything here is working: this agent's run or reply, or any running agent in the room.
  const runningIds = !room ? [] : agents.filter((a) => !a.deleted && a.status === 'running' && room.members.includes(a.id)).map((a) => a.id);
  const busy = agent ? agent.status === 'running' || typing === key : manager ? typing === key : runningIds.length > 0;
  const stop = () => (agent ? actions.stop(agent.id) : manager ? actions.stop(key) : actions.stopAll(key, runningIds));
  const sender = (id) => (id === 'me' ? me : id === 'manager' ? MANAGER : agents.find((a) => a.id === id));
  // An approval card still waiting on you (state null) puts the header in "Awaiting approval".
  const awaiting = !!agent && isAwaiting(messages);
  // A time header goes before any row that comes more than an hour after the last timed row.
  let last = null;
  const rows = messages.map((m, i) => {
    const header = m.at != null && (last == null || m.at - last > 36e5);
    if (m.at != null) last = m.at;
    return { m, i, header, first: header || m.from !== messages[i - 1]?.from };
  });

  return html`
    <div class="conversation">
      <div class="thread" ref=${scroller} data-ready=${ready}>
        <header class="toolbar">
          ${agent ? html`<${Avatar} agent=${agent} size=${36} />`
            : manager ? html`<span class="side-icon big"><${Icon} name="settings-2" /></span>`
            : html`<${RoomMark} cls="big" />`}
          <div class="toolbar-title">
            <h1>${name}</h1>
            ${agent
              ? html`<${StatusLine} agent=${agent} live header awaiting=${awaiting} />`
              : manager ? html`<p class="status-line">Set up, edit and audit your agents</p>`
              : html`<p class="status-line">${room.members.map((m) => { const s = sender(m); return s.icon ? s.name : s.name.split(' ')[0]; }).join(', ')}</p>`}
          </div>
          <div class="toolbar-actions">
            ${!manager && html`<button class="icon-btn has-tip" onClick=${actions.toggleDetails} aria-pressed=${detailsOpen} aria-label="Details"><${Icon} name="panel-right" size=${18} /><span class="tip" aria-hidden="true">Details</span></button>`}
            ${agent && (agent.status === 'running'
              ? html`<button key="stop" class="btn pill swap" onClick=${() => actions.stop(agent.id)}
                  title=${stopTitle(agent)}>Stop</button>`
              : html`<button key="run" class="btn pill swap" onClick=${() => actions.runNow(agent.id)}>Run now</button>`)}
          </div>
        </header>

        <ol class="messages" role="list" aria-label="Messages">
          ${rows.map(({ m, i, header, first }) => html`
            ${header && html`<li key=${'day' + i} class="day">${stamp(m.at)}</li>`}
            <${Message} key=${i} m=${m} i=${i} first=${first}
              sender=${m.from && sender(m.from)} solo=${!room} thread=${key} agent=${agent} actions=${actions} />`)}
          ${typing === key && html`
            <li class="thinking" data-tint=${agent?.tint} aria-live="polite">
              <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${manager ? 'Thinking' : `${name} is thinking`}</span>
            </li>`}
        </ol>
      </div>
      <${Composer} key=${key} name=${name} placeholder=${manager ? 'Ask to set up, edit or audit agents' : null} tint=${agent?.tint} isRoom=${!!room} audit=${!!manager} ready=${ready} busy=${busy} onStop=${stop} onSend=${(text) => actions.send(key, text)} />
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

function Message({ m, i, first, sender, solo, thread, agent, actions }) {
  if (m.event) return html`<li class="event">${m.event}</li>`;
  if (m.new) return html`<li class="new-divider"><span>New</span></li>`;
  if (!m.from) return null; // a time-only row: its header is all it shows
  if (m.from === 'me') return html`<li class="msg mine" data-first=${first} data-tint=${agent?.tint}><div class="bubble"><${Text} text=${m.text} /></div><span class="sr-only">sent ${clock(m.at)}</span></li>`;
  const isAgent = !!sender.icon;
  // solo: one agent (or the manager) in the chat: no picture, name or time over its messages
  return html`
    <li class=${solo ? 'msg solo' : 'msg'} data-first=${first}>
      ${!solo && (first ? (isAgent ? html`<${Avatar} agent=${sender} size=${30} />` : html`<${PersonAvatar} person=${sender} size=${30} />`) : html`<span></span>`)}
      <div class="msg-body">
        ${!solo && first ? html`<p class="msg-who">${sender.name}<time>${clock(m.at)}</time></p>` : html`<span class="sr-only">${sender.name}, ${clock(m.at)}</span>`}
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
            <span class="source-icon" data-tint=${sender.tint}><${Icon} name="database" size=${24} /></span>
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
  const label = { pending: 'Awaiting approval', sending: 'Approved', approved: 'Approved', failed: a.failed, denied: 'Denied' }[s];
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

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --ease-out in tokens.css
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Composer({ name, placeholder, tint, isRoom, audit, ready, busy, onStop, onSend }) {
  const [text, setText] = useState('');
  const file = useRef(null);
  const input = useRef(null);
  const box = useRef(null);
  const size = useRef(null); // { one: one-line textarea height; ta, box, r: last textarea height, box height, corner radius }
  // A pill while the text fits on one line between the buttons; once it wraps, the box stacks (text on top, buttons below).
  // The box eases only when it stacks or unstacks (or a change lands mid-ease); other height changes stay instant.
  // Animating the box (not the textarea) keeps the bottom-aligned buttons still while the top edge moves.
  // data-stack is set here, not in the template, so a render never resets it.
  // shortcut: a window resize that re-wraps the text leaves the layout stale until the next change; add a ResizeObserver if it shows.
  useLayoutEffect(() => {
    const el = box.current, ta = input.current;
    const was = el.dataset.stack === 'true';
    el.dataset.stack = 'false'; // measure the text in the one-row width, so it only unstacks once it fits there again
    const s = size.current ??= { one: ta.offsetHeight };
    const stack = ta.offsetHeight > s.one;
    el.dataset.stack = stack;
    const h = ta.offsetHeight;
    if (h === s.ta && stack === was) return; // nothing moved: let a running ease finish
    const running = el.getAnimations().filter((a) => a.id === 'grow'); // not the focus ring's transition
    const from = running.length ? el.getBoundingClientRect().height : s.box; // a running box restarts from where it is
    const fromR = running.length ? getComputedStyle(el).borderTopLeftRadius : s.r;
    running.forEach((a) => a.cancel());
    const to = el.offsetHeight, r = getComputedStyle(el).borderTopLeftRadius;
    if ((running.length || stack !== was) && !still() && from != null && from !== to) {
      el.animate([{ height: `${from}px`, borderRadius: fromR, overflow: 'clip' }, { height: `${to}px`, borderRadius: r, overflow: 'clip' }],
        { duration: to > from ? 240 : 140, easing: EASE, id: 'grow' }); // = .draft open/close: --duration-medium / --duration-fast
    }
    s.ta = h; s.box = to; s.r = r;
  }, [text]);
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
    <form class="composer" onSubmit=${submit} data-ready=${ready} data-tint=${tint}>
      <div class="composer-box" ref=${box}>
        <input type="file" ref=${file} hidden onChange=${attach} />
        <button type="button" class="attach" disabled=${busy} onClick=${() => file.current.click()} aria-label="Attach a file" title="Attach a file"><${Icon} name="plus" /></button>
        ${audit && html`<button type="button" class="composer-tool has-tip" disabled=${busy} onClick=${() => onSend('/audit')} aria-label="Audit"><${Icon} name="shield-check" /><span class="tip" aria-hidden="true">Audit</span></button>`}
        <label class="sr-only" for="composer-input">${placeholder || `Message ${name}`}</label>
        <textarea id="composer-input" ref=${input} rows="1" placeholder=${placeholder || `Message ${name}`} value=${text}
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
