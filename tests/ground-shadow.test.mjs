import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
const { scene } = createRequire(import.meta.url)('../work/flat-avatar/check-auto-faces.cjs');

const shadow = avatar => Object.fromEntries(['cx', 'cy', 'rx', 'ry', 'opacity']
  .map(key => [key, Number(avatar.parts['ground-shadow'].attrs[key])]));
const idleY = avatar => Number(avatar.parts.character.attrs.transform.match(/translate\(200 ([^)]+)\)/)[1]);
function neutralScene(reduced = false) {
  const studio = scene(reduced);
  studio.window.flatAvatar.setExpression('neutral');
  studio.activate(); studio.step(0);
  return studio;
}

test('all 25 silhouettes float with equal clearance over the same fixed surface', () => {
  const studio = neutralScene();
  try {
    for (const avatar of studio.avatars) {
      const elevation = Number(avatar.parts.elevation.attrs.transform.match(/translate\(0 ([^)]+)\)/)[1]);
      const bottom = Math.max(...JSON.parse(avatar.dataset.points).map(point => point[1]));
      assert.equal(shadow(avatar).cy, 360, 'every box uses the same floor position');
      assert(Math.abs(360 - (elevation + 205 + bottom) - 64) < .001, 'every silhouette has the same visible gap');
    }
  } finally { studio.window.flatAvatar.destroy(); }
});

