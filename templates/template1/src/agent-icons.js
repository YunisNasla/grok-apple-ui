// Space Agents icon pool: 16 original, space-themed illustrations any agent can use.
// Soft dimensional style: light from the top left, hue gradients driven by CSS `--h`,
// named parts (`ai-*`) so app.css can animate them. Details in `.ai-detail` hide at 24px.
import { html } from 'htm/preact';
import { useMemo } from 'preact/hooks';

export const AGENT_ICONS = [
  ['rocket', 'Rocket'], ['satellite', 'Satellite'], ['capsule', 'Capsule'], ['lander', 'Lander'], ['rover', 'Rover'], ['station', 'Space station'],
  ['planet', 'Planet'], ['moon', 'Moon'], ['comet', 'Comet'], ['sun', 'Sun'], ['galaxy', 'Galaxy'], ['blackhole', 'Black hole'],
  ['telescope', 'Telescope'], ['dish', 'Radio dish'], ['helmet', 'Helmet'], ['asteroid', 'Asteroid'],
].map(([key, label]) => ({ key, label }));

const star = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

const specks = () => html`<g class="ai-detail"><path class="ai-spark" d=${star(53, 9.5, 3.4)} /><path class="ai-spark" d=${star(10, 13, 2.4)} /></g>`;

const DRAW = {
  rocket: (u) => html`
    <ellipse class="ai-shadow" cx="32" cy="59" rx="9" ry="1.8" />
    <g class="ai-part ai-flame">
      <path d="M27 45Q32 61 37 45Z" fill=${u('c')} />
      <path d="M29.6 45Q32 54 34.4 45Z" fill=${u('b')} />
    </g>
    <g class="ai-part ai-craft">
      <path d="M24.5 33L16 43.5Q15.6 46.5 18.4 46L25 42.5Z" fill=${u('a')} class="ai-edge" />
      <path d="M39.5 33L48 43.5Q48.4 46.5 45.6 46L39 42.5Z" fill=${u('a')} class="ai-edge" />
      <path d="M32 5C40.5 11 42.5 24 41 38L40.2 45L23.8 45L23 38C21.5 24 23.5 11 32 5Z" fill=${u('b')} class="ai-edge ai-edge-n" />
      <path d="M32 5C36.6 8.4 39.3 13 40.3 18L23.7 18C24.7 13 27.4 8.4 32 5Z" fill=${u('a')} />
      <path d="M23.2 38.5L40.8 38.5L40.4 42.5L23.6 42.5Z" fill=${u('a')} />
      <path class="ai-shade" d="M37 11Q42 24 40.2 45L36.6 45Q38 26 35 11Z" />
      <circle cx="32" cy="27.5" r="5.4" fill=${u('d')} class="ai-edge" />
      <circle cx="30.4" cy="25.9" r="1.6" fill="#fff" opacity=".8" />
      <path class="ai-hl" d="M27.3 14Q25.6 24 26.2 36" />
    </g>
    ${specks()}`,

  satellite: (u) => html`
    <ellipse class="ai-shadow" cx="32" cy="58" rx="13" ry="1.8" />
    <g class="ai-part ai-wing ai-wing-l">
      <path d="M5 25L21 23L21 41L5 39Z" fill=${u('a')} class="ai-edge" />
      <path class="ai-detail" d="M10.3 24.3V39.7M15.6 23.6V40.4M5 32H21" stroke="#fff" stroke-opacity=".45" stroke-width="1" />
    </g>
    <g class="ai-part ai-wing ai-wing-r">
      <path d="M43 23L59 25L59 39L43 41Z" fill=${u('a')} class="ai-edge" />
      <path class="ai-detail" d="M48.4 23.6V40.4M53.7 24.3V39.7M43 32H59" stroke="#fff" stroke-opacity=".45" stroke-width="1" />
    </g>
    <path d="M21 32H25M39 32H43" class="ai-strut" stroke-width="2.4" />
    <path d="M32 16V10.5" class="ai-strut" stroke-width="1.6" />
    <circle cx="32" cy="9.5" r="1.7" fill=${u('a')} />
    <path d="M26.5 20Q32 13.5 37.5 20Z" fill=${u('b')} class="ai-edge ai-edge-n" />
    <rect x="25" y="20" width="14" height="24" rx="3" fill=${u('c')} class="ai-edge" />
    <path class="ai-shade" d="M35 20.5H36Q39 20.5 39 23.5V41Q39 44 36 44H35Z" />
    <path class="ai-detail" d="M25.5 28H38.5M25.5 36H38.5" stroke="#000" stroke-opacity=".12" stroke-width="1" />
    <path class="ai-hl" d="M28 23.5V40" />
    <g class="ai-part ai-signal">
      <path d="M27.5 6Q32 2.2 36.5 6" fill="none" class="ai-wave" />
    </g>`,

  capsule: (u) => html`
    <ellipse class="ai-shadow" cx="32" cy="59" rx="12" ry="1.8" />
    <g class="ai-part ai-craft">
      <rect x="27" y="7" width="10" height="6" rx="2" fill=${u('a')} class="ai-edge" />
      <path d="M26 12Q32 10.4 38 12L47 44Q32 49 17 44Z" fill=${u('b')} class="ai-edge ai-edge-n" />
      <path class="ai-shade" d="M38 12L47 44Q44.2 45.4 41.2 46.2L35 12.4Z" />
      <path d="M21 37Q32 40 43 37" fill="none" stroke=${u('a')} stroke-width="3.2" stroke-linecap="round" />
      <rect x="25.5" y="21" width="13" height="10" rx="3" fill=${u('d')} class="ai-edge" />
      <path d="M28 23.5L31 23.5" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round" />
      <path d="M17 44Q32 49 47 44Q47.4 50 32 52.5Q16.6 50 17 44Z" fill=${u('d')} class="ai-edge" />
      <path class="ai-part ai-glow" d="M17 44Q32 49 47 44Q47.4 50 32 52.5Q16.6 50 17 44Z" fill=${u('c')} />
      <path class="ai-hl" d="M27 15L21.6 38" />
    </g>
    ${specks()}`,

  lander: (u) => html`
    <ellipse class="ai-shadow" cx="32" cy="57" rx="18" ry="1.8" />
    <g class="ai-part ai-legs">
      <path class="ai-strut ai-detail" d="M26 38L23.5 52M38 38L40.5 52" stroke-width="1.8" />
      <path class="ai-strut" d="M21 36L12.5 52.5M43 36L51.5 52.5" stroke-width="2.8" />
      <ellipse cx="12.5" cy="53.5" rx="3.8" ry="1.4" fill=${u('b')} class="ai-edge ai-edge-n" />
      <ellipse cx="51.5" cy="53.5" rx="3.8" ry="1.4" fill=${u('b')} class="ai-edge ai-edge-n" />
    </g>
    <g class="ai-part ai-craft">
      <path d="M29 38H35L34 42.5H30Z" fill=${u('d')} />
      <path d="M18 30H46L48 38.5H16Z" fill=${u('c')} class="ai-edge" />
      <path d="M22 14Q22 11 25 11H39Q42 11 42 14L44 30H20Z" fill=${u('b')} class="ai-edge ai-edge-n" />
      <path d="M20.6 25H43.4L44 30H20Z" fill=${u('a')} />
      <path class="ai-shade" d="M38 11H39Q42 11 42 14L44 30H40Z" />
      <path d="M26.5 16.5H37.5L35.8 23.5H28.2Z" fill=${u('d')} class="ai-edge" />
      <path class="ai-strut ai-detail" d="M38.5 11L41.5 5.2" stroke-width="1.4" />
      <circle class="ai-detail" cx="41.8" cy="4.6" r="1.6" fill=${u('a')} />
      <path class="ai-hl" d="M24.2 14.5L23.2 23" />
    </g>`,

  rover: (u) => html`
    <ellipse class="ai-shadow" cx="32" cy="56.5" rx="22" ry="1.8" />
    <g class="ai-part ai-craft">
      <path class="ai-strut" d="M44 24V13" stroke-width="2.4" />
      <rect x="38.5" y="6.5" width="12" height="7" rx="2.2" fill=${u('b')} class="ai-edge ai-edge-n" />
      <rect x="41" y="8.6" width="7" height="2.8" rx="1.4" fill=${u('d')} />
      <path class="ai-strut ai-detail" d="M18 24L15.5 17" stroke-width="1.4" />
      <circle class="ai-detail" cx="15.2" cy="16.2" r="1.5" fill=${u('a')} />
      <path d="M13 23.5H51L53.5 27.5H10.5Z" fill=${u('a')} class="ai-edge" />
      <path d="M10.5 27.5H53.5V35Q53.5 38 50.5 38H13.5Q10.5 38 10.5 35Z" fill=${u('b')} class="ai-edge ai-edge-n" />
      <path class="ai-shade" d="M10.5 34H53.5V35Q53.5 38 50.5 38H13.5Q10.5 38 10.5 35Z" />
      <path class="ai-hl" d="M15 30H34" />
      <path class="ai-strut ai-detail" d="M14 38L20 44L32 38L44 44L50 38" stroke-width="1.6" />
    </g>
    <g class="ai-wheels">
      ${[14, 32, 50].map((x) => html`<g class="ai-part ai-wheel">
        <circle cx=${x} cy="46" r="5.6" fill=${u('d')} class="ai-edge" />
        <circle cx=${x} cy="46" r="2.2" fill=${u('b')} />
        <path d=${`M${x} 40.8V43.6`} stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round" />
      </g>`)}
    </g>`,

  station: (u) => html`
    ${specks()}
    <rect x="3" y="30" width="58" height="4" rx="1.4" fill=${u('b')} class="ai-edge ai-edge-n" />
    ${[['l', 4, 21], ['l', 4, 36.5], ['r', 42, 21], ['r', 42, 36.5]].map(([side, x, y]) => html`<g class=${`ai-part ai-array ai-array-${side}`}>
      <rect x=${x} y=${y} width="18" height="6.5" rx="1.2" fill=${u('a')} class="ai-edge" />
      <path class="ai-detail" d=${`M${x + 6} ${y + .5}V${y + 6}M${x + 12} ${y + .5}V${y + 6}`} stroke="#fff" stroke-opacity=".5" stroke-width=".9" />
    </g>`)}
    <rect x="27.5" y="15" width="9" height="34" rx="4.5" fill=${u('b')} class="ai-edge ai-edge-n" />
    <rect x="22" y="27.5" width="20" height="9" rx="4.5" fill=${u('b')} class="ai-edge ai-edge-n" />
    <rect x="27.5" y="29.6" width="9" height="4.8" fill=${u('a')} />
    <path class="ai-shade" d="M34 15.4Q36.5 16.6 36.5 19.5V44.5Q36.5 47.4 34 48.6Z" />
    <circle cx="32" cy="12.4" r="3" fill=${u('b')} class="ai-edge ai-edge-n" />
    <circle class="ai-part ai-beacon" cx="32" cy="12.4" r="1.4" fill=${u('c')} />
    <path class="ai-hl" d="M29.6 19V26" />`,

  planet: (u) => html`
    ${specks()}
    <g transform="rotate(-18 32 33)" class="ai-ringset">
      <g class="ai-part ai-ring"><ellipse cx="32" cy="33" rx="26" ry="7" fill="none" stroke=${u('c')} stroke-width="3.4" /></g>
    </g>
    <circle cx="32" cy="32" r="15" fill=${u('r')} class="ai-edge" />
    <path class="ai-detail" d="M18 27Q32 30.5 46 26" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" />
    <path class="ai-shade" d="M44 22A15 15 0 0 1 24 45A15 15 0 0 0 44 22Z" />
    <path class="ai-hl" d="M22.4 24.4A12 12 0 0 1 28.4 19.6" />
    <g transform="rotate(-18 32 33)">
      <g class="ai-part ai-ring"><path d="M6 33A26 7 0 0 0 58 33" fill="none" stroke=${u('c')} stroke-width="3.4" /></g>
    </g>
    <circle class="ai-part ai-moonlet" cx="53" cy="17" r="2.8" fill=${u('b')} />`,

  moon: (u, id) => html`
    <defs><mask id=${`${id}-m`}><rect width="64" height="64" fill="#fff" /><circle cx="40" cy="25" r="16" fill="#000" /></mask></defs>
    <g mask=${`url(#${id}-m)`}>
      <circle cx="30" cy="33" r="20" fill=${u('r')} />
      <circle class="ai-detail ai-crater" cx="18" cy="36" r="2.6" />
      <circle class="ai-detail ai-crater" cx="24" cy="46" r="1.8" />
      <path class="ai-hl" d="M14 26A17 17 0 0 0 16 44" />
    </g>
    <path class="ai-part ai-star ai-star-1 ai-edge" d=${star(47, 12.5, 7.5)} fill=${u('c')} />
    <path class="ai-part ai-star ai-star-2 ai-edge" d=${star(54, 31, 4.6)} fill=${u('c')} />
    <path class="ai-part ai-star ai-star-3 ai-detail ai-edge" d=${star(44, 48, 3.2)} fill=${u('c')} />`,

  comet: (u) => html`
    <g class="ai-part ai-tail">
      <path d="M37 13Q19 33 6 56Q26 43 51 27Z" fill=${u('t')} />
      <path class="ai-tailcore" d="M41 13Q28 26 16 45Q31 36.5 50 22.5Z" />
      <path d="M40 17Q26 33 14 49Q29 39 47 25Z" fill=${u('tb')} />
    </g>
    <g class="ai-detail"><circle class="ai-speck" cx="20" cy="40" r="1.1" /><circle class="ai-speck" cx="28" cy="44" r=".9" /></g>
    <g class="ai-part ai-head">
      <circle cx="44" cy="20" r="12" fill=${u('a')} opacity=".28" />
      <circle cx="44" cy="20" r="8.6" fill=${u('r')} class="ai-edge" />
      <path class="ai-hl" d="M39 16.6A6 6 0 0 1 42 13.6" />
    </g>
    <path class="ai-speck ai-detail" d=${star(13, 12, 2.2)} />`,

  sun: (u) => html`
    <circle cx="32" cy="32" r="21" fill=${u('a')} opacity=".22" />
    <g class="ai-part ai-rays">
      ${Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a);
        return html`<path d=${`M${32 + c * 20} ${32 + s * 20}L${32 + c * 26.5} ${32 + s * 26.5}`} stroke=${u('c')} stroke-width="4.4" stroke-linecap="round" />`;
      })}
    </g>
    <circle cx="32" cy="32" r="14" fill=${u('cr')} class="ai-edge" />
    <path class="ai-shade" d="M43 24A14 14 0 0 1 24 44A14 14 0 0 0 43 24Z" />
    <path class="ai-hl" d="M23.6 26A10 10 0 0 1 28.4 21.4" />`,

  galaxy: (u) => html`
    ${specks()}
    <g transform="translate(32 32) rotate(-24) scale(1 .6)">
      <circle r="27" fill=${u('gf')} />
      <g class="ai-part ai-spiral">
        <path d="M0 0C8-2 15-9 12-17C9-24-6-24-15-15C-21-8-21 2-16 8" fill="none" stroke=${u('b')} stroke-width="3.6" stroke-linecap="round" stroke-opacity=".9" />
        <path d="M0 0C-8 2-15 9-12 17C-9 24 6 24 15 15C21 8 21-2 16-8" fill="none" stroke=${u('b')} stroke-width="3.6" stroke-linecap="round" stroke-opacity=".9" />
        <circle class="ai-detail" cx="-16" cy="8" r="1.8" fill="#fff" />
        <circle class="ai-detail" cx="16" cy="-8" r="1.8" fill="#fff" />
        <circle class="ai-detail" cx="7" cy="-21" r="1.2" fill="#fff" opacity=".8" />
        <circle class="ai-detail" cx="-7" cy="21" r="1.2" fill="#fff" opacity=".8" />
      </g>
    </g>
    <circle cx="32" cy="32" r="7" fill=${u('c')} opacity=".45" />
    <circle cx="32" cy="32" r="4.4" fill=${u('cr')} />`,

  telescope: (u) => html`
    <ellipse class="ai-shadow" cx="30" cy="57.5" rx="15" ry="1.8" />
    <path class="ai-strut" d="M30 36L18.5 55M30 36L41.5 55" stroke-width="2.6" />
    <path class="ai-strut ai-detail" d="M30 36V55" stroke-width="1.8" />
    <g transform="rotate(-18 30 35)">
      <g class="ai-part ai-tube">
        <rect x="7" y="31.5" width="6.5" height="5" rx="1.5" fill=${u('d')} />
        <rect x="12" y="29" width="32" height="10" rx="3" fill=${u('a')} class="ai-edge" />
        <rect class="ai-detail" x="24" y="29" width="2.2" height="10" fill="#000" opacity=".1" />
        <rect x="42" y="27" width="8.5" height="14" rx="2.5" fill=${u('b')} class="ai-edge ai-edge-n" />
        <ellipse cx="50.4" cy="34" rx="1.8" ry="5.4" fill=${u('d')} />
        <ellipse class="ai-part ai-glint" cx="50.6" cy="31.6" rx=".8" ry="1.6" fill="#fff" />
        <path class="ai-hl" d="M15 31.4H39" />
      </g>
    </g>
    <circle cx="30" cy="35" r="3.2" fill=${u('d')} class="ai-edge" />
    ${specks()}`,

  dish: (u) => html`
    <ellipse class="ai-shadow" cx="30" cy="57.5" rx="13" ry="1.8" />
    <path d="M22 56H38L35 46H25Z" fill=${u('b')} class="ai-edge ai-edge-n" />
    <rect x="28" y="35" width="4" height="12" fill=${u('d')} />
    <g transform="rotate(-32 30 35)">
      <g class="ai-part ai-bowl">
        <path d="M12 28Q30 47 48 28Z" fill=${u('a')} class="ai-edge" />
        <ellipse cx="30" cy="28" rx="18" ry="6.2" fill=${u('b')} class="ai-edge ai-edge-n" />
        <path class="ai-shade" d="M30 21.8A18 6.2 0 0 1 48 28A18 6.2 0 0 1 30 34.2Z" />
        <path class="ai-strut" d="M15.5 28.5L30 14.5L44.5 28.5" stroke-width="1.5" />
        <circle cx="30" cy="13.5" r="2.4" fill=${u('c')} />
      </g>
    </g>
    <g class="ai-part ai-signal">
      <path class="ai-wave" d="M42 11A7 7 0 0 1 48.5 17.5" fill="none" />
      <path class="ai-wave ai-detail" d="M43.5 5A13 13 0 0 1 55 16.5" fill="none" />
    </g>`,

  helmet: (u, id) => html`
    <ellipse class="ai-shadow" cx="32" cy="59" rx="16" ry="1.8" />
    <path d="M13 45Q32 52 51 45L52 52Q32 60 12 52Z" fill=${u('a')} class="ai-edge" />
    <rect x="9.5" y="22" width="6" height="13" rx="3" fill=${u('a')} class="ai-edge" />
    <rect x="48.5" y="22" width="6" height="13" rx="3" fill=${u('a')} class="ai-edge" />
    <path d="M14 30Q14 10 32 10Q50 10 50 30Q50 46 32 47Q14 46 14 30Z" fill=${u('rb')} class="ai-edge ai-edge-n" />
    <defs><clipPath id=${`${id}-v`}><path d="M20.5 27.5Q20.5 18 32 18Q43.5 18 43.5 27.5Q43.5 36 32 36Q20.5 36 20.5 27.5Z" /></clipPath></defs>
    <path d="M20.5 27.5Q20.5 18 32 18Q43.5 18 43.5 27.5Q43.5 36 32 36Q20.5 36 20.5 27.5Z" fill=${u('dv')} class="ai-edge" />
    <g clip-path=${`url(#${id}-v)`}>
      <path d="M24.5 25Q26.5 21.5 31 21" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round" />
      <g transform="rotate(20 8 30)"><rect class="ai-part ai-sweep" x="4" y="10" width="6" height="40" fill="#fff" opacity="0" /></g>
    </g>
    <path class="ai-shade" d="M44 18Q50 22 50 30Q50 46 32 47Q44 41 44 18Z" />
    <path class="ai-hl" d="M17.5 21A16 16 0 0 1 24 13.5" />`,

  asteroid: (u) => html`
    <g class="ai-detail"><circle class="ai-speck" cx="9" cy="16" r="1.2" /><circle class="ai-speck" cx="56" cy="50" r="1" /></g>
    <g class="ai-part ai-rock">
      <path d="M8 40Q6 31 14 25Q22 18 31 18Q34 13 41 14Q53 15 56 25Q59 34 51 41Q43 48 31 47Q20 51 13 47Q9 45 8 40Z" fill=${u('r')} class="ai-edge" />
      <path class="ai-shade" d="M56 25Q59 34 51 41Q43 48 31 47Q20 51 13 47Q30 45 42 38Q52 32 56 25Z" />
      <ellipse class="ai-crater" cx="24" cy="31" rx="5" ry="3.6" />
      <ellipse class="ai-crater" cx="42" cy="28" rx="4.2" ry="3.2" />
      <ellipse class="ai-crater ai-detail" cx="34" cy="40" rx="2.6" ry="1.9" />
      <ellipse class="ai-crater ai-detail" cx="15" cy="39" rx="1.8" ry="1.4" />
      <path class="ai-hl" d="M14 30Q18 23.5 25 21" />
    </g>`,

  blackhole: (u) => html`
    ${specks()}
    <circle class="ai-part ai-halo" cx="32" cy="32" r="22" fill=${u('a')} />
    <g class="ai-part ai-infall ai-detail">
      <path d="M8 22Q14 9 30 10" fill="none" stroke=${u('c')} stroke-width="1.6" stroke-linecap="round" opacity=".75" />
      <path d="M56 42Q50 55 34 54" fill="none" stroke=${u('c')} stroke-width="1.6" stroke-linecap="round" opacity=".75" />
    </g>
    <circle cx="32" cy="32" r="15.5" fill="none" stroke=${u('a')} stroke-width="11" opacity=".45" />
    <circle cx="32" cy="32" r="14.5" fill="none" stroke=${u('cr')} stroke-width="6.5" />
    <g class="ai-part ai-glowspin">
      <path d="M18.5 38A14.5 14.5 0 0 0 42 43" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="3" stroke-linecap="round" />
    </g>
    <circle cx="32" cy="32" r="10.5" class="ai-core" />`,

};

// Optical sizing: wide drawings shrink so they keep ~12% clear at the tile edge like the tall ones.
const SCALE = { satellite: 0.84, station: 0.84, rover: 0.86, asteroid: 0.86, blackhole: 0.9, planet: 0.94, lander: 0.94 };

let uid = 0;

/** One pool icon. Gradient ids are per instance because many tiles share the page. */
export function AgentIcon({ name }) {
  const id = useMemo(() => `ai${++uid}`, []);
  const u = (k) => `url(#${id}-${k})`;
  const draw = DRAW[name] || DRAW.rocket;
  const k = SCALE[name] || 1;
  const lin = (k, x2 = '.35') => html`<linearGradient id=${`${id}-${k}`} x1="0" y1="0" x2=${x2} y2="1"><stop offset="0" class=${`st-${k}1`} /><stop offset="1" class=${`st-${k}2`} /></linearGradient>`;
  const rad = (k, s) => html`<radialGradient id=${`${id}-${k}`} cx=".34" cy=".3" r=".8"><stop offset="0" class=${`st-${s}1`} /><stop offset="1" class=${`st-${s}2`} /></radialGradient>`;
  return html`<svg class=${`ai ai-${DRAW[name] ? name : 'rocket'}`} viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      ${lin('a')}${lin('b')}${lin('c')}${lin('d')}${lin('dv', '.2')}
      ${rad('r', 'a')}${rad('rb', 'b')}${rad('cr', 'c')}
      <radialGradient id=${`${id}-gf`}><stop offset=".15" class="st-gf1" /><stop offset="1" class="st-gf2" /></radialGradient>
      <linearGradient id=${`${id}-t`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" class="st-t1" /><stop offset="1" class="st-t2" /></linearGradient>
      <linearGradient id=${`${id}-tb`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" class="st-tb1" /><stop offset="1" class="st-tb2" /></linearGradient>
    </defs>
    <g transform=${k === 1 ? undefined : `translate(32 32) scale(${k}) translate(-32 -32)`}>${draw(u, id)}</g>
  </svg>`;
}
