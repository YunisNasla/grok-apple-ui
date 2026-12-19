import { html } from 'htm/preact';

// Agent icon pool: 12 takes on Roxie, Millennium's mascot (a rock with googly eyes and a ball cap).
// Each is SVG in a 40×40 box. Parts are colored by class in app.css: .gear takes the agent's tint,
// so the color picker recolors Roxie's hat and gear; the rock and eyes keep their own colors.

// Parts that move when Roxie turns toward the pointer (turnRig below) are tagged; the drawing itself is unchanged:
// data-on="rock|cap" + data-ax/ay: sits on that ellipsoid and wraps around it. data-w: on its back half (starts hidden).
// data-fade: fades out near the edge. data-rim: on the cap's bottom edge, so it slides across but never up or down.
// data-depth="dx [dy]": sticks out, so it swings by that much. .pupil: looks.
const speck = (x, y, r, w) => `<circle class="speck" data-on="rock" data-ax="${x}" data-ay="${y}" data-fade cx="${x}" cy="${y}" r="${r}"`
  + (w ? ` data-w="${w}" opacity="0"/>` : '/>');
const rock = (d) => `<path class="rock" d="${d}"/>`
  + speck(10, 29, 0.8) + speck(29.5, 31, 0.7) + speck(31, 24.5, 0.8) + speck(13, 33, 0.6)
  + speck(8.5, 23.5, 0.7, -0.35) + speck(31.5, 30, 0.6, -0.4) + speck(14, 20, 0.5, -0.5);
const ROCK = rock('M6 27C5 19 12 14 20 14C29 14 35 19 34.5 27C34 32 29 35 20 35C11 35 6.5 32 6 27Z');
// The same rock cut flat at a brim's middle (y 20.6), so no shoulder peeks out beside a narrow hat.
const ROCK_UNDER_BRIM = rock('M6 27C5.7 24.57 6.13 22.42 7.1 20.6H33.26C34.2 22.42 34.65 24.57 34.5 27C34 32 29 35 20 35C11 35 6.5 32 6 27Z');
const SMILE = '<path class="mouth" d="M17 31.2q3 1.6 6 0"/>';
const GRIN = '<path class="dark" d="M16.2 30.4q3.8 4 7.6 0z"/>';
const eye = (x, y) => `<g data-on="rock" data-ax="${x}" data-ay="${y}"><circle class="eye-white" cx="${x}" cy="${y}" r="3.7"/>`
  + `<circle class="pupil" cx="${x + 0.4}" cy="${y + 0.6}" r="2.1"/></g>`;
const face = (mouth, y = 26) => eye(15.5, y) + eye(24.5, y) + `<g data-on="rock" data-ax="20" data-ay="31.6">${mouth}</g>`;
// Crown, button, then the bill curving toward the viewer so the eyes peek out from under it.
const CAP = '<path class="gear" d="M9 19.5C9 11.5 14 7.5 20 7.5C26 7.5 31 11.5 31 19.5Z"/><circle class="gear-shade" data-on="cap" data-ax="20" data-ay="7.6" cx="20" cy="7.6" r="1.2"/>'
  + '<path class="gear-shade bill" data-depth="6 5" d="M6 19.8Q20 16 34 19.8Q34.6 23.6 20 23.4Q5.4 23.6 6 19.8Z"/>'
  + '<path class="logo" data-on="cap" data-ax="20" data-ay="13.5" d="M14.5 15q5-3.5 11-2"/>';
const CLASSIC = ROCK + face(SMILE) + CAP;
const star = (x, y, s = 1) => `<path class="star" data-depth="1.5" d="M${x} ${y - 2.4 * s}l${0.7 * s} ${1.7 * s} ${1.7 * s} ${0.7 * s}-${1.7 * s} ${0.7 * s}-${0.7 * s} ${1.7 * s}-${0.7 * s}-${1.7 * s}-${1.7 * s}-${0.7 * s} ${1.7 * s}-${0.7 * s}z"/>`;
const lens = (x) => `<g data-on="rock" data-ax="${x + 4.8}" data-ay="26"><rect class="dark" x="${x}" y="22.6" width="9.6" height="6.6" rx="2.8"/>`
  + `<path class="glint" d="M${x + 2.3} 24.6l1.6-.6"/></g>`;
// Scales Roxie down by s around the middle, then moves the result by (dx, dy), to make room for gear.
const fit = (s, dx = 0, dy = 0, inner = CLASSIC) => `<g transform="translate(${20 + dx} ${21 + dy}) scale(${s}) translate(-20 -21)">${inner}</g>`;

