---
name: Space Agents
description: A calm, light three-pane messenger where personal agents show what they did and what they do next.
colors:
  primary: "oklch(51% 0.2 282)"
  primary-content: "oklch(99% 0.005 282)"
  ink: "oklch(19% 0.015 275)"
  ink-content: "oklch(98.5% 0.003 275)"
  paper: "oklch(99.3% 0.002 275)"
  paper-deep: "oklch(97.2% 0.004 275)"
  paper-edge: "oklch(93.4% 0.007 275)"
  text: "oklch(21% 0.018 275)"
  muted: "oklch(50% 0.0144 275)"
  hairline: "oklch(21% 0.018 275 / 0.09)"
  hover-wash: "oklch(21% 0.018 275 / 0.05)"
  selected-wash: "oklch(21% 0.018 275 / 0.08)"
  agent-bubble: "oklch(96.2% 0.003 275)"
  success: "oklch(56% 0.14 155)"
  warning: "oklch(72% 0.15 75)"
  error: "oklch(56% 0.2 25)"
  dark-paper: "oklch(19.5% 0.018 285)"
  dark-paper-deep: "oklch(16.8% 0.017 285)"
  dark-paper-edge: "oklch(26.5% 0.02 285)"
  dark-text: "oklch(93.5% 0.006 275)"
  dark-muted: "oklch(69.5% 0.006 275)"
  dark-primary: "oklch(71% 0.15 282)"
  dark-ink: "oklch(93% 0.006 275)"
  dark-ink-content: "oklch(19% 0.012 275)"
  pane-top: "oklch(31% 0.09 290)"
  pane-bottom: "oklch(25.5% 0.075 276)"
  pane-paper: "oklch(35% 0.09 288)"
  pane-deep: "oklch(29% 0.08 286)"
  pane-text: "oklch(96% 0.014 288)"
  pane-muted: "oklch(72% 0.014 288)"
  pane-primary: "oklch(74% 0.15 290)"
  pane-primary-content: "oklch(20% 0.06 290)"
  pane-ink: "oklch(95% 0.012 288)"
  pane-ink-content: "oklch(22% 0.07 288)"
  pane-success: "oklch(74% 0.15 155)"
  pane-warning: "oklch(82% 0.13 75)"
typography:
  display:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 650
    lineHeight: 1.45
    letterSpacing: "-0.02em"
    fontFeature: "\"cv11\", \"ss03\""
  headline:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.45
    fontFeature: "\"cv11\", \"ss03\""
  title:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.45
    letterSpacing: "-0.01em"
    fontFeature: "\"cv11\", \"ss03\""
  message:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"cv11\", \"ss03\""
  body:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "\"cv11\", \"ss03\""
  body-strong:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 550
    lineHeight: 1.45
    fontFeature: "\"cv11\", \"ss03\""
  caption:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "\"cv11\", \"ss03\""
  label:
    fontFamily: "Inter, Segoe UI Variable Text, Segoe UI, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.45
    fontFeature: "\"cv11\", \"ss03\""
rounded:
  field: "10px"
  row: "12px"
  item: "14px"
  box: "16px"
  bubble: "20px"
  bubble-join: "6px"
  composer: "26px"
  full: "999px"
  tile-xs: "7px"
  pick: "13px"
