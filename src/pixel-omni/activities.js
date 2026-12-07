import { defaultPixelFrame, readingPixelFrame, READING_COLORS } from './poses.js';
import { drawPromptScene } from './prompt-scenes.js';

export const PIXEL_ACTIONS = Object.freeze([
  ['default', 'DEFAULT'], ['reading', 'READING'], ['searching', 'SEARCHING'],
  ['thinking', 'THINKING'], ['percolating','PERCOLATING'], ['finagling','FINAGLING'],
  ['whirring','WHIRRING'], ['puzzling','PUZZLING'], ['working','WORKING'], ['cooking','COOKING'],
  ['generating','GENERATING'], ['crunching','CRUNCHING'], ['tinkering','TINKERING'],
  ['pondering','PONDERING'], ['brewing','BREWING'], ['noodling','NOODLING'],
  ['wrangling','WRANGLING'], ['conjuring','CONJURING'], ['assembling','ASSEMBLING'], ['untangling','UNTANGLING'],
  ['checking', 'CHECKING'], ['waiting', 'WAITING FOR YOU'],
].map(([id, label]) => ({ id, label })));
export const PIXEL_ACTION_COLORS = Object.freeze({ ...READING_COLORS, _gold: '#EAAF3D', _success: '#64B987' });
export const pixelActionStepDuration = action => action === 'tinkering' ? 125 : 500;
const cache = new WeakMap();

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
    if (action === 'reading') {
      const frame = readingPixelFrame(identity,art), c = canvas(identity,art);
      c.pixels.clear(); for (const pixel of frame.pixels) c.put(pixel.x,pixel.y,pixel.role);
      const row = [6,9,12][Math.floor(step/2)%3];
      c.rect(c.outline,6,row,row === 12 ? 8 : 9,row);
      return c.frame();
    }
    const c = canvas(identity,art);
    if(drawPromptScene(c,action,step))return c.frame();
    const {rect,dot,circle,base,outline,shade,ink,light} = c;
    const grow = step < 4 ? step : 7-step;
    if (action === 'searching') {
      const dx = [0,0,1,1,0,0,-1,-1][step], x=6+dx;
      // A clear lens and one solid handle; move the complete silhouette to scan.
      for(let i=0;i<4;i++)rect(outline,x+3+i,9+i,x+4+i,10+i);
      circle(outline,x,6,4.5); circle(base,x,6,3.3);
    } else if (action === 'thinking') {
      rect(outline,4,4,12,11);rect(outline,3,5,13,10);rect('_paper',4,5,12,10);dot(outline,3,12);
      for (let i=0;i<3;i++) { const x=5+i*3; rect(i===Math.floor(step/2)%3?ink:shade,x,7,x+1,8); }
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
  return cached(art,identity.colors,`${action}:fit:${step}`,()=>{
    const bounds=cached(art,identity.colors,`${action}:bounds`,()=>{
      const samples=Array.from({length:8},(_,i)=>rawActionPixelFrame(identity,art,action,i));
      const points=samples.flatMap(frame=>frame.pixels);
      const left=Math.min(...points.map(p=>p.x)),top=Math.min(...points.map(p=>p.y));
      const width=Math.max(...points.map(p=>p.x))-left+1,height=Math.max(...points.map(p=>p.y))-top+1;
      const limit=Math.min(art.n,Math.floor(art.tile*.6));
      const scale=Math.min(limit/width,limit/height);
      const w=Math.max(1,Math.min(limit,Math.round(width*scale)));
      const h=Math.max(1,Math.min(limit,Math.round(height*scale)));
      const fit={left,top,width,height,w,h};
      const fitted=samples.flatMap(frame=>fitActionPixels(frame,fit));
      const right=Math.max(...fitted.map(p=>p.x))+1,bottom=Math.max(...fitted.map(p=>p.y))+1;
      return{...fit,x:art.tile-art.pad-right,y:art.tile-art.pad-bottom};
    });
    const frame=rawActionPixelFrame(identity,art,action,step);
    // One fit for the entire loop prevents pumping as moving parts change bounds.
    return{...frame,pixels:fitActionPixels(frame,bounds)};
  });
}

function eyeComponents(art) {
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
        if(art.layers)grid[index]=art.layers[0].cells[index];
        else {const x=index%art.n,y=Math.floor(index/art.n),near=[];for(const [dx,dy]of[[0,-1],[-1,0],[1,0],[0,1]]){const role=art.cells[(y+dy)*art.n+x+dx];if(role&&!['.','E','O','T'].includes(role))near.push(role);}grid[index]=near.sort((a,b)=>near.filter(r=>r===b).length-near.filter(r=>r===a).length)[0]||'B';}
      }
      const xs=group.map(i=>i%art.n),ys=group.map(i=>Math.floor(i/art.n)),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      if(group.length===1)continue;
      const squeeze=top===bottom, start=squeeze?(left<art.n/2?right:left):left,end=squeeze?start:right;
      for(let x=start;x<=end;x++)if(art.cells[bottom*art.n+x]!=='.')grid[bottom*art.n+x]=ink;
    }
    return {...frame,pixels:grid.flatMap((role,index)=>role==='.'?[]:[{x:index%art.n+art.pad,y:Math.floor(index/art.n)+art.pad,role}]).concat(art.overflow||[])};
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
  return { tile: art.tile, colors: { ...base.colors, ...foreground.colors }, pixels: [...pixels.values()] };
}
