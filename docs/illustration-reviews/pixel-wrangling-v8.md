# Pixel Omni Wrangling v8 — owner verification

User-requested revision to the pixel scene batch delivered in commit
`50953cbb7f0e84f20cc1886c20bc474fc89ace6a`.

Wrangling now uses oversized brackets to corral four scattered tiles into a
centered two-by-two grid. The arranged pose holds before the tiles drift loose
and are gathered again. The previous tray is removed. All eight poses use one
stable fit, whole pixels and the existing palette. Non-default scenes retain
no avatar.

## Authorization and review scope

On 2026-12-05 the user requested: “i dont like Wrangling.. keep refinign it and
then commit , push, send new vercel depployment”. This directly authorizes the
follow-up refinement and delivery after the preceding user-review handoff.
The owner inspected actual 24px and 96px sheets and all eight loop phases, and
shared the new moving preview before delivery. No independent reviewer verdict
is claimed. The original pixel batch's user-authorized delivery is recorded in
[pixel-scenes-v7.md](pixel-scenes-v7.md); the 41-scene ink approvals are unchanged.

## Evidence and checks

- Manifest: `outputs/pixel-omni/actions-v8/manifest.json`.
- Manifest SHA256: `6dcaca59f0d2ae640900dd817ab2ce76f4aad12649a4ff1a0cafb8f41252a512`.
- 63 unchanged action/detail entries (504 sampled frames) match v7 exactly.
- Only Wrangling's 3 detail variants differ among the 66 entries.
- Two motion tests pass across every scene/detail and the complete cast/seed
  sets, including pixel bounds, palettes, interruption, independent blinks,
  reduced motion, hidden/offscreen suspension and teardown.
- Vite production build passes, retaining the existing large-chunk warning.
- Native sheets at 24/32/48/96px, all-action GIF and focused `wrangling.gif`
  are bound by the manifest. All eight phases were inspected together in
  `outputs/pixel-omni/actions-v8/wrangling-phases.png`.
- No browser checks, new dependencies or unrelated artwork changes.

## Source binding

| Source | SHA256 |
| --- | --- |
| `src/pixel-omni/activities.js` | `41567525a5276b09ca0a25389e88eb7e425ed154da3c2e7e237d2d34acbd394b` |
| `src/pixel-omni/prompt-scenes.js` | `fec45e6854a7b0417f4922e3f06c0a9faddea80e7b7c10defcd4bdd2eb69b231` |
| `src/pixel-omni/poses.js` | `0735feff25b01ba9fcabc3be34d8118b0a3f111c01602d4fbcea01750472806b` |
| `src/pixel-omni/motion.js` | `65d628a1a26e7685760819856235ed9d214d2b79cfeb0013788c5f1d7773de33` |
| `src/pixel-omni/generator.js` | `6fb70f5d4621ff2cbe8513696a8436b24cadd64bca7362b92b8c165b4886c89c` |
| `src/pixel-omni/flat-cast.js` | `85c001aee08f1e47fa02e4247363ea9da932379d29240cf3b0ae00832e67b5d4` |
| `src/pixel-omni/flat-cast.generated.json` | `31f67cd950c797d79de9d7415438ba10789f30a4f1dad2259ddd3ac8c687aa26` |
| `src/pixel-omni/PixelAvatar.jsx` | `313eba48717a2c727d93abeb346fceb199e62aa0e5bfc2587d3403fd783b4863` |
| `src/pixel-omni/PixelOmniStudio.jsx` | `6e3a707a85b03e8fc213625587fb09265b2c4799b511f197846b9e68ad98df14` |
| `src/pixel-omni/pixel-omni.css` | `6ad121e2162f2c018603b258ed2ec47dd12f6b11134346cc37010c119f9cb3fc` |
| `scripts/render-pixel-actions.mjs` | `214308bc4bb45e8ab63a8b65c57f769922a9261572b38639fb4ab4dca9bb8a85` |
