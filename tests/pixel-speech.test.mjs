import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement as h, StrictMode, act} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {PixelOmniSpeech} from '../packages/pixel/dist/index.js';
import {otto} from '../packages/pixel/dist/avatars/otto.js';
import {bindSpeechShimmer} from '../packages/pixel/src/speech-motion.js';
import {bindSpeechStream, SPEECH_WORD_INTERVAL} from '../packages/pixel/src/speech-stream.js';

test('speech reveals whole words with one shared timeout, pauses, appends and cleans up',()=>{
  const dom=new JSDOM('<span id="a"></span><span id="b"></span>',{pretendToBeVisual:true});
  const win=dom.window,doc=win.document,timers=new Map(),observers=[],state={};
  let hidden=false,next=0;
  Object.defineProperty(doc,'hidden',{get:()=>hidden});
  const media=new win.EventTarget();media.matches=false;win.matchMedia=()=>media;
  win.setTimeout=(callback,delay)=>{assert.equal(delay,SPEECH_WORD_INTERVAL);timers.set(++next,callback);return next;};
  win.clearTimeout=id=>timers.delete(id);
  win.IntersectionObserver=class {
    constructor(callback){this.callback=callback;observers.push(this);}
    observe(){} unobserve(){} disconnect(){this.disconnected=true;}
  };
  const tick=()=>{const [id,callback]=timers.entries().next().value;timers.delete(id);callback();};
  const [a,b]=doc.querySelectorAll('span');
  let disposeA=bindSpeechStream(a,'One two three',{state}),disposeB=bindSpeechStream(b,'Four five six');
  try {
    assert.equal(a.textContent,'One ');assert.equal(timers.size,0,'offscreen streams wait');
    assert.equal(observers.length,1);
    observers[0].callback([{target:a,isIntersecting:true},{target:b,isIntersecting:true}]);
    assert.equal(timers.size,1,'all visible speakers share a timer');
    tick();assert.equal(a.textContent,'One two ');assert.equal(b.textContent,'Four five ');
    hidden=true;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(timers.size,0);
    hidden=false;doc.dispatchEvent(new win.Event('visibilitychange'));assert.equal(timers.size,1);
    observers[0].callback([{target:b,isIntersecting:false}]);
    tick();assert.equal(a.textContent,'One two three');assert.equal(b.textContent,'Four five ');
    assert.equal(a.dataset.speechStream,'complete');assert.equal(timers.size,0);
    disposeA();disposeA=bindSpeechStream(a,'One two three four',{state});
    assert.equal(a.textContent,'One two three ','appended messages keep their revealed words');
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
    assert.equal(doc.querySelector('[data-pixel-speech]').style.maxWidth,'min(220px, 100%)');
    assert(!html.includes('messageShimmer=')&&!html.includes('messageMaxWidth='),'speech props never leak into the SVG');
    assert(!renderToStaticMarkup(h(PixelOmniSpeech,{avatar:otto,message:' \n ',animated:false})).includes('data-pixel-speech='));
  } finally {dom.window.close();}
});

test('all four speech positions automatically point at the avatar in both themes',()=>{
  for(const [position,direction,path] of [
    ['top','column-reverse','M0 0 6 6 12 0Z'],['bottom','column','M0 6 6 0 12 6Z'],
    ['left','row-reverse','M0 0 6 6 0 12Z'],['right','row','M6 0 0 6 6 12Z'],
  ])
    for(const theme of ['light','dark']){
      const html=renderToStaticMarkup(h(PixelOmniSpeech,{avatar:otto,message:'Current task',animated:false,speechPosition:position,speechTheme:theme}));
      const dom=new JSDOM(html),doc=dom.window.document;
      try{
        const root=doc.querySelector('[data-pixel-speaker]'),arrow=doc.querySelector('[data-speech-arrow]');
        assert.equal(root.dataset.speechPosition,position);assert.equal(root.dataset.speechTheme,theme);
        assert.equal(root.style.flexDirection,direction);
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
    await render('Evaluating the returned records');
    assert.equal(actualRef,svg);assert.equal(animations.find(a=>!a.cancelled),liveAnimation);
    await render('');assert.equal(actualRef,svg);assert(liveAnimation.cancelled);
    await render('Done',{messageShimmer:false});assert.equal(actualRef,svg);
    assert.equal(win.document.querySelector('[data-speech-shimmer]').dataset.speechShimmer,'static');
    await render('New request',{speechPosition:'right',speechTheme:'dark'});assert.equal(actualRef,svg);
    await act(()=>root.unmount());assert.equal(rafs.size,0);assert(animations.every(a=>a.cancelled));
  } finally {
    await act(()=>root.unmount());dom.window.close();
    for(const [key,descriptor] of originals) {if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
  }
});
