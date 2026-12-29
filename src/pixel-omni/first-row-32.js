import { createOtto32 } from './otto-32.js';
import { createPortrait32, focusedEye32, PORTRAIT_32_SIZE as size, resizeRoundEye32, roundEye32 } from './portrait-32.js';

const closedEye = ['iiiii', 'iiiii'];

// Each row gives the left edge of a mirrored fill. A pair bounds a half-row
// where Blob's lobes need an opening in the center.
const designs = {
  // Pip: a round face and a small, open mouth.
  circle: {
    leftEdges: [
      null, null, 12, 9, 8, 6, 5, 4,
      3, 3, 2, 2, 1, 1, 1, 1,
      1, 1, 1, 1, 2, 2, 3, 3,
      4, 5, 6, 8, 9, 12, null, null,
    ],
    eyes: [[8, 12], [19, 12]],
    eye: resizeRoundEye32(5, 6),
    mouth: [14, 20, ['.ii.', 'iiii', 'iiii', '.ii.']],
  },
  // Blob: two soft lobes above and below a slightly pinched waist.
  blob: {
    leftEdges: [
      null, null, [8, 11], [6, 13], [5, 14], 4, 3, 3,
      2, 2, 1, 1, 1, 1, 2, 2,
      2, 2, 2, 2, 1, 1, 1, 2,
      2, 3, 4, [5, 14], [6, 13], [8, 11], null, null,
    ],
    eyes: [[7, 11], [18, 11]],
    mouth: [14, 21, ['iiii', '.ii.']],
    cheeks: [[7, 19, ['pp']], [23, 19, ['pp']]],
    sideShadeStart: 7,
  },
  // Squircle: rounded corners with long, quiet straight sides and level lids.
  squircle: {
    leftEdges: [
      null, null, 8, 5, 4, 3, 2, 2,
      2, 2, 2, 2, 2, 2, 2, 2,
      2, 2, 2, 2, 2, 2, 2, 2,
      2, 3, 3, 4, 5, 8, null, null,
    ],
    eyes: [[7, 11], [18, 11]],
    eye: focusedEye32,
    mouth: [14, 21, ['iiii']],
  },
  // Mochi: a domed bun with a broad base, closed eyes and a small smile.
  mochi: {
    leftEdges: [
      null, null, null, null, 13, 10, 8, 7,
      6, 5, 4, 4, 3, 3, 2, 2,
      2, 1, 1, 1, 1, 1, 2, 2,
      3, 4, 6, 9, null, null, null, null,
    ],
    eyes: [[8, 15], [19, 15]],
    eye: closedEye,
    mouth: [13, 21, ['i....i', '.iiii.', '..ii..']],
    cheeks: [[7, 21, ['pp']], [23, 21, ['pp']]],
    sideShadeStart: 12,
  },
  // Gemma: a diamond with softened tips and a tiny curious mouth.
  'rounded-diamond': {
    leftEdges: [
      null, 14, 13, 12, 11, 10, 9, 8,
      7, 6, 5, 4, 3, 2, 1, 1,
      1, 1, 2, 3, 4, 5, 6, 7,
      8, 9, 10, 11, 12, 13, 14, null,
    ],
    eyes: [[8, 11], [19, 11]],
    eye: resizeRoundEye32(5, 7),
    mouth: [14, 21, ['.ii.', 'iiii', '.ii.']],
    sideShadeStart: 8,
  },
  // Dewey: a narrow tapered crown and a fuller, rounded belly.
  teardrop: {
    leftEdges: [
      null, 15, 14, 14, 13, 13, 12, 12,
      11, 11, 10, 9, 8, 7, 6, 5,
      4, 3, 3, 2, 2, 2, 2, 3,
      3, 4, 5, 6, 8, 10, 12, null,
    ],
    eyes: [[8, 14], [18, 14]],
    eye: resizeRoundEye32(6, 7),
    mouth: [14, 23, ['i..i', '.ii.']],
    sideShadeStart: 6,
  },
};

function createFirstRowPortrait(art, avatar, design) {
  const { leftEdges, eyes, eye = roundEye32, mouth, cheeks = [], sideShadeStart = 9 } = design;
  function filled(x, y) {
    const edge = leftEdges[y];
    const halfX = Math.min(x, size - 1 - x);
    if (Array.isArray(edge)) return halfX >= edge[0] && halfX <= edge[1];
    return edge != null && halfX >= edge;
  }
  function shaded(x, y) {
    // Taper from two inset cells at the upper shoulder to three on the lower-right curve.
    const lowerDepth = y >= 20 || x >= size / 2 ? 3 : 2;
    const sideDepth = y >= sideShadeStart + 4 ? 3 : 2;
    const lowerEdge = y >= size / 2 && !filled(x, y + lowerDepth);
    const rightEdge = x >= size / 2 && y >= sideShadeStart && !filled(x + sideDepth, y);
    return lowerEdge || rightEdge;
  }
  const parts = [
    ['cheeks', cheeks],
    ['eye-left', [[...eyes[0], eye]]],
    ['eye-right', [[...eyes[1], eye]]],
    ['mouth', [mouth]],
  ];
  return createPortrait32(art, avatar, { filled, shaded, parts });
}

export const authoredPortraits32 = new Map([
  ['starfish', createOtto32],
  ...Object.entries(designs).map(([id, design]) => [id, (art, avatar) => createFirstRowPortrait(art, avatar, design)]),
]);
