#!/usr/bin/env node
// Local SVG rasterization only. An existing Sharp installation is required.
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { resolveIllustrationSvg } from './resolve-svg.mjs';

const { values } = parseArgs({ options: {
  input: { type: 'string' }, output: { type: 'string' }, sizes: { type: 'string', default: '160,480,720' },
  accent: { type: 'string', default: '#38a1ff' }, 'dark-accent': { type: 'string' },
  'light-surface': { type: 'string', default: '#ffffff' }, 'dark-surface': { type: 'string', default: '#1c1c1c' },
  'light-stroke-width': { type: 'string', default: '2.0' }, 'dark-stroke-width': { type: 'string', default: '1.0' },
  'sharp-module': { type: 'string' },
} });
if (!values.input || !values.output) throw new Error('Provide --input FILE.svg and --output FOLDER.');
const sharp = createRequire(import.meta.url)(values['sharp-module'] || 'sharp');
const sizes = values.sizes.split(',').map(Number);
if (sizes.some(size => !Number.isInteger(size) || size < 16 || size > 4096)) throw new Error('Sizes must be integers between 16 and 4096.');
for (const key of ['accent', 'dark-accent', 'light-surface', 'dark-surface']) {
  if (values[key] && !/^#[\da-f]{6}$/i.test(values[key])) throw new Error(`${key} must be a six-digit hex color.`);
}
for (const key of ['light-stroke-width', 'dark-stroke-width']) {
  if (!Number.isFinite(Number(values[key])) || Number(values[key]) < 0.5 || Number(values[key]) > 5) throw new Error(`${key} must be between 0.5 and 5.`);
}
const source = await readFile(values.input, 'utf8');
if (!/^\s*(?:<\?xml[^>]*>\s*)?<svg\b/.test(source)) throw new Error('Input must be a standalone SVG.');
const palettes = {
  light: { ink: '#191919', accent: values.accent, surface: values['light-surface'], strokeWidth: Number(values['light-stroke-width']) },
  dark: { ink: '#efeeeb', accent: values['dark-accent'] || values.accent, surface: values['dark-surface'], strokeWidth: Number(values['dark-stroke-width']) },
};
await mkdir(values.output, { recursive: true });
const stem = path.basename(values.input, path.extname(values.input));
const outputs = [];
for (const [theme, palette] of Object.entries(palettes)) {
  const materialized = resolveIllustrationSvg(source, palette);
  if (/var\(/.test(materialized)) throw new Error('The SVG contains an unresolved CSS variable outside the illustration palette.');
  for (const size of sizes) {
    const svg = materialized.replace(/<svg\b([^>]*)>/, (_, attrs) => `<svg${attrs.replace(/\s(?:width|height)="[^"]*"/g, '')} width="${size}" height="${size}">`);
    const file = `${stem}-${theme}-${size}.png`;
    await sharp(Buffer.from(svg)).flatten({ background: palette.surface }).png().toFile(path.join(values.output, file));
    outputs.push({ file, theme, width: size, height: size, palette });
  }
}
await writeFile(path.join(values.output, `${stem}-palettes.json`), JSON.stringify({ source: path.basename(values.input), outputs }, null, 2) + '\n');
console.log(`Rendered ${outputs.length} PNGs with explicit ink/accent/surface palettes in ${values.output}`);
