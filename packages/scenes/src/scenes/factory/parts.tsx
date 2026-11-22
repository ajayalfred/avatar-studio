import { useId, useMemo } from 'react';
import { motion, motionValue, useMotionValueEvent, useTransform, type MotionValue } from 'framer-motion';
import {
  Cylinder,
  Frustum,
  HL_COLORS,
  HL_STROKE,
  RoundedBox,
  Solid,
  cylinder,
  r2,
  seg,
  useAnimatedSolid,
  type PathValue,
  type Tone,
  type Vec2,
} from '../../hairline';
import {
  BEACON,
  BELT_INNER,
  CAP_H,
  CAP_Z,
  DOT_X,
  DOT_Z,
  FLYWHEEL,
  GAUGE,
  PISTON_X,
  PISTON_Y,
  ROOF_Z,
  S,
  SC,
  SLEEVE_Z,
  STATUS,
} from './layout';
import { FRONT, OPENING, PATHS, wallPt } from './shapes';
import {
  BLOB_GENERATIONS,
  SINK_D,
  T,
  blobAt,
  blobDistance,
  blobScale,
  dotTone,
  flywheelAngle,
  needleAngle,
  pistonLift,
  puffState,
  PUFFS,
  statusOn,
} from './timeline';

type MV = MotionValue<number>;
const FILL_EASE = { transition: 'fill 260ms cubic-bezier(0.5, 0, 0.1, 1)' };
const BLOB_R = 6.8;
const TAU = Math.PI * 2;

/** A unique, url()-safe id for a clipPath. */
export function useClipId(): string {
  return 'factory-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
}

/** A stroke-only line in one palette tone. */
export function Line({ d, tone = 'lo', dash, offset, opacity }: { d: PathValue; tone?: Tone; dash?: string; offset?: MV; opacity?: MV }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={HL_COLORS[tone]}
      strokeWidth={HL_STROKE}
      strokeDasharray={dash}
      style={{ opacity, strokeDashoffset: offset }}
    />
  );
}

/** Belt texture: Hairline's 1 3 dash, moving exactly with the belt surface (speeds are snapped to whole dashes per loop). */
export function BeltDashes({ d, screenPerWorld, travel }: { d: string; screenPerWorld: number; travel: MV }) {
  const offset = useTransform(travel, (t) => -t * screenPerWorld);
  return <Line d={d} tone="mid" dash="1 3" offset={offset} />;
}

interface PuffMotion {
  x: MV;
  y: MV;
  scale: MV;
}

function placePuffs(layers: PuffMotion[], p: number) {
  PUFFS.forEach((puff, i) => {
    const s = puffState(puff, p), [ox, oy] = PATHS.mouths[puff.stack], [dx, dy] = SC.offset(s.dx, 0, s.dz), m = layers[i];
    m.x.set(ox + dx);
    m.y.set(oy + dy);
    m.scale.set(s.scale);
  });
}

/**
 * Smoke, in two passes: every outline first, then every ground-colour plate,
 * so where puffs overlap only the cluster's outer silhouette shows. The
 * outline is drawn 2px under its own plate, which leaves the usual 1px. Puffs
 * swell from the mouth and dissipate by shrinking; nothing fades.
 */
export function Puffs({ progress }: { progress: MV }) {
  const layers = useMemo(() => {
    const ls = PUFFS.map(() => ({ x: motionValue(0), y: motionValue(0), scale: motionValue(0) }));
    placePuffs(ls, progress.get());
    return ls;
  }, [progress]);
  useMotionValueEvent(progress, 'change', (p) => placePuffs(layers, p));
  const style = ({ x, y, scale }: PuffMotion) => ({ x, y, scale, originX: 0.5, originY: 0.5 });
  return (
    <>
      {layers.map((m, i) => (
        <motion.g key={`line-${i}`} style={style(m)}>
          <path d={PATHS.cloud} fill="none" stroke={HL_COLORS.edge} strokeWidth={2 * HL_STROKE} />
        </motion.g>
      ))}
      {layers.map((m, i) => (
        <motion.g key={`plate-${i}`} style={style(m)}>
          <path d={PATHS.cloud} fill={HL_COLORS.plate} stroke="none" />
        </motion.g>
      ))}
    </>
  );
}

