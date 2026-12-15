import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Avatar } from '../ui.js';
import { AGENT_ICONS, TINTS } from '../agent-icons.js';
import { SOURCES, SCHEDULES } from '../data.js';

const BLANK = { name: '', description: '', instructions: '', icon: 'classic', tint: 'blue', pinned: 0, schedule: 'Only when I run it', time: '09:00', sources: [] };

export function AgentSheet({ agent, pinFull, onSave, onClose }) {
  const ref = useRef(null);
  // A new agent starts on a random color; editing keeps the agent's own.
  const [v, setV] = useState(() => agent ? { ...agent } : { ...BLANK, tint: TINTS[Math.floor(Math.random() * TINTS.length)] });
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);
  // Icons animate only once you pick one, so the preselected icon stays still when the sheet opens.
  const [picked, setPicked] = useState(false);
  // Play the short exit (see .sheet[data-closing]) before unmounting. Keep in step with --duration-fast.
  const close = (after = onClose) => { if (closing) return; setClosing(true); setTimeout(after, 140); };
  const set = (k) => (e) => setV({ ...v, [k]: e.currentTarget.value });

  useEffect(() => { ref.current.showModal(); }, []);

  const submit = (e) => {
    e.preventDefault();
    const name = v.name.trim();
    if (!name) { setError('Give the agent a name'); ref.current.querySelector('#agent-name').focus(); return; }
    const values = { ...v, name, description: v.description.trim(), instructions: v.instructions.trim() };
    close(() => onSave(values));
  };
  const toggleSource = (s) => setV({ ...v, sources: v.sources.includes(s) ? v.sources.filter((x) => x !== s) : [...v.sources, s] });

  return html`
    <dialog class="sheet" ref=${ref} aria-labelledby="sheet-title" data-closing=${closing || null}
      onCancel=${(e) => { e.preventDefault(); close(); }}
      onClick=${(e) => { if (e.target === ref.current) close(); }}>
      <form onSubmit=${submit} novalidate>
        <header class="sheet-head">
          <${Avatar} agent=${v} size=${40} />
          <h2 id="sheet-title">${agent ? 'Edit agent' : 'New agent'}</h2>
        </header>

        <div class="sheet-body">
          <div class="field">
            <label for="agent-name">Name</label>
            <input id="agent-name" autofocus value=${v.name} onInput=${(e) => { set('name')(e); setError(''); }}
              aria-invalid=${!!error} aria-describedby=${error ? 'name-error' : null} placeholder="For example, Weekly Report" autocomplete="off" />
            ${error && html`<p class="field-error" id="name-error">${error}</p>`}
          </div>

          <fieldset class="field">
            <legend>Icon</legend>
            <div class="group appearance" data-tint=${v.tint}>
              <div class="icon-grid" data-picked=${picked || null}>
                ${AGENT_ICONS.map((i) => html`
                  <label class="icon-choice" title=${i.label}>
                    <input type="radio" name="icon" value=${i.id} checked=${v.icon === i.id} onChange=${(e) => { set('icon')(e); setPicked(true); }} />
                    <${Avatar} agent=${{ icon: i.id, tint: v.tint }} size=${52} />
                    <span class="sr-only">${i.label}</span>
                  </label>`)}
              </div>
              <div class="tint-row">
                ${TINTS.map((t) => html`
                  <label class="tint-choice" title=${t}>
                    <input type="radio" name="tint" value=${t} checked=${v.tint === t} onChange=${set('tint')} />
                    <span data-tint=${t}></span><span class="sr-only">${t === 'ink' ? 'Black or white' : t}</span>
                  </label>`)}
              </div>
            </div>
          </fieldset>

          <div class="field">
            <label for="agent-desc">Description</label>
            <input id="agent-desc" value=${v.description} onInput=${set('description')} placeholder="What this agent does, in one line" />
          </div>

          <div class="field">
            <label for="agent-instr">Instructions</label>
            <textarea id="agent-instr" rows="4" value=${v.instructions} onInput=${set('instructions')}
              placeholder="Tell the agent what to do, what to read and what never to do"></textarea>
          </div>

          <div class="field-row">
            <div class="field">
              <label for="agent-schedule">Schedule</label>
              <select id="agent-schedule" value=${v.schedule} onChange=${set('schedule')}>
                ${SCHEDULES.map((s) => html`<option value=${s}>${s}</option>`)}
              </select>
            </div>
            <div class="field">
              <label for="agent-time">Time</label>
              <input id="agent-time" type="time" value=${v.time} onInput=${set('time')} disabled=${v.schedule === 'Only when I run it'} />
            </div>
          </div>

          <fieldset class="field">
            <legend>Data sources</legend>
            <div class="group checks">
              ${SOURCES.map((s) => html`
                <label><input type="checkbox" checked=${v.sources.includes(s)} onChange=${() => toggleSource(s)} />${s}</label>`)}
            </div>
          </fieldset>

          <div class="group checks">
            <label><input type="checkbox" checked=${!!v.pinned} disabled=${pinFull && !agent?.pinned}
              onChange=${(e) => setV({ ...v, pinned: e.currentTarget.checked ? agent?.pinned || Date.now() : 0 })} />
              Pin to the top of the sidebar${pinFull && !agent?.pinned && html`<span class="muted push">3 pinned already</span>`}</label>
          </div>
        </div>

        <footer class="sheet-foot">
          <button type="button" class="btn secondary" onClick=${() => close()}>Cancel</button>
          <button type="submit" class="btn primary">${agent ? 'Save' : 'Create agent'}</button>
        </footer>
      </form>
    </dialog>`;
}