export const AGENT_ICONS = [
  { id: 'classic', label: 'Roxie', svg: CLASSIC },
  { id: 'backwards', label: 'Backwards cap', svg: ROCK + face(GRIN, 25)
    + '<path class="gear-shade" data-depth="-4 -3" d="M25 10.5L35.5 6.5Q37.5 8.5 35 11L28.5 14Z"/>'
    + '<path class="gear" d="M8.5 20C8.5 12 13.5 7 20 7C26.5 7 31.5 12 31.5 20Z"/>'
    + '<path class="rock" data-on="cap" data-rim data-ax="20" data-ay="18.3" d="M16.5 20a3.5 3.5 0 0 1 7 0z"/><path class="logo" data-on="cap" data-rim data-ax="20" data-ay="16.3" d="M16 16.3h8"/>' },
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
    + lens(10) + lens(20.4) + '<path class="device-line" data-on="rock" data-ax="20" data-ay="24.5" d="M19 24.5h2"/>' },
  { id: 'headset', label: 'Headset', svg: CLASSIC
    // One rigid piece, so band, earcups and mic boom stay joined while it shifts with her turn.
    + '<g data-depth="4 2"><path class="device-line" d="M6.5 23C5 9 35 9 33.5 23M6.8 28.5Q8.5 33 14.5 32.6"/>'
    + '<rect class="device" x="3.5" y="20.5" width="5.5" height="9" rx="2.5"/><rect class="device" x="31" y="20.5" width="5.5" height="9" rx="2.5"/>'
    + '<circle class="device" cx="15" cy="32.5" r="1.6"/></g>' },
  { id: 'hardhat', label: 'Hard hat', svg: ROCK + face(SMILE)
    + '<path class="gear" d="M8.5 19.5C8.5 11 13 6 20 6C27 6 31.5 11 31.5 19.5Z"/><rect class="gear-shade" data-on="cap" data-ax="20" data-ay="12" x="18.4" y="6.2" width="3.2" height="13" rx="1.2"/>'
    + '<rect class="gear-shade" x="5" y="18.2" width="30" height="3.8" rx="1.9"/>' },
  { id: 'moonlet', label: 'Moonlet', svg: fit(0.82, -2.5, 3.5)
    + '<path class="orbit" d="M22 7.5Q30 1 38.5 5"/>'
    + '<ellipse class="rock" cx="32.5" cy="12" rx="5.5" ry="4.5"/><path class="gear" d="M28 10.5a4.5 4.5 0 0 1 9 0z"/>'
    + '<circle class="eye-white" cx="30.8" cy="12.6" r="1.5"/><circle class="eye-white" cx="34.2" cy="12.6" r="1.5"/>'
    + '<circle class="pupil" cx="31" cy="12.9" r=".8"/><circle class="pupil" cx="34.4" cy="12.9" r=".8"/>' },
  { id: 'wizard', label: 'Wizard', svg: ROCK_UNDER_BRIM + face(SMILE)
    + '<path class="gear" d="M9.5 20.5C14 15 17 8 23 1.5C23.5 8 27 15 30.5 20.5Z"/>'
    + '<ellipse class="gear-shade" cx="20" cy="20.6" rx="14" ry="2.6"/>' + star(17.5, 15) + star(22.8, 9.5, 0.8) },
];

// Hat and gear colors (tokens.css). `ink` flips with the theme so it never vanishes into the background.
export const TINTS = ['blue', 'teal', 'violet', 'pink', 'green', 'orange', 'brown', 'ink'];

