#!/usr/bin/env node
// Local files only. Requires an already installed Sharp module; never downloads assets.
import { parseArgs } from 'node:util';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const { values } = parseArgs({ options: {
  input: { type: 'string' }, output: { type: 'string' }, 'sharp-module': { type: 'string' },
} });
if (!values.input || !values.output) {
  throw new Error('Usage: node analyze-references.mjs --input FOLDER --output FOLDER [--sharp-module MODULE_PATH]');
}
const require = createRequire(import.meta.url);
const sharp = require(values['sharp-module'] || 'sharp');
const input = path.resolve(values.input), output = path.resolve(values.output);
await mkdir(output, { recursive: true });
const entries = await readdir(input, { recursive: true, withFileTypes: true });
const files = entries.filter(entry => entry.isFile() && /\.(png|jpe?g|webp|svg|avif)$/i.test(entry.name))
  .map(entry => path.join(entry.parentPath ?? entry.path, entry.name)).sort();
if (!files.length) throw new Error('No supported reference images found.');
const xml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const cellWidth = 240, cellHeight = 262, columns = 4, perPage = 16;
const records = [], hashFiles = new Map();
let composites = [];
for (const [index, file] of files.entries()) {
  const original = await readFile(file);
  const hash = createHash('sha256').update(original).digest('hex');
  const { data, info } = await sharp(original).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const colors = new Map();
  let ink = 0, accent = 0, transparent = 0;
  const bounds = { left: info.width, top: info.height, right: -1, bottom: -1 };
  for (let offset = 0; offset < data.length; offset += 4) {
    const r = data[offset], g = data[offset + 1], b = data[offset + 2], alpha = data[offset + 3];
    if (alpha < 24) { transparent++; continue; }
    const high = Math.max(r, g, b), low = Math.min(r, g, b);
    if (low > 244) continue; // Neutral substrate is separate from drawing pigments.
    const pixel = offset / 4, x = pixel % info.width, y = Math.floor(pixel / info.width);
    bounds.left = Math.min(bounds.left, x); bounds.top = Math.min(bounds.top, y);
    bounds.right = Math.max(bounds.right, x); bounds.bottom = Math.max(bounds.bottom, y);
    if (high - low > 40) accent++; else ink++;
    if (alpha > 244) {
      const hex = '#' + [r, g, b].map(channel => channel.toString(16).padStart(2, '0')).join('');
      colors.set(hex, (colors.get(hex) || 0) + 1);
    }
  }
  const id = `R${String(index + 1).padStart(3, '0')}`;
  const name = path.relative(input, file);
  const duplicateOf = hashFiles.get(hash) ?? null;
  if (!duplicateOf) hashFiles.set(hash, id);
  records.push({ id, file: name, sha256: hash, duplicate_of: duplicateOf, width: info.width, height: info.height,
    foreground_bounds: bounds.right < 0 ? null : bounds,
    approximate_ink_pixels: ink, approximate_accent_pixels: accent,
    approximate_accent_share_of_foreground: ink + accent ? accent / (ink + accent) : 0,
    transparent_pixel_share: transparent / (info.width * info.height),
    dominant_opaque_colors: [...colors].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([color, pixels]) => ({ color, pixels })),
    contact_sheet: `contact-${String(Math.floor(index / perPage) + 1).padStart(2, '0')}.png`,
    visually_reviewed: false,
  });
  const position = index % perPage;
  const left = position % columns * cellWidth, top = Math.floor(position / columns) * cellHeight;
  const preview = await sharp(original).resize(220, 220, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).png().toBuffer();
  composites.push({ input: preview, left: left + 10, top: top + 4 });
  const title = name.replace(/--Streamline-Brooklyn/i, '').replace(/\.\w+$/, '').replaceAll('-', ' ');
  const words = `${id} · ${title}`.split(' '), lines = [''];
  for (const word of words) {
    if ((lines.at(-1) + ' ' + word).trim().length > 35) lines.push(word);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  const label = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="38">${lines.slice(0, 2).map((line, i) => `<text x="120" y="${12 + 14 * i}" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#202020">${xml(line)}</text>`).join('')}</svg>`;
  composites.push({ input: Buffer.from(label), left, top: top + 224 });
  if (position === perPage - 1 || index === files.length - 1) {
    const rows = Math.ceil((position + 1) / columns);
    await sharp({ create: { width: columns * cellWidth, height: rows * cellHeight, channels: 4, background: '#ffffff' } })
      .composite(composites).png().toFile(path.join(output, records.at(-1).contact_sheet));
    composites = [];
  }
}
const manifest = { created_at: new Date().toISOString(), input_folder: path.relative(output, input),
  source: 'user-provided local reference files', network_requests: 0,
  file_count: records.length, unique_file_hashes: hashFiles.size,
  note: 'Raster pigment counts are approximate. Contact-sheet generation does not establish visual review or source-vector construction.',
  images: records };
await writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Indexed ${records.length} local files (${hashFiles.size} distinct file hashes); wrote ${Math.ceil(records.length / perPage)} contact sheets.`);