spacing:
  hair: "2px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ink-content}"
    rounded: "{rounded.field}"
  button-ghost:
    textColor: "{colors.muted}"
    rounded: "{rounded.field}"
  button-ghost-hover:
    backgroundColor: "{colors.hover-wash}"
    textColor: "{colors.text}"
  button-outline-quiet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.field}"
  composer:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.composer}"
    padding: "6px"
  composer-button:
    textColor: "{colors.muted}"
    rounded: "{rounded.full}"
    size: "40px"
  composer-send:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ink-content}"
    rounded: "{rounded.full}"
    size: "40px"
  bubble-user:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ink-content}"
    typography: "{typography.message}"
    rounded: "{rounded.bubble}"
    padding: "10px 15px"
  bubble-agent:
    backgroundColor: "{colors.agent-bubble}"
    textColor: "{colors.text}"
    typography: "{typography.message}"
    rounded: "{rounded.bubble}"
    padding: "10px 15px"
  list-row:
    textColor: "{colors.text}"
    rounded: "{rounded.row}"
    padding: "8px 10px"
  list-row-hover:
    backgroundColor: "{colors.hover-wash}"
  list-row-active:
    backgroundColor: "{colors.selected-wash}"
  search-field:
    backgroundColor: "{colors.hover-wash}"
    textColor: "{colors.muted}"
    rounded: "{rounded.field}"
    height: "36px"
  chip:
    textColor: "{colors.muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  suggestion-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.text}"
    rounded: "{rounded.box}"
    padding: "13px 14px 13px 16px"
  suggestion-card-hover:
    backgroundColor: "{colors.paper-deep}"
  unread-dot:
    backgroundColor: "{colors.primary}"
    rounded: "{rounded.full}"
    size: "8px"
  agent-tile-xs:
    rounded: "{rounded.tile-xs}"
    size: "24px"
  agent-tile-md:
    size: "32px"
  agent-tile-sm:
    size: "40px"
  agent-tile-lg:
    size: "72px"
  icon-pick:
    rounded: "{rounded.pick}"
  hue-swatch:
    rounded: "{rounded.full}"
    size: "22px"
---

# Design System: Space Agents

## Overview

**Creative North Star: "The Quiet Desk"**

One calm, near-white surface where the user's agents sit like colleagues at nearby desks: each shows its latest result, and the conversation in the middle is the center of gravity. The system is restrained on purpose. Cool neutrals carry the conversation, the two side panes sit on a deep space-purple layer in both light and dark mode, and a single indigo-violet accent appears only where something needs the eye: focus, selection highlight, unread, and on/off state.

Density is operational, not editorial. A compact 12 to 15px type cluster with one 24px display step, hairline dividers instead of boxes, washes instead of fills for hover and selection, and soft offset shadows reserved for things that float (composer, dialog, file card, overlay panel). Personality comes from the agent tiles: each agent wears a small illustrated space object (one of 16 shared, job-neutral icons the user picks) painted in its own hue on a soft dimensional tile, so the sidebar reads as a set of distinct individuals without any color competing with the accent. Tiles are the one place the system is allowed to look lit and three-dimensional.

The world is light first, with a full dark counterpart (space-dark) that keeps the same roles: ink becomes near-white, the deep layer goes darker than the main surface, the chat ground takes a faint purple undertone (hue 285), and shadows strengthen. The purple panes are the same in both modes.

**Key Characteristics:**
- Near-white cool neutrals (hue 275) for the chat, deep space-purple side panes (hue 274 to 290), one indigo-violet accent (hue 282).
- Solid ink for the user's voice and for committing actions; soft neutral for the agent's voice.
- Hairlines and translucent washes, never heavy borders or filled hover states.
- Generous, rounded silhouettes: 12px rows, 20px bubbles, a 26px pill composer.
- Agent identity through a user-picked pool icon plus one of 8 preset hues on a squircle tile, never photos.
- Motion is short and settling: 140 to 240ms, strong ease-out on enters, transform and opacity only. Agent icons are the one longer voice: a native motion played twice on work, once when the user clicks the agent, then rest.

## Colors

Cool near-white neutrals with a single saturated indigo-violet accent; all values are OKLCH, defined in the daisyUI themes `space-light` (default) and `space-dark` for the chat, and `space-pane` for the sidebar and details panel.

### Primary
- **Space Indigo** (`primary`): focus ring (2px outline, 2px offset), text caret, text selection (24% wash), unread dots, the Activity count badge, switch toggles, and the brand mark. The composer's focus is neutral (see Composer). In dark it lifts to `dark-primary`; inside the panes it is `pane-primary`, a lighter violet that reads on purple.

### Neutral
- **Ink** (`ink`): user message bubbles, the send and mic buttons, and the Save button. It is the committing color. In dark it inverts to `dark-ink` with `dark-ink-content` text.
- **Paper** (`paper`): the main chat surface, composer, cards, suggestion cards, dialog body.
- **Paper Deep** (`paper-deep`): daisyUI base-200 of the chat themes; suggestion card hover.
- **Paper Edge** (`paper-edge`): daisyUI base-300, the outermost neutral step.
- **Text** (`text`): body copy and names.
- **Muted** (`muted`): timestamps, previews, section labels, ghost button icons, placeholders. Derived as text lightness +0.29 in light and −0.24 in dark and in the panes, so it holds AA on both paper layers and 5.41:1 on the lightest end of the pane gradient.
- **Hairline** (`hairline`): every divider and every 1px inset ring (9% of text).
- **Hover Wash / Selected Wash** (`hover-wash` 5%, `selected-wash` 8%): the only hover and selection fills for rows, ghost buttons and the search field rest state.
- **Agent Bubble** (`agent-bubble`): in light mode, text mixed 3.8% into paper with a faint 1px inset hairline ring (text at 4%), a light neutral bubble with a crisp edge. In dark mode, text mixed 5.5% into paper with no ring.

