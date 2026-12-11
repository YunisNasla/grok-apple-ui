---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: main app window (index.html)

Mode: Operate. Audience: office staff first, agent builders second. Task: check on agents, chat with them, hand off work, tweak instructions/schedules. Constraints: no Node; Preact + htm, Tailwind standalone + daisyUI, Open Props, all vendored. Screens: three-pane chat, agent empty state, dark theme, edit-agent dialog.

## Direction contract

THESIS: Agents feel alive and close by. A calm space-purple frame (sidebar and details) holds one light chat (dark in dark mode) at the centre of gravity; every agent row shows its latest result and when it last acted, while the next run lives in the chat header and Routines (user-approved). It refuses the old pattern of a heavy admin sidebar beside a blank form page.

OWN-WORLD: Restrained. Near-white cool neutrals for the chat; the sidebar and details panel are a deep space-purple layer (their own daisyUI theme, space-pane, in both light and dark mode) as the user asked, echoing the current Space Agents app; one indigo-violet accent (from the Space Agents mark) used only for selection, focus, unread, and primary action. User bubbles are solid ink, agent bubbles soft neutral. Agent icon tiles: see the addendum below (16 illustrated space icons on a soft hue tile). Inter, one family, 1.125 scale. Pill composer, hairline dividers, soft offset shadows only on floating things.

STORY: The user sees at a glance which agents did something, opens one, reads the result, replies or uses a suggestion, and sees the agent's routines and settings on the right without leaving the chat.

FIRST VIEWPORT: 280px sidebar (search, agents with preview+time, rooms, footer with user and status). Center: header with agent tile+name, conversation centered at max 720px, pill composer pinned bottom. Right 320px panel: live-screen preview card, routines, edit action. Primary action: the composer.

FORM: Three-pane messenger, position 1 of 1. seed: none (pinned) — "I want my UI style to look like Grok Bot's" plus "Use icons for the agent pictures similar to today's UI".

Signature interaction: sending a message: bubble settles in, thinking dots, reply streams in word by word, sidebar row updates and slides to top.
Motion grammar: 150–250ms, cubic-bezier(0.23,1,0.32,1) for enters, transform/opacity only, view-transition crossfade on agent switch, nothing on keyboard shortcuts, reduced-motion keeps fades only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Addendum: agent icon system (approved system change)
ICONS: a shared pool of 16 original, space-themed, job-neutral illustrations (rocket, satellite, capsule, lander, rover, space station, planet, moon, comet, sun, galaxy, black hole, telescope, radio dish, helmet, asteroid). Icons fill ~75% of the tile with firm hue edges; gold four-point sparkles mark the space family. Any agent picks one at creation or later, plus one of 8 preset hues. No icon is drawn for a specific agent. Soft dimensional: top-left light, hue gradients from `--h`, one primary white highlight (a porthole or visor glint may add a second), a soft contact shadow on grounded objects only (free-floating bodies cast none), hairline hue edge; tile is a light-to-deeper hue surface. Details hide at 24px; silhouettes must differ by shape, and deep parts lift on dark tiles so they stay readable.
Signature motion (icons): on work, each icon plays its native motion twice (~1.2s) and rests; on done, a success check badge enters (200ms ease-out), holds, and fades; paused desaturates. On a click in the agent list, the clicked list icon plays one 620ms cycle of its motion (the header does not); keyboard selection stays still. No loops. Reduced motion: fades and desaturation only.
