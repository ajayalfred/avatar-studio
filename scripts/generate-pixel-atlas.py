"""Freeze the supplied Python drawing recipes for a matching browser runtime.

Run with Python 3.9+: python3 scripts/generate-pixel-atlas.py
The original generator remains authoritative for pixels, palettes and ordering.
"""
import hashlib
import importlib.util
import itertools
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "scripts/pixel-omni/omniicons.py"
spec = importlib.util.spec_from_file_location("pixel_source", SOURCE)
source = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = source
spec.loader.exec_module(source)


def build_grid(species, eyes, mark, blush, detail):
    cv = source._Canvas()
    source.SPECIES[species](cv, "dot" if detail == 8 else eyes)
    if detail > 8:
        if species in source._FUR:
            if mark == "stripes":
                cv.put("D", (7, 5), (7, 6), (5, 6), clip=True)
            elif mark == "spots":
                cv.put("D", (3, 8), (4, 13), (6, 6), clip=True)
        if blush and species in source._BLUSH:
            cv.put("P", source._BLUSH[species], clip=True)
    if detail == 16:
        cv.outline()
        return cv.g
    small = source._downsample(cv.g, detail)
    grid = [[None] * (detail + 2)] + [[None, *r, None] for r in small] + [[None] * (detail + 2)]
    source._outline(grid)
    return grid


def encode(grid):
    # A count in base 36 followed by a paint role; '.' is transparent.
    cells = "".join(role or "." for row in grid for role in row)
    out = ""
    for role, group in itertools.groupby(cells):
        count = len(list(group))
        while count:
            run = min(35, count)
            out += "0123456789abcdefghijklmnopqrstuvwxyz"[run] + role
            count -= run
    return out


sprites, indices, variants = [], {}, []
species = list(source.SPECIES)
for name in species:
    for eye, mark, blush in itertools.product(source.EYES, source.MARKS, (False, True)):
        entry = []
        for detail in source.SIZES:
            grid = build_grid(name, eye, mark, blush, detail)
            encoded = encode(grid)
            key = (len(grid), encoded)
            if key not in indices:
                indices[key] = len(sprites)
                sprites.append([len(grid), encoded])
            entry.append(indices[key])
        variants.append(entry)

palettes = [None] * len(source.PALETTE)
representatives = [None] * len(species)
for i in itertools.count():
    seed = "agent-" + str(i)
    icon = source.generate(seed)
    ci = [n for n, _ in source.PALETTE].index(icon.color)
    si = species.index(icon.species)
    if palettes[ci] is None:
        palettes[ci] = {k: source._hex(v) for k, v in icon.colors.items() if k != "bg"}
    if representatives[si] is None:
        representatives[si] = seed
    if all(palettes) and all(representatives):
        break

atlas = {
    "version": "omniicons-session-v1",
    "sourceSha256": hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
    "species": species,
    "colors": [name for name, _ in source.PALETTE],
    "palettes": palettes,
    "backgrounds": [source._hex(source._mix(source._rgb(c), source.WHITE, .72)) for _, c in source.PALETTE],
    "representatives": representatives,
    "variants": variants,
    "sprites": sprites,
}
target = ROOT / "src/pixel-omni/atlas.generated.json"
target.write_text(json.dumps(atlas, separators=(",", ":")) + "\n")
print(f"Generated {len(species)} species, {len(sprites)} distinct grids, {target.stat().st_size:,} bytes")
