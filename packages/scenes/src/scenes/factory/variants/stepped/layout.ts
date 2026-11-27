import type { Bounds } from '../../../../hairline';
import { ROOF_Z } from '../../layout';

/*
 * Stepped: the shipped camera, hall footprint, intake, output door and dispatch box are unchanged.
 * The hall is one low block; a taller rear tier stands on its back half and carries two banded
 * chimneys. A squat vent sits on the front roof, a low annex stands on the intake side beside the hall's
 * front-left corner (outside the footprint, clear of the incline and the output corridor), and one thin
 * plinth carries the lot.
 */
export { BELT_OUT, DISPATCH, DISPATCH_R, END_X, HALL, ROOF_Z, S, SC, WALL_Y } from '../../layout';

/** The rear tier's roof. */
export const TIER_TOP = 52;
/** A block on the back half of the hall: clear of the hopper and lid (y ≤ 10) and of the belt head (|y| ≤ 5). */
export const REAR: Bounds = { x0: -40, y0: 14, x1: 24, y1: 24, z0: ROOF_Z, z1: TIER_TOP };
export const REAR_R = 6;
/** A two-pane window on the tier's front face (y = 14). */
export const REAR_WIN = { u0: -26, u1: -10, v0: 42, v1: 48 };

/** Two slim chimneys rising from the rear tier; their bands sit at fixed fractions of the shaft above the tier. */
export const CHIMNEYS = [
  { cx: -14, cy: 19, top: 72 },
  { cx: 8, cy: 19, top: 66 },
] as const;
export const CHIMNEY_R = 2.8;
export const BAND_R = 3.7;
export const BAND_H = 1.6;
export const BAND_AT = [0.25, 0.55];
export const FLARE_R = 3.9;
export const FLARE_H = 3.2;

/** The squat rooftop vent on the front roof: a short drum with a flared lip. */
export const VENT = { cx: 30, cy: -12, z0: ROOF_Z, z1: 42.5, R: 3.6, lipR: 4.4, lipH: 1.3 } as const;

/**
 * The low annex on the intake side, in front of the incline and beside the hall's front-left corner:
 * outside the footprint (x < −40), clear of the incline (|y| ≤ 5), the silo and the output corridor.
 */
export const ANNEX: Bounds = { x0: -72, y0: -44, x1: -44, y1: -30, z0: 0, z1: 13 };
export const ANNEX_R = 2;
/** Two dock doors on the annex's front face, and its railing along the roof's two visible edges. */
export const DOCKS = [
  { u0: -68, u1: -62 },
  { u0: -56, u1: -50 },
] as const;
export const DOCK = { v0: 0, v1: 8 };
export const RAIL_Z = 15.2;

/**
 * One thin plinth under the hall, the annex and the yard in front. Its east and back edges sit under the
 * hall's own walls (x ≤ 38, y ≤ 24), so no plinth line shows in the doorway or the avatars' path.
 */
export const PLINTH: Bounds = { x0: -74, y0: -46, x1: 38, y1: 24, z0: 0, z1: 1.6 };
export const PLINTH_R = 6;

/** A crate on the plinth, one unit in front of the flat part of the front wall. */
export const CRATE: Bounds = { x0: -30, y0: -29, x1: -22, y1: -25, z0: 1.6, z1: 7.2 };

/** Six panes on the upper front band, three across by two high. */
export const BAND = { u0: -26, u1: 6, v0: 23, v1: 34, cols: 3, rows: 2 } as const;
/** The chaser's walk round the band: pane j is [column, row], row 1 being the top row. */
export const PANE_WALK: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 1],
  [2, 1],
  [2, 0],
  [1, 0],
  [0, 0],
];

/** A gridded roll-up door on the front wall, with its drum above. */
export const ROLL = { u0: 12, u1: 30, v0: 0, v1: 19, drumH: 2.2 } as const;
