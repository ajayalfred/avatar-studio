export const ORGANIC_BACKDROP_STOPS = [
  { offset: '0%', opacity: 0.01 },
  { offset: '55%', opacity: 0.03 },
  { offset: '100%', opacity: 0.08 },
];

/** A distinct organic silhouette per key, stable across renders and themes. */
export function organicBlobPath(key, centerX, centerY, radiusX, radiusY, { maxExtent, variation = 0 } = {}) {
  let seed = 2166136261;
  for (const character of key) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const count = 7 + Math.floor(random() * 3), phase = random() * Math.PI * 2;
  // Broad curves survive blurring and give each glow a different silhouette.
  const oval = variation ? variation * (.2 + .6 * random()) : 0;
  const lobePhase = variation ? random() * Math.PI * 2 : 0;
  const points = Array.from({ length: count }, (_, index) => {
    const angle = phase + (index + (random() - .5) * .2) * Math.PI * 2 / count;
    const radius = .82 + random() * .28 + oval * Math.cos(2 * (angle - phase))
      + (variation - oval) * Math.cos(3 * (angle - lobePhase));
    return [centerX + Math.cos(angle) * radiusX * radius, centerY + Math.sin(angle) * radiusY * radius];
  });
  const at = index => points[(index + count) % count];
  const segments = points.map((_, index) => {
    const [previous, from, to, next] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    const first = from.map((value, axis) => value + (to[axis] - previous[axis]) / 6);
    const second = to.map((value, axis) => value - (next[axis] - from[axis]) / 6);
    return [first, second, to];
  });
  const center = [centerX, centerY];
  // Bézier curves stay inside the bounds of their control points.
  const controls = maxExtent === undefined ? [] : segments.flat();
  const scale = center.map((value, axis) => maxExtent === undefined ? 1 :
    Math.min(1, maxExtent / Math.max(...controls.map(point => Math.abs(point[axis] - value)))));
  const format = point => point.map((value, axis) => {
    const coordinate = scale[axis] === 1 ? value : center[axis] + (value - center[axis]) * scale[axis];
    return coordinate.toFixed(1);
  }).join(' ');
  return `M${format(points[0])}` + segments.map(segment => `C${segment.map(format).join(' ')}`).join('') + 'Z';
}
