import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement as h, StrictMode, act} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {PixelOmniSpeech} from '../packages/pixel/dist/index.js';
import {otto} from '../packages/pixel/dist/avatars/otto.js';
import {bindSpeechShimmer} from '../packages/pixel/src/speech-motion.js';
import {bindSpeechStream, speechWordDelay, SPEECH_WORD_INTERVAL} from '../packages/pixel/src/speech-stream.js';
import {bindSpeechOverlay,speechOverlayPlacement} from '../packages/pixel/src/speech-overlay.js';

test('speech reveals whole words with one shared timeout, pauses, appends and cleans up',()=>{
  const dom=new JSDOM('<span id="a"></span><span id="b"></span>',{pretendToBeVisual:true});
  const win=dom.window,doc=win.document,timers=new Map(),observers=[],state={};
  let hidden=false,next=0,time=0;
  Object.defineProperty(win.performance,'now',{value:()=>time});
  Object.defineProperty(doc,'hidden',{get:()=>hidden});
  const media=new win.EventTarget();media.matches=false;win.matchMedia=()=>media;
  win.setTimeout=(callback,delay)=>{assert(delay>=0);timers.set(++next,{callback,at:time+delay});return next;};
  win.clearTimeout=id=>timers.delete(id);
  win.IntersectionObserver=class {
    constructor(callback){this.callback=callback;observers.push(this);}
    observe(){} unobserve(){} disconnect(){this.disconnected=true;}
  };
  const tick=()=>{const [id,item]=timers.entries().next().value;timers.delete(id);time=item.at;item.callback();};
  const [a,b]=doc.querySelectorAll('span');
  let disposeA=bindSpeechStream(a,'One two three',{state}),disposeB=bindSpeechStream(b,'Four five six');
  try {
    assert.equal(a.textContent,'One ');assert.equal(timers.size,0,'offscreen streams wait');
    assert.equal(observers.length,1);
    observers[0].callback([{target:a,isIntersecting:true},{target:b,isIntersecting:true}]);
    assert.equal(timers.size,1,'all visible speakers share a timer');
    const firstWord=a.firstElementChild;
    tick();assert.equal(a.textContent,'One two ');assert.equal(b.textContent,'Four five ');
    assert.equal(a.firstElementChild,firstWord,'revealed word nodes are never replaced');
    assert.equal(SPEECH_WORD_INTERVAL,110);
    assert(speechWordDelay('Done. ')>speechWordDelay('Next '),'sentence punctuation pauses the stream');
    hidden=true;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(timers.size,0);
    hidden=false;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(timers.size,1);
    observers[0].callback([{target:b,isIntersecting:false}]);
    tick();assert.equal(a.textContent,'One two three');assert.equal(b.textContent,'Four five ');
    assert.equal(a.dataset.speechStream,'complete');assert.equal(timers.size,0);
    disposeA();disposeA=bindSpeechStream(a,'One two three four',{state});
    assert.equal(a.textContent,'One two three','appended messages keep their revealed words');
    assert.equal(a.firstElementChild,firstWord,'server appends preserve the existing word nodes');
    observers[0].callback([{target:a,isIntersecting:true}]);
    tick();assert.equal(a.textContent,'One two three four');
    media.matches=true;media.dispatchEvent(new win.Event('change'));
    assert.equal(b.textContent,'Four five six','reduced motion reveals full messages');
    assert.equal(timers.size,0);
    disposeA();disposeB();assert(observers[0].disconnected);
    media.matches=false;
    disposeA=bindSpeechStream(a,'A fresh message',{state});
    assert.equal(a.textContent,'A ','a replacement starts from its first word');
    assert.equal(observers.length,2,'last cleanup releases the document registry');
    observers[1].callback([{target:a,isIntersecting:true}]);assert.equal(timers.size,1);
    disposeA();assert.equal(timers.size,0,'unmount cancels the pending timeout');
    bindSpeechStream(b,'Immediate message',{enabled:false});assert.equal(b.textContent,'Immediate message');
  } finally {disposeA();disposeB();dom.window.close();}
});

