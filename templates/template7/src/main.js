import { render } from 'preact';
import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import * as demo from './data.js';
import { Sidebar } from './components/Sidebar.js';
import { Conversation } from './components/Conversation.js';
import { Activity } from './components/Activity.js';
import { Details } from './components/Details.js';
import { Welcome } from './components/Welcome.js';
import { StartPicker } from './components/StartPicker.js';
import { AgentSheet } from './components/AgentSheet.js';
import { RoomSheet } from './components/RoomSheet.js';
import { CommandBar } from './components/CommandBar.js';
import { Resizer } from './components/Resizer.js'; // also sets the rail before first paint
import { nextRun, isManual, usePresence } from './ui.js';

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const savedTheme = localStorage.getItem('sa4-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
document.documentElement.dataset.theme = savedTheme;
const MAX_PINS = 3; // tiles atop the sidebar
const wide = matchMedia('(min-width: 1181px)'); // Details fits beside the chat (app.css)
const fresh = new URLSearchParams(location.search).has('welcome'); // ?welcome: start with nothing, as on first open


function App() {
  const [agents, setAgents] = useState(fresh ? [] : demo.agents);
  const [threads, setThreads] = useState(fresh ? {} : demo.threads);
  const [rooms, setRooms] = useState(fresh ? [] : demo.rooms);
  const [activity, setActivity] = useState(demo.activity);
  const [view, setView] = useState(fresh ? { kind: 'welcome' } : { kind: 'agent', id: 'brief' });
  // Third pane: open where it fits beside the chat. Below 1180px it would cover the chat (app.css), so it starts
  // closed there and closes when the window narrows; the Details button can still open it over the chat.
  const details = usePresence(wide.matches && localStorage.getItem('sa4-details') !== 'false', 240); // 240ms = .app column close in app.css
  const [overlay, setOverlay] = useState(false); // opened in a narrow window, so it floats over the chat (app.css)
  const [sheet, setSheet] = useState(null); // { agent } to edit, { agent: null, draft?, handoff? } to create
  const [starting, setStarting] = useState(false); // the Create an agent picker is open
  const [roomSheet, setRoomSheet] = useState(null); // { room } to edit, { room: null } to create
  const palette = usePresence(false, 160); // 160ms = .palette[data-closing] in app.css
  const [typing, setTyping] = useState(null); // thread key an agent is replying in (thinking dots)
  const [theme, setTheme] = useState(savedTheme);
  const timers = useRef({}); // pending timeouts by agent id, so Stop can cancel a run or reply

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palette.toggle(); }
    };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); Object.values(timers.current).flat().forEach(clearTimeout); };
  }, []);

  // Narrowing past 1180px closes Details; widening brings it back if the saved choice is open. Not saved: it's the window's doing.
  useEffect(() => {
    const onWidth = (e) => {
      setOverlay(false); // narrowing: close in its column; widening: sit beside the chat
      if (!e.matches) details.hide();
      else if (localStorage.getItem('sa4-details') !== 'false') details.show();
    };
    wide.addEventListener('change', onWidth);
    return () => wide.removeEventListener('change', onWidth);
  }, []);

  const later = (id, ms, fn) => (timers.current[id] ||= []).push(setTimeout(fn, ms));
  const cancel = (id) => { (timers.current[id] || []).forEach(clearTimeout); delete timers.current[id]; };
  const patchAgent = (id, patch) => setAgents((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const post = (key, msg) => setThreads((t) => ({ ...t, [key]: [...(t[key] || []), { at: Date.now(), ...msg }] }));
  const patchMsg = (key, i, field, change) =>
    setThreads((t) => ({ ...t, [key]: t[key].map((m, j) => (j === i ? { ...m, [field]: { ...m[field], ...change } } : m)) }));
  const reply = (key, text, ms = 1200) => {
    setTyping(key);
    later(key, ms, () => { setTyping(null); post(key, { from: key, text }); });
  };

  const actions = {
    // Seen: one Activity row clears only itself (next.item); opening an agent any other way clears all of its items.
    open(next) {
      setView(next);
      if (next.kind === 'agent') setActivity((list) => list.map((i) => (i.unread && (next.item ? i.id === next.item : i.agent === next.id) ? { ...i, unread: false } : i)));
      if (next.kind === 'room') setRooms((rs) => rs.map((r) => (r.id === next.id ? { ...r, unread: 0 } : r)));
    },
    send(key, text) {
      post(key, { from: 'me', text });
      const agent = agents.find((a) => a.id === key);
      // shortcut: canned demo replies; ask the manager service once it exists.
      if (key === 'manager' && text.startsWith('/audit')) {
        setTyping(key);
        later(key, 1600, () => { setTyping(null); post(key, { from: key, ...demo.audit }); });
      } else if (agent || key === 'manager') reply(key, 'Got it. I\'ll work on that now and post the result here when it\'s done.');
    },
    approve(key, i, choice) {
      const a = threads[key][i].approval;
      if (choice === 'deny') { patchMsg(key, i, 'approval', { state: 'denied' }); reply(key, a.denyReply, 900); return; }
      patchMsg(key, i, 'approval', { state: 'sending' });
      // Not later(): Stop cancels the agent's timers, and that must not leave the card stuck on "Sending…".
      setTimeout(() => patchMsg(key, i, 'approval', a.failsOnce ? { state: 'failed', failsOnce: false } : { state: 'approved' }), 1600);
    },
    connect(key, i) {
      const { source, name } = threads[key][i].connect;
      patchMsg(key, i, 'connect', { connected: true });
      setAgents((list) => list.map((a) => (a.id === key && !a.sources.includes(source) ? { ...a, sources: [...a.sources, source] } : a)));
      reply(key, `Connected. I'll use ${name} on my next run.`);
    },
    runNow(id) {
      // A manual run on a paused agent leaves the schedule paused when it ends or is stopped.
      const wasPaused = agents.find((a) => a.id === id).status === 'paused';
      patchAgent(id, { status: 'running', doing: 'Starting', error: null, wasPaused });
      post(id, { event: `Run started ${now()}` });
      later(id, 1500, () => patchAgent(id, { doing: 'Reading sources' }));
      later(id, 4500, () => {
        setAgents((list) => list.map((a) => (a.id === id && a.status === 'running'
          ? { ...a, status: a.wasPaused ? 'paused' : 'idle', wasPaused: false, doing: null, last: `Today ${now()}` } : a)));
        post(id, { from: id, text: 'Run finished. Nothing new since my last result.' });
      });
    },
    stop(id) {
      cancel(id);
      if (typing === id) setTyping(null);
      const a = agents.find((x) => x.id === id);
      if (!a) return post(id, { event: `Stopped by you, ${now()}` }); // the manager's chat: only its reply to stop
      patchAgent(id, { status: a.wasPaused ? 'paused' : 'idle', wasPaused: false, doing: null });
      // Say the schedule survives, so Stop isn't mistaken for Pause.
      const still = !isManual(a) && a.next && !a.wasPaused
        ? `. Next run ${a.next.replace(/^(Today|Tomorrow)/, (w) => w.toLowerCase())} is still on.` : '';
      post(id, { event: `Stopped by you, ${now()}${still}` });
    },
    stopAll(key, ids) {
      ids.forEach(actions.stop);
      const names = ids.map((id) => agents.find((a) => a.id === id).name);
      post(key, { event: `Stopped ${new Intl.ListFormat('en').format(names)} by you, ${now()}` });
    },
    // The schedule switch works mid-run too: the run carries on, and ends paused or idle from wasPaused.
    pause(id) {
      const running = agents.find((x) => x.id === id).status === 'running';
      patchAgent(id, running ? { wasPaused: true, next: '' } : { status: 'paused', next: '' });
      post(id, { event: `Schedule paused by you, ${now()}` });
    },
    resume(id) {
      const a = agents.find((x) => x.id === id);
      patchAgent(id, a.status === 'running' ? { wasPaused: false, next: nextRun(a) } : { status: 'idle', next: nextRun(a) });
      post(id, { event: `Schedule resumed by you, ${now()}` });
    },
    togglePin(id) {
      setAgents((list) => {
        const a = list.find((x) => x.id === id);
        if (!a.pinned && list.filter((x) => x.pinned).length >= MAX_PINS) return list;
        return list.map((x) => (x.id === id ? { ...x, pinned: x.pinned ? 0 : Date.now() } : x));
      });
    },
    // Soft delete: old room messages from this agent still need its name and avatar.
    remove(id) {
      cancel(id);
      patchAgent(id, { deleted: true, pinned: 0 });
      setRooms((rs) => rs.map((r) => ({ ...r, members: r.members.filter((m) => m !== id) })));
      const last = !agents.some((a) => a.id !== id && !a.deleted);
      setView((v) => (last ? { kind: 'welcome' } : v.kind === 'agent' && v.id === id ? { kind: 'activity' } : v));
    },
    edit(agent) { setSheet({ agent }); },
    create(draft) { setSheet({ agent: null, draft }); }, // draft: a welcome template
    newAgent() { setStarting(true); }, // + and ⌘K: pick a starting point first
    save(values) {
      const next = nextRun(values);
      // Read the agent as it is now, not as it was when the sheet opened: a run may have started or ended since.
      if (values.id) setAgents((list) => list.map((a) => (a.id === values.id
        ? { ...a, ...values, next: a.status === 'paused' || a.wasPaused ? '' : next } : a)));
      else {
        const id = 'agent-' + Date.now();
        setAgents((list) => [...list, { ...values, id, status: 'idle', next, last: 'Never' }]);
        setThreads((t) => ({ ...t, [id]: [{ at: Date.now() }] }));
        setView({ kind: 'agent', id });
      }
      setSheet(null);
    },
    createRoom() { setRoomSheet({ room: null }); },
    editRoom(room) { setRoomSheet({ room }); },
    saveRoom(values) {
      if (values.id) {
        setRooms((list) => list.map((r) => (r.id === values.id ? { ...r, ...values } : r)));
        setRoomSheet(null);
        return;
      }
      const id = 'room-' + Date.now();
      setRooms((list) => [...list, { ...values, id, unread: 0 }]);
      setThreads((t) => ({ ...t, ['room:' + id]: [{ at: Date.now() }] }));
      setView({ kind: 'room', id });
      setRoomSheet(null);
    },
    removeRoom(id) {
      setRooms((list) => list.filter((r) => r.id !== id));
      setView((v) => (v.kind === 'room' && v.id === id ? { kind: 'activity' } : v));
    },
    toggleDetails() { setOverlay(!wide.matches); localStorage.setItem('sa4-details', details.toggle()); },
    toggleTheme() {
      const t = theme === 'light' ? 'dark' : 'light';
      // Colours flip in one frame: transitions are off for the swap and come back next frame.
      const still = document.createElement('style');
      still.textContent = '*, *::before, *::after, ::backdrop { transition: none !important; }';
      document.head.append(still);
      document.documentElement.dataset.theme = t;
      document.body.offsetHeight; // apply the new colours now, while transitions are off
      requestAnimationFrame(() => still.remove());
      setTheme(t);
      localStorage.setItem('sa4-theme', t);
    },
    openPalette() { palette.show(); },
  };

  const agent = view.kind === 'agent' ? agents.find((a) => a.id === view.id) : null;
  const room = view.kind === 'room' ? rooms.find((r) => r.id === view.id) : null;
  const showDetails = details.open && !!(agent || room);
  const live = agents.filter((a) => !a.deleted);
  const items = activity.filter((i) => live.some((a) => a.id === i.agent));
  const pinFull = live.filter((a) => a.pinned).length >= MAX_PINS;

  return html`
    <div class="app" data-details=${showDetails && !details.closing} data-overlay=${overlay || null}>
      <${Sidebar} agents=${live} items=${items} threads=${threads} rooms=${rooms} view=${view} theme=${theme} actions=${actions} />
      <main class="main">
        ${view.kind === 'welcome' ? html`<${Welcome} actions=${actions} />`
          : view.kind === 'activity'
          ? html`<${Activity} agents=${live} items=${items} threads=${threads} actions=${actions} />`
          : view.kind === 'manager'
          ? html`<${Conversation} key="manager" manager agents=${agents} messages=${threads.manager || []} typing=${typing} actions=${actions} />`
          : html`<${Conversation} key=${view.kind + view.id} agent=${agent} room=${room} agents=${agents}
              messages=${threads[agent ? agent.id : 'room:' + room.id] || []} typing=${typing}
              detailsOpen=${showDetails && !details.closing} actions=${actions} />`}
      </main>
      ${showDetails && html`<${Details} closing=${details.closing} agent=${agent} room=${room} agents=${agents} actions=${actions} />`}
      <${Resizer} side="sidebar" />
      ${showDetails && !details.closing && !overlay && html`<${Resizer} side="details" />`}
      ${sheet && html`<${AgentSheet} agent=${sheet.agent} draft=${sheet.draft} handoff=${sheet.handoff} pinFull=${pinFull} onSave=${actions.save}
        onDelete=${(id) => { actions.remove(id); setSheet(null); requestAnimationFrame(() => document.querySelector('[data-flip="activity"]')?.focus()); }}
        onClose=${() => setSheet(null)} />`}
      ${starting && html`<${StartPicker} onPick=${(draft) => setSheet({ agent: null, draft, handoff: true })} onClose=${() => setStarting(false)} />`}
      ${roomSheet && html`<${RoomSheet} room=${roomSheet.room} rooms=${rooms} agents=${live} onSave=${actions.saveRoom}
        onDelete=${(id) => { actions.removeRoom(id); setRoomSheet(null); requestAnimationFrame(() => document.querySelector('[data-flip="activity"]')?.focus()); }}
        onClose=${() => setRoomSheet(null)} />`}
      ${palette.open && html`<${CommandBar} closing=${palette.closing} agents=${live} rooms=${rooms} theme=${theme} actions=${actions} onClose=${palette.hide} />`}
    </div>`;
}

render(html`<${App} />`, document.getElementById('app'));
// Status changes animate only after the first paint.
requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.ready = ''; }));
