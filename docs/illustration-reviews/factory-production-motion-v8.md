# Factory production motion v8 — Idea Factory bulb path

The user clarified that only 07's lightbulb movement was incorrect. It still followed the old upward diagonal toward the former inclined intake after the drawing had changed to side belts. This follow-up seats the bulb on the current belt and moves it parallel to that belt at full size. Box timing, factory mechanics and every other scene keep their previous behavior.

This is owner verification of a motion-only correction. All 41 static SVGs retain their exact independent [v9 approval](factory-production-v9.md). The motion expert reviewed an earlier factory study; this later production correction is not claimed as an expert-approved revision.

## Correction and checks

The bulb's base is seated on the actual side-belt top plane. Forward translation follows the drawn belt's positive 0.22 slope, including the arrival of the next bulb. The old upward travel, drop and shrinking trajectory are removed. The canonical still and reduced-motion drawing remain unchanged. Existing wall masking hides incoming work and the hidden feed-window reset is retained.

- 31 focused gallery/motion tests pass. The new regression derives the belt direction from the canonical SVG contour, checks initial base-to-belt contact, and compares both forward travel intervals against that vector. It also checks full size throughout travel.
- All 238 frames from the other fourteen current/compatible Factory scenes are byte-identical to v7. All 17 Idea Factory frame documents are identical after removing only the moving bulb owner. This verifies that output timing, belts, backdrops, smoke, pistons and every other object are unchanged.
- 30 canonical reduced-motion raster comparisons and 150 moving/rest overlap probes pass in both themes, including a second accent and broken-silhouette controls.
- 60 entrance/cycle boundary checks pass with zero strongly changed pixels. The entrance places the bulb on the belt before continuing travel, without a separate vertical drop at activation.
- The packed 0.4.0 React archive passes 94 canonical comparisons for 47 components, TypeScript/SSR, bundle isolation and all 21 current/legacy animation lifecycles. The public `animated` API is unchanged.

The v7 verification remains the record for the unchanged loops and their earlier exit-plane checks. Current Factory motion source/frame hashes are refreshed in `approved.json`; Automation motion records and historical independent studies remain unchanged.

Evidence: `outputs/new-scenes/factory-production-motion-v8/` contains 255 frozen Factory frames, the bulb-only scope comparison, raster/continuity results and the corrected lightbulb GIF. No new visible geometry, browser checks, account changes or deployment actions are part of this motion verification.