test('frequent server appends preserve the reveal deadline and partial-word nodes',()=>{
  const dom=new JSDOM('<span></span>',{pretendToBeVisual:true}),win=dom.window;
  const node=win.document.querySelector('span'),state={},timers=new Map();
  let time=0,next=0;
  Object.defineProperty(win.performance,'now',{value:()=>time});
  win.setTimeout=(callback,delay)=>{timers.set(++next,{callback,at:time+delay});return next;};
  win.clearTimeout=id=>timers.delete(id);
  let dispose=bindSpeechStream(node,'First second',{state});
  const word=node.firstElementChild;
  const initialDeadline=[...timers.values()][0].at;
  try {
    for(const message of ['First second third','First second third fourth','First second third fourth fifth']) {
      time+=20;dispose();dispose=bindSpeechStream(node,message,{state});
      assert.equal([...timers.values()][0].at,initialDeadline,'frequent chunks never postpone the next revealed word');
      assert.equal(node.firstElementChild,word);
    }
    const [id,item]=timers.entries().next().value;timers.delete(id);time=item.at;item.callback();
    assert.equal(node.textContent,'First second ');
    dispose();dispose=bindSpeechStream(node,'Fetch',{state});
    const fragment=node.firstElementChild;
    dispose();dispose=bindSpeechStream(node,'Fetching records',{state});
    const [partialId,partial]=timers.entries().next().value;
    timers.delete(partialId);time=partial.at;partial.callback();
    assert.equal(node.firstElementChild,fragment,'completing a word does not replace or replay its prefix');
    assert.equal(fragment.textContent,'Fetching');
  } finally {dispose();assert.equal(timers.size,0);dom.window.close();}
});

test('speech SSR escapes caller text, keeps the SVG ref contract and supplies a tooltip triangle',()=>{
  const message='Checking the records.\n<not executable> & still readable.';
  const html=renderToStaticMarkup(h(PixelOmniSpeech,{avatar:otto,message,animated:false,messageMaxWidth:220}));
  const dom=new JSDOM(html),doc=dom.window.document;
  try {
    assert.equal(doc.querySelector('[role="status"] [data-speech-announcement]').textContent,message);
    assert.equal(doc.querySelector('[data-speech-measure]').style.visibility,'hidden');
    assert.equal(doc.querySelector('script, not'),null);
    assert.equal(doc.querySelector('[aria-live]').getAttribute('aria-live'),'polite');
    assert.equal(doc.querySelector('[data-speech-shimmer]').textContent,message);
    assert.equal(doc.querySelector('[data-speech-arrow]').getAttribute('shape-rendering'),'geometricPrecision');
    assert.equal(doc.querySelector('[data-speech-arrow] path').getAttribute('d'),'M0 0 6 6 12 0Z');
    assert.equal(doc.querySelector('[data-speech-avatar] > svg').getAttribute('width'),'48');
    assert.equal(doc.querySelector('[data-pixel-speech]').style.maxWidth,'min(220px, calc(100vw - 16px))');
    assert.equal(doc.querySelector('[data-pixel-speech]').style.position,'absolute','SSR fallback stays outside layout');
    assert(!html.includes('messageShimmer=')&&!html.includes('messageMaxWidth='),'speech props never leak into the SVG');
    assert(!renderToStaticMarkup(h(PixelOmniSpeech,{avatar:otto,message:' \n ',animated:false})).includes('data-pixel-speech='));
  } finally {dom.window.close();}
});

