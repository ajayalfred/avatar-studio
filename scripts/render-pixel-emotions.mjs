// Offline native-size inspection of the same expression frames used by React.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { FLAT_PIXEL_AVATARS } from '../src/pixel-omni/flat-cast.js';
import { createPixelIdentity, getPixelArtwork, REPRESENTATIVE_SEEDS } from '../src/pixel-omni/generator.js';
import { FLAT_GROUP_CRITTERS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from '../src/pixel-omni/collections.js';
import { emotionPixelFrame, sleepingPixelFrame, PIXEL_EMOTIONS } from '../src/pixel-omni/emotions.js';
import { fitPrimaryPortrait } from '../src/pixel-omni/placement.js';
import { pixelFramePaths } from '../src/pixel-omni/poses.js';

const output = process.argv.find(arg => arg.startsWith('--output='))?.slice(9) || 'outputs/pixel-omni/emotions-v1';
await mkdir(`${output}/frames`, { recursive: true });
const seeds = [...new Set([...FLAT_GROUP_CRITTERS.map(item => item.seed), ...REPRESENTATIVE_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])];
const icons = [...FLAT_PIXEL_AVATARS, ...await Promise.all(seeds.map(async seed => collectionPixelIdentity(await createPixelIdentity(seed))))];
const hash = value => createHash('sha256').update(value).digest('hex');
function portrait(icon, emotion, phase, size, x, y, detail = 16) {
  const art = fitPrimaryPortrait(getPixelArtwork(icon, detail), icon);
  const frame = emotionPixelFrame(icon, art, emotion, phase);
  const layers = [...(frame.layers || [frame])];
  if (emotion === 'sleeping') layers.push({ ...sleepingPixelFrame(icon, art, phase), colors: icon.colors });
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 ${art.tile} ${art.tile}" shape-rendering="crispEdges">${layers.map(layer => `<g${layer.transform ? ` transform="${layer.transform}"` : ''}>${Object.entries(pixelFramePaths(layer)).map(([role, d]) => `<path d="${d}" fill="${layer.colors[role]}"/>`).join('')}</g>`).join('')}</svg>`;
}
function sheet(avatars, size, phase, title, detail = 16) {
  const pitch = size + 28, row = size + 14, width = 100 + pitch * PIXEL_EMOTIONS.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${74 + row * avatars.length}"><rect width="100%" height="100%" fill="#f7f7f7"/><g fill="#444" font-family="monospace" font-size="10"><text x="10" y="20">${title}</text>${PIXEL_EMOTIONS.map((emotion, col) => `<text x="${100 + col * pitch}" y="46">${emotion.label}</text>`).join('')}${avatars.map((icon, index) => `<text x="8" y="${76 + index * row + size / 2}">${icon.name}</text>${PIXEL_EMOTIONS.map((emotion, col) => portrait(icon, emotion.id, phase, size, 100 + col * pitch, 62 + index * row, detail)).join('')}`).join('')}</g></svg>`;
}
async function raster(name, svg) {
  const path = `${output}/${name}`;
  await writeFile(`${path}.svg`, svg);
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', `${path}.svg`, '-frames:v', '1', '-update', '1', `${path}.png`], { encoding: 'utf8' });
  if (result.status) throw new Error(result.stderr);
}
for (const size of [32, 40, 48]) for (let page = 0; page < Math.ceil(icons.length / 26); page++) {
  await raster(`cast-${size}-${page + 1}`, sheet(icons.slice(page * 26, (page + 1) * 26), size, 3, `All expressions · native ${size}px · page ${page + 1}`));
}
const chosen = ['flat:starfish', 'flat:circle', 'flat:teardrop', 'agent-87', 'agent-56', 'agent-15'].map(seed => icons.find(icon => icon.seed === seed)).filter(Boolean);
await raster('preview-48', sheet(chosen, 48, 3, 'Looping emotions · actual 48px'));
for (let index = 0; index < 24; index++) await raster(`frames/${String(index).padStart(3, '0')}`, sheet(chosen, 64, Math.floor(index / 3), 'Looping emotions · actual 64px'));
const gif = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', '10', '-i', `${output}/frames/%03d.png`, '-filter_complex', '[0:v]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none', '-loop', '0', `${output}/emotions.gif`], { encoding: 'utf8' });
if (gif.status) throw new Error(gif.stderr);
const sources = {};
for (const path of ['src/pixel-omni/emotions.js', 'src/pixel-omni/activities.js', 'src/pixel-omni/motion.js', 'packages/pixel/src/PixelOmni.jsx']) sources[path] = hash(await readFile(path));
await writeFile(`${output}/manifest.json`, JSON.stringify({ sources, avatars: icons.map(icon => ({ seed: icon.seed, name: icon.name })), emotions: PIXEL_EMOTIONS, nativeSizes: [32, 40, 48], stepDuration: 300 }, null, 2) + '\n');
console.log(`Rendered ${icons.length} avatars × ${PIXEL_EMOTIONS.length} facial modes at32/40/48px, plus looping motion preview in ${output}`);
