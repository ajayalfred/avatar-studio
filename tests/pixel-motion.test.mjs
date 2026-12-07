import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {FLAT_PIXEL_AVATARS} from '../src/pixel-omni/flat-cast.js';
import {createPixelIdentity,getPixelArtwork,REPRESENTATIVE_SEEDS} from '../src/pixel-omni/generator.js';
import {PIXEL_ACTIONS,PIXEL_ACTION_COLORS,actionPixelFrame,blinkPixelFrame,scenePixelFrame} from '../src/pixel-omni/activities.js';
import {pixelFramePaths,transitionPixelFrame} from '../src/pixel-omni/poses.js';
import {bindPixelAction} from '../src/pixel-omni/motion.js';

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
      assert.equal(samples[0].colors[icon.kind==='flat'?'b':'B'],icon.colors[icon.kind==='flat'?'b':'B']);
      if(action.id!=='default')assert(new Set(samples.map(frame=>JSON.stringify(frame.pixels))).size>1,`${action.id} has purposeful motion`);
    }
    valid(blinkPixelFrame(icon,art,true));
    if(icon.kind==='flat'&&detail===16){
      assert.notDeepEqual(blinkPixelFrame(icon,art,true).pixels,rest.pixels,`${icon.name} visibly blinks`);
      const target=actionPixelFrame(icon,art,'reading',3),plan={...target,initial:rest};
      for(const progress of[0,.2,.5,.8,1])valid(transitionPixelFrame(plan,progress));
      const middle=transitionPixelFrame(plan,.5),next=actionPixelFrame(icon,art,'tinkering',3);
      assert.deepEqual(transitionPixelFrame({...next,initial:middle},0),middle);
      const paper=target.pixels.filter(p=>p.role==='_paper');
      assert(paper.every(p=>p.x>=art.tile-art.pad-Math.floor(art.tile*.6)&&p.y>=art.tile-art.pad-Math.floor(art.tile*.6)),'reading page sits in the bottom-right object region');
    }
  }
});

