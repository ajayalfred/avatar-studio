import assert from 'node:assert/strict';
import test from 'node:test';
import { FLAT_PIXEL_AVATARS } from '../src/pixel-omni/flat-cast.js';
import { FLAT_GROUP_CRITTERS, FLAT_GROUP_CRITTER_SEEDS, OTHER_GROUP_CRITTER_SEEDS, collectionPixelIdentity } from '../src/pixel-omni/collections.js';
import { createPixelIdentity, getPixelArtwork, REPRESENTATIVE_SEEDS } from '../src/pixel-omni/generator.js';
import { createPixelIdentity as createPackagedIdentity } from '../packages/pixel/src/generator.js';
import { fitPrimaryPortrait } from '../src/pixel-omni/placement.js';
import accepted from './fixtures/pixel-optical-scales.json' with { type: 'json' };

const points = art => art.cells.flatMap((role, i) => role === '.' ? [] : [{
  x: i % art.n + art.pad, y: Math.floor(i / art.n) + art.pad,
}]).concat(art.overflow || []);
const spread = values => {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length) / mean;
};

test('primary portraits retain accepted optical sizes and center their complete silhouettes', async () => {
  const avatars = [...FLAT_PIXEL_AVATARS, ...await Promise.all(FLAT_GROUP_CRITTERS.map(async entry =>
    collectionPixelIdentity(await createPixelIdentity(entry.seed))))];
  const corrections = new Map();
  for (const detail of [16, 12, 8]) {
    const before = [], after = [];
    for (const avatar of avatars) {
      const original = getPixelArtwork(avatar, detail), snapshot = structuredClone(original);
      const fitted = fitPrimaryPortrait(original, avatar), { placement, ...art } = fitted;
      assert.deepEqual(art, snapshot, 'sizing never changes grids, faces, paths, overflow or palette roles');
      assert.deepEqual(original, snapshot, 'canonical cached artwork is not mutated');
      assert.deepEqual(fitPrimaryPortrait(fitted, avatar), fitted, 'reapplying optical sizing is idempotent');
      assert.equal(placement.scale, accepted.scales[avatar.seed][accepted.details.indexOf(detail)] *
        (avatar.seed === 'agent-52' ? 0.94 : 1), `${avatar.name}/${detail}: accepted height is preserved, including Stella's 6% reduction`);
      assert.equal(placement.widthScale, avatar.seed === 'flat:capsule' ? 1.08 : undefined,
        'Milo alone is 8% wider, with its accepted height unchanged');
      const pixels = points(art), ys = pixels.map(p => p.y);
      const oldScale = art.tile * 0.64 / (Math.max(...ys) + 1 - Math.min(...ys));
      if (detail === 16) corrections.set(avatar.name, placement.scale / oldScale);
      assert(placement.scale <= oldScale * 1.2 + 1e-9, 'optical corrections remain modest');
      before.push(pixels.length * oldScale ** 2 / art.tile ** 2);
      after.push(pixels.length * placement.scale ** 2 / art.tile ** 2);
      for (const axis of ['x', 'y']) {
        const axisScale = placement.scale * (axis === 'x' ? placement.widthScale ?? 1 : 1);
        const start = Math.min(...pixels.map(p => p[axis])) * axisScale + placement[axis];
        const end = (Math.max(...pixels.map(p => p[axis])) + 1) * axisScale + placement[axis];
        assert(Math.abs(start - (art.tile - end)) < 1e-9, `${avatar.name}/${detail}: visible outline has equal opposing insets`);
        for (const p of pixels) {
          const start = p[axis] * axisScale + placement[axis];
          assert(start >= art.tile * 0.09 - 1e-9 && start + axisScale <= art.tile * 0.91 + 1e-9,
            `${avatar.name}/${detail}: complete pixels and extremities retain a safety margin`);
        }
      }
    }
    assert(spread(after) < spread(before) * 0.6, `${detail}: visible area variation drops by at least 40%`);
  }
  assert(corrections.get('Rivet') > corrections.get('Hattie'), 'the narrow robot gains more size than the broad hippo');
  assert(corrections.get('Pomme') > corrections.get('Hattie'), 'the apple body gains size despite its tall stem');
});

test('thin appendages have less influence on body size while the complete outline stays centered', () => {
  const make = antenna => ({ n: 16, pad: 2, tile: 20, cells: Array.from({ length: 256 }, (_, i) => {
    const x = i % 16, y = Math.floor(i / 16);
    return (x >= 3 && x < 13 && y >= 5 && y < 15) || (antenna && x === 8 && y >= 2 && y < 5) ? 'b' : '.';
  }) });
  const body = fitPrimaryPortrait(make(false)), tipped = fitPrimaryPortrait(make(true));
  assert(tipped.placement.scale / body.placement.scale > 10 / 13 + 0.1,
    'a three-pixel antenna no longer shrinks the entire body to a common outer height');
  const top = 4 * tipped.placement.scale + tipped.placement.y;
  const bottom = 17 * tipped.placement.scale + tipped.placement.y;
  assert(Math.abs(top - (tipped.tile - bottom)) < 1e-9, 'antenna and body together have balanced top/bottom gaps');
  const empty = { n: 8, pad: 1, tile: 10, cells: Array(64).fill('.') };
  assert.equal(fitPrimaryPortrait(empty), empty, 'empty artwork needs no transform');
});

test('Other critters use the shared optical fit without changing their source artwork or seed mapping', async () => {
  const seeds = [...new Set([...REPRESENTATIVE_SEEDS, ...OTHER_GROUP_CRITTER_SEEDS])]
    .filter(seed => !FLAT_GROUP_CRITTER_SEEDS.has(seed));
  assert.equal(seeds.length, 50);
  for (const seed of [...seeds, 'hello']) {
    const original = await createPixelIdentity(seed), { frames, ...identity } = await createPackagedIdentity(seed);
    assert.deepEqual(identity, original, `${seed}: species, palette and seed identity remain exact`);
    for (const detail of [16, 12, 8]) {
      const { placement, ...raw } = frames[detail];
      assert.deepEqual(raw, getPixelArtwork(original, detail), `${seed}/${detail}: pixels and padding remain exact`);
      assert.deepEqual(frames[detail], fitPrimaryPortrait(raw, identity), 'both groups use the same optical sizing rule');
      const pixels = points(raw);
      for (const axis of ['x', 'y']) {
        const start = Math.min(...pixels.map(p => p[axis])) * placement.scale + placement[axis];
        const end = (Math.max(...pixels.map(p => p[axis])) + 1) * placement.scale + placement[axis];
        assert(Math.abs(start - (raw.tile - end)) < 1e-9, `${seed}/${detail}: equal opposing insets`);
        assert(start >= raw.tile * 0.09 - 1e-9 && end <= raw.tile * 0.91 + 1e-9,
          `${seed}/${detail}: even long tails and antennae retain their safety margin`);
      }
    }
  }
});
