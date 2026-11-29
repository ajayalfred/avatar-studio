// Export actual motion samples as editable SVGs; rasterize with render-ink-review.mjs.
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { bindAutomationArtwork } from '../src/new-scenes/animated/automation-motion.js';
import { bindBriefingArtwork } from '../src/new-scenes/animated/briefing-motion.js';
import { DATA_FLOWS } from '../src/new-scenes/animated/data-flow.js';

const { values } = parseArgs({ options: { output: { type: 'string', default: 'outputs/new-scenes/automation-motion-v6/source' } } });
const output = path.resolve(values.output);
await mkdir('work', { recursive: true });
const scratch = await mkdtemp(path.resolve('work/automation-motion-'));
const hash = value => createHash('sha256').update(value).digest('hex');
try {
  const bundle = path.join(scratch, 'artwork.mjs');
  await build({ stdin: { contents: "export { AUTOMATION_ARTWORK } from './src/new-scenes/animated/AutomationArtwork.jsx'; export { DailyBriefingArtwork } from './src/new-scenes/animated/DailyBriefingAnimated.jsx';", resolveDir: process.cwd() }, outfile: bundle, bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic' });
  const { AUTOMATION_ARTWORK, DailyBriefingArtwork } = await import(pathToFileURL(bundle));
  const artwork = { 'daily-briefing': DailyBriefingArtwork, ...AUTOMATION_ARTWORK };
  await mkdir(output, { recursive: true });
  const scenes = [], studies = [], groups = [];
  for (const [scene, Artwork] of Object.entries(artwork)) {
    groups.push({ id: scene, title: scene.replaceAll('-', ' ') });
    const daily = scene === 'daily-briefing';
    const entrance=daily?2600:2200,flow=DATA_FLOWS[scene];
    const fractions=[.05,.125,.3,.55,.8,.9,.98,1,1.02,1.3,1.55,1.8,1.9,1.98,2,2.02];
    const times=[...new Set([0,300,800,1400,entrance,...fractions.map(f=>Math.round(entrance+f*flow.duration))])];
    for (const time of [...times, 'rest']) {
      const dom = new JSDOM(renderToStaticMarkup(createElement(Artwork)));
      try {
        const reduced = time === 'rest';
        const paint = daily ? bindBriefingArtwork(dom.window.document) : bindAutomationArtwork(dom.window.document, scene);
        paint(reduced ? 0 : time, reduced);
        const id = `${scene}-${reduced ? 'rest' : String(time).padStart(5,'0')}`, svg = `${id}.svg`;
        await writeFile(path.join(output, svg), dom.window.document.querySelector('svg').outerHTML + '\n');
        scenes.push({ id, sceneId: scene, label: reduced ? 'REDUCED MOTION / REST' : `${(time/1000).toFixed(2)}s`, groupId: scene, svg });
      } finally { dom.window.close(); }
    }
    const names = daily ? ['DailyBriefingAnimated.jsx','briefing-motion.js','briefing-controller.js','NewScenesAnimatedGallery.jsx','new-scenes-animated.css']
      : ['AutomationArtwork.jsx','AutomationAnimated.jsx','MotionPrimitives.jsx','automation-motion.js','briefing-controller.js','NewScenesAnimatedGallery.jsx','new-scenes-animated.css'];
    names.push('data-flow.js','accent-motion.js','clock-motion.js');
    const files = names.map(name => `src/new-scenes/animated/${name}`);
    files.push('src/new-scenes/illustrations/backdrop.js');
    files.push('src/new-scenes/controls.js', 'src/new-scenes/illustrations/InkIllustration.jsx');
    files.sort();
    const sourceFiles = await Promise.all(files.map(async file => ({ file, sha256: hash(await readFile(file)) })));
    studies.push({ scene, sourceFiles, sourceHash: hash(JSON.stringify(sourceFiles)), entranceMs:entrance,cycleMs:flow.duration,stages:flow.stages });
  }
  await writeFile(path.join(output,'catalog.json'), JSON.stringify({ version: 1, groups, scenes }, null, 2)+'\n');
  await writeFile(path.join(output,'motion-sources.json'), JSON.stringify(studies,null,2)+'\n');
  console.log(`Exported ${scenes.length} actual SVG samples for ${studies.length} motion studies.`);
} finally { await rm(scratch,{recursive:true,force:true}); }
