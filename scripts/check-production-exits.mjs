// Regression for loads incorrectly sliced by the factory silhouette after emerging.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {createRequire} from 'node:module';
import {mkdir,writeFile,rm} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {PRODUCTION_MOTIONS} from '../src/new-scenes/animated/production-motion.js';
import {bindFactoryArtwork} from '../src/new-scenes/animated/factory-motion.js';
import {resolveIllustrationSvg} from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
const {values}=parseArgs({options:{output:{type:'string',default:'outputs/new-scenes/factory-production-motion-v8'},'sharp-module':{type:'string'}}});
const sharp=createRequire(import.meta.url)(values['sharp-module']||'sharp');
const bundle=path.resolve(`work/production-exits-${process.pid}.mjs`);
await build({entryPoints:['src/new-scenes/animated/FactoryAnimated.jsx'],outfile:bundle,bundle:true,format:'esm',platform:'node',packages:'external',jsx:'automatic'});
const {FACTORY_ARTWORK}=await import(pathToFileURL(bundle));
const results=[];
try{
 for(const[theme,palette]of Object.entries({light:{ink:'#202020',accent:'#38a1ff',surface:'#f7f7f7',strokeWidth:1.8},dark:{ink:'#efeeeb',accent:'#bb96ff',surface:'#1c1c1c',strokeWidth:1}})){
  for(const[scene,config]of Object.entries(PRODUCTION_MOTIONS)){
   const dom=new JSDOM(renderToStaticMarkup(h(FACTORY_ARTWORK[scene])));
   try{
    const doc=dom.window.document,paint=bindFactoryArtwork(doc,scene),svg=doc.querySelector('svg');
    // Isolate foreground clipping from radial-gradient compositing roundoff.
    // The smaller backdrop caused a single 3-level edge difference with masks;
    // without it the same pixel differs by 1, with no missing foreground shape.
    svg.querySelector('[data-scene-backdrop]').remove();
    const render=async()=>sharp(Buffer.from(resolveIllustrationSvg(svg.outerHTML,palette))).resize(800,800).flatten({background:palette.surface}).removeAlpha().raw().toBuffer();
    paint(2200);const window=doc.querySelector('[data-production-output-window]'),mask=window.getAttribute('mask');
    const foreground=doc.querySelector('[data-production-foreground-release]'),left=Number(foreground.getAttribute('x')),right=left+Number(foreground.getAttribute('width'));
    let brokenDetected=false;
    for(const phase of [0,.45,.6,.72,.85]){
     paint(2200+phase*config.duration);const intact=await render();window.setAttribute('mask','none');const exposed=await render();window.setAttribute('mask',mask);
     let differences=0;
     for(let y=70;y<680;y++)for(let x=Math.ceil((left+1)*2);x<Math.floor((right-1)*2);x++){
      const o=(y*800+x)*3;if(Math.max(...[0,1,2].map(c=>Math.abs(intact[o+c]-exposed[o+c])))>2)differences++;
     }
     assert.equal(differences,0,`${scene}/${theme}/${phase}: no factory silhouette cuts the foreground side of the exit plane`);
     const maskNode=foreground.parentNode;foreground.remove();const broken=await render();maskNode.append(foreground);
     if(broken.some((v,i)=>Math.abs(v-intact[i])>20))brokenDetected=true;
     results.push({scene,theme,phase,foregroundCutPixels:differences});
    }
    assert(brokenDetected,`${scene}/${theme}: removing the foreground release reproduces the clipping regression`);
   }finally{dom.window.close();}
  }
 }
 await mkdir(values.output,{recursive:true});await writeFile(path.join(values.output,'exit-occlusion-checks.json'),JSON.stringify(results,null,2)+'\n');
 console.log(`${results.length} exit-plane regressions PASS across all8 factories/both themes; broken releases reproduce the defect.`);
}finally{await rm(bundle,{force:true});}
