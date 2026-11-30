# Factory production motion v3 — owner verification

All nine current Agent Factory illustrations now run in New Scenes Animated, replacing the previous eight-cell Factory selection. The tab contains fifteen animated scenes: six Automation and nine Factory; the other 26 cells remain empty. Both illustration tabs default to 240px. The six replaced Factory drawings remain available through their existing React imports with their earlier animation behavior.

This is owner verification of the new motion, not a new independent motion-expert verdict. The [independent static v5 report](factory-production-v5.md) approves the exact nine drawings. Historical expert reports and motion studies remain preserved. No visible geometry is invented for the animation: mechanisms and materials are the canonical static SVG objects; added paths/rectangles exist only inside non-visible clipping/masking definitions.

## Current scenes

| Scene | Repeating action |
| --- | --- |
|07 Idea Factory|A bulb approaches the hopper, drops inside, and the next bulb approaches while checked parcels leave the side doorway. Gear, piston, steam and dots respond.|
|08 Release Crew|Existing payload preparation, ready hold, rigid rocket lift, apex hold and soft landing. Original approved drawing and choreography retained.|
|09 Brief to Feature|A folded brief enters the Build House; its gear/status/piston process the work and a completed application emerges.|
|10 Bugs to Fix|Broken-code issues enter Transformation Works; staggered pistons and gear processing accompany repaired, checked code leaving.|
|11 Data to Report|The table sheets move together into the Build House; a bound chart report emerges with its page block intact.|
|12 Wireframe to Interface|A rough two-pane layout enters Transformation Works and the finished version exits with all panel surfaces intact.|
|13 Code to Tested Build|Code enters the Assembly Hall; its inspection check and mechanisms accompany a checked software parcel leaving.|
|14 Documents to Answer|Reference sheets enter together; an answer and its source tab travel out as one fitted assembly.|
|15 Contributions to Release|Two code contributions enter on separate lanes and one integrated application leaves the common hall.|

## Choreography and mechanisms

Entrances overlap and settle within 2.2 seconds. Belts, buildings and incoming work establish the scene early; gears/pistons and the outgoing work follow on parallel tracks, then content completes. Entrance and cycle-boundary poses match. Existing paper folds, object silhouettes, tab attachment, roof seams and supports persist. Current work resets only while masked at the source or dispatch boundary.

Six broad gear teeth rotate around their own hub. Every factory has two adjacent roof pistons without the raised Works block. The short 10-unit and extended 22-unit rods swap heights in exact opposition; their lower endpoints remain fixed and their tops stay attached to their moving heads. Two existing-art puffs form at each chimney, rise, grow, fade completely and re-form on half-cycle offsets. Their continuous clock begins during entrance, avoiding a handoff pop. Status dots retain exactly horizontal centers while their fills pulse; geometry and center positions never move. Ink/surface machinery stays neutral; accent belongs to materials/results.

## Load size and roof clearance

Incoming paper materials shrink to 55% about their belt contact point as they enter. Finished work emerges at 55%, small enough to fit beneath the 45-unit doorway lintel. It expands only after its foot clears the exit plane, reaching its full canonical size farther along the belt. The answer and its source tab scale as one assembly. This fixes the user-reported top/roof interference while preserving the foreground release that fixed wall clipping.

## Outgoing-object occlusion correction

The user identified reports and boxes being cut by the factory outline even after they had emerged. The former mask used the complete projected building silhouette as a permanent occluder. A tall foreground load can overlap that silhouette in screen space after it has crossed the actual exit plane, so that mask removed valid foreground pixels.

The shared production mask now combines the existing walls and actual doorway with a foreground release beginning at the projected exit plane and ending at the belt boundary. Rear material remains hidden by the wall; emerged material owns the foreground and hides the building outline. This applies to all eight factory buildings. Source and dispatch resets occur fully outside the visible feed window or behind the opaque wall.

## Cross-platform determinism

The delivery owner reproduced all 255 Factory frames on Mac. Two early Works frames initially differed only in clip-height/entry-progress decimal strings (for example, 19.800925925925924 versus 19.80092592592592); their rendered pixels were identical. Motion-owned numeric attributes/transforms now round to six decimal places, eliminating unobservable JavaScript-engine rounding drift while leaving canonical drawing paths untouched. Exact source/frame hash guards remain strict.

## Actual verification

- All 41 current static SVG hashes match the exact independent v4 approval. The previous static v2/v4 reports remain historical.
- 30 canonical still comparisons pass at 720px with 115% Factory framing, covering all fifteen current/compatible Factory components in both themes. Reduced motion restores pixel-identical canonical artwork.
- 150 moving/rest injected-ink overlap checks pass, including a second dark accent and broken-silhouette controls.
- 80 dedicated exit regressions pass: eight factories, two themes, five phases. On the foreground side of the exit plane, masked and unmasked output rasters are identical. Removing the new release reproduces the actual original silhouette-clipping defect.
- 60 entry/cycle boundary checks pass with **zero strongly changed pixels**, across fifteen current/compatible Factory loops in both themes. Main subjects are recognizable by 700ms.
- 29 focused app/gallery/motion tests pass, covering no added visible geometry, two cycles, separate actions/results, exactly opposed piston heads and attached rods, both puffs completely disappearing/re-forming, doorway-sized outputs and growth after exit, canonical reduced stills, unique IDs, idempotent binding, independent clocks, Replay, visibility/collapse suspension and cleanup.
- The installable 0.4.0 React archive passes 94 canonical static comparisons for 47 components, SSR/TypeScript, lazy bundle checks and all 21 animation lifecycles. Current catalog: 41 components with 15 optional animations. Compatible legacy catalog: six components with six retained animations. Other 26 current components use static fallback.
- All 132 Automation frame hashes remain unchanged. Six legacy Factory studies and the rocket retain their previous visible behavior; shared dependency provenance is refreshed in the current records. Historical independent `motion_studies` remain unchanged.

Evidence: `outputs/new-scenes/factory-production-motion-v3/` contains 255 frozen Factory frames, canonical drawings, still/overlap/exit/continuity results and the actual animated GIF preview. Its `automation/` directory contains the 132 carried Automation frames. Source and frame hashes are recorded per scene in `approved.json.motion_verifications`.

## Reproduce

```sh
node scripts/export-ink-scenes.mjs
node scripts/check-ink-review.mjs
node scripts/export-factory-motion.mjs --output outputs/new-scenes/factory-production-motion-v3/source
node scripts/check-factory-motion.mjs --input outputs/new-scenes/factory-production-motion-v3 --sharp-module /path/to/sharp
node scripts/check-production-exits.mjs --output outputs/new-scenes/factory-production-motion-v3 --sharp-module /path/to/sharp
node scripts/check-factory-continuity.mjs --output outputs/new-scenes/factory-production-motion-v3 --sharp-module /path/to/sharp
node scripts/check-ink-review.mjs --motion --input outputs/new-scenes/factory-production-motion-v3/source
npm run pack:illustrations
npm run check:illustrations
```

No browser checks were run. Implementation owners do not stage, commit or push; delivery is routed exclusively to Repo Pusher 77290926295025 through normal hooks.
