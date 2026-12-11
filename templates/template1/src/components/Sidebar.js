import { html } from 'htm/preact';
import { useEffect, useRef } from 'preact/hooks';
import autoAnimate from '../../vendor/auto-animate.mjs';
import { Icon } from '../icons.js';
import { AgentTile, RoomTile, PersonAvatar } from './Avatar.js';
import { me } from '../data.js';
import { agents, rooms, activeId, view, query, select, lastTime, fmtTime, theme, toggleTheme, thinking, creating } from '../state.js';

const byRecent = (a, b) => lastTime(b) - lastTime(a);
const matches = (c) => c.name.toLowerCase().includes(query.value.trim().toLowerCase());

function preview(c) {
  if (thinking.value === c.id) return 'Thinking…';
  const last = c.thread.at(-1);
  if (!last) return c.desc;
  return (last.from === 'user' ? 'You: ' : '') + (last.text || '…');
}

function Row({ c, tile }) {
  const on = view.value === 'chat' && activeId.value === c.id;
  return html`<li>
    <button class=${`row ${on ? 'is-active' : ''}`} aria-current=${on ? 'page' : undefined} onClick=${() => select(c.id)}>
      ${tile}
      <span class="row-body">
        <span class="row-top">
          <span class="row-name">${c.name}</span>
          ${c.thread.length > 0 && html`<time class="row-time">${fmtTime(lastTime(c))}</time>`}
        </span>
        <span class="row-preview">${preview(c)}</span>
      </span>
      ${c.unread > 0 && html`<span class="unread" aria-label=${`${c.unread} unread`} />`}
    </button>
  </li>`;
}

function useAutoAnimate() {
  const ref = useRef();
  useEffect(() => { ref.current && autoAnimate(ref.current, { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }); }, []);
  return ref;
}

export function Sidebar() {
  const search = useRef();
  const agentList = useAutoAnimate();
  const roomList = useAutoAnimate();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current.focus(); search.current.select(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const shownAgents = agents.value.filter(matches).sort(byRecent);
  const shownRooms = rooms.value.filter(matches).sort(byRecent);
  const activityCount = agents.value.filter((a) => a.unread).length;

  // Enter in search opens the top match without animation (keyboard action).
  const onSearchKey = (e) => {
    if (e.key === 'Enter') { const first = shownAgents[0] || shownRooms[0]; if (first) { select(first.id, { animate: false }); query.value = ''; e.target.blur(); } }
    if (e.key === 'Escape') { query.value = ''; e.target.blur(); e.stopPropagation(); }
  };

  return html`<aside class="sidebar" data-theme="space-pane" aria-label="Agents and rooms">
    <header class="side-head">
      <span class="brand"><span class="brand-mark"><${Icon} name="sparkle" size=${15} /></span>Space Agents</span>
      <button class="btn btn-ghost btn-square btn-sm" aria-label="New agent" title="New agent" onClick=${() => (creating.value = true)}><${Icon} name="plus" /></button>
    </header>

    <label class="search">
      <${Icon} name="magnifying-glass" size=${16} />
      <input ref=${search} type="search" placeholder="Search" aria-label="Search agents and rooms"
        value=${query.value} onInput=${(e) => (query.value = e.target.value)} onKeyDown=${onSearchKey} />
      <kbd class="kbd kbd-xs">Ctrl K</kbd>
    </label>

    <nav class="side-scroll">
      <button class=${`row row-plain ${view.value === 'activity' ? 'is-active' : ''}`} onClick=${() => (view.value = 'activity')}>
        <span class="row-icon"><${Icon} name="tray" /></span>
        <span class="row-name">Activity</span>
        ${activityCount > 0 && html`<span class="badge badge-sm badge-primary ml-auto">${activityCount}</span>`}
      </button>

      <h2 class="side-label">Agents</h2>
      <ul ref=${agentList} class="rows">
        ${shownAgents.map((a) => html`<${Row} key=${a.id} c=${a} tile=${html`<${AgentTile} agent=${a} size="md" status animate=${view.value === 'chat' && activeId.value === a.id ? 'select' : true} />`} />`)}
      </ul>
      ${shownAgents.length === 0 && html`<p class="side-empty">No agents match “${query.value}”.</p>`}

      <h2 class="side-label">Rooms</h2>
      <ul ref=${roomList} class="rows">
        ${shownRooms.map((r) => html`<${Row} key=${r.id} c=${r} tile=${html`<${RoomTile} room=${r} />`} />`)}
      </ul>
    </nav>

    <footer class="side-foot">
      <button class="row row-plain"><span class="row-icon"><${Icon} name="plugs" /></span><span class="row-name">Plugins</span></button>
      <div class="me">
        <${PersonAvatar} name=${me.name} size="md" />
        <span class="me-body">
          <span class="row-name">${me.name}</span>
          <span class="me-status"><span class="dot-ok" />Luna · Ready</span>
        </span>
        <button class="btn btn-ghost btn-square btn-sm" onClick=${toggleTheme}
          aria-label=${theme.value === 'space-dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          <${Icon} name=${theme.value === 'space-dark' ? 'sun' : 'moon'} />
        </button>
      </div>
    </footer>
  </aside>`;
}