// ---- Turning toward the pointer (Sidebar.js drives it with a spring) ----
// A 3D illusion on flat art: each data-on part sits at a point on an ellipsoid (rock or cap). Turning rotates that
// point; the part moves there and squashes as the surface under it faces away. Things that stick out swing by their
// depth, the pupils look, and the whole figure leans a little from its base. draw(null) clears it all back to the art.
const SHAPES = { rock: [20, 24.5, 14.3, 10.5], cap: [20, 19.5, 11, 12] }; // centre x, y, radius x, y
const YAW = 30, PITCH = 18, LEAN = 4; // degrees at a full turn
const rigs = new WeakMap();
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function turnRig(svg) {
  const lean = svg.querySelector('.lean'), cached = rigs.get(svg);
  if (cached?.lean === lean) return cached.draw; // the icon can change under the same <svg>
  const parts = [...svg.querySelectorAll('[data-on]')].map((el) => {
    const [cx, cy, rx, ry] = SHAPES[el.dataset.on], ax = +el.dataset.ax, ay = +el.dataset.ay;
    const u = clamp((ax - cx) / rx, -0.99, 0.99), v = clamp((ay - cy) / ry, -0.99, 0.99);
    const front = Math.sqrt(Math.max(0.01, 1 - u * u - v * v));
    return { el, rx, ry, ax, ay, u, v, w: el.dataset.w ? +el.dataset.w * front : front, fade: 'fade' in el.dataset, rim: 'rim' in el.dataset };
  });
  const sticks = [...svg.querySelectorAll('[data-depth]')].map((el) => {
    const [dx, dy = dx] = el.dataset.depth.split(' ').map(Number);
    return { el, dx, dy, bill: el.classList.contains('bill') };
  });
  const pupils = [...svg.querySelectorAll('.pupil')];
  const moved = [lean, ...parts.map((p) => p.el), ...sticks.map((k) => k.el), ...pupils];
  const draw = (t) => {
    if (!t) { moved.forEach((el) => el.removeAttribute('transform')); parts.forEach((p) => p.fade && p.el.removeAttribute('style')); return; }
    const yaw = t.x * YAW * Math.PI / 180, pitch = -t.y * PITCH * Math.PI / 180;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    lean.setAttribute('transform', `rotate(${t.x * LEAN} 20 35)`);
    for (const p of parts) {
      const x = p.u * cy + p.w * sy, w1 = -p.u * sy + p.w * cy;
      const y = p.v * cp - w1 * sp, w = p.v * sp + w1 * cp;
      // Squash by how much the surface under the part now faces away, across and up/down.
      const kx = clamp((w1 / Math.hypot(x, w1)) / (p.w / Math.hypot(p.u, p.w)), 0.15, 1.25);
      const ky = p.rim ? 1 : clamp((w / Math.hypot(y, w)) / (w1 / Math.hypot(p.v, w1)), 0.15, 1.25);
      p.el.setAttribute('transform', `translate(${p.ax + (x - p.u) * p.rx} ${p.ay + (p.rim ? 0 : (y - p.v) * p.ry)}) scale(${kx} ${ky}) translate(${-p.ax} ${-p.ay})`);
      if (p.fade) p.el.style.opacity = clamp((w - 0.15) / 0.12, 0, 1); // gone before it reaches the rim
    }
    for (const k of sticks) k.el.setAttribute('transform', `translate(${sy * k.dx} ${-sp * k.dy})`
      + (k.bill ? ` translate(20 20) scale(1 ${clamp(1 - 1.1 * sp, 0.6, 1.4)}) translate(-20 -20)` : '')); // a bill thins as she looks up
    const m = Math.min(1, Math.hypot(t.x, t.y));
    for (const el of pupils) { const r = +el.getAttribute('r'); el.setAttribute('transform', `translate(${(t.x * 0.67 - 0.19 * m) * r} ${(t.y * 0.67 - 0.29 * m) * r})`); }
  };
  rigs.set(svg, { lean, draw });
  return draw;
}

// ---- Driving the turn (Sidebar.js calls these for the hovered agent) ----
// She looks every way, straight up and down included. A spring eases her into the turn, trails the pointer a touch, and settles back with a hint of overshoot;
// retargets keep their speed, so nothing snaps. Mouse only, and never with reduced motion.
const STIFFNESS = 250, DAMPING = 2 * 0.75 * Math.sqrt(STIFFNESS); // damping ratio 0.75: settles in about 400ms
const springs = new Map(); // svg -> { x, y, vx, vy, tx, ty }
let frame = 0, then = 0;
function aim(svg, tx, ty) {
  const s = springs.get(svg) || { x: 0, y: 0, vx: 0, vy: 0 };
  Object.assign(s, { tx, ty });
  springs.set(svg, s);
  frame ||= requestAnimationFrame(step);
}
function step(now) {
  const dt = Math.min(0.032, then ? (now - then) / 1000 : 1 / 60); // a long gap (hidden tab) can't explode the spring
  then = now;
  for (const [svg, s] of springs) {
    s.vx += ((s.tx - s.x) * STIFFNESS - s.vx * DAMPING) * dt; s.x += s.vx * dt;
    s.vy += ((s.ty - s.y) * STIFFNESS - s.vy * DAMPING) * dt; s.y += s.vy * dt;
    const home = s.tx === 0 && s.ty === 0 && Math.hypot(s.x, s.y, s.vx, s.vy) < 0.001;
    turnRig(svg)(home ? null : s);
    if (home) springs.delete(svg);
  }
  frame = springs.size ? requestAnimationFrame(step) : (then = 0);
}
export function lookToward(svg, e) {
  if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = svg.getBoundingClientRect();
  const sx = e.clientX - (box.left + box.width / 2), sy = e.clientY - (box.top + box.height / 2);
  // Full turn once the pointer is past her edge (half her width), so she doesn't flip-flop over her middle.
  const dist = Math.hypot(sx, sy) || 1, reach = Math.min(1, dist / (box.width / 2)) / dist;
  aim(svg, sx * reach, sy * reach);
}
// Back to rest, then every transform is cleared. A no-op when she isn't turned.
export const lookAway = (svg) => svg && springs.has(svg) && aim(svg, 0, 0);

export function Avatar({ agent, size = 40 }) {
  const icon = AGENT_ICONS.find((i) => i.id === agent.icon) || AGENT_ICONS[0];
  // Icon markup comes from this static module, never from user or agent text.
  return html`<svg class="avatar" data-icon=${icon.id} data-tint=${agent.tint} width=${size} height=${size}
    viewBox="0 0 40 40" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: `<g class="lean">${icon.svg}</g>` }} />`;
}
