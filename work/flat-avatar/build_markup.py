"""Build the fixed avatar collection with shared facial features."""
from pathlib import Path
import json
import math
import random
import re

FOLDER = Path(__file__).resolve().parent
EXPRESSIONS = ['happy', 'curious', 'focused', 'thinking', 'wink', 'aha', 'listening', 'reassure']
COSTUMES = [('santa-hat', 'Santa hat')]
EYE_STYLES = [('dark', 'Dark'), ('light', 'Light')]
FACE_SCALE = 1.1
FACE_CENTER = (1.382, 24.3845)
FACE_PARTS = ['brow-left', 'brow-right', 'tear-left', 'tear-right', 'sweat', 'tongue',
              'tongue-mark', 'teeth', 'halo']


def bezier(start, segments, count):
    points = []
    for c1, c2, end in segments:
        for step in range(count // len(segments)):
            t = step / (count // len(segments))
            points.append([(1-t)**3*start[j] + 3*(1-t)**2*t*c1[j]
                           + 3*(1-t)*t*t*c2[j] + t**3*end[j] for j in (0, 1)])
        start = end
    return points


def rounded_polygon(vertices, rounding=.15):
    points = []
    def mix(a, b, t):
        return [a[j] + (b[j]-a[j])*t for j in (0, 1)]
    for i, vertex in enumerate(vertices):
        previous, following = vertices[i-1], vertices[(i+1) % len(vertices)]
        entry, exit = mix(vertex, previous, rounding), mix(vertex, following, rounding)
        next_entry = mix(following, vertex, rounding)
        for step in range(12):
            t = step/12
            points.append([(1-t)**2*entry[j] + 2*(1-t)*t*vertex[j] + t*t*exit[j]
                           for j in (0, 1)])
        points.extend(mix(exit, next_entry, step/12) for step in range(12))
    return points


def rounded_rectangle(width, height, radius):
    x, y, k = width/2, height/2, .55228475
    return bezier((x-radius, -y), [
        ((x-radius+k*radius,-y),(x,-y+radius-k*radius),(x,-y+radius)),
        ((x,-y+radius),(x,y-radius),(x,y-radius)),
        ((x,y-radius+k*radius),(x-radius+k*radius,y),(x-radius,y)),
        ((x-radius,y),(-x+radius,y),(-x+radius,y)),
        ((-x+radius-k*radius,y),(-x,y-radius+k*radius),(-x,y-radius)),
        ((-x,y-radius),(-x,-y+radius),(-x,-y+radius)),
        ((-x,-y+radius-k*radius),(-x+radius-k*radius,-y),(-x+radius,-y)),
        ((-x+radius,-y),(x-radius,-y),(x-radius,-y))], 144)


def ring_hole():
    # Keep the shallow oval near the crown: preserve the original 22-unit
    # top rim instead of thickening the band when reducing the opening height.
    return [[70*math.cos(i*math.tau/144), -75+18*math.sin(i*math.tau/144)]
            for i in range(144)]


def soft_ticket():
    """One shallow scoop per side, with soft corners and a roomy face area."""
    return bezier((-108, -100), [
        ((-45,-105),(55,-105),(108,-100)),
        ((132,-100),(144,-90),(144,-66)),
        ((144,-30),(122,-30),(122,0)),
        ((122,30),(144,30),(144,66)),
        ((144,90),(132,100),(108,100)),
        ((45,105),(-55,105),(-108,100)),
        ((-132,100),(-144,90),(-144,66)),
        ((-144,30),(-122,30),(-122,0)),
        ((-122,-30),(-144,-30),(-144,-66)),
        ((-144,-90),(-132,-100),(-108,-100))], 160)


def wavy_cushion():
    """A continuous pillow contour with broad waves and slight asymmetry."""
    points = []
    for i in range(192):
        angle = i * math.tau / 192
        x, y = math.cos(angle), math.sin(angle)
        radius = (abs(x)**3.4 + abs(y)**3.4)**(-1/3.4)
        radius *= 1 - .045*math.cos(4*angle) + .012*math.sin(3*angle+.4)
        waist = 1 - .10*x**8
        points.append([146*radius*x*waist, 122*radius*y])
    return points


def stamp_outline(width=234, height=278, notch_radius=14, corner_radius=18):
    """Soft bridges between two top/bottom and three side perforations."""
    x, y, r = width/2, height/2, corner_radius
    points = []
    sides = [
        ((-x+r, -y), (x-r, -y), 2, (x-r, -y+r), -math.pi/2),
        ((x, -y+r), (x, y-r), 3, (x-r, y-r), 0),
        ((x-r, y), (-x+r, y), 2, (-x+r, y-r), math.pi/2),
        ((-x, y-r), (-x, -y+r), 3, (-x+r, -y+r), math.pi),
    ]
    for start, end, notches, center, corner_angle in sides:
        length = math.dist(start, end)
        dx, dy = [(end[j]-start[j])/length for j in (0, 1)]
        def add(distance, inset=0):
            points.append([start[0]+dx*distance-dy*inset,
                           start[1]+dy*distance+dx*inset])
        position = 0
        for index in range(notches):
            middle = (index+.5)*length/notches
            half_width = notch_radius*1.25
            before = middle-half_width
            steps = max(1, math.ceil((before-position)/4))
            for step in range(steps):
                add(position+(before-position)*step/steps)
            for step in range(16):
                t = step/16
                # Ease into and out of the cutout with a horizontal tangent.
                add(before+2*half_width*t, notch_radius*math.sin(math.pi*t)**2)
            position = middle+half_width
        steps = max(1, math.ceil((length-position)/4))
        for step in range(steps):
            add(position+(length-position)*step/steps)
        for step in range(8):
            angle = corner_angle+math.pi/2*step/8
            points.append([center[0]+r*math.cos(angle), center[1]+r*math.sin(angle)])
    return points


def shape_catalog():
    star = json.loads((FOLDER / 'star-points.json').read_text())
    star = [[x, y * .95] for x, y in star]
    count = len(star)
    angles = [i * math.tau / count for i in range(count)]
    def polar(radius):
        return [[radius(a)*math.cos(a), -radius(a)*math.sin(a)] for a in angles]
    shapes = [
        ('starfish', 'Otto', '#ED50A2', star),
        ('circle', 'Pip', '#B1D357', polar(lambda a: 128)),
        ('blob', 'Blob', '#D75394', polar(lambda a: 125+10*math.sin(3*a+.5)+6*math.cos(2*a))),
        ('squircle', 'Squircle', '#6F5CAA', polar(lambda a: 116/(abs(math.cos(a))**4+abs(math.sin(a))**4)**.25)),
        ('mochi', 'Mochi', '#D8CB56', bezier((-135,65), [
            ((-137,-35),(-72,-115),(0,-115)),
            ((72,-115),(137,-35),(135,65)),
            ((134,107),(76,108),(0,108)),
            ((-76,108),(-134,107),(-135,65))], count)),
        ('rounded-diamond', 'Gemma', '#71BD5A', polar(lambda a: 150/(abs(math.cos(a))**1.3+abs(math.sin(a))**1.3)**(1/1.3))),
        ('teardrop', 'Dewey', '#6EC8E3', bezier((0,-150), [
            ((20,-145),(121,-25),(121,49)),
            ((121,107),(69,137),(0,137)),
            ((-69,137),(-121,107),(-121,49)),
            ((-121,-25),(-20,-145),(0,-150))], count)),
        ('bean', 'Bean', '#F3B445', bezier((10,-124), [
            ((120,-157),(161,-63),(128,35)),
            ((112,119),(11,154),(-77,115)),
            ((-164,77),(-153,-11),(-95,-22)),
            ((-34,-34),(-65,-100),(10,-124))], count)),
        ('cloud', 'Nimbus', '#71C6C1', bezier((-134,25), [
            ((-158,-10),(-123,-70),(-80,-62)),
            ((-76,-146),(55,-149),(68,-65)),
            ((122,-93),(160,-28),(139,16)),
            ((175,80),(120,112),(69,109)),
            ((16,116),(-49,111),(-92,105)),
            ((-151,109),(-173,54),(-134,25))], count)),
        ('four-petal-flower', 'Clover', '#9762A9', polar(lambda a: 113+26*math.cos(4*a))),
        ('soft-hexagon', 'Hugo', '#D8CB56', rounded_polygon([
            [140*math.cos(math.pi/6+i*math.tau/6),140*math.sin(math.pi/6+i*math.tau/6)]
            for i in range(6)], .22)),
        ('ring', 'Orbit', '#D75394', [[145*math.cos(a),115*math.sin(a)] for a in angles]),
        ('rounded-triangle', 'Tilda', '#6EC8E3', rounded_polygon([(0,-155),(145,116),(-145,116)], .2)),
        ('beveled-rectangle', 'Brio', '#D45954', rounded_polygon([
            (-88,-135),(88,-135),(124,-99),(124,99),(88,135),(-88,135),(-124,99),(-124,-99)], .07)),
        ('tall-hexagon', 'Felix', '#4B74B9', rounded_polygon([
            (0,-153),(125,-100),(125,100),(0,153),(-125,100),(-125,-100)], .12)),
        ('rounded-polygon', 'Koda', '#69C9E2', rounded_polygon([
            [138*math.cos(-math.pi/2+i*math.tau/10),138*math.sin(-math.pi/2+i*math.tau/10)]
            for i in range(10)], .25)),
        ('capsule', 'Milo', '#E7D74D', rounded_rectangle(224,288,112)),
        ('soft-ticket', 'Margo', '#CB62A5', soft_ticket()),
        ('stamp', 'Penny', '#6EA9DD', stamp_outline()),
        ('asymmetric-triangle', 'Ziggy', '#71C6C1', rounded_polygon([
            (-45,-150),(147,98),(-126,128)], .11)),
        ('sun', 'Sol', '#F3B445', rounded_polygon([
            [(148 if i % 2 == 0 else 100)*math.cos(-math.pi/2+i*math.pi/8),
             (148 if i % 2 == 0 else 100)*math.sin(-math.pi/2+i*math.pi/8)]
            for i in range(16)], .42)),
        ('butterfly', 'Bibi', '#AA79D6', bezier((0,-84), [
            ((-40,-84),(-65,-150),(-114,-124)),
            ((-167,-96),(-169,-29),(-145,1)),
            ((-169,52),(-156,115),(-104,128)),
            ((-55,141),(-38,98),(0,98)),
            ((38,98),(55,141),(104,128)),
            ((156,115),(169,52),(145,1)),
            ((169,-29),(167,-96),(114,-124)),
            ((65,-150),(40,-84),(0,-84))], count)),
        ('three-arm-octopus', 'Echo', '#62C7B6', bezier((0,-140), [
            ((76,-140),(134,-88),(134,-18)),
            ((134,27),(115,45),(122,66)),
            ((128,85),(151,101),(136,126)),
            ((125,148),(97,151),(78,136)),
            ((66,126),(62,96),(46,100)),
            ((31,102),(39,148),(13,155)),
            ((4,158),(-4,158),(-13,155)),
            ((-39,148),(-31,102),(-46,100)),
            ((-62,96),(-66,126),(-78,136)),
            ((-97,151),(-125,148),(-136,126)),
            ((-151,101),(-128,85),(-122,66)),
            ((-115,45),(-134,27),(-134,-18)),
            ((-134,-88),(-76,-140),(0,-140))], 208)),
        ('fan', 'Faye', '#EE9273', bezier((-62,126), [
            ((-90,115),(-152,-24),(-143,-54)),
            ((-139,-91),(-106,-126),(-85,-112)),
            ((-70,-110),(-62,-99),(-50,-99)),
            ((-38,-99),(-33,-146),(0,-146)),
            ((33,-146),(38,-99),(50,-99)),
            ((62,-99),(70,-110),(85,-112)),
            ((106,-126),(139,-91),(143,-54)),
            ((152,-24),(90,115),(62,126)),
            ((36,146),(-36,146),(-62,126))], count)),
        ('wavy-cushion', 'Puff', '#879CD9', wavy_cushion())
    ]
    return shapes


def curve(points):
    result = f'M{points[0][0]:.3f},{points[0][1]:.3f}'
    for i, b in enumerate(points):
        a, c, e = [points[j % len(points)] for j in (i - 1, i + 1, i + 2)]
        c1 = [b[j] + (c[j] - a[j]) / 6 for j in (0, 1)]
        c2 = [c[j] - (e[j] - b[j]) / 6 for j in (0, 1)]
        result += (f'C{c1[0]:.3f},{c1[1]:.3f} {c2[0]:.3f},{c2[1]:.3f} '
                   f'{c[0]:.3f},{c[1]:.3f}')
    return result + 'Z'


def felt_material(name, seed, color):
    """Flat, evenly colored short fleece; never shade the contour or filter the face."""
    prefix = f'flat-{name}-felt'
    # Mix toward white instead of multiplying the pigment by grain: multiplication
    # darkens/clips the bright channels and makes the material look more saturated.
    felt_color = '#' + ''.join(f'{round(int(color[i:i+2], 16)*.86+255*.14):02x}'
                              for i in (1, 3, 5))
    rng = random.Random(seed)
    fibers, fringe = [], []
    tile = 80
    for index in range(480):
        x, y = rng.uniform(0, tile), rng.uniform(0, tile)
        angle = rng.gauss(1.05, .5) if index % 6 else rng.uniform(0, math.tau)
        length = rng.uniform(2.5, 6.5)
        dx, dy = math.cos(angle)*length, math.sin(angle)*length
        bend = rng.uniform(-.8, .8)
        nx, ny = -math.sin(angle)*bend, math.cos(angle)*bend
        c1, c2 = (dx*.3+nx, dy*.3+ny), (dx*.72-nx*.5, dy*.72-ny*.5)
        ink, opacity = ('#ffffff', rng.uniform(.10, .20)) if index % 3 else ('#24152b', rng.uniform(.06, .11))
        width, edge_width = rng.uniform(.5, 1.05), rng.uniform(.55, 1.1)
        edge_opacity = rng.uniform(.58, .88)
        # Wrap only strands that cross a tile edge, avoiding visible seams or
        # rendering nine full copies of the dense pile pattern.
        xs, ys = [x, x+c1[0], x+c2[0], x+dx], [y, y+c1[1], y+c2[1], y+dy]
        shifts_x = [0] + ([tile] if min(xs) < 0 else []) + ([-tile] if max(xs) > tile else [])
        shifts_y = [0] + ([tile] if min(ys) < 0 else []) + ([-tile] if max(ys) > tile else [])
        for sx in shifts_x:
            for sy in shifts_y:
                d = (f'M{x+sx:.2f},{y+sy:.2f} c{c1[0]:.2f},{c1[1]:.2f} '
                     f'{c2[0]:.2f},{c2[1]:.2f} {dx:.2f},{dy:.2f}')
                fibers.append(f'<path d="{d}" stroke="{ink}" stroke-opacity="{opacity:.2f}" stroke-width="{width:.2f}"/>')
                fringe.append(f'<path d="{d}" stroke="{felt_color}" stroke-opacity="{edge_opacity:.2f}" stroke-width="{edge_width:.2f}"/>')
    definitions = f'''<filter id="{prefix}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="-215" y="-215" width="430" height="440" color-interpolation-filters="sRGB">
      <feComponentTransfer in="SourceGraphic" result="felt-base"><feFuncR type="linear" slope=".86" intercept=".14"/><feFuncG type="linear" slope=".86" intercept=".14"/><feFuncB type="linear" slope=".86" intercept=".14"/></feComponentTransfer>
      <feTurbulence type="fractalNoise" baseFrequency=".52 .62" numOctaves="3" seed="{seed}" stitchTiles="stitch" result="nap"/>
      <feColorMatrix in="nap" type="saturate" values="0" result="gray-nap"/>
      <feComponentTransfer in="gray-nap" result="nap-tone"><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
      <feComposite in="felt-base" in2="nap-tone" operator="arithmetic" k1="0" k2="1" k3=".10" k4="-.05" result="felt-grain"/>
      <feComposite in="felt-grain" in2="SourceGraphic" operator="in" result="felt-color"/>
      <feTurbulence type="fractalNoise" baseFrequency=".20 .30" numOctaves="2" seed="{seed+31}" stitchTiles="stitch" result="edge-nap"/>
      <feDisplacementMap in="felt-color" in2="edge-nap" scale=".7" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="{prefix}-soft-pile" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1"/></filter>
    <pattern id="{prefix}-fibers" width="{tile}" height="{tile}" patternUnits="userSpaceOnUse"><g fill="none" stroke-linecap="round">{''.join(fibers)}</g></pattern>
    <pattern id="{prefix}-pile" width="{tile}" height="{tile}" patternUnits="userSpaceOnUse"><g fill="none" stroke-linecap="round">{''.join(fringe)}</g></pattern>
    <mask id="{prefix}-fringe-mask" maskUnits="userSpaceOnUse" x="-215" y="-215" width="430" height="440" mask-type="luminance">
      <use href="#flat-{name}-vortex-clip-shape" fill="#ffffff" stroke="#ffffff" stroke-width="8" stroke-linejoin="round" fill-rule="evenodd"/>
      <use href="#flat-{name}-vortex-clip-shape" fill="#000000" fill-rule="evenodd"/>
    </mask>'''
    surface = (f'<g class="material-surface felt-fringe" mask="url(#{prefix}-fringe-mask)" aria-hidden="true" pointer-events="none">'
               f'<use href="#flat-{name}-vortex-clip-shape" fill="none" stroke="{felt_color}" stroke-width="5" opacity=".30" filter="url(#{prefix}-soft-pile)"/>'
               f'<rect x="-215" y="-215" width="430" height="440" fill="url(#{prefix}-pile)"/></g>'
               f'<g class="material-surface felt-surface" clip-path="url(#flat-{name}-vortex-clip)" aria-hidden="true" pointer-events="none">'
               f'<rect class="felt-fibers" x="-215" y="-215" width="430" height="440" fill="url(#{prefix}-fibers)"/></g>')
    return definitions, surface


def polished_materials(name, color):
    """Layer soft studio shading over the live contour, with clear glass centers."""
    p = f'flat-{name}-material'
    definitions = f'''<radialGradient id="{p}-satin" gradientUnits="userSpaceOnUse" cx="-66" cy="-100" r="285"><stop stop-color="#ffffff" stop-opacity=".42"/><stop offset=".48" stop-color="#ffffff" stop-opacity=".07"/><stop offset="1" stop-color="#1c1530" stop-opacity=".24"/></radialGradient>
    <linearGradient id="{p}-satin-rim" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#ffffff" stop-opacity=".45"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#24152d" stop-opacity=".26"/></linearGradient>
    <filter id="{p}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="{p}-glass-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="{p}-glass-near" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="5"/></filter>
    <radialGradient id="{p}-glass" gradientUnits="userSpaceOnUse" cx="0" cy="-15" r="185"><stop stop-color="{color}" stop-opacity="0"/><stop offset=".5" stop-color="{color}" stop-opacity="0"/><stop offset=".76" stop-color="{color}" stop-opacity=".07"/><stop offset="1" stop-color="{color}" stop-opacity=".28"/></radialGradient>
    <linearGradient id="{p}-glass-rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{color}" stop-opacity=".85"/><stop offset=".45" stop-color="{color}" stop-opacity=".25"/><stop offset=".74" stop-color="{color}" stop-opacity=".50"/><stop offset="1" stop-color="{color}" stop-opacity=".80"/></linearGradient>'''
    def rectangle(gradient):
        return f'<rect x="-215" y="-215" width="430" height="440" fill="url(#{p}-{gradient})"/>'
    def rim(gradient, width, extra=''):
        return (f'<use href="#flat-{name}-vortex-clip-shape" fill="none" stroke="url(#{p}-{gradient})" '
                f'stroke-width="{width}" stroke-linejoin="round" {extra}/>')
    def surface(material, contents):
        return (f'<g class="material-surface {material}-surface" clip-path="url(#flat-{name}-vortex-clip)" '
                f'aria-hidden="true" pointer-events="none">{contents}</g>')
    satin = surface('satin', rectangle('satin') + rim('satin-rim', 17, f'filter="url(#{p}-soft)"'))
    ghostly = surface('ghostly', rectangle('glass')
                     + rim('glass-rim', 44, f'opacity=".68" filter="url(#{p}-glass-soft)"')
                     + rim('glass-rim', 20, f'opacity=".48" filter="url(#{p}-glass-near)"')
                     + rim('glass-rim', 5, f'opacity=".7" filter="url(#{p}-soft)"'))
    return definitions, satin + ghostly


def santa_hat(points, name):
    """A fitted crown accessory, independent of the body material and face."""
    top, bottom = min(p[1] for p in points), max(p[1] for p in points)
    body_width = max(p[0] for p in points) - min(p[0] for p in points)
    crown = [p for p in points if p[1] <= top + (bottom - top) * .14]
    left, right = min(p[0] for p in crown), max(p[0] for p in crown)
    width = max(body_width * .38, min(body_width * .78, right - left + 16))
    crown_depth = min(80, (bottom - top) * .28) if name == 'starfish' else min(24, (bottom - top) * .10)
    x, y, scale = (left + right) / 2, top + crown_depth, width / 180
    gradient = f'flat-{name}-santa-red'
    definitions = (f'<linearGradient id="{gradient}" x1="0" y1="0" x2="1" y2=".6">'
                   '<stop stop-color="#ee5c6e"/><stop offset="1" stop-color="#c92d45"/></linearGradient>')
    # Otto wears the brim near its brows; the taller cap covers its pointed head.
    cap_open, cap_close = (('<g transform="translate(0 3.9) scale(1 1.65)">', '</g>')
                           if name == 'starfish' else ('', ''))
    pom_lift = ' transform="translate(0 -22.1)"' if name == 'starfish' else ''
    hat = (f'<g id="flat-{name}-santa-hat" data-part="santa-hat" class="costume-santa-hat" '
           f'aria-hidden="true" pointer-events="none" opacity="1" '
           f'transform="translate({x:.3f} {y:.3f}) scale({scale:.3f})">'
           f'{cap_open}'
           f'<path d="M-82 -6 C-77 -49 -49 -97 -12 -108 C22 -118 51 -98 62 -67 '
           f'C70 -42 81 -34 96 -40 C98 -22 87 -10 70 -15 C51 -19 44 -35 39 -48 '
           f'C55 -27 70 -13 82 -6Z" fill="url(#{gradient})"/>'
           '<path d="M-8 -97 C20 -100 42 -78 49 -55" fill="none" stroke="#ab233b" stroke-width="4" stroke-linecap="round" opacity=".24"/>'
           f'{cap_close}'
           '<path d="M-82 -12 C-36 -19 37 -19 82 -11 Q94 -10 93 3 L92 12 Q91 22 80 20 '
           'C31 12 -31 12 -80 20 Q-94 23 -94 10 L-95 1 Q-96 -10 -82 -12Z" fill="#fff8f1" stroke="#e5dcd6" stroke-width="2"/>'
           '<path d="M95 -59 C101 -62 108 -57 109 -52 C117 -50 119 -42 115 -36 '
           'C118 -28 110 -22 104 -23 C99 -17 90 -20 87 -25 C78 -25 75 -34 79 -40 '
           f'C75 -47 82 -55 88 -54 C89 -58 91 -60 95 -59Z" fill="#fff8f1" stroke="#e5dcd6" stroke-width="2"{pom_lift}/>'
           '</g>')
    return definitions, hat


def build_markup():
    source = (FOLDER / 'preview.svg').read_text().strip()
    avatars = []
    for index, (name, label, color, points) in enumerate(shape_catalog()):
        svg = source.replace('flat-', f'flat-{name}-')
        data = json.dumps(points, separators=(',', ':'))
        svg = svg.replace('<svg ', f'<svg data-flat-avatar="{name}" data-points="{data}" style="--avatar-color: {color}" ', 1)
        holes = [ring_hole()] if name == 'ring' else []
        if holes:
            svg = svg.replace('<svg ', f'<svg data-holes="{json.dumps(holes, separators=(",", ":"))}" ', 1)
        svg = svg.replace('Omnigent flat starfish avatar', f'{label}, Omnigent avatar')
        svg = svg.replace('</defs>', f'<clipPath id="flat-{name}-vortex-clip" clipPathUnits="userSpaceOnUse"><path id="flat-{name}-vortex-clip-shape" data-part="vortex-clip-shape" d="" fill-rule="evenodd" clip-rule="evenodd"/></clipPath></defs>')
        material_defs, material_surface = felt_material(name, index+7, color)
        polished_defs, polished_surface = polished_materials(name, color)
        material_defs += polished_defs
        material_surface += polished_surface
        svg = svg.replace('</defs>', material_defs + '</defs>')
        shadow_id = f'flat-{name}-ground-shadow-gradient'
        shadow_filter = f'flat-{name}-ground-shadow-diffusion'
        shadow_defs = (f'<radialGradient id="{shadow_id}">'
                       '<stop offset="0" stop-color="#000" stop-opacity="1"/>'
                       '<stop offset=".3" stop-color="#000" stop-opacity=".48"/>'
                       '<stop offset=".68" stop-color="#000" stop-opacity=".1"/>'
                       '<stop offset=".9" stop-color="#000" stop-opacity=".02"/>'
                       '<stop offset="1" stop-color="#000" stop-opacity="0"/>'
                       '</radialGradient>'
                       f'<filter id="{shadow_filter}" x="-35%" y="-120%" width="170%" height="340%" '
                       'color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="8 5"/></filter>')
        svg = svg.replace('</defs>', shadow_defs + '</defs>')
        width = max(p[0] for p in points) - min(p[0] for p in points)
        shadow_x = 200 + (max(p[0] for p in points) + min(p[0] for p in points)) / 2
        surface_y, clearance = 360, 64
        elevation_y = surface_y - clearance - 205 - max(p[1] for p in points)
        shadow_opacity = (1 + clearance / 75) ** -1.35
        shadow = (f'<g class="ground-shadow" aria-hidden="true" pointer-events="none">'
                  f'<ellipse id="flat-{name}-ground-shadow" data-part="ground-shadow" cx="{shadow_x:.3f}" cy="{surface_y}" '
                  f'rx="{max(12, width * .64) + clearance * .56:.3f}" ry="{max(10, width * .10) + clearance * .22:.3f}" '
                  f'opacity="{shadow_opacity:.3f}" fill="url(#{shadow_id})" filter="url(#{shadow_filter})"/></g>')
        elevation = f'<g id="flat-{name}-elevation" data-part="elevation" transform="translate(0 {elevation_y})">'
        svg = svg.replace(f'<g id="flat-{name}-character"', shadow + elevation + f'<g id="flat-{name}-character"')
        wind = (f'<g id="flat-{name}-vortex-wind" data-part="vortex-wind" opacity="0" '
                f'clip-path="url(#flat-{name}-vortex-clip)" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round">'
                + ''.join(f'<path id="flat-{name}-vortex-band-{i}" data-part="vortex-band-{i}" d="" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>' for i in range(3)) + '</g>')
        svg = svg.replace(f'<g id="flat-{name}-face"', material_surface + wind + f'<g id="flat-{name}-face"')
        svg = svg.replace('fill="#e44c9b"', f'fill="{color}"')
        for part in ['character', 'body', 'face', 'eye-clip-shape', 'eye-left', 'eye-right', 'smile']:
            svg = svg.replace(f'id="flat-{name}-{part}"',
                              f'id="flat-{name}-{part}" data-part="{part}"')
        svg = svg.replace('data-part="body"', f'data-part="body" style="--felt-filter: url(#flat-{name}-felt)"')
        cx, cy = FACE_CENTER
        svg = svg.replace('data-part="face"', f'data-part="face" transform="translate({cx} {cy}) scale({FACE_SCALE}) translate({-cx} {-cy})"')
        # Keep the eye mask aligned with the body while the features grow inside it.
        svg = svg.replace('data-part="eye-clip-shape"', f'data-part="eye-clip-shape" transform="translate({cx} {cy}) scale({1 / FACE_SCALE}) translate({-cx} {-cy})"')
        for part in ['body', 'eye-clip-shape']:
            svg, found = re.subn(
                r'(<path id="flat-' + name + '-' + part + r'"[^>]*\bd=")[^"]*(")',
                lambda match: match[1] + curve(points) + ''.join(curve(hole) for hole in holes) + match[2], svg)
            assert found == 1
            svg = svg.replace(f'data-part="{part}"', f'data-part="{part}" fill-rule="evenodd" clip-rule="evenodd"')
        extra_paths = '\n'.join(
            f'      <path id="flat-{name}-{part}" data-part="{part}" d="" fill="#19151d" opacity="0"'
            + (' fill-rule="evenodd"' if part == 'halo' else '') + '/>' for part in FACE_PARTS)
        svg, found = re.subn(r'(<path id="flat-' + name + r'-smile"[^>]+/>)',
                             lambda match: match[1] + '\n' + extra_paths, svg)
        assert found == 1
        hat_defs, hat = santa_hat(points, name)
        svg = svg.replace('</defs>', hat_defs + '</defs>')
        # Paint the hat above the material and face, inside the moving character.
        svg = svg.replace('  </g>\n</svg>', hat + '  </g>\n</svg>')
        page = (f'<g id="flat-{name}-reading-page" data-part="reading-page" class="reading-page" display="none" opacity="0" '
                'aria-hidden="true" pointer-events="none" transform="translate(286 248)">'
                '<path class="reading-sheet" d="M12 0 H58 Q60 0 62 2 L82 22 Q84 24 84 27 V88 Q84 100 72 100 H12 Q0 100 0 88 V12 Q0 0 12 0Z"/>'
                '<path class="reading-fold" d="M60 1 V17 Q60 24 67 24 H83"/>'
                '<path class="reading-ink" d="M16 28 H62 M16 49 H62 M16 70 H62"/>'
                '</g>')
        blueprint_stages = [
            [('M20 33 H82', 62), ('M82 33 V82', 49), ('M82 82 H20', 62), ('M20 82 V33', 49)],
            [('M47 33 V55', 22), ('M47 55 H82', 35), ('M20 62 H47', 27), ('M47 62 V82', 20)],
            [('M20 94 H82', 62), ('M20 90 V98', 8), ('M82 90 V98', 8)],
        ]
        blueprint_lines = []
        for stage, strokes in enumerate(blueprint_stages):
            offset, total = 0, sum(length for _, length in strokes)
            for path, length in strokes:
                i = len(blueprint_lines)
                blueprint_lines.append(
                    f'<path id="flat-{name}-blueprint-line-{i}" data-part="blueprint-line-{i}" '
                    f'data-blueprint-stage="{stage}" data-blueprint-offset="{offset}" data-blueprint-total="{total}" '
                    f'class="blueprint-ink blueprint-stage-{stage}" stroke-dasharray="{length}" '
                    f'stroke-dashoffset="{length}" opacity="0" d="{path}"/>')
                offset += length
        blueprint = (f'<g id="flat-{name}-building-prop" data-part="building-prop" display="none" opacity="0" aria-hidden="true" pointer-events="none">'
                     '<path class="blueprint-sheet" d="M12 0 H92 Q104 0 104 12 V92 Q104 104 92 104 H12 Q0 104 0 92 V12 Q0 0 12 0Z"/>'
                     '<path class="blueprint-grid" d="M26 20 V92 M44 20 V92 M62 20 V92 M80 20 V92 M12 38 H92 M12 56 H92 M12 74 H92 M12 92 H92"/>'
                     '<path class="blueprint-heading" d="M14 13 H43 M14 19 H31"/>'
                     + ''.join(blueprint_lines)
                     + '</g>')
        editor = (f'<g id="flat-{name}-coding-prop" data-part="coding-prop" display="none" opacity="0" aria-hidden="true" pointer-events="none">'
                  '<path class="code-sheet" d="M12 0 H100 Q112 0 112 12 V92 Q112 104 100 104 H12 Q0 104 0 92 V12 Q0 0 12 0Z"/>'
                  '<path class="code-accent" d="M26 13 L15 24 L26 35 M45 13 L56 24 L45 35 M38 12 L32 36"/>'
                  + ''.join(f'<path id="flat-{name}-code-line-{i}" data-part="code-line-{i}" class="code-ink" d=""/>' for i in range(3))
                  + f'<path id="flat-{name}-code-cursor" data-part="code-cursor" class="code-cursor" d=""/></g>')
        gear_vertices = [[50 + radius * math.cos((tooth + offset) * math.tau / 8),
                          50 + radius * math.sin((tooth + offset) * math.tau / 8)]
                         for tooth in range(8)
                         for offset, radius in [(-.44, 33), (-.25, 45), (.25, 45), (.44, 33)]]
        gear_path = curve(rounded_polygon(gear_vertices, .18))
        tool = (f'<g id="flat-{name}-tools-prop" data-part="tools-prop" display="none" opacity="0" aria-hidden="true" pointer-events="none">'
                f'<g id="flat-{name}-tool-gear" data-part="tool-gear">'
                f'<path class="task-gear" fill-rule="evenodd" d="{gear_path} '
                'M67 50 A17 17 0 1 1 33 50 A17 17 0 1 1 67 50Z"/>'
                '</g></g>')
        svg = svg.replace('</svg>', page + blueprint + editor + tool + '</g></svg>')
        avatars.append(f'    <div class="flat-avatar" data-avatar-color="{color}"><div class="flat-stage">{svg}</div>'
                       f'<div class="flat-label">{label}</div></div>')
    return ('<div id="flat-avatar-demo" data-texture="satin">\n  <div class="flat-avatar-viewport"><div class="flat-avatars">\n'
            + '\n'.join(avatars)
            + '\n  </div></div>\n  <div class="flat-action-rows">\n'
            + '  <div class="flat-controls" role="group" aria-label="Avatar arrangement">\n'
            + '    <button type="button" data-avatar-huddle aria-pressed="false">Huddle</button>\n'
            + '  </div>\n'
            + '  <div class="flat-body-action-scroll"><div class="flat-body-actions" role="group" aria-label="Movement actions for all avatars">\n'
            + '\n'.join(f'    <button type="button" data-flat-action="{action}">{label}</button>'
                        for action, label in [('enter-up', 'Enter up'), ('jump', 'Jump'), ('bounce', 'Bounce'),
                                              ('lean', 'Lean in'),
                                              ('hop-return', 'Hop back &amp; return'), ('shuffle', 'Shuffle'),
                                              ('jump-spin', 'Jump &amp; Spin'),
                                              ('vertical-spin', 'Vertical spin')])
            + '\n  <div class="flat-inline-controls" role="group" aria-label="Task activities for all avatars">\n'
            + '\n'.join(f'    <button type="button" data-flat-activity="{key}" aria-pressed="false">{label}</button>' for key, label in [('building', 'Planning'), ('reading', 'Reading'), ('coding', 'Writing code'), ('tools', 'Using tools')])
            + '\n  </div>\n    <button type="button" data-flat-action="random">Random</button>\n  </div></div>\n'
            + '  <div class="flat-face-action-scroll"><div class="flat-face-actions" role="group" aria-label="Facial actions for all avatars">\n'
            + '    <button type="button" data-flat-action="look">Look</button>\n'
            + '\n'.join(f'    <button type="button" data-flat-expression="{expression}" aria-pressed="false">{expression.title()}</button>'
                        for expression in EXPRESSIONS)
            + '\n  </div></div>\n  <div class="flat-costume-action-scroll"><div class="flat-appearance-actions"><div class="flat-costume-actions" role="group" aria-label="Costumes for all avatars">\n'
            + '    <span>Costumes</span>\n'
            + '\n'.join(f'    <button type="button" data-flat-costume="{key}" aria-pressed="false">{label}</button>' for key, label in COSTUMES)
            + '\n  </div><div class="flat-eye-controls"><span>Eyes</span><div class="segmented-control" role="radiogroup" aria-label="Eyes">\n'
            + '\n'.join(f'    <button type="button" role="radio" data-avatar-eyes="{key}" aria-label="{label}" aria-checked="{str(key == "dark").lower()}" tabindex="{0 if key == "dark" else -1}">{label}</button>' for key, label in EYE_STYLES)
            + '\n  </div></div></div></div>\n  <div class="flat-size-row">\n'
            + '    <span>Size</span><div class="size-segments segmented-control" role="radiogroup" aria-label="Avatar size in pixels">\n'
            + '\n'.join(f'      <button type="button" role="radio" data-avatar-size="{size}" aria-label="{size} pixels" aria-checked="{str(size == 96).lower()}" tabindex="{0 if size == 96 else -1}">{size}</button>'
                        for size in [40, 48, 64, 80, 96, 112, 128, 144, 160])
            + '\n    </div>\n  </div>\n  <div class="flat-texture-row">\n'
            + '    <span>Texture</span><div class="texture-segments segmented-control" role="radiogroup" aria-label="Avatar texture">\n'
            + '\n'.join(f'      <button type="button" role="radio" data-avatar-texture="{texture}" aria-label="{texture.title()} texture" aria-checked="{str(texture == "satin").lower()}" tabindex="{0 if texture == "satin" else -1}">{texture.title()}</button>'
                        for texture in ['flat', 'felt', 'satin', 'ghostly'])
            + '\n    </div>\n  </div>\n  </div>\n</div>\n')


if __name__ == '__main__':
    (FOLDER / 'avatar.html').write_text(build_markup())