### Pane
The sidebar and the details panel carry `data-theme="space-pane"` in both modes; the chat keeps the main theme. `space-pane` is a dark colour-scheme theme with its own bases, content, primary, neutral and status colours.
- **Pane gradient** (`pane-top` to `pane-bottom`, `--pane-bg`): a 180deg gradient from violet `oklch(31% 0.09 290)` to deeper indigo `oklch(25.5% 0.075 276)`. The sidebar's scroll-edge covers use the gradient's two ends so the cue blends in.
- **Pane Paper / Pane Deep** (`pane-paper`, `pane-deep`): base-100 and base-200 inside the panes: the focused search field, and the panel's quiet outline button sit on pane paper; status-dot and badge rings use pane deep.
- **Pane Text** (`pane-text`): names and instructions, about 12.0:1 on the lightest end of the gradient. **Pane Muted** (`pane-muted`): 5.41:1 there.
- **Pane status** (`pane-success`, `pane-warning`): lifted for the purple ground.
- Hairlines, washes and muted text come from the same token formulas, resolved against pane text (see the Per-Scope Token Rule). Muted text and shadows use their dark treatment inside the panes in both modes. Agent tiles and icon paint do not: they follow the app's light/dark mode only, so an icon looks identical in the picker, the dialog preview, the chat header and the purple sidebar.

### Status
- **Success** (`success`): running status dot (with a three-cycle pulse), the done badge, the "Ready" dot.
- **Warning** (`warning`): paused status dot.
- **Error** (`error`): errors and the PDF file glyph only; the file card's square stays neutral.

### Agent hues
Each agent carries one hue number (`--h`) chosen from eight presets: 286, 236, 196, 162, 132, 52, 28, 338 (`HUES`). Every color in a tile and its icon derives from that number:
- **Tile surface:** a calm, low-chroma light-to-deeper hue gradient at 170deg, `oklch(97% 0.018 h)` to `oklch(92.5% 0.032 h)` in light; `oklch(32% 0.048 h)` to `oklch(25% 0.04 h)` in dark mode. Tiles inside the purple panes use the same gradient as everywhere else for the current mode (light tiles on purple in light mode), never a pane-specific variant. The quiet ground lets the icon carry the tile. Picker tiles use exactly the same gradients, so the chosen icon looks the same before and after saving.
- **Icon body ramp:** `oklch(84% 0.11 h)` to `oklch(50% 0.18 h)` for the main mass; a near-white hue ramp (`99.5% 0.004` to `83% 0.03`) for hulls and faces; a deep ramp (`42% 0.08` to `23% 0.05`) for visors, wheels and ports, lifted in dark to `66% 0.08` to `46% 0.07` so deep parts stay readable. The comet's tail core is `oklch(58% 0.16 h)` at 90%.
- **Warm constant:** flames, suns, stars, rings and beacons use a fixed gold ramp (`oklch(91% 0.15 92)` to `oklch(68% 0.19 55)`). Gold sparkles are four-point stars (r 3.4 and 2.4) in `oklch(80% 0.17 75)` with a 0.8 hue edge, brightened to `oklch(90% 0.16 90)` with no edge in dark. They show only on 72px tiles and in the picker; xs, md and sm tiles hide them. The station beacon has a warm edge (`oklch(40% 0.1 55 / 0.5)`).
- **Black hole:** a near-black hue core (`oklch(13% 0.03 h)`, rim `oklch(30% 0.06 h)`) inside the gold ring, one white crescent at 90%, a hue haze at 22% opacity and gold infalling streaks.
- **Edges and light:** a hue edge on hue parts (`oklch(32% 0.09 h / 0.6)` at 1.4 width; `94% 0.03 h / 0.45` in dark), a soft neutral edge on white and neutral parts (`oklch(45% 0.02 h / 0.35)`), one white highlight stroke at 75%, an 18% hue shade on the side away from the light, and a 22% hue contact shadow under grounded objects only.
- **Fixed colours by design:** the gold ramp, the sparkles (`oklch(80% 0.17 75)`, dark `oklch(90% 0.16 90)`), the white crescent and the beacon edge do not follow `--h`. The detector flags them as off-palette; they are intentional.

