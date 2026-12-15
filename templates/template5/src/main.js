import { render } from 'preact';
import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import * as demo from './data.js';
import { Sidebar } from './components/Sidebar.js';
import { Conversation } from './components/Conversation.js';
import { Activity } from './components/Activity.js';
import { Details } from './components/Details.js';
import { AgentSheet } from './components/AgentSheet.js';
import { CommandBar } from './components/CommandBar.js';
import { nextRun, usePresence } from './ui.js';

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const savedTheme = localStorage.getItem('sa4-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = savedTheme;

function App() {
  const [agents, setAgents] = useState(demo.agents);
  const [threads, setThreads] = useState(demo.threads);
  const [rooms, setRooms] = useState(demo.rooms);
  const [view, setView] = useState({ kind: 'agent', id: 'brief' });
  // Third pane: open by default where it fits beside the chat (below 1180px it overlays the chat, see app.css).
  const details = usePresence((localStorage.getItem('sa4-details') ?? String(matchMedia('(min-width: 1181px)').matches)) === 'true', 240); // 240ms = .app column close in app.css
  const [sheet, setSheet] = useState(null); // { agent } to edit, { agent: null } to create
  const palette = usePresence(false, 160); // 160ms = .palette[data-closing] in app.css
  const [typing, setTyping] = useState(null); // thread key an agent is replying in (thinking dots)
  const [theme, setTheme] = useState(savedTheme);
  const timers = useRef([]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.toggle(); }
    };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); timers.current.forEach(clearTimeout); };
  }, []);

  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const patchAgent = (id, patch) => setAgents((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const post = (key, msg) => setThreads((t) => ({ ...t, [key]: [...(t[key] || []), msg] }));
  const patchMsg = (key, i, field, change) =>
    setThreads((t) => ({ ...t, [key]: t[key].map((m, j) => (j === i ? { ...m, [field]: { ...m[field], ...change } } : m)) }));
  const reply = (key, text, ms = 1200) => {
    setTyping(key);
    later(ms, () => { setTyping(null); post(key, { from: key, at: now(), text }); });
  };

  const actions = {
    open(next) {
      setView(next);
      if (next.kind === 'room') setRooms((rs) => rs.map((r) => (r.id === next.id ? { ...r, unread: 0 } : r)));
    },
    send(key, text) {
      post(key, { from: 'me', at: now(), text });
      const agent = agents.find((a) => a.id === key);
      if (agent) reply(key, 'Got it. I\'ll work on that now and post the result here when it\'s done.');
    },
    approve(key, i, state) {
      patchMsg(key, i, 'approval', { state });
      if (state === 'review') reply(key, 'OK, I\'ll hold it. Nothing goes out until you say so.', 900);
    },
    connect(key, i) {
      const source = threads[key][i].connect.name;
      patchMsg(key, i, 'connect', { connected: true });
      setAgents((list) => list.map((a) => (a.id === key && !a.sources.includes(source) ? { ...a, sources: [...a.sources, source] } : a)));
      reply(key, `Connected. I'll read the ${source.toLowerCase()} on my next run.`);
    },
    runNow(id) {
      patchAgent(id, { status: 'running', doing: 'Starting', error: null });
      post(id, { event: `Run started ${now()}, you pressed Run now` });
      later(1500, () => patchAgent(id, { doing: 'Reading sources' }));
      later(4500, () => {
        setAgents((list) => list.map((a) => (a.id === id && a.status === 'running'
          ? { ...a, status: 'idle', doing: null, last: `Today ${now()}`, runs: [[`Today ${now()}`, '1 min'], ...a.runs] } : a)));
        post(id, { from: id, at: now(), text: 'Run finished. Nothing new since my last result.' });
      });
    },
    stop(id) {
      patchAgent(id, { status: 'idle', doing: null });
      post(id, { event: `Stopped by you, ${now()}` });
    },
    pause(id) {
      const wasRunning = agents.find((a) => a.id === id).status === 'running';
      patchAgent(id, { status: 'paused', doing: null, next: '' });
      post(id, { event: `${wasRunning ? 'Run stopped and paused' : 'Paused'} by you, ${now()}` });
    },
    resume(id) {
      const a = agents.find((x) => x.id === id);
      patchAgent(id, { status: 'idle', next: nextRun(a.schedule, a.time) });
      post(id, { event: `Resumed by you, ${now()}` });
    },
    edit(agent) { setSheet({ agent }); },
    create() { setSheet({ agent: null }); },
    save(values) {
      const next = nextRun(values.schedule, values.time);
      if (values.id) patchAgent(values.id, { ...values, next: values.status === 'paused' ? 'Paused' : next });
      else {
        const id = 'agent-' + Date.now();
        setAgents((list) => [...list, { ...values, id, status: 'idle', next, last: 'Never', runs: [] }]);
        setThreads((t) => ({ ...t, [id]: [{ event: `Created by you, ${now()}` }] }));
        setView({ kind: 'agent', id });
      }
      setSheet(null);
    },
    toggleDetails() { localStorage.setItem('sa4-details', details.toggle()); },
    toggleTheme() {
      const t = theme === 'light' ? 'dark' : 'light';
      setTheme(t);
      document.documentElement.dataset.theme = t;
      localStorage.setItem('sa4-theme', t);
    },
    openPalette() { palette.show(); },
  };

  const agent = view.kind === 'agent' ? agents.find((a) => a.id === view.id) : null;
  const room = view.kind === 'room' ? rooms.find((r) => r.id === view.id) : null;
  const showDetails = details.open && view.kind !== 'activity';

  return html`
    <div class="app" data-details=${showDetails && !details.closing}>
      <${Sidebar} agents=${agents} rooms=${rooms} view=${view} theme=${theme} actions=${actions} />
      <main class="main">
        ${view.kind === 'activity'
          ? html`<${Activity} agents=${agents} items=${demo.activity} actions=${actions} />`
          : html`<${Conversation} key=${view.kind + view.id} agent=${agent} room=${room} agents=${agents}
              messages=${threads[agent ? agent.id : 'room:' + room.id] || []} typing=${typing}
              detailsOpen=${showDetails && !details.closing} actions=${actions} />`}
      </main>
      ${showDetails && html`<${Details} closing=${details.closing} agent=${agent} room=${room} agents=${agents} actions=${actions} />`}
      ${sheet && html`<${AgentSheet} agent=${sheet.agent} onSave=${actions.save} onClose=${() => setSheet(null)} />`}
      ${palette.open && html`<${CommandBar} closing=${palette.closing} agents=${agents} rooms=${rooms} theme=${theme} actions=${actions} onClose=${palette.hide} />`}
    </div>`;
}

render(html`<${App} />`, document.getElementById('app'));
// Status changes animate only after the first paint.
requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = ''; }));
