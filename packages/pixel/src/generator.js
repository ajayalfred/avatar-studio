import { createPixelIdentity as createIdentity, getSeededPixelArtwork } from '../../../src/pixel-omni/seeded.js';
import { PIXEL_DETAILS } from './definition.js';

export { PIXEL_VERSION, PIXEL_SPECIES, PIXEL_COLORS, REPRESENTATIVE_SEEDS } from '../../../src/pixel-omni/seeded.js';

/** SHA-256 mapping and source atlas are identical to the original generator. */
export async function createPixelIdentity(seed) {
  const identity = await createIdentity(seed);
  return { ...identity, frames: Object.fromEntries(PIXEL_DETAILS.map(detail => [detail, getSeededPixelArtwork(identity, detail)])) };
}
