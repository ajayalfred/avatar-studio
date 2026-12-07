// Compatibility API for local generators, exports and artwork studies.
import { getFlatPixelArtwork } from './flat-cast.js';
import { getSeededPixelArtwork } from './seeded.js';
import { renderPixelSvg, renderPixelPng } from './export-artwork.js';
export { createPixelIdentity, PIXEL_VERSION, PIXEL_SPECIES, PIXEL_COLORS, PIXEL_DETAILS, REPRESENTATIVE_SEEDS } from './seeded.js';
export { downloadFile } from './export-artwork.js';

export function getPixelArtwork(identity, detail = 16) {
  return identity.kind === 'flat' ? getFlatPixelArtwork(identity, detail) : getSeededPixelArtwork(identity, detail);
}

export function pixelSvg(identity, options = {}) {
  return renderPixelSvg(identity, getPixelArtwork(identity, options.detail ?? 16), options);
}

export function pixelPng(identity, options = {}) {
  return renderPixelPng(identity, getPixelArtwork(identity, options.detail ?? 16), options);
}
