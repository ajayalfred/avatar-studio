import { christmas32PixelFrame } from '../../../src/pixel-omni/christmas.js';
import { PIXEL_OBJECTS, objectArtwork } from '../../../src/pixel-omni/objects.js';
import { pixelFramePaths } from '../../../src/pixel-omni/poses.js';
export { objectDrawing, objectPalette } from '../../../src/pixel-omni/object-drawing.js';

export const PIXEL_SCENES = Object.freeze([
  { id: 'default', label: 'Avatars' },
  ...PIXEL_OBJECTS.map(({ id, label }) => ({ id, label })),
  { id: 'christmas', label: 'Christmas' },
].map(Object.freeze));

const objects = new Map(PIXEL_OBJECTS.map(object => [object.id, object]));

export function sceneArtwork(scene) {
  if (scene === 'default' || scene === 'christmas') return undefined;
  const object = objects.get(scene);
  if (!object) throw new RangeError('Unknown Pixel Omni scene: ' + scene);
  return objectArtwork(object);
}

const hats = new WeakMap();

export function hatDrawing(artwork, pose = 'rest') {
  const frame = christmas32PixelFrame(artwork, pose);
  if (!hats.has(frame)) hats.set(frame, pixelFramePaths(frame));
  return hats.get(frame);
}
