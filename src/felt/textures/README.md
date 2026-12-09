# Felt body textures

## Current white long-pile fur study

`long-white-fur.png` is a whole-image 1024px derivative of the user-supplied
Pngtree white-fur cushion PNG. It retains the source alpha, top-left lighting,
bottom-right shading and visible watermarks. No license is asserted for this
reference; it is distinct from the CC0 ambientCG asset below.

The renderer tints the original luminance with each pastel hue. It maps the
whole swatch consistently across the body bounds without random rotation,
lighting normalization or contrast reconstruction. Longer curved procedural
fibers complete the silhouette, shaded toward the same top-left light. The Felt
gallery omits Orbit; the other24 avatars have compact pill-shaped eyes with
glossy bead shading. Closed expressions
use round-ended straight slits. Broad volume shading adds a little stuffed
loft. Bodies stay front-facing with vertical breathing and soft squash/stretch;
only the eyes turn with the gaze. A thin translucent undercoat and finer,
lower-contrast fringe soften the edge while retaining the top-left light.

```sh
python3.12 scripts/prepare-fur-swatch.py /path/to/user-supplied-swatch.png
node scripts/render-felt-preview.mjs
```

`long-white-fur-source.json` records input/output hashes and the resize recipe.

## Earlier Fabric084 study (retained)

The earlier Felt study used an original derivative of [ambientCG Fabric084](https://ambientcg.com/view?id=Fabric084),
licensed under [CC0 1.0](https://docs.ambientcg.com/license/). The user supplied
the original `Fabric084_1K-PNG.zip` archive.

`fabric084-fleece.png` is a 1024×1024 neutral, transparent overlay derived from
the Color, NormalGL and AmbientOcclusion maps. It retains the photographed
microfiber structure and softly baked fiber relief without the blue pigment.
The sphere preview is not used as a body texture. Black and white translucent
fibers let the underlying pastel avatar color remain visible.

The page bundles this one image locally and shares its URL across avatars.
The SVG body path clips the texture, including Orbit's opening. The existing
procedural fringe softens the outer edges; eyes and their animation remain
separate. Texture orientation varies deterministically per avatar and stays
still during gaze/blinks. There are no runtime downloads or PBR dependencies.

To regenerate from the original archive, with Python 3.12 and ffmpeg installed:

```sh
python3.12 scripts/prepare-felt-texture.py /path/to/Fabric084_1K-PNG.zip
node scripts/render-felt-preview.mjs
```

`fabric084-source.json` records the source license, input and output SHA256s,
and processing recipe. The original archive and heavy PBR maps are not shipped.
