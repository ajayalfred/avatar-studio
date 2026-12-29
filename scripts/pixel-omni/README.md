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

Sundae (`agent-2`) has one user-requested portrait refinement in
`src/pixel-omni/seeded-refinements.js`: a plain, symmetrically tapered golden
cone replaces its busy lower drips and waffle speckles at 16/12 detail. Its
scoop, face, colors and already-simple 8-detail drawing stay unchanged.
The decoder caches this seed separately so shared atlas variants used by
other seeds retain their original pixels. Studio, named package imports,
seed generation, blinking and exports all consume the same refined portrait.
The imported Python source, atlas and seed-to-trait mapping remain frozen.

`src/pixel-omni/PixelAvatar.jsx` renders the drawings as React SVGs;
`generator.js` supplies seeded identities, SVG export and PNG export. Pixel
Omni is lazy-loaded only when its page opens. It adds no dependencies, server,
embedded session HTML or external image requests. The shared animation clock is
implemented locally in `motion.js`.

## Flat 2D pixel cast

The Flat 2D group in “All 68 critters” has51 cards: the25 named Omnitars
and26 user-selected seeded critters from `src/pixel-omni/collections.js`, with
the original cast first. Astra was removed after helping refine Otto. A divider
separates this group from50 other critters, without duplicate seeds. Both yellow
and pink hedgehogs belong below the divider. All26 additions use single-word
character names, with original color/species names retained as search aliases.
The120-sample collection and generator seed mapping remain intact.
The page opens with Otto at 16-pixel detail and 48px display size. Detail controls
offer 16, 12 and 8. The current design was informed by inspecting every one of
the 68 representative critters at actual 48px and enlarged 160px. At default
detail, both collections use a16×16 sprite. Flat 2D tiles add one native pixel
of padding on every side (22×22,16×16,12×12 tiles at16/12/8 detail); seeded
critters retain their original20×20,14×14,10×10 tiles. The latest refinement also studied all120
actual seed samples at48px and enlarged144px. It favors a clear expression over
decoration: tall curious eyes, happy arches, calm closed eyes, attentive glints
or bright eyes, with a small expressive mouth. Each avatar has at most one quiet
body accent; large face panels and most blush have been removed. Otto uses
Sky Cow's mirrored2×2 highlighted eye glyphs at16/12, dot eyes at8, and
Nimbus's upward-curving smile at all three details. Its blue background
is pink cat agent-87's exact #C0E7E4.
Following the latest starfish and OG Omnigent logo references, Otto has fuller
symmetric arms, and
its eyes/mouth sit one native pixel higher, clear of the lower-leg gap. The
latest Otto-only pass uses Dewey’s stepped taper for the top point, flat
upper edges on the side arms and tapered lower-leg tips. It removes the paired
pale forehead marks; eyes and smile keep their raised positions. The accepted side arms move up one native row and outward one column, with
a gradual head-to-body taper. Two outline pixels occupy the existing tile
padding; the authored grids stay unchanged inside the larger tiles. Blinking,
transitions and PNG/SVG exports all retain the complete outline. The v5
body refinement uses stronger shape-specific
contours for sixteen avatars, informed by all68 animal/object silhouettes and
120 seed samples. Broad turns, deliberate notches and clear proportions help
each original shape read at32–64px. The other 24 avatars retain their exact
facial layers; all 25 palettes remain unchanged. Mochi, Bean, Nimbus, Brio, Penny, Sol, Echo, Faye and Puff are fully
unchanged at all three details.
An external one-pixel outline preserves room for the face. Orbit's aperture
remains transparent. All faces are centered and mirrored; Bean and Ziggy retain
their identifying asymmetric silhouettes. Pastel backgrounds contrast with the
original body colors. The 8-pixel option removes ornamental highlights.
Backgrounds, sizes, search, selection and downloads work across the cast and
the unchanged seeded collections.

Run `python3.12 scripts/generate-flat-pixels.py` to generate
`src/pixel-omni/flat-cast.generated.json`. It imports the canonical contours from
`work/flat-avatar/build_markup.py`, uses authored 16-unit row spans for the 16
refined silhouettes and canonical sampling for the nine protected keepers,
paints the existing portraits on the pixel grid and records each original SVG's SHA-256. It imports shape definitions without
regenerating or editing the Flat 2D artwork. Do not hand-edit the generated file.
The cast has its own version (`flat-pixels-v5`); the imported critter atlas,
species ordering and seed mapping remain unchanged.

