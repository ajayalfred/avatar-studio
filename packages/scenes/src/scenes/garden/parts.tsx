import { useMemo } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { HL_COLORS, HL_STROKE, Solid, type Vec2 } from '../../hairline';
import {
  BED_XS,
  CAN,
  CAN_BOB_LAG,
  CAN_LAG,
  PATH_Y,
  SC,
  canLiftAt,
  canReachAt,
  canTiltAt,
  cloverBobAt,
  cloverXAt,
  streamAt,
} from './layout';
import { SPROUTS, bedPaths, canPaths, sproutPaths, streamPath, type SproutSpec } from './paths';

const { plate, edge, mid, lo, hi } = HL_COLORS;
const W = HL_STROKE;

function Sprout({ spec, t }: { spec: SproutSpec; t: MotionValue<number> }) {
  const grow = useTransform(t, spec.grow);
  const leaf = useTransform(t, spec.leaf);
  const paths = useTransform(() => sproutPaths(spec, grow.get(), leaf.get()));
  const stem = useTransform(paths, (p) => p.stem);
  const leaves = useTransform(paths, (p) => p.leaves);
  return (
    <>
      <motion.path d={stem} fill="none" stroke={edge} strokeWidth={W} />
      <motion.path d={leaves} fill={plate} stroke={edge} strokeWidth={W} />
    </>
  );
}

/**
 * One raised bed with its sprouts, painted like a tray: the body and the far
 * rim, the sprouts back to front, then the near walls as one opaque piece.
 * `highlight` brightens the rim (the inner opening edge) while it is watered.
 */
export function Bed({ index, t, highlight }: { index: number; t: MotionValue<number>; highlight: MotionValue<number> }) {
  const p = useMemo(() => bedPaths(BED_XS[index]), [index]);
  return (
    <g>
      <path d={p.body} fill={plate} stroke={edge} strokeWidth={W} />
      <path d={p.opening} fill={plate} stroke={mid} strokeWidth={W} />
      <path d={p.seam} fill="none" stroke={lo} strokeWidth={W} />
      <motion.path d={p.opening} fill="none" stroke={hi} strokeWidth={W} style={{ opacity: highlight }} />
      {SPROUTS[index].map((spec, k) => (
        <Sprout key={k} spec={spec} t={t} />
      ))}
      <path d={p.front} fill={plate} stroke="none" />
      <path d={p.crease} fill="none" stroke={lo} strokeWidth={W} />
      <path d={p.rimNear} fill="none" stroke={mid} strokeWidth={W} />
      <path d={p.side} fill="none" stroke={edge} strokeWidth={W} />
      <motion.path d={p.rimNear} fill="none" stroke={hi} strokeWidth={W} style={{ opacity: highlight }} />
    </g>
  );
}

/**
 * Clover's watering can and its water. The group trails Clover by a beat
 * (position and bob), lifts and reaches over the rim to pour, and tilts in its
 * own frame; only the tilt reshapes the paths. It fades with Clover, as one
 * group, from the scene.
 */
export function WateringCan({ t }: { t: MotionValue<number> }) {
  const tilt = useTransform(t, canTiltAt);
  const lift = useTransform(t, canLiftAt);
  const reach = useTransform(t, canReachAt);
  const at = useTransform((): Vec2 => {
    const ms = t.get();
    const [x, y] = SC.P(cloverXAt(ms - CAN_LAG) + CAN.dx, PATH_Y + reach.get(), lift.get());
    return [x, y + cloverBobAt(ms - CAN_BOB_LAG)];
  });
  const x = useTransform(at, (v) => v[0]);
  const y = useTransform(at, (v) => v[1]);

  const parts = useTransform(() => canPaths(tilt.get()));
  const spout = useTransform(parts, (p) => p.spout);
  const rose = useTransform(parts, (p) => p.rose);
  const body = { sil: useTransform(parts, (p) => p.body.sil), crease: useTransform(parts, (p) => p.body.crease) };
  const handle = useTransform(parts, (p) => p.handle);

  const flow = useTransform(t, streamAt);
  const stream = useTransform(() => {
    const [tail, head] = flow.get();
    return streamPath(tilt.get(), lift.get(), tail, head);
  });
  const dash = useTransform(t, (ms) => -((ms * 0.06) % 10));

  // Back to front in the can's frame: water, rose and spout (the bed side; the rose tips away as it pours), body, handle.
  return (
    <motion.g style={{ x, y }}>
      <motion.path d={stream} fill="none" stroke={edge} strokeWidth={W} strokeDasharray="2.5 2.5" style={{ strokeDashoffset: dash }} />
      <motion.path d={rose} fill={plate} stroke={edge} strokeWidth={W} />
      <motion.path d={spout} fill={plate} stroke={edge} strokeWidth={W} />
      <Solid paths={body} />
      <motion.path d={handle} fill={plate} stroke={edge} strokeWidth={W} />
    </motion.g>
  );
}
