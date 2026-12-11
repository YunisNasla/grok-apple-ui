import { html } from 'htm/preact';
import { Icon } from '../icons.js';
import { AgentIcon } from '../agent-icons.js';
import { findAgent, pulse, WORK_MS, DONE_MS, SELECT_MS } from '../state.js';

const SIZES = { xs: [24, 14], sm: [40, 22], md: [32, 18], lg: [72, 38] };

/** Agent tile: an icon from the shared pool on a soft surface tinted with the agent's hue.
 *  animate: true = work + done (chat header, background rows), 'select' = only the click motion
 *  (the open agent's list row), false = still. 24px tiles never move. */
export function AgentTile({ agent, size = 'sm', status = false, animate = true }) {
  const [box] = SIZES[size];
  const mode = size === 'xs' ? false : animate;
  const all = pulse.value[agent.id] || {};
  const p = mode === true ? { workAt: all.workAt, doneAt: all.doneAt } : mode === 'select' ? { selectAt: all.selectAt } : {};
  const now = Date.now();
  const working = p.workAt && now - p.workAt < WORK_MS;
  const selecting = p.selectAt && now - p.selectAt < SELECT_MS;
  const done = p.doneAt && now - p.doneAt < DONE_MS;
  return html`<span class=${`tile tile-${size} ${agent.status === 'paused' ? 'is-paused' : ''}`}
    style=${`--h:${agent.hue};--box:${box}px`} data-work=${working || selecting ? '' : undefined} data-once=${selecting ? '' : undefined}>
    <${AgentIcon} key=${`${agent.icon}-${p.workAt || 0}-${p.selectAt || 0}`} name=${agent.icon} />
    ${done && html`<span key=${p.doneAt} class="tile-done"><${Icon} name="check" size=${box > 40 ? 14 : 9} /></span>`}
    ${status && agent.status && agent.status !== 'idle' && html`<span class=${`tile-status is-${agent.status}`} title=${agent.status} />`}
  </span>`;
}

/** Person: initials on a neutral disc. */
export function PersonAvatar({ name, size = 'sm' }) {
  const [box] = SIZES[size];
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2);
  return html`<span class="person" style=${`--box:${box}px`} aria-hidden="true">${initials}</span>`;
}

/** Any member id: agent tile if it's an agent, else a person. */
export function MemberAvatar({ id, size = 'sm' }) {
  const a = findAgent(id);
  return a ? html`<${AgentTile} agent=${a} size=${size} />` : html`<${PersonAvatar} name=${id} size=${size} />`;
}

/** Room: first two members overlapped. */
export function RoomTile({ room }) {
  return html`<span class="room-tile" aria-hidden="true">
    ${[...room.members].sort((x, y) => !!findAgent(x) - !!findAgent(y)).slice(0, 2).map((id) => html`<${MemberAvatar} id=${id} size="xs" />`)}
  </span>`;
}
