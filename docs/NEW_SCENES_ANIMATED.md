# New Scenes Animated

Open `#/new-scenes-animated`, immediately after New Scenes. All six Automation illustrations animate; other groups remain empty pending authorization. The shared gallery preserves its rail, theme, accent, independent stroke controls, grid/column layout and 320px default. Each square has only Replay, with no scene notes.

Entrances build objects and backgrounds on parallel tracks: 2.6 seconds for Daily Briefing and within 2.2 seconds for the other five. Each scene then repeats action → reaction → result → ready using **existing illustration geometry only**.

| Scene | Repeating sequence |
| --- | --- |
| Daily Briefing | Original screen strokes prepare content → original paper lines write → three checks complete. Coffee steam continues. |
| Message Trigger | Existing message lines write → moving dashes follow the original cord → bell presses/rings → original connector and checklist react. |
| Ticket to Task | Original issue content prepares → plane carries the task with its existing wake → session check completes. |
| Scheduled Dispatch | Clock ticks → original routes carry timed dashes → worker processes → result completes. |
| Overnight Run | Moon/stars suggest the night trigger → original screen strokes process → run check completes while the person breathes. |
| Run History | Clock ticks → original header/rows record → three checks complete → next record. |

No animation-only transfer lines, routes, dots, glyphs or cursors are added. If a future sequence needs new artwork, request Main Illustrator session `276059084576399`, wait for the completed underlying illustration, then reanimate that source. The latest removal of decorative ground strokes in Automation 01–04 is carried into these replicas.

Every accent foreground carrier gently bounces like the plane, moving its complete object/details together. Both clock minute hands share a 6° tick every 1.2 seconds, holding between ticks. Reduced motion paints completed stills. The controller suspends on hidden pages, offscreen/collapsed artwork and tab exit, and cleans up every RAF/listener/observer. Global control changes preserve SVG nodes and independent replay clocks.

The [project-local motion skill](../.agents/skills/animate-ink-scenes/SKILL.md) records the current process, sources and user preferences. The user asks routine animation fixes to be reviewed/fixed directly instead of awaiting external guidance every time. Historical independent approvals are retained separately from the latest owner-verified motion evidence.

```sh
node scripts/export-automation-motion.mjs --output outputs/new-scenes/automation-motion-v6/source
node scripts/render-ink-review.mjs --input outputs/new-scenes/automation-motion-v6/source --output outputs/new-scenes/automation-motion-v6 --sizes 160,320 --sharp-module /path/to/sharp
node scripts/check-automation-geometry.mjs --sharp-module /path/to/sharp
node scripts/check-automation-motion.mjs --input outputs/new-scenes/automation-motion-v6 --sharp-module /path/to/sharp
node scripts/check-ink-review.mjs --motion --input outputs/new-scenes/automation-motion-v6/source
node --test tests/new-scenes-animated.test.mjs tests/new-scenes.test.mjs tests/app.test.mjs
```

Exports cover the entrance and more than two action/reaction cycles in both themes. Canonical-art comparisons detect additional visible geometry; injected-ink overlap checks include broken-silhouette controls and a second accent. All commit/push requests go exclusively to Repo Pusher session `77290926295025`.
