"""Build pixel counterparts from the canonical Flat 2D contours, without editing them."""
from pathlib import Path
import hashlib
import importlib.util
import json

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'work/flat-avatar/build_markup.py'
spec = importlib.util.spec_from_file_location('flat_geometry', SOURCE)
geometry = importlib.util.module_from_spec(spec)
spec.loader.exec_module(geometry)
DETAILS = [16, 12, 8]
INK = '#261e30'
PORTRAITS = {
    'starfish': ('calm', 'none', False), 'circle': ('curious', 'belly', False),
    'blob': ('attentive', 'crown', True), 'squircle': ('focused', 'crown', False),
    'mochi': ('calm', 'belly', True), 'rounded-diamond': ('curious', 'facet', False),
    'teardrop': ('bright', 'crown', False), 'bean': ('happy', 'belly', False),
    'cloud': ('calm', 'crown', False), 'four-petal-flower': ('happy', 'petals', False),
    'soft-hexagon': ('focused', 'none', False), 'ring': ('curious', 'rim', False),
    'rounded-triangle': ('attentive', 'base', False), 'beveled-rectangle': ('bright', 'crown', False),
    'tall-hexagon': ('attentive', 'chin', False), 'rounded-polygon': ('happy', 'belly', False),
    'capsule': ('curious', 'crown', False), 'soft-ticket': ('calm', 'chin', False),
    'stamp': ('attentive', 'crown', False), 'asymmetric-triangle': ('curious', 'base', False),
    'sun': ('delighted', 'crown', False), 'butterfly': ('attentive', 'wings', False),
    'three-arm-octopus': ('curious', 'crown', True), 'fan': ('happy', 'crown', False),
    'wavy-cushion': ('calm', 'chin', False),
}
PARTS = ['body', 'cheeks', 'eye-left', 'eye-right', 'mouth']
BACKDROPS = [
    '#C0E7E4', '#D9DDE3', '#FAEBC4', '#FAD9C4', '#DCD0F6',
    '#CFE7F8', '#FAD9C4', '#DCD0F6', '#FAEBC4', '#CFE7F8',
    '#C3E8E7', '#C7E9D8', '#F8D3E4', '#C7E9D8', '#FAD9C4',
    '#FAEBC4', '#DCD0F6', '#C3E8E7', '#F8D3E4', '#DCD0F6',
    '#CFE7F8', '#FAEBC4', '#D9DDE3', '#C7E9D8', '#FAD9C4',
]

