# Addendum: Product empty-state scenes (Automations, Workflows, Inbox, Canvas)

Read otto-scenes-brief.md (same folder) FIRST — every style, motion and guardrail rule there applies.
This addendum only adds the product purpose. These scenes are candidate empty-state illustrations for
Omnigent sidebar features; we are building a library of alternative options ("optional realities"), two
concepts per feature. Each must make the feature's value obvious in one viewing at ~250px, with no text.

## What each feature must communicate
- Automations (sidebar icon: a clock) — agents run on a schedule or trigger, without you. Recurring,
  dependable, hands-off. Empty-state feeling: "set it once, it keeps happening."
- Workflows (icon: two connected nodes) — chain steps into a repeatable process; each step's output feeds
  the next; can branch. Feeling: "hand-offs that just flow."
- Inbox (icon: a tray, with a count badge) — where agent results and requests for your attention land.
  Empty-state feeling: "you're caught up; when something needs you, it arrives here."
- Canvas (icon: a 2×2 grid of tiles) — a visual workspace where agents lay out artifacts (docs, charts,
  boards) you can arrange. Feeling: "pieces snap into a clear layout."

## Shared primitives (use them; do not re-implement)
src/components/motion/hairline/ — read index.ts first (API docs). SceneFrame, Solid primitives
(RoundedBox, Plate, Cylinder, TaperedBox, Frustum, Dot, WorldLine), AvatarInScene, useSceneClock,
useWindow, useBeat, useFireOnce, staggerOffset, scene(...).depth(x,y) for paint order.
Finished reference scenes that already use them well (read at least one before starting):
src/components/motion/scenes/GardenScene.tsx (+ garden/), SeesawScene.tsx (+ seesaw/),
TrampolineScene.tsx (+ trampoline/).

## Lessons from the first batch (apply them)
- Drive expressions through the `expression` prop keyed off the clock (not only ref.express), so they
  also show in frozen review frames.
- play('jump') is tiny (~5px at size 40) with fixed timing; for real travel, hand-build arcs from the
  clock under one gravity. Use play() only for flourishes.
- Squash/stretch must pivot at the feet: SVG `transform` attribute on a wrapper, not CSS transform-origin.
- Turn off an avatar's ground shadow (`--ground-shadow-opacity: 0`) while it is airborne or carried.
- The scene component renders its own <SceneFrame> and takes no props.
- No digits/letters, including on badges, clocks or documents — use dots, ticks, bars, lines.

## Deliverable
Create ONLY src/components/motion/scenes/<Name>Scene.tsx (+ helpers in scenes/<name>/). Export
`<Name>Scene()`. Do not touch hairline/, the page, App.tsx, or other scenes. Verify with an esbuild
bundle of your file and `npx vite build --outDir /tmp/omnigent-<name>` (never the default dist).
Return: concept (1–2 lines), how it communicates the feature, cast, loop length, beats table, camera,
reduced-motion frame, and anything unverified. Keep it short.
