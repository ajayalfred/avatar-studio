const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const markup=fs.readFileSync('work/flat-avatar/avatar.html','utf8');
const reduced=process.argv.includes('--reduced-motion');
let now=0,pending=null;
let nextTimer=1;const timers=new Map();
const element=()=>({attrs:{},handlers:{},getAttribute(k){return this.attrs[k]??null},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.handlers[k]=f}});
const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'SVG ids and clipping references are unique');
assert(!markup.includes('data-flat-shape'),'shape controls removed');
const avatars=[...markup.matchAll(/<svg\b[\s\S]*?<\/svg>/g)].map(([source])=>{
 const name=source.match(/data-flat-avatar="([^"]+)"/)[1],parts={};
 for(const match of source.matchAll(/<(?:path|g)\b[^>]*\bdata-part="([^"]+)"[^>]*>/g)){
  const node=element();
  for(const m of match[0].matchAll(/([\w-]+)="([^"]*)"/g))node.attrs[m[1]]=m[2];
  parts[match[1]]=node;
 }
 return {source,dataset:{flatAvatar:name,points:source.match(/data-points="([^"]+)"/)[1],holes:source.match(/data-holes="([^"]+)"/)?.[1]},parts,querySelector:s=>parts[s.match(/data-part="([^"]+)"/)[1]]};
});
assert.deepEqual(avatars.map(a=>a.dataset.flatAvatar),["starfish","circle","blob","squircle","mochi","rounded-diamond","teardrop","bean","cloud","four-petal-flower","soft-hexagon","ring","rounded-triangle","beveled-rectangle","tall-hexagon","rounded-polygon","capsule","soft-ticket","stamp","asymmetric-triangle","sun","butterfly","three-arm-octopus","fan","wavy-cushion"]);
const actionNames=[...markup.matchAll(/data-flat-action="([^"]+)"/g)].map(match=>match[1]);
assert.deepEqual(actionNames,['enter-up','jump','bounce','lean','hop-return','shuffle','celebrate','jump-spin','vertical-spin','random','look'],'Random is last in the body controls, with Look in the separate facial row');
assert(!markup.includes('data-flat-action="slide"'),'Slide in is removed');
assert(!fs.readFileSync('work/flat-avatar/avatar.js','utf8').includes('slide:'),'Slide in cannot be selected by Random');
// A synthetic blink control lets the harness exercise the automatic blink handler.
const actions=[...actionNames,'blink'].map(name=>Object.assign(element(),{dataset:{flatAction:name}}));
const expressionButtons=[...markup.matchAll(/<button[^>]*data-flat-expression="([^"]+)"[^>]*>/g)].map(match=>{
 const button=Object.assign(element(),{dataset:{flatExpression:match[1]}});
 for(const attr of match[0].matchAll(/([\w-]+)="([^"]*)"/g))button.attrs[attr[1]]=attr[2];
 return button;
});
assert.deepEqual(expressionButtons.map(b=>b.dataset.flatExpression),['happy','curious','focused','thinking','wink','aha','listening','reassure'],'eight restrained expressions without a Reset button');
assert(!markup.includes('Reset facial expression'),'manual Reset is removed');
assert(!markup.includes('data-flat-action="blink"'),'blinking is automatic; no button');
assert(!markup.includes('data-flat-face-action='),'the facial Random button is removed');
const demo={querySelectorAll:s=>s==='[data-flat-avatar]'?avatars:s==='[data-flat-action]'?actions:s==='[data-flat-expression]'?expressionButtons:[]};
const doc={hidden:false,handlers:{},getElementById:()=>demo,addEventListener(k,f){this.handlers[k]=f}};
const win={matchMedia:()=>({matches:reduced,addEventListener(){}})};
let randomSeed=731;
const animationMath=Object.create(Math);
animationMath.random=()=>((randomSeed=(randomSeed*1664525+1013904223)>>>0)/4294967296);
const context=vm.createContext({document:doc,window:win,performance:{now:()=>now},requestAnimationFrame:cb=>(pending=cb,1),cancelAnimationFrame(){pending=null},setTimeout(cb,delay){const id=nextTimer++;timers.set(id,{cb,at:now+delay});return id;},clearTimeout(id){timers.delete(id);},Math:animationMath});
vm.runInContext(fs.readFileSync('work/flat-avatar/expressions.js','utf8'),context);
vm.runInContext(fs.readFileSync('work/flat-avatar/avatar.js','utf8'),context);
const state=()=>avatars.map(a=>Object.fromEntries(Object.entries(a.parts).map(([part,node])=>[part,{...node.attrs}])));
const resting=state();
const bodyPaths=()=>avatars.map(a=>a.parts.body.attrs.d);
function assertShapes(){
 const stable=avatars.filter(a=>Number(a.parts['vortex-wind'].attrs.opacity)===0 && Number(a.parts.face.attrs.opacity)===1);
 assert.equal(new Set(stable.map(a=>a.parts.body.attrs.d)).size,stable.length,'avatars outside the temporary vortex retain distinct silhouettes');
 avatars.forEach(a=>assert.equal(a.parts.body.attrs.d,a.parts['eye-clip-shape'].attrs.d,'face clipping follows its own body'));
 avatars.forEach(a=>{
  assert.equal(a.parts.body.attrs.d,a.parts['vortex-clip-shape'].attrs.d,'wind bands are clipped to their own morphing body');
  assert(!/NaN|undefined|Infinity/.test(a.parts.body.attrs.d),'all morph contours remain finite');
  for(const part of ['vortex-band-0','vortex-band-1','vortex-band-2'])assert(!/NaN|undefined|Infinity/.test(a.parts[part].attrs.d),'traveling swirl bands remain finite through interruptions');
 });
}
function assertRest(){
 avatars.forEach((a,i)=>{
  for(const part of ['body','eye-left','eye-right','smile'])assert.deepEqual(a.parts[part].attrs,resting[i][part],`${a.dataset.flatAvatar} returns to its own resting shape and face`);
 });
 assertShapes();
}
function click(name){actions.find(a=>a.dataset.flatAction===name).handlers.click();}
function advanceClock(time){
 for(;;){
  const next=[...timers].filter(([,timer])=>timer.at<=time).sort((a,b)=>a[1].at-b[1].at)[0];
  if(!next)break;
  timers.delete(next[0]);now=Math.max(now,next[1].at);next[1].cb();
 }
 now=time;
}
function step(time){advanceClock(time);assert(pending,'frame scheduled');const callback=pending;pending=null;callback(time);assertShapes();}
function renderAt(time){advanceClock(time);if(pending){const callback=pending;pending=null;callback(time);}assertShapes();}
// Measure the visible contour, excluding the collapsed secondary morph contour.
function bounds(d){const p=[...d.split('Z')[0].matchAll(/[ML]([-.\d]+),([-.\d]+)/g)];return {x:p.reduce((sum,m)=>sum+Number(m[1]),0)/p.length,y:p.reduce((sum,m)=>sum+Number(m[2]),0)/p.length,width:Math.max(...p.map(m=>Number(m[1])))-Math.min(...p.map(m=>Number(m[1]))),height:Math.max(...p.map(m=>Number(m[2])))-Math.min(...p.map(m=>Number(m[2])))};}
function assertTurn(sign,vertical=-sign){
 avatars.forEach((a,i)=>{
  assert.notEqual(a.parts.body.attrs.d,resting[i].body.d,'body turns');
  for(const side of ['left','right']){
   assert((bounds(a.parts['eye-'+side].attrs.d).x-bounds(resting[i]['eye-'+side].d).x)*sign>0,'eyes turn in the requested horizontal direction');
   assert((bounds(a.parts['eye-'+side].attrs.d).y-bounds(resting[i]['eye-'+side].d).y)*vertical>0,'eyes turn in the requested vertical direction');
  }
  assert.notEqual(a.parts.smile.attrs.d,resting[i].smile.d,'mouth responds to the observation');
  assert((bounds(a.parts.smile.attrs.d).x-1.382)*sign>0,'mouth turns with the face');
 });
 for(const part of ['eye-left','eye-right','smile'])assert.equal(new Set(avatars.map(a=>a.parts[part].attrs.d)).size,1,'facial actions are synchronized');
}
function snapshot(name){
 if(reduced)return;
 const svgs=avatars.map((a,i)=>{
  let svg=a.source;
  for(const node of Object.values(a.parts)){
   assert(!/NaN|undefined/.test((node.attrs.d||'')+(node.attrs.transform||'')));
   const id=node.attrs.id;
   svg=svg.replace(new RegExp('<(path|g) id="'+id+'"[^>]+>'),(_,tag)=>`<${tag} ${Object.entries(node.attrs).map(([k,v])=>`${k}="${v}"`).join(' ')}${tag==='path'?'/':''}>`);
  }
  return svg.replace('<svg ',`<svg x="${i*500}" y="0" width="400" height="400" `);
 });
 fs.writeFileSync(`work/flat-avatar/trio-${name}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="80" viewBox="0 0 1400 400">${svgs.join('')}</svg>`);
}
assertRest();win.flatAvatar.activate();click('look');step(0);snapshot('neutral');
step(1400);assertTurn(1);snapshot('top-right');
const noticingMouth=bounds(avatars[0].parts.smile.attrs.d);
const turning=state();click('blink');step(1470);
avatars.forEach((a,i)=>{assert.equal(a.parts.body.attrs.d,turning[i].body.d);assert.equal(a.parts.smile.attrs.d,turning[i].smile.d);assert(bounds(a.parts['eye-left'].attrs.d).height<bounds(turning[i]['eye-left'].d).height,'all avatars blink during Look');});
step(2464);assertTurn(-1,-1);snapshot('top-left');
const observingMouth=bounds(avatars[0].parts.smile.attrs.d);
assert(noticingMouth.height/noticingMouth.width>observingMouth.height/observingMouth.width,'a small oh softens into a thoughtful smile while scanning');
step(3472);assertTurn(-1,1);snapshot('bottom-left');
step(4480);assertTurn(1,1);snapshot('bottom-right');step(5600);assertRest();
now=6000;click('jump');
function bounceGround(expectedLift, compressed){
 avatars.forEach(a=>{
  const transform=a.parts.character.attrs.transform;
  const m=transform.match(/translate\(200 ([^)]+)\) scale\(([^ ]+) ([^)]+)\)/);
  const y=Number(m[1]),sy=Number(m[3]);
  const bottom=Math.max(...JSON.parse(a.dataset.points).map(p=>p[1]));
  assert(Math.abs(y+sy*bottom-(205+bottom-expectedLift))<.001,'each avatar pushes against its own fixed ground');
  if(compressed)assert(sy<1,'body compresses against ground');
 });
}
if(!reduced){
 step(6216);bounceGround(0,true);snapshot('crouch');
 step(6600);bounceGround(52,false);snapshot('apex');
 step(7032);bounceGround(0,true);snapshot('landing');
 step(7200);bounceGround(0,false);
 avatars.forEach(a=>assert.equal(a.parts.character.attrs.transform,'translate(200 205) scale(1 1)','bounce returns exactly to default'));
}else{step(6425);}
now=7300;click('blink');step(7395);avatars.forEach(a=>assert(bounds(a.parts['eye-left'].attrs.d).height<10,'all eyes close'));step(7490);assertRest();
now=7600;click('look');step(9000);const beforeRestart=state();click('look');step(9000);assert.deepEqual(state(),beforeRestart,'restarting Look is continuous');step(14600);assertRest();
click('look');step(16000);doc.hidden=true;doc.handlers.visibilitychange();assertRest();assert.equal(pending,null,'hidden document stops animation');
doc.hidden=false;doc.handlers.visibilitychange();click('look');step(17400);win.flatAvatar.deactivate();assertRest();assert.equal(pending,null,'tab exit stops all avatars');
for(const activationTime of [18000,19000]){
 now=activationTime;win.flatAvatar.activate();step(activationTime+425);
 avatars.forEach(a=>{
  const transform=a.parts.character.attrs.transform;
  assert(transform.endsWith('scale(1 1)'),'activation does not trigger bounce squash/stretch');
  const y=Number(transform.match(/translate\(200 ([^)]+)\)/)[1]);
  assert(Math.abs(y-205)<=1.5,'activation does not trigger a bounce jump');
 });
 win.flatAvatar.deactivate();
}
now=20000;win.flatAvatar.activate();click('bounce');
if(!reduced){
 for(const [time,height] of [[20140,38],[20490,15],[20840,8],[21190,4]]){
  step(time);bounceGround(height,false);
  step(time+175);bounceGround(0,true);
 }
 step(21400);bounceGround(0,false);
 avatars.forEach(a=>assert.equal(a.parts.character.attrs.transform,'translate(200 205) scale(1 1)','Bounce settles fully after four small hops'));
} else {step(20140);}
win.flatAvatar.deactivate();
now=23000;win.flatAvatar.activate();
const expressionDirectory='work/flat-avatar/expression-previews';
fs.mkdirSync(expressionDirectory,{recursive:true});
function chooseExpression(name){expressionButtons.find(b=>b.dataset.flatExpression===name).handlers.click();}
function exportExpression(name,avatarIndex=0){
 if(reduced)return;
 const avatar=avatars[avatarIndex];
 let svg=avatar.source;
 for(const node of Object.values(avatar.parts)){
  const attrs=node.attrs;
  const tag=svg.match(new RegExp('<(path|g) id="'+attrs.id+'"'))[1];
  svg=svg.replace(new RegExp('<'+tag+' id="'+attrs.id+'"[^>]+>'),`<${tag} ${Object.entries(attrs).map(([k,v])=>`${k}="${v}"`).join(' ')}${tag==='path'?'/':''}>`);
 }
 svg=svg.replace('</svg>',`<text x="200" y="390" text-anchor="middle" font-size="20" font-family="Arial" fill="#555">${name}</text></svg>`);
 if(name.startsWith('body-'))svg=svg.replace('viewBox="0 0 400 400"','viewBox="-100 -80 600 560"');
 fs.writeFileSync(`${expressionDirectory}/${name}.svg`,svg);
}
const faces=new Set();
for(const button of expressionButtons.filter(b=>b.dataset.flatExpression!=='default')){
 const name=button.dataset.flatExpression;
 now+=600;const expressionStart=now;chooseExpression(name);
 assert.equal(button.attrs['aria-pressed'],'true','selected expression is announced');
 if(reduced){assertRestShapeOnly();}else{step(expressionStart+130);}
 step(expressionStart+260);
 for(const avatar of avatars){
  assert.equal(avatar.parts.body.attrs.d,resting[avatars.indexOf(avatar)].body.d,'expressions preserve each body silhouette');
  for(const part of Object.values(avatar.parts))assert(!/NaN|undefined/.test((part.attrs.d||'')+(part.attrs.transform||'')),'all facial geometry is finite');
 }
 const signature=['eye-left','eye-right','smile','brow-left','brow-right','tear-left','tear-right','sweat','tongue','tongue-mark','teeth','halo'].map(part=>JSON.stringify(avatars[0].parts[part].attrs)).join('');
 faces.add(signature);
 const visible=part=>Number(avatars[0].parts[part].attrs.opacity)===1;
 if(name==='curious'){
  assert(bounds(avatars[0].parts.smile.attrs.d).height>bounds(avatars[0].parts.smile.attrs.d).width,'curiosity has a small rounded O mouth');
  assert(visible('brow-right') && !visible('brow-left'),'curiosity matches the reference with one raised eyebrow');
 }
 if(name==='focused')assert(visible('brow-left') && visible('brow-right'),'Focused has a pair of gentle concentration brows');
 if(['curious','focused','thinking','aha','listening'].includes(name))avatars.forEach((avatar,i)=>{
  for(const side of ['left','right']){
   const eye=bounds(avatar.parts['eye-'+side].attrs.d),neutral=bounds(resting[i]['eye-'+side].d);
   for(const dimension of ['width','height'])assert(Math.abs(eye[dimension]-neutral[dimension])<.05,`${name} preserves the original open-eye ${dimension}`);
  }
 });
 if(name==='thinking')for(const side of ['left','right']){
  assert(bounds(avatars[0].parts['eye-'+side].attrs.d).x<bounds(resting[0]['eye-'+side].d).x,'thinking starts with an upward-left pondering gaze');
  assert(bounds(avatars[0].parts['eye-'+side].attrs.d).y<bounds(resting[0]['eye-'+side].d).y,'thinking glances upward');
 }
 if(name==='thinking'){
  assert(visible('brow-left') && visible('brow-right'),'thinking has two expressive brows');
  assert(bounds(avatars[0].parts['brow-left'].attrs.d).y<bounds(avatars[0].parts['brow-right'].attrs.d).y-8,'one thinking brow is noticeably higher');
 }
 if(name==='wink'){
  for(const avatar of avatars){
   assert(Math.abs(bounds(avatar.parts['eye-left'].attrs.d).height-50)<.05,'Wink preserves the other full-size open eye');
   assert(bounds(avatar.parts['eye-right'].attrs.d).height<30,'Wink closes only the right eye into a soft arch');
  }
 }
 if(name==='aha'){
  assert(visible('brow-left') && visible('brow-right'),'Aha raises both brows');
  const mouth=bounds(avatars[0].parts.smile.attrs.d);
  assert(mouth.height>mouth.width,'Aha begins with a small oh');
 }
 if(name==='listening'){
  assert(visible('brow-left') && visible('brow-right'),'Listening uses softly raised brows');
  assert(bounds(avatars[0].parts.smile.attrs.d).height<20,'Listening keeps a small calm smile');
 }
 if(name==='reassure'){
  avatars.forEach(avatar=>{
   for(const side of ['left','right'])assert(bounds(avatar.parts['eye-'+side].attrs.d).height<30,`${name} begins with gently closed eyes`);
  });
 }
 for(const part of ['tear-left','tear-right','sweat','tongue','tongue-mark','teeth','halo'])assert(!visible(part),'professional faces have no decorative accents');
 exportExpression(name);
 if(name==='wink' && !reduced){
  step(now+700);
  avatars.forEach((avatar,i)=>{
   for(const side of ['left','right'])assert(Math.abs(bounds(avatar.parts['eye-'+side].attrs.d).height-50)<.05,'the wink gently reopens without repeating');
   assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'Wink leaves every body silhouette still');
  });
  exportExpression('wink-reopened');
 }
 if(['aha','listening','reassure'].includes(name) && !reduced){
  const start=expressionStart,initial=state();
  if(name==='aha'){
   step(start+2360);
   const mouth=bounds(avatars[0].parts.smile.attrs.d);
   assert(mouth.width>2*mouth.height,'Aha resolves from an oh into a knowing smile');
  } else if(name==='listening'){
   step(start+260+4400*.16);
   avatars.forEach((avatar,i)=>{
    assert(bounds(avatar.parts['eye-left'].attrs.d).x<bounds(initial[i]['eye-left'].d).x-2,'Listening directs an attentive gaze toward one side');
    assert(Math.abs(bounds(avatar.parts['eye-left'].attrs.d).height-50)<.05,'Listening preserves the full-size open eye while moving');
   });
  } else {
   let dipY=0;
   for(const [index,progress] of [.10,.20,.32,.44,.56,.68].entries()){
    step(start+260+3000*progress);
    avatars.forEach((avatar,i)=>{
     for(const side of ['left','right'])assert(bounds(avatar.parts['eye-'+side].attrs.d).height<20,'Reassure keeps its eyes closed through every nod');
     assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'Reassure nods with the face while the body stays still');
    });
    const y=bounds(avatars[0].parts['eye-left'].attrs.d).y;
    if(index%2===0){
     assert(y>bounds(initial[0]['eye-left'].d).y+10,'each Reassure nod dips the closed-eye face down');
     dipY=y;
    }else assert(y<dipY-10,'each Reassure nod lifts the face back up');
    exportExpression(`reassure-nod-${index+1}`);
   }
  }
  avatars.forEach((avatar,i)=>assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'new expressions animate only the face'));
  exportExpression(`${name}-resolved`);
 }
}
function assertRestShapeOnly(){avatars.forEach((a,i)=>assert.equal(a.parts.body.attrs.d,resting[i].body.d));}
assert.equal(faces.size,8,'all eight expressions have distinct facial features');
for(const [name,duration,peak,yDirection] of [['curious',4400,.26,-1],['focused',4400,.4,1]]){
 now+=600;chooseExpression(name);const start=now;step(start+260);
 const centered=state();exportExpression(`${name}-rest`);
 if(reduced){now=start+260+duration*peak;assert.equal(pending,null,'reduced motion does not schedule facial loops');}
 else step(start+260+duration*peak);
 avatars.forEach((avatar,i)=>{
  assert.equal(avatar.parts.body.attrs.d,centered[i].body.d,'emotion motion keeps the body still');
  for(const part of ['eye-left','eye-right','smile']){
   const at=bounds(avatar.parts[part].attrs.d),from=bounds(centered[i][part].d);
   if(reduced)assert.equal(avatar.parts[part].attrs.d,centered[i][part].d,'reduced motion keeps the facial pose still');
   else {
    assert(at.x>from.x,'the eyes and mouth orbit together to the right');
    assert((at.y-from.y)*yDirection>0,`${name} has its own vertical gaze direction`);
    for(const dimension of ['width','height'])assert(Math.abs(at[dimension]-from[dimension])<.05,'facial orbits preserve feature size');
   }
  }
 });
 exportExpression(`${name}-motion`);
 if(!reduced){
  const moving=state();click('look');step(now);
  for(const part of ['eye-left','eye-right','smile'])assert.equal(avatars[0].parts[part].attrs.d,moving[0][part].d,'Look starts continuously from a moving expression');
  const lookStartTime=now;
  step(lookStartTime+1400);assertTurn(1);
  step(lookStartTime+5600);
  assertRest();
  assert(expressionButtons.every(button=>button.attrs['aria-pressed']==='false'),'Look completes normally after the underlying emotion expires');
 }
}
if(!reduced){
 now+=600;chooseExpression('focused');const start=now;step(start+260);
 const center=bounds(avatars[0].parts['eye-left'].attrs.d),reading=[];
 for(const [index,t] of [.12,.23,.34,.43,.49,.6,.71,.8,.86,.95].entries()){
  step(start+260+4400*t);
  const at=bounds(avatars[0].parts['eye-left'].attrs.d);
  assert(at.y>center.y,'reading gaze stays below the resting eye position');
  for(const side of ['left','right']){
   const eye=bounds(avatars[0].parts['eye-'+side].attrs.d),rest=bounds(resting[0]['eye-'+side].d);
   for(const dimension of ['width','height'])assert(Math.abs(eye[dimension]-rest[dimension])<.05,'reading preserves the full open-eye size');
  }
  reading.push(at);exportExpression(`focused-reading-${index}`);
 }
 for(const [first,last] of [[0,3],[4,7]])for(let i=first+1;i<=last;i++)assert(reading[i].x>reading[i-1].x,'eyes read each line from left to right');
 for(const [end,next] of [[3,4],[7,8]]){
  assert(reading[next].x<reading[end].x,'eyes return to the left for the next line');
  assert(reading[next].y>reading[end].y,'eyes drop down to the next line');
 }
 step(start+260+4400);
 assert(Math.abs(bounds(avatars[0].parts['eye-left'].attrs.d).y-center.y)<.05,'reading finishes at center before the emotion resets');
}
if(!reduced){
 now+=600;chooseExpression('thinking');const start=now;step(start+260);
 const centered=state();exportExpression('thinking-start');
 step(start+260+4400*.22);const left=state();exportExpression('thinking-ponder-left');
 for(const side of ['left','right']){
  const eye=bounds(avatars[0].parts['eye-'+side].attrs.d),base=bounds(centered[0]['eye-'+side].d);
  assert(eye.x<base.x && eye.y<base.y,'thinking exaggerates the upward-left gaze');
 }
 assert(bounds(avatars[0].parts.smile.attrs.d).x>bounds(centered[0].smile.d).x,'pursed mouth shifts opposite the leftward gaze');
 step(start+260+4400*.33);
 for(const part of ['eye-left','eye-right','smile'])assert.equal(avatars[0].parts[part].attrs.d,left[0][part].d,'thinking holds its pondering pose');
 step(start+260+4400*.5);const right=state();exportExpression('thinking-ponder-right');
 assert(bounds(avatars[0].parts['eye-left'].attrs.d).x>bounds(centered[0]['eye-left'].d).x,'thinking flicks its gaze to the right');
 assert(bounds(avatars[0].parts.smile.attrs.d).x<bounds(centered[0].smile.d).x,'pursed mouth counters the rightward glance');
 step(start+260+4400*.66);
 for(const part of ['eye-left','eye-right','smile'])assert.equal(avatars[0].parts[part].attrs.d,right[0][part].d,'thinking pauses to consider the second idea');
 step(start+260+4400);exportExpression('thinking-realization');
 assert(bounds(avatars[0].parts.smile.attrs.d).height>bounds(centered[0].smile.d).height,'thinking resolves into a small satisfied smile');
 assert(Math.abs(bounds(avatars[0].parts['brow-left'].attrs.d).y-bounds(avatars[0].parts['brow-right'].attrs.d).y)<1,'the uneven brows relax after the realization');
 avatars.forEach((avatar,i)=>{
  assert.equal(avatar.parts.body.attrs.d,centered[i].body.d,'thinking leaves every body shape still');
  for(const pose of [left[i],right[i],state()[i]])for(const side of ['left','right']){
   const eye=bounds(pose['eye-'+side].d),neutral=bounds(resting[i]['eye-'+side].d);
   for(const dimension of ['width','height'])assert(Math.abs(eye[dimension]-neutral[dimension])<.05,'thinking keeps the full open-eye size throughout');
  }
 });
 renderAt(start+5260);assertRest();
}
now+=600;const happyStart=now;chooseExpression('happy');step(now+260);
const happyBase=state();exportExpression('happy-warm-start');
if(!reduced){
 step(happyStart+260+4400*.22);const beam=state();exportExpression('happy-beaming');
 assert(bounds(avatars[0].parts.smile.attrs.d).height>bounds(happyBase[0].smile.d).height+4,'the smile opens into a warm beam');
 assert(bounds(avatars[0].parts['eye-left'].attrs.d).y<bounds(happyBase[0]['eye-left'].d).y-5,'the happy face lifts with the beaming smile');
 click('blink');step(now+95);
 assert.equal(avatars[0].parts['eye-left'].attrs.d,beam[0]['eye-left'].d,'blinking preserves the closed happy arches');
 step(now+95);
 step(happyStart+260+4400*.56);exportExpression('happy-soft-chuckle');
 step(happyStart+260+4400);exportExpression('happy-contented-grin');
 avatars.forEach((avatar,i)=>{
  assert.equal(avatar.parts.body.attrs.d,happyBase[i].body.d,'Happy remains a facial expression with a still body');
  for(const part of ['eye-left','eye-right','smile'])assert.equal(avatar.parts[part].attrs.d,happyBase[i][part].d,'Happy settles into its original rounded arches and closed grin');
 });
 assert(bounds(avatars[0].parts.smile.attrs.d).height<bounds(beam[0].smile.d).height,'the beaming smile gently closes before the reset');
 renderAt(happyStart+5260);assertRest();
 now+=600;chooseExpression('happy');step(now+260);
}
{
 const start=now,closedHeight=bounds(avatars[0].parts['eye-left'].attrs.d).height;
 click('look');step(start+1400);exportExpression('look-notice-high');
 assert(bounds(avatars[0].parts['eye-left'].attrs.d).height>closedHeight*1.8,'Look opens even Happy eyes to observe the surroundings');
 step(start+2464);assertTurn(-1,-1);exportExpression('look-scan-across');
 step(start+3472);assertTurn(-1,1);exportExpression('look-inspect-low');
 step(start+4480);assertTurn(1,1);exportExpression('look-take-it-in');
 step(start+5600);assertRest();
}
now+=600;chooseExpression('focused');step(now+260);
if(!reduced){
 const openEye=avatars[0].parts['eye-right'].attrs.d,start=now;
 step(start+2400);step(start+2495);
 assert(bounds(avatars[0].parts['eye-right'].attrs.d).height<bounds(openEye).height,'focused eyes blink automatically');
 step(start+2590);
}
now+=600;chooseExpression('thinking');step(now+260);
const thinkingMouth=avatars[0].parts.smile.attrs.d;
click('look');step(now+1400);assert.notEqual(avatars[0].parts.smile.attrs.d,thinkingMouth,'Look temporarily rounds the thinking mouth');
step(now+5600);assertRest();
assert(expressionButtons.every(button=>button.attrs['aria-pressed']==='false'),'the emotion expires without interrupting Look');
now+=600;const persistentStart=now;chooseExpression('thinking');step(now+260);
click('jump');if(!reduced)step(now+600);else step(now+1);
assert.equal(expressionButtons.find(button=>button.dataset.flatExpression==='thinking').attrs['aria-pressed'],'true','Jump preserves the animated Thinking selection');
assert.equal(Number(avatars[0].parts['brow-left'].attrs.opacity),1,'thinking brows remain visible during Jump');
win.flatAvatar.deactivate();win.flatAvatar.activate();
assert.equal(expressionButtons.find(button=>button.dataset.flatExpression==='thinking').attrs['aria-pressed'],'true','Thinking survives tab activation until its deadline');
renderAt(persistentStart+5260);assertRest();
avatars.forEach(a=>['brow-left','brow-right','tear-left','tear-right','sweat','tongue','tongue-mark','teeth','halo'].forEach(part=>assert.equal(Number(a.parts[part].attrs.opacity),0,'automatic reset clears all expression accents')));
for(const name of ['happy','curious','focused','thinking','wink','aha','listening','reassure']){
 now+=600;const start=now;chooseExpression(name);renderAt(start+260);
 renderAt(start+4999);
 assert.equal(expressionButtons.find(button=>button.dataset.flatExpression===name).attrs['aria-pressed'],'true','the emotion remains selected for five seconds');
 renderAt(start+5000);
 assert(expressionButtons.every(button=>button.attrs['aria-pressed']==='false'),'all emotion buttons clear at the five-second deadline');
 renderAt(start+5260);assertRest();
}
now+=600;chooseExpression('happy');const firstStart=now;renderAt(now+3000);
chooseExpression('focused');const secondStart=now;
renderAt(firstStart+5260);
assert.equal(expressionButtons.find(button=>button.dataset.flatExpression==='focused').attrs['aria-pressed'],'true','an old timer cannot reset a newer emotion');
renderAt(secondStart+4000);chooseExpression('focused');const restart=now;
renderAt(secondStart+5260);
assert.equal(expressionButtons.find(button=>button.dataset.flatExpression==='focused').attrs['aria-pressed'],'true','clicking the same emotion restarts its timer');
renderAt(restart+5260);assertRest();
now+=600;chooseExpression('curious');const hiddenStart=now;renderAt(now+260);
doc.hidden=true;doc.handlers.visibilitychange();
advanceClock(hiddenStart+5260);assertRest();
doc.hidden=false;doc.handlers.visibilitychange();renderAt(now);assertRest();
now+=600;chooseExpression('thinking');const inactiveStart=now;renderAt(now+260);
win.flatAvatar.deactivate();advanceClock(inactiveStart+5260);assertRest();
win.flatAvatar.activate();renderAt(now);assertRest();
function movementGeometry(avatar){
 const transform=avatar.parts.character.attrs.transform;
 const match=transform.match(/^translate\(([-.\d]+) ([-.\d]+)\)(?: rotate\(([-.\d]+)\))? scale\(([-.\d]+) ([-.\d]+)\)$/);
 assert(match,'movement uses finite translation, rotation and scale');
 const [,x,y,angle,sx,sy]=match.map((value,index)=>index ? Number(value??0) : value);
 const points=JSON.parse(avatar.dataset.points),radians=angle*Math.PI/180;
 const ground=205+Math.max(...points.map(p=>p[1]));
 const lowest=y+Math.max(...points.map(([px,py])=>px*sx*Math.sin(radians)+py*sy*Math.cos(radians)));
 const left=x+Math.min(...points.map(([px,py])=>px*sx*Math.cos(radians)-py*sy*Math.sin(radians)));
 return {x,y,angle,sx,sy,left,lift:ground-lowest};
}
for(const [kind,duration,poses] of [
 ['lean',1800,[[.40,'forward']]],
 ['hop-return',2500,[[.21,'first-backward-flight',43],[.30,'first-landing',22],[.35,'first-cushion',22],[.48,'second-backward-flight',65],[.57,'second-landing',44],[.62,'second-cushion',44],[.68,'back-away',44],[.785,'return-flight',80],[.94,'landing',0]]],
 ['shuffle',1550,[[.22,'first-step',10],[.48,'second-step',8],[.67,'two-steps',0]]],
 ['celebrate',2100,[[.10,'crouch',0],[.37,'airborne-tilt',66],[.63,'landing',0],[.80,'encore-hop',22],[.95,'settling',0]]]
]){
 now+=600;const start=now;click(kind);step(start);
 for(const [progress,label,lift=0] of poses){
  renderAt(start+duration*progress);
  avatars.forEach((avatar,i)=>{
   const pose=movementGeometry(avatar);
   assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'body gestures preserve each silhouette');
   const expectedLift=reduced ? 0 : lift;
   if(!reduced && kind==='celebrate' && ['airborne-tilt','encore-hop'].includes(label))
    assert(Math.abs(pose.y-(205-lift))<.001,'celebration has a shorter centered flight without ground-induced bobbing');
   else assert(Math.abs(pose.lift-expectedLift)<.001,`${kind}/${label}/${avatar.dataset.flatAvatar}: expected lift ${expectedLift}, got ${pose.lift}`);
   if(reduced){assert.equal(pose.x,200);assert.equal(pose.angle,0);assert.equal(pose.sx,1);assert.equal(pose.sy,1);}
   else if(kind==='lean')assert(pose.sx>1.15 && pose.sy>1.15 && pose.angle>5,'lean moves visibly closer with a stronger tilt');
   else if(kind==='hop-return' && label==='first-landing')assert(pose.sx>.7 && pose.sx<.8,'the first hop recedes to an intermediate size');
   else if(kind==='hop-return' && ['first-cushion','second-cushion'].includes(label))assert(pose.sy<pose.sx,'both backward hops have their own landing compression');
   else if(kind==='hop-return' && label==='back-away')assert(pose.sx<.60 && pose.sy<.60,'the backward hop shrinks to almost half size deep in the distance');
   else if(kind==='shuffle' && label==='two-steps')assert(pose.x>260,'two small side steps travel farther than one');
   else if(kind==='celebrate' && label==='airborne-tilt')assert(Math.abs(pose.angle)<4,'celebration passes gently through the top of its continuous sway');
   else if(kind==='celebrate' && label==='landing')assert(pose.sy<.87,'celebration has a cushioned landing');
   if(!reduced && kind==='celebrate' && ['airborne-tilt','encore-hop'].includes(label)){
    assert(bounds(avatar.parts['eye-left'].attrs.d).height<bounds(resting[i]['eye-left'].d).height*.75,'celebration has the approved smiling eye arches');
    assert(bounds(avatar.parts.smile.attrs.d).height>bounds(resting[i].smile.d).height+3,'celebration beams while it hops');
   }
  });
  exportExpression(`body-${kind}-${label}`);
 }
 renderAt(start+duration);
 avatars.forEach(avatar=>{
  assert.equal(avatar.parts.character.attrs.transform,'translate(200 205) scale(1 1)','every new movement ends exactly at rest');
  assert.equal(avatar.parts.smile.attrs.d,resting[avatars.indexOf(avatar)].smile.d,'the celebratory smile returns to the original resting mouth');
 });
}
now+=600;click('enter-up');const entryStart=now;
const entryPools=avatars.map(()=>[]);
const entryVertices=d=>[...d.split('Z')[0].matchAll(/[MC]([^MCZ]+)/g)].map(match=>match[1].match(/-?\d+(?:\.\d+)?/g).map(Number).slice(-2));
for(const [progress,label] of [[0,'drop'],[.03,'gathering'],[.18,'drawing-top'],[.30,'upper-shape'],[.44,'drawing-middle'],[.58,'drawing-lower'],[.68,'finishing'],[.80,'closed-eyes'],[.87,'waking'],[.96,'awake'],[1,'rest']]){
 renderAt(entryStart+2000*progress);
 avatars.forEach((avatar,i)=>{
  if(reduced){
   assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'reduced motion keeps the fully formed avatar');
   assert.equal(avatar.parts.face.attrs.opacity,'1');
   return;
  }
  const vertices=[...avatar.parts.body.attrs.d.split('Z')[0].matchAll(/[MC]([^MCZ]+)/g)].map(match=>match[1].match(/-?\d+(?:\.\d+)?/g).map(Number).slice(-2));
  const top=Math.min(...vertices.map(p=>p[1])),bottom=Math.max(...vertices.map(p=>p[1]));
  const width=Math.max(...vertices.map(p=>p[0]))-Math.min(...vertices.map(p=>p[0]));
  if(progress<=.03){
   assert(width>5*(bottom-top) && width<8*(bottom-top),'entry starts as a low domed droplet matching the reference');
   assert(Math.abs(bottom+205-390)<.02,'the drop sits ten units above the bottom of its canvas');
  }
  if(progress<=.44){
   assert.equal(avatar.parts.face.attrs.opacity,'0','the rising drop starts without a face');
   for(const part of ['eye-left','eye-right','smile'])assert.equal(avatar.parts[part].attrs.opacity,'0');
  }
  const original=entryVertices(resting[i].body.d);
  const sourceTop=Math.min(...original.map(p=>p[1])),sourceBottom=Math.max(...original.map(p=>p[1]));
  const sourceHeight=sourceBottom-sourceTop;
  if([.30,.44,.58].includes(progress)){
   const formedDepth=progress===.30 ? .10 : progress===.44 ? .40 : .65;
   original.forEach(([x,y],j)=>{
    if(y<=sourceTop+sourceHeight*formedDepth)
     assert(Math.abs(vertices[j][0]-x)<.02 && Math.abs(vertices[j][1]-y)<.02,`${avatar.dataset.flatAvatar}: upper contour is already final while the lower contour is still flowing`);
   });
   assert(original.some(([x,y],j)=>y>sourceTop+sourceHeight*.90 && Math.hypot(vertices[j][0]-x,vertices[j][1]-y)>2),'the bottom forms after the top');
   assert(Number(avatar.parts['vortex-wind'].attrs.opacity)>0,'liquid continues swirling below the formed region');
  }
  if([.18,.30,.44,.58,.68].includes(progress)){
   const level=sourceBottom+3,clipped=[];
   vertices.forEach((b,j)=>{
    const a=vertices[(j+vertices.length-1)%vertices.length];
    if((a[1]>=level)!==(b[1]>=level)){
     const t=(level-a[1])/(b[1]-a[1]);clipped.push([a[0]+(b[0]-a[0])*t,level]);
    }
    if(b[1]>=level)clipped.push(b);
   });
   const area=Math.abs(clipped.reduce((sum,a,j)=>{const b=clipped[(j+1)%clipped.length];return sum+a[0]*b[1]-b[0]*a[1];},0))/2;
   const pools=entryPools[i];
   if(pools.length)assert(area<=pools.at(-1)+1,`${avatar.dataset.flatAvatar}: the pool below drains continuously (${pools.at(-1)} to ${area})`);
   pools.push(area);
   if(progress===.68)assert(area<pools[0]*.10,'the pool is nearly empty before the final bottom contour forms');
  }
  if(progress===.58){
   assert(Number(avatar.parts.face.attrs.opacity)>0 && Number(avatar.parts.face.attrs.opacity)<1,'the closed-eye face fades in while the lower body is still filling');
   assert(bounds(avatar.parts['eye-left'].attrs.d).height<40,'the early face keeps its eyes closed');
  }
  if(progress===.68 || progress===.80){
   assert.equal(avatar.parts.face.attrs.opacity,'1','the face gently appears before the eyes open');
   assert(bounds(avatar.parts['eye-left'].attrs.d).height<40,'newly formed eyes start closed');
  }
  if(progress>=.96){
   assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'entry restores each exact original shape');
   // The automatic blink remains active after waking, so measure the opening
   // before the next blink rather than requiring permanently open eyes.
   if(progress===.96)assert(Math.abs(bounds(avatar.parts['eye-left'].attrs.d).height-50)<.05,'the eyes open to their full original size');
  }
 });
 exportExpression(`body-enter-up-${label}`);
}
if(!reduced){
 now+=600;click('enter-up');renderAt(now+700);
 const bodies=bodyPaths(),faces=avatars.map(a=>a.parts.face.attrs.opacity);
 click('jump');renderAt(now);
 assert.deepEqual(bodyPaths(),bodies,'interrupting entry preserves the current growing silhouette');
 assert.deepEqual(avatars.map(a=>a.parts.face.attrs.opacity),faces,'interrupting entry preserves face visibility');
 renderAt(now+1200);
 avatars.forEach((avatar,i)=>assert.equal(avatar.parts.body.attrs.d,resting[i].body.d));
 now+=600;click('enter-up');renderAt(now+700);
 doc.hidden=true;doc.handlers.visibilitychange();
 avatars.forEach((avatar,i)=>{
  assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'hiding during entry restores the body');
  assert.equal(avatar.parts.face.attrs.opacity,'1','hiding during entry restores the face');
 });
 doc.hidden=false;doc.handlers.visibilitychange();renderAt(now);
}
if(!reduced){
 now+=600;click('celebrate');const start=now;
 const recent=[];
 for(let frame=0;frame<24;frame++){
  step(start+2100*.29+frame*16);
  const poses=avatars.map(movementGeometry);
  if(recent.length){
   poses.forEach((pose,i)=>{
    assert(Math.abs(pose.angle-recent.at(-1)[i].angle)<4,'the wave has no abrupt angular changes at the apex');
    assert(Math.abs(pose.y-recent.at(-1)[i].y)<3.2,'the shorter leap follows a smooth arc through the apex');
    if(recent.length>1)assert(Math.abs(pose.y-2*recent.at(-1)[i].y+recent.at(-2)[i].y)<.3,'the center has no vertical acceleration spikes while waving');
   });
  }
  recent.push(poses);
 }
 step(start+2100);
}
for(const [kind,duration,poses] of [
 ['vertical-spin',1800,[[.22,'forming'],[.36,'vortex-left'],[.50,'vortex'],[.64,'vortex-right'],[.82,'unwinding'],[.95,'front']]]
]){
 now+=600;const start=now;click(kind);step(start);
 for(const [progress,label] of poses){
  renderAt(start+duration*progress);
  avatars.forEach((avatar,i)=>{
   const pose=movementGeometry(avatar);
   if(reduced || label==='front')assert.equal(avatar.parts.body.attrs.d,resting[i].body.d,'completed vortices preserve every original silhouette');
   assert.equal(pose.x,200,'spins turn in place without sideways travel');
   if(!reduced && progress<=.90)for(const side of ['left','right'])
    assert(bounds(avatar.parts['eye-'+side].attrs.d).height<bounds(resting[i]['eye-'+side].d).height*.75,'all spins close the eyes into gentle arches');
   if(reduced){assert.equal(pose.angle,0);assert.equal(pose.sx,1);assert.equal(pose.sy,1);}
   else if(kind==='vertical-spin'){
    assert.equal(pose.angle,0,'vertical spin stays upright');
    assert.equal(pose.y,205,'vertical spin preserves its height');
    assert.equal(pose.sy,1,'vertical spin keeps its vertical scale');
    if(label!=='front'){
     assert.notEqual(avatar.parts.body.attrs.d,resting[i].body.d,'each avatar morphs into the temporary tornado');
     assert(Number(avatar.parts['vortex-wind'].attrs.opacity)>0,'curved wind bands appear during the vortex');
    }
    if(label.startsWith('vortex')){
     assert(pose.sx>.99,'the tornado retains its full width while swirling');
     assert.equal(avatar.parts.face.attrs.opacity,'0','the face is tucked away during the vortex');
     for(const part of ['eye-left','eye-right','smile'])assert.equal(avatar.parts[part].attrs.opacity,'0','vortex face features are explicitly hidden');
     const vertices=[...avatar.parts.body.attrs.d.split('Z')[0].matchAll(/[MC]([^MCZ]+)/g)].map(match=>match[1].match(/-?\d+(?:\.\d+)?/g).map(Number).slice(-2));
     const top=Math.min(...vertices.map(p=>p[1])),bottom=Math.max(...vertices.map(p=>p[1])),height=bottom-top;
     const width=points=>Math.max(...points.map(p=>p[0]))-Math.min(...points.map(p=>p[0]));
     const crownWidth=width(vertices.filter(p=>p[1]<top+height*.30)),tailWidth=width(vertices.filter(p=>p[1]>top+height*.75));
     if(crownWidth<=2.4*tailWidth)exportExpression(`body-vortex-diagnostic-${avatar.dataset.flatAvatar}`,i);
     assert(crownWidth>2.4*tailWidth,`${avatar.dataset.flatAvatar}/${label}: tornado crown ${crownWidth} must taper into base ${tailWidth}`);
    }
    if(label==='front'){
     assert(pose.sx>.97,'the avatar returns to its full front width');
     assert.equal(avatar.parts.face.attrs.opacity,'1','the face reappears on the front');
    }
   }
  });
  exportExpression(`body-${kind}-${label}`);
 }
 renderAt(start+duration);
 avatars.forEach(avatar=>{
  assert.equal(avatar.parts.character.attrs.transform,'translate(200 205) scale(1 1)','full turns settle to the exact original orientation');
  assert.equal(avatar.parts.face.attrs.opacity,'1','every completed spin restores the front face');
  assert.equal(avatar.parts['vortex-wind'].attrs.opacity,'0','wind bands clear when the original avatar returns');
 });
}
const jumpSamples=[0,.10,.18,.22,.24,.30,.34,.42,.50,.58,.66,.70,.76,.86,.94,1];
const jumpReference=[];
now+=600;click('jump');const referenceStart=now;
for(const progress of jumpSamples){
 renderAt(referenceStart+1200*progress);
 jumpReference.push(avatars.map(movementGeometry));
}
now+=600;click('jump-spin');const jumpSpinStart=now;
for(const [sample,progress] of jumpSamples.entries()){
 renderAt(jumpSpinStart+1200*progress);
 avatars.forEach((avatar,i)=>{
  const pose=movementGeometry(avatar),jump=jumpReference[sample][i];
  for(const property of ['x','y','sx','sy'])assert(Math.abs(pose[property]-jump[property])<.00001,`Jump & Spin preserves Jump's ${property} throughout takeoff, flight and landing`);
  if(!reduced && progress>.34 && progress<.66)assert(pose.angle>0 && pose.angle<360,'the full spin is concentrated around the top of Jump');
  else assert.equal(pose.angle,0,'the avatar remains upright through anticipation, takeoff and landing');
  if(!reduced && progress>=.10 && progress<=.86)
   assert(bounds(avatar.parts['eye-left'].attrs.d).height<bounds(resting[i]['eye-left'].d).height*.75,'Jump & Spin closes its eyes through takeoff, turn and landing');
 });
 if([.18,.50,.86].includes(progress))exportExpression(`body-jump-spin-${progress===.18?'crouch':progress===.50?'apex':'landing'}`);
}
if(!reduced){
 now+=600;chooseExpression('focused');const focusedStart=now;step(now+260);
 click('jump-spin');const spinStart=now;step(now+600);
 avatars.forEach(avatar=>assert(bounds(avatar.parts['eye-left'].attrs.d).height<40,'spin temporarily closes an existing expression eyes'));
 step(spinStart+1200);
 avatars.forEach(avatar=>assert(Math.abs(bounds(avatar.parts['eye-left'].attrs.d).height-50)<.05,'the original full-size eyes reopen when spinning finishes'));
 assert.equal(expressionButtons.find(button=>button.dataset.flatExpression==='focused').attrs['aria-pressed'],'true','spin eye closure preserves the selected expression');
 renderAt(focusedStart+5260);assertRest();
 now+=600;click('vertical-spin');step(now+800);
 avatars.forEach(avatar=>assert.equal(avatar.parts.face.attrs.opacity,'0'));
 doc.hidden=true;doc.handlers.visibilitychange();
 avatars.forEach(avatar=>{
  assert.equal(avatar.parts.face.attrs.opacity,'1','hiding a vertical spin restores the face');
  assert.equal(avatar.parts.character.attrs.transform,'translate(200 205)','hiding a vertical spin restores the front silhouette');
  assert.equal(avatar.parts['vortex-wind'].attrs.opacity,'0','hiding clears the temporary vortex');
 });
 doc.hidden=false;doc.handlers.visibilitychange();step(now);
 now+=600;click('jump-spin');step(now+600);
 const spinning=avatars.map(a=>a.parts.character.attrs.transform);
 click('jump');step(now);
 assert.deepEqual(avatars.map(a=>a.parts.character.attrs.transform),spinning,'interrupting a full turn preserves the visible pose');
 step(now+1200);
 now+=600;click('shuffle');step(now+600);
 const before=avatars.map(a=>a.parts.character.attrs.transform);
 click('lean');step(now);
 assert.deepEqual(avatars.map(a=>a.parts.character.attrs.transform),before,'switching movements does not teleport');
 step(now+1800);
 now+=600;click('lean');step(now+600);
 doc.hidden=true;doc.handlers.visibilitychange();
 avatars.forEach(a=>assert.equal(a.parts.character.attrs.transform,'translate(200 205)','hiding cancels movement'));
 doc.hidden=false;doc.handlers.visibilitychange();
 now+=600;click('jump');step(now+200);win.flatAvatar.deactivate();win.flatAvatar.activate();
 step(now);
 avatars.forEach(a=>assert.equal(movementGeometry(a).sy,1,'tab reactivation does not restart a gesture'));
}
now+=600;click('random');step(now+400);
if(reduced){
 avatars.forEach(avatar=>{
  const pose=movementGeometry(avatar);
  assert.equal(pose.x,200);assert.equal(pose.sy,1);assert.equal(pose.sx,1);assert.equal(pose.angle,0);
 });
}else{
 const gestureCount=actionNames.length-2;
 assert(new Set(avatars.map(a=>a.parts.character.attrs.transform)).size>=gestureCount-1,'Random plays a varied collection including the spin variants');
 const cheering=avatars.filter((a,i)=>a.parts.smile.attrs.d!==resting[i].smile.d).length;
 assert(cheering>0 && cheering<=Math.ceil(avatars.length/gestureCount),'the celebration smile is local to the randomly selected celebrators');
 const closed=avatars.filter(avatar=>bounds(avatar.parts['eye-left'].attrs.d).height<40).length;
 assert(closed>0 && closed<avatars.length,'random spin eye closure remains local while other avatars keep their eyes open');
 avatars.forEach((avatar,i)=>exportExpression(`body-random-${avatar.dataset.flatAvatar}`,i));
 const before=avatars.map(a=>a.parts.character.attrs.transform);
 const mouths=avatars.map(a=>a.parts.smile.attrs.d);
 const eyes=avatars.map(a=>a.parts['eye-left'].attrs.d);
 const bodies=bodyPaths();
 click('random');step(now);
 assert.deepEqual(avatars.map(a=>a.parts.character.attrs.transform),before,'re-randomizing preserves each avatar position');
 assert.deepEqual(avatars.map(a=>a.parts.smile.attrs.d),mouths,'re-randomizing preserves each local face at the transition');
 assert.deepEqual(avatars.map(a=>a.parts['eye-left'].attrs.d),eyes,'re-randomizing keeps eye closure continuous');
 assert.deepEqual(bodyPaths(),bodies,'re-randomizing preserves any in-progress vortex silhouette');
 step(now+300);
 const mixed=avatars.map(a=>a.parts.character.attrs.transform);
 click('jump');step(now);
 assert.deepEqual(avatars.map(a=>a.parts.character.attrs.transform),mixed,'a shared action blends from all independently running poses');
 step(now+1200);
 avatars.forEach((avatar,i)=>{
  assert.equal(avatar.parts.character.attrs.transform,'translate(200 205) scale(1 1)');
  assert.equal(avatar.parts.smile.attrs.d,resting[i].smile.d,'interruption clears the temporary celebration face');
 });
 now+=600;chooseExpression('focused');const expressionStart=now;renderAt(now+3200);
 const randomStart=now;click('random');step(now+2100);
 assert(expressionButtons.every(button=>button.attrs['aria-pressed']==='false'),'Random does not extend the five-second emotion deadline');
 assert(now>=expressionStart+5260);
 renderAt(randomStart+2500);
 avatars.forEach(avatar=>{
  const pose=movementGeometry(avatar);
  assert.equal(pose.x,200);assert.equal(pose.sx,1);assert.equal(pose.sy,1);assert.equal(pose.angle,0);
  assert(Math.abs(pose.lift)<=1.5,'each random gesture independently returns to its idle position');
 });
 now+=600;click('random');step(now+400);doc.hidden=true;doc.handlers.visibilitychange();
 avatars.forEach((avatar,i)=>{
  assert.equal(avatar.parts.character.attrs.transform,'translate(200 205)','hiding cancels all random gestures');
  assert.equal(avatar.parts.smile.attrs.d,resting[i].smile.d,'hiding clears local celebration faces');
 });
 doc.hidden=false;doc.handlers.visibilitychange();step(now);
 avatars.forEach(avatar=>assert.equal(movementGeometry(avatar).sy,1,'Random never restarts on visibility changes'));
}
win.flatAvatar.deactivate();
console.log(`Passed (${reduced?'reduced motion':'normal'}): ${avatars.length} shapes, grounded Jump and four-hop Bounce, shared actions, no autoplay, Look/blink and visibility resets.`);
console.log('Passed: eight expressions including Wink, Aha, Listening and closed-eye Reassure nods, full-size facial orbits, reading, automatic five-second reset, renewed timers, reduced motion, Look handoff, blinking, Jump compatibility and hidden/inactive expiry.');
console.log('Passed: all remaining gestures, two backward hops and one return hop, ground contact, return to rest, interruption continuity, reduced motion and visibility cancellation.');
console.log('Passed: independent Random gestures and faces, mixed interruption, individual completion, unchanged emotion deadlines and celebratory double hop.');
console.log('Passed: temporary tornado morph with clipped wind bands and full silhouette restoration, Jump & Spin matching Jump, exact final orientation and interruption continuity.');
console.log('Passed: smooth local eye closure for every spin, reopening to full-size selected eyes, continuous random handoff and explicit back-face feature masking.');
console.log('Passed: Enter up drains a swirling pool into the final silhouette from top to bottom, reveals closed eyes, opens them fully, restores each shape and handles interruption, cancellation and reduced motion.');
console.log('Passed: named facial controls disable automatic cycling, blend into synchronized playback and preserve their five-second reset.');
