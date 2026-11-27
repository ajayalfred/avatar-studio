import { useMemo } from 'react';
import { motion, motionValue, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import { Cylinder, HL_COLORS, HL_STROKE, Solid, cylinder, useAnimatedSolid } from '../../../../hairline';
import { PATHS } from '../../shapes';
import { CAP_H, CAP_Z, PISTON_X, PISTON_Y, ROOF_Z, SC, SLEEVE_Z } from './layout';
import { MOUTHS } from './shapes';
import { PUFF_SLOTS, pressLift, puffAt } from './timeline';

type MV = MotionValue<number>;

/** One press: a sleeve on the roof, a rod that reshapes, and a cap that rides the cam's stroke. */
function Press({ i, progress, highlight }: { i: number; progress: MV; highlight: MV }) {
  const cx = PISTON_X[i], cy = PISTON_Y;
  const lift = useTransform(progress, (p) => pressLift(p, i));
  const rod = useAnimatedSolid(() => cylinder(SC, { cx, cy, R: 1.8, z0: SLEEVE_Z, z1: CAP_Z + 0.4 + lift.get() }, { steps: 24 }));
  const capY = useTransform(lift, (l) => SC.offset(0, 0, l)[1]);
  return (
    <>
      <Cylinder cx={cx} cy={cy} R={4.2} z0={ROOF_Z} z1={SLEEVE_Z} b={0.7} highlight={highlight} />
      <Solid paths={rod} highlight={highlight} />
      <Cylinder cx={cx} cy={cy} R={3.8} z0={CAP_Z} z1={CAP_Z + CAP_H} b={0.6} y={capY} highlight={highlight} />
    </>
  );
}

/** The four presses in cam order along the belt, all lit together as one station. */
export function Presses({ progress, highlight }: { progress: MV; highlight: MV }) {
  return (
    <>
      {PISTON_X.map((_, i) => (
        <Press key={i} i={i} progress={progress} highlight={highlight} />
      ))}
    </>
  );
}

type Layer = { x: MV; y: MV; scale: MV };

/** Places every puff slot for progress p: at its stack's mouth, drifting and swelling; scale 0 when empty. */
function placePuffs(layers: Layer[], p: number) {
  PUFF_SLOTS.forEach((slot, i) => {
    const s = puffAt(p, slot.t0), m = layers[i], [ox, oy] = MOUTHS[slot.stack];
    const [dx, dy] = s ? SC.offset(s.dx, 0, s.dz) : [0, 0];
    m.x.set(ox + dx);
    m.y.set(oy + dy);
    m.scale.set(s ? s.scale : 0);
  });
}

const layerStyle = ({ x, y, scale }: Layer) => ({ x, y, scale, originX: 0.5, originY: 0.5 });

/**
 * Smoke answering the presses: each stack puffs 60ms after its nearest press makes contact. Outlines are
 * drawn first and every ground-colour plate after, so overlapping puffs show only the cluster's outline.
 */
export function Puffs({ progress }: { progress: MV }) {
  const layers = useMemo<Layer[]>(() => {
    const ls = PUFF_SLOTS.map(() => ({ x: motionValue(0), y: motionValue(0), scale: motionValue(0) }));
    placePuffs(ls, progress.get());
    return ls;
  }, [progress]);
  useMotionValueEvent(progress, 'change', (p) => placePuffs(layers, p));
  return (
    <>
      {layers.map((m, i) => (
        <motion.g key={`line-${i}`} style={layerStyle(m)}>
          <path d={PATHS.cloud} fill="none" stroke={HL_COLORS.edge} strokeWidth={2 * HL_STROKE} />
        </motion.g>
      ))}
      {layers.map((m, i) => (
        <motion.g key={`plate-${i}`} style={layerStyle(m)}>
          <path d={PATHS.cloud} fill={HL_COLORS.plate} stroke="none" />
        </motion.g>
      ))}
    </>
  );
}
