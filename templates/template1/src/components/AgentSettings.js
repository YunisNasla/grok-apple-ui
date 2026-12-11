import { html } from 'htm/preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from '../icons.js';
import { AgentTile } from './Avatar.js';
import { AgentIcon, AGENT_ICONS } from '../agent-icons.js';
import { active, isRoom, editing, creating, saveAgent, createAgent, newAgentDraft, HUES } from '../state.js';

const TABS = ['Instructions', 'Data sources', 'Schedule'];

/** Pick any icon from the shared pool, plus a hue. Native radios give arrow-key navigation. */
function IconPicker({ draft, set }) {
  return html`<fieldset class="picker">
    <legend>Icon</legend>
    <div class="picker-icons" role="radiogroup" aria-label="Icon">
      ${AGENT_ICONS.map(({ key, label }) => html`<label class="pick" title=${label} style=${`--h:${draft.hue}`}>
        <input type="radio" name="agent-icon" value=${key} checked=${draft.icon === key} aria-label=${label} onChange=${() => set('icon', key)} />
        <span class="pick-tile"><${AgentIcon} name=${key} /></span>
      </label>`)}
    </div>
    <span class="picker-label">Color</span>
    <div class="picker-hues" role="radiogroup" aria-label="Color">
      ${HUES.map((h) => html`<label class="swatch" style=${`--h:${h}`}>
        <input type="radio" name="agent-hue" value=${h} checked=${draft.hue === h} aria-label=${`Color ${HUES.indexOf(h) + 1}`} onChange=${() => set('hue', h)} />
        <span />
      </label>`)}
    </div>
  </fieldset>`;
}

export function AgentSettings() {
  const dialog = useRef();
  const [tab, setTab] = useState(TABS[0]);
  const [draft, setDraft] = useState(null);
  const create = creating.value;
  const a = active.value;

  useEffect(() => {
    const d = dialog.current;
    if (create) {
      setDraft(newAgentDraft(AGENT_ICONS));
      setTab(TABS[0]);
      d.showModal();
      requestAnimationFrame(() => d.querySelector('.field input')?.focus()); // the form renders after showModal
    } else if (editing.value && !isRoom.value) {
      setDraft(structuredClone({ name: a.name, desc: a.desc, instructions: a.instructions, sources: a.sources, routines: a.routines, icon: a.icon, hue: a.hue }));
      setTab(TABS[0]);
      d.showModal();
    } else if (d.open) d.close();
  }, [editing.value, create]);

  const close = () => { editing.value = false; creating.value = false; };
  // Functional updates so quick successive edits never overwrite each other.
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const setItem = (k, id, fields) => setDraft((d) => ({ ...d, [k]: d[k].map((x) => (x.id === id ? { ...x, ...fields } : x)) }));
  const save = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return setTab('Instructions');
    const fields = { ...draft, name: draft.name.trim() };
    if (create) createAgent(fields);
    else saveAgent(a.id, fields);
    close();
  };

  const preview = draft && { id: create ? '__new' : a.id, ...draft };
  const open = draft && (create || !isRoom.value);
  return html`<dialog ref=${dialog} class="modal settings" onClose=${close} aria-labelledby="settings-title">
    ${open && html`<form class="modal-box" onSubmit=${save}>
      <header class="settings-head">
        <${AgentTile} agent=${preview} size="md" />
        <h2 id="settings-title">${create ? 'New agent' : `Edit ${a.name}`}</h2>
        <button type="button" class="btn btn-ghost btn-square btn-sm ml-auto" aria-label="Close" onClick=${close}><${Icon} name="x" /></button>
      </header>

      <div role="tablist" class="tabs tabs-box tabs-sm settings-tabs">
        ${TABS.map((t) => html`<button type="button" role="tab" class=${`tab ${tab === t ? 'tab-active' : ''}`} aria-selected=${tab === t} onClick=${() => setTab(t)}>${t}</button>`)}
      </div>

      <div class="settings-body" role="tabpanel" aria-label=${tab}>
        ${tab === 'Instructions' && html`
          <label class="field"><span>Name</span>
            <input class="input w-full" required placeholder="e.g. Launch Checklist" value=${draft.name} onInput=${(e) => set('name', e.target.value)} /></label>
          <${IconPicker} draft=${draft} set=${set} />
          <label class="field"><span>Description</span>
            <input class="input w-full" placeholder="One line about what it does" value=${draft.desc} onInput=${(e) => set('desc', e.target.value)} /></label>
          <label class="field"><span>Instructions</span>
            <textarea class="textarea w-full" rows="5" value=${draft.instructions} onInput=${(e) => set('instructions', e.target.value)} />
            <small>Write it like a note to a new colleague: what to watch, what to do, when to ask you.</small></label>`}

        ${tab === 'Data sources' && html`<ul class="setting-list">
          ${draft.sources.length === 0 && html`<li class="muted">No data sources yet.</li>`}
          ${draft.sources.map((s) => html`<li>
            <${Icon} name=${s.kind === 'folder' ? 'folder-simple' : 'plugs'} />
            <span class="grow">${s.label}<small>${s.kind === 'folder' ? 'Folder on this laptop' : 'Connected tool'}</small></span>
            <input type="checkbox" class="toggle toggle-sm toggle-primary" checked=${s.on} aria-label=${`Use ${s.label}`} onChange=${(e) => setItem('sources', s.id, { on: e.target.checked })} />
          </li>`)}
          <li><button type="button" class="btn btn-ghost btn-sm"><${Icon} name="plus" size=${16} />Add a source</button></li>
        </ul>`}

        ${tab === 'Schedule' && html`<ul class="setting-list">
          ${draft.routines.length === 0 && html`<li class="muted">No routines yet.</li>`}
          ${draft.routines.map((r) => html`<li>
            <${Icon} name="clock" />
            <span class="grow">
              <input class="input input-sm w-full" aria-label="Routine name" value=${r.title} onInput=${(e) => setItem('routines', r.id, { title: e.target.value })} />
              <input class="input input-sm w-full mt-1" aria-label="When it runs" value=${r.when} onInput=${(e) => setItem('routines', r.id, { when: e.target.value })} />
            </span>
            <input type="checkbox" class="toggle toggle-sm toggle-primary" checked=${r.on} aria-label=${`${r.title} active`} onChange=${(e) => setItem('routines', r.id, { on: e.target.checked })} />
          </li>`)}
          <li><button type="button" class="btn btn-ghost btn-sm"
            onClick=${() => setDraft((d) => ({ ...d, routines: [...d.routines, { id: `r${Date.now()}`, title: 'New routine', when: 'Weekdays at 9:00 AM', on: true }] }))}>
            <${Icon} name="plus" size=${16} />Add a routine</button></li>
        </ul>`}
      </div>

      <footer class="modal-action">
        <button type="button" class="btn btn-ghost" onClick=${close}>Cancel</button>
        <button type="submit" class="btn btn-neutral">${create ? 'Create agent' : 'Save changes'}</button>
      </footer>
    </form>`}
    <form method="dialog" class="modal-backdrop"><button aria-label="Close">close</button></form>
  </dialog>`;
}
