# Pixel Omni standard returns v12 — owner verification

Object-to-avatar returns now use the same 900ms whole-pixel morph as all other
scene changes. Removed the return-only light recoloring and delayed dark-ink
handoff. The shared sampler retains source and destination palettes and exact
endpoints. Avatar-colored Searching/Tinkering artwork is unchanged.

All 11 focused tests pass (`pixel-motion`, `pixel-omni`, `app`), including every
activity's return endpoints and palette roles across all three details for the
25 named avatars and a seeded critter. Live controller paths match the standard
morph; interruption, independent blinking, visibility, reduced motion and
cleanup checks pass. The Vite build passes with the existing chunk-size warning.

The actual sampler was rendered locally without a browser into
`outputs/pixel-omni/actions-v12/`: 24/32/48/96px sheets, full action GIF and a
Searching/Tinkering GIF. Owner inspected the rendered mid-return sheet. This is
a shared-motion correction; no new illustration or independent art verdict is
claimed.

Manifest SHA256: `07836bcae6d21f5ee9ec8ac64fd63dcee9c3e89eaa03571e3b9c89589ae3622d`.

Source bindings:

- `src/pixel-omni/poses.js`: `d4755613807c07eed0a9600232d3ccd304df1da49aa0860e8553571f3a830b87`
- `src/pixel-omni/motion.js`: `2d445a056df47f6c9fd730a8d1689e18037a6212967724eda7a88aed023fe45a`
