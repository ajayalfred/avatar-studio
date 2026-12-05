// Native-size reference sheets from the actual Pixel Omni galleries, without a browser.
import { mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createPixelIdentity, pixelSvg, REPRESENTATIVE_SEEDS } from '../src/pixel-omni/generator.js';

const collection = process.argv[2] === 'species' ? 'species' : 'samples';
const seeds = collection === 'species' ? REPRESENTATIVE_SEEDS : Array.from({ length: 120 }, (_, index) => `agent-${index}`);
const icons = await Promise.all(seeds.map(createPixelIdentity));
const output = `outputs/pixel-omni/${collection}-expression-study`;
await mkdir(output, { recursive: true });
for (const size of [48, 144]) {
  for (let start = 0; start < icons.length; start += 40) {
    const subset = icons.slice(start, start + 40), column = Math.max(132, size + 20), row = size + 52;
    const tiles = subset.map((icon, index) => {
      const x = index % 8 * column, y = Math.floor(index / 8) * row + 42;
      return pixelSvg(icon, { size, detail: 16 }).replace('<svg ', `<svg x="${x + (column - size) / 2}" y="${y}" `)
        + `<text x="${x + column / 2}" y="${y + size + 17}" text-anchor="middle" font-family="monospace" font-size="10" fill="#eee">${icon.seed}</text>`
        + `<text x="${x + column / 2}" y="${y + size + 31}" text-anchor="middle" font-family="monospace" font-size="10" fill="#aaa">${icon.name}</text>`;
    }).join('');
    const file = `${output}/${size}-${start / 40 + 1}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${column * 8}" height="${Math.ceil(subset.length / 8) * row + 42}"><rect width="100%" height="100%" fill="#1c1c1c"/><text x="16" y="25" fill="#eee" font-family="monospace" font-size="14">${collection} · ${start + 1}–${start + subset.length} · ${size}px</text>${tiles}</svg>`;
    await writeFile(`${file}.svg`, svg);
    const raster = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', `${file}.svg`, '-frames:v', '1', '-update', '1', `${file}.png`], { encoding: 'utf8' });
    if (raster.status) throw new Error(raster.stderr);
  }
}
console.log(`Rendered all ${icons.length} ${collection} at native48 and enlarged144px in ${output}`);
