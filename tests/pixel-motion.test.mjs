import assert from 'node:assert/strict';
import test from 'node:test';
import {JSDOM} from 'jsdom';
import {FLAT_PIXEL_AVATARS} from '../src/pixel-omni/flat-cast.js';
import {createPixelIdentity,getPixelArtwork,REPRESENTATIVE_SEEDS} from '../src/pixel-omni/generator.js';
import {PIXEL_ACTIONS,PIXEL_ACTION_COLORS,actionPixelFrame,blinkPixelFrame} from '../src/pixel-omni/activities.js';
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
      assert.equal(Math.min(...paper.map(p=>p.x))+Math.max(...paper.map(p=>p.x))+1,art.tile,'reading object is horizontally centered');
      assert.equal(Math.min(...paper.map(p=>p.y))+Math.max(...paper.map(p=>p.y))+1,art.tile,'reading object is vertically centered');
    }
  }
});

test('one shared clock owns independent2.5s blinks, scene changes, reduced motion, visibility and teardown',()=>{
  const icon=FLAT_PIXEL_AVATARS[0],art=getPixelArtwork(icon);
  const paths=Object.entries(pixelFramePaths(actionPixelFrame(icon,art))).map(([role,d])=>`<path d="${d}" fill="${icon.colors[role]}"/>`).join('');
  const overlay=Object.entries({...icon.colors,...PIXEL_ACTION_COLORS}).map(([role,color])=>`<path data-action-role="${role}" fill="${color}" d=""/>`).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg"><g data-pixel-rest="">${paths}</g><g data-pixel-action="">${overlay}</g></svg>`;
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
    disposeFirst=bindPixelAction(first,art,icon,'tinkering','first');
    assert.equal(first.querySelector('[data-pixel-action]').innerHTML,before,'interrupted transitions start at the current pixel frame');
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
  }finally{disposeFirst();disposeSecond();assert.equal(frames.size,0);assert.equal(observer.observed.size,0);assert(observer.disconnected);dom.window.close();}
});
