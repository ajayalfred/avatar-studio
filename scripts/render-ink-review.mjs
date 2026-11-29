// Local, versioned review sheets from the canonical SVG exports. No browser or downloads.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { DEFAULT_STROKES } from '../src/new-scenes/controls.js';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';

const { values } = parseArgs({ options: {
  input: { type: 'string', default: 'outputs/new-scenes' }, output: { type: 'string', default: 'outputs/new-scenes/review' },
  sizes: { type: 'string', default: '160,240' }, accent: { type: 'string', default: '#38a1ff' }, 'sharp-module': { type: 'string' },
} });
const sharp = createRequire(import.meta.url)(values['sharp-module'] || 'sharp');
const sizes = values.sizes.split(',').map(Number);
if (sizes.some(size => !Number.isInteger(size) || size < 32 || size > 1024)) throw new Error('Sizes must be integers from 32 to 1024.');
if (!/^#[\da-f]{6}$/i.test(values.accent)) throw new Error('Accent must be a six-digit hex color.');
const catalog = JSON.parse(await readFile(path.join(values.input, 'catalog.json'), 'utf8'));
const xml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const palettes = {
  light: { ink: '#202020', accent: values.accent, surface: '#f7f7f7', strokeWidth: DEFAULT_STROKES.light },
  dark: { ink: '#efeeeb', accent: values.accent, surface: '#1c1c1c', strokeWidth: DEFAULT_STROKES.dark },
};
await mkdir(values.output, { recursive: true });
const sources = new Map();
for (const scene of catalog.scenes) sources.set(scene.id, await readFile(path.join(values.input, scene.svg), 'utf8'));
const sheets = [], images = [];
for (const group of catalog.groups) {
  const scenes = catalog.scenes.filter(scene => scene.groupId === group.id);
  for (const [theme, palette] of Object.entries(palettes)) {
    for (const size of sizes) {
      const columns = Math.min(3, scenes.length), rowHeight = size + 32, layers = [];
      for (const [index, scene] of scenes.entries()) {
        const source = resolveIllustrationSvg(sources.get(scene.id), palette);
        const scaledSize = Math.round(size * (group.artworkScale ?? 1));
        const inset = Math.floor((scaledSize - size) / 2);
        const png = await sharp(Buffer.from(source)).resize(scaledSize, scaledSize)
          .extract({ left: inset, top: inset, width: size, height: size })
          .flatten({ background: palette.surface }).png().toBuffer();
        const file = `${scene.id}-${theme}-${size}.png`;
        await writeFile(path.join(values.output, file), png);
        const left = index % columns * size, top = Math.floor(index / columns) * rowHeight;
        layers.push({ input: png, left, top });
        const label = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="32"><text x="${size / 2}" y="15" text-anchor="middle" font-family="monospace" font-size="${size < 200 ? 7 : 9}" fill="${palette.ink}">${xml(scene.label)}</text></svg>`;
        layers.push({ input: Buffer.from(label), left, top: top + size });
        images.push({ id: scene.id, group: group.id, file, theme, size, artworkScale: group.artworkScale ?? 1 });
      }
      const file = `${group.id}-${theme}-${size}-sheet.png`;
      await sharp({ create: { width: columns * size, height: Math.ceil(scenes.length / columns) * rowHeight, channels: 4, background: palette.surface } })
        .composite(layers).png().toFile(path.join(values.output, file));
      sheets.push({ group: group.id, file, theme, size });
    }
  }
}
await writeFile(path.join(values.output, 'manifest.json'), JSON.stringify({
  created_at: new Date().toISOString(), palettes,
  sources: catalog.scenes.map(scene => ({ ...scene, sha256: createHash('sha256').update(sources.get(scene.id)).digest('hex') })), sheets, images,
}, null, 2) + '\n');
console.log(`Rendered ${images.length} PNGs and ${sheets.length} review sheets for ${catalog.scenes.length} scenes in ${values.output}`);
