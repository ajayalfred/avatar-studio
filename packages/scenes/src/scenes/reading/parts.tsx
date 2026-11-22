import { useId } from 'react';
import { motion, useTransform, type MotionStyle, type MotionValue } from 'framer-motion';
import { Omnitar } from '@omnitar/react';
import { dewey as deweyAvatar } from '@omnitar/react/avatars/dewey';
import '@omnitar/react/styles.css';
import { HL_COLORS, HL_STROKE, Solid, useAvatarScale, useQuietOmnitar } from '../../hairline';
import { useScenePlayback } from '../../hairline/playback';
import {
  CART,
  CART_BOOKS,
  CART_STATION,
  DEWEY_SIZE,
  LANE_Y,
  NO_CLIP,
  SC,
  UPPER,
  bookPaths,
  portionAbove,
  shelvedTransform,
  type ShelvedBook,
} from './model';
import { ROW, cartBook, cartLift, lean, shelvedSink, type DeweyPose } from './timeline';

/** A plain hairline path in one of the palette's tones. */
export function Line({ d, tone = 'edge', fill, rule }: { d: string; tone?: 'edge' | 'mid' | 'lo' | 'none'; fill?: boolean; rule?: 'evenodd' }) {
  return (
    <path
      d={d}
      fill={fill ? HL_COLORS.plate : 'none'}
      fillRule={rule}
      stroke={tone === 'none' ? 'none' : HL_COLORS[tone]}
      strokeWidth={HL_STROKE}
      vectorEffect="non-scaling-stroke"
    />
  );
}

const useClipId = () => `reading-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

/**
 * A standing book that can sink through its floor: drawn whole at rest, and
 * clipped to the part still above the floor while it is sunk. `lift` raises
 * the book and its floor together (the cart's jolt).
 */
function SinkingBook({ b, floor, lift, angle, sink, highlight }: {
  b: ShelvedBook;
  floor: number;
  lift?: MotionValue<number>;
  angle: MotionValue<number>;
  sink: MotionValue<number>;
  highlight?: MotionValue<number>;
}) {
  const id = useClipId();
  const pose = useTransform(() => shelvedTransform({ ...b, z0: b.z0 + (lift?.get() ?? 0) - sink.get() }, angle.get()));
  const paths = useTransform(pose, (T) => bookPaths(SC, b, T));
  const sil = useTransform(paths, (p) => p.sil), crease = useTransform(paths, (p) => p.crease);
  const clip = useTransform(() => {
    const down = sink.get(), T = pose.get(), up = lift?.get() ?? 0;
    return down > 0 ? portionAbove(SC, b, T, floor + up) : NO_CLIP;
  });
  return (
    <g clipPath={`url(#${id})`}>
      <clipPath id={id}>
        <motion.path d={clip} />
      </clipPath>
      <Solid paths={{ sil, crease }} highlight={highlight} />
    </g>
  );
}

/** Upper-row book i: leans on the clock; a shelved slot book also sinks down the chute and takes the highlight. */
export function RowBook({ i, t, highlights }: { i: number; t: MotionValue<number>; highlights: MotionValue<number>[] }) {
  const slot = ROW.slots.findIndex((s) => s.book === i);
  const angle = useTransform(t, (s) => lean(i, s));
  const sink = useTransform(t, (s) => (slot < 0 ? 0 : shelvedSink(slot, s)));
  return <SinkingBook b={ROW.books[i]} floor={UPPER.z0} angle={angle} sink={sink} highlight={slot < 0 ? undefined : highlights[slot]} />;
}

/** Cart book k: jolts with the cart and rattles, leaves on its pop, and rises back through the tray floor at the reset. */
export function CartBook({ k, t, highlight }: { k: number; t: MotionValue<number>; highlight: MotionValue<number> }) {
  const lift = useTransform(t, cartLift);
  const angle = useTransform(t, (s) => cartBook(k, s).lean);
  const sink = useTransform(t, (s) => cartBook(k, s).sink);
  return <SinkingBook b={CART_BOOKS[k]} floor={CART.zb + 1} lift={lift} angle={angle} sink={sink} highlight={highlight} />;
}

/** Screen offset of the cart's jolt, for the cart's own plates. */
export function useCartLift(t: MotionValue<number>) {
  const xy = useTransform(t, (s) => SC.offset(0, 0, cartLift(s)));
  return { x: useTransform(xy, (v) => v[0]), y: useTransform(xy, (v) => v[1]) };
}

const [GX, GY] = SC.P(CART_STATION, LANE_Y, 0);
// Omnitar draws its own soft ground shadow inside its canvas. Keep Dewey's on the floor while he hops.
const SHADOW_RULE =
  '[data-reading-dewey] .ground-shadow{transform:translateY(var(--reading-hop,0px)) scale(var(--reading-hop-scale,1));transform-origin:200px 360px}';

/**
 * Dewey on the lane. Like AvatarInScene (feet on the ground point, foreignObject
 * at −size/2, −0.86·size), with a squash and stretch on the avatar's own box
 * pivoting on its feet, and his face keyed to the clock.
 */
export function Walker({ pose, face }: { pose: MotionValue<DeweyPose>; face: 'happy' | 'auto' }) {
  const at = useTransform(pose, (p) => SC.offset(p.x - CART_STATION, 0, p.z));
  const x = useTransform(at, (v) => v[0]), y = useTransform(at, (v) => v[1]);
  const scaleX = useTransform(pose, (p) => p.sx), scaleY = useTransform(pose, (p) => p.sy);
  const s = DEWEY_SIZE * useAvatarScale();
  /** Omnitar canvas units (its viewBox is 400) per scene unit at Dewey's drawn size. */
  const canvas = 400 / s;
  const shadow = {
    '--reading-hop': useTransform(pose, (p) => `${((-SC.offset(0, 0, p.z)[1] / p.sy) * canvas).toFixed(2)}px`),
    '--reading-hop-scale': useTransform(pose, (p) => 1 / (1 + p.z / 16)),
    '--ground-shadow-opacity': useTransform(pose, (p) => 0.25 / (1 + p.z / 10)),
  } as unknown as MotionStyle;
  const box = useQuietOmnitar<SVGForeignObjectElement>();
  const playing = useScenePlayback();
  return (
    <g transform={`translate(${GX} ${GY})`}>
      <style>{SHADOW_RULE}</style>
      <motion.g style={{ x, y }}>
        <foreignObject ref={box} x={-s / 2} y={-0.86 * s} width={s} height={s} overflow="visible" style={{ overflow: 'visible' }}>
          <motion.div
            data-reading-dewey=""
            style={{ width: s, height: s, scaleX, scaleY, transformOrigin: '50% 86%', ...shadow }}
          >
            <Omnitar avatar={deweyAvatar} size={s} theme="light" material="satin" expression={face} active={playing} decorative />
          </motion.div>
        </foreignObject>
      </motion.g>
    </g>
  );
}
