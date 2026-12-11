---
name: Space Agents (template 2, focus chat)
description: One conversation fills the window; agents, details and commands are one keystroke away.
colors:
  ink: "#0a0a0a"
  ink-secondary: "#0000008c"
  ink-tertiary: "#0000006b"
  selection-blue: "#006ceb"
  danger: "#c0362c"
  success: "#18785a"
  ground: "#fcfcfc"
  chrome: "#fbfbfb"
  surface: "#ffffff"
  fill-tertiary: "#0000000d"
  fill-hover: "#0000000a"
  fill-active: "#00000014"
  hairline: "#0000001a"
  divider: "#1c1c1c14"
  ring: "#1c1c1c1f"
  backdrop: "#0000002e"
  emphasis: "#111110"
  emphasis-ink: "#fcfcfc"
  sidebar-ink: "#141414"
  sidebar-ink-secondary: "#14141499"
  sidebar-selected: "#0a0a0a12"
  sidebar-hover: "#0a0a0a0a"
  tint-blue-bg: "#ebf6fe"
  tint-blue-ink: "#056098"
  tint-cyan-bg: "#e2fbfd"
  tint-cyan-ink: "#00707c"
  tint-violet-bg: "#f4f3fe"
  tint-violet-ink: "#524e9c"
  tint-magenta-bg: "#fff1f7"
  tint-magenta-ink: "#942f6e"
  tint-orange-bg: "#fff1ea"
  tint-orange-ink: "#af3900"
  tint-green-bg: "#e6feef"
  tint-green-ink: "#00712e"
  tint-yellow-bg: "#fff6e5"
  tint-yellow-ink: "#885a07"
typography:
  title:
    fontFamily: "system-ui, -apple-system, \"Segoe UI Variable Text\", \"Segoe UI\", \"Helvetica Neue\", Helvetica, Arial, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.1905
    letterSpacing: "0.011em"
  body-large:
    fontFamily: "system-ui, -apple-system, \"Segoe UI Variable Text\", \"Segoe UI\", \"Helvetica Neue\", Helvetica, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4706
    letterSpacing: "-0.022em"
  body:
    fontFamily: "system-ui, -apple-system, \"Segoe UI Variable Text\", \"Segoe UI\", \"Helvetica Neue\", Helvetica, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4286
    letterSpacing: "-0.016em"
  label:
    fontFamily: "system-ui, -apple-system, \"Segoe UI Variable Text\", \"Segoe UI\", \"Helvetica Neue\", Helvetica, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3334
    letterSpacing: "-0.01em"
  caption:
    fontFamily: "system-ui, -apple-system, \"Segoe UI Variable Text\", \"Segoe UI\", \"Helvetica Neue\", Helvetica, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.3334
    letterSpacing: "-0.01em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  sheet: "18px"
  full: "980px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.emphasis}"
    textColor: "{colors.emphasis-ink}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "32px"
  button-secondary:
    backgroundColor: "{colors.fill-tertiary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "32px"
  button-secondary-hover:
    backgroundColor: "{colors.fill-active}"
  button-small:
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: "0 12px"
    height: "28px"
  icon-button:
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.md}"
    size: "32px"
  icon-button-small:
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.sm}"
    size: "24px"
  icon-button-hover:
    backgroundColor: "{colors.fill-hover}"
    textColor: "{colors.ink}"
  search-field:
    backgroundColor: "{colors.fill-tertiary}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "32px"
  input:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  sidebar-row-selected:
    backgroundColor: "{colors.sidebar-selected}"
    textColor: "{colors.sidebar-ink}"
    rounded: "{rounded.md}"
    padding: "0 8px"
    height: "34px"
  palette-item-selected:
    backgroundColor: "{colors.selection-blue}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "36px"
  bubble-user:
    backgroundColor: "{colors.emphasis}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sheet}"
    padding: "8px 14px"
  result-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    padding: "16px"
  composer:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sheet}"
    padding: "8px 8px 8px 16px"
  sheet:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sheet}"
    width: "560px"
  agent-tile:
    backgroundColor: "{colors.tint-blue-bg}"
    textColor: "{colors.tint-blue-ink}"
    size: "24px"
---

# Design System: Space Agents (template 2, focus chat)

## Overview

**Creative North Star: "The Quiet Desk"**

One conversation fills the window, and everything else (agents, details, settings, commands) sits one keystroke away instead of crowding the chat. The surface is near-white and almost colorless; structure comes from translucent black hairlines, tonal fills and a frosted toolbar, never from boxes or color blocks. The only loud things are the near-black pill buttons and the user's own bubbles, plus one blue reserved for selection and focus.

