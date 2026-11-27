import { cylinder, roundedBox, seg, type SolidPaths } from '../../../../hairline';
import { SC } from '../../layout';
import { FRONT, wallDisc, wallPt } from '../../shapes';
import { BED, MONITOR, MONITOR_B, MONITOR_R, PORT, PRESS } from './layout';

/** The clerestory strip on the roof: one silhouette and one crease. */
export const MONITOR_PATHS: SolidPaths = roundedBox(SC, MONITOR, { r: MONITOR_R, b: MONITOR_B });

/** The press bed: a low rounded plate on the roof. */
export const BED_PATHS: SolidPaths = roundedBox(SC, BED, { r: 1.5, b: 0.6 });

/** The rod from the bed up to the head's underside. It reshapes with the stamp, and is never shorter than a sliver. */
export const rodPaths = (lift: number): SolidPaths =>
  cylinder(SC, { cx: PRESS.cx, cy: PRESS.cy, R: PRESS.rodR, z0: BED.z1, z1: BED.z1 + Math.max(0.4, lift) }, { b: 0.3, steps: 20 });

/** The porthole's round frame, standing proud of the front wall. */
export const FRAME_PATHS: SolidPaths = wallDisc(FRONT, PORT.cu, PORT.cv, PORT.R, 0, PORT.frameW, 0.8);
/** The rotor disc inside the frame, proud of it. */
export const ROTOR_PATHS: SolidPaths = wallDisc(FRONT, PORT.cu, PORT.cv, PORT.rotorR, PORT.frameW, PORT.rotorW, 0.8);
/** The hub at the rotor's centre. */
export const HUB_PATHS: SolidPaths = wallDisc(FRONT, PORT.cu, PORT.cv, 1.6, PORT.rotorW, PORT.rotorW + 0.7, 0.5);

/** The rotor's blades as radial strokes on its face, `angle` degrees clockwise on screen. */
export function bladeLines(angle: number): string {
  let d = '';
  for (let k = 0; k < PORT.blades; k++) {
    const a = ((angle + (k * 360) / PORT.blades) * Math.PI) / 180;
    const su = -Math.sin(a), cv = Math.cos(a);
    const at = (r: number) => wallPt(FRONT, PORT.cu + r * su, PORT.cv + r * cv, PORT.rotorW + 0.05);
    d += seg(at(1.8), at(PORT.rotorR - 0.9));
  }
  return d;
}
