import { pixelFramePaths } from './poses.js';
import { scenePixelFrame } from './activities.js';
import { pixelBackground } from './background.js';
import { portraitTransform } from './placement.js';

const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));

/** A standalone SVG, with the original pastel tile and whole-pixel outline. */
export function renderPixelSvg(identity, art, { detail = 16, size = 320, background = true, action = 'default', ...backgroundOptions } = {}) {
  const { tile, paths, layers } = art;
  const tileStyle = pixelBackground(identity, art, backgroundOptions);
  const opacity = tileStyle.opacity === 1 ? '' : ` fill-opacity="${tileStyle.opacity}"`;
  const backdrop = background ? `<rect width="${tile}" height="${tile}" rx="${tileStyle.radius}" fill="${escapeXml(tileStyle.color)}"${opacity} shape-rendering="geometricPrecision"/>` : '';
  const paint = paths => Object.entries(paths).map(([role, d]) => `<path d="${d}" fill="${identity.colors[role]}"/>`).join('');
  const reading = action !== 'default' ? scenePixelFrame(identity, art, action, 3) : null;
  const portrait = layers ? layers.map(layer => `<g data-pixel-part="${layer.id}">${paint(layer.paths)}</g>`).join('') : paint(paths);
  const transform = portraitTransform(art);
  const paintFrame = frame => Object.entries(pixelFramePaths(frame)).map(([role, d]) => `<path d="${d}" fill="${frame.colors[role]}"/>`).join('');
  const foreground = reading ? reading.layers ? reading.layers.map(layer => `<g${layer.transform ? ` transform="${layer.transform}"` : ''}>${paintFrame(layer)}</g>`).join('') : paintFrame(reading) : transform ? `<g transform="${transform}">${portrait}</g>` : portrait;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${tile} ${tile}" shape-rendering="crispEdges"><title>${escapeXml(identity.name)}</title>${backdrop}${foreground}</svg>`;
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

export async function renderPixelPng(identity, art, { detail = 16, background = true, scale = 16, action = 'default', ...backgroundOptions } = {}) {
  const { tile } = art;
  const tileStyle = pixelBackground(identity, art, backgroundOptions);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = tile * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('PNG export is unavailable in this browser.');
  if (background) {
    ctx.fillStyle = tileStyle.color;
    ctx.globalAlpha = tileStyle.opacity;
    ctx.beginPath();
    ctx.roundRect(0, 0, canvas.width, canvas.height, tileStyle.radius * scale);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  const frame = scenePixelFrame(identity, art, action, 3);
  for (const layer of frame.layers || [frame]) {
    const p = layer.placement || { x: 0, y: 0, scale: 1 };
    for (const {x, y, role} of layer.pixels) {
      ctx.fillStyle = layer.colors[role];
      const scaleX = p.scale * (p.widthScale ?? 1);
      const left = Math.round((x * scaleX + p.x) * scale), top = Math.round((y * p.scale + p.y) * scale);
      const right = Math.round(((x + 1) * scaleX + p.x) * scale), bottom = Math.round(((y + 1) * p.scale + p.y) * scale);
      ctx.fillRect(left, top, right - left, bottom - top);
    }
  }
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not export the PNG.')), 'image/png'));
}
