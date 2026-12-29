import { resizeFaceGlyph, stampFaceGlyph } from './portrait-32.js';

const slit = ['iiiiii'];
const squeeze = ['i....', 'iii..', '..iii', 'iii..', 'i....'];
const mirror = rows => rows.map(row => [...row].reverse().join(''));
const softBreath = ['.ii.', 'iiii', '.ii.'];

const expressions = {
  laughing: { eye: squeeze, right: mirror(squeeze), lower: 0, cheeks: true, mouths: [
    ['.iiii.', 'iiiiii', '.iiii.'],
    ['iiiiiiii', 'iwwwwwwi', '.iiiiii.', '..iiii..'],
    ['iiiiiiiii', 'iwwwwwwwi', 'iiiiiiiii', '.iiiiiii.', '..iiiii..'],
    ['iiiiiiiiii', 'iwwwwwwwwi', 'iiiiiiiiii', '.iiiiiiii.', '.iiiiiiii.', '..iiiiii..'],
  ] },
  sleeping: { eye: slit, lower: 1, mouth: softBreath, shortMouth: ['.ii.'] },
};

export function isAgentExpression(emotion) {
  return Object.hasOwn(expressions, emotion);
}

// Leave one pixel between a moving eye and the mouth or its paired eye.
function clears(pixel, others) {
  return others.every(other => Math.max(Math.abs(pixel.x - other.x), Math.abs(pixel.y - other.y)) > 1);
}

function fitEye(rows, eye, dy, widthLimit, scale, face, fits) {
  const width = Math.min(widthLimit, Math.max(1, Math.round(rows[0].length * scale)));
  const height = Math.max(1, Math.round(rows.length * scale));
  function fitWidth(w, verticalOffsets) {
    const resized = resizeFaceGlyph(rows, w, Math.max(1, Math.round(height * w / width)));
    for (const y of verticalOffsets) {
      const pixels = stampFaceGlyph(resized, Math.round(eye.cx - w / 2),
        Math.round(eye.cy - resized.length / 2) + y, face.ink, face.flat ? 'w' : 'W');
      if (pixels.length && pixels.every(fits)) return pixels;
    }
    return undefined;
  }
  for (let w = width; w >= Math.max(1, width - 1); w--) {
    const pixels = fitWidth(w, [dy]);
    if (pixels) return pixels;
  }
  for (let w = width; w > 0; w--) {
    const pixels = fitWidth(w, [dy - 1, dy + 1, 0]);
    if (pixels) return pixels;
  }
  return [];
}

export function addExpressionCheeks(art, eyes, grid, width = 2) {
  if (eyes.length !== 2) return;
  const scale = art.n / 32;
  for (const [side, eye] of eyes.entries()) {
    const x = Math.floor(eye.cx + (side ? 3 : -3) * scale);
    const y = Math.round(eye.cy + 4 * scale);
    for (let offset = 0; offset < Math.max(1, Math.round(width * scale)); offset++) {
      const px = x + (side ? offset : -offset);
      const i = y * art.n + px;
      if (px >= 0 && px < art.n && ['b', 'B'].includes(grid[i])) grid[i] = art.layers ? 'p' : 'P';
    }
  }
}

export function paintAgentExpression(art, face, emotion, pose, grid, inside) {
  const { eyes, mouth, body, ink, flat } = face;
  if (!eyes.length) return;
  const profile = expressions[emotion], n = art.n, scale = n / 32;
  const positions = indices => indices.map(index => ({ x: index % n, y: Math.floor(index / n) }));
  const originalMouth = positions(mouth);
  const eyeIndices = new Set(eyes.flatMap(eye => eye.cells));
  const otherInk = flat ? [] : positions(art.cells.flatMap((role, i) => role === ink && !eyeIndices.has(i) ? [i] : []));
  const paintedEyes = [];
  const gap = eyes.length === 2 ? eyes[1].cx - eyes[0].cx : Infinity;
  for (const [side, eye] of eyes.entries()) {
    const rows = side === 1 && profile.right ? profile.right : profile.eye;
    const dy = Math.round(profile.lower * scale);
    const width = Math.max(1, Math.floor(gap - 2));
    const otherEye = positions(eyes[1 - side]?.cells ?? []);
    const pixels = fitEye(rows, eye, dy, width, scale, face, pixel => inside(pixel.x, pixel.y) &&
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

  const mouthShapes = profile.mouths ?? [pose < 2 || pose >= 6 ? profile.shortMouth : profile.mouth];
  const sizes = mouthShapes.map(rows => ({ rows, width: Math.max(1, Math.round(rows[0].length * scale)),
    height: Math.max(1, Math.round(rows.length * scale)) }));
  const { width } = sizes.at(-1);
  const center = originalMouth.length
    ? (Math.min(...originalMouth.map(p => p.x)) + Math.max(...originalMouth.map(p => p.x)) + 1) / 2
    : (eyes[0].cx + eyes.at(-1).cx) / 2;
  const eyeBottom = Math.max(...paintedEyes.map(p => p.y));
  const top = originalMouth.length ? originalMouth[0].y : eyeBottom + Math.max(2, Math.round(3 * scale));
  const fitsMouth = p => inside(p.x, p.y) && clears(p, paintedEyes) && clears(p, otherInk) &&
    (flat ? grid[p.y * n + p.x] !== 'p' : ['B', 'D', 'L', 'W'].includes(grid[p.y * n + p.x]));
  for (let w = width; w > 0; w--) {
    const mouths = sizes.map(size => resizeFaceGlyph(size.rows,
      Math.max(1, Math.round(size.width * w / width)), Math.max(1, Math.round(size.height * w / width))));
    for (const shift of [0, 1, -1, 2, -2, 3]) {
      const y = top + shift;
      if (y <= eyeBottom) continue;
      // Fit the entire opening sequence to one position and scale.
      const glyphs = mouths.map(rows => stampFaceGlyph(rows, Math.round(center - rows[0].length / 2), y, ink, flat ? 'w' : 'W'));
      if (!glyphs.every(glyph => glyph.length && glyph.every(fitsMouth))) continue;
      const pixels = glyphs[profile.mouths ? pose : 0];
      for (const i of mouth) grid[i] = body[i];
      for (const p of pixels) grid[p.y * n + p.x] = p.role;
      if (profile.cheeks) addExpressionCheeks(art, eyes, grid);
      return;
    }
  }
  if (profile.cheeks) addExpressionCheeks(art, eyes, grid);
}
