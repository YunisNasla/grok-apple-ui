import { html } from 'htm/preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { Icon } from '../ui.js';

// Right-click menu at x/y. items: { label, icon, run, danger, disabled, hint } or 'sep'.
// onClose(true) also returns focus to whatever opened it (Escape, Tab).
export function ContextMenu({ x, y, kb, label, items, closing, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    const el = ref.current, r = el.getBoundingClientRect();
    // Keep it on screen; when it flips, it grows from the corner nearest the pointer.
    const up = y + r.height > innerHeight - 8, back = x + r.width > innerWidth - 8;
    el.style.left = `${back ? x - r.width : x}px`;
    el.style.top = `${up ? Math.max(8, y - r.height) : y}px`;
    el.style.transformOrigin = `${back ? 'right' : 'left'} ${up ? 'bottom' : 'top'}`;
    (kb ? el.querySelector('.menu-item:not(:disabled)') : el).focus();

    const away = (e) => { if (!el.contains(e.target)) closeRef.current(); };
    const quit = () => closeRef.current();
    addEventListener('pointerdown', away, true);
    addEventListener('scroll', quit, true);
    addEventListener('resize', quit);
    addEventListener('blur', quit);
    return () => {
      removeEventListener('pointerdown', away, true);
      removeEventListener('scroll', quit, true);
      removeEventListener('resize', quit);
      removeEventListener('blur', quit);
    };
  }, []);

  const onKeyDown = (e) => {
    const all = [...ref.current.querySelectorAll('.menu-item:not(:disabled)')];
    const i = all.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); all[(i + 1) % all.length].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); all[(i - 1 + all.length) % all.length].focus(); }
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); onClose(true); }
  };

  // The highlight follows focus, so pointer and arrow keys share one highlight, as in a macOS menu.
  return html`
    <div class="menu" role="menu" aria-label=${label} tabindex="-1" ref=${ref} data-closing=${closing || null}
      onKeyDown=${onKeyDown} onPointerLeave=${() => !closing && ref.current.focus()}>
      ${items.map((i) => (i === 'sep'
        ? html`<div class="menu-sep" role="separator"></div>`
        : html`<button class="menu-item" role="menuitem" data-tone=${i.danger ? 'danger' : null} disabled=${i.disabled}
            onPointerMove=${(e) => e.currentTarget.focus()} onClick=${i.run}>
            <${Icon} name=${i.icon} size=${15} /><span>${i.label}</span>${i.hint && html`<span class="menu-hint">${i.hint}</span>`}
          </button>`))}
    </div>`;
}
