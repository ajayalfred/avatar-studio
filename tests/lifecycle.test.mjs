import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { scene } = require('../work/flat-avatar/check-auto-faces.cjs');

test('destroy clears frame callbacks, expression deadlines and event listeners', () => {
  const studio = scene();
  studio.activate(); studio.step(400);
  studio.window.flatAvatar.express('thinking'); studio.step(660);
  assert(studio.timers.size > 0);
  studio.window.flatAvatar.destroy();
  assert.equal(studio.timers.size, 0);
  assert.equal(studio.pending(), null);
  assert.equal(studio.document.events.visibilitychange, undefined);
  assert.equal(studio.media.change, undefined);
  studio.step(7000);
  assert.deepEqual(studio.faces(), studio.rest);
  studio.window.flatAvatar.destroy();
});

test('StrictMode-style create/destroy/remount produces one fresh controller', () => {
  const studio = scene();
  studio.activate(); studio.window.flatAvatar.destroy();
  studio.remount(); studio.activate(); studio.step(400);
  assert.equal(new Set(studio.faces()).size, 9);
  studio.window.flatAvatar.express('focused'); studio.step(660);
  assert.equal(new Set(studio.faces()).size, 1);
  studio.window.flatAvatar.play('jump'); studio.step(1260);
  assert(studio.avatars.every(avatar => Number(avatar.parts.character.attrs.transform.match(/translate\(200 ([^)]+)\)/)[1]) < 205), 'Jump lifts every remounted avatar above its ground at the apex');
  studio.window.flatAvatar.destroy();
  assert.equal(studio.pending(), null);
  assert.equal(studio.timers.size, 0);
});
