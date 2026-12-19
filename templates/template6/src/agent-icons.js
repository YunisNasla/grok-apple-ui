import { html } from 'htm/preact';

// Agent icon pool: 12 takes on Roxie, Millennium's mascot (a rock with googly eyes and a ball cap).
// Each is SVG in a 40×40 box. Parts are colored by class in app.css: .gear takes the agent's tint,
// so the color picker recolors Roxie's hat and gear; the rock and eyes keep their own colors.

const ROCK = '<path class="rock" d="M6 27C5 19 12 14 20 14C29 14 35 19 34.5 27C34 32 29 35 20 35C11 35 6.5 32 6 27Z"/>'
  + '<g class="speck"><circle cx="10" cy="29" r=".8"/><circle cx="29.5" cy="31" r=".7"/><circle cx="31" cy="24.5" r=".8"/><circle cx="13" cy="33" r=".6"/></g>';
const SMILE = '<path class="mouth" d="M17 31.2q3 1.6 6 0"/>';
const GRIN = '<path class="dark" d="M16.2 30.4q3.8 4 7.6 0z"/>';
// Eyes and mouth share a .face layer: when Roxie turns toward the pointer it slides past the rock (Sidebar.js).
const face = (mouth, y = 26) => `<g class="face"><circle class="eye-white" cx="15.5" cy="${y}" r="3.7"/><circle class="eye-white" cx="24.5" cy="${y}" r="3.7"/>`
  + `<g class="pupils"><circle cx="15.9" cy="${y + 0.6}" r="2.1"/><circle cx="24.9" cy="${y + 0.6}" r="2.1"/></g>${mouth}</g>`;
// Crown, button, then the bill curving toward the viewer so the eyes peek out from under it.
const CAP = '<path class="gear" d="M9 19.5C9 11.5 14 7.5 20 7.5C26 7.5 31 11.5 31 19.5Z"/><circle class="gear-shade" cx="20" cy="7.6" r="1.2"/>'
  + '<path class="gear-shade" d="M6 19.8Q20 16 34 19.8Q34.6 23.6 20 23.4Q5.4 23.6 6 19.8Z"/>'
  + '<path class="logo" d="M14.5 15q5-3.5 11-2"/>';
const CLASSIC = ROCK + face(SMILE) + CAP;
const star = (x, y, s = 1) => `<path class="star" d="M${x} ${y - 2.4 * s}l${0.7 * s} ${1.7 * s} ${1.7 * s} ${0.7 * s}-${1.7 * s} ${0.7 * s}-${0.7 * s} ${1.7 * s}-${0.7 * s}-${1.7 * s}-${1.7 * s}-${0.7 * s} ${1.7 * s}-${0.7 * s}z"/>`;
// Scales Roxie down by s around the middle, then moves the result by (dx, dy), to make room for gear.
const fit = (s, dx = 0, dy = 0, inner = CLASSIC) => `<g transform="translate(${20 + dx} ${21 + dy}) scale(${s}) translate(-20 -21)">${inner}</g>`;

