import { focusedEye32, resizeFaceGlyph, roundEye32, stampFaceGlyph } from './portrait-32.js';

const slit = ['iiiiii'];
const squeeze = ['i....', 'iii..', '..iii', 'iii..', 'i....'];
const mirror = rows => rows.map(row => [...row].reverse().join(''));
const line = ['iiii'];
const softBreath = ['.ii.', 'iiii', '.ii.'];

const expressions = {
  laughing: { eye: squeeze, right: mirror(squeeze), lower: 1, raise: [0, 0, 1, 1, 1, 0, 0, 0],
    mouth: ['iiiiiiiiii', 'iwwwwwwwwi', 'iiiiiiiiii', '.iiiiiiii.', '.iiiiiiii.', '..iiiiii..'],
    shortMouth: ['iiiiiiiiii', 'iwwwwwwwwi', '.iiiiiiii.', '.iiiiiiii.', '..iiiiii..'], cheeks: true },
  searching: { eye: roundEye32, look: [0, -1, -2, -2, -1, 0, 2, 2], mouth: line },
  reading: { eye: roundEye32, look: [-1, 0, 1, 2, -1, 0, 1, 2], lower: 2,
    raise: [1, 1, 1, 1, 0, 0, 0, 0], mouth: ['.ii.', 'iiii'] },
  focused: { eye: focusedEye32, mouth: line },
  sleeping: { eye: slit, lower: 1, mouth: softBreath, shortMouth: ['.ii.'] },
};

export function isAgentExpression(emotion) {
  return Object.hasOwn(expressions, emotion);
}

// Leave one pixel between a moving eye and the mouth or its paired eye.
function clears(pixel, others) {
  return others.every(other => Math.max(Math.abs(pixel.x - other.x), Math.abs(pixel.y - other.y)) > 1);
}

function fitEye(rows, eye, dx, dy, widthLimit, scale, face, fits) {
  const width = Math.min(widthLimit, Math.max(1, Math.round(rows[0].length * scale)));
  const height = Math.max(1, Math.round(rows.length * scale));
  function fitWidth(w, offsets) {
    const resized = resizeFaceGlyph(rows, w, Math.max(1, Math.round(height * w / width)));
    for (const [x, y] of offsets) {
      const pixels = stampFaceGlyph(resized, Math.round(eye.cx - w / 2) + x,
        Math.round(eye.cy - resized.length / 2) + y, face.ink, face.flat ? 'w' : 'W');
      if (pixels.length && pixels.every(fits)) return pixels;
    }
    return undefined;
  }
  for (let w = width; w >= Math.max(1, width - 1); w--) {
    const pixels = fitWidth(w, [[dx, dy], [0, dy]]);
    if (pixels) return pixels;
  }
  for (let w = width; w > 0; w--) {
    const pixels = fitWidth(w, [[dx, dy - 1], [dx, dy + 1], [0, 0]]);
    if (pixels) return pixels;
  }
  return [];
}

export function addExpressionCheeks(art, eyes, grid) {
  if (eyes.length !== 2) return;
  const scale = art.n / 32;
  for (const [side, eye] of eyes.entries()) {
    const x = Math.floor(eye.cx + (side ? 3 : -3) * scale);
    const y = Math.round(eye.cy + 4 * scale);
    for (let offset = 0; offset < Math.max(1, Math.round(2 * scale)); offset++) {
      const px = x + (side ? offset : -offset);
      const i = y * art.n + px;
      if (px >= 0 && px < art.n && ['b', 'B'].includes(grid[i])) grid[i] = art.layers ? 'p' : 'P';
    }
  }
}

export function paintAgentExpression(art, face, emotion, step, closed, grid, inside) {
  const { eyes, mouth, body, ink, flat } = face;
  if (!eyes.length) return;
  const profile = expressions[emotion], n = art.n, scale = n / 32;
  const positions = indices => indices.map(index => ({ x: index % n, y: Math.floor(index / n) }));
  const originalMouth = positions(mouth);
  const eyeIndices = new Set(eyes.flatMap(eye => eye.cells));
  const otherInk = flat ? [] : positions(art.cells.flatMap((role, i) => role === ink && !eyeIndices.has(i) ? [i] : []));
  const paintedEyes = [];
  const gap = eyes.length === 2 ? eyes[1].cx - eyes[0].cx : Infinity;
  const open = profile.eye === roundEye32 || profile.eye === focusedEye32;
  for (const [side, eye] of eyes.entries()) {
    const rows = closed && open ? slit : side === 1 && profile.right ? profile.right : profile.eye;
    const dx = Math.round((profile.look?.[step] ?? 0) * scale);
    const dy = Math.round(((profile.lower ?? 0) - (profile.raise?.[step] ?? 0)) * scale);
    const width = Math.max(1, Math.floor(gap - 2));
    const otherEye = positions(eyes[1 - side]?.cells ?? []);
    const pixels = fitEye(rows, eye, dx, dy, width, scale, face, pixel => inside(pixel.x, pixel.y) &&
      clears(pixel, originalMouth) && clears(pixel, paintedEyes) && clears(pixel, otherEye) &&
      !otherInk.some(p => p.x === pixel.x && p.y === pixel.y));
    if (pixels.length) {
      for (const index of eye.cells) grid[index] = eye.restore(index);
      paintedEyes.push(...pixels);
    } else paintedEyes.push(...positions(eye.cells));
  }
  for (const pixel of paintedEyes) {
    const index = pixel.y * n + pixel.x;
    if (pixel.role) grid[index] = pixel.role;
  }

  const mouthRows = profile.shortMouth && (step < 2 || step >= 6) ? profile.shortMouth : profile.mouth;
  const center = originalMouth.length
    ? (Math.min(...originalMouth.map(p => p.x)) + Math.max(...originalMouth.map(p => p.x)) + 1) / 2
    : (eyes[0].cx + eyes.at(-1).cx) / 2;
  const eyeBottom = Math.max(...paintedEyes.map(p => p.y));
  const top = originalMouth.length ? originalMouth[0].y : eyeBottom + Math.max(2, Math.round(3 * scale));
  const width = Math.max(1, Math.round(mouthRows[0].length * scale));
  const height = Math.max(1, Math.round(mouthRows.length * scale));
  for (let w = width; w > 0; w--) {
    const rows = resizeFaceGlyph(mouthRows, w, Math.max(1, Math.round(height * w / width)));
    for (const shift of [0, 1, -1, 2, -2, 3]) {
      const y = top + shift;
      if (y <= eyeBottom) continue;
      const pixels = stampFaceGlyph(rows, Math.round(center - w / 2), y, ink, flat ? 'w' : 'W');
      if (!pixels.length || !pixels.every(p => inside(p.x, p.y) && clears(p, paintedEyes) && clears(p, otherInk) &&
        (flat ? grid[p.y * n + p.x] !== 'p' : ['B', 'D', 'L', 'W'].includes(grid[p.y * n + p.x])))) continue;
      for (const i of mouth) grid[i] = body[i];
      for (const p of pixels) grid[p.y * n + p.x] = p.role;
      if (profile.cheeks) addExpressionCheeks(art, eyes, grid);
      return;
    }
  }
  if (profile.cheeks) addExpressionCheeks(art, eyes, grid);
}
