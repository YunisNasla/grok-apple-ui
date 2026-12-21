import { html } from 'htm/preact';
import { useState } from 'preact/hooks';
import { Icon, Avatar, lookToward, lookAway } from '../ui.js';
import { AGENT_ICONS, TINTS } from '../agent-icons.js';
import { TEMPLATES } from '../data.js';

const shuffle = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

// The hovered card's Roxie turns to the pointer, as in the sidebar.
let watching = null;
function lookAt(e) {
  const svg = e.target.closest('.welcome-card')?.querySelector('svg.avatar') || null;
  if (svg !== watching) { lookAway(watching); watching = svg; }
  if (svg) lookToward(svg, e);
}
const stopLooking = () => { lookAway(watching); watching = null; };

// The six starting points: Start from scratch, then each template with a different Roxie and color,
// rolled once per mount. onPick() for scratch, onPick({ name, description, icon, tint }) for a template.
export function StarterGrid({ onPick }) {
  const [cards] = useState(() => {
    const icons = shuffle(AGENT_ICONS), tints = shuffle(TINTS);
    return TEMPLATES.map((t, i) => ({ ...t, icon: icons[i].id, tint: tints[i] }));
  });
  return html`
    <ul class="welcome-grid" role="list" onPointerMove=${lookAt} onPointerLeave=${stopLooking}>
      <li>
        <button class="welcome-card" onClick=${() => onPick()}>
          <span class="welcome-plus"><${Icon} name="plus" size=${18} /></span>
          <span class="welcome-name">Start from scratch</span>
          <span class="welcome-desc">A blank agent you set up yourself.</span>
        </button>
      </li>
      ${cards.map((c) => html`
        <li key=${c.name}>
          <button class="welcome-card" onClick=${() => onPick(c)}>
            <${Avatar} agent=${c} size=${40} />
            <span class="welcome-name">${c.name}</span>
            <span class="welcome-desc">${c.description}</span>
          </button>
        </li>`)}
    </ul>`;
}

// Shown when there are no agents: the first open, or after the last one is deleted.
export function Welcome({ actions }) {
  // .welcome-logo is a slot: replace the empty tile with the app logo SVG.
  return html`
    <div class="conversation">
      <div class="thread">
        <div class="welcome">
          <span class="side-icon huge welcome-logo" aria-hidden="true"></span>
          <h1>Welcome to Space Agents</h1>
          <p class="welcome-intro">Agents are AI helpers that keep an eye on your work systems and files, let you know what needs attention, and answer questions. Start from a template or build your own.</p>
          <${StarterGrid} onPick=${(draft) => actions.create(draft)} />
        </div>
      </div>
    </div>`;
}
