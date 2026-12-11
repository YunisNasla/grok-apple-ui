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
import { nextRun } from './ui.js';

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const savedTheme = localStorage.getItem('sa2-theme') || 'light';
document.documentElement.dataset.theme = savedTheme;

function App() {
  const [agents, setAgents] = useState(demo.agents);
  const [threads, setThreads] = useState(demo.threads);
  const [rooms, setRooms] = useState(demo.rooms);
  const [view, setView] = useState({ kind: 'agent', id: 'brief' });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [sheet, setSheet] = useState(null); // { agent } to edit, { agent: null } to create
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [typing, setTyping] = useState(null); // thread key an agent is replying in
  const [theme, setTheme] = useState(savedTheme);
  const timers = useRef([]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((o) => !o); }
    };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); timers.current.forEach(clearTimeout); };
  }, []);

  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const patchAgent = (id, patch) => setAgents((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const post = (key, msg) => setThreads((t) => ({ ...t, [key]: [...(t[key] || []), msg] }));

  const actions = {
    open(next) {
      setView(next);
      setNavOpen(false);
      if (next.kind === 'room') setRooms((rs) => rs.map((r) => (r.id === next.id ? { ...r, unread: 0 } : r)));
    },
    send(key, text) {
      post(key, { from: 'me', at: now(), text });
      const agent = agents.find((a) => a.id === key);
      if (!agent) return;
      setTyping(key);
      later(1200, () => {
        setTyping(null);
        post(key, { from: key, at: now(), text: 'Got it. I\'ll work on that now and post the result here when it\'s done.' });
      });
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
    toggleDetails() { setDetailsOpen((o) => !o); },
    toggleNav() { setNavOpen((o) => !o); },
    toggleTheme() {
      const t = theme === 'light' ? 'dark' : 'light';
      setTheme(t);
      document.documentElement.dataset.theme = t;
      localStorage.setItem('sa2-theme', t);
    },
    openPalette() { setPaletteOpen(true); },
  };

  const agent = view.kind === 'agent' ? agents.find((a) => a.id === view.id) : null;
  const room = view.kind === 'room' ? rooms.find((r) => r.id === view.id) : null;
  const showDetails = detailsOpen && view.kind !== 'activity';

  return html`
    <div class="app" data-details=${showDetails} data-nav=${navOpen}>
      <${Sidebar} agents=${agents} rooms=${rooms} view=${view} theme=${theme} actions=${actions} />
      <div class="scrim" onClick=${() => setNavOpen(false)} aria-hidden="true"></div>
      <main class="main">
        ${view.kind === 'activity'
          ? html`<${Activity} agents=${agents} items=${demo.activity} actions=${actions} />`
          : html`<${Conversation} key=${view.kind + view.id} agent=${agent} room=${room} agents=${agents}
              messages=${threads[agent ? agent.id : 'room:' + room.id] || []} typing=${typing}
              detailsOpen=${showDetails} actions=${actions} />`}
      </main>
      ${showDetails && html`<${Details} agent=${agent} room=${room} agents=${agents} actions=${actions} />`}
      ${sheet && html`<${AgentSheet} agent=${sheet.agent} onSave=${actions.save} onClose=${() => setSheet(null)} />`}
      ${paletteOpen && html`<${CommandBar} agents=${agents} rooms=${rooms} theme=${theme} actions=${actions} onClose=${() => setPaletteOpen(false)} />`}
    </div>`;
}

render(html`<${App} />`, document.getElementById('app'));
// Status changes animate only after the first paint.
requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = ''; }));
