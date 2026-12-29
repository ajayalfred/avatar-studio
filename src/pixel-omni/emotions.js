import { blinkPixelFrame, eyeComponents } from './activities.js';
import { addExpressionCheeks, isAgentExpression, paintAgentExpression } from './agent-expressions.js';
import { portraitFrame } from './placement.js';
import { resizeFaceGlyph, resizeRoundEye32, stampFaceGlyph } from './portrait-32.js';

export const PIXEL_EMOTIONS = Object.freeze([
  ['default', 'DEFAULT'], ['smiling', 'SMILING'], ['laughing', 'LAUGHING'],
  ['sleeping', 'SLEEPING'],
].map(([id, label]) => Object.freeze({ id, label })));

const emotionIds = new Set([...PIXEL_EMOTIONS.map(({ id }) => id), 'happy', 'curious', 'surprised']);
export const isPixelEmotion = emotion => emotionIds.has(emotion);
export const PIXEL_EMOTION_STEP_DURATION = 300;
const anatomy = new WeakMap(), cache = new WeakMap();

// Mochi's closed-eye arc, with narrower stamps for eyes set close together.
const happyEyes32 = [null, ['1'], ['11', '11'], ['.1.', '111', '1.1'],
  ['.11.', '1111', '1..1'], ['.111.', '11111', '11.11'], ['.1111.', '111111', '11..11']];
const happySmiles32 = [['1....1', '.1111.', '..11..'], ['1..1', '.11.']];

function fitsAwayFrom({ x, y }, indices, size, gap) {
  return indices.every(index => Math.max(Math.abs(x - index % size), Math.abs(y - Math.floor(index / size))) > gap);
}

function fitHappyEye32(eye, side, width, ink, stroke, closed, lifted, fits) {
  const shifts = lifted ? [1, 0] : [0, 1];
  for (let w = width; w >= 1; w--) {
    const rows = closed ? Array(stroke).fill('1'.repeat(w)) : happyEyes32[w];
    const left = Math[side === 0 ? 'floor' : 'ceil'](eye.cx - w / 2);
    const top = Math.ceil(eye.cy - rows.length / 2);
    for (const shift of shifts) {
      const glyph = stampFaceGlyph(rows, left, top - shift, ink);
      if (glyph.every(fits)) return glyph;
    }
  }
  return [];
}

function happySmile(art, { eyes, mouth, ink, flat }, inside, otherInk) {
  if (!eyes.length) return undefined;
  const { n } = art;
  const center = mouth.length
    ? (Math.min(...mouth.map(index => index % n)) + Math.max(...mouth.map(index => index % n)) + 1) / 2
    : (eyes[0].cx + eyes.at(-1).cx) / 2;
  const eyeBottom = Math.max(...eyes.map(eye => eye.bottom));
  const scale = n / 32;
  const preferredTop = mouth.length ? Math.floor(Math.min(...mouth) / n) : eyeBottom + Math.max(2, Math.round(3 * scale));
  for (const source of happySmiles32) {
    const rows = resizeFaceGlyph(source, Math.max(2, Math.round(source[0].length * scale)), Math.max(2, Math.round(source.length * scale)));
    const left = Math.round(center - rows[0].length / 2);
    for (const shift of [0, 1, -1, 2, -2, 3]) {
      const top = preferredTop + shift;
      if (top <= eyeBottom) continue;
      const smile = stampFaceGlyph(rows, left, top, ink);
      if (smile.every(pixel => {
        const role = art.cells[pixel.y * n + pixel.x];
        return inside(pixel.x, pixel.y) && (flat ? role !== 'p' : ['B', 'D', 'L', 'W'].includes(role)) &&
          fitsAwayFrom(pixel, otherInk, n, 1);
      })) return smile;
    }
  }
  return undefined;
}

