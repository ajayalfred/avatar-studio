import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {FLAT_PIXEL_AVATARS} from '../src/pixel-omni/flat-cast.js';
import {createPixelIdentity,getPixelArtwork,REPRESENTATIVE_SEEDS} from '../src/pixel-omni/generator.js';
import {PIXEL_ACTIONS,PIXEL_ACTION_COLORS,actionPixelFrame,blinkPixelFrame,scenePixelFrame,pixelActionStepDuration} from '../src/pixel-omni/activities.js';
import {pixelFramePaths,transitionPixelFrame} from '../src/pixel-omni/poses.js';
import {bindPixelAction,setPixelEmotion,PIXEL_TRANSITION_DURATION} from '../src/pixel-omni/motion.js';
import {fitPrimaryPortrait} from '../src/pixel-omni/placement.js';

test('enterprise scenes replace playful activities, with steady paused/stopped states and a centered corner cloud',async()=>{
  assert.deepEqual(PIXEL_ACTIONS.map(action=>action.id),[
    'default','reading','searching','thinking','planning','fetching-data','analyzing','writing',
    'designing','testing','evaluating','connecting','processing','paused','stopped','waiting','christmas',
  ]);
  for(const icon of[FLAT_PIXEL_AVATARS[0],await createPixelIdentity('agent-87')])for(const detail of[16,12,8]){
    const art=getPixelArtwork(icon,detail),base=art.layers?'b':'B',ink=art.layers?'i':'E';
    for(const state of['paused','stopped']){
      assert.equal(pixelActionStepDuration(state),Infinity,'resting statuses do not run a busy animation');
      const first=actionPixelFrame(icon,art,state,0);
      for(let phase=1;phase<8;phase++)assert.deepEqual(actionPixelFrame(icon,art,state,phase).pixels,first.pixels);
    }
    for(let phase=0;phase<8;phase++){
      const cloud=actionPixelFrame(icon,art,'thinking',phase),rows=new Map();
      for(const pixel of cloud.pixels){if(!rows.has(pixel.y))rows.set(pixel.y,[]);rows.get(pixel.y).push(pixel);}
      const body=[...rows.values()].filter(row=>row.length>=6).flat();
      const dots=cloud.pixels.filter(p=>p.role===base||p.role===ink);
      assert.equal(dots.length,12,'three distinct 2×2 dots survive every detail');
      const centerX=(Math.min(...body.map(p=>p.x))+Math.max(...body.map(p=>p.x))+1)/2;
      const centerY=(Math.min(...body.map(p=>p.y))+Math.max(...body.map(p=>p.y))+1)/2;
      assert(Math.abs(dots.reduce((s,p)=>s+p.x+.5,0)/dots.length-centerX)<1e-9,'dots are horizontally centered');
      assert(Math.abs(dots.reduce((s,p)=>s+p.y+.5,0)/dots.length-centerY)<1e-9,'dots are vertically centered in the cloud, excluding its tail');
      assert.equal(Math.min(...cloud.pixels.map(p=>p.y)),0);
      assert.equal(Math.max(...cloud.pixels.map(p=>p.x)),art.tile-1);
      if(detail===16)assert(cloud.pixels.some(p=>p.x===art.tile-2&&p.y===2),'solid cloud covers the formerly noisy upper-right avatar corner');
    }
  }
});

test('Christmas fits a narrower Santa brim to each crown without repainting the avatar',async()=>{
  const icons=[...FLAT_PIXEL_AVATARS,...await Promise.all(REPRESENTATIVE_SEEDS.map(createPixelIdentity))];
  for(const icon of icons)for(const detail of[16,12,8]){
    const art=fitPrimaryPortrait(getPixelArtwork(icon,detail),icon),snapshot=structuredClone(art);
    const hat=actionPixelFrame(icon,art,'christmas',0);
    assert(hat.pixels.some(p=>p.role==='_santaRed')&&hat.pixels.some(p=>p.role==='_santaWhite'),'cap and white trim remain readable at every detail');
    assert.equal(pixelActionStepDuration('christmas'),Infinity,'the hat remains steady while the avatar blinks');
    assert.deepEqual(actionPixelFrame(icon,art,'christmas',7),hat);
    assert.deepEqual(art,snapshot,'Christmas does not resize or repaint the portrait');
    const base=blinkPixelFrame(icon,art,true),composed=scenePixelFrame(icon,art,'christmas',3,true);
    assert.deepEqual(composed.layers[0],base.layers[0],'the same fitted, blinking portrait stays behind the hat');
    assert(hat.pixels.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.y>=0&&p.x<art.tile&&p.y<art.tile),'the full cap, brim and pom-pom fit inside the tile');
    const brim=hat.pixels.filter(p=>p.y===Math.max(...hat.pixels.map(p=>p.y)));
    const red=hat.pixels.filter(p=>p.role==='_santaRed'||p.role==='_santaShade');
    assert(Math.max(...brim.map(p=>p.y))<art.tile*.65,'the accessory sits on the crown, rather than in the object corner');
    assert(brim.every(p=>p.role==='_santaWhite'||p.role==='_santaTrim'));
    assert(red.length>brim.length,'the cap keeps a distinct silhouette above its trim');
  }
});

