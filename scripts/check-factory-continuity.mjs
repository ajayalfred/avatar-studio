// Pixel-level timing and seam checks; also used by the independent motion expert.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { bindFactoryArtwork, FACTORY_ENTRANCE_MS, FACTORY_MOTIONS } from '../src/new-scenes/animated/factory-motion.js';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
const {values}=parseArgs({options:{output:{type:'string',default:'outputs/new-scenes/factory-production-motion-v7'},'sharp-module':{type:'string'}}});
const sharp=createRequire(import.meta.url)(values['sharp-module']||'sharp');
await mkdir('work',{recursive:true});const scratch=await mkdtemp(path.resolve('work/factory-continuity-'));const results=[];
try{
  const bundle=path.join(scratch,'art.mjs');await build({entryPoints:['src/new-scenes/animated/FactoryAnimated.jsx'],outfile:bundle,bundle:true,format:'esm',platform:'node',packages:'external',jsx:'automatic'});
  const{FACTORY_ARTWORK}=await import(pathToFileURL(bundle));
  for(const[theme,palette]of Object.entries({light:{ink:'#202020',accent:'#38a1ff',surface:'#f7f7f7',strokeWidth:1.8},dark:{ink:'#efeeeb',accent:'#bb96ff',surface:'#1c1c1c',strokeWidth:1}}))for(const[scene,Artwork]of Object.entries(FACTORY_ARTWORK)){
    const dom=new JSDOM(renderToStaticMarkup(h(Artwork)));
    try{
      const doc=dom.window.document,paint=bindFactoryArtwork(doc,scene);
      const raster=async t=>{paint(t);return sharp(Buffer.from(resolveIllustrationSvg(doc.querySelector('svg').outerHTML,palette))).resize(368,368).extract({left:24,top:24,width:320,height:320}).flatten({background:palette.surface}).raw().toBuffer();};
      for(const[label,time]of[['entrance-to-loop',FACTORY_ENTRANCE_MS],['cycle-seam',FACTORY_ENTRANCE_MS+FACTORY_MOTIONS[scene].duration]]){
        const[a,b]=await Promise.all([raster(time-1),raster(time)]);let strongChangedPixels=0,maxChannelDifference=0;
        for(let i=0;i<a.length;i+=3){const d=Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])));if(d>30)strongChangedPixels++;maxChannelDifference=Math.max(maxChannelDifference,d);}
        assert(strongChangedPixels<=8,`${scene}/${label}: abrupt visible reset (${strongChangedPixels} pixels)`);
        results.push({scene,theme,label,strongChangedPixels,maxChannelDifference});
      }
      paint(700);const progress=[...doc.querySelectorAll('[data-factory-entry-progress]')].map(n=>Number(n.getAttribute('data-factory-entry-progress')));
      assert(progress.some(p=>p>.8),`${scene}: recognizable object by700ms`);
      if(scene==='divide-the-task'){paint(0);assert.equal(doc.querySelector('[data-factory-part="routes"] path').getAttribute('visibility'),'hidden','no orphan routes before pages');}
    }finally{dom.window.close();}
  }
  await mkdir(values.output,{recursive:true});await writeFile(path.join(values.output,'continuity-checks.json'),JSON.stringify(results,null,2)+'\n');
  console.log(`${results.length} entrance/loop seam checks PASS in both themes; current and compatible scenes have recognizable objects by700ms.`);
}finally{await rm(scratch,{recursive:true,force:true});}
