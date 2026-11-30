import { PRODUCTION_MOTIONS, sampleProduction, bindProductionArtwork } from './production-motion.js';
import { sampleAccentBounce } from './accent-motion.js';
import { RELEASE_MOTION, bindReleaseArtwork } from './release-motion.js';

export const FACTORY_ENTRANCE_MS = 2200;
export const FACTORY_MOTIONS = {
  'idea-factory': { title: 'Idea Factory', duration: 6400, stages: ['Idea approaches intake', 'Factory processes idea', 'Checked parcel leaves', 'Ready for next idea'] },
  'divide-the-task': { title: 'Divide the Task', duration: 5600, stages: ['Read engineering brief', 'Dispatch both contributions', 'Write contribution code', 'Ready for next brief'] },
  'shared-codebase': { title: 'One Shared Codebase', duration: 6000, stages: ['Prepare first contribution', 'Prepare second contribution', 'File both in repository', 'Ready for next contribution'] },
  'separate-workspaces': { title: 'Separate Workspaces', duration: 5200, stages: ['First workspace writes', 'Second workspace writes', 'Independent implementations complete', 'Ready for next implementation'] },
  'resume-here': { title: 'Resume Here', duration: 5600, stages: ['Keep completed work', 'Resume at bookmark', 'Write next code block', 'Ready at saved position'] },
  'choose-an-approach': { title: 'Choose One Approach', duration: 6000, stages: ['Inspect first proposal', 'Inspect second proposal', 'Bring chosen approach forward', 'Compare again'] },
  'show-the-working-result': { title: 'Show the Working Result', duration: 5400, stages: ['Run selected implementation', 'Render preview and content', 'Update attached source change', 'Ready for another run'] },
  'release-crew': RELEASE_MOTION,
  ...PRODUCTION_MOTIONS,
};
const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
const ramp = (p, a, b) => smooth((p - a) / (b - a));
const pulse = (p, a, b) => p < a || p > b ? 0 : Math.sin((p - a) / (b - a) * Math.PI) ** 2;

export const FACTORY_ENTRIES = {
  'idea-factory': [
    ['intake',100,550,[32,204,130,103]], ['dispatch',100,550,[244,236,120,89]],
    ['building',180,670,[110,150,190,166]], ['chimney',250,600,[227,103,46,88]],
    ['idea',350,600,[31,128,80,101]], ['parcel',1000,450,[289,229,62,59]],
  ],
  'divide-the-task': [['brief',100,550,[57,106,168,191]],['first',350,550,[261,72,90,90]],['second',450,500,[261,252,91,89]]],
  'shared-codebase': [['case-back',100,550,[98,146,245,185]],['case-floor',100,550,[97,269,245,64]],['case-return',200,600,[278,147,64,162]],['case-front',200,600,[74,171,244,161]],['first',280,570,[112,73,111,168]],['second',400,600,[197,94,106,147]]],
  'separate-workspaces': [['first',100,650,[40,135,169,175]],['second',200,650,[187,71,177,177]],['screen-first',250,650,[3,7,107,98]],['screen-second',300,600,[3,7,107,98]]],
  'resume-here': [['page-block',100,550,[57,123,285,196]],['left-page',200,600,[57,130,160,180]],['right-page',300,600,[187,122,155,189]],['bookmark',600,500,[212,132,55,165]]],
  'choose-an-approach': [['first',100,600,[58,112,158,166]],['second',220,600,[143,77,161,152]],['keeper',400,600,[171,197,190,143]],['keeper-preview',1000,400,[18,40,39,32]]],
  'show-the-working-result': [['frame',100,600,[115,95,246,170]],['app',250,600,[-6,-6,220,147]],['tag',550,550,[58,229,98,115]],['attachment',550,550,[96,216,50,64]],['preview',750,400,[20,43,51,53]],['run',600,350,[177,4,21,20]],['app-panels',450,550,[8,31,192,91]]],
  'release-crew': [['platform',100,550,[102,231,217,108]],['rocket',250,600,[125,63,150,226]]],
};
const DETAIL_ENTRIES = {
  'idea-factory': { facade:[650,450], 'idea-details':[750,400], steam:[1100,550], 'parcel-check':[1450,300] },
  'divide-the-task': { requirements:[650,500], routes:[450,550], 'route-heads':[900,180], 'code-first':[900,550], 'code-second':[1050,550] },
  'shared-codebase': { 'code-first':[550,600], 'code-second':[700,650], 'case-index':[1000,500] },
  'separate-workspaces': { 'toolbar-first':[450,400], 'toolbar-second':[500,350], 'code-first':[600,650], 'code-second':[750,700] },
  'resume-here': { 'saved-code':[600,450], 'saved-check':[950,300], 'next-code':[1000,650] },
  'choose-an-approach': { 'layout-first':[500,500], 'layout-second':[650,500], 'keeper-code':[1150,500] },
  'show-the-working-result': { 'result-toolbar':[600,350], 'result-content':[950,500], 'source-change':[1250,500] },
  'release-crew': { 'rocket-seam':[500,450], payload:[950,400] },
};
const out = n => 1 - (1 - clamp(n)) ** 3;
const refresh = (p, reset, write, end) => p < reset ? 1 : p < reset + .05 ? 1 - ramp(p,reset,reset+.05) : ramp(p,write,end);

