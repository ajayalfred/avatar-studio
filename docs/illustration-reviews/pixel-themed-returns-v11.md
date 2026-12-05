# Pixel Omni themed objects and lighter returns v11 — owner verification

The user requested lighter object-to-avatar transitions and specified that
Searching and Tinkering must use the owning avatar's dominant colors.
This is a follow-up to the ongoing Pixel Omni delivery. No independent artwork
verdict is claimed.

## Result

Both objects now use the avatar's primary fill and dark outline. Fixed steel,
blue-glass and gold substitutes are absent from these two objects. Small-detail
cogs retain primary-colored face pixels rather than becoming entirely outline.
The gear profile, open center and turning cadence remain intact.

Return paths preserve the exact displayed start. Dark source contours retire
in short staggered groups into the avatar's light tone while pixels travel.
The original dark outline and facial ink settle after reaching their target
positions. Final avatar pixels and independent blinking are unchanged. Incoming
transitions and scene loops retain their timing and movement. The sampler keeps
source and destination palettes available throughout a handoff.

## Checks

- Six focused pixel/UI/motion tests pass, including themed object colors at
  all details, primary-color retention on small cogs, exact transition endpoints,
  light travel pixels, live-controller returns, 125ms cog playback, visibility,
  reduced motion, teardown and all original generator reference cases.
- 480 unaffected scene/detail/phase renders match the
  prior commit exactly. All 528 scene frames retain
  their occupied coordinates; only the two requested object palettes change.
- 171 incoming transition samples for other scenes
  retain exact pixels and colors.
- 675 return samples retain the exact prior pixel positions.
  Across progress .25/.5/.65 for all 25 cast members, all three details and
  Reading/Searching/Tinkering, dark travel pixels decrease from
  28694 to 0 (weighted RGB brightness <.45).
- Owner inspected actual 24/96px sheets and eight paired object-to-avatar frames;
  the moving preview shows both objects using Otto's palette. No browser or
  dev-server checks were used.
- Production Vite build passes with the existing large-chunk warning.
- Original avatar geometry, 100px cards and ink-scene approvals are unchanged.

## Frozen evidence

Manifest: `outputs/pixel-omni/actions-v11/manifest.json`.
SHA256: `4caaabc53cc3cfecda4a892f142b2b45255f836b80be5199f593ef2bc3a62000`.
Evidence beside it includes 24/32/48/96px sheets, `searching-tinkering.gif`,
`returns-phases.png` and `return-probes.json`.
Reproduce moving previews with
`node scripts/render-pixel-actions.mjs --focus=searching,tinkering`.

## Source binding

| Source | SHA256 |
| --- | --- |
| `src/pixel-omni/activities.js` | `c68b114a9f0fc8f1b5c9d03bda779fc890566dfba8c7cdbaacabf1231afa7751` |
| `src/pixel-omni/prompt-scenes.js` | `ffd66452e745b7cce308e975a822598bc1d32672baf5cc9db52629ffd8e778ef` |
| `src/pixel-omni/poses.js` | `560080c6740c4266f518f6dd52669b51445b1bc88a9fa0ef37b10e9e99cc2428` |
| `src/pixel-omni/motion.js` | `b0b623f029aec52f8036082f27fcd7ba70ae9085c87eb66f69b3711792d0f9d2` |
| `src/pixel-omni/generator.js` | `6fb70f5d4621ff2cbe8513696a8436b24cadd64bca7362b92b8c165b4886c89c` |
| `src/pixel-omni/flat-cast.js` | `85c001aee08f1e47fa02e4247363ea9da932379d29240cf3b0ae00832e67b5d4` |
| `src/pixel-omni/flat-cast.generated.json` | `31f67cd950c797d79de9d7415438ba10789f30a4f1dad2259ddd3ac8c687aa26` |
| `src/pixel-omni/PixelAvatar.jsx` | `313eba48717a2c727d93abeb346fceb199e62aa0e5bfc2587d3403fd783b4863` |
| `src/pixel-omni/PixelOmniStudio.jsx` | `32f34d8e4b468c8178c03efaef4ab95d83c1f4fab3ce0e3b04c1b2c586489f3e` |
| `src/pixel-omni/pixel-omni.css` | `2ab85136646e373251699f2fec8da5c41a092b324dfbfc0d181b0c9330283273` |
| `scripts/render-pixel-actions.mjs` | `2817603e1cc8c760fbfe99d81f2e09cad7b95ab024c18fc1ee04288bda0e47ec` |