/** Sleeve, rod and cap. The rod is the only part that reshapes; the cap just moves. */
function Piston({ i, progress }: { i: number; progress: MV }) {
  const cx = PISTON_X[i], cy = PISTON_Y;
  const lift = useTransform(progress, (p) => pistonLift(i, p));
  const rod = useAnimatedSolid(() => cylinder(SC, { cx, cy, R: 1.8, z0: SLEEVE_Z, z1: CAP_Z + 0.4 + lift.get() }, { steps: 24 }));
  const capY = useTransform(lift, (l) => SC.offset(0, 0, l)[1]);
  return (
    <>
      <Cylinder cx={cx} cy={cy} R={4.2} z0={ROOF_Z} z1={SLEEVE_Z} b={0.7} />
      <Solid paths={rod} />
      <Cylinder cx={cx} cy={cy} R={3.8} z0={CAP_Z} z1={CAP_Z + CAP_H} b={0.6} y={capY} />
    </>
  );
}

export function Pistons({ progress }: { progress: MV }) {
  return (
    <>
      {PISTON_X.map((_, i) => (
        <Piston key={i} i={i} progress={progress} />
      ))}
    </>
  );
}

/** Five spokes on the flywheel's face, `angle` degrees clockwise on screen. */
function spokes(angle: number): string {
  let d = '';
  for (let k = 0; k < 5; k++) {
    const a = ((angle + k * 72) * Math.PI) / 180, su = -Math.sin(a), cv = Math.cos(a);
    const at = (r: number) => wallPt(FRONT, FLYWHEEL.cx + r * su, FLYWHEEL.cz + r * cv, 4.05);
    d += seg(at(2.4), at(FLYWHEEL.R - 1.8));
  }
  return d;
}

export function Flywheel({ progress, highlight }: { progress: MV; highlight: MV }) {
  const d = useTransform(progress, (p) => spokes(flywheelAngle(p)));
  return (
    <>
      <Solid paths={PATHS.flywheel} highlight={highlight} />
      <Line d={PATHS.flywheelRim} />
      <Line d={d} tone="edge" />
      <Line d={d} tone="hi" opacity={highlight} />
      <Solid paths={PATHS.flywheelHub} highlight={highlight} />
    </>
  );
}

export function Gauge({ progress }: { progress: MV }) {
  const needle = useTransform(progress, (p) => {
    const a = (needleAngle(p) * Math.PI) / 180, su = -Math.sin(a), cv = Math.cos(a);
    const at = (r: number) => wallPt(FRONT, GAUGE.cx + r * su, GAUGE.cz + r * cv, 4.7);
    return seg(at(-1.1), at(4.3));
  });
  const [px, py] = PATHS.gaugePin;
  return (
    <>
      <Solid paths={PATHS.gauge} />
      <Line d={PATHS.gaugeArc} />
      <Line d={needle} tone="edge" />
      <circle cx={px} cy={py} r={1.3} fill={HL_COLORS.edge} stroke="none" />
    </>
  );
}

function PanelDot({ k, progress }: { k: number; progress: MV }) {
  const fill = useTransform(progress, (p) => HL_COLORS[dotTone(k, p)]);
  const [cx, cy] = wallPt(FRONT, DOT_X[k], DOT_Z, 1.45);
  return <motion.circle cx={cx} cy={cy} r={2.2} fill={fill} stroke="none" style={FILL_EASE} />;
}

/** Electronics panel: a steady chaser across the dots and one status blink per blob (medium, never the highlight). */
export function ControlPanel({ progress }: { progress: MV }) {
  const status = useTransform(progress, (p) => (statusOn(p) ? HL_COLORS.edge : HL_COLORS.lo));
  const [sx, sy] = wallPt(FRONT, STATUS.x, STATUS.z, 1.45);
  return (
    <>
      <Solid paths={PATHS.panel} />
      {DOT_X.map((_, k) => (
        <PanelDot key={k} k={k} progress={progress} />
      ))}
      <motion.circle cx={sx} cy={sy} r={2.5} fill={status} stroke="none" style={FILL_EASE} />
    </>
  );
}

/** The hopper's flap, propped open on a hinge barrel along the back rim; the barrel is painted over the lid's root. */
export function HopperLid({ highlight }: { highlight: MV }) {
  return (
    <>
      <Solid paths={PATHS.lid} highlight={highlight} />
      <Solid paths={PATHS.hinge} highlight={highlight} />
    </>
  );
}

/**
 * A soft closed curve through 8 gently wobbling samples (whole cycles per
 * loop), standing on its path point. `sinking` picks which half of the path
 * this copy draws: above the rim (never clipped) or below it (behind the lip).
 */