const around = (x, y, operation) => `translate(${x} ${y}) ${operation} translate(${-x} ${-y})`;

export function sampleFactory(scene, timeMs, reduced = false) {
  if (PRODUCTION_MOTIONS[scene]) return sampleProduction(scene, timeMs, reduced);
  const config = FACTORY_MOTIONS[scene];
  if (!config) throw new Error(`Unknown Factory motion: ${scene}`);
  const time = Math.max(0, timeMs), elapsed = reduced ? 0 : Math.max(0, time - FACTORY_ENTRANCE_MS);
  const phase = elapsed % config.duration / config.duration;
  return { entrance: reduced ? 1 : ramp(time, 0, FACTORY_ENTRANCE_MS), elapsed, phase,
    stage: reduced ? 'Finished still' : time < FACTORY_ENTRANCE_MS ? 'Parallel entrance' : config.stages[Math.min(3, Math.floor(phase * 4))],
    bounce: reduced ? { y: 0, angle: 0 } : sampleAccentBounce(scene, elapsed), reduced };
}

/** Animate canonical SVG nodes in place: no alternate drawing, cloned props or added visible marks. */
export function bindFactoryArtwork(host, scene) {
  if (PRODUCTION_MOTIONS[scene]) return bindProductionArtwork(host, scene);
  if (scene === 'release-crew') return bindReleaseArtwork(host);
  const svg = host.matches?.('svg') ? host : host.querySelector('svg');
  const instanceId = svg.querySelector('title')?.id || svg.querySelector('[id]').id;
  const doc = svg.ownerDocument, ns = 'http://www.w3.org/2000/svg';
  const object = name => svg.querySelector(`[data-occluder="${name}"]`);
  const parts = new Map(), originals = new WeakMap(), drawings = new Map();
  const make = tag => doc.createElementNS(ns, tag);
  function part(name, nodes) {
    let node = svg.querySelector(`[data-factory-part="${name}"]`);
    if (!node) {
      const children = nodes.filter(Boolean);
      if (!children.length) throw new Error(`${scene}/${name}: missing canonical geometry`);
      node = make('g'); node.setAttribute('data-factory-part', name);
      children[0].parentNode.insertBefore(node, children[0]);
      children.forEach(child => node.append(child));
    }
    parts.set(name, node); return node;
  }
  function detail(name, owner, selector = 'g[clip-path] > path') {
    const container = typeof owner === 'string' ? object(owner) : owner;
    return part(name, [...container.querySelectorAll(selector)]);
  }
  const entryTransforms = new Map();
  function move(name, value = '') { const node = parts.get(name); if (node) node.setAttribute('transform', `${entryTransforms.get(name) || ''} ${value || 'translate(0 0)'}`.trim()); }
  function draw(name, value) {
    const node = parts.get(name); if (!node) return;
    if (!drawings.has(name)) drawings.set(name, [...node.querySelectorAll('path')].filter(p => p.getAttribute('fill') == null || p.getAttribute('fill') === 'none').map(p => ({ node: p, length: p.getTotalLength?.() || 220 })));
    const items=drawings.get(name);
    for (const [index,item] of items.entries()) {
      const amount=clamp(value*(1+(items.length-1)*.16)-index*.16);
      item.node.setAttribute('visibility', amount > 0 ? 'visible' : 'hidden');
      item.node.setAttribute('stroke-dasharray', amount >= 1 ? 'none' : `${item.length} ${item.length}`);
      item.node.setAttribute('stroke-dashoffset', item.length * (1 - amount));
    }
  }
  // Extract existing subpaths without changing their paint or coordinates. Structural
  // folds/headers stay visible while mutable code strokes run on their own tracks.
  function splitLines(name, owner, selector, keep = 0) {
    if (parts.has(name) || svg.querySelector(`[data-factory-part="${name}"]`)) return part(name, []);
    const parent = typeof owner === 'string' ? object(owner) : owner;
    const source = parent.querySelector(selector);
    const original = source.getAttribute('d'), commands = [...original.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)];
    let x=0,y=0,sx=0,sy=0,current='', paths=[];
    for (const [, command, args] of commands) {
      const lower=command.toLowerCase(), relative=command===lower, numbers=(args.match(/[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/gi)||[]).map(Number);
      if(lower==='m') {
        if(current) paths.push(current);
        x=(relative?x:0)+numbers[0];y=(relative?y:0)+numbers[1];sx=x;sy=y;
        current=`M${x} ${y}`;
        for(let i=2;i<numbers.length;i+=2){current+=`${relative?'l':'L'}${numbers[i]} ${numbers[i+1]}`;x=(relative?x:0)+numbers[i];y=(relative?y:0)+numbers[i+1];}
        continue;
      }
      current+=command+args;
      const stride={l:2,t:2,h:1,v:1,c:6,s:4,q:4,a:7}[lower];
      if(lower==='z'){x=sx;y=sy;}
      else for(let i=0;i<numbers.length;i+=stride){
        if(lower==='h')x=(relative?x:0)+numbers[i];
        else if(lower==='v')y=(relative?y:0)+numbers[i];
        else {x=(relative?x:0)+numbers[i+stride-2];y=(relative?y:0)+numbers[i+stride-1];}
      }
    }
    if(current)paths.push(current);
    const group=make('g');group.setAttribute('data-factory-split',original);source.parentNode.insertBefore(group,source);
    const canonical=source.cloneNode(false);canonical.setAttribute('data-factory-original-path','');
    const pieces=make('g');pieces.setAttribute('data-factory-split-pieces','');group.append(pieces,canonical);
    const nodes=paths.map((d,index)=>{const node=index?source.cloneNode(false):source;node.setAttribute('d',d);pieces.append(node);return node;});
    return part(name,nodes.slice(keep));
  }
  function entrance(name, time, start, duration, bounds, reduced) {
    const node=parts.get(name);if(!node)return;
    let clip=node.parentNode;
    if(clip.getAttribute('data-factory-entry')!==name){
      const id=`${instanceId}-entry-${name}`,defs=make('defs'),path=make('clipPath'),rect=make('rect');
      path.id=id;path.append(rect);defs.append(path);svg.insertBefore(defs,svg.firstChild);
      clip=make('g');clip.setAttribute('data-factory-entry',name);clip.setAttribute('clip-path',`url(#${id})`);clip.setAttribute('data-factory-entry-clip',`url(#${id})`);
      node.parentNode.insertBefore(clip,node);clip.append(node);clip._factoryRect=rect;
    }
    const rect=clip._factoryRect||doc.getElementById(clip.getAttribute('data-factory-entry-clip').slice(5,-1)).firstChild;
    const amount=reduced?1:out((time-start)/duration),[x,y,width,height]=bounds;
    // At rest the clip leaves room for the complete continuing action, including launch.
    rect.setAttribute('x',amount===1?-80:x);rect.setAttribute('y',amount===1?-80:y+height*(1-amount));
    rect.setAttribute('width',amount===1?560:width);rect.setAttribute('height',amount===1?560:height*amount);
    clip.setAttribute('clip-path',amount===1?'none':clip.getAttribute('data-factory-entry-clip'));
    node.setAttribute('data-factory-entry-progress',amount);
    entryTransforms.set(name,amount===1?'':`translate(0 ${6*(1-amount)})`);
  }
  const backdrop = svg.querySelector('[data-scene-backdrop]');
  if (!backdrop.hasAttribute('data-factory-backdrop-transform')) backdrop.setAttribute('data-factory-backdrop-transform', backdrop.getAttribute('transform') || '');
  originals.set(backdrop, backdrop.getAttribute('data-factory-backdrop-transform'));
  const root = backdrop.parentNode;
  if (scene === 'idea-factory') {
    part('idea', [svg.querySelector('[data-part="idea"]')]);
    part('parcel', [object('parcel')]);
    part('steam', [[...root.children].find(n => n.tagName === 'path' && n !== backdrop)]);
    part('building', [object('factory'), object('hopper')]);
    // Reuse the factory silhouette and its real doorway as an output depth mask.
    const parcel = parts.get('parcel');
    if (!parcel.closest('[data-factory-output-mask]')) {
      const id = `${instanceId}-output-wall`;
      const mask = make('mask'); mask.id = id; mask.setAttribute('maskUnits', 'userSpaceOnUse');
      mask.setAttribute('x', '0'); mask.setAttribute('y', '0'); mask.setAttribute('width', '400'); mask.setAttribute('height', '400');
      const rect = make('rect'); rect.setAttribute('data-factory-delivery-window','');rect.setAttribute('x','245');rect.setAttribute('y','225');rect.setAttribute('width', '113'); rect.setAttribute('height', '74'); rect.setAttribute('fill', 'white'); mask.append(rect);
      const wall = make('path'); wall.setAttribute('d', object('factory').querySelector('[data-occlusion-surface]').getAttribute('d')); wall.setAttribute('fill', 'black'); mask.append(wall);
      const door = make('path'); door.setAttribute('d', object('factory').querySelector('g[clip-path] > path[fill="currentColor"]').getAttribute('d')); door.setAttribute('fill', 'white'); mask.append(door);
      const defs = make('defs'); defs.append(mask); svg.insertBefore(defs, svg.firstChild);
      const outer = make('g'); outer.setAttribute('data-factory-output-mask', ''); outer.setAttribute('data-factory-mask-ref', `url(#${id})`); outer.setAttribute('mask', `url(#${id})`);
      parcel.parentNode.insertBefore(outer, parcel); outer.append(parcel);
    }
    detail('parcel-check', 'parcel', 'g[clip-path] > path:last-child');
    part('intake',[svg.querySelector('[data-part="intake"]')]);part('dispatch',[svg.querySelector('[data-part="dispatch"]')]);part('chimney',[object('chimney')]);
    detail('facade','factory','g[clip-path] > path:nth-child(3)');
    detail('idea-details',svg.querySelector('[data-part="idea"]'),'path:last-child');
  } else if (scene === 'divide-the-task') {
    part('brief', [object('brief-page-edge'), object('parent-task')]);
    part('first', [object('first-code-task')]); part('second', [object('second-code-task')]);
    part('routes', [[...root.children].find(n => n.tagName === 'path' && n !== backdrop)]);
    splitLines('requirements','parent-task','g[clip-path] > path:last-child');
    part('route-heads',[[...root.children].find(n=>n.tagName==='path'&&n!==backdrop)]);
    splitLines('code-first','first-code-task','g[clip-path] > path',2);splitLines('code-second','second-code-task','g[clip-path] > path',2);
    part('connected',[...root.children].filter(n=>n!==backdrop&&n.tagName!=='defs'));
  } else if (scene === 'shared-codebase') {
    part('first', [object('contribution-one')]); part('second', [object('contribution-two')]);
    // Move the complete case (including the two files) to preserve all rim contacts.
    part('case', [object('repository-back'), object('repository-floor'), parts.get('first'), parts.get('second'), object('repository-return'), object('repository-front')]);
    splitLines('code-first','contribution-one','g[clip-path] > path',2);splitLines('code-second','contribution-two','g[clip-path] > path',2);
    for(const [name,owner]of[['case-back','repository-back'],['case-floor','repository-floor'],['case-return','repository-return'],['case-front','repository-front']])part(name,[object(owner)]);
    detail('case-index','repository-front','g[clip-path] > path:last-child');
  } else if (scene === 'separate-workspaces') {
    part('first', [object('workspace-one-shell').parentNode]); part('second', [object('workspace-two-shell').parentNode]);
    splitLines('code-first','workspace-one','g[clip-path] > path:last-child');splitLines('code-second','workspace-two','g[clip-path] > path:last-child');
    for(const suffix of['first','second']){const owner=suffix==='first'?'workspace-one':'workspace-two';part(`screen-${suffix}`,[object(owner)]);detail(`toolbar-${suffix}`,owner,'g[clip-path] > path:first-child');}
  } else if (scene === 'resume-here') {
    part('book', [object('notebook-page-block'), object('completed-notebook-page'), object('next-notebook-page'), object('saved-position-bookmark')]);
    splitLines('next-code','next-notebook-page','g[clip-path] > path',1);
    detail('saved-code','completed-notebook-page','g[clip-path] > path:first-child');detail('saved-check','completed-notebook-page','g[clip-path] > path:last-child');
    for(const[name,owner]of[['page-block','notebook-page-block'],['left-page','completed-notebook-page'],['right-page','next-notebook-page']])part(name,[object(owner)]);
    part('bookmark', [object('saved-position-bookmark')]);
  } else if (scene === 'choose-an-approach') {
    for (const [name, owner] of [['first', 'approach-one'], ['second', 'approach-two'], ['keeper', 'selected-approach']]) part(name, [object(owner).parentNode]);
    splitLines('keeper-code','selected-approach','g[clip-path] > path:last-child');
    detail('layout-first','approach-one');detail('layout-second','approach-two');
    const keeper=object('selected-approach').querySelector('g[clip-path]');part('keeper-preview',[[...keeper.children].find(n=>n.getAttribute('d')==='M21 43h33v26H21Z')]);
  } else if (scene === 'show-the-working-result') {
    // Frame, attachment loop and code tag are one assembly: no dangling connection.
    part('result', [...root.children].filter(n => n !== backdrop && n.tagName !== 'defs'));
    const content = object('working-result').querySelector('g[clip-path]');
    part('preview', [[...content.children].find(n=>n.getAttribute('d')==='M23 46h45v45H23Z')]);
    part('run',[[...content.children].find(n=>n.getAttribute('d')==='m181 8 12 6-12 5Z')]);
    part('app-panels',[[...content.children].find(n=>n.getAttribute('d')==='M12 35h67v83H12Zm79 0h104v83H91Z')]);
    splitLines('result-content','working-result','g[clip-path] > path:nth-last-child(2)');
    splitLines('result-toolbar','working-result','g[clip-path] > path:first-child');
    part('frame',[object('result-frame-edge').parentNode]);part('app',[object('working-result')]);part('tag',[object('result-code-tag')]);
    const assembly=parts.get('result');part('attachment',[...assembly.children].filter(n=>['path','circle'].includes(n.tagName)));
    detail('source-change', 'result-code-tag');
  } else if (scene === 'release-crew') {
    const rocket = object('team-rocket'); part('rocket', [rocket.previousElementSibling, rocket]);
    splitLines('payload','team-rocket','g[clip-path] > path:last-child');detail('rocket-seam','team-rocket','g[clip-path] > path:nth-child(2)');
    part('platform', [object('launch-platform').parentNode]);
  }
  for(const name of Object.keys(DETAIL_ENTRIES[scene]))draw(name,1);
  const splits=[...svg.querySelectorAll('[data-factory-split]')].map(group=>({pieces:group.querySelector('[data-factory-split-pieces]'),canonical:group.querySelector('[data-factory-original-path]')}));
  const outputMask = svg.querySelector('[data-factory-output-mask]');
  return (time, reduced = false) => {
    const pose = sampleFactory(scene, time, reduced), p = pose.phase, active = !reduced && time >= FACTORY_ENTRANCE_MS;
    const a = pose.entrance, bounce = pose.bounce;
    // Preserve the original compound-stroke raster in a reduced-motion still.
    for(const split of splits){split.pieces.setAttribute('display',reduced?'none':'inline');split.canonical.setAttribute('display',reduced?'inline':'none');}
    if (outputMask) outputMask.setAttribute('mask', active ? outputMask.getAttribute('data-factory-mask-ref') : 'none');
    svg.setAttribute('data-factory-stage', pose.stage);
    backdrop.setAttribute('transform', `${originals.get(backdrop)} ${around(200, 214, `scale(${.45 + .55 * a + (active ? .008 * Math.sin(p * Math.PI * 2) : 0)})`)}`);
    backdrop.setAttribute('opacity', a);
    for(const[name,start,duration,bounds]of FACTORY_ENTRIES[scene])entrance(name,time,start,duration,bounds,reduced);
    // A source call always restores all loops, making samples deterministic in any order.
    for (const name of parts.keys()) { move(name); parts.get(name).setAttribute('visibility', 'visible'); }
    for(const[name,[start,duration]]of Object.entries(DETAIL_ENTRIES[scene]))draw(name,reduced?1:out((time-start)/duration));
    if(!active)return;
    // The entrance ends in the same complete pose as loop phase0. Only mutable
    // content resets, over300ms, before the next write. Structure never clears.
    for(const name of drawings.keys())draw(name,1);
    if (scene === 'idea-factory') {
      const returning=p>=.9, approach=returning?0:ramp(p,.04,.32), drop=returning?0:ramp(p,.32,.42);
      const scale=returning?ramp(p,.9,1):1-drop;
      move('idea',`translate(${83*approach} ${-24*approach+34*drop}) ${around(78,185,`scale(${scale})`)}`);
      // Leave the belt through its real boundary. Teleport only while completely
      // outside the delivery window, or hidden behind the opaque factory wall.
      let dx=0,dy=0;
      if(p>=.12&&p<.28){const exit=ramp(p,.12,.28);dx=61*exit;dy=13.4*exit;}
      else if(p>=.28&&p<.52){dx=-115;dy=14;}
      else if(p>=.52&&p<.74){const delivery=ramp(p,.52,.74);dx=-115*(1-delivery);dy=14*(1-delivery);}
      move('parcel',`translate(${dx} ${dy})`);
      draw('parcel-check',refresh(p,.3,.68,.78));
      move('steam',`translate(${Math.sin(p*Math.PI*4)*2} ${-5*pulse(p,.32,.66)})`);
    } else if(scene==='divide-the-task') {
      // Bob the entire connected graph: endpoints never detach from paper edges.
      move('connected',`translate(0 ${bounce.y*.45})`);
      draw('requirements',refresh(p,.035,.12,.25));
      // Existing branches stay structurally visible; their dashes carry dispatch.
      const transfer=parts.get('routes');
      if(p>=.25&&p<.48){for(const path of transfer.querySelectorAll('path')){path.setAttribute('stroke-dasharray','3 8');path.setAttribute('stroke-dashoffset',-90*ramp(p,.25,.48));}}
      draw('code-first',refresh(p,.23,.38,.6));draw('code-second',refresh(p,.31,.47,.7));
    } else if(scene==='shared-codebase') {
      move('case',`translate(0 ${bounce.y*.45})`);
      move('first',`translate(0 ${-9*pulse(p,.08,.53)})`);move('second',`translate(0 ${-9*pulse(p,.28,.76)})`);
      draw('code-first',refresh(p,.04,.16,.36));draw('code-second',refresh(p,.25,.38,.6));
    } else if(scene==='separate-workspaces') {
      move('first',`translate(0 ${bounce.y*.5})`);
      draw('code-first',refresh(p,.04,.16,.48));draw('code-second',refresh(p,.32,.45,.76));
    } else if(scene==='resume-here') {
      move('book',`translate(0 ${bounce.y*.35})`);
      draw('next-code',refresh(p,.08,.24,.7));
    } else if(scene==='choose-an-approach') {
      move('first',`translate(0 ${-3*pulse(p,.03,.3)})`);move('second',`translate(0 ${-3*pulse(p,.25,.52)})`);
      move('keeper',`translate(${5*pulse(p,.46,.97)} ${bounce.y*.5-5*pulse(p,.46,.97)})`);
      draw('keeper-code',refresh(p,.4,.54,.76));
    } else if(scene==='show-the-working-result') {
      move('result',`translate(0 ${bounce.y*.65})`);
      move('run',around(187,14,`scale(${1+.08*pulse(p,.04,.25)})`));
      move('preview',around(45,68,`scale(${1+.025*pulse(p,.16,.55)})`));
      draw('result-content',refresh(p,.13,.27,.58));draw('source-change',refresh(p,.48,.63,.82));
    } else if(scene==='release-crew') {
      const launch=ramp(p,.25,.5)*(1-ramp(p,.72,.9));
      move('rocket',`translate(0 ${-30*launch+bounce.y*.15*(1-launch)})`);
      draw('payload',refresh(p,.04,.13,.23));
    }
  };
}
