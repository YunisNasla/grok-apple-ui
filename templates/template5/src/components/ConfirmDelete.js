import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';

// Asks before an agent or room is deleted. `art` is its avatar or icon. Same dialog and exit as AgentSheet (.sheet in app.css).
// Cancel takes focus, so Enter or a stray click never deletes.
export function ConfirmDelete({ name, art, body, onConfirm, onClose }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  const close = (after = onClose) => { if (closing) return; setClosing(true); setTimeout(after, 140); }; // 140ms = .sheet[data-closing]

  useEffect(() => { ref.current.showModal(); }, []);

  return html`
    <dialog class="sheet confirm" ref=${ref} role="alertdialog" aria-labelledby="confirm-title" aria-describedby="confirm-desc"
      data-closing=${closing || null}
      onCancel=${(e) => { e.preventDefault(); close(); }}
      onClick=${(e) => { if (e.target === ref.current) close(); }}>
      ${art}
      <h2 id="confirm-title">Delete ${name}?</h2>
      <p id="confirm-desc">${body}</p>
      <div class="confirm-actions">
        <button class="btn secondary" autofocus onClick=${() => close()}>Cancel</button>
        <button class="btn danger" onClick=${() => close(onConfirm)}>Delete</button>
      </div>
    </dialog>`;
}