# Pixel-authored contours emphasize each original idea instead of rounding all
# of them into the same face. These are filled spans on the 16-unit design grid;
# the same contours are sampled at every detail, then receive a one-cell rim.
# The nine user-selected keepers deliberately stay on their original geometry.
SILHOUETTES = {
    'starfish': [
        # Extend each upper arm one cell beyond the Stella-length contour.
        # Keep the accepted head, face anchors, waist and lower legs fixed.
        None, (7, 8), (7, 8), (6, 9), (5, 10), (0, 15), (1, 14), (2, 13),
        (3, 12), (4, 11), (4, 11), (3, 12), [(3, 6), (9, 12)], [(2, 4), (11, 13)], [(2, 3), (12, 13)], None,
    ],
    'circle': [
        None, None, (5, 10), (3, 12), (2, 13), (2, 13), (1, 14), (1, 14),
        (1, 14), (1, 14), (2, 13), (2, 13), (3, 12), (5, 10), None, None,
    ],
    'blob': [
        None, None, [(4, 6), (9, 11)], (3, 12), (2, 13), (1, 14), (1, 14), (2, 13),
        (2, 13), (1, 14), (1, 14), (2, 13), (3, 12), [(4, 6), (9, 11)], None, None,
    ],
    'squircle': [
        None, None, (3, 12), (2, 13), (2, 13), (2, 13), (2, 13), (2, 13),
        (2, 13), (2, 13), (2, 13), (2, 13), (2, 13), (3, 12), None, None,
    ],
    'rounded-diamond': [
        None, (7, 8), (6, 9), (5, 10), (4, 11), (3, 12), (2, 13), (1, 14),
        (1, 14), (2, 13), (3, 12), (4, 11), (5, 10), (6, 9), (7, 8), None,
    ],
    'teardrop': [
        None, (7, 8), (7, 8), (6, 9), (6, 9), (5, 10), (4, 11), (3, 12),
        (2, 13), (2, 13), (2, 13), (2, 13), (3, 12), (5, 10), None, None,
    ],
    'four-petal-flower': [
        None, (6, 9), (5, 10), (5, 10), (6, 9), (2, 13), (1, 14), (1, 14),
        (1, 14), (2, 13), (5, 10), (5, 10), (5, 10), (6, 9), None, None,
    ],
    'soft-hexagon': [
        None, None, (4, 11), (3, 12), (2, 13), (1, 14), (1, 14), (1, 14),
        (1, 14), (1, 14), (1, 14), (2, 13), (3, 12), (4, 11), None, None,
    ],
    'ring': [
        None, None, (5, 10), (3, 12), (2, 13), (1, 14), (1, 14), (1, 14),
        (1, 14), (1, 14), (1, 14), (2, 13), (3, 12), (5, 10), None, None,
    ],
    'rounded-triangle': [
        None, None, (7, 8), (6, 9), (6, 9), (5, 10), (5, 10), (4, 11),
        (4, 11), (3, 12), (3, 12), (2, 13), (2, 13), (3, 12), None, None,
    ],
    'tall-hexagon': [
        None, (7, 8), (5, 10), (3, 12), (3, 12), (3, 12), (3, 12), (3, 12),
        (3, 12), (3, 12), (3, 12), (3, 12), (3, 12), (5, 10), (7, 8), None,
    ],
    'rounded-polygon': [
        None, None, (5, 10), (3, 12), (3, 12), (2, 13), (1, 14), (1, 14),
        (1, 14), (1, 14), (2, 13), (3, 12), (3, 12), (5, 10), None, None,
    ],
    'capsule': [
        None, (6, 9), (4, 11), (3, 12), (3, 12), (3, 12), (3, 12), (3, 12),
        (3, 12), (3, 12), (3, 12), (3, 12), (3, 12), (4, 11), (6, 9), None,
    ],
    'soft-ticket': [
        None, None, (3, 12), (2, 13), (1, 14), (1, 14), (2, 13), (3, 12),
        (3, 12), (2, 13), (1, 14), (1, 14), (2, 13), (3, 12), None, None,
    ],
    'asymmetric-triangle': [
        None, None, (5, 6), (5, 7), (5, 8), (4, 9), (4, 10), (4, 11),
        (3, 12), (3, 12), (3, 13), (2, 13), (2, 14), (3, 13), None, None,
    ],
    'butterfly': [
        None, [(3, 4), (11, 12)], [(2, 5), (10, 13)], [(1, 5), (10, 14)], (1, 14), (1, 14), (2, 13), (3, 12),
        (4, 11), (3, 12), (2, 13), (2, 13), [(3, 6), (9, 12)], [(4, 5), (10, 11)], None, None,
    ],
}

# At eight cells, independently preserve the few turns that identify each
# small body. Every span stays inside the outline's one-cell margin.
COARSE_SILHOUETTES = {
    'starfish': [None, (3, 4), (1, 6), (2, 5), (2, 5), (1, 6), [(1, 1), (6, 6)], None],
    'circle': [None, (2, 5), (1, 6), (1, 6), (1, 6), (1, 6), (2, 5), None],
    'blob': [None, [(2, 2), (5, 5)], (1, 6), (1, 6), (1, 6), (1, 6), (2, 5), None],
    'rounded-diamond': [None, (3, 4), (2, 5), (1, 6), (1, 6), (2, 5), (3, 4), None],
    'four-petal-flower': [None, (3, 4), (3, 4), (1, 6), (1, 6), (3, 4), (3, 4), None],
    'soft-hexagon': [None, None, (2, 5), (1, 6), (1, 6), (2, 5), None, None],
    'tall-hexagon': [None, (3, 4), (2, 5), (2, 5), (2, 5), (2, 5), (3, 4), None],
    'rounded-polygon': [None, (3, 4), (2, 5), (1, 6), (1, 6), (1, 6), (3, 4), None],
    'capsule': [None, (2, 5), (2, 5), (2, 5), (2, 5), (2, 5), (2, 5), None],
    'soft-ticket': [None, (1, 6), (1, 6), (2, 5), (2, 5), (1, 6), (1, 6), None],
}


