import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Icon } from '../ui.js';
import { StarterGrid } from './Welcome.js';

// + → New agent: pick a starting point, then the agent settings card opens filled in.
// Same dialog and exit as AgentSheet (.sheet in app.css). Picking hands off: this card fades
// under the settings card while the backdrop stays dark (.sheet[data-closing="handoff"]).
export function StartPicker({ onPick, onClose }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(null); // null | 'close' | 'handoff'
  const close = (how = 'close') => { if (closing) return; setClosing(how); setTimeout(onClose, 140); }; // 140ms = .sheet[data-closing]

  useEffect(() => { ref.current.showModal(); ref.current.querySelector('.welcome-card').focus(); }, []);

  return html`
    <dialog class="sheet start-picker" ref=${ref} aria-labelledby="start-title" aria-describedby="start-desc"
      data-closing=${closing}
      onCancel=${(e) => { e.preventDefault(); close(); }}
      onClick=${(e) => { if (e.target === ref.current) close(); }}>
      <header class="sheet-head">
        <h2 id="start-title">Create an agent</h2>
        <button type="button" class="icon-btn" aria-label="Close" onClick=${() => close()}><${Icon} name="x" size=${18} /></button>
      </header>
      <div class="start-body">
        <p id="start-desc" class="section-intro">Pick a starting point. You can change everything on the next screen.</p>
        <${StarterGrid} onPick=${(draft) => { if (closing) return; close('handoff'); onPick(draft); }} />
      </div>
    </dialog>`;
}
