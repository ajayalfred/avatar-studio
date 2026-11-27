import type { Bounds } from '../../../../hairline';
import { ROOF_Z } from '../../layout';

/*
 * Monolith: one long low hall under a single raised clerestory strip, one roof
 * press in front of the hopper, and one porthole rotor on the front wall. The
 * hall footprint, feed, intake, output belt, door and dispatch box are the
 * shipped geometry (../../layout); only the roof above the door changes.
 */

/** The clerestory: one raised strip down the middle of the roof, in place of the sawtooth bays. Clear of the hopper at x −30. */
export const MONITOR: Bounds = { x0: -14, y0: -8, x1: 30, y1: 8, z0: ROOF_Z, z1: 44 };
export const MONITOR_R = 2.5;
export const MONITOR_B = 1.2;

/** The roof press. Its bed sits on the roof in front of the hopper, clear of the hopper footprint and the blob's drop. */
export const PRESS = { cx: -30, cy: -15, bedR: 6, sleeveR: 3.2, sleeveTop: 44, rodR: 1.1, H_UP: 8 } as const;
export const BED: Bounds = {
  x0: PRESS.cx - PRESS.bedR,
  y0: PRESS.cy - PRESS.bedR,
  x1: PRESS.cx + PRESS.bedR,
  y1: PRESS.cy + PRESS.bedR,
  z0: ROOF_Z,
  z1: ROOF_Z + 1.6,
};
/** The head rests on the bed when its lift is 0; HEAD_H is its thickness. */
export const HEAD = { R: 4.4, z0: BED.z1, H: 2.2 } as const;

/** The porthole on the front wall: a round frame, a three-blade rotor proud of it, and a hub. */
export const PORT = { cu: 2, cv: 22, R: 9, frameW: 0.9, rotorR: 6.4, rotorW: 1.9, blades: 3 } as const;
