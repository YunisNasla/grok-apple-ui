import { signal, computed, batch } from '@preact/signals';
import * as data from './data.js';

export const agents = signal(data.agents);
export const rooms = signal(data.rooms);
export const activeId = signal('doc-summarizer');
export const view = signal('chat'); // 'chat' | 'activity'
export const panelOpen = signal(window.innerWidth >= 1100);
export const editing = signal(false);
export const query = signal('');
export const thinking = signal(null); // id of the conversation waiting on a reply
export const creating = signal(false); // New agent dialog open
export const pulse = signal({}); // agentId -> { workAt, doneAt } drives the tile animation

export const WORK_MS = 1700; // two 620ms cycles plus the longest stagger (moon's last star ends at 1540ms), with margin
export const DONE_MS = 1900; // badge enter, hold, leave
export const SELECT_MS = 950; // one 620ms cycle when an agent is clicked, plus the moon's 300ms star stagger

/** 'work' restarts the icon's motion; 'done' adds the check badge without cutting a running motion. */
export function setPulse(id, kind) {
  const prev = pulse.value[id] || {};
  const now = Date.now();
  // A second 'work' while the first is still moving keeps that motion instead of snapping it back to the start.
  const running = prev.workAt && now - prev.workAt < WORK_MS;
  const next = kind === 'work' ? { ...prev, workAt: running ? prev.workAt : now, doneAt: null }
    : kind === 'select' ? { ...prev, selectAt: now }
    : { ...prev, doneAt: now };
  pulse.value = { ...pulse.value, [id]: next };
}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

export const active = computed(
  () => agents.value.find((a) => a.id === activeId.value) || rooms.value.find((r) => r.id === activeId.value),
);
export const isRoom = computed(() => activeId.value.startsWith('room-'));
export const findAgent = (id) => agents.value.find((a) => a.id === id);
export const lastTime = (c) => c.thread.at(-1)?.time ?? c.createdAt ?? new Date(0);

/** Animated only when the user clicked; keyboard navigation stays instant. */
export function select(id, { animate = true } = {}) {
  if (id === activeId.value && view.value === 'chat') return;
  const apply = () => {
    batch(() => {
      view.value = 'chat';
      activeId.value = id;
      patch(id, { unread: 0 });
      if (animate && !id.startsWith('room-')) setPulse(id, 'select'); // clicks only; keyboard selection stays still
    });
    return new Promise((r) => setTimeout(r)); // let Preact flush before the snapshot
  };
  if (animate && document.startViewTransition && !reduceMotion.matches) document.startViewTransition(apply);
  else apply();
}

function patch(id, fields) {
  const list = id.startsWith('room-') ? rooms : agents;
  list.value = list.value.map((c) => (c.id === id ? { ...c, ...fields } : c));
}

let seq = 0;
const msg = (from, text, extra = {}) => ({ id: `n${++seq}`, from, text, time: new Date(), fresh: true, ...extra });

function append(id, message) {
  const c = [...agents.value, ...rooms.value].find((x) => x.id === id);
  patch(id, { thread: [...c.thread, message] });
}

function replaceLast(id, fields) {
  const c = [...agents.value, ...rooms.value].find((x) => x.id === id);
  const thread = c.thread.slice();
  thread[thread.length - 1] = { ...thread.at(-1), ...fields };
  patch(id, { thread });
}

export function send(text) {
  text = text.trim();
  if (!text || thinking.value) return;
  const id = activeId.value;
  append(id, msg('user', text));

  // Rooms reply as their first agent member; agents reply as themselves.
  const from = id.startsWith('room-') ? active.value.members.find((x) => findAgent(x)) || 'agent' : 'agent';
  const pool = data.replies[id] || data.replies.default;
  const reply = pool[active.value.thread.filter((x) => x.from !== 'user').length % pool.length];

  thinking.value = id;
  const agentId = findAgent(from) ? from : id;
  setPulse(agentId, 'work');
  setTimeout(() => {
    thinking.value = null;
    append(id, msg(from, '', { streaming: true }));
    const words = reply.split(' ');
    let i = 0;
    const tick = () => {
      i = Math.min(words.length, i + 2);
      replaceLast(id, { text: words.slice(0, i).join(' '), streaming: i < words.length });
      if (i < words.length) return setTimeout(tick, 45);
      setPulse(agentId, 'done');
      if (id !== activeId.value) patch(id, { unread: 1 });
    };
    tick();
  }, 900);
}

export function saveAgent(id, fields) {
  patch(id, fields);
}

export const HUES = [286, 236, 196, 162, 132, 52, 28, 338];

/** Defaults for a new agent: first pool icon and hue no agent uses yet. */
export function newAgentDraft(icons) {
  const used = new Set(agents.value.map((a) => a.icon));
  const hues = new Set(agents.value.map((a) => a.hue));
  return {
    name: '', desc: '', instructions: '', sources: [], routines: [],
    icon: (icons.find((i) => !used.has(i.key)) || icons[0]).key,
    hue: HUES.find((h) => !hues.has(h)) ?? HUES[agents.value.length % HUES.length],
  };
}

export function createAgent(draft) {
  const base = draft.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'agent';
  let id = base;
  for (let n = 2; findAgent(id) || id.startsWith('room-'); n++) id = `${base}-${n}`;
  agents.value = [...agents.value, { ...draft, id, createdAt: new Date(), status: 'idle', unread: 0, workspace: 'files', suggestions: [], peek: [], thread: [] }];
  select(id, { animate: false });
}

export function toggleRoutine(agentId, routineId) {
  const a = findAgent(agentId);
  patch(agentId, { routines: a.routines.map((r) => (r.id === routineId ? { ...r, on: !r.on } : r)) });
}

export function runNow(id) {
  patch(id, { status: 'running' });
  setPulse(id, 'work');
  setTimeout(() => {
    patch(id, { status: 'idle' });
    setPulse(id, 'done');
    append(id, msg('agent', 'Run finished. Nothing new since the last run, so there is nothing for you to review.'));
  }, 2200);
}

// Theme: follows the OS until the user picks one.
const dark = matchMedia('(prefers-color-scheme: dark)');
export const theme = signal(localStorage.getItem('theme') || (dark.matches ? 'space-dark' : 'space-light'));
if (localStorage.getItem('theme')) document.documentElement.dataset.theme = theme.value;
dark.addEventListener('change', (e) => {
  if (!localStorage.getItem('theme')) theme.value = e.matches ? 'space-dark' : 'space-light';
});
export function toggleTheme() {
  theme.value = theme.value === 'space-dark' ? 'space-light' : 'space-dark';
  localStorage.setItem('theme', theme.value);
  document.documentElement.dataset.theme = theme.value;
}

export const fmtTime = (d) => {
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  if (days <= 0) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (days === 1) return 'Yesterday';
  if (days < 7) return d.toLocaleDateString([], { weekday: 'long' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};
