import { readingPixelFrame, READING_COLORS } from './poses.js';
import { enterpriseScenePixels } from './enterprise-scenes.js';
import { ENTERPRISE_OBJECTS } from './enterprise-objects.js';
import { blinkPixelFrame } from './blink.js';
export { blinkOffset, blinkPixelFrame, eyeComponents, isPixelBlinkClosed, PIXEL_BLINK_INTERVAL } from './blink.js';
import { CHRISTMAS_COLORS, christmasPixelFrame } from './christmas.js';

export const PIXEL_ACTIONS = Object.freeze([
  ['default', 'DEFAULT'], ['reading', 'READING'], ['searching', 'SEARCHING'],
  ['thinking', 'THINKING'], ['planning', 'PLANNING'], ['fetching-data', 'FETCHING DATA'],
  ['analyzing', 'ANALYZING'], ['writing', 'WRITING'],
  ['designing', 'DESIGNING'], ['testing', 'TESTING'],
  ['processing', 'PROCESSING'], ['paused', 'PAUSED'], ['stopped', 'STOPPED'],
  ['waiting', 'WAITING FOR YOU'], ['christmas', 'CHRISTMAS'],
].map(([id, label]) => ({ id, label })));
export const PIXEL_ACTION_COLORS = Object.freeze({ ...READING_COLORS, ...CHRISTMAS_COLORS, _gold: '#EAAF3D', _success: '#64B987', _glass: '#FFFFFF' });
export const pixelActionStepDuration = action => ['paused', 'stopped', 'christmas'].includes(action) ? Infinity : 500;
// Sequential enterprise actions begin at their first beat, rather than opening
// midway through a download, typing a line or dropping a block into place.
export const pixelActionInitialStep = action => ENTERPRISE_OBJECTS.includes(action) ? 0 : 3;
const cache = new WeakMap();
const sceneGrids = new Map();

function cached(art, palette, key, create) {
  let palettes = cache.get(art);
  if (!palettes) cache.set(art, palettes = new WeakMap());
  let frames = palettes.get(palette);
  if (!frames) palettes.set(palette, frames = new Map());
  if (!frames.has(key)) {
    if (frames.size >= 24) frames.delete(frames.keys().next().value);
    frames.set(key, create());
  }
  return frames.get(key);
}


// Draw at the final pixel pitch so fitting cannot break the rim or thicken the handle.
function searchPixelFrame(identity, art, step) {
  const limit=Math.min(art.n,Math.floor(art.tile*.6));
  const travel=limit<=7?1:2,diameter=limit-travel-1;
  const center=(diameter-1)/2,radius=center+.2;
  const handleStart=Math.ceil(center+radius/Math.SQRT2),handleEnd=limit-travel-1;
  const dx=Math.min(travel,[1,1,2,2,1,1,0,0][step]);
  const left=art.tile-art.pad-limit,top=art.tile-art.pad-handleEnd-2;
  const base=art.layers?'b':'B',outline=art.layers?'o':'O',pixels=[];
  const inside=(x,y)=>Math.hypot(x-center,y-center)<=radius;
  for(let y=0;y<diameter;y++)for(let x=0;x<diameter;x++){
    if(!inside(x,y))continue;
    const rim=[[1,0],[-1,0],[0,1],[0,-1]].some(([ox,oy])=>!inside(x+ox,y+oy));
    const role=rim?outline:Math.hypot(x-center,y-center)<=radius-1.8?'_glass':base;
    pixels.push({x:left+x+dx,y:top+y,role});
  }
  for(let p=handleStart;p<=handleEnd;p++){
    pixels.push({x:left+p+dx,y:top+p,role:outline});
    pixels.push({x:left+p+dx,y:top+p+1,role:outline});
  }
  return{tile:art.tile,colors:{...identity.colors,...PIXEL_ACTION_COLORS},pixels};
}


export function actionPixelFrame(identity, art, action = 'default', phase = 0) {
  if (action === 'default') return blinkPixelFrame(identity, art);
  if (action === 'christmas') return cached(art, identity.colors, 'christmas', () => christmasPixelFrame(identity, art));
  const step = (Math.floor(phase) % 8 + 8) % 8;
  // A single critter grid gives both collections identical object pixels.
  const flat = Boolean(art.layers), n = flat ? ({16:16, 12:14, 8:10}[art.n]) : art.n;
  const key = `${n}:${flat}`;
  if (!sceneGrids.has(key)) {
    const pad = Math.floor(n / 8);
    sceneGrids.set(key, {n, pad, tile:n + pad * 2, cells:[], layers:flat ? [] : undefined});
  }
  const grid = sceneGrids.get(key);
  return cached(art, identity.colors, `${action}:shared:${step}`, () => {
    let frame;
    if (action === 'reading') frame = readingPixelFrame(identity, grid, step);
    else if (action === 'searching') frame = searchPixelFrame(identity, grid, step);
    else frame = {tile:grid.tile, colors:{...identity.colors, ...PIXEL_ACTION_COLORS},
      pixels:enterpriseScenePixels(grid, action, step)};
    const offset = art.tile - art.pad - (grid.tile - grid.pad);
    const dx = action === 'thinking' ? art.tile - grid.tile : offset;
    const dy = action === 'thinking' ? 0 : offset;
    return {...frame, tile:art.tile, pixels:frame.pixels.map(p => ({...p, x:p.x + dx, y:p.y + dy}))};
  });
}

// Scene objects sit in front of the same avatar used by the live controller.
export function scenePixelFrame(identity, art, action = 'default', step = 3, closed = false) {
  const base = blinkPixelFrame(identity, art, closed);
  if (action === 'default') return base;
  const foreground = actionPixelFrame(identity, art, action, step);
  const pixels = new Map(base.pixels.map(p => [`${p.x}:${p.y}`, p]));
  for (const p of foreground.pixels) pixels.set(`${p.x}:${p.y}`, p);
  return { tile: art.tile, colors: { ...base.colors, ...foreground.colors }, pixels: [...pixels.values()],
    ...(base.layers ? { layers: [...base.layers, { ...foreground, kind: 'foreground' }] } : {}) };
}
