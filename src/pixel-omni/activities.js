import { defaultPixelFrame, readingPixelFrame, READING_COLORS } from './poses.js';
import { drawPromptScene } from './prompt-scenes.js';
import { portraitFrame } from './placement.js';

export const PIXEL_ACTIONS = Object.freeze([
  ['default', 'DEFAULT'], ['reading', 'READING'], ['searching', 'SEARCHING'],
  ['thinking', 'THINKING'], ['percolating','PERCOLATING'],
  ['puzzling','PUZZLING'], ['working','WORKING'], ['cooking','COOKING'],
  ['crunching','CRUNCHING'],
  ['brewing','BREWING'], ['noodling','NOODLING'],
  ['checking', 'CHECKING'], ['waiting', 'WAITING FOR YOU'],
].map(([id, label]) => ({ id, label })));
export const PIXEL_ACTION_COLORS = Object.freeze({ ...READING_COLORS, _gold: '#EAAF3D', _success: '#64B987', _glass: '#FFFFFF' });
export const pixelActionStepDuration = () => 500;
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

function canvas(identity, art) {
  const pixels = new Map();
  const flat = Boolean(art.layers), base = flat ? 'b' : 'B', outline = flat ? 'o' : 'O';
  const shade = flat ? 'd' : 'D', ink = flat ? 'i' : 'E', light = flat ? 'l' : 'L';
  const put = (x, y, role) => {
    if (x >= 0 && x < art.tile && y >= 0 && y < art.tile) pixels.set(`${x}:${y}`, {x, y, role});
  };
  const rect = (role, x0, y0, x1, y1) => {
    const x = art.pad + Math.round(x0 * art.n / 16), y = art.pad + Math.round(y0 * art.n / 16);
    const right = Math.max(x + 1, art.pad + Math.round((x1 + 1) * art.n / 16));
    const bottom = Math.max(y + 1, art.pad + Math.round((y1 + 1) * art.n / 16));
    for (let py = y; py < bottom; py++) for (let px = x; px < right; px++) put(px,py,role);
  };
  const dot = (role,x,y) => rect(role,x,y,x,y);
  const circle = (role,cx,cy,radius) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x-cx)**2+(y-cy)**2 <= radius**2) dot(role,x,y);
  };
  return { pixels, put, rect, dot, circle, n:art.n, pad:art.pad, base, outline, shade, ink, light,
    frame: () => ({tile:art.tile, colors:{...identity.colors,...PIXEL_ACTION_COLORS}, pixels:[...pixels.values()]}) };
}

function rawActionPixelFrame(identity, art, action = 'default', phase = 0) {
  const step = (Math.floor(phase) % 8 + 8) % 8;
  return cached(art, identity.colors, `${action}:${step}`, () => {
    if (action === 'default') return defaultPixelFrame(identity,art);
    if (action === 'reading') return readingPixelFrame(identity,art,step);
    const c = canvas(identity,art);
    if(drawPromptScene(c,action,step))return c.frame();
    const {rect,dot,outline,shade,ink} = c;
    const grow = step < 4 ? step : 7-step;
    if (action === 'thinking') {
      const lobes=[[4,3.5,3],[8.5,3,3],[12,6,3],[8.5,7,3],[3,6,3]];
      const inside=(x,y)=>{
        const px=(x+.5)*16/art.n-.5,py=(y+.5)*16/art.n-.5;
        return lobes.some(([cx,cy,r])=>Math.hypot(px-cx,py-cy)<=r);
      };
      for(let y=0;y<art.n;y++)for(let x=0;x<art.n;x++)if(inside(x,y)){
        const rim=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>!inside(x+dx,y+dy));
        c.put(art.pad+x,art.pad+y,rim?outline:'_paper');
      }
      c.circle(outline,2,10,1);dot('_paper',2,10);dot(outline,0,12);
      for (let i=0;i<3;i++) { const x=4+i*4; rect(i===Math.floor(step/2)%3?ink:shade,x,5,x+1,6); }
    } else if (action === 'checking') {
      rect(outline,3,3,12,14);rect('_paper',4,4,11,13);rect('_gold',6,1,9,3);
      rect('_line',5,5,10,5);
      const check=[[5,9],[6,10],[7,11],[8,10],[9,9],[10,8]];
      for(const [x,y] of check.slice(0,Math.min(7,2+grow*2)))dot(ink,x,y);
    } else if (action === 'waiting') {
      rect(outline,3,2,13,12);rect('_paper',4,3,12,11);dot(outline,2,13);
      for(const [x,y]of[[7,5],[8,4],[9,4],[10,5],[10,6],[9,7],[8,8],[8,10]])dot(step<4?ink:'_gold',x,y);
    }
    return c.frame();
  });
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

