// Frozen native pixel sheets and canonical shape comparisons; no browser required.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { FLAT_PIXEL_AVATARS, FLAT_PIXEL_DETAILS } from '../src/pixel-omni/flat-cast.js';
import { pixelSvg, getPixelArtwork } from '../src/pixel-omni/generator.js';
import { PIXEL_BLINK_INTERVAL, blinkPixelFrame, blinkOffset, isPixelBlinkClosed } from '../src/pixel-omni/activities.js';
import { pixelFramePaths } from '../src/pixel-omni/poses.js';

const output = process.argv[2] || 'outputs/pixel-omni/flat-cast-v5';
await mkdir(output, { recursive: true });
const pixelCast = JSON.parse(await readFile('src/pixel-omni/flat-cast.generated.json', 'utf8'));
const canonical = JSON.parse(await readFile('src/avatar/catalog.generated.json', 'utf8'));
const manifest = { version: pixelCast.version, avatars: [], sheets: [], sources: {} };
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
  for (const size of [32, 48, 64, 128, 240]) {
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

const beforeFile = process.argv.find(arg => arg.startsWith('--before='))?.slice(9);
const allowedFaceChanges = new Set(process.argv.find(arg => arg.startsWith('--allow-face-change='))?.slice(20).split(',') || []);
if (beforeFile) {
  const beforeBytes = await readFile(beforeFile);
  manifest.beforeSha256 = hash(beforeBytes);
  await writeFile(path.join(output, 'before-cast.json'), beforeBytes);
  const before = JSON.parse(beforeBytes);
  const protectedNames = ['Mochi', 'Bean', 'Nimbus', 'Brio', 'Penny', 'Sol', 'Echo', 'Faye', 'Puff'];
  manifest.protected = [];
  manifest.facialChanges = [];
  for (const icon of pixelCast.avatars) {
    const original = before.avatars.find(avatar => avatar.id === icon.id);
    if (protectedNames.includes(icon.name)) {
      if (JSON.stringify(original) !== JSON.stringify(icon)) throw new Error(`Protected avatar changed: ${icon.name}`);
      manifest.protected.push({ id: icon.id, sha256: hash(JSON.stringify(icon)) });
    }
    for (const detail of FLAT_PIXEL_DETAILS) for (const part of ['cheeks', 'eye-left', 'eye-right', 'mouth']) {
      if (original.layers[detail][part] !== icon.layers[detail][part]) {
        if (!allowedFaceChanges.has(icon.id)) throw new Error(`Facial pixels changed: ${icon.name}/${detail}/${part}`);
        manifest.facialChanges.push({ id: icon.id, detail, part, before: hash(original.layers[detail][part]), after: hash(icon.layers[detail][part]) });
      }
    }
  }
  const oldSvg = (icon, detail, size) => {
    const pad = Math.floor(detail / 8), frame = {
      tile: detail + pad * 2, colors: icon.colors,
      pixels: [...icon.grids[detail]].flatMap((role, i) => role === '.' ? [] : [{ x: i % detail + pad, y: Math.floor(i / detail) + pad, role }]),
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${frame.tile} ${frame.tile}" shape-rendering="crispEdges"><rect width="${frame.tile}" height="${frame.tile}" rx="4" fill="${icon.background}"/>${Object.entries(pixelFramePaths(frame)).map(([role, d]) => `<path d="${d}" fill="${icon.colors[role]}"/>`).join('')}</svg>`;
  };
  for (const size of [48, 64, 128]) {
    const width = Math.max(180, size * 2 + 40), row = size + 58;
    const pairs = FLAT_PIXEL_AVATARS.map((icon, index) => {
      const x = index % 5 * width, y = Math.floor(index / 5) * row + 52;
      const original = before.avatars.find(avatar => avatar.id === icon.id);
      return embed(oldSvg(original, 16, size), x + width / 2 - size - 5, y)
        + embed(pixelSvg(icon, { detail: 16, size }), x + width / 2 + 5, y)
        + `<text x="${x + width / 2}" y="${y + size + 20}" text-anchor="middle" font-family="monospace" font-size="12" fill="#19151d">${icon.name}${protectedNames.includes(icon.name) ? ' · unchanged' : ''}</text>`;
    }).join('');
    await render(`before-after-${size}`, `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 5}" height="${row * 5 + 52}"><rect width="100%" height="100%" fill="#f7f7f7"/><text x="16" y="25" fill="#19151d" font-family="monospace" font-size="14">Before → after · ${size}px · nine selected keepers unchanged</text>${pairs}</svg>`);
  }
}

if (process.argv.includes('--blink')) {
  const framesDir = path.join(output, 'blink-frames');
  await mkdir(framesDir, { recursive: true });
  const framesPerSecond = 12, frameCount = PIXEL_BLINK_INTERVAL * framesPerSecond / 1000;
  for (let step = 0; step < frameCount; step++) {
    const tiles = FLAT_PIXEL_AVATARS.map((icon, index) => {
      const art = getPixelArtwork(icon), closed = isPixelBlinkClosed(step * 1000 / framesPerSecond, blinkOffset(`${icon.seed}:review`));
      const frame = blinkPixelFrame(icon, art, closed), x = index % 5 * 120 + 28, y = Math.floor(index / 5) * 104 + 40;
      return `<svg x="${x}" y="${y}" width="64" height="64" viewBox="0 0 ${art.tile} ${art.tile}" shape-rendering="crispEdges"><rect width="${art.tile}" height="${art.tile}" rx="4" fill="${icon.background}"/>${Object.entries(pixelFramePaths(frame)).map(([role, d]) => `<path d="${d}" fill="${frame.colors[role]}"/>`).join('')}</svg><text x="${x + 32}" y="${y + 82}" fill="#eee" text-anchor="middle" font-family="monospace" font-size="12">${icon.name}</text>`;
    }).join('');
    const file = path.join(framesDir, String(step).padStart(3, '0'));
    await writeFile(file + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="560"><rect width="100%" height="100%" fill="#1c1c1c"/><text x="16" y="24" font-family="monospace" font-size="13" fill="#eee">Pixel Omni · 64px · independent blinks</text>${tiles}</svg>`);
    const png = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file + '.svg', '-frames:v', '1', '-update', '1', file + '.png'], { encoding: 'utf8' });
    if (png.status) throw new Error(png.stderr);
  }
  const gifFile = path.join(output, 'blink-64.gif');
  const gif = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(framesPerSecond), '-i', path.join(framesDir, '%03d.png'), '-frames:v', String(frameCount), '-filter_complex', '[0:v]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none', '-loop', '0', gifFile], { encoding: 'utf8' });
  if (gif.status) throw new Error(gif.stderr);
  manifest.blinkPreview = { file: 'blink-64.gif', sha256: hash(await readFile(gifFile)) };
}
for (const file of ['scripts/generate-flat-pixels.py', 'scripts/render-flat-pixel-review.mjs', 'src/pixel-omni/flat-cast.generated.json', 'src/pixel-omni/flat-cast.js', 'src/pixel-omni/PixelAvatar.jsx', 'src/pixel-omni/PixelOmniStudio.jsx']) manifest.sources[file] = hash(await readFile(file));
await writeFile(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Rendered ${manifest.avatars.length} avatars, 75 frozen SVGs and ${manifest.sheets.length} sheets in ${output}`);
