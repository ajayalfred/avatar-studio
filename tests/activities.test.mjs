import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
const { scene } = createRequire(import.meta.url)('../work/flat-avatar/check-auto-faces.cjs');
const props = {building:'building-prop', reading:'reading-page', coding:'coding-prop', tools:'tools-prop'};
const button = (studio, name) => studio.activities.find(item => item.dataset.flatActivity === name);
const visible = (studio, name) => studio.avatars.every(avatar => avatar.parts[props[name]].attrs.display === 'inline');
const hidden = studio => studio.avatars.every(avatar => Object.values(props).every(part => avatar.parts[part].attrs.display === 'none'));
const undrawn = (avatar, i) => {
  const line = avatar.parts[`blueprint-line-${i}`].attrs;
  return Number(line['stroke-dashoffset']) / Number(line['stroke-dasharray']);
};

test('Planning draws a blueprint in stages, inspects it, and begins a fresh plan on the next loop', () => {
  const studio = scene();
  try {
    studio.activate(); studio.step(400);
    assert(hidden(studio), 'automatic faces have no task props');
    studio.click('building'); studio.step(2000);
    assert(visible(studio, 'building'));
    studio.avatars.forEach(avatar => {
      assert([0,1,2,3].some(i => undrawn(avatar, i) > 0 && undrawn(avatar, i) < 1), 'the outer plan draws progressively');
      assert([4,5,6,7,8,9,10].every(i => undrawn(avatar, i) === 1), 'interior and dimensions wait for the outline');
      assert.equal(avatar.parts['blueprint-check'], undefined, 'the blueprint has no checkmark');
    });
    for (const [progress, activeLine] of [[.39,4], [.46,5], [.49,6], [.54,7]]) {
      studio.step(400 + 7200 * progress);
      for (const avatar of studio.avatars) {
        const remaining = Array.from({length:11}, (_, i) => undrawn(avatar, i));
        assert(remaining[activeLine] > 0 && remaining[activeLine] < 1, 'each interior segment gets its own drawing turn');
        assert(remaining.slice(0, activeLine).every(value => value === 0), 'earlier lines finish before this segment starts');
        assert(remaining.slice(activeLine + 1).every(value => value === 1), 'later lines stay undrawn instead of completing together');
      }
    }
    studio.step(4700);
    assert(studio.avatars.every(avatar => [4,5,6,7].every(i => undrawn(avatar, i) === 0) && [8,9,10].every(i => undrawn(avatar, i) === 1)), 'partitions finish before dimension lines begin');
    studio.step(6300);
    assert(studio.avatars.every(avatar => Array.from({length:11}, (_, i) => undrawn(avatar, i)).every(value => value === 0)), 'the finished plan holds during inspection');
    studio.step(9000);
    assert.equal(button(studio, 'building').attrs['aria-pressed'], 'true');
    assert(visible(studio, 'building'), 'Planning is an ongoing task, not a five-second emotion');
    assert(studio.avatars.every(avatar => undrawn(avatar, 3) > 0 && undrawn(avatar, 4) === 1), 'the next loop starts a fresh drawing');
    studio.click('building'); studio.step(9400);
    assert(hidden(studio));
  } finally { studio.window.flatAvatar.destroy(); }
});

