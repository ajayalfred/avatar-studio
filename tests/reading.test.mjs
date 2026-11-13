import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
const { scene } = createRequire(import.meta.url)('../work/flat-avatar/check-auto-faces.cjs');

function eyeBounds(avatar, part = 'eye-left') {
  const points = [...avatar.parts[part].attrs.d.split('Z')[0].matchAll(/[ML]([-.\d]+),([-.\d]+)/g)].map(match => [Number(match[1]), Number(match[2])]);
  const xs = points.map(point => point[0]), ys = points.map(point => point[1]);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2,
    width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
}
const pages = studio => studio.avatars.map(avatar => avatar.parts['reading-page']);

test('Reading is click-only, scans three lines with full-size eyes, and loops until toggled off', () => {
  const studio = scene();
  try {
    studio.activate(); studio.step(400);
    assert(pages(studio).every(page => page.attrs.display === 'none'), 'automatic faces never introduce props');
    const before = studio.faces();
    studio.click('reading'); studio.step(400);
    assert.equal(studio.activities.find(button => button.dataset.flatActivity === 'reading').attrs['aria-pressed'], 'true');
    assert.deepEqual(studio.faces(), before, 'Reading blends from every displayed face');
    studio.step(928);
    const first = studio.avatars.map(avatar => eyeBounds(avatar));
    const facialParts = ['eye-left', 'eye-right', 'smile', 'brow-left', 'brow-right'];
    const firstFace = studio.avatars.map(avatar => facialParts.map(part => eyeBounds(avatar, part)));
    const firstBodies = studio.bodies(), uprightPages = pages(studio).map(page => page.attrs.transform);
    first.forEach(bounds => {
      assert(bounds.y > 15 && bounds.y < 18, 'the first line starts looking slightly down toward the document');
      assert(Math.abs(bounds.height - 50) < .1, 'reading keeps the original eye height');
      assert(Math.abs(bounds.width - 28) < .1, 'reading keeps the original eye width');
    });
    assert(pages(studio).every(page => Number(page.attrs.opacity) === 1));
    assert(studio.avatars.every(avatar => /rotate\(/.test(avatar.parts.character.attrs.transform)), 'the body quietly leans toward the page');
    studio.step(1984);
    assert(studio.avatars.every((avatar, index) => eyeBounds(avatar).x > first[index].x + 10), 'eyes scan right along the first line');
    studio.step(2314);
    assert(studio.avatars.every((avatar, index) => {
      const bounds = eyeBounds(avatar);
      return Math.abs(bounds.x - first[index].x) < .1 && bounds.y > first[index].y + 8;
    }), 'eyes return left and step down for the second line');
    const secondFace = studio.avatars.map((avatar, index) => facialParts.map((part, partIndex) => {
      const bounds = eyeBounds(avatar, part);
      assert(bounds.y > firstFace[index][partIndex].y + 4, `${part} lowers with the second line`);
      return bounds;
    }));
    studio.step(3700);
    assert(studio.avatars.every((avatar, index) => {
      const drop = eyeBounds(avatar).y - first[index].y;
      return drop > 17 && drop < 23;
    }), 'the third line stays lower than the first without looking too far down');
    studio.avatars.forEach((avatar, index) => facialParts.forEach((part, partIndex) => {
      assert(eyeBounds(avatar, part).y > secondFace[index][partIndex].y + 4, `${part} lowers again with the third line`);
    }));
    assert(studio.bodies().every((body, index) => body !== firstBodies[index]), 'the body gently pitches down with the scan');
    assert.deepEqual(pages(studio).map(page => page.attrs.transform), uprightPages, 'the upright document stays still as the avatar reads down');
    studio.step(7400);
    assert.equal(studio.activities.find(button => button.dataset.flatActivity === 'reading').attrs['aria-pressed'], 'true', 'tasks outlive the five-second emotion deadline');
    assert(pages(studio).every(page => page.attrs.display === 'inline'));
    assert.equal(studio.timers.size, 0, 'Reading uses the existing RAF without task timers');
    const final = studio.faces();
    studio.click('reading'); studio.step(7400);
    assert.equal(studio.activities.find(button => button.dataset.flatActivity === 'reading').attrs['aria-pressed'], 'false');
    assert.deepEqual(studio.faces(), final, 'stopping blends from the current task face');
    studio.step(7820);
    assert(pages(studio).every(page => page.attrs.display === 'none'), 'the page leaves cleanly');
    assert(new Set(studio.faces()).size > 3, 'independent automatic faces resume');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('face and body controls end Reading, and a manual session stays manual after stopping', () => {
  const studio = scene();
  try {
    studio.activate(); studio.click('reading'); studio.step(700);
    const before = studio.faces();
    studio.click('focused'); studio.step(700);
    assert.deepEqual(studio.faces(), before, 'a named face blends out of the task without snapping');
    assert.equal(studio.activities.find(button => button.dataset.flatActivity === 'reading').attrs['aria-pressed'], 'false');
    studio.step(1100);
    assert(pages(studio).every(page => page.attrs.display === 'none'));
    studio.step(6000);
    assert.deepEqual(studio.faces(), studio.rest, 'Focused retains its normal deadline');
    studio.click('reading'); studio.step(6500);
    studio.click('jump'); studio.step(7000);
    assert.equal(studio.activities.find(button => button.dataset.flatActivity === 'reading').attrs['aria-pressed'], 'false', 'a body action releases the task');
    assert(pages(studio).every(page => page.attrs.display === 'none'));
    studio.step(8500);
    assert.deepEqual(studio.faces(), studio.rest, 'a task never re-enables cycling in a manual session');
  } finally { studio.window.flatAvatar.destroy(); }
});

test('Reading suspends while hidden, resumes on return, and cleans up on teardown', () => {
  const studio = scene();
  studio.activate(); studio.click('reading'); studio.step(800);
  studio.hide();
  assert(pages(studio).every(page => page.attrs.display === 'none'));
  assert.equal(studio.pending(), null);
  studio.step(10000); studio.show(); studio.step(10420);
  assert(pages(studio).every(page => page.attrs.display === 'inline'));
  studio.deactivate();
  assert(pages(studio).every(page => page.attrs.display === 'none'));
  studio.step(12000); studio.activate(); studio.step(12420);
  assert(pages(studio).every(page => page.attrs.display === 'inline'));
  studio.window.flatAvatar.destroy();
  assert(pages(studio).every(page => page.attrs.display === 'none'));
  assert.equal(studio.pending(), null);
  assert.equal(studio.timers.size, 0);
});

test('reduced motion uses a static Reading pose and page without an animation loop', () => {
  const studio = scene(true);
  try {
    studio.activate(); studio.click('reading'); studio.step(400);
    const faces = studio.faces(), pageTransforms = pages(studio).map(page => page.attrs.transform);
    assert(pages(studio).every(page => page.attrs.display === 'inline'));
    assert.equal(studio.pending(), null);
    studio.step(10000);
    assert.deepEqual(studio.faces(), faces);
    assert.deepEqual(pages(studio).map(page => page.attrs.transform), pageTransforms);
    studio.click('reading'); studio.step(10400);
    assert(pages(studio).every(page => page.attrs.display === 'none'));
    assert.equal(studio.pending(), null);
  } finally { studio.window.flatAvatar.destroy(); }
});