The same hue tints the picker's swatches and tiles. Hue lives only inside the agent's own tile and the picker.

### Named Rules
**The One Accent Rule.** Indigo appears only on focus, unread, toggles, the brand mark, text selection and the selected option in the icon picker. It is never a fill for large areas, never a row background, and never a button fill. Inside the panes the same role is played by `pane-primary`, a lighter violet for contrast on purple; it is the same accent, not a second one, and the purple pane ground is a surface, not an accent fill.

**The Colour Budget Rule.** Purple is the identity: the panes, the accent, the badge, toggles and selection. Agent hues live only inside agent tiles and the picker. Green, amber and red appear only for state: the running dot and done badge, paused, errors (the PDF glyph). Everything else is neutral: routine icons are base-content on the hover wash and let the toggle carry on/off; the file card square is a neutral 6% mix with only its glyph in red; gold sparkles show only on 72px tiles and in the picker; only the 72px tile casts an outer lift.

**The Ink Commits Rule.** The user's own words and the action that commits them (send, save) are solid ink. Primary actions are ink, not indigo.

**The Wash Not Fill Rule.** Hover and selection are translucent washes of the text color (5% and 8%), so they work on any layer, the purple panes included, in both themes.

**The Per-Scope Token Rule.** Tokens built from theme colours (`--muted`, `--line`, `--hover`, `--selected`) are declared on `:root, [data-theme]`, never on `:root` alone, so each themed scope resolves them against its own content colour. Dark-surface rules target `:is([data-theme="space-dark"], [data-theme="space-pane"])` so the panes get the dark treatment in light mode too.

## Typography

**Display Font:** Inter variable, self-hosted (with Segoe UI Variable Text, Segoe UI, system-ui)
**Body Font:** Inter, same family
**Label/Mono Font:** none; numbers use tabular figures (`time`, `.kbd`)

**Character:** One workhorse sans with alternate glyphs (`cv11`, `ss03`) and fractional weights (550, 650), so hierarchy comes from weight and color more than size.

### Hierarchy
- **Display** (650, 24px, −0.02em): the agent name in the empty state. The only large type.
- **Headline** (600, 16px): dialog titles.
- **Title** (600, 15px, −0.01em): chat header name; the brand lockup uses 650 at 15px.
- **Message** (400, 15px, 1.5): bubbles and the composer input. Messages read one step larger than chrome.
- **Body** (400, 14px, 1.45): base UI text; names in rows and routine titles use **Body Strong** (550).
- **Caption** (400, 12.5–13.5px, muted): meta lines, file meta, previews (13px), chips; the panel's Recent list is 13.5px.
- **Label** (600, 12px, muted, sentence case): sidebar group labels and panel section headings.

### Named Rules
**The Weight Before Size Rule.** Distinguish names, labels and meta with 550/600 weight and muted color inside the 12–15px band; reach for 24px only for the single empty-state title. No UI text is set below 12px; only people-avatar initials scale with their disc (38% of the box).

**The Sentence Case Rule.** Labels are sentence case at 12px with no tracking; nothing in the system is uppercase.

## Layout

A full-height three-column grid: sidebar (288px), chat (fluid), details panel (336px, collapses to 0). Opening the panel animates `grid-template-columns` over 240ms. Below 1100px the sidebar narrows to 256px and the panel becomes a fixed overlay on the right edge, sliding in with the large shadow.

The conversation sits in a centered column (max 720px, 24px side padding); the composer shares that column and pins to the bottom with 20px below it. Headers in chat and panel share a 60px height and a hairline bottom edge so they align across panes.

Spacing runs on a 4px base (2, 4, 8, 12, 16, 20, 24), with 14px between message turns and 4px between grouped bubbles; panel sections are 26px apart. The empty state has a 2-column suggestion grid with 8px gaps, collapsing to one column under 1100px. Scroll areas carry a scroll-edge shadow cue that appears only when there is more to scroll.

