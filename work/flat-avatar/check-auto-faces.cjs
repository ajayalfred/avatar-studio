const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const markup=fs.readFileSync('work/flat-avatar/avatar.html','utf8');
assert(!markup.includes('data-flat-face-action='),'facial Random is absent');
const scripts=['expressions.js','avatar.js'].map(name=>fs.readFileSync(`work/flat-avatar/${name}`,'utf8'));
function scene(reduced=false){
 let now=0,pending=null,nextTimer=1,seed=731;
 const timers=new Map(),media={matches:reduced,addEventListener(_,cb){this.change=cb;},removeEventListener(_,cb){if(this.change===cb)delete this.change;}};
 const node=()=>({attrs:{},events:{},getAttribute(k){return this.attrs[k]??null;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,cb){this.events[k]=cb;},removeEventListener(k,cb){if(this.events[k]===cb)delete this.events[k];}});
 const avatars=[...markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(([source])=>{
  const parts={};
  for(const match of source.matchAll(/<(?:path|g|ellipse)\b[^>]*\bdata-part="([^"]+)"[^>]*>/g)){
   const part=node();
   for(const attr of match[0].matchAll(/([\w-]+)="([^"]*)"/g))part.attrs[attr[1]]=attr[2];
   parts[match[1]]=part;
  }
  return {parts,dataset:{flatAvatar:source.match(/data-flat-avatar="([^"]+)"/)[1],points:source.match(/data-points="([^"]+)"/)[1],holes:source.match(/data-holes="([^"]+)"/)?.[1]},querySelector:selector=>parts[selector.match(/data-part="([^"]+)"/)[1]]};
 });
 const buttons=attribute=>[...markup.matchAll(new RegExp(`<button[^>]*${attribute}="([^"]+)"[^>]*>`,'g'))].map(match=>{
  const key={'data-flat-action':'flatAction','data-flat-activity':'flatActivity','data-flat-expression':'flatExpression','data-flat-costume':'flatCostume'}[attribute];
  const button=node();button.dataset={[key]:match[1]};
  for(const attr of match[0].matchAll(/([\w-]+)="([^"]*)"/g))button.attrs[attr[1]]=attr[2];
  return button;
 });
 const actions=buttons('data-flat-action'),expressions=buttons('data-flat-expression'),activities=buttons('data-flat-activity'),costumes=buttons('data-flat-costume');
 const demo={dataset:{},querySelectorAll:selector=>selector==='[data-flat-avatar]'?avatars:selector==='[data-flat-action]'?actions:selector==='[data-flat-expression]'?expressions:selector==='[data-flat-activity]'?activities:selector==='[data-flat-costume]'?costumes:[]};
 const document={hidden:false,events:{},getElementById:()=>demo,addEventListener(k,cb){this.events[k]=cb;},removeEventListener(k,cb){if(this.events[k]===cb)delete this.events[k];}};
 const window={matchMedia:()=>media},math=Object.create(Math);
 math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const context=vm.createContext({document,window,Math:math,performance:{now:()=>now},requestAnimationFrame:cb=>(pending=cb,1),cancelAnimationFrame(){pending=null;},setTimeout(cb,delay){const id=nextTimer++;timers.set(id,{at:now+delay,cb});return id;},clearTimeout(id){timers.delete(id);}});
 scripts.forEach(script=>vm.runInContext(script,context));
 const signature=avatar=>['eye-left','eye-right','smile','brow-left','brow-right'].map(name=>{
  const {id,...appearance}=avatar.parts[name].attrs;return JSON.stringify(appearance);
 }).join('');
 const faces=()=>avatars.map(signature),bodies=()=>avatars.map(avatar=>avatar.parts.body.attrs.d),rest=faces(),restBodies=bodies();
 function step(time){
  assert(time>=now,'the test clock advances monotonically');
  for(;;){
   const timer=[...timers].filter(([,entry])=>entry.at<=time).sort((a,b)=>a[1].at-b[1].at)[0];
   if(!timer)break;timers.delete(timer[0]);now=timer[1].at;timer[1].cb();
  }
  now=time;if(pending){const cb=pending;pending=null;cb(time);}
  avatars.forEach(avatar=>Object.values(avatar.parts).forEach(part=>assert(!/NaN|undefined|Infinity/.test((part.attrs.d||'')+(part.attrs.transform||'')),'facial cycling stays finite')));
 }
 const click=name=>{
  const button=[...actions,...expressions,...activities,...costumes].find(button=>(button.dataset.flatAction||button.dataset.flatExpression||button.dataset.flatActivity||button.dataset.flatCostume)===name);
  assert(button,`accessible ${name} control exists`);button.events.click();
 };
 return {window,document,demo,avatars,expressions,activities,costumes,faces,bodies,rest,restBodies,step,click,media,timers,pending:()=>pending,
  activate:()=>window.flatAvatar.activate(),deactivate:()=>window.flatAvatar.deactivate(),remount(){vm.runInContext(scripts[1],context);},hide(){document.hidden=true;document.events.visibilitychange();},show(){document.hidden=false;document.events.visibilitychange();}};
}

