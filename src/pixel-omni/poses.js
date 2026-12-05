// Pure, whole-pixel action artwork shared by live transitions and exports.
const readings = new WeakMap(), routes = new WeakMap();
export const READING_COLORS = Object.freeze({ _paper: '#FFF5DF', _crease: '#DFCFB1', _line: '#97836A', _gold: '#EAAF3D', _success: '#64B987' });

export function defaultPixelFrame(identity, art) {
  return { tile: art.tile, colors: { ...identity.colors, ...READING_COLORS }, pixels: art.cells.flatMap((role, index) =>
    role === '.' ? [] : [{ x: index % art.n + art.pad, y: Math.floor(index / art.n) + art.pad, role }]) };
}

export function readingPixelFrame(identity, art) {
  let palettes = readings.get(art);
  if (!palettes) readings.set(art, palettes = new WeakMap());
  if (palettes.has(identity.colors)) return palettes.get(identity.colors);
  const initial = defaultPixelFrame(identity, art), pixels = new Map();
  const flat = Boolean(art.layers), base = flat ? 'b' : 'B', outline = flat ? 'o' : 'O';
  const shade = flat ? 'd' : 'D', ink = flat ? 'i' : 'E';
  const put = (x, y, role) => {
    if (x >= 0 && x < art.tile && y >= 0 && y < art.tile) pixels.set(`${x}:${y}`, { x, y, role });
  };
  const rect = (role, x0, y0, x1, y1) => {
    const left = art.pad + Math.round(x0 * art.n / 16), top = art.pad + Math.round(y0 * art.n / 16);
    const right = Math.max(left + 1, art.pad + Math.round((x1 + 1) * art.n / 16));
    const bottom = Math.max(top + 1, art.pad + Math.round((y1 + 1) * art.n / 16));
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) put(x, y, role);
  };
  // Center the upright page. Action scenes contain only their working objects.
  rect(outline,4,1,8,1);rect(outline,4,2,9,2);rect(outline,4,3,10,3);rect(outline,4,4,11,14);
  rect('_paper',5,2,7,3);rect('_paper',5,4,10,13);
  rect('_crease',8,2,8,2);rect('_crease',8,3,9,3);rect('_crease',8,4,10,4);
  rect(outline,6,6,9,6);rect('_line',6,9,9,9);rect('_line',6,12,8,12);
  const reading = { tile: art.tile, colors: initial.colors, pixels: [...pixels.values()], initial };
  palettes.set(identity.colors, reading);
  return reading;
}

export function pixelFramePaths(frame) {
  const cells = Array(frame.tile * frame.tile).fill('.'), paths = {};
  for (const { x, y, role } of frame.pixels) cells[y * frame.tile + x] = role;
  for (let y = 0; y < frame.tile; y++) for (let x = 0; x < frame.tile;) {
    const role = cells[y * frame.tile + x], start = x;
    while (x < frame.tile && cells[y * frame.tile + x] === role) x++;
    if (role !== '.') paths[role] = (paths[role] || '') + `M${start} ${y}h${x - start}v1h-${x - start}Z`;
  }
  return paths;
}

function readingRoutes(reading) {
  if (routes.has(reading)) return routes.get(reading);
  const source = reading.initial.pixels, target = reading.pixels;
  const available = new Set(source.map((_, i) => i)), result = [];
  function closest(point, points, candidates) {
    let best = 0, distance = Infinity;
    for (const index of candidates) {
      const other = points[index];
      const score = Math.abs(point.x - other.x) + Math.abs(point.y - other.y) + (point.role === other.role ? 0 : 3);
      if (score < distance) { best = index; distance = score; }
    }
    return best;
  }
  const allSource = source.map((_, i) => i), allTarget = target.map((_, i) => i);
  for (const to of target) {
    const index = closest(to, source, available.size ? available : allSource);
    available.delete(index); result.push({ from: source[index], to });
  }
  for (const index of available) result.push({ from: source[index], to: target[closest(source[index], target, allTarget)] });
  routes.set(reading, result);
  return result;
}

export function transitionPixelFrame(reading, progress) {
  if (progress <= 0) return reading.initial;
  if (progress >= 1) return reading;
  const pixels = new Map();
  // Source roles can still be visible before a handoff, including on return.
  const colors = { ...reading.initial.colors, ...reading.colors };
  const dark = reading.returnLight ? new Set(Object.entries(colors).filter(([,color]) => {
    const rgb = parseInt(color.slice(1),16);
    return ((rgb>>16)*.2126+((rgb>>8)&255)*.7152+(rgb&255)*.0722)/255 < .45;
  }).map(([role])=>role)) : null;
  for (const { from, to } of readingRoutes(reading)) {
    const delay = from.y / reading.tile * .14;
    const local = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
    const ease = local * local * (3 - 2 * local);
    const x = Math.round(from.x + (to.x - from.x) * ease);
    const y = Math.max(0, Math.min(reading.tile - 1, Math.round(from.y + (to.y - from.y) * ease - .7 * Math.sin(Math.PI * local))));
    let role = local < .5 ? from.role : to.role;
    if (dark) {
      const release = .04 + ((from.x + from.y * 7) % 4) * .02;
      const settled = local >= .72 && x === to.x && y === to.y;
      // Retire the object's dark edges early; reveal avatar ink after landing.
      if (local < .5 && local > release && dark.has(from.role)) role = reading.returnLight;
      if (local >= .5 && !settled && dark.has(to.role)) role = reading.returnLight;
    }
    pixels.set(`${x}:${y}`, { x, y, role });
  }
  return { tile: reading.tile, colors, pixels: [...pixels.values()] };
}
