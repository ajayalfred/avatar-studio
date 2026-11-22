import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { AvatarDefinition, ExpressionMode } from '@omnitar/react';
import {
  AvatarInScene,
  Dot,
  HL_COLORS,
  HL_STROKE,
  Solid,
  circ,
  poly,
  ringAt,
  roundedBox,
  seg,
  type SolidPaths,
  type Vec3,
} from '../../hairline';
import { setAttr, setStyle } from '../../hairline/dom';
import { AV, BLOCK_B, BLOCK_R, D, SC, Z_MAT } from './layout';
import { LOOP_S, blockAt, highlightAt, type Pose } from './timeline';

const flat = (x0: number, y0: number, x1: number, y1: number) => seg(SC.P(x0, y0, 0), SC.P(x1, y1, 0));

/**
 * Each tile's content, drawn flat on its top face around the local origin and
 * kept within 14 units so it fits the slimmest tile: A a doc (three text
 * lines), B a pie (a ring), C a bar chart on a baseline, D a board (a dot cluster).
 */
const MARKS: string[] = [
  flat(-7, 4, 7, 4) + flat(-7, 0, 7, 0) + flat(-7, -4, 2, -4),
  poly(ringAt(SC.P, circ(5, 20), 0)),
  flat(-7, -6.5, 7, -6.5) + flat(-4.5, -6.5, -4.5, -1.5) + flat(0, -6.5, 0, 2.5) + flat(4.5, -6.5, 4.5, 6.5),
  '',
];
const BOARD_DOTS: Vec3[] = [[3, 3, 0], [3, -3, 0], [-3, 3, 0], [-3, -3, 0]];

/** Paths for a tile of size w × d × h centred on the origin; rebuilt only when the size changes. */
function shapeCache() {
  let key = '';
  let last: SolidPaths = { sil: '', crease: '' };
  return (w: number, d: number, h: number): SolidPaths => {
    const k = `${w.toFixed(2)} ${d.toFixed(2)} ${h.toFixed(2)}`;
    if (k !== key) {
      key = k;
      last = roundedBox(SC, { x0: -w / 2, x1: w / 2, y0: -d / 2, y1: d / 2, z0: 0, z1: h }, { r: BLOCK_R, b: BLOCK_B });
    }
    return last;
  };
}

/**
 * One tile, driven by the scene clock: reshaped when it squashes or stretches,
 * moved as a group otherwise. Its content mark rides on the top face inside
 * the tile's own paint slot, so a tile hopping over it hides it.
 */
export function Block({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const shape = useMemo(shapeCache, []);
  const state = useTransform(progress, (p) => blockAt(i, p * LOOP_S));
  const paths = useTransform(state, (s) => shape(s.x1 - s.x0, s.y1 - s.y0, s.h));
  const sil = useTransform(paths, (p) => p.sil);
  const crease = useTransform(paths, (p) => p.crease);
  const offset = useTransform(state, (s) => SC.offset((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, Z_MAT + s.z));
  const x = useTransform(offset, (o) => o[0]);
  const y = useTransform(offset, (o) => o[1]);
  const top = useTransform(state, (s) => SC.offset(0, 0, s.h)[1]);
  const markY = useTransform(() => y.get() + top.get());
  const highlight = useTransform(progress, (p) => highlightAt(i, p * LOOP_S));
  return (
    <g>
      <Solid paths={{ sil, crease }} x={x} y={y} highlight={highlight} />
      <motion.g style={{ x, y: markY }}>
        {MARKS[i] !== '' && <path d={MARKS[i]} fill="none" stroke={HL_COLORS.mid} strokeWidth={HL_STROKE} />}
        {i === D && BOARD_DOTS.map((at) => <Dot key={`${at[0]} ${at[1]}`} at={at} r={1.2} tone="mid" />)}
      </motion.g>
    </g>
  );
}

const f3 = (n: number) => Math.round(n * 1000) / 1000;
const [OX, OY] = SC.P(0, 0, 0);

function frame(q: Pose) {
  const [fx, fy] = SC.P(q.feet[0], q.feet[1], q.feet[2]);
  return {
    transform: `translate(${f3(fx)} ${f3(fy)}) rotate(${f3(q.lean)}) scale(${f3(1 / Math.sqrt(q.sy))} ${f3(q.sy)}) translate(${f3(-OX)} ${f3(-OY)})`,
    shadow: String(f3(q.shadow)),
  };
}

export interface AgentProps {
  progress: MotionValue<number>;
  avatar: AvatarDefinition;
  pose: (t: number) => Pose;
  face: (t: number) => ExpressionMode;
}

/**
 * An avatar whose feet, lean and squash follow `pose`, with its expression
 * keyed off the clock. Lean and squash pivot on the feet, so the transform is
 * an SVG attribute rather than a CSS transform.
 */
export function Agent({ progress, avatar, pose, face }: AgentProps) {
  const ref = useRef<SVGGElement>(null);
  const [expression, setExpression] = useState(() => face(progress.get() * LOOP_S));
  const shown = useRef(expression);

  useMotionValueEvent(progress, 'change', (p) => {
    const t = p * LOOP_S;
    const g = ref.current;
    if (g) {
      const f = frame(pose(t));
      setAttr(g, 'transform', f.transform);
      setStyle(g, '--ground-shadow-opacity', f.shadow);
    }
    const next = face(t);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  const initial = frame(pose(progress.get() * LOOP_S));
  return (
    <g ref={ref} transform={initial.transform} style={{ '--ground-shadow-opacity': initial.shadow } as CSSProperties}>
      <AvatarInScene avatar={avatar} at={[0, 0, 0]} size={AV} expression={expression} />
    </g>
  );
}