module.exports={scene};
if(require.main===module){
const auto=scene();auto.activate();auto.step(400);
assert.equal(new Set(auto.faces()).size,9,'page activation deals Look and all eight facial motions');
assert(auto.expressions.every(button=>button.attrs['aria-pressed']!=='true'),'automatic playback leaves named controls unselected');
const first=auto.faces();
for(let time=500;time<=7000;time+=100)auto.step(time);
assert(auto.faces().filter((face,index)=>face!==first[index]).length>10,'avatars independently advance beyond their first facial motion');
assert(new Set(auto.faces()).size>3,'later cycles remain varied');
auto.click('jump');auto.step(7400);
assert(auto.avatars.some(avatar=>!avatar.parts.character.attrs.transform.endsWith('scale(1 1)')),'body controls work alongside automatic faces');
for(let time=7500;time<=14000;time+=100)auto.step(time);
assert(new Set(auto.faces()).size>3,'body actions do not stop facial cycling');
auto.avatars.forEach(avatar=>assert(avatar.parts.character.attrs.transform.endsWith('scale(1 1)'),'automatic faces do not start body gestures'));
auto.hide();assert.deepEqual(auto.faces(),auto.rest);assert.equal(auto.pending(),null);
auto.step(20000);assert.deepEqual(auto.faces(),auto.rest,'hidden avatars stay at rest');
auto.show();auto.step(20400);assert.equal(new Set(auto.faces()).size,9,'automatic faces resume when visible');
auto.deactivate();assert.deepEqual(auto.faces(),auto.rest);assert.equal(auto.pending(),null);
auto.step(22000);auto.activate();auto.step(22400);assert.equal(new Set(auto.faces()).size,9,'returning to the flat tab resumes automatic mode');

for(const name of ['happy','curious','focused','thinking','wink','aha','listening','reassure','look']){
 const manual=scene();manual.activate();manual.step(700);
 const before=manual.faces(),bodies=manual.bodies();manual.click(name);manual.step(700);
 assert.deepEqual(manual.faces(),before,`${name} blends from each automatic face without snapping`);
 assert.deepEqual(manual.bodies(),bodies,`${name} preserves local Look turns at handoff`);
 manual.step(2100);assert.equal(new Set(manual.faces()).size,1,`${name} synchronizes all avatars`);
 manual.step(6300);assert.deepEqual(manual.faces(),manual.rest,`${name} completes normally`);
 manual.step(18000);assert.deepEqual(manual.faces(),manual.rest,`${name} stops automatic cycling until reload`);
 manual.hide();manual.show();manual.step(19000);assert.deepEqual(manual.faces(),manual.rest,'visibility changes preserve manual mode');
 manual.deactivate();manual.activate();manual.step(20000);assert.deepEqual(manual.faces(),manual.rest,'tab changes preserve manual mode');
}

const reduced=scene(true);reduced.activate();reduced.step(400);
assert.equal(new Set(reduced.faces()).size,9,'reduced motion starts with varied static facial poses');
const still=reduced.faces();reduced.step(20000);assert.deepEqual(reduced.faces(),still,'reduced motion does not cycle facial animations');
assert.equal(reduced.pending(),null,'static automatic faces do not run an animation loop');
reduced.click('focused');reduced.step(20260);assert.equal(new Set(reduced.faces()).size,1,'reduced-motion named controls still synchronize');
reduced.step(25260);assert.deepEqual(reduced.faces(),reduced.rest,'manual faces retain their five-second reset');
const preference=scene();preference.activate();preference.step(700);
preference.media.matches=true;preference.media.change();preference.step(1000);
const staticFaces=preference.faces();preference.step(10000);assert.deepEqual(preference.faces(),staticFaces,'changing the motion preference stops automatic animation');
preference.media.matches=false;preference.media.change();preference.step(10400);
assert(new Set(preference.faces()).size>3,'normal facial cycling resumes when reduced motion is disabled');
assert.equal(auto.timers.size,0,'automatic cycling does not accumulate timeout callbacks');
console.log('Passed: automatic varied facial cycles, independent completion, body-action coexistence, smooth synchronized manual overrides, no facial Random button, visibility/tab suspension and reduced-motion preferences.');

}
