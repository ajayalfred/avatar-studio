#!/usr/bin/env python3.12
"""Bake ambientCG Fabric084 into a neutral, reusable PNG overlay (requires ffmpeg).

Usage: python3.12 scripts/prepare-felt-texture.py /path/to/Fabric084_1K-PNG.zip
Only the derived overlay ships with the Felt page; no runtime PBR renderer needed.
"""
import hashlib
import json
import math
from pathlib import Path
import statistics
import subprocess
import sys
from zipfile import ZipFile


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def decode(data, channels):
    return subprocess.run([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', 'pipe:0',
        '-f', 'rawvideo', '-pix_fmt', channels, 'pipe:1',
    ], input=data, capture_output=True, check=True).stdout


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    archive = Path(sys.argv[1]).read_bytes()
    files = {}
    with ZipFile(sys.argv[1]) as source:
        for kind in ['Color', 'NormalGL', 'AmbientOcclusion']:
            name = f'Fabric084_1K-PNG_{kind}.png'
            files[name] = source.read(name)
    color = decode(files['Fabric084_1K-PNG_Color.png'], 'rgb24')
    normal = decode(files['Fabric084_1K-PNG_NormalGL.png'], 'rgb24')
    occlusion = decode(files['Fabric084_1K-PNG_AmbientOcclusion.png'], 'gray')
    count = 1024 * 1024
    if len(color) != count * 3 or len(normal) != count * 3 or len(occlusion) != count:
        raise ValueError('Expected the original 1024×1024 Fabric084 maps')

    # Remove the dyed-blue albedo. Bake only fiber-scale relief into transparency,
    # with broad, soft illumination rather than importing the shaded sphere preview.
    luminance, relief = [], []
    light = [-0.35, -0.40, 0.845]
    length = math.sqrt(sum(c * c for c in light))
    light = [c / length for c in light]
    for i in range(count):
        p = i * 3
        luminance.append((color[p] * 0.2126 + color[p + 1] * 0.7152 + color[p + 2] * 0.0722) / 255)
        relief.append(sum((normal[p + c] / 127.5 - 1) * light[c] for c in range(3)))
    mean_color = statistics.fmean(luminance)
    mean_relief = statistics.fmean(relief)
    mean_occlusion = statistics.fmean(occlusion) / 255
    pixels = bytearray(count * 4)
    for i in range(count):
        detail = ((luminance[i] - mean_color) * 1.3 +
                  (relief[i] - mean_relief) * 0.55 +
                  (occlusion[i] / 255 - mean_occlusion) * 0.30)
        # White fibers need more alpha than dark ones against a pastel body.
        ink = 255 if detail > 0 else 0
        alpha = min(0.42, abs(detail) * (2.0 if detail > 0 else 1.0))
        quantized = round(alpha * 63) * 4
        p = i * 4
        pixels[p:p + 4] = bytes([ink, ink, ink, quantized])
    target = Path(__file__).resolve().parents[1] / 'src/felt/textures'
    target.mkdir(parents=True, exist_ok=True)
    output = target / 'fabric084-fleece.png'
    subprocess.run([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-y',
        '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1024x1024', '-i', 'pipe:0',
        '-frames:v', '1', '-update', '1', '-compression_level', '9', str(output),
    ], input=pixels, capture_output=True, check=True)
    manifest = {
        'asset': 'ambientCG Fabric084', 'source': 'https://ambientcg.com/view?id=Fabric084',
        'license': 'CC0-1.0', 'licenseUrl': 'https://docs.ambientcg.com/license/',
        'archive': 'Fabric084_1K-PNG.zip', 'archiveSha256': sha256(archive),
        'inputSha256': {name: sha256(data) for name, data in files.items()},
        'recipe': 'Neutral black/white alpha overlay from albedo luminance, NormalGL relief and ambient occlusion; no blue pigment or sphere silhouette.',
        'generator': 'scripts/prepare-felt-texture.py',
        'output': output.name, 'outputSha256': sha256(output.read_bytes()),
        'dimensions': [1024, 1024],
    }
    (target / 'fabric084-source.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(f'{output.relative_to(target.parents[2])}: {output.stat().st_size:,} bytes')


if __name__ == '__main__':
    main()