`node scripts/render-flat-pixel-review.mjs` creates versioned light/dark PNG
sheets at 32, 48, 64, 128 and 240px for every detail level, 75 frozen SVGs, a canonical
shape comparison and a source-hash manifest. Add `--before=PATH` for before/after
sheets, exact keeper and facial-layer checks; use
`--allow-face-change=starfish` for the explicitly requested raised Otto face
(recorded with per-part hashes in the manifest); add `--blink` for an actual64px
independent-blink GIF. It uses the installed FFmpeg
librsvg renderer without a browser or extra packages. The current output is
`outputs/pixel-omni/flat-cast-v5/`.

Body, cheeks, left eye, right eye and mouth are separate stable SVG groups in
React and standalone exports, with per-detail facial anchors. Hiding a facial
group reveals a clean body underneath. The PNG export composites the same
layers to identical pixels. The runtime retains the default avatar behind every
scene, blinking independently. Foreground objects use up to60% of each tile
dimension at the padded bottom-right corner, with one fit for the whole loop.
Thinking’s larger cloud-shaped bubble uses up to85% of the tile width and
anchors to the padded top-right corner.
Every transition from Default, back to Default and between activities uses
a650ms transport with fully opaque pixels: scattered Dissolve (default) or
vertical Beam. The complete scene disappears before the next forms. Avatar
layers remain mounted but briefly hide behind the transported composition. PNG and SVG downloads are still images of the selected scene.

Run `node scripts/render-pixel-study.mjs samples` to reproduce all120 actual
seed samples at48/144px; use `species` for the68-critter collection.


## Scenes and motion

The Scene row sits under Detail. Default keeps the original avatar still apart
from paired-eye blinks every four seconds, independently phased per instance.
All12 activity scenes keep the default avatar present behind the animated object.
Both collections use the same critter scene drawing grids (16/14/10 at the three
detail settings), object geometry and motion phases. Portrait padding only
translates finished objects; it never resamples their shape. Avatar colors remain
individual.
`activities.js` lists the controls and common scenes; `prompt-scenes.js` draws
additional activities. Thinking is a rounded thought bubble with small trailing
bubbles and animated dots. Working uses a smaller circular spinner inside an opaque
warm-white circle. Searching has an opaque white lens, avatar-colored rim and a
two-pixel diagonal lower-right handle. Whirring, Generating, Tinkering, Pondering,
Wrangling, Conjuring, Assembling, Untangling, Finagling, Analyzing, Writing, Using
tools and Done are removed.

`poses.js` samples650ms whole-pixel dissolves and vertical beam transports.
Outgoing and incoming pixels animate independently, separated by a brief clear
beat; no avatar-to-object pixel matching occurs.
`motion.js` owns one RAF per document, resumes from the current frame during
interruptions, pauses offscreen and while hidden, and releases listeners and
RAF on teardown. Reduced motion shows a representative still. Each scene uses
the union of its eight animation phases to fit the sprite area, keeping framing
stable while parts move. Display sizes are 24/32/40/48/64/96/128px.

Run `node scripts/render-pixel-actions.mjs` for versioned 24/32/48/96px sheets,
a moving GIF, focused GIF and a source/frame-hash manifest
under `outputs/pixel-omni/actions-v13/`. Use `--transition=beam` to render that alternative. It renders the actual sampler locally
using FFmpeg/librsvg without a browser. Add `--stills` to omit GIF rendering, or `--focus=puzzling` for a
Puzzling-only moving preview. Use `--focus=searching,working` to compare
multiple actions side by side.
Run `node --test tests/pixel-motion.test.mjs tests/pixel-omni.test.mjs tests/app.test.mjs`
for lifecycle, blink, interrupted-transition, geometry, palette and UI checks.


Returns to Default use the same650ms dissolve or beam transport as every other
scene transition. Departing pixels vanish before incoming pixels assemble,
retaining their own colors without point correspondence or opacity fades. Exact
starting/ending artwork, interruption continuity and independent blinking are
preserved. Both palettes remain available throughout the handoff.

Working uses a smaller circular spinner with a rotating gap inside a warm-white circle. Puzzling uses the animated three-slider panel; Finagling is removed from the scene list. Reading uses a wider, slightly shorter rectangular page without folded corners in the same bottom-right region.