test('gear and search use avatar colors, and all returns preserve their source and destination colors',async()=>{
  const icons=[...FLAT_PIXEL_AVATARS,await createPixelIdentity('agent-87')];
  for(const icon of icons)for(const detail of[16,12,8]){
    const art=getPixelArtwork(icon,detail),rest=actionPixelFrame(icon,art);
    const base=art.layers?'b':'B',outline=art.layers?'o':'O';
    for(const action of['searching','tinkering'])for(let phase=0;phase<8;phase++){
      const frame=actionPixelFrame(icon,art,action,phase);
      assert(frame.pixels.some(p=>p.role===base),`${icon.name}/${detail}/${action} keeps its primary color`);
      assert(frame.pixels.some(p=>p.role===outline));
      assert(frame.pixels.every(p=>icon.colors[p.role]),'objects use only the owning avatar palette');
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

test('Otto keeps its two wider arm-rim pixels while blinking and morphing',()=>{
  const icon=FLAT_PIXEL_AVATARS[0],art=getPixelArtwork(icon,16);
  assert.equal(art.n,16);assert.equal(art.tile,22,'wider arms keep their grid with the extra requested tile padding');
  assert.deepEqual(art.overflow,[{x:2,y:8,role:'o'},{x:19,y:8,role:'o'}]);
  for(const closed of[false,true]){
    const frame=blinkPixelFrame(icon,art,closed);
    for(const rim of art.overflow)assert(frame.pixels.some(p=>p.x===rim.x&&p.y===rim.y&&p.role==='o'),'the external rim remains visible through paired blinks');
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
      if(foreground){
        const all=Array.from({length:8},(_,phase)=>actionPixelFrame(icon,art,id,phase).pixels).flat();
        const left=Math.min(...all.map(p=>p.x)),top=Math.min(...all.map(p=>p.y));
        const right=Math.max(...all.map(p=>p.x))+1,bottom=Math.max(...all.map(p=>p.y))+1;
        assert(right-left<=Math.floor(art.tile*.6)&&bottom-top<=Math.floor(art.tile*.6),'objects occupy at most 60% of each tile dimension');
        assert.equal(right,art.tile-art.pad,'objects align to the padded right edge');
        assert.equal(bottom,art.tile-art.pad,'objects align to the padded bottom edge');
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
    disposeFirst=bindPixelAction(first,art,icon,'reading','first');tick(10010);tick(10450);
    assert.equal(first.dataset.pixelState,'transition');
    const before=first.querySelector('[data-pixel-action]').innerHTML;
    const beforeOpacity=first.querySelector('[data-pixel-action]').style.opacity;
    const body=first.querySelector('[data-pixel-rest]').innerHTML;
    disposeFirst=bindPixelAction(first,art,icon,'tinkering','first');
    assert.equal(first.querySelector('[data-pixel-action]').innerHTML,before,'interrupted transitions start at the current pixel frame');
    assert.equal(first.querySelector('[data-pixel-action]').style.opacity,beforeOpacity,'interrupted object entrances preserve opacity');
    tick(11450);assert.equal(first.dataset.pixelState,'tinkering');assert.equal(frames.size,1);
    const gear=first.querySelector('[data-pixel-action]').innerHTML;
    tick(11474);assert.equal(first.querySelector('[data-pixel-action]').innerHTML,gear,'cog holds its sampled rotation until the next turn step');
    tick(11475);assert.notEqual(first.querySelector('[data-pixel-action]').innerHTML,gear,'cog advances every125ms without speeding up other scenes');
    const held=first.querySelector('[data-pixel-action]').innerHTML;
    hidden=true;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(frames.size,0);
    tick(20000);hidden=false;doc.dispatchEvent(new win.Event('visibilitychange'));tick(20010);
    assert.equal(first.querySelector('[data-pixel-action]').innerHTML,held,'hidden time is not added to the action');
    observer.callback([{target:first,isIntersecting:false},{target:second,isIntersecting:false}]);assert.equal(frames.size,0);
    observer.callback([{target:first,isIntersecting:true}]);assert.equal(frames.size,1);
    media.matches=true;media.dispatchEvent(new win.Event('change'));assert.equal(frames.size,0);assert.equal(second.querySelector('[data-pixel-rest]').style.display,'');
    media.matches=false;media.dispatchEvent(new win.Event('change'));assert.equal(frames.size,1);
    disposeFirst=bindPixelAction(first,art,icon,'default','first');tick(20020);tick(20470);
    assert.equal(first.dataset.pixelState,'transition');
    const expected=pixelFramePaths(actionPixelFrame(icon,art,'tinkering',3));
    for(const path of first.querySelectorAll('[data-action-role]')){
      assert.equal(path.getAttribute('d'),expected[path.dataset.actionRole]||'','only the foreground object fades when returning to default');
    }
    assert.equal(first.querySelector('[data-pixel-action]').style.opacity,'0.5');
    assert(first.querySelector('[data-pixel-rest]').style.display!=='none'||first.querySelector('[data-pixel-blink]').style.display!=='none','avatar is present behind the outgoing object');
    tick(21020);assert.equal(first.dataset.pixelState,'default');
    assert.equal(first.querySelector('[data-pixel-action]').style.display,'none');
    let now=21020;
    for(const {id} of PIXEL_ACTIONS.filter(item=>item.id!=='default')){
      disposeFirst=bindPixelAction(first,art,icon,id,'first');
      tick(now+=10);
      tick(now+=1000);
      assert.equal(first.dataset.pixelState,id);
      assert.equal(first.querySelector('[data-pixel-rest]').innerHTML,body,'scene changes never morph or replace avatar artwork');
      assert(first.querySelector('[data-pixel-rest]').style.display!=='none'||first.querySelector('[data-pixel-blink]').style.display!=='none',`${id} retains its avatar backdrop`);
    }
    const activeBlinks=[];let wasClosed=first.dataset.pixelBlink==='closed';
    for(let i=0;i<520;i++){
      tick(now+=10);const closed=first.dataset.pixelBlink==='closed';
      if(closed&&!wasClosed)activeBlinks.push(now);wasClosed=closed;
    }
    assert(activeBlinks.length>=2,'avatar continues blinking while an action runs');
    for(let i=1;i<activeBlinks.length;i++)assert.equal(activeBlinks[i]-activeBlinks[i-1],2500);
  }finally{disposeFirst();disposeSecond();assert.equal(frames.size,0);assert.equal(observer.observed.size,0);assert(observer.disconnected);dom.window.close();}
});
