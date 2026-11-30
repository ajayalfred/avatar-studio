// Static factory batch: canonical hashes, pigment ownership and enlarged foreground framing.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import { JSDOM } from 'jsdom';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
const {values}=parseArgs({options:{input:{type:'string',default:'outputs/new-scenes'},review:{type:'string',default:'outputs/new-scenes/factory-production-v9'},'sharp-module':{type:'string'}}});
const sharp=createRequire(import.meta.url)(values['sharp-module']||'sharp');
const manifest=JSON.parse(await readFile(`${values.review}/factory-manifest.json`,'utf8'));
assert.equal(manifest.sources.length,9);
const results=[];
for(const scene of manifest.sources){
  const source=await readFile(`${values.input}/${scene.svg}`,'utf8');
  assert.equal(createHash('sha256').update(source).digest('hex'),scene.sha256,`${scene.id} matches frozen review source`);
  const dom=new JSDOM(source,{contentType:'image/svg+xml'}),doc=dom.window.document;
  try{
    assert.equal(doc.querySelectorAll('[data-scene-backdrop]').length,1);
    const backdrop=doc.querySelector('[data-scene-backdrop]');
    assert(Math.abs(Number(backdrop.getAttribute('data-backdrop-frame-scale'))*1.15-.92)<1e-12,'Factory blob reserves an additional 8% margin independently of foreground zoom');
    const backdropDoc=new JSDOM(source,{contentType:'image/svg+xml'});
    const backdropRoot=backdropDoc.window.document.querySelector('svg > g');
    for(const node of [...backdropRoot.children])if(node.tagName!=='defs'&&!node.hasAttribute('data-scene-backdrop'))node.remove();
    const backdropOnly=backdropDoc.window.document.documentElement.outerHTML;backdropDoc.window.close();
    if(doc.querySelector('[data-production-scene]')){
      for(const node of doc.querySelectorAll('[data-production-building] [fill]'))assert(!node.getAttribute('fill').includes('--illustration-accent'),'factory architecture uses ink/surface');
      const input=doc.querySelector('[data-occluder="input-material"] [data-occlusion-surface]');
      assert(input?.getAttribute('fill').includes('--illustration-accent'),'input material owns accent');
      assert(doc.querySelector('[data-production-load]:last-child [fill*="--illustration-accent"]'),'finished output owns accent');
      assert(doc.querySelector('[data-production-part="input-belt"]'));
      assert(doc.querySelector('[data-production-part="output-belt"]'));
    }
    doc.querySelector('[data-scene-backdrop]').remove();
    for(const [theme,palette] of Object.entries(manifest.palettes)){
      const svg=resolveIllustrationSvg(doc.documentElement.outerHTML,palette),size=720,scaledSize=Math.round(size*1.15),inset=Math.floor((scaledSize-size)/2);
      const {data,info}=await sharp(Buffer.from(svg)).resize(scaledSize,scaledSize).extract({left:inset,top:inset,width:size,height:size}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      let edgeAlpha=0;for(let i=0;i<size;i++){for(const [x,y] of [[i,0],[i,size-1],[0,i],[size-1,i]])edgeAlpha+=data[(y*size+x)*info.channels+3];}
      assert.equal(edgeAlpha,0,`${scene.id}/${theme}: no foreground clipping at 115%`);
      const bg=await sharp(Buffer.from(resolveIllustrationSvg(backdropOnly,palette))).resize(scaledSize,scaledSize).extract({left:inset,top:inset,width:size,height:size}).ensureAlpha().raw().toBuffer();
      let backdropEdgeAlpha=0;for(let i=0;i<size;i++)for(const[x,y]of[[i,0],[i,size-1],[0,i],[size-1,i]])backdropEdgeAlpha+=bg[(y*size+x)*4+3];
      assert.equal(backdropEdgeAlpha,0,`${scene.id}/${theme}: blob does not crop at the canvas sides`);
      results.push({id:scene.id,theme,foregroundEdgeAlpha:edgeAlpha,backdropEdgeAlpha,sha256:scene.sha256});
    }
  }finally{dom.window.close();}
}
await writeFile(`${values.review}/owner-framing-checks.json`,JSON.stringify(results,null,2)+'\n');
console.log(`PASS: nine frozen SVGs; input/output accent ownership; 18 foreground + 18 backdrop edge checks at 720px/115%.`);