test('every scene preserves palettes and square pixels at all details, including interrupted transitions',async()=>{
  const seeds=[...new Set([...REPRESENTATIVE_SEEDS,...Array.from({length:120},(_,i)=>`agent-${i}`)])];
  const icons=[...FLAT_PIXEL_AVATARS,...await Promise.all(seeds.map(createPixelIdentity))];
  function valid(frame){
    const seen=new Set();
    for(const p of frame.pixels){
      assert(Number.isInteger(p.x)&&Number.isInteger(p.y));
      assert(p.x>=0&&p.y>=0&&p.x<frame.tile&&p.y<frame.tile);
      assert(/^#[0-9a-f]{6}$/i.test(frame.colors[p.role]));
      const key=`${p.x}:${p.y}`;assert(!seen.has(key));seen.add(key);
    }
  }
  for(const icon of icons)for(const detail of[16,12,8]){
    const art=getPixelArtwork(icon,detail),rest=actionPixelFrame(icon,art);
    for(const action of PIXEL_ACTIONS){
      const samples=Array.from({length:8},(_,phase)=>actionPixelFrame(icon,art,action.id,phase));samples.forEach(valid);
      if(action.id==='processing')assert(samples.every(frame=>frame.pixels.some(p=>p.role==='_paper')),'every spinner pose retains its opaque warm-white circle');
      assert.equal(samples[0].colors[icon.kind==='flat'?'b':'B'],icon.colors[icon.kind==='flat'?'b':'B']);
      if(!['default','paused','stopped','christmas'].includes(action.id))assert(new Set(samples.map(frame=>JSON.stringify(frame.pixels))).size>1,`${action.id} has purposeful motion`);
    }
    valid(blinkPixelFrame(icon,art,true));
    if(icon.kind==='flat'&&detail===16){
      assert.notDeepEqual(blinkPixelFrame(icon,art,true).pixels,rest.pixels,`${icon.name} visibly blinks`);
      const target=actionPixelFrame(icon,art,'reading',3),plan={...target,initial:rest};
      for(const progress of[0,.2,.5,.8,1])valid(transitionPixelFrame(plan,progress));
      const middle=transitionPixelFrame(plan,.5),next=actionPixelFrame(icon,art,'processing',3);
      assert.deepEqual(transitionPixelFrame({...next,initial:middle},0),middle);
      const paper=target.pixels.filter(p=>p.role==='_paper');
      assert(paper.every(p=>p.x>=art.tile-art.pad-Math.floor(art.tile*.6)&&p.y>=art.tile-art.pad-Math.floor(art.tile*.6)),'reading page sits in the bottom-right object region');
    }
  }
});

test('Flat 2D and critters share identical scene geometry and motion at each detail',async()=>{
  const critter=await createPixelIdentity('agent-87');
  const roles={b:'B',o:'O',d:'D',i:'E',l:'L',w:'W',p:'P'};
  const shape=(frame,art,action)=>frame.pixels.map(p=>({
    x:p.x-(action==='thinking'?art.tile:art.tile-art.pad),y:p.y-(action==='thinking'?0:art.tile-art.pad),role:roles[p.role]||p.role,
  }));
  for(const detail of [16,12,8])for(const {id} of PIXEL_ACTIONS.filter(a=>!['default','christmas'].includes(a.id)))for(let phase=0;phase<8;phase++){
    const referenceArt=getPixelArtwork(critter,detail);
    const reference=shape(actionPixelFrame(critter,referenceArt,id,phase),referenceArt,id);
    for(const icon of FLAT_PIXEL_AVATARS){
      const art=getPixelArtwork(icon,detail);
      assert.deepEqual(shape(actionPixelFrame(icon,art,id,phase),art,id),reference,`${icon.name}/${detail}/${id}/${phase} uses the critter object and motion`);
    }
  }
});

test('scene transport beams up, clears, and beams down without matching avatar pixels to objects',()=>{
  const colors={b:'#f094b7',_paper:'#fff5df'};
  const source={tile:22,colors,pixels:[{x:3,y:15,role:'b'},{x:4,y:16,role:'b'}]};
  const target={tile:22,colors,pixels:[{x:17,y:16,role:'_paper'},{x:18,y:17,role:'_paper'}],initial:source};
  const beam=progress=>transitionPixelFrame(target,progress,'beam');
  assert.equal(beam(0),source);
  assert.equal(beam(1),target);
  const outgoing=[],incoming=[];
  for(let step=1;step<100;step++){
    const progress=step/100,frame=beam(progress);
    if(progress<.46){
      outgoing.push(...frame.pixels);
      assert(frame.pixels.every(p=>(p.x===3||p.x===4)&&p.role==='b'),'departing pixels stay in their own columns and colors');
      assert.deepEqual(frame,transitionPixelFrame({...target,pixels:[]},progress,'beam'),'departure never depends on the next object shape');
    }else if(progress<=.54)assert.equal(frame.pixels.length,0,'the old scene fully clears before the next forms');
    else{
      incoming.push(...frame.pixels);
      assert(frame.pixels.every(p=>(p.x===17||p.x===18)&&p.role==='_paper'),'incoming pixels belong only to the new scene');
      assert.deepEqual(frame,transitionPixelFrame({...target,initial:{...source,pixels:[]}},progress,'beam'),'arrival never depends on the old avatar outline');
    }
    assert(frame.pixels.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.y>=0&&p.y<22));
    assert.equal(new Set(frame.pixels.map(p=>`${p.x}:${p.y}`)).size,frame.pixels.length);
  }
  assert(outgoing.some(p=>p.y<15),'the outgoing scene lifts into vertical pixel streaks');
  assert(incoming.some(p=>p.y<16),'the incoming scene descends from above');
  assert.deepEqual(beam(.99).pixels,target.pixels,'the destination settles exactly before transport ends');
});

