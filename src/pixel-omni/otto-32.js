import { createPortrait32, PORTRAIT_32_SIZE as size, resizeRoundEye32 } from './portrait-32.js';

// Mirror the filled spans across the center. Keep a similar thickness in
// the crown, side arms and feet, with a rounded join at each arm root.
const leftHalf = [
  [], [[15, 15]], [[14, 15]], [[13, 15]],
  [[13, 15]], [[13, 15]], [[13, 15]], [[12, 15]],
  [[12, 15]], [[12, 15]], [[2, 4], [11, 15]], [[1, 6], [10, 15]],
  [[1, 15]], [[1, 15]], [[2, 15]], [[2, 15]],
  [[3, 15]], [[4, 15]], [[5, 15]], [[6, 15]],
  [[7, 15]], [[8, 15]], [[8, 15]], [[7, 15]],
  [[7, 15]], [[6, 15]], [[6, 14]], [[6, 13]],
  [[6, 12]], [[6, 11]], [[7, 9]], [],
];

function filled(x, y) {
  if (x < 0 || x >= size || y < 0 || y >= size) return false;
  const halfX = Math.min(x, size - 1 - x);
  return leftHalf[y].some(([left, right]) => halfX >= left && halfX <= right);
}

function shaded(x, y) {
  const headEdge = y >= 3 && y < 10 && x >= size / 2 && !filled(x + 1, y);
  const lowerEdge = y >= 13 && !filled(x, y + 1);
  const footEdge = y >= 26 && !filled(x, y + 2);
  return headEdge || lowerEdge || footEdge;
}

const eye = resizeRoundEye32(5, 7);
const parts = [
  ['cheeks', [[9, 20, ['pp']], [21, 20, ['pp']]]],
  ['eye-left', [[9, 13, eye]]],
  ['eye-right', [[18, 13, eye]]],
  ['mouth', [[14, 21, ['i..i', '.ii.']]]],
];

export function createOtto32(art, avatar) {
  return createPortrait32(art, avatar, { filled, shaded, parts });
}
