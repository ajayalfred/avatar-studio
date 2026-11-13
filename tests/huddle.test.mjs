import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHuddleGroups, getHuddleTargets, createHuddleLayout } from '../src/avatar/huddle.js';

const catalog = JSON.parse(readFileSync(new URL('../src/avatar/catalog.generated.json', import.meta.url)));
const palette = catalog.avatars.map(avatar => avatar.color);
function seededRandom(seed) {
  return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
}

test('Huddle includes every avatar once in ten singles, three pairs and three trios', () => {
  const random = seededRandom(41);
  const groups = createHuddleGroups(palette, random);
  assert.deepEqual(groups.flat().toSorted((a, b) => a - b), Array.from({ length: 25 }, (_, i) => i));
  assert.equal(groups.filter(group => group.length === 1).length, 10);
  assert.equal(groups.filter(group => group.length === 2).length, 3);
  assert.equal(groups.filter(group => group.length === 3).length, 3);
  assert.notDeepEqual(createHuddleGroups(palette, random), groups, 'a new huddle changes the companions');
});

test('different cast sizes keep mostly solo rows and never leave anyone out', () => {
  for (const count of [2, 3, 4, 5, 7, 8, 10, 24, 26, 31]) {
    const colors = Array.from({ length: count }, (_, index) => palette[index % palette.length]);
    const groups = createHuddleGroups(colors, seededRandom(count));
    assert(groups.every(group => group.length >= 1 && group.length <= 3), `cast of ${count} uses groups of one to three`);
    assert(groups.filter(group => group.length === 1).length > groups.length / 2, 'most rows are singles');
    assert.deepEqual(groups.flat().toSorted((a, b) => a - b), Array.from({ length: count }, (_, index) => index));
  }
});

test('color-aware shuffles separate duplicate colors and keep the original palette intact', () => {
  const original = palette.slice();
  for (let seed = 1; seed <= 12; seed++) {
    const groups = createHuddleGroups(palette, seededRandom(seed));
    for (const group of groups) {
      assert.equal(new Set(group.map(index => palette[index])).size, group.length, 'same-colored avatars have different companions');
    }
  }
  assert.deepEqual(palette, original, 'grouping never recolors the avatars');
});

test('near-identical colors group with a contrasting companion instead of merging together', () => {
  const colors = Array.from({ length: 25 }, (_, index) => ['#ED50A2', '#EB4EA0', '#71C6C1', '#6FC4BF'][index % 4]);
  for (let seed = 1; seed <= 6; seed++) {
    const groups = createHuddleGroups(colors, seededRandom(seed));
    assert(groups.filter(group => group.length > 1).every(group => {
      const pinks = group.filter(index => index % 4 < 2).length;
      return pinks > 0 && pinks < group.length;
    }), 'each pair or trio balances pink with teal');
  }
  assert.deepEqual(createHuddleGroups([], seededRandom(1)), []);
  assert.deepEqual(createHuddleGroups(['#ED50A2'], seededRandom(1)), [[0]]);
});

test('when similar colors share a trio, the contrasting avatar takes the large back-center position', () => {
  const colors = Array.from({ length: 25 }, (_, index) => index < 19 ? '#ED50A2' : '#71C6C1');
  const trios = createHuddleGroups(colors, seededRandom(17)).filter(group => group.length === 3);
  assert.equal(trios.length, 3);
  for (const group of trios) {
    assert(group[1] >= 19, 'teal sits behind the two smaller pink avatars');
    assert(group[0] < 19 && group[2] < 19);
  }
});

