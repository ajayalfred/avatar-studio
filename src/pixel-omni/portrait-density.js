import { getFaceAnatomy } from './emotions.js';
import { pixelGridPaths } from './poses.js';
import { authoredPortraits32 } from './first-row-32.js';
import { primaryPortraits32 } from './primary-portraits-32.js';

export const PIXEL_DENSITIES = Object.freeze([16, 32, 48, 64]);

const portraits = new WeakMap();

function authoredPortrait32(avatar) {
  return avatar?.kind === 'flat'
    ? authoredPortraits32.get(avatar.id) ?? primaryPortraits32.get(avatar.id)
    : primaryPortraits32.get(avatar?.portraitSeed ?? avatar?.seed);
}

export function hasAuthoredPortrait32(avatar) {
  return Boolean(authoredPortrait32(avatar));
}

function paddedGrid(art, cells, overflow = []) {
  const grid = Array(art.tile * art.tile).fill('.');
  for (let y = 0; y < art.n; y++) {
    for (let x = 0; x < art.n; x++) {
      grid[(y + art.pad) * art.tile + x + art.pad] = cells[y * art.n + x];
    }
  }
  for (const { x, y, role } of overflow) grid[y * art.tile + x] = role;
  return grid;
}

function sampleAxis(index, pad, step, art) {
  const point = art.pad + (index - pad + 0.5) * step;
  // A sample exactly on a native cell edge takes the cell toward the center.
  // This keeps half-step densities symmetric on mirrored artwork.
  const edge = Math.round(point);
  const cell = Math.abs(edge - point) < 1e-8 ? edge - Number(edge > art.tile / 2) : Math.floor(point);
  return { cell, offset: point - cell - 0.5 };
}

function insetShadeMask(grid, size, fill, shade, outline) {
  const at = (x, y) => x < size && y < size ? grid[y * size + x] : '.';
  function bordersOutside(x, y, dx, dy) {
    // Walk over the existing inset shade to its outline. Only extend a run
    // that meets transparency, so internal ink and face details stay intact.
    while (at(x, y) === shade) { x += dx; y += dy; }
    if (at(x, y) !== outline) return false;
    while (at(x, y) === outline) { x += dx; y += dy; }
    return at(x, y) === '.';
  }
  return grid.map((role, index) => {
    if (role !== fill) return false;
    const x = index % size, y = Math.floor(index / size);
    return (y >= size / 2 && bordersOutside(x, y + 1, 0, 1)) ||
      (x >= size / 2 && y >= size / 3 && bordersOutside(x + 1, y, 1, 0));
  });
}

