# Pixel Omni emoji-based cog and magnifier v10 — owner verification

User-directed follow-up to the Searching/Tinkering CPD batch: make the gear a
reliable turning object based on ⚙️, then use 🔎 as the search-object reference.
No independent artwork verdict is claimed.

Tinkering now samples one fixed eight-tooth gear profile on each native pixel
grid. It has a round steel-gray body, even trapezoidal teeth, a dark outer/inner
rim and a real transparent center hole. Sampling each native grid preserves
the hole at low detail instead of closing it while reducing a 16px mask.
Eight 125ms poses cover one 45-degree tooth interval, making a continuous stepped
turn; every other scene retains its 500ms step. The runtime and preview renderer
share the timing function.

Searching now has a round pale-blue lens, dark rim and solid lower-right handle,
following 🔎. It remains free of interior text or extra decorative marks.
Both changes keep the established whole-pixel rendering and existing controller.

## Checks and evidence

- Five focused pixel, UI and motion tests pass, including the observed 125ms
  turning boundary, interrupted transitions, independent blinks, visibility,
  reduced motion and teardown. All imported Python generator references match.
- 600 center-hole probes pass: 25 Flat avatars, three detail
  grids and all eight poses. The central opening remains unpainted.
- 480 rendered frames for all other scene/detail
  combinations match the prior commit exactly. Comparison uses occupied pixels
  and their actual colors, ignoring newly registered unused metal/glass roles.
- Owner inspected actual 24/96px sheets and all eight cog poses; the moving GIF
  was shared before delivery. No browser checks or dev servers were used.
- Production Vite build passes with the existing large-chunk warning.
- Original avatar pixels, 100px card layout and ink-scene approvals are unchanged.

Manifest: `outputs/pixel-omni/actions-v10/manifest.json`.
SHA256: `15e251ed36f38000b519935e334401125d31ccaf9f6562d3f10d3244411f1d10`.
Evidence beside it: 24/32/48/96px sheets, `searching-tinkering.gif`,
`tinkering-phases.png` and `geometry-probes.json`.
Reproduce previews with
`node scripts/render-pixel-actions.mjs --focus=searching,tinkering`.

## Source binding

| Source | SHA256 |
| --- | --- |
| `src/pixel-omni/activities.js` | `5577f51e838ee09d9d653d5f11b2e903bb645128996c188aa8e3c056e625818d` |
| `src/pixel-omni/prompt-scenes.js` | `b201838093ee14336a4fccc78858605594b72ea03afcc79098e051be367aa2ea` |
| `src/pixel-omni/poses.js` | `0735feff25b01ba9fcabc3be34d8118b0a3f111c01602d4fbcea01750472806b` |
| `src/pixel-omni/motion.js` | `2d445a056df47f6c9fd730a8d1689e18037a6212967724eda7a88aed023fe45a` |
| `src/pixel-omni/generator.js` | `6fb70f5d4621ff2cbe8513696a8436b24cadd64bca7362b92b8c165b4886c89c` |
| `src/pixel-omni/flat-cast.js` | `85c001aee08f1e47fa02e4247363ea9da932379d29240cf3b0ae00832e67b5d4` |
| `src/pixel-omni/flat-cast.generated.json` | `31f67cd950c797d79de9d7415438ba10789f30a4f1dad2259ddd3ac8c687aa26` |
| `src/pixel-omni/PixelAvatar.jsx` | `313eba48717a2c727d93abeb346fceb199e62aa0e5bfc2587d3403fd783b4863` |
| `src/pixel-omni/PixelOmniStudio.jsx` | `32f34d8e4b468c8178c03efaef4ab95d83c1f4fab3ce0e3b04c1b2c586489f3e` |
| `src/pixel-omni/pixel-omni.css` | `2ab85136646e373251699f2fec8da5c41a092b324dfbfc0d181b0c9330283273` |
| `scripts/render-pixel-actions.mjs` | `c88927f908da53735a3429adbab4ac62760ebcc9eb618ed4470c526028f8b0e4` |
