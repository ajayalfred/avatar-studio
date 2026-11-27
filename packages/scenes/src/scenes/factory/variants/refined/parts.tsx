import { motion, useTransform, type MotionValue } from 'framer-motion';
import { Cylinder, Frustum, HL_COLORS, Solid, seg } from '../../../../hairline';
import { Line } from '../../parts';
import { FRONT, wallPt } from '../../shapes';
import { BEACON, COLLAR, DOT_X, DOT_Z, GAUGE, LED, ROOF_Z, STACKS, STACK_R, WHEEL } from './layout';
import { DRIVE_D, FLY, GAUGE_PATHS, PANEL_PATHS } from './shapes';
import { beltOffset, ledOn, litDots, needleDeg, wheelDeg } from './timeline';

type MV = MotionValue<number>;

/** Five spokes on the wheel's face, `angle` degrees clockwise on screen. */
function spokes(angle: number): string {
  let d = '';
  for (let k = 0; k < 5; k++) {
    const a = ((angle + k * 72) * Math.PI) / 180, su = -Math.sin(a), cv = Math.cos(a);
    const at = (r: number) => wallPt(FRONT, WHEEL.cx + r * su, WHEEL.cz + r * cv, 4.05);
    d += seg(at(2.4), at(WHEEL.R - 1.8));
  }
  return d;
}

/** The crank pin, near the rim, at `angle` degrees clockwise from the top. */
function pinAt(angle: number): [number, number] {
  const a = (angle * Math.PI) / 180, r = WHEEL.R - 2.2;
  return wallPt(FRONT, WHEEL.cx - r * Math.sin(a), WHEEL.cz + r * Math.cos(a), 4.05);
}

/** The flywheel turns once per beat at constant speed; its spokes and crank pin show the turn. */
export function Flywheel({ progress }: { progress: MV }) {
  const spokesD = useTransform(progress, (p) => spokes(wheelDeg(p)));
  const pinX = useTransform(progress, (p) => pinAt(wheelDeg(p))[0]);
  const pinY = useTransform(progress, (p) => pinAt(wheelDeg(p))[1]);
  return (
    <>
      <Solid paths={FLY.disc} />
      <Line d={FLY.rim} />
      <Line d={spokesD} tone="edge" />
      <motion.circle cx={pinX} cy={pinY} r={1.5} fill={HL_COLORS.edge} stroke="none" />
      <Solid paths={FLY.hub} />
    </>
  );
}

/** The gauge needle: kicks up as each blob lands and settles in two lobes. */
export function Gauge({ progress }: { progress: MV }) {
  const needle = useTransform(progress, (p) => {
    const a = (needleDeg(p) * Math.PI) / 180, su = -Math.sin(a), cv = Math.cos(a);
    const at = (r: number) => wallPt(FRONT, GAUGE.cx + r * su, GAUGE.cz + r * cv, 4.7);
    return seg(at(-1.1), at(GAUGE.R - 1.6));
  });
  const [px, py] = GAUGE_PATHS.pin;
  return (
    <>
      <Solid paths={GAUGE_PATHS.disc} />
      <Line d={GAUGE_PATHS.arc} />
      <Line d={needle} tone="edge" />
      <circle cx={px} cy={py} r={1.3} fill={HL_COLORS.edge} stroke="none" />
    </>
  );
}

/** One chaser dot: lit while a blob is at its station. */
function PanelDot({ k, progress }: { k: number; progress: MV }) {
  const fill = useTransform(progress, (p) => HL_COLORS[litDots(p)[k] ? 'edge' : 'lo']);
  const [cx, cy] = wallPt(FRONT, DOT_X, DOT_Z[k], 1.45);
  return <motion.circle cx={cx} cy={cy} r={1.9} fill={fill} stroke="none" />;
}

/** The control panel: five chaser dots track each blob from the hopper to the door, and a status light blinks once per intake. */
export function ControlPanel({ progress }: { progress: MV }) {
  const led = useTransform(progress, (p) => (ledOn(p) ? HL_COLORS.edge : HL_COLORS.lo));
  const [lx, ly] = wallPt(FRONT, LED.x, LED.z, 1.45);
  return (
    <>
      <Solid paths={PANEL_PATHS} />
      {DOT_Z.map((_, k) => (
        <PanelDot key={k} k={k} progress={progress} />
      ))}
      <motion.circle cx={lx} cy={ly} r={1.6} fill={led} stroke="none" />
    </>
  );
}

/** The drive belt: a dim line, with dashes that travel at the belt's steady speed (22 dash periods per beat). */
export function DriveBelt({ progress }: { progress: MV }) {
  const offset = useTransform(progress, beltOffset);
  return (
    <>
      <Line d={DRIVE_D} tone="lo" />
      <Line d={DRIVE_D} tone="mid" dash="1 3" offset={offset} />
    </>
  );
}

/** Two slimmer stacks: a shaft with a collar at its mouth. */
export function Stacks() {
  return (
    <>
      {STACKS.map(({ cx, cy, z1 }, i) => (
        <g key={i}>
          <Cylinder cx={cx} cy={cy} R={STACK_R} z0={ROOF_Z} z1={z1 - COLLAR.H} b={0.6} />
          <Cylinder cx={cx} cy={cy} R={COLLAR.R} z0={z1 - COLLAR.H} z1={z1} b={0.9} />
        </g>
      ))}
    </>
  );
}

/** The roof beacon on the last ridge: a short lamp, lit in the highlight chain. */
export function Beacon({ highlight }: { highlight: MV }) {
  const { cx, cy, z0 } = BEACON;
  return (
    <>
      <Cylinder cx={cx} cy={cy} R={2} z0={z0} z1={z0 + 1.4} b={0.5} highlight={highlight} />
      <Frustum cx={cx} cy={cy} R0={2.8} R1={1.6} z0={z0 + 1.4} z1={z0 + 8} b={0.5} highlight={highlight} />
    </>
  );
}
