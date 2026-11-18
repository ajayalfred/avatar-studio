import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
const { scene } = createRequire(import.meta.url)('../work/flat-avatar/check-auto-faces.cjs');

function hatPose(avatar) {
  const hat = avatar.parts['santa-hat'];
  const match = hat.attrs.transform.match(/^translate\(([-.\d]+) ([-.\d]+)\) scale\(([-.\d]+)\)$/);
  assert(match, 'the crown attachment has a finite position and scale');
  return { x: Number(match[1]), y: Number(match[2]), scale: Number(match[3]), opacity: Number(hat.attrs.opacity) };
}

test('the standalone costume toggle preserves faces, tasks, floating poses and selection across hiding', () => {
  const studio = scene();
  try {
    studio.activate(); studio.step(400);
    assert.equal(studio.costumes[0].attrs['aria-pressed'], 'false');
    assert.equal(studio.demo.dataset.costume, undefined);
    studio.click('reading'); studio.step(1000);
    const faces = studio.faces(), bodies = studio.bodies();
    const positions = studio.avatars.map(avatar => avatar.parts.character.attrs.transform);
    const timers = studio.timers.size;
    studio.click('santa-hat');
    assert.equal(studio.demo.dataset.costume, 'santa-hat');
    assert.equal(studio.costumes[0].attrs['aria-pressed'], 'true');
    assert.deepEqual(studio.faces(), faces); assert.deepEqual(studio.bodies(), bodies);
    assert.deepEqual(studio.avatars.map(avatar => avatar.parts.character.attrs.transform), positions);
    assert.equal(studio.timers.size, timers, 'costumes add no timers');
    assert.equal(studio.window.flatAvatar.getState().activity, 'reading');
    studio.hide(); studio.show(); studio.step(1600);
    assert.equal(studio.demo.dataset.costume, 'santa-hat');
    studio.click('jump'); studio.step(2200);
    assert.equal(studio.demo.dataset.costume, 'santa-hat', 'body actions retain the costume');
    studio.click('santa-hat');
    assert.equal(studio.demo.dataset.costume, undefined);
    assert.equal(studio.costumes[0].attrs['aria-pressed'], 'false');
  } finally { studio.window.flatAvatar.destroy(); }
  assert.equal(studio.costumes[0].events.click, undefined, 'teardown removes costume control listeners');
});

test('Santa hats fit every crown, follow projected turns and fade in during the liquid entrance', () => {
  const studio = scene();
  try {
    studio.window.flatAvatar.setExpression('neutral'); studio.activate(); studio.step(0);
    studio.click('santa-hat');
    const rest = studio.avatars.map(hatPose);
    studio.avatars.forEach((avatar, index) => {
      const points = JSON.parse(avatar.dataset.points);
      const top = Math.min(...points.map(point => point[1]));
      const pose = rest[index];
      if (avatar.dataset.flatAvatar === 'starfish') {
        const brimBottom = pose.y + 20 * pose.scale;
        assert(brimBottom > -55 && brimBottom < -45, 'Otto wears the brim just above its brows, covering the pointed head');
      } else {
        assert(pose.y > top && pose.y <= top + 24.001, 'the brim sits over the crown');
      }
      assert(pose.y + 20 * pose.scale < -45, 'the hat leaves the eyes and brows clear');
      assert(pose.scale > .4 && pose.scale < 1.5, 'the hat fits the individual silhouette');
      assert.equal(pose.opacity, 1);
    });
    assert(new Set(rest.map(pose => pose.scale)).size > 10, 'the cast gets fitted hats rather than one fixed width');
    studio.click('look'); studio.step(1400);
    assert(studio.avatars.filter((avatar, index) => Math.abs(hatPose(avatar).x - rest[index].x) > .1).length > 20, 'the hat follows the live projected crown');
    studio.step(5600); studio.click('enter-up'); studio.step(5600);
    assert(studio.avatars.every(avatar => hatPose(avatar).opacity === 0), 'the unformed droplet has no floating detached hat');
    studio.step(6800);
    assert(studio.avatars.every(avatar => hatPose(avatar).opacity > .9), 'hats appear as the character forms');
    studio.step(7600);
    studio.avatars.forEach((avatar, index) => assert.deepEqual(hatPose(avatar), rest[index], 'the fitted crown is restored at rest'));
    studio.click('vertical-spin'); studio.step(8500);
    studio.avatars.forEach(avatar => assert(hatPose(avatar).scale > 0, 'the hat follows the temporary vortex crown'));
  } finally { studio.window.flatAvatar.destroy(); }
});

test('reduced-motion costume selection remains static and creates no animation loop', () => {
  const studio = scene(true);
  try {
    studio.activate(); studio.step(0); studio.click('santa-hat');
    const poses = studio.avatars.map(hatPose);
    studio.step(10000);
    assert.equal(studio.demo.dataset.costume, 'santa-hat');
    assert.deepEqual(studio.avatars.map(hatPose), poses);
    assert.equal(studio.pending(), null);
    assert.equal(studio.timers.size, 0);
  } finally { studio.window.flatAvatar.destroy(); }
});