## Elevation & Depth

Hybrid, flat by default. Panes are separated by the contrast between the paper chat and the purple pane gradient, plus hairlines. Shadows come from Open Props' tinted shadow scale (shadow color `250 20% 20%` at 4% strength in light; `250 30% 3%` at 40% in dark), always soft and offset downward, and only on things that float above the surface. Agent tiles are the one small exception: they are dimensional objects, lit from the top left, with a top inset highlight and, at 72px in light only, a short hue-tinted lift.

### Shadow Vocabulary
- **Rest lift** (`var(--shadow-1)` with a hairline ring): file cards, the focused search field.
- **Float** (`var(--shadow-2)` with a hairline ring): the composer; on focus the ring deepens to a 1.5px, 55% text-mix hairline (3.9:1 against paper, enough for a visible focus indicator).
- **Overlay** (`var(--shadow-4)`): the details panel when it overlays the chat on narrow windows.
- **Modal** (`var(--shadow-5)`): the edit-agent and new-agent dialog.
- **Tile lift** (`inset 0 1px 0 oklch(100% 0 0 / 0.7), inset 0 0 0 1px oklch(40% 0.08 h / 0.12), 0 1px 2px oklch(30% 0.06 h / 0.12), 0 3px 8px -2px oklch(30% 0.06 h / 0.14)`): the 72px agent tile (`.tile-lg`) in light only. Every smaller tile keeps only the two insets; dark tiles use a 10% white top inset and a 6% white ring with no outer shadow.

### Named Rules
**The Only Floaters Cast Rule.** Shadows belong to the composer, cards that sit in the conversation, overlays, dialogs and the agent tile's own small lift. Rows, panes, bubbles and suggestions stay flat and use a hairline ring if they need an edge.

## Shapes

Soft and generous. Corners scale with the size of the thing: 8px brand mark, 10px fields and buttons, 12px list rows, 14px activity items, 16px cards and suggestions, 20px bubbles and the dialog, 26px for the composer pill, full circles for status dots, people avatars and composer buttons. Agent tiles are squircle-like rounded squares at 30% of their box (fixed at 7px for the 24px tile); picker tiles are 13px; hue swatches are full circles.

Edges are drawn with inset `box-shadow` hairline rings rather than borders wherever possible, so they never shift layout. Consecutive bubbles from the same sender tighten their joining corners to 6px so a run reads as one turn.

## Components

### Buttons
Quiet by default; the one solid button is the commit.
- **Shape:** gently rounded (10px, daisyUI field radius), small size in chrome.
- **Ink (commit):** ink fill, ink-content text. Save changes, send, mic.
- **Ghost:** muted icon or label, no fill; hover wash and text color on hover. Header actions, close buttons, theme toggle. In the chat header "Run now" and the details toggle are both ghost; the toggle's on state (`.chat-actions .btn-active`, `aria-pressed`) is a full-ink, filled-panel glyph (`sidebar-simple-fill`) with no button fill; off is the muted outline glyph, so the state differs by shape as well as ink.
- **Quiet outline:** base-100 fill (pane paper inside the panel), 14% text-mix 1px border (28% on hover), 550 weight. The panel's "Edit agent".
- **Press:** every pressable scales to 0.97 on `:active` over 140ms strong ease-out; reduced motion drops the scale.
- **Focus:** 2px indigo outline, 2px offset.

### Composer (signature)
A floating pill: paper fill, 26px radius, 6px inner padding, hairline ring plus float shadow. Focus is quiet but visible: the hairline deepens to a 1.5px, 55% text-mix (3.9:1 against paper) and the float shadow stays; no indigo ring. A 40px round ghost button on the left (attach); on the right a 40px ink circle that is the mic when empty and becomes send when text exists, entering with a short scale-and-fade. Textarea grows with content up to 200px, 15px/22px.

### Message bubbles (signature)
- **User:** ink fill, right-aligned, 20px radius, 10px 15px padding, 15px/1.5 text.
- **Agent:** agent-bubble fill, left-aligned, same shape. In rooms, a 24px avatar and a 12px muted sender name lead each run.
- **Grouping:** same sender within five minutes collapses spacing to 4px and joining corners to 6px.
- **Max width:** min(82%, 560px). Fresh messages settle in from 6px below at 0.98 scale over 220ms; history never animates.
- **Thinking / streaming:** daisyUI loading dots in a muted bubble; a 7px faded dot trails streaming text.

