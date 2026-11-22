import { memo, useMemo } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import {
  cylinder,
  frustum,
  groundEllipse,
  path3,
  plate,
  roundedBox,
  taperedBox,
  type Bounds,
  type Rect,
  type RigidTransform,
  type Scene,
  type SolidPaths,
  type Vec3,
} from './geometry';
import { HL_COLORS, HL_STROKE, type Tone } from './palette';
import { useScene, type NumberValue } from './SceneContext';

export type PathValue = string | MotionValue<string>;

/** Silhouette + crease, static strings or MotionValues (from `useAnimatedSolid`). */
export interface SolidPathValues {
  sil: PathValue;
  crease: PathValue;
}

export interface SolidStyleProps {
  /** 0–1: crossfades a bright stroke over the silhouette. Drive it from `useWindow`. */
  highlight?: MotionValue<number>;
  /** Static highlight: the silhouette itself is drawn bright. */
  hi?: boolean;
  /** Screen translate in viewBox units (use `useScreenOffset` to convert a world offset). */
  x?: NumberValue;
  y?: NumberValue;
  opacity?: NumberValue;
  className?: string;
  fill?: string;
  silStroke?: string;
  creaseStroke?: string;
  hiStroke?: string;
  strokeWidth?: number;
  /** Overrides the SceneFrame's scene. */
  scene?: Scene;
}

type SolidProps = Omit<SolidStyleProps, 'scene'> & { paths: SolidPathValues };

/** Props equal key by key, with `paths` compared by its two strings or MotionValues, so inline `{ sil, crease }` objects still match. */
const sameSolidProps = (a: SolidProps, b: SolidProps): boolean => {
  const keys = Object.keys(a) as (keyof SolidProps)[];
  if (keys.length !== Object.keys(b).length) return false;
  for (const k of keys) if (k !== 'paths' && a[k] !== b[k]) return false;
  return a.paths.sil === b.paths.sil && a.paths.crease === b.paths.crease;
};

/**
 * Any solid: one ground-filled silhouette, one dim crease, optional bright
 * overlay. It and the solids below are memoised: animated ones update through
 * their MotionValues, so a scene re-render (a paint-order or face change)
 * skips every solid whose props are unchanged.
 */
export const Solid = memo(function Solid({
  paths,
  highlight,
  hi = false,
  x,
  y,
  opacity,
  className,
  fill = HL_COLORS.plate,
  silStroke = HL_COLORS.edge,
  creaseStroke = HL_COLORS.lo,
  hiStroke = HL_COLORS.hi,
  strokeWidth = HL_STROKE,
}: SolidProps) {
  const style = useMemo(() => ({ x, y, opacity }), [x, y, opacity]);
  return (
    <motion.g className={className} style={style}>
      <motion.path
        d={paths.sil}
        fill={fill}
        stroke={hi ? hiStroke : silStroke}
        strokeWidth={strokeWidth}
        vectorEffect="non-scaling-stroke"
      />
      {paths.crease !== '' && (
        <motion.path d={paths.crease} fill="none" stroke={creaseStroke} strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      )}
      {highlight && (
        <motion.path
          d={paths.sil}
          fill="none"
          stroke={hiStroke}
          strokeWidth={strokeWidth}
          vectorEffect="non-scaling-stroke"
          style={{ opacity: highlight }}
        />
      )}
    </motion.g>
  );
}, sameSolidProps);

/**
 * Paths that follow MotionValues. `compute` reads MotionValues with `.get()`
 * and returns fresh paths; it re-runs only when one of them changes. Read
 * every MotionValue unconditionally (dependencies are collected on render).
 *
 *   const lid = useAnimatedSolid(() =>
 *     roundedBox(scene, LID, { r: 4, transform: rotation('y', -angle.get(), HINGE) }));
 *   <Solid paths={lid} highlight={hi} />
 */
export function useAnimatedSolid(compute: () => SolidPaths): { sil: MotionValue<string>; crease: MotionValue<string> } {
  const paths = useTransform(compute);
  const sil = useTransform(paths, (p) => p.sil);
  const crease = useTransform(paths, (p) => p.crease);
  return useMemo(() => ({ sil, crease }), [sil, crease]);
}

export interface RoundedBoxProps extends Bounds, SolidStyleProps {
  /** Corner radius; large radii give smooth rounds. Default 4. */
  r?: number;
  /** Crease inset. Default 1.2. */
  b?: number;
  steps?: number;
  /** Static tilt; for animated tilts use `useAnimatedSolid` + `<Solid>`. */
  transform?: RigidTransform;
}

/** A rounded box standing from z0 to z1 over the rect x0..x1, y0..y1. */
export const RoundedBox = memo(function RoundedBox({ x0, y0, x1, y1, z0, z1, r = 4, b = 1.2, steps, transform, scene, ...style }: RoundedBoxProps) {
  const sc = useScene(scene);
  const paths = useMemo(
    () => roundedBox(sc, { x0, y0, x1, y1, z0, z1 }, { r, b, steps, transform }),
    [sc, x0, y0, x1, y1, z0, z1, r, b, steps, transform],
  );
  return <Solid paths={paths} {...style} />;
});

