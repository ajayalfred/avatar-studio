import { organicBlobPath } from '../organic-backdrop.js';

const BLOB_SCALE = 1.61;
const BLOB_MAX_EXTENT = .567 * BLOB_SCALE;
const GLOW_BLUR = .175;

export const PIXEL_BACKDROP_STOPS = [
  { offset: '0%', opacity: 0.16 },
  { offset: '55%', opacity: 0.15 },
  { offset: '100%', opacity: 0.13 },
];

function primaryTileColor(identity) {
  return identity.colors?.b ?? identity.colors?.B ?? identity.color;
}

function mutedTileColor(identity) {
  const primary = primaryTileColor(identity);
  if (!/^#[0-9a-f]{6}$/i.test(primary ?? '')) return identity.background;

  // Mix one part primary color with three parts near-white.
  const channels = [1, 3, 5].map(start => {
    const channel = Number.parseInt(primary.slice(start, start + 2), 16);
    return Math.round(channel * 0.25 + 250 * 0.75).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

/** Resolve tile-only styling in native SVG grid units, shared by React and exports. */
export function pixelBackground(identity, artwork, {
  backgroundRadius,
  backgroundColor = backgroundRadius === undefined ? primaryTileColor(identity) ?? identity.background : mutedTileColor(identity),
  backgroundOpacity = 1,
} = {}) {
  if (!Number.isFinite(backgroundOpacity) || (backgroundRadius !== undefined && !Number.isFinite(backgroundRadius))) {
    throw new TypeError('Pixel backgroundOpacity and backgroundRadius must be finite numbers.');
  }
  const { tile } = artwork;
  const color = backgroundColor;
  const opacity = Math.max(0, Math.min(1, backgroundOpacity));
  if (backgroundRadius !== undefined) {
    return { color, opacity, radius: Math.max(0, Math.min(tile / 2, backgroundRadius)) };
  }
  const center = tile / 2;
  const radius = tile * .62 * BLOB_SCALE;
  const path = organicBlobPath(identity.seed ?? identity.name, center, center, radius, radius, {
    maxExtent: tile * BLOB_MAX_EXTENT,
    variation: .34,
  });
  const { padding, extent } = pixelExportTile(tile, true);
  return { color, opacity, path, padding, extent, blur: tile * GLOW_BLUR };
}

export function pixelExportTile(tile, background, backgroundRadius) {
  // Include the glow's falloff past the blob boundary in standalone exports.
  const padding = background && backgroundRadius === undefined
    ? Math.ceil(tile * (BLOB_MAX_EXTENT + 3 * GLOW_BLUR - .5))
    : 0;
  const extent = tile + 2 * padding;
  return { padding, extent, viewBox: `${-padding} ${-padding} ${extent} ${extent}` };
}

export function pixelBackgroundSvg(identity, artwork, options) {
  const { tile } = artwork;
  const { color, opacity, radius, path, padding, extent, blur } = pixelBackground(identity, artwork, options);
  const fill = String(color).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]);
  const attributes = `data-pixel-background="" fill-opacity="${opacity}" shape-rendering="geometricPrecision"`;
  if (radius !== undefined) {
    return `<rect ${attributes} width="${tile}" height="${tile}" rx="${radius}" fill="${fill}"/>`;
  }
  // Color-specific IDs keep different gradients distinct in inline exports.
  const id = 'pixel-tile-wash-' + Array.from(String(color), character => character.codePointAt(0).toString(16)).join('-');
  const glowId = `pixel-tile-glow-${tile}`;
  const stops = PIXEL_BACKDROP_STOPS.map(stop =>
    `<stop offset="${stop.offset}" stop-color="${fill}" stop-opacity="${stop.opacity}"/>`).join('');
  const filter = `<filter id="${glowId}" filterUnits="userSpaceOnUse" x="${-padding}" y="${-padding}" width="${extent}" height="${extent}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/></filter>`;
  return `<defs><radialGradient id="${id}">${stops}</radialGradient>${filter}</defs><path ${attributes} d="${path}" fill="url(#${id})" filter="url(#${glowId})" stroke="none"/>`;
}