test('all four speech positions automatically point at the avatar in both themes',()=>{
  for(const [position,path] of [
    ['top','M0 0 6 6 12 0Z'],['bottom','M0 6 6 0 12 6Z'],
    ['left','M0 0 6 6 0 12Z'],['right','M6 0 0 6 6 12Z'],
  ])
    for(const theme of ['light','dark']){
      const html=renderToStaticMarkup(h(PixelOmniSpeech,{avatar:otto,message:'Current task',animated:false,speechPosition:position,speechTheme:theme}));
      const dom=new JSDOM(html),doc=dom.window.document;
      try{
        const root=doc.querySelector('[data-pixel-speaker]'),arrow=doc.querySelector('[data-speech-arrow]');
        assert.equal(root.dataset.speechPosition,position);assert.equal(root.dataset.speechTheme,theme);
        assert.equal(root.style.flexDirection,'','speech never changes the avatar layout');
        const axis=['top','bottom'].includes(position)?'left':'top';
        assert.equal(arrow.style[axis],'50%');
        assert.equal(arrow.querySelector('path').getAttribute('d'),path);
        assert.equal(root.style.getPropertyValue('--omni-speech-background'),theme==='light'?'#fff':'#000');
        assert.equal(root.style.getPropertyValue('--omni-speech-color'),theme==='light'?'#171717':'#fff');
        assert(!/[CQ]/.test(arrow.querySelector('path').getAttribute('d')),'the rejected curved tail cannot return');
        assert(!doc.querySelector('[data-pixel-avatar]').hasAttribute('speechPosition'));
        assert(!doc.querySelector('[data-pixel-avatar]').hasAttribute('speechTheme'));
        assert(!doc.querySelector('[data-pixel-avatar]').hasAttribute('messageStream'));
      }finally{dom.window.close();}
    }
});

test('floating placement honors all four sides, shifts at viewport edges and flips when needed',()=>{
  const anchor={left:350,right:398,top:250,bottom:298,width:48,height:48};
  const bubble={width:180,height:80},viewport={left:0,top:0,right:800,bottom:600};
  const insets={left:.1,right:.1,top:.1,bottom:.1};
  for(const side of ['top','right','bottom','left']) {
    const p=speechOverlayPlacement(anchor,bubble,viewport,side,insets);
    assert.equal(p.side,side);
    if(side==='top')assert(p.y+bubble.height<anchor.top+anchor.height*.1);
    if(side==='bottom')assert(p.y>anchor.bottom-anchor.height*.1);
    if(side==='left')assert(p.x+bubble.width<anchor.left+anchor.width*.1);
    if(side==='right')assert(p.x>anchor.right-anchor.width*.1);
  }
  const atTop={...anchor,top:0,bottom:48};
  assert.equal(speechOverlayPlacement(atTop,bubble,viewport,'top',insets).side,'bottom');
  const atLeft={...anchor,left:0,right:48};
  const shifted=speechOverlayPlacement(atLeft,bubble,viewport,'top',insets);
  assert.equal(shifted.x,8);assert(shifted.arrowX>=18);
});

