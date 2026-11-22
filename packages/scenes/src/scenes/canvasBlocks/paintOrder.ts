/**
 * Paint order for the four tiles, recomputed every frame. Each pair that
 * overlaps on screen is ordered by a plane that separates the two boxes: the
 * box on the viewer's side of it is in front. Below is behind above, smaller
 * x is behind larger x, larger y is behind smaller y (az 135). So a tile
 * hopping over the others is drawn over them, and a resting row stays put.
 */
import { useRef, useState } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import { SC, Z_MAT } from './layout';
import { LOOP_S, blockAt, type BlockState } from './timeline';

interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
}

const EPS = 0.01;
const TILES = [0, 1, 2, 3];

const toBox = (s: BlockState): Box => ({ x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1, z0: Z_MAT + s.z, z1: Z_MAT + s.z + s.h });

function screenRect(b: Box): [number, number, number, number] {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const x of [b.x0, b.x1])
    for (const y of [b.y0, b.y1])
      for (const z of [b.z0, b.z1]) {
        const [sx, sy] = SC.P(x, y, z);
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy);
        y1 = Math.max(y1, sy);
      }
  return [x0, x1, y0, y1];
}

const overlap = (a: number[], b: number[]) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];

/** True when p is behind q, false when q is behind p, null when the boxes intersect. */
function behind(p: Box, q: Box): boolean | null {
  if (p.z1 <= q.z0 + EPS) return true;
  if (q.z1 <= p.z0 + EPS) return false;
  if (p.x1 <= q.x0 + EPS) return true;
  if (q.x1 <= p.x0 + EPS) return false;
  if (p.y0 >= q.y1 - EPS) return true;
  if (q.y0 >= p.y1 - EPS) return false;
  return null;
}

/** Tile indices back to front at loop time t, as a string key (e.g. "0213"). */
export function paintOrder(t: number): string {
  const boxes = TILES.map((i) => toBox(blockAt(i, t)));
  const rects = boxes.map(screenRect);
  const depth = boxes.map((b) => SC.depth((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2));
  const after: number[][] = TILES.map(() => []);
  const indeg = TILES.map(() => 0);
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++) {
      if (!overlap(rects[i], rects[j])) continue;
      const r = behind(boxes[i], boxes[j]) ?? depth[i] <= depth[j];
      const [back, front] = r ? [i, j] : [j, i];
      after[back].push(front);
      indeg[front]++;
    }
  const out: number[] = [];
  const ready = TILES.filter((i) => indeg[i] === 0);
  while (ready.length) {
    ready.sort((a, b) => depth[a] - depth[b]);
    const n = ready.shift()!;
    out.push(n);
    for (const m of after[n]) if (--indeg[m] === 0) ready.push(m);
  }
  const order = out.length === 4 ? out : TILES.slice().sort((a, b) => depth[a] - depth[b]);
  return order.join('');
}

/** The paint order as state; the scene re-renders only when it changes. */
export function usePaintOrder(progress: MotionValue<number>): number[] {
  const [order, setOrder] = useState(() => paintOrder(progress.get() * LOOP_S));
  const shown = useRef(order);
  useMotionValueEvent(progress, 'change', (p) => {
    const next = paintOrder(p * LOOP_S);
    if (next !== shown.current) {
      shown.current = next;
      setOrder(next);
    }
  });
  return order.split('').map(Number);
}
