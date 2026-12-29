import { fitPrimaryPortrait, portraitTransform } from './placement.js';
import { pixelGridPaths } from './poses.js';

export const PORTRAIT_32_SIZE = 32;
const paletteRoles = { b: 'B', d: 'D', l: 'L', o: 'O', i: 'E', w: 'W', p: 'P' };

// A rounded eye with the same upper-left glint on both sides of the face.
export const roundEye32 = [
  '..iii..',
  '.iwwii.',
  'iiwiiii',
  'iiiiiii',
  'iiiiiii',
  '.iiiii.',
  '..iii..',
];

export const focusedEye32 = ['iiiiiii', 'iiwwiii', ...roundEye32.slice(2)];
export const happyEye32 = ['.iii.', 'iiiii', 'i...i'];
export const neutralMouth32 = ['iiii', '.ii.'];

export function portraitPalette32(colors) {
  return {
    ...colors,
    ...Object.fromEntries(Object.entries(paletteRoles).map(([role, seedRole]) => [role, colors[role] ?? colors[seedRole]])),
  };
}

export function recolorPortrait32(avatar, donor, name = donor.name) {
  const palette = portraitPalette32(donor.colors);
  const colors = { ...avatar.colors };
  for (const [role, seedRole] of Object.entries(paletteRoles)) {
    colors[avatar.kind === 'flat' ? role : seedRole] = palette[role];
  }
  return {
    ...avatar,
    seed: `recolor:${avatar.seed}:${donor.seed}`,
    portraitSeed: avatar.seed,
    name,
    color: donor.color,
    background: donor.background,
    colors,
  };
}

export function resizeFaceGlyph(rows, width, height) {
  const sample = (index, length, source) => Math.floor((index + .5) * source / length);
  return Array.from({ length: height }, (_, y) => {
    const row = rows[sample(y, height, rows.length)];
    return Array.from({ length: width }, (_, x) => row[sample(x, width, row.length)]).join('');
  });
}

export function resizeRoundEye32(width, height) {
  return resizeFaceGlyph(roundEye32, width, height);
}

export function stampFaceGlyph(rows, left, top, ink, glint = ink) {
  return rows.flatMap((row, dy) => [...row].flatMap((cell, dx) =>
    cell === '.' ? [] : [{ x: left + dx, y: top + dy, role: cell === 'w' ? glint : ink }]));
}

export function createPortrait32(art, avatar, { filled, shaded, parts, surface, colors }) {
  const size = PORTRAIT_32_SIZE;
  const step = art.n / size, pad = art.pad / step, tile = size + 2 * pad;
  const body = Array.from({ length: size * size }, (_, i) => {
    const x = i % size, y = Math.floor(i / size);
    if (filled(x, y)) return surface?.(x, y) ?? (shaded(x, y) ? 'd' : 'b');
    return filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1) ? 'o' : '.';
  });
  function makeLayer(id, cells) {
    const padded = Array(tile * tile).fill('.');
    for (let i = 0; i < cells.length; i++)
      padded[(Math.floor(i / size) + pad) * tile + i % size + pad] = cells[i];
    return { id, cells, paths: pixelGridPaths(padded, tile) };
  }
  const cells = [...body];
  const layers = [makeLayer('body', body)];
  for (const [id, stamps] of parts) {
    const part = Array(size * size).fill('.');
    for (const [x, y, rows] of stamps) rows.forEach((row, dy) => {
      [...row].forEach((role, dx) => {
        const index = (y + dy) * size + x + dx;
        if (role !== '.' && body[index] && !['.', 'o'].includes(body[index])) part[index] = cells[index] = role;
      });
    });
    layers.push(makeLayer(id, part));
  }
  const artwork = fitPrimaryPortrait({ n: size, tile, pad, cells, layers, pixelScale: 1 / step, sourceSize: art.n,
    ...(colors && { colors }),
  }, avatar);
  const transform = `scale(${step})`;
  return {
    authored: true, artwork, layers, tile, pad, step, origin: 0, transform,
    portraitTransform: `${transform} ${portraitTransform(artwork)}`,
  };
}

export function portraitSeedHash(seed) {
  let hash = 1769247851;
  for (const character of seed) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  return Math.imul(hash ^ (hash >>> 16), 2246822519) >>> 0;
}
