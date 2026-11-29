# Automation motion memory

The user approved the first Daily Briefing study, then authorized all six Automation scenes. The user has also authorized all eight Agent Factory scenes 07–14. Other groups remain empty. The current rule is **existing illustration geometry only**, with repeating action/reaction sequences. Earlier proposals for orbiting dots and animation-only transfer guides were rejected and removed.

| Scene | Action → reaction |
| --- | --- |
| Daily Briefing | Existing laptop strokes prepare content → paper lines write → three checks complete → next briefing. Preserve coffee steam and paper curl. |
| Message Trigger | Existing message text writes → the original curved cord carries moving dashes → bell presses/rings → original connector and checklist react. |
| Ticket to Task | Existing issue content prepares → plane carries the task and its original wake moves → session check completes. |
| Scheduled Dispatch | Clock ticks → the three original curved routes carry timed dashes → workers process → result check completes. |
| Overnight Run | Existing moon/stars suggest the night trigger → existing laptop strokes process → run check completes while the person breathes. |
| Run History | Clock ticks → existing header/rows record → three checks complete → next record. |

## User taste and required process

- No animation-only lines, connectors, transfer dots/glyphs or added cursors. If an addition is required, request Main Illustrator `276059084576399`, wait for its completed underlying illustration, then reanimate that whole source.
- If approved source art ever uses a transfer dot, use it only for one-way communication or a short acknowledgment, behind foreground surfaces and on an existing sensible dotted curve contained by the blob. Never use a particle to trace the full processing cycle.
- Every accent foreground object gently bounces like the paper plane. Move complete geometry/details together; preserve physical connections and clipping. The backdrop retains its quieter breathing/entrance.
- Both clock minute hands tick slowly at one shared cadence: 6° per 1.2 seconds, with holds. Reduced motion is a completed static pose.
- Replay only; no Pause/Play buttons or scene notes. Default 320px. Keep independent playback, SVG nodes and global settings stable.
- Main Illustrator's final static Automation art removes decorative ground paths in 01–04. Meaningful props, legs and action trails stay. All 40 static scenes are separate from these six motion studies.
- The original 5.6-second serial entrance was too slow; parallel 2.6/2.2-second entrances fixed it. Do not slow or replay the entrance each loop.

## Sources

`src/new-scenes/animated/` owns the studies. Daily Briefing has its own artwork/sampler; the other five share semantic reveal/draw primitives and an action sampler. `data-flow.js` modifies **existing** paths using metadata, with no additional drawing layer. `accent-motion.js` shares the bounce; `clock-motion.js` shares discrete clock pacing. React UI owns Replay state and the controller owns SVG attributes and lifecycle.

Canonical drawing sources remain in `src/new-scenes/illustrations/AutomationIllustrations.jsx`. Preserve palette roles, whole opaque foreground silhouettes and owner clips. Accent is fill-only. Backdrops are deterministic scene-seeded blobs at 118.8%, with the 1%/3%/8% radial accent gradient.

## Verify locally

```sh
node scripts/export-automation-motion.mjs --output outputs/new-scenes/automation-motion-v6/source
node scripts/render-ink-review.mjs --input outputs/new-scenes/automation-motion-v6/source --output outputs/new-scenes/automation-motion-v6 --sizes 160,320 --sharp-module /path/to/sharp
node scripts/check-automation-geometry.mjs --sharp-module /path/to/sharp
node scripts/check-automation-motion.mjs --input outputs/new-scenes/automation-motion-v6 --sharp-module /path/to/sharp
node scripts/check-ink-review.mjs --motion --input outputs/new-scenes/automation-motion-v6/source
node --test tests/new-scenes-animated.test.mjs tests/new-scenes.test.mjs tests/app.test.mjs
```

Keep immutable versioned source/frame hashes, actual raster sheets, geometry comparisons and injected-ink overlap checks with broken controls. Review at least two full cycles. The user does not require external reviewer guidance on each routine animation fix: record owner verification honestly and retain earlier independent reports as history.

## Delivery

Commit/push requests go only to Repo Pusher `77290926295025`; no local owner commits. Main Illustrator handles underlying drawing changes, and Illustration Review Agent `77290926293501` is available for requested or specifically needed visual review. The context rule now checkpoints and invokes supported compaction at reported 50% usage; unavailable telemetry/compaction controls must be reported accurately.

## Factory motion

`FactoryAnimated.jsx` renders approved canonical components directly; `factory-motion.js` groups their existing SVG nodes in place. No duplicate drawing source or added visible transfer geometry is needed. Build entries preserve paper edges, terminal shells/bases, filecase walls, the result tag attachment and rocket fins as complete owners. A moving parcel depth mask reuses the existing wall and actual doorway; disable it in the canonical reduced still. Export with `scripts/export-factory-motion.mjs`, verify pixels/masks with `scripts/check-factory-motion.mjs`. Preserve the 40 static approvals and the six prior Automation frame hashes when recording the new eight motion verifications.