def span_contains(row, x):
    spans = row if isinstance(row, list) else [row] if row else []
    return any(left <= x < right + 1 for left, right in spans)


def silhouette_contains(shape, x, y):
    return span_contains(SILHOUETTES[shape][int(y)], x)


def mix(color, target, amount):
    a = [int(color[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(target[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x + (y - x) * amount):02x}' for x, y in zip(a, b))


def contains(points, x, y):
    inside = False
    previous = points[-1]
    for current in points:
        ax, ay = previous
        bx, by = current
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            inside = not inside
        previous = current
    return inside


def sprite(shape, points, n):
    step = 360 / n
    mask = []
    for y in range(n):
        row = []
        for x in range(n):
            px, py = (x + .5) * step - 180, (y + .5) * step - 180
            occupied = (silhouette_contains(shape, (x + .5) * 16 / n, (y + .5) * 16 / n)
                        if shape in SILHOUETTES else contains(points, px, py))
            if shape == 'ring' and (px / 70) ** 2 + ((py + 75) / 18) ** 2 < 1:
                occupied = False
            row.append(occupied)
        mask.append(row)

    # Restore deliberate bilateral silhouettes after snapping the source contours.
    # Bean and Ziggy retain the asymmetric profiles that identify their originals.
    if shape not in ['bean', 'asymmetric-triangle']:
        mask = [[row[x] or row[n - 1 - x] for x in range(n)] for row in mask]
    if n == 8 and shape in SILHOUETTES:
        # Keep a cell for the external outline on every side. Sampling a
        # 16-unit contour at eight cells can otherwise put fill on the edge.
        for edge in range(n):
            mask[0][edge] = mask[n - 1][edge] = False
            mask[edge][0] = mask[edge][n - 1] = False
        if shape in COARSE_SILHOUETTES:
            mask = [[span_contains(row, x) for x in range(n)] for row in COARSE_SILHOUETTES[shape]]
    if shape == 'stamp' and n >= 12:
        occupied_rows = [y for y in range(n) if any(mask[y])]
        first, last = occupied_rows[0], occupied_rows[-1]
        for fraction in ([.3, .7] if n == 16 else [.5]):
            y = round(first + (last - first) * fraction)
            occupied = [x for x in range(n) if mask[y][x]]
            mask[y][occupied[0]] = mask[y][occupied[-1]] = False

    def body(x, y):
        return 0 <= x < n and 0 <= y < n and mask[y][x]

    cells = [['.'] * n for _ in range(n)]
    for y in range(n):
        for x in range(n):
            if not body(x, y):
                continue
            cells[y][x] = 'b'

    # The critter collection outlines outside its filled shapes. Preserve the
    # filled face area, while keeping Orbit's real aperture open at every size.
    def aperture(x, y):
        px, py = (x + .5) * step - 180, (y + .5) * step - 180
        return shape == 'ring' and (px / 70) ** 2 + ((py + 75) / 18) ** 2 < 1

    for y in range(n):
        for x in range(n):
            neighbors = [(x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)]
            if not body(x, y) and not aperture(x, y) and any(body(a, b) for a, b in neighbors):
                cells[y][x] = 'o'
            elif body(x, y) and any(0 <= a < n and 0 <= b < n and aperture(a, b) for a, b in neighbors):
                cells[y][x] = 'o'
            # Otto uses Astra's solid body-colored leg pixels, without a dark
            # inset that makes the same leg contour look shorter and thinner.
            elif shape != 'starfish' and body(x, y) and y >= n * .65 and not body(x, y + 1):
                cells[y][x] = 'd'

    layers = {part: [['.'] * n for _ in range(n)] for part in PARTS}
    owner = 'body'

    def paint(role, x, y, mirror=True):
        for cx in ({x, n - 1 - x} if mirror else {x}):
            if body(cx, y) and cells[y][cx] != 'o':
                cells[y][cx] = role
                part = ('eye-left' if cx < n / 2 else 'eye-right') if owner == 'eyes' else owner
                layers[part][y][cx] = role

    def put(role, x, y, mirror=True):
        if n == 8 and owner == 'body':
            return
        paint(role, int((x + .5) * n / 16), int((y + .5) * n / 16), mirror)

    def rect(role, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                put(role, x, y)

    # Each portrait gets one quiet body accent. The face carries the emotion.
    style, motif, blush = PORTRAITS[shape]
    eye_style = 'big' if shape == 'starfish' else style
    mouth_style = style
    if motif == 'crown':
        rect('l', 5, 4, 6, 4)
    elif motif == 'belly':
        rect('l', 6, 11, 7, 12)
    elif motif == 'chin':
        rect('l', 6, 12, 7, 12)
    elif motif == 'facet':
        put('l', 6, 4)
        put('l', 5, 5)
    elif motif == 'rim':
        put('l', 4, 5)
    elif motif == 'base':
        rect('l', 6, 12, 7, 12)
    elif motif == 'petals':
        put('l', 3, 7)
    elif motif == 'wings':
        rect('l', 3, 6, 4, 6)

    # Store an unpainted face area underneath every removable facial part.
    layers['body'] = [row[:] for row in cells]
    eye_y = 8 if shape in ['rounded-triangle', 'asymmetric-triangle'] else 7
    if shape == 'starfish':
        eye_y -= 1
    owner = 'eyes'
    if n == 16:
        eye_x = 5 if shape == 'rounded-triangle' else 4
        if eye_style == 'big':
            # Sky cow (agent-56) 2x2 eyes, with both glints facing upper-right.
            # Retain Otto's existing inner columns and vertical placement.
            rect('i', 4, eye_y, 5, eye_y + 1)
            put('w', 5, eye_y, mirror=False)
            put('w', 11, eye_y, mirror=False)
        elif eye_style == 'attentive':
            rect('i', eye_x, eye_y, eye_x + 1, eye_y + 1)
            put('w', eye_x, eye_y)
        elif eye_style == 'bright':
            rect('w', eye_x, eye_y, eye_x + 1, eye_y + 1)
            put('i', eye_x + 1, eye_y + 1)
        elif eye_style in ['curious', 'focused']:
            rect('i', 5, eye_y, 5, eye_y + 1)
        elif eye_style in ['happy', 'delighted']:
            put('i', 4, eye_y + 1)
            put('i', 5, eye_y)
            put('i', 6, eye_y + 1)
        else:
            rect('i', 4, eye_y + 1, 5, eye_y + 1)
        owner = 'cheeks'
        if blush:
            put('p', 4, 10)
        owner = 'mouth'
        if mouth_style == 'delighted':
            rect('i', 7, 10, 7, 11)
            put('p', 7, 11)
        elif mouth_style == 'curious':
            top = eye_y + 3
            rect('i', 7, top, 7, top + 1)
        elif mouth_style in ['happy', 'calm']:
            mouth_lift = 1 if shape == 'starfish' else 0
            put('i', 6, 10 - mouth_lift)
            put('i', 7, 11 - mouth_lift)
        else:
            put('i', 7, 11)
    else:
        # Keep the expression's main eye/mouth relationship at coarser detail.
        left, top = n // 2 - 2, n // 2 - 1
        if shape == 'starfish':
            top -= 1
        if shape == 'asymmetric-triangle' and n == 8:
            top += 1
        height = 2 if n == 12 and eye_style in ['curious', 'focused', 'attentive', 'bright', 'big'] else 1
        for y in range(top, top + height):
            paint('i', left, y)
            if n == 12 and eye_style == 'big':
                paint('i', left - 1, y)
        if n == 12 and eye_style == 'big':
            paint('w', left, top, mirror=False)
            paint('w', n - left, top, mirror=False)
        owner = 'mouth'
        mouth_y = n // 2 + 2 if n == 12 else n // 2 + 1
        if shape == 'starfish':
            mouth_y -= 1
        paint('i', n // 2 - 1, mouth_y)
        if n == 12 and mouth_style == 'curious':
            paint('i', n // 2 - 1, mouth_y + 1)

    def flatten(grid):
        return ''.join(''.join(row) for row in grid)

    def anchor(part):
        pixels = [(x, y) for y in range(n) for x in range(n) if layers[part][y][x] != '.']
        if not pixels:
            return None
        left, top = min(x for x, _ in pixels), min(y for _, y in pixels)
        right, bottom = max(x for x, _ in pixels) + 1, max(y for _, y in pixels) + 1
        return {'x': (left + right) / 2, 'y': (top + bottom) / 2, 'bounds': [left, top, right - left, bottom - top]}

    # Wide arm tips can use the existing transparent tile margin for their rim,
    # retaining the same grid, pixel pitch, face coordinates and canvas size.
    overflow = []
    for y in range(n):
        for x, neighbor in [(-1, 0), (n, n - 1)]:
            if body(neighbor, y):
                overflow.append({'x': x, 'y': y, 'role': 'o'})
    return {'cells': flatten(cells), 'layers': {part: flatten(layers[part]) for part in PARTS},
            'anchors': {part: anchor(part) for part in ['eye-left', 'eye-right', 'mouth']}, 'overflow': overflow}


catalog = json.loads((ROOT / 'src/avatar/catalog.generated.json').read_text())
canonical = {avatar['id']: avatar for avatar in catalog['avatars']}
avatars = []
for index, (shape, name, color, points) in enumerate(geometry.shape_catalog()):
    assert canonical[shape]['name'] == name and canonical[shape]['color'] == color
    artwork = {str(n): sprite(shape, points, n) for n in DETAILS}
    avatars.append({
        'id': shape, 'name': name, 'color': color,
        'shape': shape.replace('-', ' '),
        'sourceSvgSha256': hashlib.sha256(canonical[shape]['svg'].encode()).hexdigest(),
        'portrait': PORTRAITS[shape][0],
        'eyeStyle': 'big' if shape == 'starfish' else PORTRAITS[shape][0],
        'mouthStyle': PORTRAITS[shape][0],
        'colors': {'o': mix(color, '#1e142d', .68), 'i': INK, 'b': color,
                   'l': mix(color, '#ffffff', .72), 'd': mix(color, '#000000', .25),
                   'w': '#ffffff', 'p': mix(color, '#ffffff', .45) if shape in ['starfish', 'blob', 'soft-ticket', 'ring', 'fan'] else '#ff8aa0'},
        'background': BACKDROPS[index],
        'grids': {n: art['cells'] for n, art in artwork.items()},
        'layers': {n: art['layers'] for n, art in artwork.items()},
        'anchors': {n: art['anchors'] for n, art in artwork.items()},
    })
    overflow = {n: art['overflow'] for n, art in artwork.items() if art['overflow']}
    if overflow:
        avatars[-1]['overflow'] = overflow
result = {'version': 'flat-pixels-v5', 'details': DETAILS, 'avatars': avatars}
destination = ROOT / 'src/pixel-omni/flat-cast.generated.json'
destination.write_text(json.dumps(result, separators=(',', ':')) + '\n')
print(f'Generated {len(avatars)} Flat 2D pixel avatars at {DETAILS}: {destination.relative_to(ROOT)}')