### Agent tile (signature)
An illustrated icon from the shared pool on a light-to-deeper hue surface (see Agent hues), radius 30% of box, top inset highlight and hue hairline ring, lift at 72px only (see Elevation).
- **Pool:** 16 original, space-themed, job-neutral illustrations, in this order (`AGENT_ICONS`): rocket, satellite, capsule, lander, rover, space station, planet, moon, comet, sun, galaxy, black hole, telescope, radio dish, helmet, asteroid. Any agent can wear any icon; none is drawn for a specific job. Silhouettes differ by shape, not only by color.
- **Drawing:** 64-unit view box, light from the top left. The icon box fills 100% of the tile (84% of the picker tile). Wide subjects shrink to optical scales (`SCALE`: satellite and station 0.84, rover and asteroid 0.86, black hole 0.9, planet and lander 0.94, all others 1) so every icon keeps about 12% clear margin. Fine details (sparkles, panel lines, small craters, infall streaks) hide at the 24px size. Moon stars are large and edged.
- **Sizes:** xs 24px (room stacks, members), md 32px (sidebar rows, chat header, dialog header), sm 40px (activity items), lg 72px (empty state). Sidebar room stacks stay 40px (the user's preference): a 24px person disc top-left with a 24px agent tile overlapping bottom-right, ringed in the pane colour.
- **Status dot:** optional 12px dot bottom-right with a 2px ring in the pane color: success for running (pulses three times), warning for paused.
- **Work:** the icon plays its own native motion (the rocket lifts and its flame flickers, the rover's wheels turn, the dish pans, the moon's stars twinkle in sequence, the station's arrays fold with the right pair 80ms late while its beacon blinks, the black hole's halo breathes) for 620ms ease-in-out, twice, then rests. Orbit and spiral icons (planet moonlet, galaxy, the black hole's crescent and streaks, which make a full turn) use one 1240ms pass on the move ease instead. The whole beat ends within 1700ms (`WORK_MS`).
- **Select:** clicking an agent in the list plays one 620ms cycle on that list tile only (`data-once` overrides `--run` and `--long`; the rocket flame runs 4 flickers). It ends within 950ms (`SELECT_MS`). Keyboard selection does not animate. `AgentTile`'s `animate` prop is `true` (work and done), `'select'` (the open agent's row: click motion only) or `false`.
- **Done:** a success check badge (34% of the box, min 14px, 2px ring in the pane color) sits bottom-right for 1900ms: it enters over about 190ms on the strong ease-out from 0.9 scale, holds, and fades over about 200ms.
- **Paused:** the tile desaturates to `saturate(0.22)` over 200ms.
- **Focus of motion:** only one tile per agent animates at a time (the focal one); 24px tiles never animate. Nothing moves on hover or keyboard.
- **Reduced motion:** part motions stop; the whole icon dims to 50% opacity and back (620ms, twice; once for select) and the badge fades in and out without scaling.

People are initials on a 10% neutral disc; rooms overlap two members, people first: a 24px person disc top-left, the 24px agent tile over it at bottom-right.

### Icon picker
Part of the Instructions tab, directly under Name. A fieldset labelled "Icon": a full 8×2 radio grid with 6px gaps showing all 16 pool icons on 13px-radius tiles in the draft hue (icon at 84% of the tile), then a "Color" label and a row of eight 22px gradient swatches with an 8px gap.
- **Rest:** 1px hairline inset ring; hover raises it to a 28% text-mix ring; press scales to 0.96.
- **Selected:** a 2px inset primary ring plus a 16px primary check badge at the top-right corner, ringed in the dialog surface. A selected swatch gets a 2px surface gap and a 2px ring in its own hue.
- **Focus:** a 2px dashed text-color outline at a 3px offset, deliberately neutral so focus and selection never look alike.
- **Swatch edge:** a fixed 10% black inner ring (`oklch(0% 0 0 / 0.1)`) so pale hues keep an edge on both themes.
- Native radios give arrow-key movement; each option is named (icon label, "Color 1" to "Color 8").

### New agent
The sidebar's "+" ghost button opens the same dialog in create mode: title "New agent", Name first and focused, an empty Name placeholder ("e.g. Launch Checklist"), and the icon and hue that no agent uses yet preselected. The header tile previews the draft live. The commit button reads "Create agent"; an empty name returns to the Instructions tab.

### Lists / Navigation
- **Rows:** 12px radius, 8px 10px padding, 11px gap between tile and text. Name 550 with one right-aligned tabular time, the last activity; second line is a muted 13px preview. The next run is not shown in the sidebar; it lives in the chat header and the panel's Routines.
- **States:** hover wash, selected wash for the active row (`aria-current`), no accent fill. Unread shows an 8px indigo dot and lifts the preview to full text color.
- **Search:** 36px field on a 6% wash, 10px radius; on focus it turns pane paper with a hairline ring and rest-lift shadow. Ctrl K hint in a hairline kbd.
- **Groups:** sentence-case 12px/600 muted labels ("Agents", "Rooms"). Rows reorder with a 220ms auto-animate.

### Cards / Containers
- **Corner Style:** 16px (suggestions, file card).
- **Background:** paper on the chat surface. The file card's 40px icon square is a neutral 6% text-mix with a red PDF glyph.
- **Shadow Strategy:** hairline inset ring; file card adds rest lift. See Elevation.
- **Internal Padding:** 10–16px.

### Chips
Pill (999px), 4px 10px, 12.5px muted text with a 14px icon, hairline inset ring, no fill. Used for data sources under the empty state.

### Inputs / Fields
daisyUI input and textarea at the 10px field radius, with 13px/550 field labels and 12.5px muted help text. Switches are daisyUI toggles in primary. Settings tabs are daisyUI boxed small tabs.

### Details panel
The pane gradient under the `space-pane` theme, with a hairline left edge, 20px side padding, 60px header. Sections have 12px muted labels. It opens with **Recent**: a plain list of up to five items at 13.5px; the latest is set at 550 weight in full ink, the rest at 400 in 80% ink (no dot: in the panes a purple dot means unread). The heading appends "· Working now" or "· Paused" in muted text; the empty state reads "No activity yet." Routines show a 28px round neutral icon (base-content on the hover wash, muted when off) with an xs primary toggle that alone carries on/off.

## Do's and Don'ts

### Do:
- **Do** keep indigo (`primary`) to focus, unread, toggles, the brand mark and selection; everything else is neutral.
- **Do** spend colour by the Colour Budget: purple for identity, hue inside tiles, green/amber/red for state only.
- **Do** use ink (`ink`) for the user's bubbles and for the one committing action on a surface.
- **Do** use the 5% hover wash and 8% selected wash for interactive rows and ghost buttons.
- **Do** draw edges with the 9% hairline, preferably as an inset ring.
- **Do** give every agent an icon from the shared pool and one of the eight preset hues, and keep that hue inside the tile and the picker.
- **Do** derive every icon color from `--h`, except the fixed gold of flames, suns, stars, rings, beacons and sparkles and the white crescent; cast a contact shadow only under grounded objects.
- **Do** keep icon motion to its native gesture, twice on work or once on a click selection and then still, on one focal tile at a time.
- **Do** use Inter at 12–15px with 550/600 weights for hierarchy, tabular numerals for times.
- **Do** put the sidebar and details panel under `data-theme="space-pane"`, and declare theme-derived tokens per scope (`:root, [data-theme]`).
- **Do** keep enters at 140–240ms on `cubic-bezier(0.23, 1, 0.32, 1)`, transform and opacity only, with reduced motion keeping fades.

### Don't:
- **Don't** fill buttons, rows or large areas with indigo.
- **Don't** put shadows on rows, panes, bubbles or suggestion cards; only floating things cast.
- **Don't** use uppercase or tracked labels; section labels are sentence case.
- **Don't** use photos, characters or job-specific pictures for agents; they are pool icons on hue tiles (brand commitment).
- **Don't** loop icon motion, animate 24px tiles, or animate on hover or keyboard selection.
- **Don't** add a second accent: the theme's secondary, accent and info slots are unused and stay that way unless the system is revised.
- **Don't** return the side panes to a gray or neutral layer; they are space purple in both modes.
- **Don't** animate on keyboard actions (search-enter opens without transition).