test('floating bubbles share observers and scroll listeners and release pending layout work',()=>{
  const dom=new JSDOM('<span id="a"></span><span id="b"></span><span id="x"><svg data-speech-arrow><path/></svg></span><span id="y"><svg data-speech-arrow><path/></svg></span>',{pretendToBeVisual:true});
  const win=dom.window,doc=win.document,frames=new Map(),resizeObservers=[],visibilityObservers=[];
  let next=0,hidden=false;
  Object.defineProperty(doc,'hidden',{get:()=>hidden});
  win.requestAnimationFrame=callback=>{frames.set(++next,callback);return next;};
  win.cancelAnimationFrame=id=>frames.delete(id);
  win.ResizeObserver=class {
    constructor(callback){this.callback=callback;this.nodes=new Set();resizeObservers.push(this);}
    observe(node){this.nodes.add(node);}unobserve(node){this.nodes.delete(node);}disconnect(){this.disconnected=true;}
  };
  win.IntersectionObserver=class {
    constructor(callback){this.callback=callback;this.nodes=new Set();visibilityObservers.push(this);}
    observe(node){this.nodes.add(node);}unobserve(node){this.nodes.delete(node);}disconnect(){this.disconnected=true;}
  };
  const [a,b,x,y]=['a','b','x','y'].map(id=>doc.getElementById(id));
  for(const node of [a,b])node.getBoundingClientRect=()=>({left:200,right:248,top:200,bottom:248,width:48,height:48});
  for(const node of [x,y])node.getBoundingClientRect=()=>({width:180,height:60});
  const options={position:'top',insets:{top:.1,right:.1,bottom:.1,left:.1}};
  const disposeA=bindSpeechOverlay(a,x,options),disposeB=bindSpeechOverlay(b,y,options);
  const flush=()=>{const callbacks=[...frames.values()];frames.clear();callbacks.forEach(callback=>callback());};
  try {
    assert.equal(resizeObservers.length,1);assert.equal(visibilityObservers.length,1);
    assert.equal(resizeObservers[0].nodes.size,4);assert.equal(x.style.visibility,'visible');
    doc.dispatchEvent(new win.Event('scroll'));win.dispatchEvent(new win.Event('resize'));resizeObservers[0].callback();
    assert.equal(frames.size,1,'scroll/resize work shares a single scheduled frame');flush();
    visibilityObservers[0].callback([{target:a,isIntersecting:false}]);flush();
    assert.equal(x.style.visibility,'hidden');assert.equal(y.style.visibility,'visible');
    hidden=true;doc.dispatchEvent(new win.Event('visibilitychange'));flush();assert.equal(y.style.visibility,'hidden');
    hidden=false;doc.dispatchEvent(new win.Event('visibilitychange'));flush();assert.equal(y.style.visibility,'visible');
    b.dispatchEvent(new win.Event('pointerenter'));assert.equal(y.style.zIndex,'2147483647');
    disposeA();assert(!resizeObservers[0].disconnected);
    win.dispatchEvent(new win.Event('resize'));assert.equal(frames.size,1);disposeB();assert.equal(frames.size,0);
    assert(resizeObservers[0].disconnected);assert(visibilityObservers[0].disconnected);
    win.dispatchEvent(new win.Event('resize'));doc.dispatchEvent(new win.Event('scroll'));
    assert.equal(frames.size,0,'last cleanup removes document/window listeners');
  } finally {disposeA();disposeB();dom.window.close();}
});

test('workflow shimmer shares document subscriptions, pauses offscreen/hidden/reduced and releases native animations',()=>{
  const dom=new JSDOM('<span id="a">Fetching data</span><span id="b">Checking results</span>',{pretendToBeVisual:true});
  const win=dom.window,doc=win.document,animations=[],observers=[];
  let hidden=false,rafs=0;
  Object.defineProperty(doc,'hidden',{get:()=>hidden});
  win.requestAnimationFrame=()=>{rafs++;return 1;};
  const media=new win.EventTarget();media.matches=false;win.matchMedia=()=>media;
  win.IntersectionObserver=class {
    constructor(callback){this.callback=callback;this.nodes=new Set();observers.push(this);}
    observe(node){this.nodes.add(node);} unobserve(node){this.nodes.delete(node);} disconnect(){this.disconnected=true;}
  };
  win.HTMLElement.prototype.animate=function(keyframes,options){
    const animation={node:this,keyframes,options,state:'running',play(){this.state='running';},pause(){this.state='paused';},cancel(){this.state='cancelled';}};
    animations.push(animation);return animation;
  };
  const [a,b]=doc.querySelectorAll('span');
  const disposeA=bindSpeechShimmer(a),disposeB=bindSpeechShimmer(b);
  try {
    assert.equal(observers.length,1,'one observer per document');
    assert.equal(animations.length,2);
    assert.deepEqual(animations[0].keyframes,[{backgroundPosition:'100% 0'},{backgroundPosition:'0 0'}]);
    assert.deepEqual(animations[0].options,{duration:1800,iterations:Infinity,easing:'linear'});
    observers[0].callback([{target:a,isIntersecting:true},{target:b,isIntersecting:true}]);
    assert.equal(a.dataset.speechShimmer,'running');
    a.textContent='New step';assert.equal(animations.length,2,'streamed text does not restart the sweep');
    hidden=true;doc.dispatchEvent(new win.Event('visibilitychange'));
    assert(animations.every(a=>a.state==='paused'));assert.equal(a.style.webkitTextFillColor.toLowerCase(),'currentcolor');
    hidden=false;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(animations[0].state,'running');
    media.matches=true;media.dispatchEvent(new win.Event('change'));assert.equal(a.dataset.speechShimmer,'static');
    media.matches=false;media.dispatchEvent(new win.Event('change'));assert.equal(a.dataset.speechShimmer,'running');
    observers[0].callback([{target:a,isIntersecting:false}]);
    assert.equal(animations[0].state,'paused');assert.equal(animations[1].state,'running');
    disposeA();assert.equal(animations[0].state,'cancelled');assert(!observers[0].disconnected);
    disposeB();assert.equal(animations[1].state,'cancelled');assert(observers[0].disconnected);
    assert.equal(rafs,0,'shimmer adds no JavaScript RAF');
    const removeAgain=bindSpeechShimmer(b);assert.equal(observers.length,2,'last unmount releases the document registry');removeAgain();
  } finally {disposeA();disposeB();dom.window.close();}
});

