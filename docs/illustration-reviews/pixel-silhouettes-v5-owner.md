# Pixel Omni silhouette v5 — implementation and owner checks

Pixel Omni now opens with 64px gallery avatars. Sixteen pixel bodies have
more deliberate contours; the nine user-selected keepers remain exactly as
before. The original Flat 2D SVG artwork and seeded critter generator are
unchanged. Independent visual findings are recorded separately by reviewer
session `77290926293501`.

## Reference study

Inspected all 68 representative critters and all 120 seed samples at their
actual 48px display size. The clearest faces combine one readable outline,
broad colored regions and a few shape-defining turns. Cat/fox ears, the bear's
rounded cheeks and the butterfly's wing waist distinguish their subjects
without relying on fine interior decoration. The retained Mochi/Bean/Nimbus
and other keepers demonstrate the same principle within the existing cast.

The refinement applies those contour principles to the sixteen original shape
ideas rather than adding more facial detail. Pixel pitch, primary colors and
the 16/12/8 detail choices remain intact.
A subsequent explicit Otto request uses the supplied pink starfish as the
body reference: fuller symmetric arms with gently upturned tips inspired by the original
Omnigent logo, and the same eye/smile glyphs raised
one native pixel at all three details.

| Avatar | Body refinement |
| --- | --- |
| Otto | Symmetric rounded five-arm starfish with upturned tips, with the eyes and smile raised above the lower-leg gap |
| Pip | Round crown and cheeks replace the diamond-like outline |
| Blob | Broad jelly body with shallow scalloped edges |
| Squircle | More legible straight sides and rounded square corners |
| Gemma | Clear diagonal diamond shoulders and tips |
| Dewey | Narrow droplet crown over a wider rounded base |
| Clover | Broader capped cardinal petals distinguish the four lobes |
| Hugo | Wide hexagonal body with a flat crown and sloped shoulders |
| Orbit | Broader ring silhouette with its transparent upper aperture |
| Tilda | Broader triangular base with a deliberate taper |
| Felix | Tall hexagon with pointed ends and straight sides |
| Koda | Broad pebble silhouette with longer faceted turns |
| Milo | Narrow capsule with rounded end caps |
| Margo | Deeper, cleaner ticket waist |
| Ziggy | Clear asymmetric triangular diagonal and stable base |
| Bibi | Four distinguishable wings with a narrower waist |

Mochi, Bean, Nimbus, Brio, Penny, Sol, Echo, Faye and Puff retain their complete
avatar records, including all three body grids, palettes, facial layers,
backgrounds and anchors.

## Verification

- All 12 focused app/pixel/motion checks pass, including the 64px initial
  gallery size and existing radio control behavior.
- The preservation fixture checks nine complete avatar hashes and all 25
  avatars' intended facial-layer hashes at every detail. The other 24 faces
  retain all 288 facial layers and anchors exactly. Otto's nine eye/mouth
  layers move upward by exactly one native pixel; its three cheek layers stay
  unchanged. All 25 palettes and canonical source bindings remain exact.
- All 12,600 sampled non-default activity frames match the previous artwork;
  scene drawing, animation timing, return transitions and blink timing are unchanged.
- The original critter atlas, frozen Python generator and canonical Flat 2D
  catalog retain their Git blob hashes. Python-reference tests still pass.
- Production Vite build passes with the existing large-chunk warning. No
  browser checks were run. The existing local development server remains active.

## Reviewer correction

The initial v5 review identified R1: thirteen 8-detail masks touched the design
grid edge and lost portions of their external rim. Revision r2 reserves the
outer mask row/column for that rim. Gemma and Clover also receive distinct
coarse diamond/petal contours. All 50 frozen 16/12 SVGs remain byte-identical
to the first review. All nine keepers, all faces and the other three revised
8-detail drawings remain exact carries. Regression checks now cover the
external rim and the formerly identical Gemma/Clover coarse bodies.

Revision r3 separates seven formerly converging coarse bodies with deliberate
round, lobed, hexagonal, faceted, capsule and ticket profiles. All sixteen
refined portraits are distinct at every detail. The final packet changes Otto
alone after r3, carrying the other 24 objects and their 72 SVGs exactly. A
subsequent body-only pass brings Otto halfway toward the original Omnigent
logo, retaining the raised facial layers and anchors exactly.
Sub Illustrator session `2523598565314621` implemented the user-directed Otto
pass. All 25 avatars passed the designated independent review; see
[pixel-silhouettes-v5.md](pixel-silhouettes-v5.md) for its exact source binding.

## Frozen review evidence

Directory: `outputs/pixel-omni/silhouette-v5/final-v2/`.
It contains 75 frozen SVGs, 34 PNG sheets, a 64px independent-blink GIF and its
36 frames, a prior-cast snapshot and owner invariant results. Sheets cover
32/48/64/128/240px in both themes at every detail, plus before/after comparisons.

Manifest SHA256: `6f64d06d5c4cc2c8f1508db97ccc7e6929a7c791c89c994dde6eda7fb66d1c5e`.
Generated cast SHA256: `91facd605be66e9edef0e94b7ca6d447fde8e9dfaac809390d34297d7acba34d`.

Reproduce with:

```sh
mkdir -p outputs/pixel-omni/silhouette-v5
git show 65992c7:src/pixel-omni/flat-cast.generated.json > outputs/pixel-omni/silhouette-v5/before-cast.json
python3.12 scripts/generate-flat-pixels.py
node scripts/render-flat-pixel-review.mjs outputs/pixel-omni/silhouette-v5/final --before=outputs/pixel-omni/silhouette-v5/before-cast.json --allow-face-change=starfish --blink
node --test tests/pixel-motion.test.mjs tests/pixel-omni.test.mjs tests/app.test.mjs
```
