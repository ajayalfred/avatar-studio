import { resizeFaceGlyph } from '../../../src/pixel-omni/portrait-32.js';

const STEP_MS = 120;
const REST_MS = 4000;
// Look up from the side, pause at that same spot on the way back, then center the eyes.
const side = [2, 0];
const steps = [
  [1, 0], ...Array(8).fill(side), ...Array(6).fill([2, -1]), ...Array(4).fill(side), [1, 0],
];
const TURN_MS = steps.length * STEP_MS + REST_MS;
const posesByArtwork = new WeakMap();
const isEye = layer => layer.id === 'eye-left' || layer.id === 'eye-right';

function layerPixels(layer, width) {
  return layer.cells.flatMap((role, index) => role === '.' ? [] : [{
    x: index % width, y: Math.floor(index / width), role,
  }]);
}

function shortenEye(pixels) {
  const left = Math.min(...pixels.map(pixel => pixel.x));
  const right = Math.max(...pixels.map(pixel => pixel.x));
  const top = Math.min(...pixels.map(pixel => pixel.y));
  const bottom = Math.max(...pixels.map(pixel => pixel.y));
  if (bottom === top) return pixels;
  const width = right - left + 1;
  const rows = Array.from({ length: bottom - top + 1 }, () => Array(width).fill('.'));
  for (const { x, y, role } of pixels) rows[y - top][x - left] = role;
  const shortened = resizeFaceGlyph(rows, width, bottom - top);
  return shortened.flatMap((row, y) => [...row].flatMap((role, x) =>
    role === '.' ? [] : [{ x: left + x, y: top + y, role }]));
}

function shiftedArtwork(artwork, x, y) {
  const { n, layers } = artwork;
  const eyeLayers = layers.filter(isEye);
  const eyes = eyeLayers.map(layer => layerPixels(layer, n));
  if (eyes.length !== 2 || eyes.some(eye => !eye.length)) return artwork;
  const body = layers.find(layer => layer.id === 'body').cells;
  const blocked = new Set();
  for (const layer of layers.filter(layer => layer.id === 'cheeks' || layer.id === 'mouth')) {
    const gap = layer.id === 'mouth' ? 1 : 0;
    for (const pixel of layerPixels(layer, n)) {
      for (let py = Math.max(0, pixel.y - gap); py <= Math.min(n - 1, pixel.y + gap); py++) {
        for (let px = Math.max(0, pixel.x - gap); px <= Math.min(n - 1, pixel.x + gap); px++) {
          blocked.add(py * n + px);
        }
      }
    }
  }

  function fits(eye, dx, dy) {
    const available = (x, y) => x >= 0 && x < n && y >= 0 && y < n &&
      !['.', 'o'].includes(body[y * n + x]) && !blocked.has(y * n + x);
    if (!eye.every(pixel => available(pixel.x + dx, pixel.y + dy))) return false;
    // Leave room for the blink across the bottom of this eye's footprint.
    const bottom = Math.max(...eye.map(pixel => pixel.y));
    const left = Math.min(...eye.map(pixel => pixel.x));
    const right = Math.max(...eye.map(pixel => pixel.x));
    for (let x = left; x <= right; x++) if (!available(x + dx, bottom + dy)) return false;
    return true;
  }

  // Fit both heights together so the eyes keep the same horizontal position and shape.
  const directions = [x, Math.sign(x)];
  const fit = pixels => directions.find(offset => pixels.every(eye => fits(eye, offset, 0) && fits(eye, offset, -1)));
  let shapes = eyes;
  let offsetX = fit(shapes);
  if (offsetX === undefined) {
    // Tight faces get a one-cell squint to keep the glance clear of cheeks and mouth.
    shapes = eyes.map(shortenEye);
    offsetX = fit(shapes);
  }
  if (offsetX === undefined) return artwork;

  const shifted = eyeLayers.map((layer, index) => {
    const cells = Array(n * n).fill('.');
    for (const pixel of shapes[index]) cells[(pixel.y + y) * n + pixel.x + offsetX] = pixel.role;
    return { ...layer, cells };
  });
  const movedLayers = layers.map(layer => shifted.find(eye => eye.id === layer.id) ?? layer);
  const cells = [...body];
  for (const layer of movedLayers) {
    if (layer.id === 'body') continue;
    layer.cells.forEach((role, index) => { if (role !== '.') cells[index] = role; });
  }
  return { ...artwork, layers: movedLayers, cells };
}

export function idleGazeArtwork(artwork, elapsed, stagger) {
  const time = elapsed - stagger - REST_MS;
  if (time < 0) return artwork;
  const step = steps[Math.floor((time % TURN_MS) / STEP_MS)];
  if (!step) return artwork;
  const [horizontal, y] = step;
  const x = Math.floor(time / TURN_MS) % 2 === 0 ? -horizontal : horizontal;
  if (!posesByArtwork.has(artwork)) posesByArtwork.set(artwork, new Map());
  const poses = posesByArtwork.get(artwork);
  const key = x + ':' + y;
  if (!poses.has(key)) poses.set(key, shiftedArtwork(artwork, x, y));
  return poses.get(key);
}
