import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Avatar, Icon, RoomMark } from '../ui.js';
import { MODELS } from '../data.js';
import { ROOM_ICONS } from '../icons.js';
import { TINTS } from '../agent-icons.js';
import { Select, IconPicker } from './Picker.js';
import { ConfirmDelete } from './ConfirmDelete.js';

const HOPS = [1, 20, 10]; // min, max, default
const pickAny = (list) => list[Math.floor(Math.random() * list.length)];
// A new room starts on an icon no other room uses (any icon once all are taken), so rooms differ at a glance.
const freshIcon = (rooms) => {
  const free = ROOM_ICONS.filter(([id]) => !rooms.some((r) => r.icon === id));
  return pickAny(free.length ? free : ROOM_ICONS)[0];
};
const roomIcon = (id, tint) => html`<span class="room-mark" data-tint=${tint}><${Icon} name=${id} size=${24} /></span>`;
// shortcut: derived from the display name (Morning Brief → @morning-brief); read the agent's stored internal name once agents carry one.
const handle = (name) => '@' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// New or edit room (`room` set = edit): you and the agents, coordinated by one built-in facilitator.
// Same dialog and exit as AgentSheet (.sheet in app.css).
export function RoomSheet({ room, rooms, agents, onSave, onDelete, onClose }) {
  const ref = useRef(null);
  const delRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState(room?.name || '');
  const [look, setLook] = useState(() => ({ icon: room?.icon || freshIcon(rooms), tint: room?.tint || pickAny(TINTS) }));
  const [theme, setTheme] = useState(room?.theme || '');
  const [members, setMembers] = useState(() => (room ? room.members.filter((m) => m !== 'me') : []));
  const [model, setModel] = useState(room?.model || '');
  const [hops, setHops] = useState(room?.hops ?? HOPS[2]);
  const [error, setError] = useState('');
  const [hopError, setHopError] = useState('');
  const [closing, setClosing] = useState(false);
  const close = (after = onClose) => { if (closing) return; setClosing(true); setTimeout(after, 140); };
  const toggle = (id) => setMembers(members.includes(id) ? members.filter((m) => m !== id) : [...members, id]);

  useEffect(() => { ref.current.showModal(); }, []);

  const submit = (e) => {
    e.preventDefault();
    const n = name.trim();
    const taken = rooms.some((r) => r.id !== room?.id && r.name.trim().toLowerCase() === n.toLowerCase());
    const err = !n ? 'Give the room a name' : taken ? 'A room with this name already exists' : '';
    const hopErr = hops >= HOPS[0] && hops <= HOPS[1] ? '' : `Enter a number from ${HOPS[0]} to ${HOPS[1]}`; // '' >= 1 is false
    setError(err); setHopError(hopErr);
    if (err || hopErr) { ref.current.querySelector(err ? '#room-name' : '#room-hops').focus(); return; }
    close(() => onSave({ id: room?.id, name: n, theme: theme.trim(), model, hops, members: ['me', ...members], ...look }));
  };

  return html`
    <dialog class="sheet" ref=${ref} aria-labelledby="room-sheet-title" data-closing=${closing || null}
      onCancel=${(e) => { e.preventDefault(); close(); }}
      onClick=${(e) => { if (e.target === ref.current) close(); }}>
      <form onSubmit=${submit} novalidate>
        <header class="sheet-head">
          <h2 id="room-sheet-title">${room ? 'Edit room' : 'New room'}</h2>
        </header>

        <div class="sheet-body">
          <div class="avatar-edit room" data-tint=${look.tint}>
            <span class="avatar-swap" key=${look.icon + look.tint}><${Icon} name=${look.icon} size=${40} /></span>
            <${IconPicker} agent=${look} onChange=${(v) => setLook((l) => ({ ...l, ...v }))} icons=${ROOM_ICONS} renderIcon=${roomIcon} />
          </div>
          <div class="field">
            <label for="room-name">Room name</label>
            <input id="room-name" autofocus value=${name} onInput=${(e) => { setName(e.currentTarget.value); setError(''); }}
              aria-invalid=${!!error} aria-describedby=${error ? 'room-name-error' : 'room-name-hint'} placeholder="For example, Thermal vac test" autocomplete="off" />
            ${error
              ? html`<p class="field-error" id="room-name-error">${error}</p>`
              : html`<p class="field-hint" id="room-name-hint">A unique name shown in the sidebar.</p>`}
          </div>

          <div class="field">
            <label for="room-theme">Theme</label>
            <textarea id="room-theme" rows="3" value=${theme} onInput=${(e) => setTheme(e.currentTarget.value)} aria-describedby="room-theme-hint"></textarea>
            <p class="field-hint" id="room-theme-hint">The shared purpose every member sees when responding.</p>
          </div>

          <fieldset class="field" aria-describedby="room-agents-hint">
            <legend>Agents</legend>
            ${agents.length
              ? html`<div class="group checks">
                  ${agents.map((a) => html`
                    <label><input type="checkbox" checked=${members.includes(a.id)} onChange=${() => toggle(a.id)} /><${Avatar} agent=${a} size=${20} />${a.name}<span class="muted push">${handle(a.name)}</span></label>`)}
                </div>`
              : html`<p class="field-hint">No agents yet.</p>`}
            <p class="field-hint" id="room-agents-hint">The facilitator can delegate work to these agents.</p>
          </fieldset>

          <div class="field">
            <span class="field-label" id="room-fac-label">Facilitator</span>
            <div class="group facilitator" role="group" aria-labelledby="room-fac-label" aria-describedby="room-fac-hint">
              <div class="facilitator-id">
                <span class="side-icon big"><${Icon} name="workflow" size=${16} /></span>Facilitator<span class="muted push">Coordinates this room only</span>
              </div>
              <div>
                <label for="room-model">Model</label>
                <div class="field row-select"><${Select} id="room-model" label="Facilitator model" value=${model} options=${MODELS} onChange=${setModel} /></div>
              </div>
            </div>
            <p class="field-hint" id="room-fac-hint">Every room includes one built-in facilitator that coordinates the agents. The model is used by the facilitator only.</p>
          </div>

          <div class="field hop-field">
            <label for="room-hops">Hop limit</label>
            <input id="room-hops" inputmode="numeric" maxlength="2" autocomplete="off" value=${hops}
              aria-invalid=${!!hopError} aria-describedby=${hopError ? 'room-hops-error' : 'room-hops-hint'}
              onInput=${(e) => { const d = e.currentTarget.value.replace(/\D/g, ''); e.currentTarget.value = d; setHops(d === '' ? '' : Number(d)); setHopError(''); }} />
            ${hopError
              ? html`<p class="field-error" id="room-hops-error">${hopError}</p>`
              : html`<p class="field-hint" id="room-hops-hint">Allowed 1–20. Each agent reply consumes one hop. At the limit, the room waits for you.</p>`}
          </div>
        </div>

        <footer class="sheet-foot">
          ${room && html`<button type="button" class="btn danger" ref=${delRef} onClick=${() => setConfirming(true)}><${Icon} name="trash-2" size=${14} />Delete room</button>`}
          <button type="button" class="btn secondary" onClick=${() => close()}>Cancel</button>
          <button type="submit" class="btn primary">${room ? 'Save' : 'Create room'}</button>
        </footer>
      </form>
    </dialog>
    ${confirming && html`<${ConfirmDelete} name=${room.name} art=${html`<${RoomMark} room=${room} cls="huge" size=${24} />`}
      body="Its conversation goes away for everyone in it. You can't undo this."
      onConfirm=${() => { setConfirming(false); close(() => onDelete(room.id)); }}
      onClose=${() => { setConfirming(false); requestAnimationFrame(() => delRef.current?.focus()); }} />`}`;
}