test('every trio forms the same pyramid with one large back avatar and two equal smaller front avatars', () => {
  const groups = [[0, 1, 2], [3, 4, 5]];
  const size = 96;
  const { targets } = getHuddleTargets(groups, 760, size, size);
  groups.forEach(([left, back, right]) => {
    const [a, b, c] = [targets[left], targets[back], targets[right]];
    assert.equal(b.scale, 1.12, 'back avatar is slightly larger than the selected size');
    assert.equal(a.scale, .72);
    assert.equal(a.scale, c.scale, 'both front avatars have the same smaller size');
    assert.equal(a.y, c.y, 'front avatars form a level base');
    const center = point => point.x + point.scale * size / 2;
    assert(center(a) < center(b) && center(b) < center(c));
    assert(Math.abs(center(b) - (center(a) + center(c)) / 2) < .001, 'large avatar is centered behind the pair');
    assert(b.y < a.y, 'large avatar rises above the front pair');
    assert(b.depth < a.depth && b.depth < c.depth, 'both smaller avatars always layer in front');
    const overlapHeight = Math.min(b.y + b.scale * size, a.y + a.scale * size) - a.y;
    assert(overlapHeight > a.scale * size / 2, 'front avatars overlap more than half their canvas height with the back avatar');
    assert(a.x + a.scale * size > c.x, 'the front pair also overlap each other');
  });
});

test('rows fit each group with exactly 12px above and below at every supported size and width', () => {
  const groups = createHuddleGroups(palette, seededRandom(41));
  const small = getHuddleTargets(groups, 360, 48, 48);
  assert.equal(small.rows[groups.findIndex(group => group.length === 1)].height, 72, '48px singles use 72px rows');
  for (const width of [260, 366, 760, 1120]) {
    for (const size of [40, 48, 64, 80, 96, 112, 128, 144, 160]) {
      const cardWidth = size;
      const { targets, rows, height } = getHuddleTargets(groups, width, size, cardWidth);
      assert.equal(targets.length, 25);
      assert.equal(rows.length, groups.length, 'every group has its own list row');
      assert.equal(height, rows.at(-1).top + rows.at(-1).height);
      targets.forEach(target => {
        assert(Number.isFinite(target.x + target.y + target.tilt + target.scale));
        assert(target.x >= -.001 && target.x + cardWidth * target.scale <= width + .001, 'scaled cards fit the available width');
        assert(target.y >= 0 && target.y + size * target.scale <= height, 'each complete avatar fits vertically');
      });
      groups.forEach((group, index) => {
        const points = group.map(avatar => targets[avatar]);
        if (group.length < 3) assert(points.every(point => point.scale === 1), 'singles and pairs retain their size');
        const left = Math.min(...points.map(point => point.x));
        assert(Math.abs(left - 16) < .001, 'singles, pairs and trios share a 16px left inset');
        const top = Math.min(...points.map(point => point.y));
        const bottom = Math.max(...points.map(point => point.y + size * point.scale));
        const row = rows[index];
        assert(Math.abs(top - row.top - 12) < .001, 'each group has 12px above its canvas bounds');
        assert(Math.abs(row.top + row.height - bottom - 12) < .001, 'each group has 12px below its canvas bounds');
        if (index > 0) assert.equal(row.top, rows[index - 1].top + rows[index - 1].height, 'rows are consecutive');
      });
    }
  }
});