test('dissolve scatters the complete scene into separate pixels before rebuilding a new one',()=>{
  const icon=FLAT_PIXEL_AVATARS[0],art=getPixelArtwork(icon);
  const source=scenePixelFrame(icon,art),target=scenePixelFrame(icon,art,'reading');
  const plan={...target,initial:source},alternative={...scenePixelFrame(icon,art,'processing'),initial:source};
  const middle=transitionPixelFrame(plan,.3);
  assert(middle.pixels.length>0&&middle.pixels.length<source.pixels.length,'evaporation removes individual pixels rather than fading an intact shape');
  assert.notDeepEqual(middle.pixels,transitionPixelFrame(plan,.3,'beam').pixels,'scatter and vertical beam have visibly different movement');
  assert.deepEqual(middle.pixels,transitionPixelFrame(alternative,.3).pixels,'outgoing avatar pixels never chase the incoming object');
  assert.equal(transitionPixelFrame(plan,.5).pixels.length,0);
  assert.deepEqual(transitionPixelFrame(plan,.8).pixels,transitionPixelFrame({...target,initial:{...source,pixels:[]}},.8).pixels,'reforming pixels start independently from the new scene');
  assert.deepEqual(transitionPixelFrame(plan,1).pixels,target.pixels);
  for(const style of['beam','dissolve'])for(const detail of[16,12,8]){
    const artwork=getPixelArtwork(icon,detail);
    for(const {id} of PIXEL_ACTIONS){
      const goal={...scenePixelFrame(icon,artwork,id),initial:scenePixelFrame(icon,artwork)};
      for(let step=0;step<=24;step++){
        const frame=transitionPixelFrame(goal,step/24,style);
        assert(frame.pixels.every(p=>Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<frame.tile&&p.y>=0&&p.y<frame.tile));
        assert.equal(new Set(frame.pixels.map(p=>`${p.x}:${p.y}`)).size,frame.pixels.length);
      }
    }
  }
});

