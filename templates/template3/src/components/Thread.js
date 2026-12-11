import { useState, useEffect, useRef } from 'preact/hooks';
import { html } from 'htm/preact';
import { Avatar } from '../agent-icons.js';
import { Icon } from '../icons.js';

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

function Message({ m, i, agent, actions }) {
  if (m.kind === 'time') return html`<p class="stamp">${m.text}</p>`;
  if (m.kind === 'new') return html`<p class="new-divider"><span>New</span></p>`;
  if (m.kind === 'checks') return html`<div class="msg agent"><ul class="checks">
    ${m.items.map(([label, rest]) => html`<li><strong>${label}</strong> → ${rest}</li>`)}
  </ul></div>`;
  if (m.kind === 'approval') return html`<div class="card approval">
    <p class="card-label">${m.label}</p>
    <p class="card-title">${m.title}</p>
    <p class="card-meta">${m.meta}</p>
    <div class="card-actions">
      ${m.state === 'sent' ? html`<p class="card-done"><${Icon} name="check" size=${16} /> Sent</p>`
      : m.state === 'review' ? html`<p class="card-done">Waiting for your review</p>`
      : html`<button class="btn primary" onClick=${() => actions.approve(i, 'sent')}>Send it</button>
             <button class="btn" onClick=${() => actions.approve(i, 'review')}>Review first</button>`}
    </div>
  </div>`;
  if (m.kind === 'connect') return html`<div class="connect-wrap">
    <div class="card connect">
      <span class="source-icon"><${Icon} name="database" size=${22} /></span>
      <span class="connect-text"><span class="card-title">${m.name}</span><span class="card-meta">${m.desc}</span></span>
      <button class="btn dark" disabled=${m.connected} onClick=${() => actions.connect(i)}>${m.connected ? 'Connected' : 'Connect'}</button>
    </div>
    <p class="caption">${m.note}</p>
  </div>`;
  return html`<div class="msg ${m.from}"><div class="bubble"><${Text} text=${m.text} /></div></div>`;
}

export function Thread({ agent, messages, thinking, theme, actions }) {
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const scroller = useRef();
  const file = useRef();

  useEffect(() => { scroller.current.scrollTop = scroller.current.scrollHeight; }, [messages.length, thinking]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    actions.send(text);
    setDraft('');
  };
  const share = async () => {
    const lines = messages.filter((m) => m.text && m.from).map((m) => `${m.from === 'me' ? 'You' : agent.name}: ${m.text}`);
    await navigator.clipboard.writeText(lines.join('\n\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return html`
    <main class="thread" data-tint=${agent.tint}>
      <header class="thread-head">
        <span class="name-pill"><${Avatar} agent=${agent} size=${22} thinking=${thinking} />${agent.name}</span>
        <div class="head-actions">
          <button class="pill-btn" onClick=${share} title="Copy this conversation">${copied ? 'Copied' : 'Share'}</button>
          <button class="ghost" onClick=${actions.toggleTheme} title=${theme === 'light' ? 'Dark theme' : 'Light theme'}
            aria-label=${theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}>
            <${Icon} name=${theme === 'light' ? 'moon' : 'sun'} />
          </button>
        </div>
      </header>

      <div class="scroll" ref=${scroller}>
        <div class="column" role="log" aria-live="polite">
          ${messages.map((m, i) => html`<${Message} m=${m} i=${i} agent=${agent} actions=${actions} />`)}
          ${thinking && html`<p class="thinking"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>Thinking</p>`}
        </div>
      </div>

      <form class="composer" onSubmit=${(e) => { e.preventDefault(); send(); }}>
        <input type="file" ref=${file} hidden onChange=${(e) => { const f = e.target.files[0]; if (f) actions.send(`Attached ${f.name}`); e.target.value = ''; }} />
        <button type="button" class="attach" title="Attach a file" aria-label="Attach a file" onClick=${() => file.current.click()}><${Icon} name="plus" /></button>
        <input class="draft" placeholder=${`Message ${agent.name}`} aria-label=${`Message ${agent.name}`} value=${draft}
          onInput=${(e) => setDraft(e.target.value)} />
        ${draft.trim()
          ? html`<button class="send" aria-label="Send"><${Icon} name="up" /></button>`
          : html`<button type="button" class="send" title="Voice input isn't connected yet" aria-label="Voice input"><${Icon} name="mic" /></button>`}
      </form>
    </main>`;
}
