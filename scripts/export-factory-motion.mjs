// Frozen absolute-time samples from the canonical Factory React artwork. No browser.
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { mkdir, mkdtemp, rm, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { bindFactoryArtwork, FACTORY_MOTIONS, FACTORY_ENTRANCE_MS } from '../src/new-scenes/animated/factory-motion.js';
const { values } = parseArgs({ options: { output: { type: 'string', default: 'outputs/new-scenes/factory-production-motion-v7/source' } } });
const hash = v => createHash('sha256').update(v).digest('hex');
await mkdir('work', { recursive: true });
const scratch = await mkdtemp(path.resolve('work/factory-motion-'));
try {
  const bundle = path.join(scratch, 'art.mjs');
  await build({ entryPoints: ['src/new-scenes/animated/FactoryAnimated.jsx'], outfile: bundle, bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic' });
  const { FACTORY_ARTWORK } = await import(pathToFileURL(bundle));
  const sourcePaths = [
    'src/new-scenes/animated/FactoryAnimated.jsx', 'src/new-scenes/animated/factory-motion.js', 'src/new-scenes/animated/production-motion.js', 'src/new-scenes/animated/release-motion.js',
    'src/new-scenes/animated/accent-motion.js', 'src/new-scenes/animated/briefing-controller.js',
    'src/new-scenes/illustrations/FactoryConceptScenes.jsx', 'src/new-scenes/illustrations/FactoryProductionScenes.jsx', 'src/new-scenes/illustrations/factory-production-geometry.js', 'src/new-scenes/illustrations/FactoryIllustrations.jsx',
    'src/new-scenes/illustrations/IdeaFactory.jsx', 'src/new-scenes/illustrations/FactoryMechanics.jsx', 'src/new-scenes/illustrations/InkIllustration.jsx',
    'src/new-scenes/illustrations/backdrop.js', 'src/new-scenes/controls.js',
  ].sort();
  const sourceFiles = await Promise.all(sourcePaths.map(async file => ({ file, sha256: hash(await readFile(file)) })));
  const sourceHash = hash(JSON.stringify(sourceFiles)), scenes = [], groups = [], studies = [];
  await mkdir(values.output, { recursive: true });
  await mkdir(path.join(values.output, 'canonical'), { recursive: true });
  for (const [scene, Artwork] of Object.entries(FACTORY_ARTWORK)) {
    await writeFile(path.join(values.output, 'canonical', `${scene}.svg`), renderToStaticMarkup(createElement(Artwork)) + '\n');
    const config = FACTORY_MOTIONS[scene]; groups.push({ id: scene, title: config.title, artworkScale: 1.15 });
    // Three entrances, exact settle, two complete cycles with action/result/return poses.
    const times = [...new Set([0, 600, 1200, FACTORY_ENTRANCE_MS,
      ...[0, .12, .27, .42, .57, .72, .87, .99, 1, 1.27, 1.57, 1.87, 2].map(f => Math.round(FACTORY_ENTRANCE_MS + f * config.duration))])];
    for (const time of [...times, 'rest']) {
      const dom = new JSDOM(renderToStaticMarkup(createElement(Artwork)));
      try {
        const reduced = time === 'rest', paint = bindFactoryArtwork(dom.window.document, scene);
        paint(reduced ? 0 : time, reduced);
        const id = `${scene}-${reduced ? 'rest' : String(time).padStart(5, '0')}`, svg = `${id}.svg`;
        await writeFile(path.join(values.output, svg), dom.window.document.querySelector('svg').outerHTML + '\n');
        scenes.push({ id, sceneId: scene, label: reduced ? 'REDUCED MOTION / REST' : `${(time / 1000).toFixed(2)}s`, groupId: scene, svg });
      } finally { dom.window.close(); }
    }
    studies.push({ scene, sourceFiles, sourceHash, entranceMs: FACTORY_ENTRANCE_MS, cycleMs: config.duration, stages: config.stages });
  }
  await writeFile(path.join(values.output, 'catalog.json'), JSON.stringify({ version: 1, groups, scenes }, null, 2) + '\n');
  await writeFile(path.join(values.output, 'motion-sources.json'), JSON.stringify(studies, null, 2) + '\n');
  console.log(`Exported ${scenes.length} absolute motion frames for ${Object.keys(FACTORY_ARTWORK).length} current/compatible Factory scenes.`);
} finally { await rm(scratch, { recursive: true, force: true }); }
