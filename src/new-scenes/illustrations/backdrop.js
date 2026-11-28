/** A distinct organic silhouette per scene, stable across every render and theme. */
export function sceneBackdrop(scene) {
  let seed = 2166136261;
  for (const character of scene) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const count = 7 + Math.floor(random() * 3), phase = random() * Math.PI * 2;
  const points = Array.from({ length: count }, (_, index) => {
    const angle = phase + (index + (random() - .5) * .2) * Math.PI * 2 / count;
    const radius = .82 + random() * .28;
    return [200 + Math.cos(angle) * 152 * radius, 214 + Math.sin(angle) * 125 * radius];
  });
  const at = index => points[(index + count) % count];
  const format = point => point.map(value => value.toFixed(1)).join(' ');
  let outline = `M${format(points[0])}`;
  for (let index = 0; index < count; index++) {
    const [previous, from, to, next] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    const first = from.map((value, axis) => value + (to[axis] - previous[axis]) / 6);
    const second = to.map((value, axis) => value - (next[axis] - from[axis]) / 6);
    outline += `C${format(first)} ${format(second)} ${format(to)}`;
  }
  return outline + 'Z';
}
