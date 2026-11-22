import { useId, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import type { AvatarDefinition } from '@omnitar/react';
import { AvatarInScene, HL_COLORS, HL_STROKE, Solid, clamp, lerp, r2, windowAt, type Vec3 } from '../../hairline';
import { setAttr, setStyle } from '../../hairline/dom';
import { AVATAR, SC } from './layout';
import { BOARD_PATHS, frameWipe, tilePaths } from './shapes';
import { FRAME_LIT, LOOP_MS, TILE_HI, avatarPose, faceAt, paintOrder, tilePose, wipeAt, type Who } from './timeline';

const W = HL_STROKE;
const HI_FADE = 0.015;
const SHADOW = 0.25;

/** Tile indices in paint order; re-renders only when a tile moves between the board and the stack/air. */
export function usePaintOrder(t: MotionValue<number>): number[] {
  const [order, setOrder] = useState(() => paintOrder(t.get()));
  const shown = useRef(order.join());
  useMotionValueEvent(t, 'change', (ms) => {
    const next = paintOrder(ms);
    const key = next.join();
    if (key === shown.current) return;
    shown.current = key;
    setOrder(next);
  });
  return order;
}

/**
 * One tile. The group carries it through the world as a screen translate;
 * only its flip angle reshapes the paths. Silhouette and glyph brighten
 * together while it is the one acting.
 */
export function Tile({ index, t, progress }: { index: number; t: MotionValue<number>; progress: MotionValue<number> }) {
  const pose = useTransform(t, (ms) => tilePose(index, ms));
  const theta = useTransform(pose, (p) => p.theta);
  const at = useTransform(pose, (p) => SC.P(p.c[0], p.c[1], p.c[2]));
  const x = useTransform(at, (v) => v[0]);
  const y = useTransform(at, (v) => v[1]);

  const paths = useTransform(() => tilePaths(index, theta.get()));
  const sil = useTransform(paths, (p) => p.sil);
  const crease = useTransform(paths, (p) => p.crease);
  const glyph = useTransform(paths, (p) => p.glyph);

  const hi = useTransform(progress, (p) =>
    Math.max(...TILE_HI[index].map(([a, b]) => windowAt(p, a / LOOP_MS, b / LOOP_MS, HI_FADE))),
  );

  return (
    <motion.g style={{ x, y }}>
      <Solid paths={{ sil, crease }} highlight={hi} />
      <motion.path d={glyph} fill="none" stroke={HL_COLORS.mid} strokeWidth={W} />
      <motion.path d={glyph} fill="none" stroke={HL_COLORS.hi} strokeWidth={W} style={{ opacity: hi }} />
    </motion.g>
  );
}

/** When the fourth tile seats, the frame's outline lights left to right and stays lit while the board is full. */
export function BoardSweep({ t, progress }: { t: MotionValue<number>; progress: MotionValue<number> }) {
  const id = 'canvas-mural-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const band = useTransform(t, (ms) => frameWipe(wipeAt(ms)));
  const opacity = useTransform(progress, (p) => windowAt(p, FRAME_LIT[0] / LOOP_MS, FRAME_LIT[1] / LOOP_MS, HI_FADE));
  return (
    <>
      <clipPath id={id}>
        <motion.path d={band} />
      </clipPath>
      <motion.path
        d={BOARD_PATHS.sil}
        fill="none"
        stroke={HL_COLORS.hi}
        strokeWidth={W}
        clipPath={`url(#${id})`}
        style={{ opacity }}
      />
    </>
  );
}

/**
 * Ziggy or Bibi. Push, lift, lean and squash pivot on the feet, so the
 * transform is an SVG attribute in user space. The ground shadow fades while
 * airborne and dims while leaning, since it tilts with the body. The face
 * comes from the clock through the `expression` prop.
 */
export function Helper({ who, avatar, at, t }: { who: Who; avatar: AvatarDefinition; at: Vec3; t: MotionValue<number> }) {
  const ref = useRef<SVGGElement>(null);
  const [fx, fy] = SC.P(at[0], at[1], at[2]);

  const frame = (ms: number) => {
    const { lift, dx, sy, lean } = avatarPose(who, ms);
    const tilted = lerp(1, 0.6, clamp(Math.abs(lean) - 1.5, 0, 1));
    return {
      transform: `translate(${r2(fx + dx)} ${r2(fy - lift)}) rotate(${r2(lean)}) scale(${(1 / Math.sqrt(sy)).toFixed(4)} ${sy.toFixed(4)}) translate(${r2(-fx)} ${r2(-fy)})`,
      shadow: String(r2(SHADOW * tilted * (1 - Math.min(1, lift / 2)))),
    };
  };

  const [expression, setExpression] = useState(() => faceAt(who, t.get()));
  const shown = useRef(expression);

  useMotionValueEvent(t, 'change', (ms) => {
    const g = ref.current;
    if (g) {
      const f = frame(ms);
      setAttr(g, 'transform', f.transform);
      setStyle(g, '--ground-shadow-opacity', f.shadow);
    }
    const next = faceAt(who, ms);
    if (next !== shown.current) {
      shown.current = next;
      setExpression(next);
    }
  });

  const initial = frame(t.get());
  return (
    <g ref={ref} transform={initial.transform} style={{ '--ground-shadow-opacity': initial.shadow } as CSSProperties}>
      <AvatarInScene avatar={avatar} at={at} size={AVATAR} expression={expression} />
    </g>
  );
}