function scene(reduced = false, random = () => .4) {
  const original = new Map(['window', 'ResizeObserver', 'requestAnimationFrame', 'cancelAnimationFrame'].map(key => [key, globalThis[key]]));
  const listeners = new Map(), motionListeners = new Map(), frames = new Map(), created = [];
  const style = () => ({ setProperty(key, value) { this[key] = value; }, removeProperty(key) { delete this[key]; if (key === 'z-index') delete this.zIndex; } });
  const root = { dataset: {}, style: style(), top: 72, getBoundingClientRect() { return { top: this.top }; } }, stage = { offsetWidth: 96 }, viewport = { scrollTop: 0 };
  const cards = Array.from({ length: 25 }, (_, index) => ({
    style: style(), dataset: { avatarColor: palette[index] }, offsetWidth: 96,
    querySelector: () => stage,
    getBoundingClientRect() {
      if (this.presentation) return this.presentation;
      if (root.dataset.huddled === 'true') {
        const coordinates = this.style.transform.match(/translate3d\(([-.\d]+)px, ([-.\d]+)px/);
        const scale = Number(this.style.transform.match(/scale\(([-.\d]+)\)/)?.[1] || 1);
        return { left: Number(coordinates?.[1] || 0), top: Number(coordinates?.[2] || 0), width: this.offsetWidth * scale };
      }
      return { left: index % 7 * 136, top: Math.floor(index / 7) * 155, width: this.offsetWidth };
    },
    animate(keyframes) {
      const card = this;
      const animation = { card, keyframes, cancelled: false, cancel() { this.cancelled = true; delete card.presentation; } };
      created.push(animation); return animation;
    },
  }));
  const grid = { style: style(), clientWidth: 912, querySelectorAll: () => cards };
  root.querySelector = selector => selector === '.flat-avatar-viewport' ? viewport : grid;
  globalThis.window = {
    innerHeight: 900, scrollY: 0,
    matchMedia: () => ({ matches: reduced, addEventListener: (key, cb) => motionListeners.set(key, cb), removeEventListener: key => motionListeners.delete(key) }),
    addEventListener: (key, cb) => listeners.set(key, cb), removeEventListener: key => listeners.delete(key),
  };
  let observer;
  globalThis.ResizeObserver = class {
    constructor(callback) { this.callback = callback; observer = this; }
    observe() {} disconnect() { this.disconnected = true; }
  };
  globalThis.requestAnimationFrame = callback => { const id = frames.size + 1; frames.set(id, callback); return id; };
  globalThis.cancelAnimationFrame = id => frames.delete(id);
  const layout = createHuddleLayout(root, { random });
  return { layout, root, cards, grid, stage, viewport, created, listeners, motionListeners, frames,
    resize() { observer.callback(); const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback()); },
    get observer() { return observer; },
    restore() { layout.destroy(); for (const [key, value] of original) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; } },
  };
}

test('the fixed pyramid survives size changes, narrow viewports and fresh huddles', () => {
  const studio = scene(false, seededRandom(41));
  function assertPyramids() {
    const groups = Map.groupBy(studio.cards, card => card.dataset.huddleGroup);
    const trios = [...groups.values()].filter(group => group.length === 3);
    assert.equal(trios.length, 3);
    trios.forEach(group => {
      const large = group.filter(card => card.style.transform.endsWith('scale(1.12)'));
      const small = group.filter(card => card.style.transform.endsWith('scale(0.72)'));
      assert.equal(large.length, 1);
      assert.equal(small.length, 2);
      const back = large[0].getBoundingClientRect();
      const front = small.map(card => card.getBoundingClientRect()).sort((a, b) => a.left - b.left);
      assert.equal(front[0].top, front[1].top);
      assert(back.top < front[0].top);
      assert(Math.abs(back.left + back.width / 2 - (front[0].left + front[1].left + front[0].width) / 2) < .001);
      assert(small.every(card => Number(card.style.zIndex) > Number(large[0].style.zIndex)));
    });
  }
  try {
    studio.layout.setEnabled(true);
    assert.equal(studio.root.style['--huddle-height'], '816px', 'Huddle fills the viewport below the tabs and reserves bottom padding');
    assertPyramids();
    studio.grid.clientWidth = 260;
    studio.stage.offsetWidth = 160;
    studio.cards.forEach(card => { card.offsetWidth = 160; });
    studio.resize();
    assertPyramids();
    for (let attempt = 0; attempt < 6; attempt++) {
      studio.layout.setEnabled(false);
      studio.layout.setEnabled(true);
      assertPyramids();
    }
  } finally { studio.restore(); }
});

test('trio scaling eases in, reverses from its displayed scale and restores full size outside Huddle', () => {
  const studio = scene();
  try {
    studio.layout.setEnabled(true);
    const card = studio.cards.find(item => item.style.transform.endsWith('scale(0.72)'));
    const entry = studio.created.find(animation => animation.card === card);
    assert(entry.keyframes[0].transform.endsWith('scale(1)'));
    assert(entry.keyframes[1].transform.endsWith('scale(0.72)'));
    card.presentation = { left: 120, top: 200, width: card.offsetWidth * .86 };
    studio.layout.setEnabled(false);
    const exit = studio.created.findLast(animation => animation.card === card);
    assert(entry.cancelled, 'interrupted entry is cancelled');
    const rest = card.getBoundingClientRect();
    assert.equal(exit.keyframes[0].transform, `translate3d(${120 - rest.left}px, ${200 - rest.top}px, 0) scale(0.86)`);
    assert.equal(exit.keyframes[1].transform, 'translate3d(0px, 0px, 0) scale(1)');
    assert.equal(card.style.transform, undefined, 'no scale remains on the regular grid');
  } finally { studio.restore(); }
});

