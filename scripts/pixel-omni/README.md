# Imported Pixel Omni source

`omniicons.py` is the final generator reconstructed from the user-supplied
session export dated 2026-12-02, session
`01a23559-108f-727a-a5b9-886f46a4103a`. The export itself remains private session
material and is not included in the app.

The final design has 68 species, 12 named colors, SHA-256 seed mapping, pastel
tiles, and a full-pixel outline at every detail level. The rejected dark tiles,
hairline contours and white halos were not carried over. The 16-detail sprite
grid is 16×16; 12 and 8 detail levels include an extra outline ring and therefore
produce 14×14 and 10×10 grids. `agent-87` is the original pink cat.

The recovered source is unchanged. Its SHA-256 is
`df55ee1faa5242db89099646309eb0c5a3e693899f6c3625fbd49668fc8d417a`.
The session-export SHA-256 is
`3baf023565d33c6cff7414ae16ba1e1458bde9979de0bf7f2ea7886793e53308`.

Recovery verification:

- The 3,000-seed, 16-detail SVG digest matches the original session:
  `39742023a5ee761114a82c880374aac07ea41d250c189dea3ee9f0c88c532ecd`.
- Reconstructed 96-icon sheets at details 12 and 8 are byte-identical to the
  final PNGs embedded in the session export.
- Browser runtime pixels and palettes match Python reference cases covering all
  68 species and all three detail levels, plus empty, Unicode and long seeds.

Run `python3 scripts/generate-pixel-atlas.py` with Python 3.9+ to regenerate the
browser atlas. This checkout has Python 3.12 at `python3.12`. Do not edit
`src/pixel-omni/atlas.generated.json` by hand. The atlas contains every drawing
variant, rather than a fixed gallery of seeds; arbitrary seeds still work
entirely in the browser using Web Crypto. Python's color rounding and ellipse
geometry are preserved by exporting their exact pixels and palettes.

Keep the species order and seed algorithm frozen. Any future change to that
mapping needs a new version so existing agent identities remain stable.

`src/pixel-omni/PixelAvatar.jsx` renders the drawings as React SVGs;
`generator.js` supplies seeded identities, SVG export and PNG export. Pixel
Omni is lazy-loaded only when its page opens. It adds no dependencies, server,
embedded session HTML, animation clock or external image requests.
