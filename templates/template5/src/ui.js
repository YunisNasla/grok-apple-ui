import { html } from 'htm/preact';
import { useState, useRef } from 'preact/hooks';
import { ICONS } from './icons.js';

// Icon markup comes from our own static modules, never from user or agent text.
export const Icon = ({ name, size = 16 }) =>
  html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[name] }} />`;

export { Avatar } from './agent-icons.js';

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
  const next = a.schedule === 'Only when I run it' || !when ? 'runs when you start it' : `next ${when}`;
  if (a.status === 'running') return `Running · ${next}`;
  if (a.status === 'paused') return 'Paused';
  if (a.status === 'failed') return `Failed · ${next}`;
  return next[0].toUpperCase() + next.slice(1);
}

export function statusLine(a) {
  const lc = (t) => (t || '').replace(/^(Today|Tomorrow|Yesterday)/, (w) => w.toLowerCase());
  const when = lc(a.next), last = lc(a.last);
  const next = a.schedule === 'Only when I run it' || !when ? 'runs when you start it' : `next run ${when}`;
  if (a.status === 'running') return `${a.doing || 'Working'} · ${next}`;
  if (a.status === 'paused') return `Paused · last ran ${last}`;
  if (a.status === 'failed') return `Last run failed ${last} · ${next}`;
  return `${next[0].toUpperCase() + next.slice(1)} · last ran ${last}`;
}

// Keyed by its text, so each change crossfades in (see .status-text in app.css).
export function StatusLine({ agent, live, short }) {
  const full = statusLine(agent);
  const text = short ? statusShortLine(agent) : full;
  return html`
    <p class="status-line" data-status=${agent.status} aria-live=${live ? 'polite' : null} title=${short ? full : null}>
      <${StatusDot} status=${agent.status} /><span class="status-text" key=${text}>${!short && agent.status === 'running' && html`<span class="sr-only">Running: </span>`}${text}</span>
    </p>`;
}

export function statusShort(a) {
  if (a.status === 'running') return 'Running';
  if (a.status === 'paused') return 'Paused';
  if (a.status === 'failed') return 'Failed';
  if (a.schedule === 'Only when I run it') return 'Manual';
  const m = a.next.match(/^(.*?)\s*(\d{1,2}:\d{2} [AP]M)$/); // "Today 4:00 PM" -> "4:00 PM", "Fri 9:00 AM" -> "Fri"
  return !m ? a.next : m[1] === 'Today' ? m[2] : m[1];
}

export const StatusDot = ({ status }) => html`<span class="dot" data-status=${status} aria-hidden="true"></span>`;

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

// shortcut: demo label, not a real scheduler; replace with the next run time the agent service reports.
export function nextRun(schedule, time) {
  if (schedule === 'Only when I run it') return '';
  const day = schedule === 'Every week' ? new Date().toLocaleDateString('en-US', { weekday: 'short' }) : 'Tomorrow';
  return `${day} ${formatTime(time)}`;
}
