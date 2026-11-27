import { useMemo } from 'react';
import { useTransform, type MotionValue } from 'framer-motion';
import { Cylinder, RoundedBox, Solid, type SolidPaths } from '../../../../hairline';
import { BeltDashes, Line, useClipId } from '../../parts';
import {
  BELT_DASH,
  BELT_PLATE,
  BELT_SPW,
  CAM_GEAR,
  CAM_PLANE,
  DRIVER,
  GEAR_PLANE,
  GEAR_V,
  IDLER,
  ROOF_HOUSING,
  STACK,
  WINDOW_PATH,
  camPoints,
  circlePoints,
  gearPoints,
  onPlane,
  ramPlates,
} from './plan';
import { angleCam, angleDriver, angleIdler, beltTravel, headLift, rodLift } from './timing';

type MV = MotionValue<number>;

/** A plate whose silhouette and crease follow one clock. */
function useSolidOf(progress: MV, fn: (p: number) => SolidPaths) {
  const paths = useTransform(progress, fn);
  const sil = useTransform(paths, (s) => s.sil);
  const crease = useTransform(paths, (s) => s.crease);
  return useMemo(() => ({ sil, crease }), [sil, crease]);
}

interface GearSpec {
  u: number;
  teeth: number;
}

/** A flat gear on the gear plane: its teeth turn with the clock, its hub ring stays put. */
function Gear({ progress, spec, turn, hub }: { progress: MV; spec: GearSpec; turn: (p: number) => number; hub: number }) {
  const paths = useSolidOf(progress, (p) => ({
    sil: onPlane(GEAR_PLANE, gearPoints(spec.u, GEAR_V, spec.teeth, turn(p))),
    crease: onPlane(GEAR_PLANE, circlePoints(spec.u, GEAR_V, hub)),
  }));
  return <Solid paths={paths} />;
}

/** The cam plate on the cam gear's shaft, in front of the gear: two lobes turning with it. */
function CamPlate({ progress }: { progress: MV }) {
  const paths = useSolidOf(progress, (p) => ({
    sil: onPlane(CAM_PLANE, camPoints(CAM_GEAR.u, GEAR_V, angleCam(p))),
    crease: onPlane(CAM_PLANE, circlePoints(CAM_GEAR.u, GEAR_V, 0.9)),
  }));
  return <Solid paths={paths} />;
}

/** The press: a rod riding the cam's rim, and a striker head that trails it by 80ms. */
function Ram({ progress, highlight }: { progress: MV; highlight: MV }) {
  const rod = useSolidOf(progress, (p) => ramPlates(rodLift(p), headLift(p)).rod);
  const head = useSolidOf(progress, (p) => ramPlates(rodLift(p), headLift(p)).head);
  return (
    <>
      <Solid paths={rod} highlight={highlight} />
      <Solid paths={head} highlight={highlight} />
    </>
  );
}

/**
 * Everything behind the window, clipped to its opening: the transfer belt, the
 * three-gear train, the cam and the press. The frame is drawn last, on the wall.
 */
export function WindowMachinery({ progress, hiPress, hiTransfer }: { progress: MV; hiPress: MV; hiTransfer: MV }) {
  const clip = useClipId();
  const travel = useTransform(progress, (p) => beltTravel(p, BELT_SPW));
  return (
    <>
      <clipPath id={clip}>
        <path d={WINDOW_PATH} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        <Solid paths={BELT_PLATE} highlight={hiTransfer} />
        <BeltDashes d={BELT_DASH} screenPerWorld={BELT_SPW} travel={travel} />
        <Gear progress={progress} spec={DRIVER} turn={angleDriver} hub={2.8} />
        <Gear progress={progress} spec={IDLER} turn={angleIdler} hub={5.6} />
        <Gear progress={progress} spec={CAM_GEAR} turn={angleCam} hub={2.8} />
        <CamPlate progress={progress} />
        <Ram progress={progress} highlight={hiPress} />
      </g>
      <Line d={WINDOW_PATH} tone="edge" />
    </>
  );
}

/** The flat roof's one equipment housing and its single stack. */
export function RoofKit() {
  return (
    <>
      <RoundedBox {...ROOF_HOUSING} r={3} b={1.2} />
      <Cylinder cx={STACK.cx} cy={STACK.cy} R={STACK.R} z0={STACK.z0} z1={STACK.z1 - 3} b={0.6} />
      <Cylinder cx={STACK.cx} cy={STACK.cy} R={STACK.collar} z0={STACK.z1 - 3} z1={STACK.z1} b={0.6} />
    </>
  );
}
