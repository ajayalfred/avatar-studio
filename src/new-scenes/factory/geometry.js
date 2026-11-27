// Local drawing tools for this ink study. No dependency on the Hairline renderer.
export const VIEWBOX = [0, 0, 1000, 700];
const SCALE = 3.25;
const round = value => Number(value.toFixed(3));
const xy = point => point.map(round).join(',');

// Parallel three-quarter projection: intake at upper right, dispatch at lower left.
export function project(x, y, z = 0) {
  return [536 + (y - x) * SCALE, 390 + (x + y) * SCALE / 2 - z * SCALE];
}

function bow(a, b, bend = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy) || 1;
  const handle = t => [a[0] + dx * t - dy / length * bend, a[1] + dy * t + dx / length * bend];
  return `C${xy(handle(1 / 3))} ${xy(handle(2 / 3))} ${xy(b)}`;
}

/** One deliberate ink stroke, not a doubled sketch or a time-varying noise filter. */
export function stroke(points, bend = 0.3) {
  return `M${xy(points[0])}` + points.slice(1).map((p, i) => bow(points[i], p, Math.sin(i * 2.4 + 0.8) * bend)).join('');
}

/** Lightly rounded corners and sub-pixel bows keep straight edges from feeling CAD-perfect. */
export function outline(points, radius = 3, bend = 0.3) {
  const joins = points.map((p, i) => {
    const before = points[(i + points.length - 1) % points.length], after = points[(i + 1) % points.length];
    const a = Math.hypot(before[0] - p[0], before[1] - p[1]);
    const b = Math.hypot(after[0] - p[0], after[1] - p[1]);
    const r = Math.min(radius, a / 3, b / 3);
    return {
      point: p,
      enter: p.map((v, k) => v + (before[k] - v) * r / (a || 1)),
      leave: p.map((v, k) => v + (after[k] - v) * r / (b || 1)),
    };
  });
  return `M${xy(joins[0].leave)}` + joins.map((_, i) => {
    const next = joins[(i + 1) % joins.length];
    return bow(joins[i].leave, next.enter, Math.sin(i * 1.8 + 0.6) * bend) + `Q${xy(next.point)} ${xy(next.leave)}`;
  }).join('') + 'Z';
}

/** A steam puff in screen units, centred on the origin; both views place and scale it. */
export const CLOUD = 'M-14,6C-22,5-23,-5-16,-9C-17,-18-6,-22,0,-16C7,-21,17,-14,15,-7C24,-3,20,9,12,9C7,15-1,12-5,10C-9,13-16,11-14,6Z';

export function box(x0, y0, x1, y1, z0, z1, radius = 5) {
  const a = project(x0, y0, z1), b = project(x1, y0, z1), c = project(x1, y0, z0);
  const d = project(x1, y1, z0), e = project(x0, y1, z0), f = project(x0, y1, z1);
  const g = project(x1, y1, z1);
  return {
    boundary: [a, b, c, d, e, f],
    silhouette: outline([a, b, c, d, e, f], radius),
    roof: stroke([b, g, f], 0.38),
    corner: stroke([g, d], 0.25),
  };
}

export function ring(cx, cy, z, radius, steps = 48) {
  return Array.from({ length: steps }, (_, i) => {
    const angle = i / steps * Math.PI * 2;
    return project(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius, z);
  });
}

