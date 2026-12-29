import { defaultPixelFrame } from './poses.js';
import { portraitFrame } from './placement.js';

const frames = new WeakMap();

export function eyeComponents(art) {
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

export function blinkPixelFrame(identity, art, closed = false) {
  let palettes = frames.get(art);
  if (!palettes) frames.set(art, palettes = new WeakMap());
  let pair = palettes.get(identity.colors);
  if (!pair) {
    pair = { open: defaultPixelFrame(identity, art) };
    palettes.set(identity.colors, pair);
  }
  if (!closed) return pair.open;
  if (pair.closed) return pair.closed;
  const frame = pair.open;
  const grid=[...art.cells],groups=eyeComponents(art),ink=art.layers?'i':'E';
  for(const group of groups){
    for(const index of group){
      if(art.eyeBaseCells)grid[index]=art.eyeBaseCells[index];
      else if(art.layers)grid[index]=art.layers[0].cells[index];
      else {const x=index%art.n,y=Math.floor(index/art.n),near=[];for(const [dx,dy]of[[0,-1],[-1,0],[1,0],[0,1]]){const role=art.cells[(y+dy)*art.n+x+dx];if(role&&!['.','E','O','T'].includes(role))near.push(role);}grid[index]=near.sort((a,b)=>near.filter(r=>r===b).length-near.filter(r=>r===a).length)[0]||'B';}
    }
    const xs=group.map(i=>i%art.n),ys=group.map(i=>Math.floor(i/art.n)),left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    if(group.length===1)continue;
    const squeeze=top===bottom, start=squeeze?(left<art.n/2?right:left):left,end=squeeze?start:right;
    const stroke = art.pixelScale ? Math.max(1, Math.round(art.pixelScale * .6)) : 1;
    for (let x = start; x <= end; x++) for (let y = bottom + 1 - stroke; y <= bottom; y++) {
      const index = y * art.n + x, role = art.cells[index];
      if (role && role !== '.') grid[index] = ink;
    }
  }
  pair.closed = portraitFrame(art,{...frame,pixels:grid.flatMap((role,index)=>role==='.'?[]:[{x:index%art.n+art.pad,y:Math.floor(index/art.n)+art.pad,role}]).concat(art.overflow||[])});
  return pair.closed;
}

export const PIXEL_BLINK_INTERVAL = 4000;
const BLINK_DURATION = 140;

export function blinkOffset(seed) {
  let hash = 2166136261;
  for (const letter of String(seed)) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  return (hash >>> 0) % PIXEL_BLINK_INTERVAL;
}

export function isPixelBlinkClosed(elapsed, offset) {
  return (elapsed + offset) % PIXEL_BLINK_INTERVAL < BLINK_DURATION;
}
