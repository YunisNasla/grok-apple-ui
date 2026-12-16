import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Icon } from '../ui.js';
import { people } from '../data.js';

// New or edit room: a name and who is in it (`room` set = edit). Same dialog and exit as AgentSheet (.sheet in app.css).
export function RoomSheet({ room, agents, onSave, onClose }) {
  const ref = useRef(null);
  const [name, setName] = useState(room?.name || '');
  const [members, setMembers] = useState(() => (room ? room.members.filter((m) => m !== 'me') : []));
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);
  const close = (after = onClose) => { if (closing) return; setClosing(true); setTimeout(after, 140); };
  const toggle = (id) => setMembers(members.includes(id) ? members.filter((m) => m !== id) : [...members, id]);

  useEffect(() => { ref.current.showModal(); }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Give the room a name'); ref.current.querySelector('#room-name').focus(); return; }
    close(() => onSave({ id: room?.id, name: name.trim(), members: ['me', ...members] }));
  };

  return html`
    <dialog class="sheet" ref=${ref} aria-labelledby="room-sheet-title" data-closing=${closing || null}
      onCancel=${(e) => { e.preventDefault(); close(); }}
      onClick=${(e) => { if (e.target === ref.current) close(); }}>
      <form onSubmit=${submit} novalidate>
        <header class="sheet-head">
          <span class="side-icon big"><${Icon} name="hash" /></span>
          <h2 id="room-sheet-title">${room ? 'Edit room' : 'New room'}</h2>
        </header>

        <div class="sheet-body">
          <div class="field">
            <label for="room-name">Name</label>
            <input id="room-name" autofocus value=${name} onInput=${(e) => { setName(e.currentTarget.value); setError(''); }}
              aria-invalid=${!!error} aria-describedby=${error ? 'room-name-error' : null} placeholder="For example, Thermal vac test" autocomplete="off" />
            ${error && html`<p class="field-error" id="room-name-error">${error}</p>`}
          </div>

          <fieldset class="field">
            <legend>People</legend>
            <div class="group checks">
              ${Object.values(people).map((p) => html`
                <label><input type="checkbox" checked=${members.includes(p.id)} onChange=${() => toggle(p.id)} />${p.name}</label>`)}
            </div>
          </fieldset>

          <fieldset class="field">
            <legend>Agents</legend>
            <div class="group checks">
              ${agents.map((a) => html`
                <label><input type="checkbox" checked=${members.includes(a.id)} onChange=${() => toggle(a.id)} />${a.name}</label>`)}
            </div>
          </fieldset>
        </div>

        <footer class="sheet-foot">
          <button type="button" class="btn secondary" onClick=${() => close()}>Cancel</button>
          <button type="submit" class="btn primary">${room ? 'Save' : 'Create room'}</button>
        </footer>
      </form>
    </dialog>`;
}
