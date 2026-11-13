const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const path=require('path');
const html=fs.readFileSync(path.join(__dirname,'../../outputs/avatar-progression.html'),'utf8');
const script=fs.readFileSync(path.join(__dirname,'page-controls.js'),'utf8');
assert([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].some(match=>match[1].trim()===script.trim()),'the delivered HTML embeds the current controls');
const sizeTags=[...html.matchAll(/<button\b[^>]*data-avatar-size="(\d+)"[^>]*>/g)];
assert.deepEqual(sizeTags.map(match=>Number(match[1])),[36,48,64,80,96,112,128,144,160]);
assert(sizeTags.every(match=>match[0].includes('role="radio"')),'sizes are accessible segmented radio controls');
assert(html.includes('role="radiogroup" aria-label="Avatar size in pixels"'));
const textureTags=[...html.matchAll(/<button\b[^>]*data-avatar-texture="([^"]+)"[^>]*>/g)];
assert.deepEqual(textureTags.map(match=>match[1]),['flat','felt','satin','glassy']);
assert(textureTags.every(match=>match[0].includes('role="radio"')),'textures are accessible segmented controls');
assert(html.includes('role="radiogroup" aria-label="Avatar texture"'));
const themeTags=[...html.matchAll(/<button\b[^>]*data-theme-choice="(light|dark)"[^>]*>[\s\S]*?<\/button>/g)];
assert.deepEqual(themeTags.map(match=>match[1]),['light','dark']);
assert(themeTags.every(match=>match[0].includes('role="radio"') && match[0].includes('<svg')),'theme icons live inside the radio segments');
assert(html.includes('role="radiogroup" aria-label="Color theme"'));
assert(html.includes('--page-bg: #1c1c1c;'),'dark mode uses the requested background');
for(const [,color] of html.matchAll(/--(?:selected-bg|selected-border|selected-text|focus-color|hover-border): (#[0-9a-f]{6})/gi)){
 assert(color.slice(1,3)===color.slice(3,5) && color.slice(3,5)===color.slice(5,7),'control accents are neutral gray in both themes');
}

function element(dataset={}){
 return {dataset,attrs:{},events:{},tabIndex:-1,setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},addEventListener(k,fn){this.events[k]=fn},focus(){this.focused=true},click(){this.events.click()}};
}
function load(){
 const root={dataset:{theme:'dark'}},themes=themeTags.map(match=>element({themeChoice:match[1]})),sizes=sizeTags.map(match=>element({avatarSize:match[1]}));
 const textures=textureTags.map(match=>element({avatarTexture:match[1]}));
 const huddle=element(),viewport=element(),huddleStates=[],pageEvents={};
 let huddleDestroyed=false;
 const demo={dataset:{texture:'felt'},style:{values:{'--avatar-size':'160px'},setProperty(k,v){this.values[k]=v}},querySelector:selector=>selector==='[data-avatar-huddle]'?huddle:selector==='.flat-avatar-viewport'?viewport:null};
 const window={createHuddleLayout:()=>({setEnabled:value=>huddleStates.push(value),destroy:()=>{huddleDestroyed=true}}),addEventListener:(name,handler)=>{pageEvents[name]=handler}};
 const document={documentElement:root,getElementById:()=>demo,querySelectorAll:selector=>selector==='[data-theme-choice]'?themes:selector==='[data-avatar-size]'?sizes:selector==='[data-avatar-texture]'?textures:[]};
 vm.runInNewContext(script,{document,window});
 return {root,themes,sizes,textures,demo,huddle,viewport,huddleStates,pageEvents,get huddleDestroyed(){return huddleDestroyed}};
}
const {root,themes,sizes,textures,demo}=load();
function selected(size){
 assert.equal(demo.style.values['--avatar-size'],`${size}px`);
 assert.equal(sizes.filter(button=>button.attrs['aria-checked']==='true').length,1,'exactly one size is selected');
 sizes.forEach(button=>{
  const active=Number(button.dataset.avatarSize)===size;
  assert.equal(button.attrs['aria-checked'],String(active));
  assert.equal(button.tabIndex,active?0:-1,'the current size is the single keyboard tab stop');
 });
}
selected(96);
function selectedTheme(name){
 assert.equal(root.dataset.theme,name);
 themes.forEach(button=>{
  const active=button.dataset.themeChoice===name;
  assert.equal(button.attrs['aria-checked'],String(active));assert.equal(button.tabIndex,active?0:-1);
 });
}
selectedTheme('light');
themes[1].click();selectedTheme('dark');themes[0].click();selectedTheme('light');
let themeKeyPrevented=false;
themes[0].events.keydown({key:'ArrowRight',preventDefault(){themeKeyPrevented=true}});
assert(themeKeyPrevented);selectedTheme('dark');assert(themes[1].focused);
themes[1].events.keydown({key:'ArrowRight',preventDefault(){}});selectedTheme('light');
for(const button of sizes){button.click();selected(Number(button.dataset.avatarSize));}
function key(index,key,expected){
 let prevented=false;sizes[index].events.keydown({key,preventDefault(){prevented=true}});
 assert(prevented);selected(expected);
 assert(sizes.find(button=>Number(button.dataset.avatarSize)===expected).focused,'keyboard navigation moves focus with the selection');
}
key(0,'ArrowLeft',160);key(8,'ArrowRight',36);key(3,'ArrowDown',96);key(3,'ArrowUp',64);key(4,'Home',36);key(4,'End',160);
themes[1].click();selected(160);sizes[0].click();assert.equal(root.dataset.theme,'dark','resizing preserves the theme');
assert.equal(load().demo.style.values['--avatar-size'],'96px','each page load starts at 96px');
function selectedTexture(name){
 assert.equal(demo.dataset.texture,name);
 textures.forEach(button=>{
  const active=button.dataset.avatarTexture===name;
  assert.equal(button.attrs['aria-checked'],String(active));assert.equal(button.tabIndex,active?0:-1);
 });
}
selectedTexture('flat');textures[1].click();selectedTexture('felt');
for(const texture of textures){texture.click();selectedTexture(texture.dataset.avatarTexture);}
textures[3].events.keydown({key:'ArrowRight',preventDefault(){}});selectedTexture('flat');
textures[0].events.keydown({key:'End',preventDefault(){}});selectedTexture('glassy');assert(textures[3].focused);
textures[3].events.keydown({key:'Home',preventDefault(){}});selectedTexture('flat');
textures[1].click();sizes[0].click();selectedTexture('felt');assert.equal(demo.style.values['--felt-detail'],'.55','small avatars use softer fiber detail');
sizes[6].click();assert.equal(demo.style.values['--felt-detail'],'1','128px avatars show full fiber detail');
themes[0].click();selectedTexture('felt');assert.equal(load().demo.dataset.texture,'flat','each page load starts with Flat');
const list=load();
assert.equal(list.viewport.attrs.role,undefined,'the normal grid has no extra scrolling tab stop');
list.huddle.click();
assert.equal(list.huddle.attrs['aria-pressed'],'true');
assert.equal(list.demo.style.values['--avatar-size'],'48px','entering Huddle switches avatars to 48px');
assert.equal(list.sizes.find(button=>button.attrs['aria-checked']==='true').dataset.avatarSize,'48','the size segments reflect the automatic switch');
assert.equal(list.viewport.attrs.role,'region');
assert.equal(list.viewport.attrs['aria-label'],'Huddle chat list');
assert.equal(list.viewport.attrs.tabindex,'0','the Huddle list supports keyboard scrolling');
list.sizes.find(button=>button.dataset.avatarSize==='80').click();
assert.equal(list.demo.style.values['--avatar-size'],'80px','size controls remain usable in Huddle');
list.huddle.click();
assert.equal(list.huddle.attrs['aria-pressed'],'false');
assert.equal(list.viewport.attrs.role,undefined);
assert.equal(list.viewport.attrs['aria-label'],undefined);
assert.equal(list.viewport.attrs.tabindex,undefined,'leaving Huddle restores normal grid focus behavior');
assert.equal(list.demo.style.values['--avatar-size'],'80px','leaving Huddle keeps the selected size');
list.huddle.click();
assert.equal(list.demo.style.values['--avatar-size'],'48px','each new Huddle starts at 48px');
assert.deepEqual(list.huddleStates,[true,false,true]);
list.pageEvents.pagehide({persisted:true});assert(!list.huddleDestroyed,'cached pages keep their working Huddle controller');
list.pageEvents.pagehide({persisted:false});assert(list.huddleDestroyed,'unloaded pages clean up the Huddle controller');
console.log('Passed: theme, size and all four material segments, keyboard selection, independent controls, size-aware fibers and default 96px Flat on load.');
console.log('Passed: Huddle toggles a labeled keyboard-scrollable region and restores grid focus behavior, with page lifecycle cleanup.');