test('Writing code types in bursts, pauses to ponder, then adds more lines and moves its cursor', () => {
  const studio = scene();
  try {
    studio.activate(); studio.click('coding'); studio.step(1178);
    assert(visible(studio, 'coding'));
    const before = studio.avatars.map(avatar => avatar.parts['code-line-0'].attrs.d);
    const cursor = studio.avatars[0].parts['code-cursor'].attrs.d;
    studio.step(1674);
    assert.deepEqual(studio.avatars.map(avatar => avatar.parts['code-line-0'].attrs.d), before, 'text holds during the pondering pause');
    studio.step(5000);
    assert(studio.avatars.every(avatar => [0,1,2].every(i => Number(avatar.parts[`code-line-${i}`].attrs.opacity) > 0)), 'three lines appear in the editor');
    assert.notEqual(studio.avatars[0].parts['code-cursor'].attrs.d, cursor, 'the cursor follows the current line');
    studio.step(7600);
    assert.equal(button(studio, 'coding').attrs['aria-pressed'], 'true');
    assert.equal(studio.timers.size, 0, 'typing uses the controller RAF');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('Using tools rotates slowly at a constant speed, pauses for inspection, then resumes at the same speed', () => {
  const studio = scene();
  const angles = () => studio.avatars.map(avatar => Number(avatar.parts['tool-gear'].attrs.transform.match(/rotate\(([-.\d]+)/)[1]));
  try {
    studio.activate(); studio.click('tools');
    for (const [time, expected] of [[570,25], [1140,50], [1710,75], [2280,100]]) {
      studio.step(time);
      assert(angles().every(angle => Math.abs(angle - expected) < 1e-6), 'equal processing intervals advance by the same small angle, without acceleration bursts');
    }
    assert(visible(studio, 'tools'));
    studio.step(3420);
    const wait = studio.avatars.map(avatar => avatar.parts.smile.attrs.d);
    const held = studio.avatars.map(avatar => avatar.parts['tool-gear'].attrs.transform);
    studio.step(3700);
    assert.deepEqual(studio.avatars.map(avatar => avatar.parts['tool-gear'].attrs.transform), held, 'the gear stays still during inspection');
    studio.step(4674);
    assert(studio.avatars.every((avatar, index) => avatar.parts.smile.attrs.d !== wait[index]), 'the face returns to processing after inspection');
    assert(studio.avatars.every((avatar, index) => avatar.parts['tool-gear'].attrs.transform !== held[index]), 'the gear resumes rotating');
    for (const [time, expected] of [[4902,145], [5472,170]]) {
      studio.step(time);
      assert(angles().every(angle => Math.abs(angle - expected) < 1e-6), 'resumed processing keeps the same slow angular speed');
    }
    studio.step(5700);
    assert(angles().every(angle => angle === 0), 'the eight-fold symmetric gear joins the next loop after a half-turn');
    studio.step(6270);
    assert(angles().every(angle => Math.abs(angle - 25) < 1e-6), 'the next loop keeps the same processing speed');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('task switches preserve the displayed face, select one control, and fade away the outgoing prop', () => {
  const studio = scene();
  try {
    studio.activate(); studio.step(400);
    let time = 400;
    for (const name of Object.keys(props)) {
      const before = studio.faces(), bodies = studio.bodies();
      studio.click(name); studio.step(time);
      assert.deepEqual(studio.faces(), before, 'switching begins at the current face');
      assert.deepEqual(studio.bodies(), bodies, 'the body pitch survives the task handoff');
      assert.deepEqual(studio.activities.filter(item => item.attrs['aria-pressed'] === 'true').map(item => item.dataset.flatActivity), [name]);
      time += 1000; studio.step(time);
      assert(visible(studio, name));
      assert(studio.avatars.every(avatar => Object.entries(props).filter(([other]) => other !== name).every(([, part]) => avatar.parts[part].attrs.display === 'none')), 'only the selected artifact remains after the handoff');
    }
    studio.click('happy'); studio.step(time + 500);
    assert(hidden(studio), 'a named facial action releases every task');
    assert(studio.activities.every(item => item.attrs['aria-pressed'] === 'false'));
  } finally { studio.window.flatAvatar.destroy(); }
});

test('every task suspends with the page and remains static with reduced motion', () => {
  for (const name of Object.keys(props)) {
    const normal = scene();
    try {
      normal.activate(); normal.click(name); normal.step(1000); normal.hide();
      assert(hidden(normal)); assert.equal(normal.pending(), null);
      normal.step(10000); normal.show(); normal.step(11000);
      assert(visible(normal, name));
    } finally { normal.window.flatAvatar.destroy(); }
    assert(hidden(normal)); assert.equal(normal.pending(), null); assert.equal(normal.timers.size, 0);
    const reduced = scene(true);
    try {
      reduced.activate(); reduced.click(name); reduced.step(1000);
      assert(visible(reduced, name));
      const faces = reduced.faces(), prop = reduced.avatars.map(avatar => JSON.stringify(avatar.parts[props[name]].attrs));
      assert.equal(reduced.pending(), null);
      reduced.step(10000);
      assert.deepEqual(reduced.faces(), faces);
      assert.deepEqual(reduced.avatars.map(avatar => JSON.stringify(avatar.parts[props[name]].attrs)), prop);
      reduced.click(name); reduced.step(10400); assert(hidden(reduced));
    } finally { reduced.window.flatAvatar.destroy(); }
  }
});

test('Random mixes all four tasks with gestures, completes each task once, and preserves manual facial mode', () => {
  const studio = scene();
  try {
    studio.activate(); studio.click('focused'); studio.step(6000);
    studio.click('random'); studio.step(6400);
    for (const part of Object.values(props)) {
      const count = studio.avatars.filter(avatar => avatar.parts[part].attrs.display === 'inline').length;
      assert(count >= 2 && count <= 3, 'the shuffled bag gives every task a share of the cast');
    }
    assert(studio.avatars.some(avatar => Object.values(props).every(part => avatar.parts[part].attrs.display === 'none')), 'other avatars receive gestures');
    assert(studio.activities.every(item => item.attrs['aria-pressed'] === 'false'), 'mixed Random does not select a shared task');
    studio.step(12200);
    assert(studio.avatars.every(avatar => avatar.parts['tools-prop'].attrs.display === 'none'), 'the shorter gear task completes independently');
    assert(studio.avatars.some(avatar => avatar.parts['building-prop'].attrs.display === 'inline'), 'Planning is still finishing its longer cycle');
    studio.step(14000);
    assert(hidden(studio), 'every task fades away after one cycle');
    assert(studio.faces().every((face,i) => face === studio.rest[i]), 'a manual facial session returns to its resting face');
    studio.step(20000);
    assert(hidden(studio), 'Random does not restart completed tasks');
    assert(studio.faces().every((face,i) => face === studio.rest[i]), 'Random never re-enables automatic facial cycling in a manual session');
    assert.equal(studio.timers.size, 0, 'Random tasks share the existing animation clock');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('mixed Random handoffs preserve faces and bodies, and shared actions release every local task', () => {
  const studio = scene();
  try {
    studio.activate(); studio.click('random'); studio.step(400);
    const faces = studio.faces(), bodies = studio.bodies();
    const transforms = studio.avatars.map(avatar => avatar.parts.character.attrs.transform);
    studio.click('random'); studio.step(400);
    assert(studio.faces().every((face,i) => face === faces[i]), 'reshuffling preserves the current faces');
    assert(studio.bodies().every((body,i) => body === bodies[i]), 'reshuffling preserves current body contours');
    assert.deepEqual(studio.avatars.map(avatar => avatar.parts.character.attrs.transform), transforms, 'reshuffling preserves current positions');
    studio.step(800);
    const before = studio.faces(), beforeBodies = studio.bodies();
    studio.click('reading'); studio.step(800);
    assert(studio.faces().every((face,i) => face === before[i]), 'a shared task starts from each local face');
    assert(studio.bodies().every((body,i) => body === beforeBodies[i]), 'a shared task retains each current body turn');
    studio.step(1600);
    assert(visible(studio, 'reading'));
    assert(studio.avatars.every(avatar => ['building-prop','coding-prop','tools-prop'].every(part => avatar.parts[part].attrs.display === 'none')));
    studio.click('happy'); studio.step(2100);
    assert(hidden(studio), 'a named face releases all shared and local props');
    studio.click('random'); studio.step(2500);
    studio.click('jump'); studio.step(3700);
    assert(hidden(studio), 'a shared gesture releases every random task');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('random tasks cancel on hide and stay static with reduced motion', () => {
  for (const reduced of [false, true]) {
    const studio = scene(reduced);
    try {
      studio.activate(); studio.click('random'); studio.step(500);
      assert(!hidden(studio), 'Random includes task props in both motion preferences');
      if (reduced) {
        const faces = studio.faces();
        assert.equal(studio.pending(), null, 'reduced motion does not run a continuing task clock');
        studio.step(10000);
        assert.deepEqual(studio.faces(), faces);
      }
      studio.hide();
      assert(hidden(studio)); assert.equal(studio.pending(), null);
      studio.step(11000); studio.show(); studio.step(11500);
      assert(hidden(studio), 'one-shot Random tasks do not restart when the page returns');
    } finally { studio.window.flatAvatar.destroy(); }
    assert.equal(studio.timers.size, 0);
  }
});