export function hull(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => {
    const result = [];
    for (const p of list) {
      while (result.length > 1 && cross(result.at(-2), result.at(-1), p) <= 0) result.pop();
      result.push(p);
    }
    return result.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

export function roundSolid(cx, cy, z0, z1, radius0, radius1 = radius0) {
  const top = ring(cx, cy, z1, radius1), base = ring(cx, cy, z0, radius0);
  return {
    boundary: hull([...top, ...base]),
    silhouette: outline(hull([...top, ...base]), 0.7, 0.14),
    // Only the near half of the top ellipse is internal to the silhouette.
    rim: stroke(Array.from({ length: 25 }, (_, i) => {
      const a = -Math.PI / 4 + i / 24 * Math.PI;
      return project(cx + radius1 * Math.cos(a), cy + radius1 * Math.sin(a), z1);
    }), 0),
    top: outline(top, 0.5, 0),
  };
}

/** Front-wall coordinates (u, v) = (world x, world z). */
export const wall = (u, v, distance = 1) => project(u, 24 + distance, v);
export const wallRing = (u, v, radius, distance = 1) => Array.from({ length: 48 }, (_, i) => {
  const angle = i / 48 * Math.PI * 2;
  return wall(u + Math.cos(angle) * radius, v + Math.sin(angle) * radius, distance);
});
export const wallPanel = (x0, z0, x1, z1, distance = 1) => outline([
  wall(x0, z1, distance), wall(x1, z1, distance), wall(x1, z0, distance), wall(x0, z0, distance),
], 3);

export const HALL = box(-40, -24, 40, 24, 0, 38, 10);
export const SILO = box(-97, -10, -76, 10, 0, 34, 10);
export const OUTPUT = box(40, -7, 110, 7, 1, 5, 4);
export const INNER_BELT = box(31, -7, 44, 7, 1, 5, 3);
export const DISPATCH = box(100, -12, 117, 12, 0, 30, 9);

export const DOOR = outline([
  project(40, -10.5, 4), project(40, 10.5, 4), project(40, 10.5, 32.5), project(40, -10.5, 32.5),
], 4);
export const SILO_SLOT = outline([
  project(-75.8, -7, 12), project(-75.8, 7, 12), project(-75.8, 7, 28), project(-75.8, -7, 28),
], 3);

const start = [-76, 19], end = [-40, 54];
const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
const normal = [-(end[1] - start[1]) / length, (end[0] - start[0]) / length];
export const INTAKE_POINTS = [start, end].flatMap(([x, z]) => [-5, 5].flatMap(y =>
  Array.from({ length: 32 }, (_, i) => {
    const a = i / 32 * Math.PI * 2;
    return project(x + Math.cos(a) * 2.3, y, z + Math.sin(a) * 2.3);
  })));
const beltTop = ([x, z], y) => project(x + normal[0] * 2.3, y, z + normal[1] * 2.3);
export const INTAKE = {
  silhouette: outline(hull(INTAKE_POINTS), 1, 0.2),
  surface: outline([beltTop(start, -5), beltTop(end, -5), beltTop(end, 5), beltTop(start, 5)], 2),
  dash: stroke([beltTop(start, 0), beltTop(end, 0)], 0.2),
};
export const INTAKE_ROLLERS = [start, end].map(([x, z]) => outline(Array.from({ length: 36 }, (_, i) => {
  const a = i / 36 * Math.PI * 2;
  return project(x + Math.cos(a) * 1.25, 5.2, z + Math.sin(a) * 1.25);
}), 0.4, 0));

export const ROOF_BAYS = [
  { x0: -18, x1: 0, height: 49 },
  { x0: 0, x1: 18, height: 51 },
  { x0: 18, x1: 36, height: 48.5 },
].map(({ x0, x1, height }) => {
  const profile = [[x0, 38], [x1 - 3, height], [x1, height], [x1, 38]];
  const points = [-12, 8].flatMap(y => profile.map(([x, z]) => project(x, y, z)));
  return {
    boundary: hull(points),
    silhouette: outline(hull(points), 3),
    front: stroke(profile.map(([x, z]) => project(x, 8, z)), 0.3),
    ridge: outline([
      project(x1 - 1.6, -12, height), project(x1, -12, height),
      project(x1, 8, height), project(x1 - 1.6, 8, height),
    ], 1, 0.12),
  };
});

const tilt = 69 * Math.PI / 180;
const lidPoint = (x, y, z) => project(x, -9 + (y + 9) * Math.cos(tilt) - (z - 50) * Math.sin(tilt),
  50 + (y + 9) * Math.sin(tilt) + (z - 50) * Math.cos(tilt));
export const LID_POINTS = [50, 51].flatMap(z => Array.from({ length: 48 }, (_, i) => {
  const a = i / 48 * Math.PI * 2;
  return lidPoint(-30 + Math.cos(a) * 10, Math.sin(a) * 10, z);
}));
export const LID = outline(hull(LID_POINTS), 0.8, 0.12);
