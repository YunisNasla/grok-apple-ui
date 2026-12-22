import { html } from 'htm/preact';
import { useState, useRef, useLayoutEffect } from 'preact/hooks';
import { Icon, Avatar, PersonAvatar, StatusLine, StatusDot, Count, agentState, usePresence, RoomMark, lookToward, lookAway } from '../ui.js';
import { ContextMenu } from './ContextMenu.js';
import { ConfirmDelete } from './ConfirmDelete.js';
import { me } from '../data.js';

const isMac = /Mac/.test(navigator.platform);
const MAX_PINS = 3;
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --ease-out in tokens.css
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- FLIP: when tiles or rows come and go, everything else slides from where it was ----
// [data-flip] marks each block that can move. An agent moving between a tile and a row is a
// new block at the other end; its avatar (data-flip="avatar-<id>") flies across and its label fades in.
const rects = (root) => new Map([...root.querySelectorAll('[data-flip]')].map((el) => [el.dataset.flip, el.getBoundingClientRect()]));
const play = (el, frames, duration, delay = 0) =>
  el.animate(frames, { duration, delay, easing: EASE, fill: 'backwards', id: 'flip' });
function move(el, was, now, scale) {
  const dx = was.left - now.left, dy = was.top - now.top, s = scale ? was.width / now.width : 1;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && s === 1) return;
  play(el, [{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], 320); // 320ms = --duration
}
function flip(root, before) {
  // Start from wherever things are now, mid-flight included: `before` was read with any running transform.
  root.getAnimations({ subtree: true }).forEach((a) => a.id === 'flip' && a.cancel());
  const after = rects(root);
  const reduce = still();
  for (const el of root.querySelectorAll('[data-flip]')) {
    const key = el.dataset.flip;
    if (key.startsWith('avatar-')) continue; // moves with its tile or row, below
    if (before.has(key)) { if (!reduce) move(el, before.get(key), after.get(key)); continue; }
    const av = el.querySelector('[data-flip^="avatar-"]');
    const from = av && before.get(av.dataset.flip);
    if (!from) { play(el, [{ opacity: 0, transform: reduce ? 'none' : 'scale(0.95)' }, { opacity: 1, transform: 'none' }], 240); continue; }
    if (!reduce) move(av, from, after.get(av.dataset.flip), true);
    // The avatar leads; name, status dot and selection land just behind it.
    el.querySelectorAll('.flip-fade').forEach((f) => play(f, [{ opacity: 0, filter: 'blur(2px)' }, { opacity: 1, filter: 'none' }], 240, 60));
    el.querySelectorAll('.pin-avatar .dot').forEach((d) => play(d, [{ opacity: 0, transform: reduce ? 'none' : 'scale(0.6)' }, { opacity: 1, transform: 'none' }], 200, 180));
    el.querySelectorAll('[aria-current]').forEach((s) => play(s, [{ backgroundColor: 'transparent' }], 240));
  }
}

// ---- The hovered agent's Roxie turns to look at the pointer (lookToward in agent-icons.js) ----
let watching = null;
function lookAt(e) {
  const svg = e.target.closest('.pin, .agent-row')?.querySelector('svg.avatar') || null;
  if (svg !== watching) { lookAway(watching); watching = svg; }
  if (svg) lookToward(svg, e);
}
const stopLooking = () => { lookAway(watching); watching = null; };

// In the icon rail (html[data-rail], app.css) names are hidden; `title` keeps every row named there.
// The agent's latest message in its chat, one line, like a messaging app. A new agent with no messages yet shows its status instead.
const lastSaid = (msgs = []) => {
  const m = msgs.findLast((x) => x.from && x.from !== 'me' && x.text);
  return m ? html`<span class="side-preview">${m.text}</span>` : null;
};

// A room's last message with who said it ("Brief: …", "You: …").
const roomSaid = (msgs = [], agents) => {
  const m = msgs.findLast((x) => x.from && x.text);
  return m && html`<span class="side-preview">${m.from === 'me' ? 'You' : agents.find((a) => a.id === m.from)?.name}: ${m.text}</span>`;
};

