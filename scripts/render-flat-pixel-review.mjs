// Frozen native pixel sheets and canonical shape comparisons; no browser required.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { FLAT_PIXEL_AVATARS, FLAT_PIXEL_DETAILS } from '../src/pixel-omni/flat-cast.js';
import { pixelSvg } from '../src/pixel-omni/generator.js';

const output = process.argv[2] || 'outputs/pixel-omni/flat-cast-v4';
await mkdir(output, { recursive: true });
const canonical = JSON.parse(await readFile('src/avatar/catalog.generated.json', 'utf8'));
const manifest = { version: 'flat-pixels-v4', avatars: [], sheets: [], sources: {} };
const hash = value => createHash('sha256').update(value).digest('hex');
const embed = (svg, x, y) => svg.replace('<svg ', `<svg x="${x}" y="${y}" `);
async function render(name, svg) {
  await writeFile(path.join(output, `${name}.svg`), svg);
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(output, `${name}.svg`), '-frames:v', '1', '-update', '1', path.join(output, `${name}.png`)], { encoding: 'utf8' });
  if (result.status) throw new Error(result.stderr);
  manifest.sheets.push({ file: `${name}.png`, svgSha256: hash(svg), pngSha256: hash(await readFile(path.join(output, `${name}.png`))) });
}
for (const identity of FLAT_PIXEL_AVATARS) {
  const frames = [];
  for (const detail of FLAT_PIXEL_DETAILS) {
    const source = pixelSvg(identity, { detail, size: 240 });
    const file = `${identity.id}-${detail}.svg`;
    await writeFile(path.join(output, file), source);
    frames.push({ detail, file, sha256: hash(source) });
  }
  manifest.avatars.push({ id: identity.id, name: identity.name, color: identity.color, frames });
}
for (const [theme, surface, ink] of [['light', '#f7f7f7', '#19151d'], ['dark', '#1c1c1c', '#eeeeee']]) {
  for (const size of [48, 96, 240]) {
    for (const detail of FLAT_PIXEL_DETAILS) {
      const width = Math.max(size + 24, 150), row = size + 60;
      const content = FLAT_PIXEL_AVATARS.map((icon, i) => {
        const x = i % 5 * width, y = Math.floor(i / 5) * row + 44;
        return embed(pixelSvg(icon, { detail, size }), x + (width - size) / 2, y) + `<text x="${x + width / 2}" y="${y + size + 20}" fill="${ink}" text-anchor="middle" font-family="monospace" font-size="12">${icon.name}</text>`;
      }).join('');
      await render(`${theme}-${size}-${detail}`, `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 5}" height="${row * 5 + 44}"><rect width="100%" height="100%" fill="${surface}"/><text x="16" y="25" fill="${ink}" font-family="monospace" font-size="14">Flat 2D pixel cast · ${detail} × ${detail} · ${size}px · ${theme}</text>${content}</svg>`);
    }
  }
}
const comparison = FLAT_PIXEL_AVATARS.map((icon, index) => {
  const original = canonical.avatars[index].svg;
  const body = original.match(/<path\b[^>]*data-part="body"[^>]*\bd="([^"]+)"/)[1];
  const face = ['eye-left', 'eye-right', 'smile'].map(part => original.match(new RegExp(`<path\\b[^>]*data-part="${part}"[^>]*>`))[0]).join('');
  const reference = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-225 -225 450 450"><path d="${body}" fill="${icon.color}" fill-rule="evenodd"/><g fill="#19151d" transform="translate(1.382 24.3845) scale(1.1) translate(-1.382 -24.3845)">${face}</g></svg>`;
  const x = index % 5 * 220, y = Math.floor(index / 5) * 142 + 44;
  return embed(reference, x + 10, y) + embed(pixelSvg(icon, { detail: 16, size: 96 }), x + 114, y) + `<text x="${x + 110}" y="${y + 118}" fill="#19151d" font-family="monospace" font-size="12" text-anchor="middle">${icon.name}</text>`;
}).join('');
await render('comparison-16', `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="754"><rect width="100%" height="100%" fill="#f7f7f7"/><text x="16" y="25" fill="#19151d" font-family="monospace" font-size="14">Canonical Flat 2D → Pixel Omni · all 25 avatars</text>${comparison}</svg>`);
for (const file of ['scripts/generate-flat-pixels.py', 'src/pixel-omni/flat-cast.generated.json', 'src/pixel-omni/flat-cast.js', 'src/pixel-omni/PixelAvatar.jsx']) manifest.sources[file] = hash(await readFile(file));
await writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Rendered ${manifest.avatars.length} avatars, 75 frozen SVGs and ${manifest.sheets.length} sheets in ${output}`);