test('default playback visibly floats every avatar while automatic and named faces continue independently', () => {
  const studio = scene();
  try {
    studio.activate(); studio.step(0);
    const ranges = studio.avatars.map(() => ({ min: Infinity, max: -Infinity }));
    for (let time = 40; time <= 15000; time += 40) {
      studio.step(time);
      studio.avatars.forEach((avatar, index) => {
        const height = 205 - idleY(avatar);
        ranges[index].min = Math.min(ranges[index].min, height);
        ranges[index].max = Math.max(ranges[index].max, height);
      });
    }
    assert(ranges.every(({ min, max }) => (max - min) * 96 / 400 > 4.5), 'every default avatar has a visible, gentle floating range at 96px');
    assert(new Set(studio.faces()).size > 3, 'automatic facial cycling stays varied');
    studio.click('focused');
    const before = studio.avatars.map(idleY);
    for (let time = 15040; time <= 17400; time += 40) studio.step(time);
    assert(studio.avatars.filter((avatar, index) => Math.abs(idleY(avatar) - before[index]) > .1).length > 20, 'a named face keeps the cast floating');
    assert.equal(new Set(studio.avatars.map(avatar => avatar.parts.smile.attrs.d)).size, 1, 'named facial playback remains synchronized alongside independent blinks');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('idle bounce is subtle, independent, above ground and reflected in a stationary soft shadow', () => {
  const studio = neutralScene();
  try {
    const samples = studio.avatars.map(() => []);
    const floors = studio.avatars.map(avatar => shadow(avatar).cy);
    let cycleStart;
    for (let time = 40; time <= 12000; time += 40) {
      studio.step(time);
      studio.avatars.forEach((avatar, index) => {
        const height = 205 - idleY(avatar), ground = shadow(avatar);
        assert(height >= 0 && height <= 20, 'idle travel stays within a gentle 4.8px at the default 96px size');
        assert(avatar.parts.character.attrs.transform.endsWith('scale(1 1)'), 'idle never starts a gesture or squash');
        assert.equal(ground.cy, floors[index], 'the shadow stays on the invisible floor');
        samples[index].push({ height, ...ground });
      });
      if (time === 3000) cycleStart = studio.avatars.map(idleY);
      if (time === 6000) studio.avatars.forEach((avatar, index) => {
        assert(Math.abs(idleY(avatar) - cycleStart[index]) < .001, 'each avatar repeats its floating pose after exactly three seconds');
      });
    }
    assert(new Set(studio.avatars.map(idleY)).size > 20, 'the cast has independent floating phases');
    for (const frames of samples) {
      const low = frames.reduce((a, b) => a.height < b.height ? a : b);
      const high = frames.reduce((a, b) => a.height > b.height ? a : b);
      assert(high.height - low.height > 19.9, 'every avatar completes a full gentle floating cycle');
      assert(high.rx > low.rx && high.ry > low.ry && high.opacity < low.opacity, 'the penumbra spreads and fades with height');
    }
    assert.equal(studio.timers.size, 0, 'idle and shadows reuse the animation frame without extra timers');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('jump shadows widen in flight, tighten on landing and respond to grounded squash', () => {
  const studio = neutralScene();
  try {
    const rest = studio.avatars.map(shadow);
    studio.click('jump'); studio.step(216);
    const crouch = studio.avatars.map(shadow);
    studio.step(600);
    const peak = studio.avatars.map(shadow);
    studio.step(1032);
    const landing = studio.avatars.map(shadow);
    studio.step(1200);
    studio.avatars.forEach((avatar, index) => {
      assert(crouch[index].rx > rest[index].rx, 'grounded squash widens the contact footprint');
      assert(peak[index].rx > rest[index].rx && peak[index].ry > rest[index].ry);
      assert(peak[index].opacity < .6, 'a full jump casts a much lighter, more diffuse shadow');
      assert(landing[index].opacity > peak[index].opacity);
      assert.equal(peak[index].cy, rest[index].cy, 'the ground does not jump with the avatar');
      assert.deepEqual(shadow(avatar), rest[index], 'the shadow returns exactly at completion');
    });
  } finally { studio.window.flatAvatar.destroy(); }
});

test('shadows follow lateral travel and scale with a receding avatar', () => {
  const studio = neutralScene();
  try {
    const rest = studio.avatars.map(shadow);
    studio.click('shuffle'); studio.step(1536);
    studio.avatars.forEach((avatar, index) => {
      assert(shadow(avatar).cx > rest[index].cx + 85, 'the footprint follows sideways hops');
      assert.equal(shadow(avatar).cy, rest[index].cy);
    });
    studio.step(2400); studio.click('hop-return'); studio.step(4350);
    studio.avatars.forEach((avatar, index) => {
      assert(shadow(avatar).rx < rest[index].rx, 'a smaller receding body casts a smaller footprint');
      assert(shadow(avatar).opacity < rest[index].opacity);
    });
  } finally { studio.window.flatAvatar.destroy(); }
});

test('all gestures and tasks keep finite shadows and continuous interruption', () => {
  const studio = neutralScene();
  try {
    let now = 0;
    for (const name of ['enter-up', 'jump', 'bounce', 'lean', 'hop-return', 'shuffle', 'jump-spin', 'vertical-spin', 'building', 'reading', 'coding', 'tools', 'random']) {
      studio.click(name);
      const start = now;
      for (now = start; now <= start + 2600; now += 40) {
        studio.step(now);
        for (const avatar of studio.avatars) {
          const footprint = shadow(avatar);
          assert.equal(footprint.cy, 360, `${name} keeps the surface fixed`);
          assert(Object.values(footprint).every(Number.isFinite), `${name} has finite shadow geometry`);
          assert(footprint.rx > 0 && footprint.ry > 0 && footprint.opacity > 0 && footprint.opacity <= 1);
        }
      }
      now -= 40;
      const before = studio.avatars.map(shadow);
      studio.click('jump'); studio.step(now);
      assert.deepEqual(studio.avatars.map(shadow), before, `${name} preserves its shadow when interrupted`);
      now += 1200; studio.step(now);
    }
  } finally { studio.window.flatAvatar.destroy(); }
});

test('hiding, disabling, reduced motion and teardown leave a static ground shadow', () => {
  const studio = neutralScene();
  try {
    studio.click('jump'); studio.step(600); studio.hide();
    const rest = studio.avatars.map(shadow);
    assert.equal(studio.pending(), null);
    studio.step(10000); assert.deepEqual(studio.avatars.map(shadow), rest);
    studio.show(); studio.step(10000);
    assert.deepEqual(studio.avatars.map(shadow), rest, 'resume starts gently from rest');
    studio.deactivate(); assert.equal(studio.pending(), null);
    studio.activate(); studio.media.matches = true; studio.media.change(); studio.step(10000);
    const still = studio.avatars.map(shadow);
    studio.step(20000);
    assert.deepEqual(studio.avatars.map(shadow), still);
    assert(studio.avatars.every(avatar => idleY(avatar) === 205));
    assert.equal(studio.pending(), null, 'reduced motion needs no idle/shadow frame loop');
  } finally { studio.window.flatAvatar.destroy(); }
  assert.equal(studio.pending(), null); assert.equal(studio.timers.size, 0);
});