function blobPath(k: number, g: number, p: number, sinking: boolean): string {
  const dist = blobDistance(k, g, p);
  if (dist === null || dist >= SINK_D !== sinking) return '';
  const [x, z] = blobAt(dist);
  const [gx, gy] = SC.P(x, 0, z);
  const R = BLOB_R * S * blobScale(dist), n = 8, w = TAU * (p / T);
  if (R < 0.05) return '';
  const q: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU - Math.PI / 2;
    const s = 1 + 0.05 * Math.sin(w + i * 1.9 + k * 1.3) + 0.02 * Math.sin(1.5 * w + i * 3.3);
    q.push([gx + Math.cos(a) * R * s, gy - R + Math.sin(a) * R * s]);
  }
  let d = `M${r2(q[0][0])} ${r2(q[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = q[(i + n - 1) % n], p1 = q[i], p2 = q[(i + 1) % n], p3 = q[(i + 2) % n];
    d += `C${r2(p1[0] + (p2[0] - p0[0]) / 6)} ${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)} ${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d + 'Z';
}

function StreamBlob({ k, g, color, progress, sinking, material }: { k: number; g: number; color: string; progress: MV; sinking: boolean; material: string }) {
  const d = useTransform(progress, (p) => blobPath(k, g, p, sinking));
  const clip = useClipId();
  return (
    <g data-factory-blob="">
      <clipPath id={clip}><motion.path d={d} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <motion.path d={d} fill={color} stroke="none" />
        <motion.path d={d} fill={`url(#${material}-satin)`} stroke="none" />
        <motion.path d={d} fill="none" stroke={`url(#${material}-rim)`} strokeWidth={BLOB_R * S * 0.12} filter={`url(#${material}-soft)`} />
      </g>
    </g>
  );
}

/**
 * The input stream: every colour's blobs, each generation one loop behind the
 * last, painted after the chute they ride on. They swell in at the slot and
 * stay whole and unclipped up the incline and over the roller; only once a
 * blob's base is below the rim does the funnel's front lip hide it.
 */
export function BlobStream({ progress, colors }: { progress: MV; colors: string[] }) {
  const lip = useClipId();
  const material = useClipId();
  const blobs = (sinking: boolean) =>
    colors.flatMap((color, k) =>
      Array.from({ length: BLOB_GENERATIONS }, (_, g) => (
        <StreamBlob key={`${k}-${g}`} k={k} g={g} color={color} progress={progress} sinking={sinking} material={material} />
      )),
    );
  return (
    <>
      <defs>
        <radialGradient id={`${material}-satin`} cx="27%" cy="16%" r="105%">
          <stop stopColor="#fff" stopOpacity={0.42} />
          <stop offset=".48" stopColor="#fff" stopOpacity={0.07} />
          <stop offset="1" stopColor="#1c1530" stopOpacity={0.24} />
        </radialGradient>
        <linearGradient id={`${material}-rim`} x1="0" y1="0" x2=".75" y2="1">
          <stop stopColor="#fff" stopOpacity={0.45} />
          <stop offset=".5" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#24152d" stopOpacity={0.26} />
        </linearGradient>
        <filter id={`${material}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={0.18} />
        </filter>
      </defs>
      {blobs(false)}
      <clipPath id={lip}>
        <path d={PATHS.blobClip} />
      </clipPath>
      <g clipPath={`url(#${lip})`}>{blobs(true)}</g>
    </>
  );
}

/**
 * Through the opening only: the left jamb's receding edge and the belt
 * running back into the building.
 */
export function OutputDoor({ travel, screenPerWorld }: { travel: MV; screenPerWorld: number }) {
  const id = useClipId();
  return (
    <>
      <clipPath id={id}>
        <path d={OPENING} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <Line d={PATHS.jambReturn} />
        <RoundedBox {...BELT_INNER} r={3} b={1} />
        <BeltDashes d={PATHS.beltInnerDash} screenPerWorld={screenPerWorld} travel={travel} />
      </g>
    </>
  );
}

/** The frame is painted before the avatars; their depth-aware clips preserve its foreground edges. */
export function OutputDoorFrame({ highlight }: { highlight: MV }) {
  return (
    <>
      <Line d={PATHS.jambs} />
      <Solid paths={PATHS.doorStrip} highlight={highlight} />
      <Solid paths={PATHS.housing} highlight={highlight} />
    </>
  );
}

/** Roof beacon on the last ridge. */
export function Beacon({ highlight }: { highlight: MV }) {
  const { cx, cy, z0 } = BEACON;
  return (
    <>
      <Cylinder cx={cx} cy={cy} R={2.5} z0={z0} z1={z0 + 1.6} b={0.5} highlight={highlight} />
      <Frustum cx={cx} cy={cy} R0={3.3} R1={2} z0={z0 + 1.6} z1={z0 + 9.5} b={0.5} highlight={highlight} />
    </>
  );
}
