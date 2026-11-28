// Freeze the real SVG sampler locally. Render the catalog with render-ink-review.mjs.
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { bindBriefingArtwork, BRIEFING_ENTRANCE_MS } from '../src/new-scenes/animated/briefing-motion.js';

const { values } = parseArgs({ options: { output: { type: 'string', default: 'outputs/new-scenes/animated-briefing-v3/source' }, times: { type: 'string', default: '0,250,500,800,1100,1450,1800,2200,2600,3300,4300,5800,7400,9000' } } });
const output = path.resolve(values.output);
const times = values.times.split(',').map(Number);
if (times.some(time => !Number.isFinite(time) || time < 0)) throw new Error('Frame times must be nonnegative milliseconds.');
await mkdir('work', { recursive: true });
const scratch = await mkdtemp(path.resolve('work/briefing-motion-'));
try {
  const bundle = path.join(scratch, 'artwork.mjs');
  const built = await build({ entryPoints: ['src/new-scenes/animated/DailyBriefingAnimated.jsx'], outfile: bundle, bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', metafile: true });
  const { DailyBriefingArtwork } = await import(pathToFileURL(bundle));
  await mkdir(output, { recursive: true });
  const scenes = [];
  for (const time of [...times, 'rest']) {
    const dom = new JSDOM(renderToStaticMarkup(createElement(DailyBriefingArtwork)));
    try {
      const reduced = time === 'rest';
      bindBriefingArtwork(dom.window.document)(reduced ? BRIEFING_ENTRANCE_MS : time, reduced);
      const id = `daily-briefing-${reduced ? 'rest' : String(time).padStart(5, '0')}`;
      const svg = `${id}.svg`;
      await writeFile(path.join(output, svg), dom.window.document.querySelector('svg').outerHTML + '\n');
      scenes.push({ id, label: reduced ? '01 · REDUCED MOTION / REST' : `01 · ${(time / 1000).toFixed(2)}s`, groupId: 'daily-briefing-motion', svg, timeMs: reduced ? null : time });
    } finally { dom.window.close(); }
  }
  const files = [...new Set([...Object.keys(built.metafile.inputs).filter(file => file.startsWith('src/new-scenes/animated/')), 'src/new-scenes/animated/NewScenesAnimatedGallery.jsx', 'src/new-scenes/animated/new-scenes-animated.css'])].sort();
  const sourceFiles = await Promise.all(files.map(async file => ({ file, sha256: createHash('sha256').update(await readFile(file)).digest('hex') })));
  const sourceHash = createHash('sha256').update(JSON.stringify(sourceFiles)).digest('hex');
  await writeFile(path.join(output, 'catalog.json'), JSON.stringify({ version: 1, groups: [{ id: 'daily-briefing-motion', title: 'Daily Briefing — entrance and ambient motion' }], scenes }, null, 2) + '\n');
  await writeFile(path.join(output, 'motion-source.json'), JSON.stringify({ scene: 'daily-briefing', sourceHash, sourceFiles, entranceMs: BRIEFING_ENTRANCE_MS }, null, 2) + '\n');
  console.log(`Exported ${scenes.length} frozen frames. Motion source SHA256: ${sourceHash}`);
} finally { await rm(scratch, { recursive: true, force: true }); }
