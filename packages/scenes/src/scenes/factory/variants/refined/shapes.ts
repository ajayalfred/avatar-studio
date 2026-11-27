import { open, poly } from '../../../../hairline';
import { FRONT, wallArc, wallBox, wallDisc, wallPt } from '../../shapes';
import { DRIVE, GAUGE, PANEL, SC, STACKS, WHEEL } from './layout';

/** The flywheel: a disc on the wall, its rim line, and its hub (the spokes and crank pin are drawn live). */
export const FLY = {
  disc: wallDisc(FRONT, WHEEL.cx, WHEEL.cz, WHEEL.R, 2, 4, 1),
  rim: poly(wallArc(FRONT, WHEEL.cx, WHEEL.cz, WHEEL.R - 1.8, 0, 360, 4.05, 48).slice(0, 48)),
  hub: wallDisc(FRONT, WHEEL.cx, WHEEL.cz, 2.4, 4, 5.2, 0.6),
};

/** The gauge: a dial disc, its arc, and the needle's pivot. The needle itself is drawn live. */
export const GAUGE_PATHS = {
  disc: wallDisc(FRONT, GAUGE.cx, GAUGE.cz, GAUGE.R, 3.4, 4.6, 0.7),
  arc: open(wallArc(FRONT, GAUGE.cx, GAUGE.cz, GAUGE.R - 1.4, -70, 70, 4.65)),
  pin: wallPt(FRONT, GAUGE.cx, GAUGE.cz, 4.7),
};

/** The control panel: a plate with a rounded face on the wall. */
export const PANEL_PATHS = wallBox(FRONT, PANEL.x0, PANEL.z0, PANEL.x1, PANEL.z1, 2, 0, 1.4);

/** The drive belt's centre line, through every bend in screen space. */
export const DRIVE_D = open(DRIVE.map(([x, y, z]) => SC.P(x, y, z)));

/** Where each stack's smoke leaves its mouth. */
export const MOUTHS = STACKS.map(({ cx, cy, z1 }) => SC.P(cx, cy, z1 + 1));
