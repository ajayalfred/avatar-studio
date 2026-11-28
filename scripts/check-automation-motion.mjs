// Independent injected-ink probes prove that moving foreground objects stay opaque.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
const { values } = parseArgs({ options: { input: { type: 'string', default: 'outputs/new-scenes/automation-motion-v6' }, 'sharp-module': { type: 'string' } } });
const sharp = createRequire(import.meta.url)(values['sharp-module'] || 'sharp');
const probes = {
  'daily-briefing': ['morning-brief',147,247],
  'message-trigger': ['trigger-bubble',100,152], 'ticket-to-task': ['ticket-plane',205,227],
  'agent-dispatch': ['dispatch-scheduler',112,270], 'overnight-run': ['sleeper-forearm',144,261],
  'run-history': ['latest-run',185,240],
};
const results = [];
const catalog=JSON.parse(await readFile(path.join(values.input,'source/catalog.json'),'utf8'));
for (const [scene,[object,x,y]] of Object.entries(probes)) {
  const frames=catalog.scenes.filter(frame=>frame.sceneId===scene&&Number(frame.id.match(/-(\d+)$/)?.[1])>=2600);
  const samples=[0,.3,.6,.9].map(ratio=>frames[Math.floor((frames.length-1)*ratio)]);
  samples.push(catalog.scenes.find(frame=>frame.id===`${scene}-rest`));
  for (const frame of samples) {
    const stamp=frame.id;
    const source = await readFile(path.join(values.input,'source',frame.svg),'utf8');
    const dom = new JSDOM(source);
    try {
      const doc=dom.window.document, owner=doc.querySelector(`[data-occluder="${object}"]`);
      const marker=doc.createElementNS('http://www.w3.org/2000/svg','path');
      for(const [key,value] of Object.entries({ d:`M${x-4} ${y}h8`,stroke:'#ff00e1','stroke-width':'4',fill:'none' })) marker.setAttribute(key,value);
      owner.parentNode.insertBefore(marker,owner);
      const injected=doc.querySelector('svg').outerHTML;
      owner.querySelector('[data-occlusion-surface]').remove();
      const broken=doc.querySelector('svg').outerHTML;
      for(const [theme,palette] of Object.entries({light:{ink:'#202020',accent:'#38a1ff',surface:'#f7f7f7',strokeWidth:1.8},dark:{ink:'#efeeeb',accent:'#bb96ff',surface:'#1c1c1c',strokeWidth:1}})) {
        const raster=svg=>sharp(Buffer.from(resolveIllustrationSvg(svg,palette))).resize(320,320).flatten({background:palette.surface}).raw().toBuffer();
        const [normal,withMarker,withoutSurface]=await Promise.all([raster(source),raster(injected),raster(broken)]);
        assert(normal.equals(withMarker),`${scene}/${stamp}/${theme}: rear ink leaks through the complete foreground`);
        assert(!normal.equals(withoutSurface),`${scene}/${stamp}/${theme}: broken control must reveal the injected ink`);
        results.push({scene,stamp,theme,opaque:true,brokenControlDetected:true});
      }
    } finally { dom.window.close(); }
  }
}
await writeFile(path.join(values.input,'occlusion-checks.json'),JSON.stringify(results,null,2)+'\n');
console.log(`${results.length} moving/rest opacity probes passed, including broken controls and a second accent.`);
