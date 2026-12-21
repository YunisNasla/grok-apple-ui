import { html } from 'htm/preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import { Avatar, Icon } from '../ui.js';
import { TINTS } from '../agent-icons.js';
import { M365, SOURCES, MODELS, M365_ACCESS, FOLDER_ACCESS, NEW_FILES, EXISTING_FILES, NOTIFY_LEVELS, FREQUENCIES, WEEKDAYS } from '../data.js';
import { Select, TimePicker, IconPicker } from './Picker.js';
import { ConfirmDelete } from './ConfirmDelete.js';

// Until is always after From: each picker is limited by the other.
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

// The card's fields. Each comment names the manifest key it becomes (see agent-edit-card.md).
const BLANK = {
  name: '', description: '',                                // name, description
  icon: 'classic', tint: 'blue',                            // avatar.icon, avatar.tint
  pinned: 0,                                                // app only: tile atop the sidebar
  instructions: '',                                         // instructions
  skills: false, skillsFolder: '',                          // skills.enabled, skills.folder
  skillsFound: [],                                          // app only: [{ name, description }] the folder held when picked
  model: '',                                                // model.name ('' = use default)
  compact: true, compactAt: 100000, summaryTokens: 2000,    // compaction.enabled, .trigger_tokens, .summary_tokens
  m365: {},                                                 // mcp_servers "365" categories: { outlook: 'read_only' | 'read_write' }
  sources: [],                                              // the other mcp_servers, by SOURCES id
  folders: [],                                              // filesystem: [{ name, path, access: 'read' | 'write' }]
  newFiles: 'allow', existingFiles: 'ask',                  // file_changes.new_files, .existing_files
  auto: false,                                              // schedule.enabled (off for new agents)
  days: [1, 2, 3, 4, 5], every: 60, from: '07:00', until: '18:00', // schedule.weekdays, .every_minutes, .active_hours
  task: '',                                                 // task
  notify: true, notifyLevel: 'action',                      // notifications.desktop, .min_level
  memory: true,                                             // memory.enabled
  maxCalls: 30, maxMinutes: 10,                             // limits.max_tool_calls, .max_minutes
};
// Number fields: [key, min, max]. Empty falls back to the default.
const NUMBERS = [['compactAt', 1, Infinity], ['summaryTokens', 1, Infinity], ['maxCalls', 1, Infinity], ['maxMinutes', 1, 120]];
const clamp = (k, n) => { const [, min, max] = NUMBERS.find(([x]) => x === k); return n === '' ? BLANK[k] : Math.min(max, Math.max(min, n)); };

const PAGES = [
  ['general', 'General', '', 'settings'],
  ['instructions', 'Instructions', 'Describe the agent\'s job in plain English: who it helps, what it should pay attention to, and how it should respond. This becomes its manifest (its standing orders).', 'scroll-text'],
  ['model', 'Model', '', 'cpu'],
  ['sources', 'Data sources', 'Choose which company systems this agent can use.', 'database'],
  ['files', 'Files & folders', 'Folders on this computer the agent may look through, such as Documents or Downloads.', 'folder'],
  ['schedule', 'Schedule', 'Let the agent check in on its own and notify you about anything new.', 'clock'],
  ['advanced', 'Advanced', 'Guardrails and the raw manifest.', 'shield'],
];

// shortcut: a fixed example, as the spec asks; build it from the card's values when the app reads manifests.
const MANIFEST = JSON.stringify({
  name: '', id: '', schema_version: 1, avatar: { icon: 'classic', tint: 'blue' }, description: '', instructions: '',
  skills: { enabled: false, folder: '' }, model: { name: '', temperature: null },
  compaction: { enabled: true, trigger_tokens: 100000, summary_tokens: 2000 },
  mcp_servers: [{ id: '365', tools: 'read_only', categories: { outlook: 'read_only' } }],
  filesystem: [
    { path: '~/OneDrive - Millennium Space Systems/Documents', access: 'read' },
    { path: '~/Downloads', access: 'read' },
    { path: '~/OneDrive - Millennium Space Systems/Pictures', access: 'read' },
  ],
  file_changes: { new_files: 'allow', existing_files: 'ask' },
  schedule: { enabled: false, every_minutes: 60, active_hours: { start: '07:00', end: '18:00' }, weekdays: ['mon', 'tue', 'wed', 'thu', 'fri'], run_on_startup_if_missed: true },
  task: '', notifications: { desktop: true, min_level: 'action' }, memory: { enabled: true },
  limits: { max_tool_calls: 30, max_minutes: 10 }, permissions: { external_actions: 'never' },
}, null, 2);

