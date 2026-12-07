import { renderPixelSvg, renderPixelPng } from '../../../src/pixel-omni/export-artwork.js';
import { getArtwork } from './definition.js';

export function pixelSvg(avatar, options = {}) {
  return renderPixelSvg(avatar, getArtwork(avatar, options.detail ?? 16), { ...options, action: options.scene ?? 'default' });
}

export function pixelPng(avatar, options = {}) {
  return renderPixelPng(avatar, getArtwork(avatar, options.detail ?? 16), { ...options, action: options.scene ?? 'default' });
}
