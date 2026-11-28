// Compare completed motion art with the current canonical drawing in both palettes.
import assert from 'node:assert/strict';
import {build}from'esbuild';
import {createElement}from'react';
import {renderToStaticMarkup}from'react-dom/server';
import {JSDOM}from'jsdom';
import {mkdir,mkdtemp,rm,writeFile}from'node:fs/promises';
import {createRequire}from'node:module';
import {pathToFileURL}from'node:url';
import {parseArgs}from'node:util';
import path from'node:path';
import{bindAutomationArtwork}from'../src/new-scenes/animated/automation-motion.js';
import{bindBriefingArtwork}from'../src/new-scenes/animated/briefing-motion.js';
import{resolveIllustrationSvg}from'../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
const{values}=parseArgs({options:{output:{type:'string',default:'outputs/new-scenes/automation-motion-v6'},'sharp-module':{type:'string'}}});
const sharp=createRequire(import.meta.url)(values['sharp-module']||'sharp');
await mkdir('work',{recursive:true});const scratch=await mkdtemp(path.resolve('work/automation-geometry-'));const results=[];
try{
  const bundle=path.join(scratch,'art.mjs');
  await build({stdin:{contents:"export{AUTOMATION_ARTWORK}from'./src/new-scenes/animated/AutomationArtwork.jsx';export{DailyBriefingArtwork}from'./src/new-scenes/animated/DailyBriefingAnimated.jsx';export{INK_SCENES}from'./src/new-scenes/illustrations/index.js';",resolveDir:process.cwd()},outfile:bundle,bundle:true,platform:'node',format:'esm',packages:'external',jsx:'automatic'});
  const{AUTOMATION_ARTWORK,DailyBriefingArtwork,INK_SCENES}=await import(pathToFileURL(bundle));
  for(const[scene,Artwork]of Object.entries({'daily-briefing':DailyBriefingArtwork,...AUTOMATION_ARTWORK})){
    const original=renderToStaticMarkup(createElement(INK_SCENES.find(item=>item.id===scene).Illustration));
    const dom=new JSDOM(renderToStaticMarkup(createElement(Artwork)));
    try{
      const paint=scene==='daily-briefing'?bindBriefingArtwork(dom.window.document):bindAutomationArtwork(dom.window.document,scene);
      paint(0,true);const completed=dom.window.document.querySelector('svg').outerHTML;
      assert(!/data-flow-packet|data-transmission-guide|data-flow-track/.test(completed));
      for(const[theme,palette]of Object.entries({light:{ink:'#202020',accent:'#38a1ff',surface:'#f7f7f7',strokeWidth:1.8},dark:{ink:'#efeeeb',accent:'#bb96ff',surface:'#1c1c1c',strokeWidth:1}})){
        const raster=svg=>sharp(Buffer.from(resolveIllustrationSvg(svg,palette))).resize(720,720).flatten({background:palette.surface}).raw().toBuffer();
        const[a,b]=await Promise.all([raster(original),raster(completed)]);let strong=0,changed=0,max=0;
        for(let i=0;i<a.length;i+=3){const delta=Math.max(...[0,1,2].map(c=>Math.abs(a[i+c]-b[i+c])));if(delta)changed++;if(delta>50)strong++;max=Math.max(max,delta);}
        assert.equal(strong,0,`${scene}/${theme}: added or changed visible geometry; only small split-path antialias differences are allowed`);
        results.push({scene,theme,strongDifferences:strong,changedPixels:changed,maxChannelDifference:max});
      }
    }finally{dom.window.close();}
  }
  await mkdir(values.output,{recursive:true});await writeFile(path.join(values.output,'canonical-geometry.json'),JSON.stringify(results,null,2)+'\n');
  console.log(`${results.length} canonical-art comparisons passed: no added visible geometry in either theme.`);
}finally{await rm(scratch,{recursive:true,force:true});}