export const AGENT_ICONS = [
  { id: 'classic', label: 'Roxie', svg: CLASSIC },
  { id: 'backwards', label: 'Backwards cap', svg: ROCK + face(GRIN, 25)
    + '<path class="gear-shade" d="M25 10.5L35.5 6.5Q37.5 8.5 35 11L28.5 14Z"/>'
    + '<path class="gear" d="M8.5 20C8.5 12 13.5 7 20 7C26.5 7 31.5 12 31.5 20Z"/>'
    + '<path class="rock" d="M16.5 20a3.5 3.5 0 0 1 7 0z"/><path class="logo" d="M16 16.3h8"/>' },
  { id: 'astronaut', label: 'Astronaut', svg: '<circle class="glass" cx="20" cy="21" r="16.5"/>' + fit(0.8)
    + '<rect class="gear" x="10" y="33" width="20" height="4.5" rx="2.25"/>'
    + '<circle class="glass-rim" cx="20" cy="21" r="16.5"/><path class="glint" d="M9.5 14.5a12 12 0 0 1 6-6.5"/>'
    + '<path class="line" d="M20 4.5V2"/><circle class="gear" cx="20" cy="1.8" r="1.8"/>' },
  { id: 'jetpack', label: 'Jetpack', svg: '<path class="flame" d="M5 29.5h6.5L8.25 39.5zM28.5 29.5H35L31.75 39.5z"/><path class="star" d="M6.6 29.5h3.3L8.25 34.5zM30.1 29.5h3.3L31.75 34.5z"/>'
    + '<rect class="gear-shade" x="4.5" y="16" width="7.5" height="12" rx="3.2"/><rect class="gear-shade" x="28" y="16" width="7.5" height="12" rx="3.2"/>'
    + '<rect class="device" x="5.5" y="27" width="5.5" height="3" rx="1"/><rect class="device" x="29" y="27" width="5.5" height="3" rx="1"/>'
    + fit(0.8, 0, -3.5) },
  { id: 'meteor', label: 'Meteor', svg: '<path class="trail" d="M26 28L38 37M30 22.5L39 27.5M21.5 31L29 39"/>'
    + '<g transform="translate(16.5 18) rotate(-18) scale(.82) translate(-20 -21)">' + CLASSIC + '</g>' },
  { id: 'ringed', label: 'Ringed', svg: '<g transform="rotate(-12 20 28)"><path class="line" d="M1.5 28A18.5 4.5 0 0 1 38.5 28"/></g>'
    + fit(0.85) + '<g transform="rotate(-12 20 28)"><path class="line" d="M1.5 28A18.5 4.5 0 0 0 38.5 28"/></g>' },
  { id: 'satellite', label: 'Satellite', svg: '<path class="line" d="M7 25H10M30 25H33M20 10.5L23.5 4.5"/>'
    + '<rect class="gear" x=".5" y="19" width="7" height="12" rx="1"/><rect class="gear" x="32.5" y="19" width="7" height="12" rx="1"/>'
    + '<path class="panel-line" d="M4 19V31M.5 25H7.5M36 19V31M32.5 25H39.5"/>'
    + fit(0.8) + '<circle class="gear" cx="23.8" cy="4" r="2"/>' },
  { id: 'shades', label: 'Shades', svg: ROCK + face('<path class="mouth" d="M16.8 31.4q3.6 1.3 6.6-.9"/>') + CAP
    + '<g class="face"><rect class="dark" x="10" y="22.6" width="9.6" height="6.6" rx="2.8"/><rect class="dark" x="20.4" y="22.6" width="9.6" height="6.6" rx="2.8"/>'
    + '<path class="device-line" d="M19 24.5h2"/><path class="glint" d="M12.3 24.6l1.6-.6M22.7 24.6l1.6-.6"/></g>' },
  { id: 'headset', label: 'Headset', svg: CLASSIC
    + '<path class="device-line" d="M6.5 23C5 9 35 9 33.5 23M6.8 28.5Q8.5 33 14.5 32.6"/>'
    + '<rect class="device" x="3.5" y="20.5" width="5.5" height="9" rx="2.5"/><rect class="device" x="31" y="20.5" width="5.5" height="9" rx="2.5"/>'
    + '<circle class="device" cx="15" cy="32.5" r="1.6"/>' },
  { id: 'hardhat', label: 'Hard hat', svg: ROCK + face(SMILE)
    + '<path class="gear" d="M8.5 19.5C8.5 11 13 6 20 6C27 6 31.5 11 31.5 19.5Z"/><rect class="gear-shade" x="18.4" y="6.2" width="3.2" height="13" rx="1.2"/>'
    + '<rect class="gear-shade" x="5" y="18.2" width="30" height="3.8" rx="1.9"/>' },
  { id: 'moonlet', label: 'Moonlet', svg: fit(0.82, -2.5, 3.5)
    + '<path class="orbit" d="M22 7.5Q30 1 38.5 5"/>'
    + '<ellipse class="rock" cx="32.5" cy="12" rx="5.5" ry="4.5"/><path class="gear" d="M28 10.5a4.5 4.5 0 0 1 9 0z"/>'
    + '<circle class="eye-white" cx="30.8" cy="12.6" r="1.5"/><circle class="eye-white" cx="34.2" cy="12.6" r="1.5"/>'
    + '<g class="pupils"><circle cx="31" cy="12.9" r=".8"/><circle cx="34.4" cy="12.9" r=".8"/></g>' },
  { id: 'wizard', label: 'Wizard', svg: ROCK + face(SMILE)
    + '<path class="gear" d="M9.5 20.5C14 15 17 8 23 1.5C23.5 8 27 15 30.5 20.5Z"/>'
    + '<ellipse class="gear-shade" cx="20" cy="20.6" rx="14" ry="2.6"/>' + star(17.5, 15) + star(22.8, 9.5, 0.8) },
];

// Hat and gear colors (tokens.css). `ink` flips with the theme so it never vanishes into the background.
export const TINTS = ['blue', 'teal', 'violet', 'pink', 'green', 'orange', 'brown', 'ink'];

export function Avatar({ agent, size = 40 }) {
  const icon = AGENT_ICONS.find((i) => i.id === agent.icon) || AGENT_ICONS[0];
  // Icon markup comes from this static module, never from user or agent text.
  return html`<svg class="avatar" data-icon=${icon.id} data-tint=${agent.tint} width=${size} height=${size}
    viewBox="0 0 40 40" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<g class="lean">${icon.svg}</g>` }} />`;
}