test('search uses avatar colors, and all returns preserve their source and destination colors',async()=>{
  const icons=[...FLAT_PIXEL_AVATARS,await createPixelIdentity('agent-87')];
  for(const icon of icons)for(const detail of[16,12,8]){
    const art=getPixelArtwork(icon,detail),rest=actionPixelFrame(icon,art);
    const base=art.layers?'b':'B',outline=art.layers?'o':'O';
    for(const action of['searching'])for(let phase=0;phase<8;phase++){
      const frame=actionPixelFrame(icon,art,action,phase);
      assert(frame.pixels.some(p=>p.role===base),`${icon.name}/${detail}/${action} keeps its primary color`);
      assert(frame.pixels.some(p=>p.role===outline));
      assert(frame.pixels.every(p=>icon.colors[p.role]||(action==='searching'&&p.role==='_glass')),'objects use the avatar palette with an opaque white search lens');
      if(action==='searching'){
        assert.equal(frame.colors._glass,'#FFFFFF');
        assert(frame.pixels.some(p=>p.role==='_glass'),'the lens remains opaque at every detail and scan position');
      }
    }
    for(const {id:action} of PIXEL_ACTIONS.filter(action=>action.id!=='default')){
      const source=actionPixelFrame(icon,art,action,3),plan={...rest,initial:source};
      const roles=new Set([...source.pixels,...rest.pixels].map(p=>p.role));
      assert.equal(transitionPixelFrame(plan,0),source,'return begins at the exact current object');
      assert.deepEqual(transitionPixelFrame(plan,1).pixels,rest.pixels,'return ends at the original avatar');
      for(const progress of[.25,.5,.65]){
        const frame=transitionPixelFrame(plan,progress);
        assert(frame.pixels.every(p=>/^#[0-9a-f]{6}$/i.test(frame.colors[p.role])),'moving colors remain defined');
        assert(frame.pixels.every(p=>roles.has(p.role)),'the shared morph uses only actual source and destination colors');
      }
    }
  }
  // Dark contours follow the same color handoff as any other pixels.
  const colors={o:'#222222',i:'#111111',l:'#eeeeee'};
  const source={tile:20,colors,pixels:[{x:2,y:2,role:'o'}]};
  const target={tile:20,colors,pixels:[{x:16,y:16,role:'i'}],initial:source};
  for(const progress of[.1,.25,.5,.65,.9]){
    const frame=transitionPixelFrame(target,progress);
    assert(frame.pixels.every(p=>p.role==='o'||p.role==='i'),'no temporary light recoloring');
  }
});

test('Otto keeps its one-pixel-longer upper arms and their complete rim while blinking',()=>{
  const icon=FLAT_PIXEL_AVATARS[0],art=getPixelArtwork(icon,16);
  assert.equal(art.n,16);assert.equal(art.tile,22,'longer arms retain the approved grid and padding');
  assert.deepEqual(art.overflow,[{x:2,y:8,role:'o'},{x:19,y:8,role:'o'}],'the padded tile preserves both extended arm rims');
  const body=art.layers.find(layer=>layer.id==='body').cells;
  for(const [y,left,right] of [[5,0,15],[6,1,14],[7,2,13],[8,3,12]]){
    const fill=Array.from({length:16},(_,x)=>x).filter(x=>body[y*16+x]==='b');
    assert.deepEqual(fill,Array.from({length:right-left+1},(_,x)=>x+left),'each stepped arm extends exactly one pixel outward');
  }
  const rim=art.overflow;
  for(const closed of[false,true]){
    const frame=blinkPixelFrame(icon,art,closed);
    for(const p of rim)assert(frame.pixels.some(pixel=>pixel.x===p.x&&pixel.y===p.y&&pixel.role==='o'),'the arm rim remains visible through paired blinks');
  }
  const rest=actionPixelFrame(icon,art),reading=actionPixelFrame(icon,art,'reading',3);
  assert.equal(transitionPixelFrame({...reading,initial:rest},0),rest);
  assert.equal(transitionPixelFrame({...rest,initial:reading},1).pixels,rest.pixels);
});

test('every action export keeps the default avatar underneath its foreground objects',async()=>{
  for(const icon of [...FLAT_PIXEL_AVATARS,await createPixelIdentity('agent-87')])for(const detail of[16,12,8]){
    const art=getPixelArtwork(icon,detail),base=actionPixelFrame(icon,art);
    for(const {id} of PIXEL_ACTIONS){
      const foreground=id==='default'?null:actionPixelFrame(icon,art,id,3);
      const expected=new Map(base.pixels.map(p=>[`${p.x}:${p.y}`,p.role]));
      for(const p of foreground?.pixels||[])expected.set(`${p.x}:${p.y}`,p.role);
      const composed=scenePixelFrame(icon,art,id,3);
      assert.deepEqual(new Map(composed.pixels.map(p=>[`${p.x}:${p.y}`,p.role])),expected,`${icon.name}/${detail}/${id} keeps the avatar behind the object`);
      if(foreground && id !== 'christmas'){
        const all=Array.from({length:8},(_,phase)=>actionPixelFrame(icon,art,id,phase).pixels).flat();
        const left=Math.min(...all.map(p=>p.x)),top=Math.min(...all.map(p=>p.y));
        const right=Math.max(...all.map(p=>p.x))+1,bottom=Math.max(...all.map(p=>p.y))+1;
        assert(right-left<=Math.floor(art.tile*(id==='thinking'?1:.6))&&bottom-top<=Math.floor(art.tile*.6),'objects fit their scene region; the wider thought cloud may reach the tile edges');
        assert.equal(right,id==='thinking'?art.tile:art.tile-art.pad,'objects retain their fixed corner anchor');
        if(id==='thinking')assert.equal(top,0,'thought clouds cover the upper-right corner');
        else assert.equal(bottom,art.tile-art.pad,'objects align to the padded bottom edge');
      }
    }
  }
});

test('one shared clock owns independent2.5s blinks, scene changes, reduced motion, visibility and teardown',()=>{
  const icon=FLAT_PIXEL_AVATARS[0],art=getPixelArtwork(icon);
  const paths=Object.entries(pixelFramePaths(actionPixelFrame(icon,art))).map(([role,d])=>`<path d="${d}" fill="${icon.colors[role]}"/>`).join('');
  const overlay=Object.entries({...icon.colors,...PIXEL_ACTION_COLORS}).map(([role,color])=>`<path data-action-role="${role}" fill="${color}" d=""/>`).join('');
  const blink=Object.entries(icon.colors).map(([role,color])=>`<path data-blink-role="${role}" fill="${color}" d=""/>`).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg"><g data-pixel-rest="">${paths}</g><g data-pixel-blink="">${blink}</g><g data-pixel-action="">${overlay}</g></svg>`;
  const dom=new JSDOM(svg+svg,{pretendToBeVisual:true}),win=dom.window,doc=win.document;
  const frames=new Map();let next=0,hidden=false;
  win.requestAnimationFrame=callback=>{frames.set(++next,callback);return next;};win.cancelAnimationFrame=id=>frames.delete(id);
  const media=new win.EventTarget();media.matches=false;win.matchMedia=()=>media;
  Object.defineProperty(doc,'hidden',{get:()=>hidden});
  let observer;win.IntersectionObserver=class{constructor(callback){this.callback=callback;this.observed=new Set();observer=this;}observe(svg){this.observed.add(svg);}unobserve(svg){this.observed.delete(svg);}disconnect(){this.disconnected=true;}};
  const [first,second]=doc.querySelectorAll('svg');
  const tick=time=>{const callbacks=[...frames.values()];frames.clear();callbacks.forEach(callback=>callback(time));};
  let disposeFirst=bindPixelAction(first,art,icon,'default','first');
  const disposeSecond=bindPixelAction(second,art,icon,'default','second');
  try{
    assert.equal(frames.size,1);
    const starts=[[],[]],previous=[false,false];
    // The first sample can fall inside a blink; measure complete cycles afterward.
    for(let time=0;time<=10000;time+=10){tick(time);[first,second].forEach((svg,i)=>{const closed=svg.dataset.pixelBlink==='closed';if(time>0&&closed&&!previous[i])starts[i].push(time);previous[i]=closed;});}
    for(const times of starts){assert(times.length>=3);for(let i=1;i<times.length;i++)assert.equal(times[i]-times[i-1],2500);}
    assert.notEqual(starts[0][0],starts[1][0],'instances have different blink phases');
    let now=10000;
    const advance=delta=>tick(now+=delta);
    const duration=PIXEL_TRANSITION_DURATION;
    const empty={tile:art.tile,colors:icon.colors,pixels:[]};
    const assertPortrait=()=>assert.notEqual(
      first.querySelector('[data-pixel-rest]').style.display==='none' && first.querySelector('[data-pixel-blink]').style.display==='none',
      true,'the avatar remains visible through every foreground transport');
    disposeFirst=bindPixelAction(first,art,icon,'reading','first');advance(duration/2);
    assert.equal(first.dataset.pixelState,'transition');assertPortrait();
    assert.equal(first.querySelector('[data-pixel-action]').style.opacity,'1','Default-to-action transport uses opaque pixels');
    const entrance=pixelFramePaths(transitionPixelFrame({
      ...actionPixelFrame(icon,art,'reading',3),initial:empty,
    },.5));
    for(const path of first.querySelectorAll('[data-action-role]')){
      assert.equal(path.getAttribute('d'),entrance[path.dataset.actionRole]||'','Default-to-action clears between beam up and down');
    }
    assertPortrait();
    advance(duration/4);
    const before=first.querySelector('[data-pixel-action]').innerHTML;
    const beforeOpacity=first.querySelector('[data-pixel-action]').style.opacity;
    const body=first.querySelector('[data-pixel-rest]').innerHTML;
    disposeFirst=bindPixelAction(first,art,icon,'processing','first');
    assert.equal(first.querySelector('[data-pixel-action]').innerHTML,before,'interrupted transitions start at the current pixel frame');
    assert.equal(first.querySelector('[data-pixel-action]').style.opacity,beforeOpacity,'interrupted object entrances preserve opacity');
    advance(duration);assert.equal(first.dataset.pixelState,'processing');assert.equal(frames.size,1);
    const spinner=first.querySelector('[data-pixel-action]').innerHTML;
    advance(499);assert.equal(first.querySelector('[data-pixel-action]').innerHTML,spinner,'spinner holds its sampled rotation until the next turn step');
    setPixelEmotion(first,'happy');
    assert.equal(first.dataset.pixelEmotion,'happy');
    assert.equal(first.querySelector('[data-pixel-action]').innerHTML,spinner,'emotion changes preserve the running foreground');
    assert.equal(frames.size,1,'emotion updates reuse the document clock');
    advance(1);assert.notEqual(first.querySelector('[data-pixel-action]').innerHTML,spinner,'spinner advances every500ms');
    setPixelEmotion(first,'default');
    const held=first.querySelector('[data-pixel-action]').innerHTML;
    hidden=true;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(frames.size,0);
    advance(5000);hidden=false;doc.dispatchEvent(new win.Event('visibilitychange'));advance(10);
    assert.equal(first.querySelector('[data-pixel-action]').innerHTML,held,'hidden time is not added to the action');
    observer.callback([{target:first,isIntersecting:false},{target:second,isIntersecting:false}]);assert.equal(frames.size,0);
    observer.callback([{target:first,isIntersecting:true}]);assert.equal(frames.size,1);
    media.matches=true;media.dispatchEvent(new win.Event('change'));assert.equal(frames.size,0);assert.equal(second.querySelector('[data-pixel-rest]').style.display,'');
    media.matches=false;media.dispatchEvent(new win.Event('change'));assert.equal(frames.size,1);
    disposeFirst=bindPixelAction(first,art,icon,'default','first');advance(10);advance(duration/2);
    assert.equal(first.dataset.pixelState,'transition');assertPortrait();
    const expected=pixelFramePaths(transitionPixelFrame({
      ...empty,initial:actionPixelFrame(icon,art,'processing',3),
    },.5));
    for(const path of first.querySelectorAll('[data-action-role]')){
      assert.equal(path.getAttribute('d'),expected[path.dataset.actionRole]||'','return to default uses the shared beam transport');
    }
    assert.equal(first.querySelector('[data-pixel-action]').style.opacity,'1','returning pixels stay fully visible through the morph');
    assertPortrait();
    advance(duration/2);assert.equal(first.dataset.pixelState,'default');
    assert.equal(first.querySelector('[data-pixel-action]').style.display,'none');
    for(const {id} of PIXEL_ACTIONS.filter(item=>item.id!=='default')){
      const initialStep=['reading','searching','thinking','processing'].includes(id)?3:0;
      disposeFirst=bindPixelAction(first,art,icon,id,'first');
      advance(10); // Rebinding the sole visible entry restarts the shared clock.
      advance(duration/2);
      assert.equal(first.dataset.pixelState,'transition');assertPortrait();
      assert.equal(first.querySelector('[data-pixel-action]').style.opacity,'1',`${id} enters with opaque moving pixels`);
      const arriving=pixelFramePaths(transitionPixelFrame({
        ...actionPixelFrame(icon,art,id,initialStep),initial:empty,
      },.5));
      for(const path of first.querySelectorAll('[data-action-role]')){
        assert.equal(path.getAttribute('d'),arriving[path.dataset.actionRole]||'',`${id} uses the same clear beat after Default`);
      }
      advance(duration/4);
      const beamingDown=pixelFramePaths(transitionPixelFrame({
        ...actionPixelFrame(icon,art,id,initialStep),initial:empty,
      },.75));
      for(const path of first.querySelectorAll('[data-action-role]')){
        assert.equal(path.getAttribute('d'),beamingDown[path.dataset.actionRole]||'',`${id} beams down only the destination foreground`);
      }
      advance(duration/4);
      assert.equal(first.dataset.pixelState,id);
      const firstBeat=pixelFramePaths(actionPixelFrame(icon,art,id,initialStep));
      for(const path of first.querySelectorAll('[data-action-role]'))
        assert.equal(path.getAttribute('d'),firstBeat[path.dataset.actionRole]||'',`${id} begins at its intended first beat`);
      assert.equal(first.querySelector('[data-pixel-rest]').innerHTML,body,'scene changes never morph or replace avatar artwork');
      assert(first.querySelector('[data-pixel-rest]').style.display!=='none'||first.querySelector('[data-pixel-blink]').style.display!=='none',`${id} retains its avatar backdrop`);
      disposeFirst=bindPixelAction(first,art,icon,'default','first');
      advance(10);
      advance(duration/2);
      const returning=pixelFramePaths(transitionPixelFrame({
        ...empty,initial:actionPixelFrame(icon,art,id,initialStep),
      },.5));
      assert.equal(first.dataset.pixelState,'transition');assertPortrait();
      for(const path of first.querySelectorAll('[data-action-role]')){
        assert.equal(path.getAttribute('d'),returning[path.dataset.actionRole]||'',`${id} beams back to Default using the same transport`);
      }
      assert.equal(first.querySelector('[data-pixel-action]').style.opacity,'1');
      advance(duration/2);
      assert.equal(first.dataset.pixelState,'default');
      assert.equal(first.querySelector('[data-pixel-action]').style.display,'none');
    }
    // Sample both transition styles through interrupted object changes and the
    // clear midpoint. At least one original portrait layer must always show.
    for(const style of ['dissolve','beam'])for(const id of ['reading','thinking','fetching-data','default']){
      disposeFirst=bindPixelAction(first,art,icon,id,'first',style);
      advance(10);
      for(let sample=0;sample<13;sample++) {advance(duration/24);assertPortrait();}
      const interrupted=first.querySelector('[data-pixel-action]').innerHTML;
      disposeFirst=bindPixelAction(first,art,icon,id==='default'?'searching':'default','first',style);
      assert.equal(first.querySelector('[data-pixel-action]').innerHTML,interrupted,'switching mid-transport preserves the current object');
      assertPortrait();advance(10);advance(duration);assertPortrait();
    }
    disposeFirst=bindPixelAction(first,art,icon,'reading','first');
    advance(10);
    advance(duration);
    const activeBlinks=[];let wasClosed=first.dataset.pixelBlink==='closed';
    for(let i=0;i<520;i++){
      tick(now+=10);const closed=first.dataset.pixelBlink==='closed';
      if(closed&&!wasClosed)activeBlinks.push(now);wasClosed=closed;
    }
    assert(activeBlinks.length>=2,'avatar continues blinking while an action runs');
    for(let i=1;i<activeBlinks.length;i++)assert.equal(activeBlinks[i]-activeBlinks[i-1],2500);
  }finally{disposeFirst();disposeSecond();assert.equal(frames.size,0);assert.equal(observer.observed.size,0);assert(observer.disconnected);dom.window.close();}
});