export function Sidebar({ agents, items, threads, rooms, view, theme, actions }) {
  const on = (kind, id) => view.kind === kind && view.id === id;
  const pinned = agents.filter((a) => a.pinned).sort((a, b) => a.pinned - b.pinned);
  const rest = agents.filter((a) => !a.pinned);
  const unread = (id) => items.filter((i) => i.unread && (!id || i.agent === id)).length; // no id: every agent's
  const go = (next) => (e) => { e.preventDefault(); actions.open(next); };

  const scroll = useRef(null);
  const shot = useRef({ key: null, rects: null });
  const layoutKey = [pinned, rest, rooms].map((list) => list.map((x) => x.id).join()).join('|');
  // Read the old layout here, during render: the DOM has not been patched yet. Only list changes trigger it.
  if (shot.current.key !== null && shot.current.key !== layoutKey && scroll.current) shot.current.rects = rects(scroll.current);
  shot.current.key = layoutKey;
  useLayoutEffect(() => {
    if (shot.current.rects) { flip(scroll.current, shot.current.rects); shot.current.rects = null; }
  }, [layoutKey]);

  // Agents and rooms share one menu and one delete confirmation. `kind` is 'agent' or 'room'.
  const [menu, setMenu] = useState(null); // { kind, item, x, y, kb, from }
  const [doomed, setDoomed] = useState(null); // { kind, item } waiting on the delete confirmation
  const pop = usePresence(false, 100); // 100ms = .menu[data-closing] in app.css
  const openMenu = (kind, item) => (e) => {
    e.preventDefault();
    const r = e.currentTarget.getBoundingClientRect();
    // The keyboard menu key has no pointer position: anchor to the row instead.
    const kb = !(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
    setMenu({ kind, item, from: e.currentTarget, kb, x: kb ? r.left + 12 : e.clientX, y: kb ? r.bottom - 4 : e.clientY, n: (menu?.n || 0) + 1 });
    pop.show();
  };
  // The + menu hangs under its button, not at the pointer.
  const openNew = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ kind: 'new', item: { name: 'New' }, from: e.currentTarget, kb: e.detail === 0, x: r.left, y: r.bottom + 6, n: (menu?.n || 0) + 1 });
    pop.show();
  };
  const closeMenu = (refocus) => { pop.hide(); if (refocus === true) menu.from.focus(); };
  // Act first, then fade the menu out, so nothing waits on the exit.
  const pick = (fn) => () => { fn(); pop.hide(); };
  const linkOf = (kind, id) => scroll.current?.querySelector(kind === 'room'
    ? `[data-flip="room-${id}"] a` : `[data-flip="pin-${id}"] a, [data-flip="row-${id}"] a`);
  // The row leaves first, then the list closes the gap (flip above).
  const remove = ({ kind, item }) => {
    const block = linkOf(kind, item.id)?.closest('li');
    const done = () => {
      (kind === 'room' ? actions.removeRoom : actions.remove)(item.id);
      scroll.current?.querySelector('[data-flip="activity"]').focus();
    };
    if (!block) return done();
    block.style.pointerEvents = 'none';
    block.animate([{ opacity: 0, transform: still() ? 'none' : 'scale(0.96)' }], { duration: 160, easing: EASE, fill: 'forwards' }).finished.then(done, done);
  };
  const menuItems = ({ kind, item: a }) => {
    if (kind === 'new') return [
      { label: 'New agent', icon: 'bot', run: pick(actions.newAgent) },
      { label: 'New room', icon: 'messages-square', run: pick(actions.createRoom) }, // the rooms' own mark (RoomMark)
    ];
    if (kind === 'room') return [
      { label: 'Edit room', icon: 'pencil', run: pick(() => actions.editRoom(a)) },
      'sep',
      { label: 'Delete room', icon: 'trash-2', danger: true, run: pick(() => setDoomed({ kind, item: a })) },
    ];
    const full = !a.pinned && pinned.length >= MAX_PINS;
    return [
      { label: a.pinned ? 'Unpin' : 'Pin', icon: a.pinned ? 'pin-off' : 'pin', disabled: full, hint: full && `${MAX_PINS} max`,
        run: pick(() => { actions.togglePin(a.id); requestAnimationFrame(() => linkOf(kind, a.id)?.focus()); }) },
      { label: 'Edit agent', icon: 'pencil', run: pick(() => actions.edit(a)) },
      'sep',
      { label: 'Delete agent', icon: 'trash-2', danger: true, run: pick(() => setDoomed({ kind, item: a })) },
    ];
  };

  return html`
    <nav class="sidebar" aria-label="Rooms and agents">
      <div class="side-top">
        <button class="btn pill side-round has-tip" onClick=${actions.openPalette} aria-label="Search or jump to" aria-keyshortcuts=${isMac ? 'Meta+K' : 'Control+K'}>
          <${Icon} name="magnifier" size=${16} /><span class="tip" aria-hidden="true">Search</span>
        </button>
        <button class="btn pill side-round has-tip" onClick=${openNew} aria-label="New" aria-haspopup="menu" aria-expanded=${!!(pop.open && menu?.kind === 'new')}>
          <${Icon} name="plus" size=${18} /><span class="tip" aria-hidden="true">New</span>
        </button>
      </div>

      <div class="side-scroll" ref=${scroll} onPointerMove=${lookAt} onPointerLeave=${stopLooking}>
        ${pinned.length > 0 && html`
          <ul class="pinned" role="list" aria-label="Pinned agents" style=${{ '--n': pinned.length }}>
            ${pinned.map((a) => html`
              <li key=${a.id} data-flip=${'pin-' + a.id}>
                <a class="pin" href="#" data-tint=${a.tint} aria-current=${on('agent', a.id) ? 'page' : null} title=${`${a.name} · ${agentState(a, threads[a.id]).text}`}
                  onClick=${go({ kind: 'agent', id: a.id })} onContextMenu=${openMenu('agent', a)}>
                  <span class="pin-avatar" data-flip=${'avatar-' + a.id}><${Avatar} agent=${a} size=${48} /><${StatusDot} status=${agentState(a, threads[a.id]).state} /><${Count} n=${unread(a.id)} /></span>
                  <span class="pin-name flip-fade">${a.name}</span>
                  <span class="sr-only">, ${agentState(a, threads[a.id]).text}</span>
                </a>
              </li>`)}
          </ul>`}

        <a class="side-row" href="#" data-flip="activity" aria-current=${view.kind === 'activity' ? 'page' : null} title="Activity" onClick=${go({ kind: 'activity' })}>
          <span class="side-icon"><${Icon} name="activity" /></span>
          <span class="side-name">Activity</span>
          <${Count} n=${unread()} />
        </a>
        <a class="side-row" href="#" data-flip="manager" aria-current=${view.kind === 'manager' ? 'page' : null} title="Manage agents" onClick=${go({ kind: 'manager' })}>
          <span class="side-icon"><${Icon} name="settings-2" /></span>
          <span class="side-name">Manage agents</span>
        </a>

        <div class="side-head" data-flip="rooms-head">
          <h2>Rooms</h2>
        </div>
        <ul role="list">
          ${rooms.map((r) => html`
            <li key=${r.id} data-flip=${'room-' + r.id}>
              <a class="side-row room-row" href="#" aria-current=${on('room', r.id) ? 'page' : null} title=${r.name}
                onClick=${go({ kind: 'room', id: r.id })} onContextMenu=${openMenu('room', r)}>
                <${RoomMark} />
                <span class="side-text">
                  <span class="side-name">${r.name}</span>
                  ${roomSaid(threads['room:' + r.id], agents)}
                </span>
              </a>
            </li>`)}
        </ul>

        <div class="side-head" data-flip="agents-head">
          <h2>Agents</h2>
        </div>
        <ul role="list">
          ${rest.map((a) => html`
            <li key=${a.id} data-flip=${'row-' + a.id}>
              <a class="side-row agent-row" href="#" aria-current=${on('agent', a.id) ? 'page' : null} title=${`${a.name} · ${agentState(a, threads[a.id]).text}`}
                onClick=${go({ kind: 'agent', id: a.id })} onContextMenu=${openMenu('agent', a)}>
                <span class="row-avatar" data-flip=${'avatar-' + a.id}><${Avatar} agent=${a} size=${32} /><${StatusDot} status=${agentState(a, threads[a.id]).state} /></span>
                <span class="side-text flip-fade">
                  <span class="side-name">${a.name}</span>
                  ${lastSaid(threads[a.id]) ?? html`<${StatusLine} agent=${a} short />`}
                </span>
                <${Count} n=${unread(a.id)} />
              </a>
            </li>`)}
        </ul>
      </div>

      <div class="side-foot">
        <${PersonAvatar} person=${me} size=${24} />
        <span class="side-name">${me.name}</span>
        <button class="icon-btn small" onClick=${actions.toggleTheme}
          aria-label=${theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          title=${theme === 'light' ? 'Dark theme' : 'Light theme'}>
          <${Icon} name=${theme === 'light' ? 'moon' : 'sun'} size=${14} />
        </button>
      </div>

      ${pop.open && menu && html`<${ContextMenu} key=${menu.n} x=${menu.x} y=${menu.y} kb=${menu.kb} label=${menu.item.name}
        items=${menuItems(menu)} closing=${pop.closing} onClose=${closeMenu} />`}
      ${doomed && html`<${ConfirmDelete} name=${doomed.item.name}
        art=${doomed.kind === 'room'
          ? html`<${RoomMark} cls="huge" size=${24} />`
          : html`<${Avatar} agent=${doomed.item} size=${48} />`}
        body=${doomed.kind === 'room'
          ? 'Its conversation goes away for everyone in it. You can\'t undo this.'
          : 'It stops running and leaves its rooms. You can\'t undo this.'}
        onConfirm=${() => { setDoomed(null); remove(doomed); }}
        onClose=${() => { setDoomed(null); requestAnimationFrame(() => linkOf(doomed.kind, doomed.item.id)?.focus()); }} />`}
    </nav>`;
}
