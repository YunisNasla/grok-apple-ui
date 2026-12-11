import { render } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { html } from 'htm/preact';
import * as demo from './data.js';
import { Sidebar } from './components/Sidebar.js';
import { Thread } from './components/Thread.js';
import { NewAgent } from './components/NewAgent.js';

const savedTheme = localStorage.getItem('sa3-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
document.documentElement.dataset.theme = savedTheme;

function App() {
  const [agents, setAgents] = useState(demo.agents);
  const [threads, setThreads] = useState(demo.threads);
  const [active, setActive] = useState('launch');
  const [thinking, setThinking] = useState(demo.pendingReply.id); // agent id currently replying
  const [theme, setTheme] = useState(savedTheme);
  const [creating, setCreating] = useState(false);
  const timers = useRef([]);

  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const post = (id, msg) => setThreads((t) => ({ ...t, [id]: [...(t[id] || []), msg] }));
  const patch = (id, i, change) => setThreads((t) => ({ ...t, [id]: t[id].map((m, j) => (j === i ? { ...m, ...change } : m)) }));
  const reply = (id, text, ms = 1600) => {
    setThinking(id);
    later(ms, () => { setThinking(null); post(id, { from: 'agent', text }); });
  };

  useEffect(() => {
    reply(demo.pendingReply.id, demo.pendingReply.text, 2400);
    return () => timers.current.forEach(clearTimeout);
  }, []);

  const actions = {
    open: setActive,
    send(text) {
      post(active, { from: 'me', text });
      reply(active, 'On it. I\'ll post here when it\'s done.');
    },
    approve(i, choice) {
      patch(active, i, { state: choice });
      if (choice === 'review') reply(active, 'Opening v3 for you. Nothing goes out until you say so.', 900);
    },
    connect(i) { patch(active, i, { connected: true }); },
    create(agent) {
      const id = 'agent-' + Date.now();
      setAgents((list) => [...list, { ...agent, id }]);
      setThreads((t) => ({ ...t, [id]: [{ from: 'agent', text: `Hi ${demo.me.name.split(' ')[0]}, I'm ${agent.name}. Tell me what you'd like me to keep an eye on.` }] }));
      setActive(id);
      setCreating(false);
    },
    toggleTheme() {
      const t = theme === 'light' ? 'dark' : 'light';
      setTheme(t);
      document.documentElement.dataset.theme = t;
      localStorage.setItem('sa3-theme', t);
    },
  };

  const agent = agents.find((a) => a.id === active);
  return html`
    <div class="app">
      <${Sidebar} agents=${agents} threads=${threads} active=${active} me=${demo.me}
        onOpen=${actions.open} onCreate=${() => setCreating(true)} />
      <${Thread} key=${active} agent=${agent} messages=${threads[active]} thinking=${thinking === active}
        theme=${theme} actions=${actions} />
      ${creating && html`<${NewAgent} onCreate=${actions.create} onClose=${() => setCreating(false)} />`}
    </div>`;
}

render(html`<${App} />`, document.getElementById('app'));