test('the first huddle uses its sidebar width and scroll position resets only when toggled', () => {
  const studio = scene();
  try {
    let sidebarWidth = 320;
    Object.defineProperty(studio.grid, 'clientWidth', { get: () => studio.root.dataset.huddled === 'true' ? sidebarWidth : 912 });
    studio.layout.setEnabled(true);
    assert(studio.cards.every(card => {
      const [, x] = card.style.transform.match(/translate3d\(([-.\d]+)px/);
      return Number(x) >= 0 && Number(x) + card.offsetWidth <= sidebarWidth;
    }), 'initial targets fit the narrower sidebar immediately');
    assert.match(studio.grid.style['--huddle-dividers'], /^linear-gradient\(/, 'dividers follow the individual row boundaries');
    studio.viewport.scrollTop = 250;
    sidebarWidth = 280;
    studio.resize();
    assert.equal(studio.viewport.scrollTop, 250, 'resizing preserves the reading position');
    globalThis.window.innerHeight = 1100;
    studio.root.top = 100;
    studio.resize();
    assert.equal(studio.root.style['--huddle-height'], '988px', 'viewport height and header changes resize the scroll container');
    globalThis.window.scrollY = 200;
    studio.root.top = -100;
    studio.resize();
    assert.equal(studio.root.style['--huddle-height'], '988px', 'page scrolling does not inflate the container height');
    studio.layout.setEnabled(false);
    assert.equal(studio.viewport.scrollTop, 0, 'returning to the grid starts at the top');
    assert.equal(studio.grid.style['--huddle-dividers'], undefined, 'list dividers are removed outside Huddle');
    assert.equal(studio.root.style['--huddle-height'], undefined, 'the regular grid returns to its natural height');
    studio.layout.setEnabled(true);
    assert.equal(studio.viewport.scrollTop, 0, 'a new huddle starts at the first group');
  } finally { studio.restore(); }
});

test('toggle, resize and rapid interruption preserve the same cards; teardown removes all layout work', () => {
  const studio = scene();
  try {
    const identities = studio.cards.slice();
    studio.layout.setEnabled(true);
    assert.equal(studio.root.dataset.huddled, 'true');
    const membership = studio.cards.map(card => card.dataset.huddleGroup);
    assert.equal(new Set(membership).size, 16);
    studio.grid.clientWidth = 366; studio.stage.offsetWidth = 160;
    studio.resize();
    assert.deepEqual(studio.cards.map(card => card.dataset.huddleGroup), membership, 'resizing keeps the groups together');
    studio.layout.setEnabled(false);
    assert.equal(studio.root.dataset.huddled, 'false');
    assert(studio.cards.every(card => card.style.transform === undefined && card.dataset.huddleGroup === undefined));
    studio.layout.setEnabled(true); studio.layout.setEnabled(false); studio.layout.setEnabled(true);
    assert.deepEqual(studio.cards, identities, 'no SVG card is replaced or reparented');
    studio.layout.destroy();
    assert.equal(studio.listeners.size + studio.motionListeners.size + studio.frames.size, 0);
    assert(studio.observer.disconnected);
    assert(studio.created.every(animation => animation.cancelled));
    assert.equal(studio.root.dataset.huddled, undefined);
  } finally { studio.restore(); }
});

test('reduced motion still toggles groups without travel animation', () => {
  const studio = scene(true);
  try {
    studio.layout.setEnabled(true);
    assert.equal(studio.root.dataset.huddled, 'true');
    assert.equal(studio.created.length, 0);
    studio.layout.setEnabled(false);
    assert.equal(studio.created.length, 0);
  } finally { studio.restore(); }
});