function fitActionPixels(frame, bounds) {
  const source = new Map(frame.pixels.map(p => [`${p.x}:${p.y}`, p.role])), pixels = [];
  for (let y = 0; y < bounds.h; y++) for (let x = 0; x < bounds.w; x++) {
    const sx = bounds.left + Math.floor((x + .5) * bounds.width / bounds.w);
    const sy = bounds.top + Math.floor((y + .5) * bounds.height / bounds.h);
    const role = source.get(`${sx}:${sy}`);
    if (role) pixels.push({ x: (bounds.x || 0) + x, y: (bounds.y || 0) + y, role });
  }
  return pixels;
}

export function actionPixelFrame(identity, art, action = 'default', phase = 0) {
  if(action==='default')return rawActionPixelFrame(identity,art);
  const step=(Math.floor(phase)%8+8)%8;
  // Both collections draw objects on the critter grid; portrait padding only
  // translates the finished object, never resamples its shape or its motion.
  const flat=Boolean(art.layers),n=flat?({16:16,12:14,8:10}[art.n]):art.n;
  const key=`${n}:${flat}`;
  if(!sceneGrids.has(key)){
    const pad=Math.floor(n/8);
    sceneGrids.set(key,{n,pad,tile:n+pad*2,cells:[],layers:flat?[]:undefined});
  }
  const grid=sceneGrids.get(key);
  return cached(art,identity.colors,`${action}:shared:${step}`,()=>{
    const frame=fittedActionPixelFrame(identity,grid,action,step);
    const offset=art.tile-art.pad-(grid.tile-grid.pad);
    const offsetY=action==='thinking'?art.pad-grid.pad:offset;
    return{...frame,tile:art.tile,pixels:frame.pixels.map(p=>({...p,x:p.x+offset,y:p.y+offsetY}))};
  });
}

function fittedActionPixelFrame(identity, art, action, step) {
  if(action==='reading')return rawActionPixelFrame(identity,art,action,step);
  if(action==='searching')return cached(art,identity.colors,`${action}:fit:${step}`,()=>searchPixelFrame(identity,art,step));
  return cached(art,identity.colors,`${action}:fit:${step}`,()=>{
    const bounds=cached(art,identity.colors,`${action}:bounds`,()=>{
      const samples=Array.from({length:8},(_,i)=>rawActionPixelFrame(identity,art,action,i));
      const points=samples.flatMap(frame=>frame.pixels);
      const left=Math.min(...points.map(p=>p.x)),top=Math.min(...points.map(p=>p.y));
      const width=Math.max(...points.map(p=>p.x))-left+1,height=Math.max(...points.map(p=>p.y))-top+1;
      const limit=action==='thinking'?Math.floor(art.tile*.85):Math.max(1,Math.min(art.n,Math.floor(art.tile*.6))-(action==='working'?2:0));
      const heightLimit=action==='thinking'?Math.floor(art.tile*.6):action==='reading'?Math.max(1,limit-1):limit;
      const scale=Math.min(limit/width,heightLimit/height);
      const w=action==='thinking'?limit:Math.max(1,Math.min(limit,Math.round(width*scale)));
      const h=Math.max(1,Math.min(heightLimit,Math.round(height*scale)));
      const fit={left,top,width,height,w,h};
      const fitted=samples.flatMap(frame=>fitActionPixels(frame,fit));
      const right=Math.max(...fitted.map(p=>p.x))+1,bottom=Math.max(...fitted.map(p=>p.y))+1;
      const topEdge=Math.min(...fitted.map(p=>p.y));
      return{...fit,x:art.tile-art.pad-right,y:action==='thinking'?art.pad-topEdge:art.tile-art.pad-bottom};
    });
    const frame=rawActionPixelFrame(identity,art,action,step);
    // One fit for the entire loop prevents pumping as moving parts change bounds.
    return{...frame,pixels:fitActionPixels(frame,bounds)};
  });
}

