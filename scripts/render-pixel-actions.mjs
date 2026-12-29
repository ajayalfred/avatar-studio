// Render the actual action sampler to small-size sheets and a looping GIF. No browser.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {FLAT_PIXEL_AVATARS} from '../src/pixel-omni/flat-cast.js';
import {getPixelArtwork} from '../src/pixel-omni/generator.js';
import {PIXEL_ACTIONS,actionPixelFrame,scenePixelFrame,blinkPixelFrame,blinkOffset,isPixelBlinkClosed,pixelActionStepDuration,pixelActionInitialStep} from '../src/pixel-omni/activities.js';
import {pixelFramePaths,transitionPixelFrame} from '../src/pixel-omni/poses.js';
import {PIXEL_TRANSITION_DURATION} from '../src/pixel-omni/motion.js';
import {fitPrimaryPortrait} from '../src/pixel-omni/placement.js';
import {ENTERPRISE_OBJECTS,ENTERPRISE_ICONS} from '../src/pixel-omni/enterprise-objects.js';

const output=process.argv.find(arg=>arg.startsWith('--output='))?.slice(9)||'outputs/pixel-omni/actions-v16-lucide';
const transitionStyle=process.argv.includes('--transition=beam')?'beam':'dissolve';
const light=process.argv.includes('--theme=light'),page=light?'#f7f7f7':'#1c1c1c',text=light?'#333':'#eee';
const focusActions=process.argv.find(arg=>arg.startsWith('--focus='))?.slice(8).split(',')||['thinking','searching','processing'];
const focusIndices=focusActions.map(id=>{
  const index=PIXEL_ACTIONS.findIndex(action=>action.id===id);
  if(index<0)throw new Error(`Unknown action: ${id}`);
  return index;
});
const focusName=focusActions.length?`${focusActions.join('-')}.gif`:'enterprise-scenes.gif';
await mkdir(`${output}/frames`,{recursive:true});
const avatarName=process.argv.find(arg=>arg.startsWith('--avatar='))?.slice(9);
const fixedAvatar=avatarName?FLAT_PIXEL_AVATARS.find(icon=>icon.name.toLowerCase()===avatarName.toLowerCase()):null;
if(avatarName&&!fixedAvatar)throw new Error(`Unknown avatar: ${avatarName}`);
const icons=PIXEL_ACTIONS.map((action,index)=>fixedAvatar||FLAT_PIXEL_AVATARS[['searching','thinking','processing'].includes(action.id)?0:(index*3)%25]);
const getArtwork=(icon,detail=16)=>fitPrimaryPortrait(getPixelArtwork(icon,detail),icon);
function artwork(icon,frame,size,x,y,detail=16){
  const art=getArtwork(icon,detail);
  const paint=layer=>`<g${layer.transform?` transform="${layer.transform}"`:''}>${Object.entries(pixelFramePaths(layer)).map(([role,d])=>`<path d="${d}" fill="${layer.colors[role]}"/>`).join('')}</g>`;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 ${art.tile} ${art.tile}" shape-rendering="crispEdges">${(frame.layers||[frame]).map(paint).join('')}</svg>`;
}
function sheet(size,frames,title,detail=16){
  const cell=150,row=size+48;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="750" height="${row*Math.ceil(PIXEL_ACTIONS.length/5)+42}"><rect width="100%" height="100%" fill="${page}"/><text x="16" y="25" fill="${text}" font-family="monospace" font-size="13">${title}</text>${frames.map((frame,index)=>artwork(icons[index],frame,size,index%5*cell+(cell-size)/2,Math.floor(index/5)*row+42,detail)+`<text x="${index%5*cell+cell/2}" y="${Math.floor(index/5)*row+size+62}" fill="${text}" text-anchor="middle" font-family="monospace" font-size="10">${PIXEL_ACTIONS[index].label}</text>`).join('')}</svg>`;
}
async function raster(file,svg){
  await writeFile(file+'.svg',svg);
  const result=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',file+'.svg','-frames:v','1','-update','1',file+'.png'],{encoding:'utf8'});
  if(result.status)throw new Error(result.stderr);
}
for(const size of[24,32,48,96])await raster(`${output}/actions-${size}`,sheet(size,PIXEL_ACTIONS.map((action,i)=>scenePixelFrame(icons[i],getArtwork(icons[i]),action.id,3)),`Agent actions · actual ${size}px`));
for(const detail of[12,8])await raster(`${output}/actions-detail-${detail}-48`,sheet(48,PIXEL_ACTIONS.map((action,i)=>scenePixelFrame(icons[i],getArtwork(icons[i],detail),action.id,3)),`Agent actions · detail ${detail} · actual 48px`,detail));
await raster(`${output}/objects-96`,sheet(96,PIXEL_ACTIONS.map((action,i)=>actionPixelFrame(icons[i],getArtwork(icons[i]),action.id,3)),`Enterprise scene objects · actual 96px`));
for(const detail of[16,12,8])for(let part=0;part<2;part++){
  const actions=ENTERPRISE_OBJECTS.slice(part*7,part*7+7);
  const rows=actions.map((action,row)=>{
    const index=PIXEL_ACTIONS.findIndex(item=>item.id===action),icon=icons[index],art=getArtwork(icon,detail);
    return `<text x="10" y="${row*86+90}" fill="${text}" font-family="monospace" font-size="10">${action.toUpperCase()}</text>`+
      Array.from({length:8},(_,phase)=>artwork(icon,scenePixelFrame(icon,art,action,phase),64,138+phase*76,row*86+45,detail)).join('');
  }).join('');
  await raster(`${output}/motion-detail-${detail}-${part+1}`,`<svg xmlns="http://www.w3.org/2000/svg" width="750" height="652"><rect width="100%" height="100%" fill="${page}"/><text x="12" y="24" fill="${text}" font-family="monospace" font-size="13">Native detail ${detail} · all eight action phases · actual 64px</text>${rows}</svg>`);
}
if(!process.argv.includes('--stills')){
  for(let frame=0;frame<90;frame++){
    const time=frame*1000/12;
    const poses=PIXEL_ACTIONS.map((action,i)=>{
      const icon=icons[i],art=getArtwork(icon),rest=actionPixelFrame(icon,art);
      if(action.id==='default'||time<500||time>=5400+PIXEL_TRANSITION_DURATION)return blinkPixelFrame(icon,art,isPixelBlinkClosed(time,blinkOffset(icon.seed)));
      const initialStep=pixelActionInitialStep(action.id),goal=scenePixelFrame(icon,art,action.id,initialStep);
      if(time<500+PIXEL_TRANSITION_DURATION)return transitionPixelFrame({...goal,initial:rest},(time-500)/PIXEL_TRANSITION_DURATION,transitionStyle);
      if(time<5400)return scenePixelFrame(icon,art,action.id,initialStep+Math.floor((time-500-PIXEL_TRANSITION_DURATION)/pixelActionStepDuration(action.id)));
      const outgoing=scenePixelFrame(icon,art,action.id,initialStep+Math.floor((5400-500-PIXEL_TRANSITION_DURATION)/pixelActionStepDuration(action.id)));
      return transitionPixelFrame({...rest,initial:outgoing},(time-5400)/PIXEL_TRANSITION_DURATION,transitionStyle);
    });
    await raster(`${output}/frames/frame-${String(frame).padStart(3,'0')}`,sheet(96,poses,`Default → ${transitionStyle} → agent action → default`));
  }
  const gif=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','12','-i',`${output}/frames/frame-%03d.png`,'-filter_complex','[0:v]split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=none','-loop','0',`${output}/actions.gif`],{encoding:'utf8'});
  if(gif.status)throw new Error(gif.stderr);
  const crops=focusIndices.map(index=>`150:144:${index%5*150}:${Math.floor(index/5)*144+42}`);
  const cropFilter=crops.length>1?`[0:v]split=${crops.length}${crops.map((_,i)=>`[input${i}]`).join('')};${crops.map((crop,i)=>`[input${i}]crop=${crop}[crop${i}];`).join('')}${crops.map((_,i)=>`[crop${i}]`).join('')}hstack=inputs=${crops.length}[focused];`:`[0:v]crop=${crops[0]||'300:144:300:330'}[focused];`;
  const focus=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',`${output}/actions.gif`,'-filter_complex',`${cropFilter}[focused]split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=none`,'-loop','0',`${output}/${focusName}`],{encoding:'utf8'});
  if(focus.status)throw new Error(focus.stderr);
}
const hash=value=>createHash('sha256').update(value).digest('hex');
const manifest={version:'pixel-actions-v16-lucide',icons:ENTERPRISE_ICONS,transitionStyle,transitionDuration:PIXEL_TRANSITION_DURATION,sources:{},actions:[],previews:{}};
for(const file of['src/pixel-omni/activities.js','src/pixel-omni/enterprise-scenes.js','src/pixel-omni/enterprise-objects.js','src/pixel-omni/lucide-scenes.generated.json','scripts/generate-pixel-scene-icons.mjs','src/pixel-omni/poses.js','src/pixel-omni/motion.js','src/pixel-omni/generator.js','src/pixel-omni/flat-cast.js','src/pixel-omni/flat-cast.generated.json','src/pixel-omni/PixelAvatar.jsx','src/pixel-omni/PixelOmniStudio.jsx','src/pixel-omni/pixel-omni.css','scripts/render-pixel-actions.mjs'])manifest.sources[file]=hash(await readFile(file));
for(const[actionIndex,action]of PIXEL_ACTIONS.entries())for(const detail of[16,12,8]){
  const icon=icons[actionIndex],art=getPixelArtwork(icon,detail);
  manifest.actions.push({id:action.id,seed:icon.seed,detail,frames:Array.from({length:8},(_,phase)=>hash(JSON.stringify(actionPixelFrame(icon,art,action.id,phase))))});
}
for(const file of['actions-24.png','actions-32.png','actions-48.png','actions-96.png','objects-96.png','actions-detail-12-48.png','actions-detail-8-48.png',...[16,12,8].flatMap(detail=>[1,2].map(part=>`motion-detail-${detail}-${part}.png`)),...process.argv.includes('--stills')?[]:['actions.gif',focusName]])manifest.previews[file]=hash(await readFile(`${output}/${file}`));
await writeFile(`${output}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
console.log(`Rendered action sheets${process.argv.includes('--stills')?'':' and GIF'} in ${output}`);