**Origin (pinned by the user).** Colors come from the agent-app mockup on grok.com/product/bot; text colors that failed WCAG AA were darkened, and agent tile tints use the same site's brand ramps (`design-system/tokens-grok.css`). Everything else (type scale, spacing, radii, shadows, component styles, motion) follows Apple's design language from apple.com. `design-system/tokens-apple.css` is the raw Apple extraction, kept for reference only; `design-system/tokens.css` is the single source of tokens and `src/app.css` uses tokens only. No decorative extras that neither reference would use.

The system's signature is the **live status line**: one sentence per agent saying what it is doing now and when it runs next. The toolbar and details panel show the full sentence; the sidebar row shows a short form (state plus next run). Only the toolbar instance crossfades in with a 2px blur, so one status change never animates in several places at once. Density is desktop-app dense (14px body, 32px controls), calm, light by default, with a complete dark theme.

**Key Characteristics:**
- Near-white ground, translucent-black hairlines (0.5px), tonal fills instead of borders on controls.
- One blue (#006ceb), for selection and focus.
- Near-black #111110 for the primary pill button, the send button and user bubbles.
- System font on Apple's scale (12/14/17/21), weights 400 and 600 only.
- Pills 980px, cards 12px, controls 8px, inner controls 6px, sheets and bubbles 18px.
- Agents are tinted icon tiles from a pool of 15 generic space icons (Lucide, ISC) that users pick from; never per-agent icons.
- UI icons are Lucide at 1.75 stroke, inlined as SVG.

## Colors

Achromatic and translucent: almost every neutral is black (or white, in dark theme) at a given alpha, so surfaces stack cleanly on any ground.

### Primary
- **Selection Blue** (#006ceb; dark #64b5ff): the highlighted command-bar row, focus rings (2px outline, offset 2px), the focused field ring, checked icon/tint choices, checkbox accent, text selection at 24%, the caret. As built, also the text of the "Needs you" tag in Activity.

### Neutral
- **Ink** (#0a0a0a; dark #f2f2f2): primary text.
- **Ink Secondary** (#0000008c, 4.7:1): status lines, metadata, timestamps, placeholders, field labels, secondary icons.
- **Ink Tertiary** (#0000006b, 3:1): non-text only, such as the paused status dot and disabled send glyph. Never for readable text.
- **Ground** (#fcfcfc; dark #1c1c1c): the chat canvas.
- **Chrome** (#fbfbfb; dark #141414): sidebar, details panel, and the toolbar's frosted base (78% mix).
- **Surface** (#ffffff; dark #262626): raised things: result cards, composer, sheets, command bar, Activity groups, segmented thumb.
- **Fill Tertiary / Hover / Active** (#0000000d / #0000000a / #00000014): secondary buttons, search field, hover and pressed states.
- **Hairline** (#0000001a), **Divider** (#1c1c1c14), **Ring** (#1c1c1c1f): pane borders at 0.5px, row dividers inside cards, the 0.5px ring around raised surfaces.
- **Backdrop** (#0000002e): behind sheets and the mobile drawer; the command bar uses half of it.
- **Emphasis** (#111110 with #fcfcfc ink; dark #f0f0f0 with #1c1c1c): primary button, send button, user bubble. Hover mixes 86% emphasis with the ground.

### Status
- **Success** (#18785a): running dot. **Danger** (#c0362c): failed dot, failed status line, field errors, the danger notice (8% tint background).

### Agent tints
Seven tint pairs (blue, cyan, violet, magenta, orange, green, yellow), each a pale background and a dark ink at 5.4 to 6.6:1, with lighter-ink, dark-background pairs in dark theme. Used only on agent tiles and tint choices.

### Named Rules
**The One Blue Rule.** Blue means "this is selected or focused." It is never a button fill, a link color or decoration.

**The Alpha Neutral Rule.** Neutrals are black or white at an alpha, not new grey hexes, so every fill reads correctly on ground, chrome and surface alike.

## Typography

**Font:** system-ui (SF on Mac, Segoe UI Variable on Windows), with -apple-system, Segoe UI, Helvetica Neue, Arial fallbacks.

**Character:** Apple's text scale with Apple's optical tracking: tight negative tracking at body sizes, slightly open at title size. No display face; hierarchy comes from size steps and one weight change.

### Hierarchy
- **Title** (600, 21px, 1.19, +0.011em): sheet headings, the agent name in Details, empty-state headings.
- **Body Large** (400, 17px, 1.47, -0.022em): the command-bar input only.
- **Body** (400, 14px, 1.43, -0.016em): the default for everything: messages, rows, buttons, fields. The toolbar agent name is Body at 600.
- **Label** (600, 12px, 1.33, -0.01em): sidebar section heads (Agents, Rooms), field labels, Activity group titles, command-bar group names, day separators, tags.
- **Caption** (400, 12px): status lines, timestamps, metadata, small buttons, kbd hints.

### Named Rules
**The Two Weights Rule.** 400 and 600 only. Emphasis is a weight change or a step on the scale, never a new size in between.

**The Tabular Time Rule.** Times, counts and metadata values use tabular numerals.

## Layout

A three-column grid on desktop: **240px sidebar**, flexible main, optional **320px details panel**. The main column has a sticky **52px toolbar**, a **720px centered chat column** (messages bottom-aligned, 20px between messages) and a composer pinned to the bottom. Activity uses the same 720px column.

Spacing sits on a 4px rhythm (4, 8, 12, 16, 20, 24, 32), with 6px and 10px used for tight icon gaps and row padding as Apple does.

Responsive: under 1180px the details panel becomes a fixed overlay drawer from the right. Under 760px the sidebar becomes an off-canvas drawer (85vw max) with a scrim, a menu toggle appears in the toolbar, button labels in the toolbar collapse to icons, and the chat column fills the width with 16px margins.

## Elevation & Depth

Mostly flat with tonal layering: panes are separated by 0.5px hairlines and a slight chrome/ground difference. Raised elements get a hairline ring plus a very soft drop; floating layers get Apple's single popover shadow. The toolbar is the only glass: chrome at 78% with `saturate(180%) blur(20px)` over the scrolling thread.

### Shadow Vocabulary
- **Raised** (`box-shadow: 0 0 0 0.5px var(--color-ring), 0 2px 8px var(--color-shadow)`): result cards, composer, segmented-control thumb.
- **Ring only** (`box-shadow: 0 0 0 0.5px var(--color-ring)`): Activity and Details grouped lists.
- **Popover** (`box-shadow: 0 0 0 0.5px var(--color-ring), 3px 5px 30px #00000038`): sheets, command bar, overlay details panel, mobile sidebar.

### Named Rules
**The One Glass Rule.** Backdrop blur is for the toolbar, over content scrolling beneath it. Nothing else is frosted.

## Shapes

Continuous Apple-style rounding, sized to the element: full pills (980px) for text buttons; 6px for elements nested inside an 8px control with a 2px inset (segmented thumb and its segments, small icon buttons); 8px for controls, rows, fields and the search field; 10px for grouped lists, notices and icon choices; 12px for result cards and the command bar; 18px for sheets, the composer and chat bubbles. Icon squares round at 26% of their size: agent tiles (6px at 24px) and the neutral sidebar/sheet icon squares (28px and 56px) use the same formula. Status dots, avatars, the send button and tint choices are circles. Borders are 0.5px hairlines; fields alone use a 1px border.

## Components

### Buttons
- **Shape:** full pill (980px), 32px tall, 16px side padding, 6px icon gap, 14px Lucide icon leading.
- **Primary:** Emphasis fill with Emphasis ink. One per view: Run now in the toolbar, Save or Create agent in the sheet.
- **Secondary:** Fill Tertiary background with Ink; hover and pressed (`aria-pressed`) go to Fill Active.
- **Small:** 28px tall, 12px padding, caption size (Run again under a result).
- **States:** press scales to 0.97 over 0.14s; disabled is 42% opacity. Hover only on hover-capable pointers. The Run now / Stop swap crossfades with the 2px blur.
- **Icon button:** 32px square at 8px radius (small: 24px at 6px), Ink Secondary glyph; hover gets Fill Hover and Ink; press scales 0.94.
- **Send:** 32px Emphasis circle in the composer; disabled becomes Fill Active with a Tertiary glyph.

### Cards / Containers
- **Result card:** Surface, 12px radius, 16px padding, Raised shadow; a title in Body 600 and a definition list with 0.5px dividers (176px label column).
- **Grouped list:** Surface, 10px radius, ring only, 0.5px dividers between rows, rows 10px x 12px.
- **Notice:** danger at 8% over the ground, 10px radius, 12px padding, danger icon.

### Inputs / Fields
- **Style:** 36px min height, 12px padding, 8px radius, 1px Hairline border, Ground background; label in Label style above with 6px gap.
- **Focus:** border turns blue plus a 3px blue ring at 28%. The composer shows a 2px blue outline on the whole box instead.
- **Error / Disabled:** danger border and 24% danger ring with a caption-size danger message; disabled at 42% opacity.
- **Segmented control:** Fill Tertiary track, 8px radius, 2px inset; a 6px-radius Surface thumb with the Raised shadow slides on the drawer curve.

### Navigation
- **Sidebar:** Chrome background, 0.5px right hairline. Search field (opens the command bar, shows the Ctrl K hint), then Activity, Agents and Rooms sections headed in Label style. Rows are 34px (agents 48px min: name, then the short status line, wrapping to at most 2 lines, with the full sentence in its title tooltip), 8px radius, 2px apart; hover is Sidebar Hover, the current page Sidebar Selected. A footer with the user and theme switch sits above a separator.
- **Toolbar:** 52px, frosted, agent tile, name and status line on the left; Details (secondary, pressed when open) and Run now (primary) on the right.
- **Command bar:** 600px Surface panel 12vh from the top, 12px radius, Popover shadow; a 52px input in Body Large; 36px rows; the selected row is solid Selection Blue with white ink. Opens instantly, no transition, because it is keyboard-driven.

### Agent tile
An icon on a tinted rounded square: tint background, tint ink glyph at 60% of the tile size, radius 26% of the size. 24px in lists, larger in Details and the sheet. The icon comes from a shared pool of 15 generic space icons; users pick icon and tint per agent.

### Live status line (signature)
Caption size, Ink Secondary (danger when failed), a 6px status dot leading (green running, red failed, tertiary paused, hidden when idle). Two forms:
- **Full** (toolbar, single line with ellipsis; details panel, centered and balanced across lines): "{doing} · next run {when}", "Paused · last ran {when}", "Last run failed {when} · next run {when}".
- **Short** (sidebar): state plus next run, e.g. "Running · next tomorrow 7:30 AM", "Failed · next Fri 9:00 AM", "Paused". Wraps to at most 2 lines; the full sentence is its `title`.

Only the toolbar instance crossfades: keyed by its text, each change goes opacity 0 to 1, blur 2px to 0, 2px rise, 0.24s ease-out, never on first paint. It is also the polite live region. Sidebar and details update without animation.

### Chat
User messages are right-aligned Emphasis bubbles (18px radius, 8px x 14px, max 75% or 520px). Agent messages are unbubbled: a 28px tile, then name in Body 600 with a caption timestamp, then body text, then an optional result card. New messages fade and rise 8px over 0.24s; messages present on open do not animate.

### Motion
Durations: 0.32s for sheets and drawers, 0.24s for panels, new messages and state swaps, 0.14s for hover, press and exits. Curves: Apple ease-standard `cubic-bezier(0.4, 0, 0.6, 1)` for color changes, Apple ease-out `cubic-bezier(0.28, 0.11, 0.32, 1)` for entrances, and the iOS drawer curve `cubic-bezier(0.32, 0.72, 0, 1)` for drawers, the details panel and the segmented thumb. Sheets enter from 12px below at 0.98 scale and exit faster at 0.14s. Reduced motion keeps fades and blur and drops all movement and scale.

## Do's and Don'ts

### Do:
- **Do** take every value from `design-system/tokens.css`; `src/app.css` references tokens only.
- **Do** keep blue (#006ceb) for selection and focus.
- **Do** use one primary (#111110 pill) per view; everything else is secondary or an icon button.
- **Do** show an agent's live status line wherever the agent appears with room for a second line: the full sentence where there is width, the short form in narrow lists.
- **Do** animate a status change in one place only (the toolbar).
- **Do** separate panes with 0.5px hairlines and raise cards with the hairline ring plus soft drop.
- **Do** render agents as tinted tiles from the shared 15-icon pool, and UI icons as Lucide at 1.75 stroke.
- **Do** keep text contrast at WCAG AA; Ink Tertiary is for non-text only.
- **Do** honor reduced motion by keeping fades and dropping movement.

### Don't:
- **Don't** add frosted glass anywhere but the toolbar.
- **Don't** introduce a third font weight, a display face, or sizes off the 12/14/17/21 scale.
- **Don't** fill buttons with blue or use blue as decoration.
- **Don't** give agents their own bespoke icons; they pick from the pool.
- **Don't** animate the command bar open; it is instant.
- **Don't** add decoration neither reference (the Grok mockup, apple.com) would use: gradients, colored shadows, glows, illustrations.
- **Don't** copy the reference chat app's name, logo or characters.
