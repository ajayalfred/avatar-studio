# Pixel Omni Searching and Tinkering v9 — owner verification

User requested simpler Searching, stronger Tinkering silhouettes and CPD
(commit, push, deploy) after the refinements. These are follow-up revisions to
the previously user-reviewed Pixel Omni batch. No independent verdict is claimed.

Searching now has one clear lens and a solid dark handle. The former interior
text marks and handle shading are removed. The complete magnifier scans as one
assembly. Tinkering uses one large amber cog, six short broad teeth, a continuous
dark border and one central axle. Its single generous silhouette replaces the
two small pastel gears, retaining a stepped turning loop without extra props.

## Verification

- Five focused pixel/UI/motion tests pass across the complete cast and seed
  samples at all detail levels, including independent blinking, transitions,
  reduced motion, visibility and cleanup. Original Python references still match.
- 200 additional samples verify that every amber face pixel stays within the
  cog silhouette and that the clear lens has no text, across all 25 Flat avatars
  and all eight poses at default detail.
- Owner inspected native 24px and 96px sheets and all eight paired poses, then
  shared the actual moving preview before delivery. No browser checks were run.
- Vite production build passes, retaining the existing large-chunk warning.
- 60 other action/detail entries (480 sampled frames) match v8 exactly;
  only Searching and Tinkering's 6 variants change.
- Existing 100px-minimum cards, typography, seed mapping and avatar art are intact.
  The 41 ink-scene approval records are unchanged. Dev servers remain stopped.

## Frozen evidence

Manifest: `outputs/pixel-omni/actions-v9/manifest.json`.
SHA256: `318d0d0acf9b8d88a60e0223d34cbdfbc55c5626930342ffffc69bddc2340ef8`.
Native sheets cover 24/32/48/96px. The manifest binds the whole-gallery GIF and
`searching-tinkering.gif`; `searching-tinkering-phases.png` shows all eight
poses beside it. Reproduce with
`node scripts/render-pixel-actions.mjs --focus=searching,tinkering`.

## Source binding

| Source | SHA256 |
| --- | --- |
| `src/pixel-omni/activities.js` | `4d67a8d0eabdd7a70b065e2627ce775ac3946f46ca2ebc86c2a284045bdfb41a` |
| `src/pixel-omni/prompt-scenes.js` | `5c909c9e3b1cbd619a8ed3008af406b6e125c022e0238fd821c700ab0e97d4d3` |
| `src/pixel-omni/poses.js` | `0735feff25b01ba9fcabc3be34d8118b0a3f111c01602d4fbcea01750472806b` |
| `src/pixel-omni/motion.js` | `65d628a1a26e7685760819856235ed9d214d2b79cfeb0013788c5f1d7773de33` |
| `src/pixel-omni/generator.js` | `6fb70f5d4621ff2cbe8513696a8436b24cadd64bca7362b92b8c165b4886c89c` |
| `src/pixel-omni/flat-cast.js` | `85c001aee08f1e47fa02e4247363ea9da932379d29240cf3b0ae00832e67b5d4` |
| `src/pixel-omni/flat-cast.generated.json` | `31f67cd950c797d79de9d7415438ba10789f30a4f1dad2259ddd3ac8c687aa26` |
| `src/pixel-omni/PixelAvatar.jsx` | `313eba48717a2c727d93abeb346fceb199e62aa0e5bfc2587d3403fd783b4863` |
| `src/pixel-omni/PixelOmniStudio.jsx` | `32f34d8e4b468c8178c03efaef4ab95d83c1f4fab3ce0e3b04c1b2c586489f3e` |
| `src/pixel-omni/pixel-omni.css` | `2ab85136646e373251699f2fec8da5c41a092b324dfbfc0d181b0c9330283273` |
| `scripts/render-pixel-actions.mjs` | `68ebdcca8f53d09530472b257605405174d913b5fd9643b4870c745949f8ffdd` |