function eyeComponents(art) {
  if (art.eyeGroups) return art.eyeGroups;
  if (art.layers) return ['eye-left','eye-right'].map(part => art.layers.find(layer=>layer.id===part).cells.flatMap((role,index)=>role==='.'?[]:[index]));
  const seen=new Set(), components=[];
  for(let index=0;index<art.cells.length;index++){
    if(art.cells[index]!=='E'||seen.has(index))continue;
    const group=[],queue=[index];seen.add(index);
    while(queue.length){const i=queue.pop();group.push(i);const x=i%art.n,y=Math.floor(i/art.n);
      for(const [nx,ny]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const j=ny*art.n+nx;if(nx>=0&&nx<art.n&&ny>=0&&ny<art.n&&art.cells[j]==='E'&&!seen.has(j)){seen.add(j);queue.push(j);}}}
    const x=group.reduce((s,i)=>s+i%art.n+.5,0)/group.length,y=group.reduce((s,i)=>s+Math.floor(i/art.n)+.5,0)/group.length;
    if(y>art.n*.25&&y<art.n*.82&&group.length<=8)components.push({group,x,y});
  }
  let pair=null,best=Infinity;
  for(const left of components)for(const right of components){if(left.x>=art.n*.48||right.x<=art.n*.52||Math.abs(left.y-right.y)>1)continue;
    const score=Math.abs(left.x-art.n*.32)+Math.abs(right.x-art.n*.68)+Math.abs(left.y-art.n*.55);
    if(score<best){best=score;pair=[left.group,right.group];}}
  return pair||[];
}

export function blinkPixelFrame(identity,art,closed=false){
  if(!closed)return actionPixelFrame(identity,art);
  return cached(art,identity.colors,'blink',()=>{
    const frame=defaultPixelFrame(identity,art),grid=[...art.cells],groups=eyeComponents(art),ink=art.layers?'i':'E';
    for(const group of groups){
      for(const index of group){
        if(art.eyeBaseCells)grid[index]=art.eyeBaseCells[index];
        else if(art.layers)grid[index]=art.layers[0].cells[index];
        else {const x=index%art.n,y=Math.floor(index/art.n),near=[];for(const [dx,dy]of[[0,-1],[-1,0],[1,0],[0,1]]){const role=art.cells[(y+dy)*art.n+x+dx];if(role&&!['.','E','O','T'].includes(role))near.push(role);}grid[index]=near.sort((a,b)=>near.filter(r=>r===b).length-near.filter(r=>r===a).length)[0]||'B';}
      }
      const xs=group.map(i=>i%art.n),ys=group.map(i=>Math.floor(i/art.n)),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      if(group.length===1)continue;
      const squeeze=top===bottom, start=squeeze?(left<art.n/2?right:left):left,end=squeeze?start:right;
      for(let x=start;x<=end;x++)if(art.cells[bottom*art.n+x]!=='.')grid[bottom*art.n+x]=ink;
    }
    return portraitFrame(art,{...frame,pixels:grid.flatMap((role,index)=>role==='.'?[]:[{x:index%art.n+art.pad,y:Math.floor(index/art.n)+art.pad,role}]).concat(art.overflow||[])});
  });
}

export function blinkOffset(seed){let hash=2166136261;for(const letter of String(seed))hash=Math.imul(hash^letter.charCodeAt(0),16777619);return(hash>>>0)%2500;}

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