export function getFaceAnatomy(art) {
  if (anatomy.has(art)) return anatomy.get(art);
  const flat = Boolean(art.layers), ink = flat ? 'i' : 'E';
  const body = flat ? art.layers.find(layer => layer.id === 'body').cells : art.cells;
  let groups = eyeComponents(art);
  // Small or unusually placed critter eyes can sit outside the blink detector's
  // preferred band. Use the nearest balanced pair without inventing face pixels.
  if (groups.length !== 2 && !flat && !art.eyeGroups) {
    const left = [], right = [];
    art.cells.forEach((role, index) => {
      const x = index % art.n, y = Math.floor(index / art.n);
      if (role === 'E' && y >= art.n * .2 && y <= art.n * .8) {
        if (x < art.n * .45) left.push(index);
        if (x > art.n * .55) right.push(index);
      }
    });
    if (left.length && right.length) groups = [left, right];
    else {
      const single = art.cells.flatMap((role, index) => role === 'E' ? [index] : []);
      if (single.length && single.length <= 8) groups = [single];
    }
  }
  const eyes = groups.filter(group => group.length).map(group => {
    const indices = new Set(group);
    if (!flat && !art.eyeBaseCells) for (const index of group) {
      // Include only a true 2×2 eye glint, never the critter's white fur.
      const x = index % art.n, y = Math.floor(index / art.n);
      if (x > 0 && art.cells[index - 1] === 'W' && art.cells[(y + 1) * art.n + x - 1] === 'E') indices.add(index - 1);
    }
    const cells = [...indices];
    const xs = cells.map(i => i % art.n), ys = cells.map(i => Math.floor(i / art.n));
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    const counts = new Map();
    for (const index of cells) {
      const x = index % art.n, y = Math.floor(index / art.n);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const next = (y + dy) * art.n + x + dx, role = art.cells[next];
        if (x + dx < 0 || x + dx >= art.n || y + dy < 0 || y + dy >= art.n || indices.has(next)) continue;
        if (['B', 'L', 'D', 'W'].includes(role)) counts.set(role, (counts.get(role) || 0) + 1);
      }
    }
    const substrate = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] || 'B';
    return { cells, cx: (left + right + 1) / 2, cy: (top + bottom + 1) / 2, bottom,
      restore: index => flat ? body[index] : art.eyeBaseCells?.[index] || substrate };
  }).sort((a, b) => a.cx - b.cx);
  const mouth = flat ? art.layers.find(layer => layer.id === 'mouth')?.cells.flatMap((role, i) => role === '.' ? [] : [i]) || [] : [];
  const result = { eyes, mouth, body, ink, flat };
  anatomy.set(art, result);
  return result;
}

