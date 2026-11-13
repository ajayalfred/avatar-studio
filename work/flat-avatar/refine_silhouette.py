"""Update only the SVG silhouette and its animation points from the pink logo."""
from pathlib import Path
import json
import math
import re

from PIL import Image

folder = Path(__file__).resolve().parent
image = Image.open(folder / 'reference-logo.png').convert('RGB')
width, height = image.size
pixels = image.load()
center = (341 * width / 626, 343 * height / 676)


def is_pink(x, y):
    if not (0 <= x < width and 0 <= y < height):
        return False
    r, g, b = pixels[x, y]
    return r > 180 and g < 160 and b > 85 and r > 1.3 * g and b > 1.2 * g


pink = [(x, y) for y in range(height) for x in range(width) if is_pink(x, y)]
bounds = [min(p[0] for p in pink), min(p[1] for p in pink),
          max(p[0] for p in pink), max(p[1] for p in pink)]
scale = 306 / (bounds[2] - bounds[0])
radii = []
for i in range(720):
    angle = math.tau * i / 720
    outer = 0
    for step in range(math.ceil(max(width, height) * 2)):
        radius = step / 2
        x = round(center[0] + radius * math.cos(angle))
        y = round(center[1] - radius * math.sin(angle))
        if is_pink(x, y):
            outer = radius
    radii.append(outer)


def smoothstep(value):
    value = max(0, min(1, value))
    return value * value * (3 - 2 * value)


# The smaller green character covers part of the lower-left contour. Complete
# that short section from the visible right waist, blending into both endpoints.
complete = []
for i, radius in enumerate(radii):
    degrees = i / 2
    blend = min(smoothstep((degrees - 185) / 7),
                smoothstep((242 - degrees) / 7))
    mirrored = radii[(360 - i) % 720]
    complete.append(radius + (mirrored - radius) * blend)

smoothed = [sum(complete[(i + delta) % 720] * weight
                for delta, weight in zip(range(-2, 3), [1, 4, 6, 4, 1])) / 16
            for i in range(720)]
points = []
for i in range(144):
    angle = math.tau * i / 144
    radius = smoothed[i * 5] * scale
    points.append([round(radius * math.cos(angle), 3),
                   round(-radius * math.sin(angle), 3)])

# Round the arm caps and remove pixel-scale corners from the sampled outline.
for _ in range(3):
    points = [[(points[(i - 1) % len(points)][axis] + 2 * point[axis]
                + points[(i + 1) % len(points)][axis]) / 4 for axis in (0, 1)]
              for i, point in enumerate(points)]
points = [[round(value, 3) for value in point] for point in points]


def path(points):
    result = f'M{points[0][0]:.3f},{points[0][1]:.3f}'
    for i in range(len(points)):
        a, b, c, e = [points[k % len(points)] for k in (i - 1, i, i + 1, i + 2)]
        c1 = [b[j] + (c[j] - a[j]) / 6 for j in (0, 1)]
        c2 = [c[j] - (e[j] - b[j]) / 6 for j in (0, 1)]
        result += (f'C{c1[0]:.3f},{c1[1]:.3f} {c2[0]:.3f},{c2[1]:.3f} '
                   f'{c[0]:.3f},{c[1]:.3f}')
    return result + 'Z'


outline = path(points)
assert max(math.hypot(x - 1.382, y) for x, y in points) < 175
for name in ('avatar.html', 'preview.svg'):
    target = folder / name
    source = target.read_text()
    for element in ('flat-body', 'flat-eye-clip-shape'):
        source, count = re.subn(r'(<path id="' + element + r'" d=")[^"]*(")',
                                lambda match: match[1] + outline + match[2], source)
        assert count == 1, (name, element)
    target.write_text(source)

target = folder / 'avatar.js'
source, count = re.subn(r'  const star = .*?;',
                        '  const star = ' + json.dumps(points, separators=(',', ':')) + ';',
                        target.read_text(), count=1)
assert count == 1
target.write_text(source)
(folder / 'star-points.json').write_text(json.dumps(points, indent=2) + '\n')
print(f'Updated {len(points)} silhouette points; source bounds {bounds}; width 306 SVG units.')
