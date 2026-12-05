import atlas from './atlas.generated.json' with { type: 'json' };
import { getFlatPixelArtwork } from './flat-cast.js';
import { readingPixelFrame, pixelFramePaths } from './poses.js';
import { actionPixelFrame } from './activities.js';

export const PIXEL_VERSION = atlas.version;
export const PIXEL_SPECIES = Object.freeze([...atlas.species]);
export const PIXEL_COLORS = Object.freeze([...atlas.colors]);
export const PIXEL_DETAILS = Object.freeze([16, 12, 8]);
export const REPRESENTATIVE_SEEDS = Object.freeze([...atlas.representatives]);
const decoded = new Map();

/** The byte-to-trait mapping is identical to the supplied Python generator. */
export async function createPixelIdentity(seed) {
  const text = String(seed);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const h = new Uint8Array(digest);
  const speciesIndex = h[0] % atlas.species.length;
  const colorIndex = h[1] % atlas.colors.length;
  return {
    seed: text,
    species: atlas.species[speciesIndex],
    color: atlas.colors[colorIndex],
    name: `${atlas.colors[colorIndex]} ${atlas.species[speciesIndex]}`,
    variant: ((speciesIndex * 4 + h[2] % 4) * 4 + h[3] % 4) * 2 + Number(h[4] % 2 === 0),
    colors: atlas.palettes[colorIndex],
    background: atlas.backgrounds[(colorIndex + 4 + h[5] % 5) % atlas.colors.length],
  };
}

export function getPixelArtwork(identity, detail = 16) {
  if (identity.kind === 'flat') return getFlatPixelArtwork(identity, detail);
  const level = PIXEL_DETAILS.indexOf(detail);
  if (level === -1) throw new RangeError('Pixel detail must be 16, 12 or 8.');
  const index = atlas.variants[identity.variant][level];
  if (!decoded.has(index)) {
    const [n, encoded] = atlas.sprites[index];
    const cells = [];
    for (let i = 0; i < encoded.length; i += 2) {
      cells.push(...Array(parseInt(encoded[i], 36)).fill(encoded[i + 1]));
    }
    const pad = Math.floor(n / 8);
    const paths = {};
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n;) {
        const role = cells[y * n + x], start = x;
        while (x < n && cells[y * n + x] === role) x++;
        if (role !== '.') paths[role] = (paths[role] || '') + `M${start + pad} ${y + pad}h${x - start}v1h-${x - start}Z`;
      }
    }
    decoded.set(index, { n, pad, tile: n + pad * 2, cells, paths });
  }
  return decoded.get(index);
}

/** A standalone SVG, with the original pastel tile and whole-pixel outline. */
export function pixelSvg(identity, { detail = 16, size = 320, background = true, action = 'default' } = {}) {
  const art = getPixelArtwork(identity, detail);
  const { n, tile, paths, layers } = art;
  const backdrop = background ? `<rect width="${tile}" height="${tile}" rx="${Math.floor(n / 4)}" fill="${identity.background}" shape-rendering="geometricPrecision"/>` : '';
  const paint = paths => Object.entries(paths).map(([role, d]) => `<path d="${d}" fill="${identity.colors[role]}"/>`).join('');
  const reading = action !== 'default' ? actionPixelFrame(identity, art, action, 3) : null;
  const foreground = reading ? Object.entries(pixelFramePaths(reading)).map(([role, d]) => `<path d="${d}" fill="${reading.colors[role]}"/>`).join('') : layers ? layers.map(layer => `<g data-pixel-part="${layer.id}">${paint(layer.paths)}</g>`).join('') : paint(paths);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${tile} ${tile}" shape-rendering="crispEdges"><title>${identity.name}</title>${backdrop}${foreground}</svg>`;
}

export function downloadFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function pixelPng(identity, { detail = 16, background = true, scale = 16, action = 'default' } = {}) {
  const art = getPixelArtwork(identity, detail);
  const { n, pad, tile, cells } = art;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = tile * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PNG export is unavailable in this browser.');
  if (background) {
    ctx.fillStyle = identity.background;
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, Math.floor(n / 4) * scale);
    ctx.fill();
  }
  if (action !== 'default') {
    const frame = actionPixelFrame(identity, art, action, 3);
    for (const {x, y, role} of frame.pixels) { ctx.fillStyle = frame.colors[role]; ctx.fillRect(x * scale, y * scale, scale, scale); }
  } else cells.forEach((role, i) => {
      if (role === '.') return;
      ctx.fillStyle = identity.colors[role];
      ctx.fillRect((i % n + pad) * scale, (Math.floor(i / n) + pad) * scale, scale, scale);
    });
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not export the PNG.')), 'image/png'));
}
