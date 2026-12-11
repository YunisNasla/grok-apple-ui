import { useState, useEffect, useRef } from 'preact/hooks';
import { html } from 'htm/preact';
import { AGENT_ICONS, TINTS, Avatar } from '../agent-icons.js';
import { Icon } from '../icons.js';

export function NewAgent({ onCreate, onClose }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(AGENT_ICONS[0].id);
  const [tint, setTint] = useState(TINTS[0]);
  const dialog = useRef();

  useEffect(() => { dialog.current.showModal(); }, []);

  const submit = (e) => {
    e.preventDefault();
    if (name.trim()) onCreate({ name: name.trim(), icon, tint });
  };

  return html`
    <dialog class="sheet" ref=${dialog} onClose=${onClose} aria-labelledby="new-agent-title">
      <form onSubmit=${submit}>
        <header class="sheet-head">
          <${Avatar} agent=${{ icon, tint }} size=${48} />
          <h2 id="new-agent-title">New agent</h2>
          <button type="button" class="ghost" aria-label="Close" onClick=${onClose}><${Icon} name="x" /></button>
        </header>

        <label class="field">
          <span>Name</span>
          <input required maxlength="40" placeholder="Test Bot" value=${name} onInput=${(e) => setName(e.target.value)} />
        </label>

        <fieldset class="field">
          <legend>Icon</legend>
          <div class="icon-grid">
            ${AGENT_ICONS.map((i) => html`
              <label class="pick" title=${i.label}>
                <input type="radio" name="icon" value=${i.id} checked=${icon === i.id} onChange=${() => setIcon(i.id)} aria-label=${i.label} />
                <${Avatar} agent=${{ icon: i.id, tint }} size=${36} />
              </label>`)}
          </div>
        </fieldset>

        <fieldset class="field">
          <legend>Color</legend>
          <div class="tints">
            ${TINTS.map((t) => html`
              <label class="swatch" data-tint=${t} title=${t}>
                <input type="radio" name="tint" value=${t} checked=${tint === t} onChange=${() => setTint(t)} aria-label=${t} />
              </label>`)}
          </div>
        </fieldset>

        <footer class="sheet-foot">
          <button type="button" class="btn" onClick=${onClose}>Cancel</button>
          <button class="btn primary" disabled=${!name.trim()}>Create</button>
        </footer>
      </form>
    </dialog>`;
}
