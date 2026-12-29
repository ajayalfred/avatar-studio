import { pixelBackground } from '../../../src/pixel-omni/background.js';
import { CHRISTMAS_COLORS } from '../../../src/pixel-omni/christmas.js';
import { PIXEL_EMOTIONS } from '../../../src/pixel-omni/emotions.js';
import { EMPTY_OBJECT_FRAME } from '../../../src/pixel-omni/objects.js';
import { portraitTransform } from '../../../src/pixel-omni/placement.js';
import { getArtwork } from './definition.js';
import { cueDrawing, faceDrawing } from './playback.js';
import { hatDrawing, objectDrawing, objectPalette, PIXEL_SCENES, sceneArtwork } from './scene.js';

const escapeXml = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);

function paint(paths, colors, opacity = {}) {
  return Object.entries(paths).map(([role, d]) =>
    `<path d="${d}" fill="${escapeXml(colors[role])}"${opacity[role] === undefined ? '' : ` fill-opacity="${opacity[role]}"`}/>`).join('');
}

export function pixelSvg(avatar, {
  size = 320, background = false, scene = 'default', emotion = 'default',
  backgroundColor, backgroundOpacity, backgroundRadius,
} = {}) {
  const artwork = getArtwork(avatar);
  const animation = sceneArtwork(scene);
  if (!PIXEL_EMOTIONS.some(item => item.id === emotion)) throw new RangeError('Unknown Pixel Omni emotion: ' + emotion);
  const { tile, layers } = artwork;
  const palette = artwork.colors ?? avatar.colors;
  const backdrop = background ? pixelBackground(avatar, artwork, { backgroundColor, backgroundOpacity, backgroundRadius }) : null;
  const backgroundMarkup = backdrop ? `<rect width="${tile}" height="${tile}" rx="${backdrop.radius}" fill="${escapeXml(backdrop.color)}" fill-opacity="${backdrop.opacity}" shape-rendering="geometricPrecision"/>` : '';
  let artworkMarkup;
  if (animation) {
    const { paths, opacity } = objectDrawing(animation.still);
    artworkMarkup = `<g transform="scale(${tile / EMPTY_OBJECT_FRAME.tile})">${paint(paths, objectPalette(avatar), opacity)}</g>`;
  } else {
    const portrait = emotion === 'default' ? layers.map(layer => paint(layer.paths, palette)).join('')
      : paint(faceDrawing(avatar, emotion), palette);
    const hat = scene === 'christmas' ? paint(hatDrawing(artwork), CHRISTMAS_COLORS) : '';
    const cue = emotion === 'sleeping' ? paint(cueDrawing(avatar), avatar.colors) : '';
    artworkMarkup = `<g transform="${portraitTransform(artwork)}">${portrait}</g>${cue}${hat}`;
  }
  const name = animation ? PIXEL_SCENES.find(item => item.id === scene).label : avatar.name;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${escapeXml(size)}" height="${escapeXml(size)}" viewBox="0 0 ${tile} ${tile}" shape-rendering="crispEdges"><title>${escapeXml(name)}</title>${backgroundMarkup}${artworkMarkup}</svg>`;
}

export async function pixelPng(avatar, { scale = 16, ...options } = {}) {
  const size = Math.round(getArtwork(avatar).tile * scale);
  if (!Number.isFinite(size) || size < 1) throw new RangeError('Pixel PNG scale must produce a positive image size.');
  const svg = pixelSvg(avatar, { ...options, size });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('PNG export is unavailable in this browser.');
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    context.drawImage(image, 0, 0);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not export the PNG.')), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
