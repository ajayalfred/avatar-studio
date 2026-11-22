import { useRef, useState, type CSSProperties } from 'react';
import { useMotionValueEvent, type MotionValue } from 'framer-motion';
import type { AvatarDefinition } from '@omnitar/react';
import { AvatarInScene, Cylinder, r2 } from '../../hairline';
import { setAttr, setStyle } from '../../hairline/dom';
import { AV, PEDESTAL, SC } from './layout';
import { LOOP_S, riderFace, riderPose } from './timeline';

const f3 = (n: number) => Math.round(n * 1000) / 1000;
const [OX, OY] = SC.P(0, 0, 0);

/** Pedestal translate, and the rider's lift, lean and squash about its feet, as SVG transforms (CSS ones would pivot on the box). */
function frame(i: number, p: number) {
  const q = riderPose(i, p * LOOP_S);
  const [dx, dy] = SC.offset(q.feet[0], q.feet[1], 0);
  const [fx, fy] = SC.P(q.feet[0], q.feet[1], q.feet[2]);
  return {
    pedestal: `translate(${r2(dx)} ${r2(dy)})`,
    body: `translate(${f3(fx)} ${f3(fy)}) rotate(${f3(q.lean)}) scale(${f3(1 / Math.sqrt(q.sy))} ${f3(q.sy)}) translate(${f3(-OX)} ${f3(-OY)})`,
    shadow: String(f3(q.shadow)),
  };
}

export interface CarriageProps {
  /** Rider index: which third of the loop is its turn at the station. */
  i: number;
  avatar: AvatarDefinition;
  progress: MotionValue<number>;
}

/** One rider on its pedestal, carried round the platter by the scene clock. */
export function Carriage({ i, avatar, progress }: CarriageProps) {
  const pedestal = useRef<SVGGElement>(null);
  const body = useRef<SVGGElement>(null);
  const [expression, setExpression] = useState(() => riderFace(i, progress.get() * LOOP_S));
  const shown = useRef(expression);

  useMotionValueEvent(progress, 'change', (p) => {
    const f = frame(i, p);
    if (pedestal.current) setAttr(pedestal.current, 'transform', f.pedestal);
    const g = body.current;
    if (g) {
      setAttr(g, 'transform', f.body);
      setStyle(g, '--ground-shadow-opacity', f.shadow);
    }
    const next = riderFace(i, p * LOOP_S);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  const initial = frame(i, progress.get());
  return (
    <g>
      <g ref={pedestal} transform={initial.pedestal}>
        <Cylinder {...PEDESTAL} b={1.4} />
      </g>
      <g ref={body} transform={initial.body} style={{ '--ground-shadow-opacity': initial.shadow } as CSSProperties}>
        <AvatarInScene avatar={avatar} at={[0, 0, 0]} size={AV} expression={expression} />
      </g>
    </g>
  );
}