/** Whole native pixels; bodies, outlines, palettes and presentation fit stay intact. */
export function emotionPixelFrame(identity, art, emotion = 'default', phase = 0, closed = false) {
  if (emotion === 'default') return blinkPixelFrame(identity, art, closed);
  if (!isPixelEmotion(emotion)) throw new RangeError(`Unknown Pixel Omni emotion: ${emotion}`);
  let palettes = cache.get(art);
  if (!palettes) cache.set(art, palettes = new WeakMap());
  let frames = palettes.get(identity.colors);
  if (!frames) palettes.set(identity.colors, frames = new Map());
  const step = (Math.floor(phase) % 8 + 8) % 8, key = `${emotion}:${step}:${closed}`;
  if (frames.has(key)) return frames.get(key);
  const smiling = emotion === 'smiling';
  if (smiling) emotion = 'happy';
  const face = getFaceAnatomy(art);
  const { eyes, mouth, body, ink, flat } = face;
  const unit = art.pixelScale ?? 1;
  const dense = unit !== 1;
  const happy32 = emotion === 'happy' && art.n === 32;
  const open32 = art.n === 32 && (emotion === 'curious' || emotion === 'surprised');
  const cells = length => Math.max(1, Math.round(length * unit));
  const stroke = cells(.6);
  const grid = [...art.cells];
  const inside = (x, y) => x >= 0 && x < art.n && y >= 0 && y < art.n && !['.', 'o', 'O', 'T'].includes(body[y * art.n + x]);
  const put = (x, y, role = ink) => { if (inside(x, y)) grid[y * art.n + x] = role; };
  if (isAgentExpression(emotion)) {
    paintAgentExpression(art, face, emotion, step, grid, inside);
    if (emotion === 'laughing' && flat && art.n === 32) {
      // Shift the composed face as a unit so the mouth keeps its shape and spacing.
      const { n } = art;
      const facePixels = grid.flatMap((role, index) => role === body[index] ? [] : [{ index, role }]);
      if (facePixels.every(({ index }) => inside(index % n, Math.floor(index / n) - 1))) {
        for (const { index } of facePixels) grid[index] = body[index];
        for (const { index, role } of facePixels) grid[index - n] = role;
      }
    }
  } else if (eyes.length) {
    const smilePose = smiling || happy32;
    const eyeIndices = smilePose && !flat ? new Set(eyes.flatMap(eye => eye.cells)) : null;
    const otherInk = eyeIndices ? art.cells.flatMap((role, index) => role === ink && !eyeIndices.has(index) ? [index] : []) : [];
    const smile = smilePose ? happySmile(art, face, inside, otherInk) : undefined;
    const smileIndices = smile ? smile.map(pixel => pixel.y * art.n + pixel.x) : mouth;
    const gap = eyes.length === 2 ? eyes[1].cx - eyes[0].cx : 4 * unit;
    const wide = Math.max(1, Math.min(happy32 ? 6 : cells(3), Math.floor(gap - unit)));
    const fits = pixel => inside(pixel.x, pixel.y) && fitsAwayFrom(pixel, smileIndices, art.n, stroke) &&
      fitsAwayFrom(pixel, otherInk, art.n, 0);
    function paintEye(eye, pixels) {
      if (!pixels.length) return;
      for (const index of eye.cells) grid[index] = eye.restore(index);
      for (const pixel of pixels) put(pixel.x, pixel.y, pixel.role);
    }
    eyes.forEach((eye, side) => {
      if (happy32) {
        paintEye(eye, fitHappyEye32(eye, side, wide, ink, stroke, closed, step >= 2 && step <= 5, fits));
        return;
      }
      const glyph = [];
      const draw = (x, y, role = ink) => glyph.push({ x, y, role });
      const width = emotion === 'happy' ? wide : Math.min(open32 ? 5 : cells(2), wide);
      const left = Math[side === 0 ? 'floor' : 'ceil'](eye.cx - width / 2);
      const top = Math.floor(eye.cy - unit);
      const drawStroke = (x, y) => {
        for (let vertical = 0; vertical < stroke; vertical++) draw(x, y + vertical);
      };
      if (closed) {
        for (let x = 0; x < width; x++) drawStroke(left + x, eye.bottom + 1 - stroke);
      } else if (emotion === 'happy') {
        const lift = dense ? [0, .15, .45, .8, 1, .8, .45, .15][step] : Number(step >= 3 && step <= 5);
        for (let x = 0; x < width; x++) {
          const edge = width === 1 ? 1 : Math.abs(2 * x / (width - 1) - 1);
          drawStroke(left + x, top + Math.round((edge ** 2 - lift) * unit));
        }
      } else {
        const look = dense ? [0, .4, .8, 1, .55, 0, -.55, -1] : [0, 0, 1, 1, 0, 0, -1, -1];
        const dx = emotion === 'curious' ? Math.round(look[step] * unit) : 0;
        const widened = emotion === 'surprised' && step >= 1 && step <= 5;
        if (open32) {
          const height = widened ? 7 : 5;
          glyph.push(...stampFaceGlyph(resizeRoundEye32(width, height), left + dx,
            Math.round(eye.cy - height / 2), ink, flat ? 'w' : 'W'));
        } else {
          const height = cells(widened ? 3 : 2);
          const bevel = dense && width >= 4 && height >= 4;
          for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
            if (bevel && (y === 0 || y === height - 1) && (x === 0 || x === width - 1)) continue;
            draw(left + x + dx, top + y);
          }
          if (width === cells(2) && emotion !== 'curious')
            draw(left + width - 1 - Number(bevel), top, flat ? 'w' : 'W');
        }
      }
      // Only lift an expression when its expanded glyph would touch the mouth.
      // Try complete glyphs first so tips never merge into smile corners.
      const candidates = Array.from({ length: cells(2) + 1 }, (_, lift) =>
        glyph.map(pixel => ({ ...pixel, y: pixel.y - lift })));
      const fitted = candidates.find(pixels => pixels.every(fits))
        || candidates.map(pixels => pixels.filter(fits)).find(pixels => pixels.length)
        || [];
      paintEye(eye, fitted);
    });
    if (smile) {
      for (const index of mouth) grid[index] = body[index];
      for (const pixel of smile) put(pixel.x, pixel.y, pixel.role);
    } else if (mouth.length) {
      const xs = mouth.map(i => i % art.n), ys = mouth.map(i => Math.floor(i / art.n));
      const cx = (Math.min(...xs) + Math.max(...xs) + 1) / 2;
      const cy = Math.round((Math.min(...ys) + Math.max(...ys)) / 2);
      if (emotion !== 'happy' && emotion !== 'curious') {
        for (const index of mouth) grid[index] = body[index];
        const width = cells((art.sourceSize ?? art.n) >= 12 ? 2 : 1);
        const height = cells(emotion === 'surprised' || step % 4 < 2 ? 2 : 1);
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) put(Math.floor(cx - width / 2) + x, cy + y);
      }
    }
    if (smiling) addExpressionCheeks(art, eyes, grid);
  }
  const frame = portraitFrame(art, { tile: art.tile, colors: art.colors ?? identity.colors,
    pixels: grid.flatMap((role, i) => role === '.' ? [] : [{ x: i % art.n + art.pad, y: Math.floor(i / art.n) + art.pad, role }]).concat(art.overflow || []) });
  if (frames.size >= 32) frames.delete(frames.keys().next().value);
  frames.set(key, frame);
  return frame;
}

