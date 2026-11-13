import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { scene } = require('../work/flat-avatar/check-auto-faces.cjs');

function eyeHeight(avatar, side = 'left') {
  const outline = avatar.parts[`eye-${side}`].attrs.d.split('Z')[0];
  const ys = [...outline.matchAll(/[ML]([-.\d]+),([-.\d]+)/g)].map(match => Number(match[2]));
  return Math.max(...ys) - Math.min(...ys);
}

function recordBlinks(studio, start, end) {
  const starts = studio.avatars.map(() => []);
  const previous = studio.avatars.map(() => false);
  let mixedFrames = 0;
  for (let time = start; time <= end; time += 40) {
    studio.step(time);
    const closed = studio.avatars.map(avatar => eyeHeight(avatar) < 25);
    const count = closed.filter(Boolean).length;
    if (count > 0 && count < studio.avatars.length) mixedFrames++;
    closed.forEach((value, index) => {
      if (value && !previous[index]) starts[index].push(time);
      if (value) assert(eyeHeight(studio.avatars[index], 'right') < 30, 'both eyes blink together within each avatar');
      previous[index] = value;
    });
  }
  return { starts, mixedFrames };
}

test('avatars have independently randomized first blinks and subsequent intervals', () => {
  const studio = scene();
  try {
    studio.activate();
    // A shared Look keeps the face motion identical, isolating blink differences.
    studio.window.flatAvatar.play('look');
    const { starts, mixedFrames } = recordBlinks(studio, 0, 10000);
    assert(mixedFrames > 0, 'some avatars blink while others keep their eyes open');
    assert(starts.every(times => times.length >= 2), 'every avatar continues blinking');
    assert(new Set(starts.map(times => times[0])).size > 10, 'first blinks are staggered across the cast');
    assert(new Set(starts.map(times => JSON.stringify(times))).size > 20, 'avatars do not share a repeating blink timeline');
    const intervals = starts.flatMap(times => times.slice(1).map((time, index) => time - times[index]));
    assert(new Set(intervals).size > 5, 'later blink intervals are randomized too');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('manual faces and visibility resume preserve independent blink timing', () => {
  const studio = scene();
  try {
    studio.activate();
    studio.window.flatAvatar.express('focused');
    const manual = recordBlinks(studio, 0, 4400);
    assert(manual.starts.every(times => times.length > 0), 'every avatar blinks during a shared open-eye expression');
    assert(new Set(manual.starts.map(times => times[0])).size > 10, 'a named expression does not synchronize blinks');
    studio.hide();
    assert(studio.avatars.every(avatar => Math.abs(eyeHeight(avatar) - 50) < .01 && Math.abs(eyeHeight(avatar, 'right') - 50) < .01), 'hiding clears blinks while retaining the selected open-eye expression');
    studio.step(10000);
    studio.show();
    const resumed = recordBlinks(studio, 10000, 14400);
    assert(resumed.starts.every(times => times.length > 0));
    assert(new Set(resumed.starts.map(times => times[0])).size > 10, 'returning to the page staggers blinks again');
    assert.equal(studio.timers.size, 0, 'blinks use the shared RAF without per-avatar timeout accumulation');
  } finally { studio.window.flatAvatar.destroy(); }
});
