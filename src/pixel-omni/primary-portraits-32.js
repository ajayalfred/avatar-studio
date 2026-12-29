import { createPortrait32, focusedEye32, happyEye32 as happy, neutralMouth32 as neutral, portraitPalette32, PORTRAIT_32_SIZE as size, resizeFaceGlyph, resizeRoundEye32 } from './portrait-32.js';

const round = resizeRoundEye32(6, 7);
const small = resizeRoundEye32(5, 6);
const narrow = resizeRoundEye32(4, 6);
const tall = resizeRoundEye32(5, 7);
const focused = resizeFaceGlyph(focusedEye32, 5, 6);
const calm = ['iiiii', '.iii.'];
const smile = ['i....i', '.iiii.', '..ii..'];
const smallSmile = ['i..i', '.ii.'];
const open = ['.ii.', 'iiii', 'iiii', '.ii.'];
const littleOpen = ['.ii.', 'iiii', '.ii.'];

// Each value describes a native row, from the first occupied row down. A
// number runs from that column to the center. Pairs stop short of the center
// to leave space between lobes, feet or gills before mirroring the half-row.
const flatDesigns = {
  bean: {
    // The only bean in the cast leans right while keeping its smile centered on the face.
    top: 3, lean: true,
    rows: [[18, 22], [16, 24], [15, 25], [13, 26], [12, 27], [11, 27], [10, 28], [9, 28],
      [7, 28], [6, 28], [5, 28], [4, 28], [3, 28], [3, 28], [2, 28], [2, 28], [2, 27],
      [2, 27], [2, 27], [3, 27], [3, 26], [4, 25], [5, 24], [7, 23], [9, 21], [12, 18]],
    eyes: [8, 19, 14], eye: happy, mouth: [13, 20, smile],
  },
  cloud: {
    top: 4, rows: [13, 11, 10, 9, 8, 8, [[5, 6], [8, 15]], [[4, 7], [8, 15]], 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 2, 2, 3, 5, 7, 10],
    eyes: [8, 19, 15], eye: calm, mouth: [13, 20, smile], sideShadeStart: 12,
  },
  'four-petal-flower': {
    top: 2, rows: [12, 10, 9, 8, 8, 8, 7, 5, 3, 2, 1, 1, 1, 1, 1, 2, 3, 5, 7, 8, 8, 8, 9, 9, 10, 11, 13],
    eyes: [8, 19, 13], eye: happy, mouth: [13, 20, smile], cheeks: [[6, 17], [24, 17]],
  },
  'soft-hexagon': {
    top: 4, rows: [9, 7, 6, 5, 4, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 4, 5, 6, 7, 9],
    eyes: [8, 19, 12], eye: focused, mouth: [14, 21, neutral],
  },
  'rounded-triangle': {
    top: 2, rows: [14, 13, 12, 12, 11, 10, 10, 9, 9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 2, 3, 4, 6],
    eyes: [9, 18, 14], eye: small, mouth: [14, 23, neutral], sideShadeStart: 12,
  },
  'beveled-rectangle': {
    top: 3, rows: [8, 6, 5, 4, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 5, 6, 8],
    eyes: [7, 19, 12], eye: round, mouth: [14, 21, smallSmile],
  },
  'tall-hexagon': {
    top: 1, rows: [14, 12, 10, 8, 7, 6, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 6, 7, 9, 11, 13],
    eyes: [8, 19, 12], eye: tall, mouth: [14, 22, neutral], sideShadeStart: 7,
  },
  capsule: {
    top: 1, rows: [13, 11, 9, 8, 7, 6, 6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 7, 8, 9, 11, 13],
    eyes: [9, 19, 13], eye: narrow, mouth: [14, 22, neutral], sideShadeStart: 7,
  },
  stamp: {
    top: 3, rows: [6, 5, 4, 4, 4, 4, 5, 6, 5, 4, 4, 4, 4, 4, 4, 4, 4, 5, 6, 5, 4, 4, 4, 4, 5, 6],
    eyes: [8, 19, 12], eye: small, mouth: [14, 21, neutral],
  },
  'asymmetric-triangle': {
    top: 2, lean: true,
    rows: [[10, 12], [9, 13], [8, 14], [8, 15], [7, 16], [7, 17], [7, 18], [6, 19], [6, 20],
      [6, 21], [5, 22], [5, 23], [5, 24], [5, 25], [4, 25], [4, 26], [4, 26], [3, 27],
      [3, 28], [3, 29], [2, 29], [2, 30], [2, 30], [3, 29], [4, 28], [6, 26]],
    eyes: [9, 19, 15], eye: narrow, mouth: [14, 23, neutral],
  },
  sun: {
    top: 2, rows: [14, 13, 12, 12, 11, 9, 7, 6, 6, 5, 5, 4, 2, 1, 1, 2, 4, 5, 5, 6, 6, 7, 9, 10, 11, 12, 13, 14],
    eyes: [8, 19, 13], eye: happy, mouth: [14, 20, open], cheeks: [[7, 19], [23, 19]],
  },
  'three-arm-octopus': {
    top: 3, rows: [10, 8, 6, 5, 4, 3, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 2, 1, 1, 1, 1,
      [[1, 7], [11, 15]], [[2, 6], [11, 15]], [[3, 5], [12, 15]], [13, 15]],
    eyes: [8, 19, 12], eye: small, mouth: [14, 20, littleOpen], cheeks: [[6, 19], [24, 19]],
  },
  fan: {
    top: 2, rows: [[14, 15], [[6, 8], [13, 15]], [[5, 9], [12, 15]], [[4, 10], [11, 15]], 3, 2, 2, 1,
      1, 1, 1, 1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 11],
    eyes: [8, 19, 13], eye: happy, mouth: [13, 20, smile],
  },
  'wavy-cushion': {
    top: 5, rows: [6, 4, 3, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 3, 4, 6],
    eyes: [8, 19, 14], eye: calm, mouth: [13, 19, smile], sideShadeStart: 12,
  },
};

