# Factory production motion v7 — owner verification

All nine current Agent Factory scenes replace the earlier Factory selection on New Scenes Animated. The current catalog contains 41 drawings and fifteen animations: six Automation and nine Factory. Six earlier Factory concepts remain compatible imports with their existing motion; the installable archive exposes 47 components and 21 optional animations. Both illustration tabs default to 240px.

This report records implementation-owner motion verification. Independent artwork approval is recorded separately in `factory-production-v9.md`. Historical motion-expert reports and `motion_studies` remain unchanged; their verdicts do not claim a fresh review of this motion.

## Current production loop

Eight factory buildings use `production-motion.js`. All roofs are flat; the seven related production forms have 104-unit walls and 76-unit dispatch doorways. Idea Factory has a taller version of its established building and arch. It now uses the same shared side-belt construction as the other production scenes, with its existing parcel fitted to the outgoing top plane.

Incoming documents and every completed output retain their full canonical size throughout travel. Taller doorways provide clearance without shrinking or expanding documents. The original idea bulb alone contracts as it drops through its small hopper. An answer and its source tab travel as one fitted assembly.

The foreground-release mask preserves an emerged load wherever it overlaps the building in screen space. Walls still hide rear material, and resets occur beyond the belt boundary or behind the building. The projected exit plane releases the complete object rather than cutting a strip through its face. The output belt, box faces and folded-paper details remain opaque.

Each building has a rotating six-tooth gear, three status dots aligned with the projected wall bottom edge, two direct-roof pistons alternating in exact opposition, and two chimney puffs. Piston rods keep their lower anchors and remain attached to their heads. Simple round bubbles are clearly separated in the parked drawing. They form, rise, grow from 0.6 to 1.5 scale, disappear completely and re-form on independent half-cycle offsets. Their absolute-time clock begins during the overlapping 2.2-second entrance, preserving continuity into the repeating action. The backdrop has an additional 8% margin relative to Automation while foreground artwork stays at 115%. Animated wrappers now center the enlarged SVG, fixing the left alignment that caused right-side cropping despite centered exports passing.

## Release Crew: assemble, launch, repeat

`release-motion.js` animates the actual four canonical rocket parts: body, left fin, right fin and accent nose. Two ink/surface robot arms are mounted on a low circular launch pad. The old table and its legs are removed. Their fixed-length links solve wrist positions with two-joint inverse kinematics; elbows, wrists and grippers stay connected.

The entrance establishes the pad and body, then the arms, fins, nose and software payload on overlapping tracks. The repeating eleven-second action releases the completed rocket, retracts the arms and launches the entire rocket above the canvas. A small canonical accent flame appears only during takeoff and travels with the rocket. No rocket returns from above. The next body rises from the launch bay, two fins arrive from opposite sides, and a separate nose descends into place. The arms fit the parts, the code payload completes, and the assembled rocket holds ready for the next departure.

The parked and reduced-motion drawings have no visible engine flame. Motion adds no visible drawing geometry: rocket parts, arms, flame, materials and mechanisms come from the canonical illustrations; runtime additions are non-visible wrappers and clip/mask definitions only.

## Actual checks

- 30 focused gallery/motion tests pass, including full-size document travel, doorway headroom, opposed pistons and attached rods, two disappearing/re-forming puffs, rocket departure and separate next-part arrival, connected robot elbow/wrist positions, takeoff-only flame, deterministic reduced motion, unique references, idempotent binding, Replay, suspension and cleanup.
- 30 reduced-motion raster comparisons are byte-identical to canonical stills at 720px with 115% Factory framing, covering fifteen current/compatible Factory components in both themes.
- 150 moving/rest injected-ink overlap probes pass with broken-silhouette controls and a second dark accent. The rocket's hull is sampled while visible; its deliberate offscreen departure is tested separately.
- 80 exit-plane regressions pass across eight factory buildings, two themes and five phases. Removing foreground release reproduces the original clipping defect.
- 60 entrance/cycle boundary comparisons pass with zero strongly changed pixels, and subjects are recognizable by 700ms.
- 134 static overlap checks pass across the complete 41-scene catalog. The nine Factory sources pass 18 foreground and 18 backdrop edge checks at 720px/115%. All 41 strict SVG validators pass.
- The installable 0.4.0 archive passes 94 canonical comparisons, SSR/TypeScript, bundle isolation and all 21 current/legacy animation lifecycles. The Studio production build passes.
- All 132 Automation frames retain their prior exact hashes. Six legacy Factory motion studies retain their prior visible behavior. Historical independent review records remain preserved.

Motion-owned numeric attributes use six decimal places for deterministic cross-runtime serialization, without changing canonical drawing-path precision. Exact source and frame guards remain strict.

Evidence is frozen under `outputs/new-scenes/factory-production-motion-v7/`: 255 Factory frames, canonical drawings, 132 Automation frames, overlap/still/exit/continuity results and the actual sixteen-second GIF preview. Current source/frame hashes are recorded in `approved.json.motion_verifications`.

No browser checks were run. Delivery is routed exclusively to Repo Pusher session `77290926295025` through the required hooks; implementation owners do not stage or commit.
