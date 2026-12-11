import { html } from 'htm/preact';

// Agent icon pool: 15 generic space characters users pick from for any agent.
// Each is a solid silhouette in a 40×40 box; `eyes` is where the two eye strokes sit.
// Fill and stroke share one color, so overlapping shapes read as one body and a stroke rounds the corners.
export const AGENT_ICONS = [
  { id: 'planet', label: 'Planet', eyes: [21, 16], body: '<circle cx="20" cy="20" r="16"/>' },
  { id: 'sun', label: 'Sun', eyes: [20, 18], body: '<circle cx="20" cy="20" r="13"/><circle cx="32" cy="20" r="6.5"/><circle cx="28.5" cy="28.5" r="6.5"/><circle cx="20" cy="32" r="6.5"/><circle cx="11.5" cy="28.5" r="6.5"/><circle cx="8" cy="20" r="6.5"/><circle cx="11.5" cy="11.5" r="6.5"/><circle cx="20" cy="8" r="6.5"/><circle cx="28.5" cy="11.5" r="6.5"/>' },
  { id: 'nebula', label: 'Nebula', eyes: [20, 20], body: '<circle cx="12" cy="22" r="8"/><circle cx="20" cy="14" r="9"/><circle cx="28" cy="21" r="8.5"/><circle cx="20" cy="27" r="9"/>' },
  { id: 'spark', label: 'Spark', eyes: [20, 19], body: '<path stroke-width="4" d="M20 4C23 12 28 17 36 20C28 23 23 28 20 36C17 28 12 23 4 20C12 17 17 12 20 4Z"/>' },
  { id: 'star', label: 'Star', eyes: [20, 20], body: '<polygon stroke-width="5" points="20,6 25,14.1 34.3,16.4 28.1,23.6 28.8,33.1 20,29.5 11.2,33.1 11.9,23.6 5.7,16.4 15,14.1"/>' },
  { id: 'cubesat', label: 'Cubesat', eyes: [20, 19], body: '<rect x="7" y="7" width="26" height="26" rx="7" transform="rotate(-12 20 20)"/>' },
  { id: 'asteroid', label: 'Asteroid', eyes: [20, 18], body: '<polygon stroke-width="6" points="9,12 19,6 31,9 34,20 29,31 16,33 7,25"/>' },
  { id: 'ringed', label: 'Ringed planet', eyes: [20, 15], body: '<circle cx="20" cy="20" r="12"/><ellipse cx="20" cy="22" rx="18" ry="5" fill="none" stroke-width="2.5" transform="rotate(-16 20 22)"/>' },
  { id: 'saucer', label: 'Saucer', eyes: [20, 17], body: '<circle cx="20" cy="19" r="9.5"/><ellipse cx="20" cy="26" rx="17" ry="6.5"/>' },
  { id: 'comet', label: 'Comet', eyes: [25, 23], body: '<path stroke-width="3" d="M5 5L26 16L16 26Z"/><circle cx="25" cy="25" r="11"/>' },
  { id: 'moon', label: 'Moon', eyes: [13, 25], body: '<path d="M17.4 4.2A16 16 0 1 0 35.8 22.6A13 13 0 0 1 17.4 4.2Z"/>' },
  { id: 'rocket', label: 'Rocket', eyes: [20, 17], body: '<path stroke-width="2" d="M20 3C28 9 30 18 29 29H11C10 18 12 9 20 3Z"/><path stroke-width="3" d="M11 21L5 32L12 30ZM29 21L35 32L28 30Z"/>' },
  { id: 'meteorite', label: 'Meteorite', eyes: [20, 18], body: '<ellipse cx="20" cy="21" rx="16" ry="11" transform="rotate(-15 20 21)"/>' },
  { id: 'eclipse', label: 'Eclipse', eyes: [20, 18], body: '<circle cx="20" cy="20" r="12.5"/><circle cx="20" cy="20" r="17.5" fill="none" stroke-width="2"/>' },
  { id: 'quasar', label: 'Quasar', eyes: [20, 19], body: '<rect x="9" y="9" width="22" height="22" rx="6" transform="rotate(45 20 20)"/>' },
];

// Character colors (tokens.css). `ink` flips with the theme so it never vanishes into the background.
export const TINTS = ['teal', 'violet', 'pink', 'blue', 'green', 'orange', 'brown', 'ink'];

// Eyes blink while the agent works, so a running agent looks alive anywhere it appears.
export function Avatar({ agent, size = 40, thinking = agent.status === 'running' }) {
  const icon = AGENT_ICONS.find((i) => i.id === agent.icon) || AGENT_ICONS[0];
  const [x, y] = icon.eyes;
  // Icon markup comes from this static module, never from user or agent text.
  const inner = `<g class="body">${icon.body}</g><g class="eyes"><path d="M${x - 4.7} ${y - 2.6}l1.6 5.2M${x + 2.3} ${y - 2.6}l1.6 5.2"/></g>`;
  return html`<svg class="avatar" data-tint=${agent.tint} data-thinking=${thinking} width=${size} height=${size}
    viewBox="0 0 40 40" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: inner }} />`;
}