test('message updates and toggles preserve the live avatar and StrictMode leaves no animations behind',async()=>{
  const dom=new JSDOM('<div id="root"></div>',{pretendToBeVisual:true}),win=dom.window;
  const originals=new Map(['window','document','navigator','IS_REACT_ACT_ENVIRONMENT'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  for(const [key,value] of Object.entries({window:win,document:win.document,navigator:win.navigator,IS_REACT_ACT_ENVIRONMENT:true}))
    Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
  const rafs=new Map(),animations=[];let next=0;
  win.requestAnimationFrame=callback=>{rafs.set(++next,callback);return next;};win.cancelAnimationFrame=id=>rafs.delete(id);
  const media=new win.EventTarget();media.matches=false;win.matchMedia=()=>media;
  win.HTMLElement.prototype.animate=function(){const animation={cancelled:false,play(){},pause(){},cancel(){this.cancelled=true;}};animations.push(animation);return animation;};
  const root=createRoot(win.document.getElementById('root'));let actualRef;
  const render=async(message,props={})=>act(()=>root.render(h(StrictMode,null,h(PixelOmniSpeech,{
    avatar:otto,message,background:false,ref:node=>{actualRef=node;},...props,
  }))));
  try {
    await render('Fetching data');
    const svg=actualRef,liveAnimation=animations.find(a=>!a.cancelled);
    assert.equal(svg.tagName.toLowerCase(),'svg');assert.equal(rafs.size,1);
    const popup=win.document.querySelector('[data-pixel-speech]');
    assert.equal(popup.parentElement,win.document.body,'speech escapes containing-card layout and clipping');
    assert.equal(popup.style.position,'fixed');assert(Number(popup.style.zIndex)>1000);
    assert.equal(win.document.querySelector('#root [data-pixel-speech]'),null);
    await render('Evaluating the returned records');
    assert.equal(actualRef,svg);assert.equal(animations.find(a=>!a.cancelled),liveAnimation);
    await render('');assert.equal(actualRef,svg);assert(liveAnimation.cancelled);
    await render('Done',{messageShimmer:false});assert.equal(actualRef,svg);
    assert.equal(win.document.querySelector('[data-speech-shimmer]').dataset.speechShimmer,'static');
    await render('New request',{speechPosition:'right',speechTheme:'dark'});assert.equal(actualRef,svg);
    await act(()=>root.unmount());assert.equal(rafs.size,0);assert(animations.every(a=>a.cancelled));
    assert.equal(win.document.querySelector('[data-pixel-speech]'),null,'unmount removes portaled content');
  } finally {
    await act(()=>root.unmount());dom.window.close();
    for(const [key,descriptor] of originals) {if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
  }
});