export interface PlateProps extends Bounds, SolidStyleProps {
  /** Corner radius. Default 6. */
  r?: number;
  steps?: number;
}

/** A thin plate (base, tray floor, belt): silhouette + one thickness line. */
export const Plate = memo(function Plate({ x0, y0, x1, y1, z0, z1, r = 6, steps, scene, ...style }: PlateProps) {
  const sc = useScene(scene);
  const paths = useMemo(() => plate(sc, { x0, y0, x1, y1, z0, z1 }, { r, steps }), [sc, x0, y0, x1, y1, z0, z1, r, steps]);
  return <Solid paths={paths} {...style} />;
});

export interface CylinderProps extends SolidStyleProps {
  cx: number;
  cy: number;
  R: number;
  z0: number;
  z1: number;
  /** Crease inset. Default 15% of R. */
  b?: number;
  /** Samples round (min 20). Default 32. */
  steps?: number;
  transform?: RigidTransform;
}

/** A cylinder standing on (cx, cy) from z0 to z1. */
export const Cylinder = memo(function Cylinder({ cx, cy, R, z0, z1, b, steps, transform, scene, ...style }: CylinderProps) {
  const sc = useScene(scene);
  const paths = useMemo(
    () => cylinder(sc, { cx, cy, R, z0, z1 }, { b, steps, transform }),
    [sc, cx, cy, R, z0, z1, b, steps, transform],
  );
  return <Solid paths={paths} {...style} />;
});

export interface TaperedBoxProps extends SolidStyleProps {
  foot: Rect;
  top: Rect;
  z0: number;
  z1: number;
  r?: number;
  rTop?: number;
  b?: number;
  steps?: number;
}

/** A solid whose top is smaller than its foot (cabin, roof, tower). Pass memoised rects. */
export const TaperedBox = memo(function TaperedBox({ foot, top, z0, z1, r = 4, rTop, b = 1.2, steps, scene, ...style }: TaperedBoxProps) {
  const sc = useScene(scene);
  const paths = useMemo(
    () => taperedBox(sc, foot, top, z0, z1, { r, rTop, b, steps }),
    [sc, foot, top, z0, z1, r, rTop, b, steps],
  );
  return <Solid paths={paths} {...style} />;
});

export interface FrustumProps extends SolidStyleProps {
  cx: number;
  cy: number;
  R0: number;
  R1: number;
  z0: number;
  z1: number;
  b?: number;
  steps?: number;
}

/** A round tapered solid (cup, lampshade, cone stump). */
export const Frustum = memo(function Frustum({ cx, cy, R0, R1, z0, z1, b, steps, scene, ...style }: FrustumProps) {
  const sc = useScene(scene);
  const paths = useMemo(
    () => frustum(sc, { cx, cy, R0, R1, z0, z1 }, { b, steps }),
    [sc, cx, cy, R0, R1, z0, z1, b, steps],
  );
  return <Solid paths={paths} {...style} />;
});

export interface DotProps {
  /** World position. */
  at: Vec3;
  /** World radius. Default 0.8. */
  r?: number;
  /** `hi` bright, `edge` medium, `lo` off. Default `edge`. */
  tone?: Tone;
  /** Lie flat on its plane (an ellipse) instead of facing the viewer. Default true. */
  flat?: boolean;
  opacity?: NumberValue;
  scene?: Scene;
}

/** A filled dot: Hairline's way to number or mark things without text. */
export const Dot = memo(function Dot({ at, r = 0.8, tone = 'edge', flat = true, opacity, scene }: DotProps) {
  const sc = useScene(scene);
  const [cx, cy] = sc.P(at[0], at[1], at[2]);
  const { rx, ry } = groundEllipse(sc.C, r);
  return <motion.ellipse cx={cx} cy={cy} rx={rx} ry={flat ? ry : rx} fill={HL_COLORS[tone]} stroke="none" style={{ opacity }} />;
});

export interface WorldLineProps {
  points: Vec3[];
  close?: boolean;
  /** Default `lo`. */
  tone?: Tone;
  /** Hairline's dashed guide (1 3). Paint guides before the plate they belong to. */
  dashed?: boolean;
  highlight?: MotionValue<number>;
  opacity?: NumberValue;
  strokeWidth?: number;
  scene?: Scene;
}

/** A polyline through world points: rods, rails, guides. Pass memoised points. */
export const WorldLine = memo(function WorldLine({ points, close = false, tone = 'lo', dashed = false, highlight, opacity, strokeWidth = HL_STROKE, scene }: WorldLineProps) {
  const sc = useScene(scene);
  const d = useMemo(() => path3(sc.P, points, close), [sc, points, close]);
  const dash = dashed ? '1 3' : undefined;
  return (
    <motion.g style={{ opacity }}>
      <path d={d} fill="none" stroke={HL_COLORS[tone]} strokeWidth={strokeWidth} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />
      {highlight && (
        <motion.path
          d={d}
          fill="none"
          stroke={HL_COLORS.hi}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          vectorEffect="non-scaling-stroke"
          style={{ opacity: highlight }}
        />
      )}
    </motion.g>
  );
});
