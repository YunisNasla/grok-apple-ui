import { html } from 'htm/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../icons.js';
import { send, thinking, activeId } from '../state.js';

export function Composer({ name }) {
  const [text, setText] = useState('');
  const input = useRef();
  const busy = !!thinking.value;

  useEffect(() => { setText(''); input.current?.focus(); }, [activeId.value]);

  const submit = (e) => {
    e?.preventDefault();
    if (!text.trim() || busy) return;
    send(text);
    setText('');
  };
  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) submit(e);
  };

  const hasText = text.trim().length > 0;
  return html`<form class="composer" onSubmit=${submit}>
    <button type="button" class="cbtn" aria-label="Attach a file" title="Attach a file"><${Icon} name="plus" size=${18} /></button>
    <textarea ref=${input} rows="1" placeholder=${`Message ${name}`} aria-label=${`Message ${name}`}
      value=${text} onInput=${(e) => setText(e.target.value)} onKeyDown=${onKey} />
    ${hasText
      ? html`<button type="submit" class="cbtn cbtn-send" aria-label="Send" disabled=${busy}><${Icon} name="arrow-up" size=${18} /></button>`
      : html`<button type="button" class="cbtn cbtn-mic" aria-label="Voice input" title="Voice input"><${Icon} name="microphone" size=${18} /></button>`}
  </form>`;
}
