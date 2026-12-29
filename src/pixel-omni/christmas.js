import { pixelLoopStep } from './loop-timing.js';

// Crown-mounted pixel accessory. Use the live portrait fit, without resizing
// or repainting the avatar underneath it.
export const CHRISTMAS_COLORS = Object.freeze({
  _santaRed: '#D91F35', _santaShade: '#A9182D',
  _santaWhite: '#FFFCF8', _santaTrim: '#D5DEE2', _santaPomEdge: '#A5AEB9',
});

const capRows = [
  [0.43, 0.61], [0.29, 0.77], [0.17, 0.89], [0.12, 0.91], [0.08, 0.88],
  [0.06, 0.84], [0.02, 0.82], [0.02, 0.85], [0, 0.89], [0.04, 0.96],
];
const floppyTips = {
  rest: { rows: ['rrrr....', 'rrrrr...', '.rrrrr..', '..rrrss.', '....rss.', '......s.'], pom: [7, 6] },
  nudge: { rows: ['rrrrr....', 'rrrrrrr..', '.rrrrrrr.', '..rrrrss.', '.....sss.'], pom: [8, 5] },
  flick: { rows: ['rrrrrr...', 'rrrrrrrr.', '.rrrrrrs.', '..rrrrss.', '......s..'], pom: [8, 4] },
  dip: { rows: ['rrrr...', 'rrrrr..', '.rrrrr.', '..rrrrr', '...rrrs', '.....ss', '......s'], pom: [6, 7] },
};
const pomPom = ['..tt..', '.twwt.', 'twwwwe', 'twwwwe', '.ewwe.', '..ee..'];
const hatInk = {
  r: '_santaRed', s: '_santaShade', w: '_santaWhite', t: '_santaTrim', e: '_santaPomEdge',
};
const nativeHats = new WeakMap();
const flickPoses = ['rest', 'nudge', 'flick', 'nudge', 'rest', 'dip', 'rest'];

export function christmasFlickPose(elapsed) {
  return flickPoses[pixelLoopStep(elapsed, 85, flickPoses.length)];
}

export function christmas32PixelFrame(art, pose) {
  if (!nativeHats.has(art)) nativeHats.set(art, drawNativeHats(art));
  const frames = nativeHats.get(art);
  return frames.get(pose) ?? frames.get('rest');
}

function drawNativeHats(art) {
  const { n, pad, tile } = art;
  const { scale, x, y, widthScale = 1 } = art.placement ?? { scale: 1, x: 0, y: 0 };
  const body = art.layers?.find(layer => layer.id === 'body')?.cells ?? art.cells;
  const points = body.flatMap((cell, index) => cell === '.' ? [] : [{ x: index % n + pad, y: Math.floor(index / n) + pad }])
    .concat(art.overflow ?? []);
  const frames = new Map();
  if (!points.length) return frames.set('rest', { tile, colors: CHRISTMAS_COLORS, pixels: [] });

  const left = Math.min(...points.map(point => point.x)) * scale * widthScale + x;
  const right = (Math.max(...points.map(point => point.x)) + 1) * scale * widthScale + x;
  const top = Math.min(...points.map(point => point.y)) * scale + y;
  const bottom = (Math.max(...points.map(point => point.y)) + 1) * scale + y;
  const eyes = art.layers
    ? art.layers.filter(layer => layer.id.startsWith('eye-')).flatMap(layer =>
      layer.cells.flatMap((cell, index) => cell === '.' ? [] : [Math.floor(index / n) + pad]))
    : art.cells.flatMap((cell, index) => cell === 'E' ? [Math.floor(index / n) + pad] : []);
  const eyeTop = eyes.length ? Math.min(...eyes) * scale + y : bottom;
  const closedEyes = eyes.length > 0 && Math.max(...eyes) - Math.min(...eyes) < 2;
  const faceCeiling = Math.floor(eyeTop - (closedEyes ? 2 * scale : 0));

  const width = Math.max(12, Math.min(18, Math.round((right - left) * .57)));
  const brimX = Math.max(1, Math.min(tile - width - 7, Math.round((left + right - width) / 2)));
  const brimY = Math.max(5, Math.min(Math.round(top + (bottom - top) * .17) + 2, Math.floor(eyeTop) - 3));
  const capHeight = Math.min(brimY - 1, Math.round(width * .55) + 2);
  const capTop = brimY - capHeight;
  const tipX = brimX + Math.round(width * .69);
  const tipY = capTop + 1;
  const drop = Math.max(0, Math.min(2, faceCeiling - brimY - 3));

  for (const [name, tip] of Object.entries(floppyTips)) {
    const cells = new Map();
    function put(x, row, ink) {
      const y = row + drop;
      if (x >= 0 && x < tile && y >= 0 && y < tile) cells.set(y * tile + x, { x, y, role: hatInk[ink] });
    }
    function stamp(rows, x, y) {
      rows.forEach((row, dy) => [...row].forEach((ink, dx) => {
        if (ink !== '.') put(x + dx, y + dy, ink);
      }));
    }

    stamp(tip.rows, tipX, tipY);
    for (let row = 0; row < capHeight; row++) {
      const [start, end] = capRows[Math.round(row * (capRows.length - 1) / (capHeight - 1))];
      const flare = row >= capHeight - 2 ? 1 : 0;
      const first = Math.round((width - 1) * start) - flare;
      const last = Math.round((width - 1) * end) + flare;
      for (let column = first; column <= last; column++) {
        const fold = column >= last - 1 && row >= 3;
        put(brimX + column, capTop + row, fold || row === capHeight - 1 ? 's' : 'r');
      }
    }
    stamp(pomPom, tipX + tip.pom[0] - 3, tipY + tip.pom[1] - 3);
    for (let row = 0; row < 3; row++) {
      const first = row === 1 ? -1 : 0;
      const last = width - first - 1;
      for (let column = first; column <= last; column++) {
        const corner = column === first || column === last;
        put(brimX + column, brimY + row, row === 2 ? 'e' : corner ? 't' : 'w');
      }
    }
    frames.set(name, { tile, colors: CHRISTMAS_COLORS, pixels: [...cells.values()] });
  }
  return frames;
}

