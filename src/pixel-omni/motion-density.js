import { actionPixelFrame } from './activities.js';
import { christmas32PixelFrame } from './christmas.js';
import { emotionPixelFrame, sleepingPixelFrame } from './emotions.js';
import { processingPixels } from './enterprise-scenes.js';
import { pixelFramePaths } from './poses.js';

const sceneFrames = new WeakMap();
const paths = new WeakMap();
const sleepingPaths = new Map();

// Move a foreground frame between two whole-pixel grids over the same tile.
// This is also used when someone changes density halfway through a dissolve.
export function regridForeground(frame, nativeTile, from, to) {
  if (from === to) return frame;
  const tile = to?.tile ?? nativeTile;
  const cells = Array(frame.tile * frame.tile);
  for (const { x, y, role } of frame.pixels) cells[y * frame.tile + x] = role;
  const offset = (to?.origin ?? 0) - (from?.origin ?? 0);
  const sample = i => Math.floor((offset + (i + .5) * (to?.step ?? 1)) / (from?.step ?? 1) + 1e-8);
  const axis = Array.from({ length: tile }, (_, index) => sample(index));
  const pixels = [];
  for (let y = 0; y < tile; y++) for (let x = 0; x < tile; x++) {
    const sx = axis[x], sy = axis[y];
    if (sx < 0 || sy < 0 || sx >= frame.tile || sy >= frame.tile) continue;
    const role = cells[sy * frame.tile + sx];
    if (role) pixels.push({ x, y, role });
  }
  return { tile, colors: frame.colors, pixels };
}

export function motionSceneFrame(identity, art, density, scene, phase = 3) {
  if (scene === 'default') return { tile: density?.tile ?? art.tile, colors: identity.colors, pixels: [] };
  if (scene === 'christmas' && density?.authored) return christmas32PixelFrame(density.artwork, phase);
  const frame = actionPixelFrame(identity, art, scene, phase);
  if (!density) return frame;
  let grids = sceneFrames.get(frame);
  if (!grids) sceneFrames.set(frame, grids = new WeakMap());
  if (!grids.has(density)) {
    const dense = regridForeground(frame, art.tile, undefined, density);
    if (scene === 'processing') {
      const left = Math.min(...dense.pixels.map(p => p.x)), right = Math.max(...dense.pixels.map(p => p.x));
      const top = Math.min(...dense.pixels.map(p => p.y)), bottom = Math.max(...dense.pixels.map(p => p.y));
      const step = (Math.floor(phase) % 8 + 8) % 8;
      dense.pixels = processingPixels(right - left + 1, bottom - top + 1, Boolean(art.layers), step)
        .map(p => ({ ...p, x: p.x + left, y: p.y + top }));
    }
    grids.set(density, dense);
  }
  return grids.get(density);
}

export function motionFramePaths(frame) {
  if (!paths.has(frame)) paths.set(frame, pixelFramePaths(frame));
  return paths.get(frame);
}

export function motionExpressionPaths(identity, art, density, emotion, phase, closed = false) {
  if (density && !density.authored && emotion === 'default') {
    return density.framePaths(emotionPixelFrame(identity, art, emotion, phase, closed));
  }
  return motionFramePaths(emotionPixelFrame(identity, density?.artwork ?? art, emotion, phase, closed));
}

export function motionCuePaths(identity, art, density, phase) {
  if (density?.authored) {
    const key = `${density.tile}:${identity.kind}:${phase}`;
    if (!sleepingPaths.has(key)) sleepingPaths.set(key, pixelFramePaths(sleepingPixelFrame(identity, density.artwork, phase)));
    return sleepingPaths.get(key);
  }
  const frame = sleepingPixelFrame(identity, art, phase);
  return pixelFramePaths(regridForeground(frame, art.tile, undefined, density));
}
