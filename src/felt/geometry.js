// A separate, soft-brush interpretation of the canonical Flat 2D contours.
// Canonical paths, material definitions and the original cast stay untouched.
const cache = new WeakMap();
const round = value => Number(value.toFixed(3));

function resample(contour, count = 320) {
  const lengths = [0];
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i], b = contour[(i + 1) % contour.length];
    lengths.push(lengths[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const perimeter = lengths.at(-1);
  let edge = 0;
  return { perimeter, points: Array.from({ length: count }, (_, i) => {
    const distance = perimeter * i / count;
    while (lengths[edge + 1] < distance) edge++;
    const a = contour[edge], b = contour[(edge + 1) % contour.length];
    const t = (distance - lengths[edge]) / (lengths[edge + 1] - lengths[edge] || 1);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }) };
}

function soften(contour, radius) {
  const { points, perimeter } = resample(contour);
  const sigma = radius * points.length / perimeter;
  const span = Math.ceil(sigma * 3);
  const weights = Array.from({ length: span * 2 + 1 }, (_, i) => Math.exp(-0.5 * ((i - span) / sigma) ** 2));
  const total = weights.reduce((a, b) => a + b, 0);
  return points.map((_, index) => [0, 1].map(axis => weights.reduce((sum, weight, i) =>
    sum + points[(index + i - span + points.length) % points.length][axis] * weight, 0) / total));
}

export function contourPath(points) {
  let d = `M${points[0].map(round).join(' ')}`;
  for (let i = 0; i < points.length; i++) {
    const a = points[(i + points.length - 1) % points.length], b = points[i];
    const c = points[(i + 1) % points.length], e = points[(i + 2) % points.length];
    d += `C${round(b[0] + (c[0] - a[0]) / 6)} ${round(b[1] + (c[1] - a[1]) / 6)} ` +
      `${round(c[0] - (e[0] - b[0]) / 6)} ${round(c[1] - (e[1] - b[1]) / 6)} ${c.map(round).join(' ')}`;
  }
  return `${d}Z`;
}

export function feltGeometry(avatar) {
  if (cache.has(avatar)) return cache.get(avatar);
  const outer = JSON.parse(avatar.svg.match(/data-points="([^"]+)"/)[1]);
  const holes = JSON.parse(avatar.svg.match(/data-holes="([^"]+)"/)?.[1] || '[]');
  // Radius is measured along the contour, so little notches and broad lobes
  // receive the same rounded-brush treatment regardless of source point count.
  const points = soften(outer, 11);
  const openings = holes.map(hole => soften(hole, 4));
  const left = Math.min(...points.map(p => p[0])), right = Math.max(...points.map(p => p[0]));
  const top = Math.min(...points.map(p => p[1])), bottom = Math.max(...points.map(p => p[1]));
  // Triangular faces sit slightly below the narrow crown; Ziggy's asymmetric
  // right edge also needs a small left offset for the full orbital eye sweep.
  const faceOffset = avatar.id === 'rounded-triangle' ? [0, 14] : avatar.id === 'asymmetric-triangle' ? [-14, 12] : [0, 0];
  const result = { points, openings, faceOffset, path: [points, ...openings].map(contourPath).join(''),
    center: [(left + right) / 2, (top + bottom) / 2], bounds: { left, right, top, bottom } };
  cache.set(avatar, result);
  return result;
}

export function feltColor(hex, amount) {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return '#' + channels.map(value => Math.round(amount >= 0 ? value + (255 - value) * amount : value * (1 + amount))
    .toString(16).padStart(2, '0')).join('');
}

// Retain each character's hue while lifting and quieting it for dyed fleece.
// This palette belongs only to the separate Felt study, never the source cast.
export function feltPastelColor(hex) {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const gray = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  return '#' + channels.map(value => {
    const muted = gray + (value - gray) * 0.96;
    return Math.round(muted + (255 - muted) * 0.31).toString(16).padStart(2, '0');
  }).join('');
}

// Stable, short, irregular fibers; no shimmering noise animation or tiled seams.
export function feltFibers(seed) {
  let state = seed + 1;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const paths = ['', ''];
  for (let i = 0; i < 440; i++) {
    const x = random() * 64, y = random() * 64, angle = random() * Math.PI * 2, length = 0.9 + random() * 2.4;
    const dx = Math.cos(angle) * length, dy = Math.sin(angle) * length;
    // Wrap the tile's fibers so a seam never becomes a visible straight line.
    for (const ox of [-64, 0, 64]) for (const oy of [-64, 0, 64]) {
      if (Math.max(x + ox, x + ox + dx) < 0 || Math.min(x + ox, x + ox + dx) > 64 ||
          Math.max(y + oy, y + oy + dy) < 0 || Math.min(y + oy, y + oy + dy) > 64) continue;
      paths[i % 2] += `M${round(x + ox)} ${round(y + oy)}l${round(dx)} ${round(dy)}`;
    }
  }
  return paths;
}

export function feltEdgeFibers(geometry, seed) {
  let state = seed + 413;
  const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  const paths = ['', ''];
  for (const contour of [geometry.points, ...geometry.openings]) {
    const area = contour.reduce((sum, p, i) => {
      const next = contour[(i + 1) % contour.length];
      return sum + p[0] * next[1] - next[0] * p[1];
    }, 0);
    const inward = contour !== geometry.points ? -1 : 1;
    for (let i = 0; i < 1900; i++) {
      const progress = random() * contour.length, index = Math.floor(progress), t = progress - index;
      const a = contour[index], b = contour[(index + 1) % contour.length];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const direction = (area > 0 ? 1 : -1) * inward;
      const nx = (b[1] - a[1]) / length * direction, ny = -(b[0] - a[0]) / length * direction;
      const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      // Nearby strands share a soft tuft direction; irregular curved tips keep
      // the longer fur from reading as a uniform spiky stroke around the body.
      const tuft = Math.sin(progress * 0.15 + seed) * 0.7 + Math.sin(progress * 0.043) * 0.3;
      const aperture = contour !== geometry.points;
      const pile = (4 + random() ** 1.6 * 11 + (random() > 0.96 ? 4 : 0)) * (aperture ? 0.20 : 1);
      const sway = tuft * pile * 1.35 + (random() - 0.5) * pile * 0.25;
      const root = 2 + random() * 4;
      const tipX = x + nx * pile - ny * sway, tipY = y + ny * pile + nx * sway;
      const controlX = x + nx * pile * 0.55 - ny * sway * 0.10;
      const controlY = y + ny * pile * 0.55 + nx * sway * 0.10;
      const lit = nx * -0.707 + ny * -0.707 > 0;
      paths[lit ? 0 : 1] += `M${round(x - nx * root)} ${round(y - ny * root)}Q${round(controlX)} ${round(controlY)} ${round(tipX)} ${round(tipY)}`;
    }
  }
  return paths;
}
