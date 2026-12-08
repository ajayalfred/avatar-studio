#!/usr/bin/env python3.12
"""Prepare the user-supplied white fur PNG without changing its lighting or marks.

Usage: python3.12 scripts/prepare-fur-swatch.py /path/to/swatch.png
Requires ffmpeg. Tinting happens separately in the Felt SVG renderer.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    source = Path(sys.argv[1])
    target = Path(__file__).resolve().parents[1] / 'src/felt/textures'
    target.mkdir(parents=True, exist_ok=True)
    output = target / 'long-white-fur.png'
    subprocess.run([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(source),
        '-vf', 'scale=1024:1024:flags=lanczos', '-pix_fmt', 'rgba',
        '-frames:v', '1', '-update', '1', '-compression_level', '9', str(output),
    ], capture_output=True, check=True)
    manifest = {
        'asset': 'User-supplied white long-pile fur cushion swatch',
        'sourceFile': source.name,
        'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
        'rights': 'User-supplied Pngtree watermarked reference; no CC0 or other license asserted.',
        'processing': 'Whole-image resize only. Original alpha, top-left illumination, bottom-right shading and visible watermarks retained. No cropping, inpainting or lighting normalization.',
        'generator': 'scripts/prepare-fur-swatch.py',
        'output': output.name,
        'outputSha256': hashlib.sha256(output.read_bytes()).hexdigest(),
        'dimensions': [1024, 1024],
    }
    (target / 'long-white-fur-source.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(f'{output.name}: {output.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