const canPickFolder = 'showDirectoryPicker' in window; // Chrome and Edge

// name and description from a SKILL.md's --- frontmatter. A folded or block description (> or |) joins its indented lines.
export function skillMeta(text, fallbackName) {
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const field = (key) => {
    const m = front.match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'));
    if (!m) return '';
    let value = m[1].trim();
    if (/^[>|][+-]?$/.test(value)) {
      const rest = front.slice(m.index + m[0].length).split(/\r?\n/).slice(1);
      const lines = [];
      for (const line of rest) { if (!/^\s+\S/.test(line)) break; lines.push(line.trim()); }
      value = lines.join(' ');
    }
    return value.replace(/^(['"])(.*)\1$/, '$2');
  };
  return { name: field('name') || fallbackName, description: field('description') };
}

// The picked folder is one skill if it holds a SKILL.md itself, else each subfolder with one is a skill.
async function readSkills(dir) {
  const read = async (folder) => {
    try { return skillMeta(await (await (await folder.getFileHandle('SKILL.md')).getFile()).text(), folder.name); }
    catch (err) { if (err.name === 'NotFoundError' || err.name === 'TypeMismatchError') return null; throw err; }
  };
  const own = await read(dir);
  if (own) return [own];
  const found = [];
  for await (const entry of dir.values()) if (entry.kind === 'directory') { const s = await read(entry); if (s) found.push(s); }
  return found.sort((a, b) => a.name.localeCompare(b.name));
}

// A labelled pill switch, its hint under the label.
function Toggle({ id, label, hint, checked, onChange }) {
  return html`
    <div class="toggle-row">
      <div class="toggle-text">
        <label for=${id}>${label}</label>
        ${hint && html`<p class="field-hint" id=${id + '-hint'}>${hint}</p>`}
      </div>
      <input type="checkbox" role="switch" class="switch" id=${id} checked=${checked}
        aria-describedby=${hint ? id + '-hint' : null} onChange=${(e) => onChange(e.currentTarget.checked)} />
    </div>`;
}

// Digits only. Out-of-range values are pulled back in when you leave the field.
function NumberField({ id, k, label, hint, value, disabled, put }) {
  return html`
    <div class="field">
      <label for=${id}>${label}</label>
      <input id=${id} inputmode="numeric" autocomplete="off" value=${value} disabled=${disabled}
        aria-describedby=${hint ? id + '-hint' : null}
        onInput=${(e) => { const d = e.currentTarget.value.replace(/\D/g, ''); e.currentTarget.value = d; put({ [k]: d === '' ? '' : Number(d) }); }}
        onBlur=${() => put({ [k]: clamp(k, value) })} />
      ${hint && html`<p class="field-hint" id=${id + '-hint'}>${hint}</p>`}
    </div>`;
}

// A dropdown without a visible label of its own (in a list row).
const RowSelect = ({ id, label, ...props }) => html`
  <div class="field row-select"><label class="sr-only" for=${id}>${label}</label><${Select} id=${id} label=${label} ...${props} /></div>`;

const Callout = ({ children }) => html`<div class="callout"><${Icon} name="info" /><p>${children}</p></div>`;

export function AgentSheet({ agent, draft, handoff, pinFull, onSave, onDelete, onClose }) {
  const ref = useRef(null);
  const delRef = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const pageRef = useRef(null);
  // A new agent starts on a random color (or a welcome template's name, description, Roxie and color); editing keeps the agent's own, and fields it lacks take the defaults.
  const [v, setV] = useState(() => agent ? { ...BLANK, ...agent } : { ...BLANK, tint: TINTS[Math.floor(Math.random() * TINTS.length)], ...draft });
  const [page, setPage] = useState('general');
  // Keyboard page changes skip the slide and fade: they repeat quickly and should feel instant.
  const [instant, setInstant] = useState(false);
  const [error, setError] = useState('');
  const [closing, setClosing] = useState(false);
  const [reading, setReading] = useState(false); // Choose folder… is scanning for skills
  // Play the short exit (see .sheet[data-closing]) before unmounting. Keep in step with --duration-fast.
  const close = (after = onClose) => { if (closing) return; setClosing(true); setTimeout(after, 140); };
  // Functional, so the folder picker's await can't write back a stale copy.
  const put = (patch) => setV((cur) => ({ ...cur, ...patch }));
  const set = (k) => (e) => put({ [k]: e.currentTarget.value });

  useEffect(() => { ref.current.showModal(); }, []);
  // The scrollbar's lane (0 for overlay scrollbars): .card-page takes it out of its right padding, so nothing shifts.
  useEffect(() => { const el = pageRef.current; el.style.setProperty('--gutter', el.offsetWidth - el.clientWidth + 'px'); }, []);
  useEffect(() => { pageRef.current.scrollTop = 0; }, [page]);

  const go = (id, kbd) => { setInstant(kbd); setPage(id); };
  const tabKeys = (e) => {
    const i = PAGES.findIndex(([id]) => id === page);
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: PAGES.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const id = PAGES[(to + PAGES.length) % PAGES.length][0];
    go(id, true);
    ref.current.querySelector(`#tab-${id}`).focus();
  };

  const submit = (e) => {
    e.preventDefault();
    const name = v.name.trim();
    if (!name) {
      setError('Give the agent a name');
      go('general', false);
      requestAnimationFrame(() => ref.current.querySelector('#agent-name').focus());
      return;
    }
    // Only the sheet's own fields go back: `v` copied the agent when the sheet opened, and its status, runs etc. may be stale now.
    const fields = Object.fromEntries(Object.keys(BLANK).map((k) => [k, v[k]]));
    for (const [k] of NUMBERS) fields[k] = clamp(k, v[k]);
    const values = { ...fields, id: agent?.id, name, description: v.description.trim(), instructions: v.instructions.trim(), task: v.task.trim() };
    close(() => onSave(values));
  };

  // Functional updates: two quick clicks before a re-render must not overwrite each other.
  const toggleIn = (k, x) => setV((cur) => ({ ...cur, [k]: cur[k].includes(x) ? cur[k].filter((y) => y !== x) : [...cur[k], x] }));
  const set365 = (id, access) => setV((cur) => { const { [id]: _, ...rest } = cur.m365; return { ...cur, m365: access ? { ...rest, [id]: access } : rest }; });
  const setFolder = (i, patch) => setV((cur) => ({ ...cur, folders: cur.folders.map((f, j) => (j === i ? { ...f, ...patch } : f)) }));
  const addFolder = async () => {
    try {
      const dir = await showDirectoryPicker({ id: 'agent-folders' });
      // shortcut: the browser gives only the folder's name, so the path is a guess; the desktop app should supply the real path.
      setV((cur) => (cur.folders.some((f) => f.name === dir.name) ? cur
        : { ...cur, folders: [...cur.folders, { name: dir.name, path: `~/${dir.name}`, access: 'read' }] }));
    } catch (err) { if (err.name !== 'AbortError') throw err; }
  };
  const chooseSkills = async () => {
    let dir;
    try { dir = await showDirectoryPicker({ id: 'agent-skills' }); } catch (err) { if (err.name === 'AbortError') return; throw err; }
    setReading(true);
    try {
      const skillsFound = await readSkills(dir);
      // shortcut: the browser gives only the folder's name, so the path is a guess; the desktop app should supply the real path and scan it.
      put({ skillsFolder: `~/${dir.name}`, skillsFound });
    } finally { setReading(false); }
  };
  const manual = v.days.length === 0;
  const index = PAGES.findIndex(([id]) => id === page);
  const [, title, subtitle] = PAGES[index];

  const pages = {
    general: () => html`
      <div class="avatar-edit" data-tint=${v.tint}>
        <span class="avatar-swap" key=${v.icon + v.tint}><${Avatar} agent=${v} size=${68} /></span>
        <${IconPicker} agent=${v} onChange=${put} />
      </div>
      <div class="field">
        <label for="agent-name">Name</label>
        <input id="agent-name" autofocus value=${v.name} onInput=${(e) => { set('name')(e); setError(''); }}
          aria-invalid=${!!error} aria-describedby=${error ? 'name-error' : null} placeholder="For example, Weekly Report" autocomplete="off" />
        ${error && html`<p class="field-error" id="name-error">${error}</p>`}
      </div>
      <div class="field">
        <label for="agent-desc">Description</label>
        <input id="agent-desc" value=${v.description} onInput=${set('description')} aria-describedby="agent-desc-hint" autocomplete="off" />
        <p class="field-hint" id="agent-desc-hint">One-line summary of the agent.</p>
      </div>
      <div class="group checks">
        <label><input type="checkbox" checked=${!!v.pinned} disabled=${pinFull && !agent?.pinned}
          onChange=${(e) => put({ pinned: e.currentTarget.checked ? agent?.pinned || Date.now() : 0 })} />
          Pin to the top of the sidebar${pinFull && !agent?.pinned && html`<span class="muted push">3 pinned already</span>`}</label>
      </div>`,

    instructions: () => html`
      <div class="field">
        <label class="sr-only" for="agent-instr">Instructions</label>
        <textarea id="agent-instr" rows="8" value=${v.instructions} onInput=${set('instructions')} aria-describedby="card-page-sub agent-instr-tip"></textarea>
        <p class="field-hint" id="agent-instr-tip"><strong>Tip:</strong> Be specific about what “important” means to you, e.g. “a delivery date slipping more than 3 days”.</p>
      </div>
      <section class="card-section">
        <h4 class="section-title">Skills</h4>
        <p class="section-intro">Organization skills are included automatically with selected data sources. You can also add your own instructions for tasks like filling a form or writing a report in your team's format.</p>
        <${Toggle} id="agent-skills" label="Enable custom skills" hint="Let this agent use your own folder of skills. It can read them but never change them."
          checked=${v.skills} onChange=${(skills) => put({ skills })} />
      </section>
      ${v.skills && html`
        <section class="card-section skills-folder reveal">
          <span class="field-label">Skills folder</span>
          <div class="section-head">
            <span class="folder-path" key=${v.skillsFolder} title=${v.skillsFolder || null} data-empty=${!v.skillsFolder || null}>
              <${Icon} name="graduation-cap" /><span>${v.skillsFolder || 'No folder chosen yet'}</span>
            </span>
            <button type="button" class="btn secondary small swap" key=${reading ? 'reading' : 'choose'} onClick=${chooseSkills}
              disabled=${!canPickFolder || reading} title=${canPickFolder ? null : 'Choosing a folder needs Chrome or Edge'}>
              ${reading ? 'Reading…' : html`<${Icon} name="folder-open" size=${14} />Choose folder…`}
            </button>
          </div>
          <p class="field-hint">One subfolder per skill, each with a SKILL.md inside.</p>
          ${v.skillsFolder && (v.skillsFound.length
            ? html`<ul class="group skill-list" role="list" key=${v.skillsFolder}>
                ${v.skillsFound.map((s, i) => html`
                  <li style=${{ '--n': Math.min(i, 8) }}><span class="skill-name">${s.name}</span>${s.description && html`<span class="source-desc">${s.description}</span>`}</li>`)}
              </ul>`
            : html`<p class="field-hint">No skills found in this folder. Each skill needs its own subfolder with a SKILL.md.</p>`)}
        </section>`}`,

    model: () => html`
      <div class="field">
        <label class="sr-only" for="agent-model">Model</label>
        <${Select} id="agent-model" label="Model" value=${v.model} options=${MODELS} onChange=${(model) => put({ model })} />
        <p class="field-hint">Leave this on “Use default” to follow your global choice.</p>
      </div>
      <section class="card-section">
        <h4 class="section-title">Long tasks</h4>
        <p class="section-intro">Big jobs, like reading many documents, can outgrow how much the model can keep in mind at once. When that happens, the agent writes itself a summary of the work so far and carries on from it.</p>
        <${Toggle} id="agent-compact" label="Summarize when the conversation gets long" hint="Uses the same model. Turn off only if your model has a very large context window."
          checked=${v.compact} onChange=${(compact) => put({ compact })} />
        <div class="field-row halves dims" data-off=${!v.compact || null}>
          <${NumberField} id="agent-compact-at" k="compactAt" label="Summarize at (tokens)" value=${v.compactAt} disabled=${!v.compact} put=${put}
            hint="Keep this below the model's context window. A token is about 3/4 of a word." />
          <${NumberField} id="agent-summary" k="summaryTokens" label="Summary length (tokens)" value=${v.summaryTokens} disabled=${!v.compact} put=${put}
            hint="Longer keeps more detail; shorter frees more room." />
        </div>
      </section>`,

    sources: () => html`
      <${Callout}>Company data sources are read-only. Microsoft 365 writes can be enabled separately and always stop for your explicit approval before anything is sent or changed.<//>
      <ul class="group checks source-list" role="list" aria-label="Microsoft 365">
        <li class="source-head"><span class="side-icon big"><${Icon} name="cloud" /></span><span class="source-name">Microsoft 365</span></li>
        ${M365.map((m) => html`
          <li class="source-row">
            <label>
              <input type="checkbox" checked=${!!v.m365[m.id]} onChange=${(e) => set365(m.id, e.currentTarget.checked && 'read_only')} />
              <span class="source-text"><span class="source-name">${m.name}</span><span class="source-desc">${m.desc}</span></span>
            </label>
            ${v.m365[m.id] && (m.write
              ? html`<${RowSelect} id=${'m365-' + m.id} label=${m.name + ' access'} value=${v.m365[m.id]} options=${M365_ACCESS} onChange=${(a) => set365(m.id, a)} />`
              : html`<span class="row-select read-only">Read only</span>`)}
          </li>`)}
      </ul>
      <section class="card-section">
        <h4 class="section-title">Other sources</h4>
        <ul class="group checks source-list" role="list">
          ${SOURCES.map((s) => html`
            <li class="source-row">
              <label>
                <input type="checkbox" checked=${v.sources.includes(s.id)} onChange=${() => toggleIn('sources', s.id)} />
                <span class="side-icon big"><${Icon} name=${s.icon} /></span>
                <span class="source-text">
                  <span class="source-name">${s.name}</span><span class="source-desc">${s.desc}</span>
                  ${s.guidance && html`<span class="source-desc guidance">Includes managed guidance: ${s.guidance}</span>`}
                </span>
              </label>
            </li>`)}
        </ul>
      </section>`,

    files: () => html`
      <${Callout}>The agent can only see inside these folders. Sensitive locations (like .ssh and password stores) are always blocked. <strong>Read & write</strong> lets it save documents there, but it can never delete files, create programs, or save into system or hidden folders.<//>
      <section class="card-section">
        <div class="section-head">
          <h4 class="section-title">Folders</h4>
          <button type="button" class="btn secondary small" onClick=${addFolder} disabled=${!canPickFolder}
            title=${canPickFolder ? null : 'Adding folders needs Chrome or Edge'}><${Icon} name="folder-plus" size=${14} />Add folder…</button>
        </div>
        ${v.folders.length === 0
          ? html`<p class="folder-empty" key="empty">No folders yet.</p>`
          : html`<ul class="group folder-list" key="list" role="list">
              ${v.folders.map((f, i) => html`
                <li class="folder-row" key=${f.path}>
                  <span class="side-icon big"><${Icon} name="folder" /></span>
                  <span class="source-text"><span class="source-name">${f.name}</span><span class="source-desc">${f.path}</span></span>
                  <${RowSelect} id=${'folder-' + i} label=${'Access to ' + f.name} value=${f.access} options=${FOLDER_ACCESS} onChange=${(access) => setFolder(i, { access })} />
                  <button type="button" class="icon-btn small" aria-label=${'Remove ' + f.name} onClick=${() => setV((cur) => ({ ...cur, folders: cur.folders.filter((_, j) => j !== i) }))}><${Icon} name="x" size=${14} /></button>
                </li>`)}
            </ul>`}
      </section>
      <section class="card-section">
        <h4 class="section-title">When the agent saves files</h4>
        <p class="section-intro">Applies to Read & write folders. Agents can never delete files, and every overwrite can be undone.</p>
        <div class="field-row halves">
          <div class="field">
            <label for="agent-new-files">New files</label>
            <${Select} id="agent-new-files" label="New files" value=${v.newFiles} options=${NEW_FILES} onChange=${(newFiles) => put({ newFiles })} />
          </div>
          <div class="field">
            <label for="agent-existing-files">Changes to existing files</label>
            <${Select} id="agent-existing-files" label="Changes to existing files" value=${v.existingFiles} options=${EXISTING_FILES} onChange=${(existingFiles) => put({ existingFiles })} />
          </div>
        </div>
      </section>`,

    schedule: () => html`
      <${Toggle} id="agent-auto" label="Run automatically" hint="Runs only while Space Agents is open and your computer is awake."
        checked=${v.auto} onChange=${(auto) => put({ auto })} />
      ${v.auto && html`
        <fieldset class="field reveal">
          <legend>Days</legend>
          <div class="day-row">
            ${WEEKDAYS.map(([d, label]) => html`
              <button type="button" aria-pressed=${v.days.includes(d)} onClick=${() => toggleIn('days', d)}>${label}</button>`)}
          </div>
          ${manual && html`<p class="field-hint">No days picked, so it runs only when you start it.</p>`}
          <div class="field-row schedule-row" data-off=${manual || null}>
            <div class="field">
              <label for="agent-every">How often</label>
              <${Select} id="agent-every" label="How often" value=${v.every} options=${FREQUENCIES} disabled=${manual}
                onChange=${(every) => put({ every })} />
            </div>
            <div class="field">
              <label for="agent-from">From</label>
              <${TimePicker} id="agent-from" label="From" value=${v.from} max=${toMin(v.until) - 1} disabled=${manual}
                onChange=${(from) => put({ from })} />
            </div>
            <div class="field">
              <label for="agent-until">Until</label>
              <${TimePicker} id="agent-until" label="Until" value=${v.until} min=${toMin(v.from) + 1} disabled=${manual}
                onChange=${(until) => put({ until })} />
            </div>
          </div>
        </fieldset>`}
      <div class="field">
        <label for="agent-task">What should it do on each run?</label>
        <textarea id="agent-task" rows="4" value=${v.task} onInput=${set('task')} aria-describedby="agent-task-hint"
          placeholder="Check my selected data sources for supplier and delivery updates. Report anything new, flag delays, and suggest next actions."></textarea>
        <p class="field-hint" id="agent-task-hint">Plain English. This is the agent's checklist each time it runs.</p>
      </div>
      <${Toggle} id="agent-notify" label="Desktop notifications" hint="Pop up a notification when it needs your approval or a run finds something."
        checked=${v.notify} onChange=${(notify) => put({ notify })} />
      <div class="field">
        <label for="agent-notify-level">Notify me about</label>
        <${Select} id="agent-notify-level" label="Notify me about" value=${v.notifyLevel} options=${NOTIFY_LEVELS} onChange=${(notifyLevel) => put({ notifyLevel })} />
      </div>`,

    advanced: () => html`
      <div class="field-row halves">
        <${NumberField} id="agent-max-calls" k="maxCalls" label="Maximum tool calls" value=${v.maxCalls} put=${put}
          hint="Hard limit for each chat reply, run, or room turn. Posting the final run report is still allowed." />
        <${NumberField} id="agent-max-minutes" k="maxMinutes" label="Maximum working time (minutes)" value=${v.maxMinutes} put=${put}
          hint="1 to 120. Hard limit for each chat reply, run, or room turn, including model and tool time." />
      </div>
      <${Toggle} id="agent-memory" label="Memory" hint="Let the agent keep short notes between runs and chats (e.g. what it already told you about)."
        checked=${v.memory} onChange=${(memory) => put({ memory })} />
      <div class="field">
        <label for="agent-external">Actions outside this computer</label>
        <input id="agent-external" value="Never (read-only in this version)" disabled aria-describedby="agent-external-hint" />
        <p class="field-hint" id="agent-external-hint">Sending email, posting to Teams, updating records, etc.</p>
      </div>
      <div class="field">
        <span class="field-label" id="agent-manifest-label">Manifest (JSON)</span>
        <pre class="manifest" tabindex="0" aria-labelledby="agent-manifest-label">${MANIFEST}</pre>
      </div>
      ${agent && html`
        <section class="danger-zone">
          <div class="danger-text">
            <h4 class="section-title">Delete this agent</h4>
            <p class="section-intro"><span>Removes the agent, its picture, direct chat and run history, notes, attached copies, and unfinished file changes.</span> <span>Files already saved and their 30-day restore history stay. Existing posts in rooms also stay. This can't be undone.</span></p>
          </div>
          <button type="button" class="btn danger" ref=${delRef} onClick=${() => setConfirming(true)}><${Icon} name="trash-2" size=${14} />Delete agent</button>
        </section>`}`,
  };

  return html`
    <dialog class="sheet agent-card" ref=${ref} aria-labelledby="sheet-title" data-closing=${closing || null} data-handoff=${handoff || null}
      onCancel=${(e) => { e.preventDefault(); close(); }}
      onClick=${(e) => { if (e.target === ref.current) close(); }}>
      <form onSubmit=${submit} novalidate>
        <nav class="card-nav">
          <h2 id="sheet-title">${agent ? 'Edit agent' : 'New agent'}</h2>
          <div class="card-tabs" role="tablist" aria-orientation="vertical" aria-labelledby="sheet-title"
            style=${{ '--i': index }} data-instant=${instant || null} onKeyDown=${tabKeys}>
            <span class="nav-indicator" aria-hidden="true"></span>
            ${PAGES.map(([id, label, , icon]) => html`
              <button type="button" role="tab" id=${'tab-' + id} aria-selected=${page === id} aria-controls="card-page"
                tabindex=${page === id ? 0 : -1} onClick=${() => go(id, false)}><${Icon} name=${icon} />${label}</button>`)}
          </div>
        </nav>
        <div class="card-page" id="card-page" role="tabpanel" aria-labelledby=${'tab-' + page} ref=${pageRef} data-instant=${instant || null}>
          <div class="card-page-inner" key=${page}>
            <header class="card-page-head card-section">
              <h3 class="section-title">${title}</h3>
              ${subtitle && html`<p class="section-intro" id="card-page-sub">${subtitle}</p>`}
            </header>
            ${pages[page]()}
          </div>
        </div>
        <footer class="sheet-foot">
          <button type="button" class="btn soft" onClick=${() => close()}>Cancel</button>
          <button type="submit" class="btn ink">${agent ? 'Save' : 'Create agent'}</button>
        </footer>
      </form>
    </dialog>
    ${confirming && html`<${ConfirmDelete} name=${agent.name} art=${html`<${Avatar} agent=${agent} size=${48} />`}
      body="It stops running and leaves its rooms. You can't undo this."
      onConfirm=${() => { setConfirming(false); close(() => onDelete(agent.id)); }}
      onClose=${() => { setConfirming(false); requestAnimationFrame(() => delRef.current?.focus()); }} />`}`;
}
