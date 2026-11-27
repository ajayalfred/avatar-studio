// One physical open tray: all faces share a projection, wall thickness, and floor.
export const TRAY_DIMENSIONS = { height: 56, floor: 6, insetU: 0.04, insetV: 0.07 };
export const trayPoint = (u, v, z) => [74 + 168 * u + 80 * v, 282 + 38 * u - 56 * v - z];
const rectangle = (insetU, insetV, z) => [[insetU, insetV], [1 - insetU, insetV], [1 - insetU, 1 - insetV], [insetU, 1 - insetV]]
  .map(([u, v]) => trayPoint(u, v, z));
const polygon = points => `M${points.map(point => point.map(value => Number(value.toFixed(3))).join(' ')).join('L')}Z`;
const { height, floor, insetU, insetV } = TRAY_DIMENSIONS;
const outerTop = rectangle(0, 0, height);
const outerBottom = rectangle(0, 0, 0);
const innerTop = rectangle(insetU, insetV, height);
const innerFloor = rectangle(insetU, insetV, floor);

export const TRAY = {
  outerTop, outerBottom, innerTop, innerFloor,
  opening: polygon(innerTop),
  floor: polygon(innerFloor),
  backWall: polygon([innerTop[3], innerTop[2], innerFloor[2], innerFloor[3]]),
  leftWall: polygon([innerTop[0], innerTop[3], innerFloor[3], innerFloor[0]]),
  rightSide: polygon([outerTop[1], outerTop[2], outerBottom[2], outerBottom[1]]),
  front: polygon([outerTop[0], outerTop[1], outerBottom[1], outerBottom[0]]),
  rim: polygon(outerTop) + polygon(innerTop),
};