function createPortraitDensity(art, density, extendShade) {
  const step = art.n / density;
  const pad = Math.ceil(art.pad / step);
  const tile = density + 2 * pad;
  const origin = art.pad - pad * step;
  const body = art.layers?.find(layer => layer.id === 'body');
  const geometry = paddedGrid(art, body?.cells ?? art.cells, art.overflow);
  const axis = Array.from({ length: tile }, (_, index) => sampleAxis(index, pad, step, art));
  const samples = [];
  const roleAt = (x, y) => x >= 0 && y >= 0 && x < art.tile && y < art.tile ? geometry[y * art.tile + x] : '.';
  for (const { cell: y, offset: oy } of axis) {
    for (const { cell: x, offset: ox } of axis) {
      if (x < 0 || y < 0 || x >= art.tile || y >= art.tile) {
        samples.push(-1);
        continue;
      }
      const dx = Math.sign(ox), dy = Math.sign(oy);
      const center = roleAt(x, y), side = roleAt(x + dx, y);
      // Refine diagonal corners when two adjacent neighbors agree. Keep
      // straight runs and isolated tips, and borrow only existing colors.
      const corner = dx !== 0 && dy !== 0 && Math.abs(ox) + Math.abs(oy) >= 0.5 - 1e-8 &&
        side !== center && side === roleAt(x, y + dy) &&
        side !== roleAt(x - dx, y) && side !== roleAt(x, y - dy);
      samples.push(corner && side === '.' ? -1 : y * art.tile + (corner ? x + dx : x));
    }
  }

  const sampledRole = (grid, index) => index === -1 ? '.' : grid[index];
  const [fill, shade, outline] = body ? ['b', 'd', 'o'] : ['B', 'D', 'O'];
  const shadeMask = extendShade
    ? insetShadeMask(samples.map(index => sampledRole(geometry, index)), tile, fill, shade, outline)
    : undefined;
  const resample = grid => samples.map((index, position) => {
    const role = sampledRole(grid, index);
    return role === fill && shadeMask?.[position] ? shade : role;
  });
  const pathsFor = grid => pixelGridPaths(grid, tile);
  const sourceIndex = sample => {
    if (sample === -1) return -1;
    const x = sample % art.tile - art.pad, y = Math.floor(sample / art.tile) - art.pad;
    return x >= 0 && y >= 0 && x < art.n && y < art.n ? y * art.n + x : -1;
  };
  const interior = grid => Array.from({ length: density * density }, (_, index) =>
    grid[(Math.floor(index / density) + pad) * tile + index % density + pad]);
  const combined = resample(paddedGrid(art, art.cells, art.overflow));
  const layers = art.layers?.map(layer => {
    const grid = resample(paddedGrid(art, layer.cells, layer === body ? art.overflow : []));
    return { id: layer.id, cells: interior(grid), paths: pathsFor(grid) };
  });
  const overflow = combined.flatMap((role, index) => {
    const x = index % tile, y = Math.floor(index / tile);
    return role !== '.' && (x < pad || x >= tile - pad || y < pad || y >= tile - pad) ? [{ x, y, role }] : [];
  });
  // Active expressions edit this new working grid. Seeded eye membership is
  // inherited from the authored grid so fur and highlights remain distinct.
  let eyeGroups, eyeBaseCells;
  if (!layers) {
    const nativeIndices = interior(samples).map(sourceIndex);
    eyeBaseCells = interior(combined);
    eyeGroups = getFaceAnatomy(art).eyes.map(eye => {
      const original = new Set(eye.cells);
      return nativeIndices.flatMap((index, denseIndex) => {
        if (!original.has(index)) return [];
        eyeBaseCells[denseIndex] = eye.restore(index);
        return [denseIndex];
      });
    });
  }
  return {
    step, origin, tile, pad,
    transform: `translate(${origin} ${origin}) scale(${step})`,
    paths: layers ? undefined : pathsFor(combined),
    layers,
    artwork: { n: density, pad, tile, cells: interior(combined), layers, overflow, eyeGroups, eyeBaseCells,
      pixelScale: 1 / step, sourceSize: art.n },
    framePaths(frame) {
      const grid = Array(art.tile * art.tile).fill('.');
      for (const { x, y, role } of frame.pixels) grid[y * art.tile + x] = role;
      return pathsFor(resample(grid));
    },
  };
}

export function getPortraitDensity(art, density, avatar) {
  if (density === undefined) return undefined;
  if (!PIXEL_DENSITIES.includes(density)) throw new RangeError('Unsupported Pixel Omni pixel density.');
  if (density === art.n) return undefined;
  let variants = portraits.get(art);
  if (!variants) portraits.set(art, variants = new Map());
  const isFlat32 = density === 32 && avatar?.kind === 'flat';
  const isOtto = isFlat32 && avatar.id === 'starfish';
  const authored = density === 32 && art.n === 16 ? authoredPortrait32(avatar) : undefined;
  const key = authored || isOtto ? avatar.seed ?? avatar.id : density;
  if (!variants.has(key)) {
    const body = avatar?.portraitSeed ? { ...avatar, seed: avatar.portraitSeed } : avatar;
    variants.set(key, authored ? authored(art, body) : createPortraitDensity(art, density, density === 32 && !isOtto));
  }
  return variants.get(key);
}