const seedDesigns = {
  // Juno's bell and narrow hanging tentacles.
  'agent-4': {
    top: 3, rows: [13, 11, 9, 7, 6, 5, 4, 3, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 2, 2,
      [[3, 7], [10, 13]], [[3, 6], [10, 13]], [[4, 6], [10, 13]], [[4, 6], [11, 13]],
      [[5, 6], [11, 13]], [11, 13], [12, 13]],
    eyes: [8, 19, 12], eye: narrow, mouth: [14, 19, smallSmile], cheeks: [[6, 18], [24, 18]],
  },
  // Amie and Cora share the heart shape but have different shoulders and faces.
  'agent-10': {
    top: 3, rows: [[6, 10], [4, 12], [3, 13], [2, 14], 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    eyes: [8, 19, 12], eye: small, mouth: [14, 20, neutral],
  },
  'agent-26': {
    top: 3, rows: [10, 8, 6, 5, 4, 3, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 1,
      [[1, 6], [9, 13]], [[2, 5], [10, 13]], [[3, 5], [10, 12]]],
    eyes: [7, 19, 11], eye: round, mouth: [14, 19, smallSmile], cheeks: [[6, 18], [24, 18]],
  },
  'agent-31': {
    top: 4, rows: [[6, 11], [4, 13], [3, 14], [2, 14], 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    eyes: [8, 19, 13], eye: happy, mouth: [13, 18, smile],
  },
  'agent-39': {
    top: 5, rows: [9, 7, 6, 5, 4, 3, 3, 2, 2, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1,
      [[1, 6], [8, 13]], [[1, 5], [9, 13]], [[2, 5], [9, 12]], [[3, 4], [10, 11]]],
    eyes: [8, 19, 13], eye: happy, mouth: [13, 19, smile],
  },
  'agent-44': {
    top: 3, rows: [10, 8, 6, 5, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      [[2, 8], [12, 15]], [[3, 7], [13, 15]], [[4, 6], [14, 15]]],
    eyes: [8, 18, 11], eye: round, mouth: [14, 21, neutral], cheeks: [[6, 19], [24, 19]],
  },
  'agent-48': {
    top: 4, rows: [13, 11, 10, 9, 9, 8, [[5, 6], [8, 15]], 5, 4, 4, 3, 2, 1, 1, 2, 2, 1, 1, 1, 2, 3, 4, 6, 9, 12],
    eyes: [7, 19, 13], eye: round, mouth: [14, 22, neutral], sideShadeStart: 12,
  },
  'agent-54': {
    top: 4, rows: [11, 9, 7, 6, 5, 4, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
      [[3, 8], [11, 15]], [[3, 7], [12, 15]], [[4, 6], [13, 15]], [14, 15]],
    eyes: [8, 19, 13], eye: happy, mouth: [13, 19, smallSmile],
  },
  'agent-64': {
    top: 2, rows: [12, 10, [[6, 8], [10, 15]], 5, 4, 4, 5, 4, 3, 2, 1, 1, 2, 2, 1, 1, 1, 2, 2, 1, 1, 2, 3, 4, 5, 6, 8, 10],
    eyes: [8, 19, 13], eye: small, mouth: [14, 21, smallSmile],
    surface: (x, y) => {
      if (y >= 20 && y <= 23 && Math.abs(x - 15.5) <= (y === 23 ? 3.5 : 4.5)) return 'w';
      if (((x - 15.5) / 9.5) ** 2 + ((y - 17) / 9) ** 2 <= 1) return 'l';
    },
  },
  'agent-58': {
    top: 3, rows: [13, 11, 9, 8, 7, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 1, 1, 1, 1, 1, 2, 3, 4, 6],
    eyes: [8, 19, 14], eye: small, mouth: [14, 22, neutral],
  },
  'agent-57': {
    top: 2, rows: [12, 10, 8, 6, 5, 4, 4, 3, 3, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1,
      [[1, 6], [9, 13]], [[1, 6], [9, 13]], [[2, 5], [9, 12]], [[3, 4], [10, 11]]],
    eyes: [8, 19, 12], eye: happy, mouth: [14, 19, neutral],
  },
  'agent-72': {
    top: 5, rows: [[[1, 3], [11, 15]], [[1, 5], [9, 15]], [[2, 6], [7, 15]], 3, 3, 4, 5, 3, 2, 1, 1,
      2, 4, 5, 5, 4, 3, 2, 1, [[1, 3], [5, 15]], [[1, 2], [6, 15]], 7, 8, 10, 12],
    eyes: [8, 19, 13], eye: small, mouth: [13, 21, smile], cheeks: [[6, 18], [24, 18]],
    surface: (x, y) => Math.min(x, size - 1 - x) <= 4 && y >= 5 && y <= 25 ? 'p' : undefined,
  },
  'agent-100': {
    top: 4, rows: [8, 7, 6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    eyes: [8, 19, 12], eye: round, mouth: [14, 21, neutral],
    surface: (x, y) => {
      if (y <= 10) return 'l';
      if (x >= 25 - Math.floor((y - 11) / 2)) return 'd';
    },
    accents: [[8, 7, ['www', 'ww.', 'w..']]],
  },
};

function rowContains(row, x) {
  if (row == null) return false;
  if (typeof row === 'number') return x >= row;
  if (typeof row[0] === 'number') return x >= row[0] && x <= row[1];
  return row.some(span => rowContains(span, x));
}

function drawPrimaryPortrait(art, avatar, design) {
  const { top, rows, lean, eyes: [leftEye, rightEye, eyeY], eye, mouth, cheeks = [], accents = [],
    surface, sideShadeStart = 9 } = design;
  const filled = (x, y) => x >= 0 && x < size && rowContains(rows[y - top], lean ? x : Math.min(x, size - x - 1));
  const shaded = (x, y) => (y >= size / 2 && !filled(x, y + (y >= 20 || x >= size / 2 ? 3 : 2))) ||
    (x >= size / 2 && y >= sideShadeStart && !filled(x + (y >= sideShadeStart + 4 ? 3 : 2), y));

  const accentsByCell = new Map();
  for (const [x, y, glyph] of accents) glyph.forEach((line, dy) => [...line].forEach((role, dx) => {
    if (role !== '.') accentsByCell.set((y + dy) * size + x + dx, role);
  }));

  return createPortrait32(art, avatar, {
    filled, shaded,
    surface: (x, y) => accentsByCell.get(y * size + x) ?? surface?.(x, y),
    colors: avatar.kind === 'flat' ? undefined : portraitPalette32(avatar.colors),
    parts: [
      ['cheeks', cheeks.map(([x, y]) => [x, y, ['pp']])],
      ['eye-left', [[leftEye, eyeY, eye]]],
      ['eye-right', [[rightEye, eyeY, eye]]],
      ['mouth', mouth ? [mouth] : []],
    ],
  });
}

export const primaryPortraits32 = new Map(
  Object.entries({ ...flatDesigns, ...seedDesigns }).map(([id, design]) =>
    [id, (art, avatar) => drawPrimaryPortrait(art, avatar, design)]),
);