const sleepGlyphs32 = [
  ['11111', '...1.', '..1..', '.1...', '11111'],
  ['1111', '..1.', '.1..', '1111'],
  ['111', '.1.', '111'],
  ['1'],
];
const sleepGlyphByAge = [0, 0, 0, 1, 1, 1, 2, 2, 3];

function sleepingPixels32(tile, phase, ink, light) {
  const step = (Math.floor(phase * 2) % 16 + 16) % 16;
  const pixels = new Map();
  for (const offset of [0, 3, 6]) {
    const age = step - offset;
    const glyph = sleepGlyphs32[sleepGlyphByAge[age]];
    if (!glyph) continue;
    const left = tile - 8 + Math.floor(age / 2);
    const top = 17 - age - Math.floor((age + 1) * 2 / 3);
    const letter = stampFaceGlyph(glyph, left, top, ink);
    // A thin light edge keeps the small letters readable on dark surfaces.
    if (glyph.length > 1) for (const { x, y } of letter) {
      const edge = y * tile + x + 1;
      if (!pixels.has(edge)) pixels.set(edge, { x: x + 1, y, role: light });
    }
    for (const pixel of letter) pixels.set(pixel.y * tile + pixel.x, pixel);
  }
  return [...pixels.values()];
}

/** A separate unscaled foreground cue; it never moves the avatar or scene object. */
export function sleepingPixelFrame(identity, art, phase = 3) {
  if (art.n === 32) {
    const ink = identity.colors.o ? 'o' : 'O';
    const light = identity.colors.l ? 'l' : 'L';
    return { tile: art.tile, colors: identity.colors, pixels: sleepingPixels32(art.tile, phase, ink, light) };
  }
  const step = (Math.floor(phase) % 8 + 8) % 8;
  const role = art.layers ? 'o' : 'O', pixels = [];
  const shapes = [['111', '010', '111'], ['11', '01', '11'], ['11', '01'], ['1']];
  const stages = [[0, -1, -1], [0, -1, -1], [0, 1, -1], [0, 1, 2], [1, 2, 3], [2, 3, -1], [3, -1, -1], [-1, -1, -1]][step];
  const starts = [[art.tile - 9, 6], [art.tile - 5, 3], [art.tile - 2, 1]];
  const rise = Math.floor(step / 2), drift = step >= 4 ? 1 : 0;
  for (let letter = 0; letter < stages.length; letter++) {
    if (stages[letter] < 0) continue;
    const glyph = shapes[stages[letter]];
    for (let y = 0; y < glyph.length; y++) for (let x = 0; x < glyph[y].length; x++) {
      const px = starts[letter][0] + x + drift, py = starts[letter][1] + y - Math.max(0, rise - (letter ? 1 : 0));
      if (glyph[y][x] === '1' && px >= 0 && px < art.tile && py >= 0 && py < art.tile) pixels.push({ x: px, y: py, role });
    }
  }
  return { tile: art.tile, colors: identity.colors, pixels };
}