export function christmasPixelFrame(identity, art) {
  const points = art.cells.flatMap((role, i) => role === '.' ? [] : [{
    x: i % art.n + art.pad, y: Math.floor(i / art.n) + art.pad,
  }]).concat(art.overflow || []);
  if (!points.length) return {tile: art.tile, colors: {...identity.colors, ...CHRISTMAS_COLORS}, pixels: []};
  const p = art.placement || {x: 0, y: 0, scale: 1};
  const sx = p.scale * (p.widthScale ?? 1);
  const left = Math.min(...points.map(v => v.x)) * sx + p.x;
  const right = (Math.max(...points.map(v => v.x)) + 1) * sx + p.x;
  const top = Math.min(...points.map(v => v.y)) * p.scale + p.y;
  const bottom = (Math.max(...points.map(v => v.y)) + 1) * p.scale + p.y;
  const eyes = art.layers
    ? art.layers.filter(layer => ['eye-left', 'eye-right'].includes(layer.id)).flatMap(layer =>
      layer.cells.flatMap((role, i) => role === '.' ? [] : [Math.floor(i / art.n) + art.pad]))
    : art.cells.flatMap((role, i) => role === 'E' ? [Math.floor(i / art.n) + art.pad] : []);
  const eyeTop = eyes.length ? Math.min(...eyes) * p.scale + p.y : bottom;
  const width = Math.max(6, Math.min(Math.floor(art.tile * .64), Math.round((right - left) * .65)));
  const brimHeight = art.tile >= 16 ? 2 : 1;
  const brimY = Math.max(3, Math.min(Math.round(top + (bottom - top) * .22), Math.floor(eyeTop) - brimHeight));
  const capHeight = Math.min(brimY, Math.max(3, Math.round(width * .65)));
  const pomSize = art.tile >= 16 ? 4 : 3;
  const x = Math.max(1, Math.min(art.tile - width - pomSize + 1, Math.round((left + right - width) / 2)));
  const y = brimY - capHeight, pixels = new Map();
  const put = (px, py, role) => pixels.set(`${px}:${py}`, {x: px, y: py, role});
  // Rounded leaning crown with a drooping right tip. Broad color areas remain
  // legible at32px; no decorative texture or tiny stitches.
  for (let row = 0; row < capHeight; row++) {
    const t = row / (capHeight - 1);
    const start = Math.max(1, Math.round(width * .4 * (1 - t) ** 1.5));
    const end = Math.min(width - 2, Math.round(width * (.6 + .25 * Math.sin(t * Math.PI / 2))));
    for (let col = start; col <= end; col++) put(x + col, y + row,
      col === end && row > 0 ? '_santaShade' : '_santaRed');
  }
  for (let row = 0; row < brimHeight; row++) {
    const inset = 1;
    for (let col = inset; col < width - inset; col++) put(x + col, brimY + row,
      row ? '_santaTrim' : '_santaWhite');
  }
  const pomY = Math.max(y, brimY - pomSize);
  // The cap bends into a connected fluffy ball. Its darker silhouette keeps
  // the white center visible on light backgrounds, rather than a stray dot.
  for (let row = Math.max(y + 1, pomY); row <= pomY + 1; row++)
    put(x + width - 2, row, '_santaRed');
  const pom = pomSize === 4 ? ['.ee.', 'ewwe', 'ewwe', '.ee.'] : ['.w.', 'wwe', '.e.'];
  pom.forEach((line, row) => [...line].forEach((cell, col) => {
    if (cell !== '.') put(x + width - 1 + col, pomY + row,
      cell === 'w' ? '_santaWhite' : '_santaPomEdge');
  }));
  return {tile: art.tile, colors: {...identity.colors, ...CHRISTMAS_COLORS}, pixels: [...pixels.values()]};
}
