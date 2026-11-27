import { hull, outline, stroke } from './geometry.js';

// Front elevation of the same factory plan. World x still runs screen-left, as in the isometric view,
// so intake stays on the right and output on the left; z is up and depth (y) is dropped.
const K = 3.9;
export const GROUND_Y = 520;
export const front = (x, z) => [500 - (x - 10) * K, GROUND_Y - z * K];

/** Buildings stand on the ground: their feet start below it and the ground mask hides them. */
const FOOT = -2;
const rect = (x0, z0, x1, z1, radius) => outline([front(x0, z1), front(x1, z1), front(x1, z0), front(x0, z0)], radius);
export const circle = (cx, cz, r, steps = 40) => Array.from({ length: steps }, (_, i) => {
  const a = i / steps * Math.PI * 2;
  return front(cx + Math.cos(a) * r, cz + Math.sin(a) * r);
});

const INTAKE_FOOT = [-76, 19], INTAKE_HEAD = [-40, 54];
export const INTAKE_POINTS = [...circle(...INTAKE_FOOT, 2.3, 32), ...circle(...INTAKE_HEAD, 2.3, 32)];

export const BAYS = [
  { x0: -18, x1: 0, height: 49 },
  { x0: 0, x1: 18, height: 51 },
  { x0: 18, x1: 36, height: 48.5 },
].map(({ x0, x1, height }) => ({
  // The bay starts inside the hall, so the hall's own roofline is the only line along its foot.
  shape: outline([front(x0, 36), front(x1 - 3, height), front(x1, height), front(x1, 36)], 3),
  ridge: rect(x1 - 3, height - 0.2, x1, height + 1.3, 1),
}));

export const CHIMNEYS = [{ x: -9, top: 70, r: 3.7 }, { x: 12, top: 63, r: 3.4 }].map(({ x, top, r }) => ({
  body: rect(x - r, 36, x + r, top, 2),
  cap: rect(x - r - 0.6, top - 2.6, x + r + 0.6, top, 1.5),
}));

export const HOPPER = {
  body: outline([front(-35.6, 36), front(-24.4, 36), front(-21.4, 50), front(-38.6, 50)], 3),
  mouth: rect(-38.6, 50, -21.4, 51.6, 2),
};

const WHEEL = { x: -14, z: 18 };
const spoke = (r, a) => front(WHEEL.x + Math.cos(a) * r, WHEEL.z + Math.sin(a) * r);
export const FLYWHEEL = {
  rim: outline(circle(WHEEL.x, WHEEL.z, 11.5, 48), 0.6, 0),
  spokes: [0.7, 0.7 + Math.PI * 2 / 3, 0.7 + Math.PI * 4 / 3].map(a => stroke([spoke(2.1, a), spoke(11, a)], 0.22)),
  hub: outline(circle(WHEEL.x, WHEEL.z, 2.1, 24), 0.5, 0),
};

export const FLAT = {
  silo: rect(-97, FOOT, -76, 34, 10),
  pole: rect(-62.95, FOOT, -61.05, 30, 1.5),
  intake: outline(hull(INTAKE_POINTS), 1, 0.2),
  headRoller: outline(circle(...INTAKE_HEAD, 1.25, 28), 0.4, 0),
  hall: rect(-40, FOOT, 40, 38, 10),
  // The end-wall doorway is turned to face the viewer, with the output belt running out of it.
  door: rect(23, 1, 36, 30, 4),
  belt: rect(29, 1, 110, 5, 4),
  dispatch: rect(100, FOOT, 117, 30, 9),
  steam: [{ at: [-11, 76], scale: 0.95 }, { at: [10, 69], scale: 0.8 }].map(({ at, scale }) => ({ center: front(...at), scale })),
  groundMask: outline([front(-112, -0.15), front(132, -0.15), front(132, -12), front(-112, -12)], 0, 0),
  ground: stroke([front(-101, 0), front(121, 0)], 0.4),
};

/** Every drawn point, for bounds checks. */
export const FLAT_POINTS = [
  ...INTAKE_POINTS,
  front(-101, 0), front(121, 0), front(-97, 34), front(117, 30),
  ...[70, 63].map((top, i) => front([-9, 12][i], top)),
  front(-38.6, 51.6), front(-21.4, 51.6),
  ...[49, 51, 48.5].map((h, i) => front([0, 18, 36][i], h + 1.3)),
];
