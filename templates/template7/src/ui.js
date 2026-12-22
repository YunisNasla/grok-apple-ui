import { html } from 'htm/preact';
import { useState, useRef } from 'preact/hooks';
import { ICONS } from './icons.js';
import { WEEKDAYS } from './data.js';

// Icon markup comes from our own static modules, never from user or agent text.
export const Icon = ({ name, size = 16 }) =>
  html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[name] }} />`;

export { Avatar, lookToward, lookAway } from './agent-icons.js';

// Every room shares one mark: it only says "this is a room"; the name and last message tell rooms apart.
// cls: '' (row), 'big' or 'huge' (tile).
export const RoomMark = ({ size = 16, cls = '' }) =>
  html`<span class=${'side-icon ' + cls}><${Icon} name="messages-square" size=${size} /></span>`;

// Keeps a pane mounted while it plays its exit ([data-closing] in app.css). exitMs must match that exit's CSS duration.
// State lives in a ref too, so handlers registered once (Ctrl K) never act on a stale value.
export function usePresence(initial, exitMs = 140) {
  const [state, setState] = useState(initial ? 'open' : 'closed');
  const now = useRef(state);
  const timer = useRef();
  const set = (s) => { now.current = s; setState(s); };
  const show = () => { clearTimeout(timer.current); set('open'); };
  const hide = () => {
    if (now.current !== 'open') return;
    set('closing');
    timer.current = setTimeout(() => set('closed'), exitMs);
  };
  // Returns whether it is now opening, so callers can remember the choice.
  const toggle = () => (now.current === 'open' ? (hide(), false) : (show(), true));
  return { open: state !== 'closed', closing: state === 'closing', show, hide, toggle };
}

export const PersonAvatar = ({ person, size = 24 }) =>
  html`<span class="person" style=${{ '--size': size + 'px' }} aria-hidden="true">${person.initials}</span>`;

// The signature: one line saying what an agent is doing now and what comes next.
// Sidebar form: the state and the next run first, so the part that matters survives a narrow column.
function statusShortLine(a) {
  const when = (a.next || '').replace(/^(Today|Tomorrow)/, (w) => w.toLowerCase());
  const next = a.wasPaused ? 'schedule paused'
    : isManual(a) || !when ? 'runs when you start it' : `next ${when}`;
  if (a.status === 'running') return `Running · ${next}`;
  if (a.status === 'paused') return 'Paused';
  if (a.status === 'failed') return `Failed · ${next}`;
  return next[0].toUpperCase() + next.slice(1);
}

export function statusLine(a) {
  const lc = (t) => (t || '').replace(/^(Today|Tomorrow|Yesterday)/, (w) => w.toLowerCase());
  const when = lc(a.next), last = lc(a.last);
  const next = a.wasPaused ? 'schedule paused' // a manual run on a paused agent
    : isManual(a) || !when ? 'runs when you start it' : `next run ${when}`;
  if (a.status === 'running') return `${a.doing || 'Working'} · ${next}`;
  if (a.status === 'paused') return `Paused · last ran ${last}`;
  if (a.status === 'failed') return `Last run failed ${last} · ${next}`;
  return `${next[0].toUpperCase() + next.slice(1)} · last ran ${last}`;
}

// Tooltip for the chat header's Stop button.
export const stopTitle = (a) => (isManual(a) ? 'Ends this run'
  : a.wasPaused ? 'Ends this run. The schedule stays paused.' : 'Ends this run. Scheduled runs continue.');

// The chat header's state: one word that matches its dot. A waiting approval outranks everything, as it needs you.
export function headerStatus(a, awaiting) {
  if (awaiting) return { state: 'awaiting', text: 'Awaiting approval' };
  if (a.status === 'running') return { state: 'running', text: 'Running task' };
  if (a.status === 'paused') return { state: 'paused', text: 'Paused' };
  if (a.status === 'failed') return { state: 'failed', text: `Failed task ${(a.last || '').match(/\d{1,2}:\d{2} [AP]M/)?.[0] ?? ''}`.trim() };
  return { state: 'ready', text: 'Ready' };
}

// A thread with an approval card still waiting on you (state null). Header and sidebar dots share it via agentState.
export const isAwaiting = (msgs) => !!msgs?.some((m) => m.approval && !m.approval.state);
export const agentState = (a, msgs) => headerStatus(a, isAwaiting(msgs));

// An Activity row's state, read from the message it's about so it follows your answer: awaiting, approved, denied, failed, connected or null.
export function itemState(item, threads) {
  if (item.failed) return 'failed';
  const { approval, connect } = threads[item.agent]?.[item.msg] ?? {};
  if (connect) return connect.connected ? 'connected' : 'awaiting';
  if (approval) return approval.state === 'sending' ? 'approved' : approval.state ?? 'awaiting';
  return null;
}

// Keyed by its text, so each change crossfades in (see .status-text in app.css).
// header: the chat header's state line (headerStatus); otherwise the sidebar's short line.
export function StatusLine({ agent, live, short, header, awaiting }) {
  if (header) {
    const { state, text } = headerStatus(agent, awaiting);
    return html`
      <p class="status-line" data-status=${state} aria-live=${live ? 'polite' : null}>
        ${state !== 'paused' && html`<${StatusDot} status=${state} />`}<span class="status-text" key=${text}>${text}</span>
      </p>`;
  }
  const full = statusLine(agent);
  const text = short ? statusShortLine(agent) : full;
  return html`
    <p class="status-line" data-status=${agent.status} aria-live=${live ? 'polite' : null} title=${short ? full : null}>
      ${(short || agent.status !== 'paused') && html`<${StatusDot} status=${agent.status} />`}<span class="status-text" key=${text}>${!short && agent.status === 'running' && html`<span class="sr-only">Running: </span>`}${text}</span>
    </p>`;
}

export function statusShort(a) {
  if (a.status === 'running') return 'Running';
  if (a.status === 'paused') return 'Paused';
  if (a.status === 'failed') return 'Failed';
  if (isManual(a)) return 'Manual';
  const m = a.next.match(/^(.*?)\s*(\d{1,2}:\d{2} [AP]M)$/); // "Today 4:00 PM" -> "4:00 PM", "Fri 9:00 AM" -> "Fri"
  return !m ? a.next : m[1] === 'Today' ? m[2] : m[1];
}

export const StatusDot = ({ status }) => html`<span class="dot" data-status=${status} aria-hidden="true"></span>`;

// How many new items an agent (or Activity) has. Stays mounted at zero, holding its last number while it fades out.
export function Count({ n }) {
  const last = useRef(n);
  if (n) last.current = n;
  return html`<span class="count" data-on=${n > 0}>${last.current > 99 ? '99+' : last.current}<span class="sr-only"> new</span></span>`;
}

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

// "Run automatically" off, or no days picked, means the agent runs only when you start it.
export const isManual = (a) => !a.auto || !a.days?.length;

// "Weekdays", "Every day", "Weekends", or the days themselves, Monday first: "Mon, Wed, Fri".
export function scheduleLabel(a) {
  const names = WEEKDAYS.filter(([n]) => a.days.includes(n)).map(([, name]) => name).join(', ');
  return { 'Mon, Tue, Wed, Thu, Fri, Sat, Sun': 'Every day', 'Mon, Tue, Wed, Thu, Fri': 'Weekdays', 'Sat, Sun': 'Weekends' }[names] ?? names;
}

const minutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// The next time this schedule fires, as a label: "Today 4:00 PM", "Tomorrow …", "Mon …", or "Dec 22 …" a week out.
// Runs start at From and repeat every `every` minutes while before Until; once a day runs at From only.
// `now` is a parameter only for testing.
// shortcut: demo label, not a real scheduler, and nothing stops a run at Until; replace with what the agent service reports.
export function nextRun(a, now = new Date()) {
  if (isManual(a)) return '';
  const from = minutes(a.from), until = minutes(a.until);
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  for (let d = 0; d <= 7; d++) {
    const day = new Date(today); day.setDate(day.getDate() + d);
    if (!a.days.includes(day.getDay())) continue;
    for (let t = from; t === from || (a.every < 1440 && t < until); t += a.every) {
      const at = new Date(day); at.setMinutes(t);
      if (at <= now) continue;
      const hhmm = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
      const label = d === 0 ? 'Today' : d === 1 ? 'Tomorrow'
        : d < 7 ? at.toLocaleDateString('en-US', { weekday: 'short' })
        : at.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return `${label} ${formatTime(hhmm)}`;
    }
  }
  return '';
}

// Message times. `stamp` heads a chat block: "Today 9:12 AM", "Yesterday 9:12 AM", then "Tue, Dec 16 9:12 AM".
export const clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export function stamp(t, now = Date.now()) {
  const midnight = (x) => new Date(x).setHours(0, 0, 0, 0);
  const days = Math.round((midnight(now) - midnight(t)) / 864e5); // round: DST days are 23 or 25 hours
  const day = days === 0 ? 'Today' : days === 1 ? 'Yesterday'
    : new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return `${day} ${clock(t)}`;
}
