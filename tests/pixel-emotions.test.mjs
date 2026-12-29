import assert from 'node:assert/strict';
import test from 'node:test';
import { FLAT_PIXEL_AVATARS } from '../src/pixel-omni/flat-cast.js';
import { createPixelIdentity, getPixelArtwork } from '../src/pixel-omni/generator.js';
import { blinkPixelFrame } from '../src/pixel-omni/activities.js';
import { emotionPixelFrame, sleepingPixelFrame, PIXEL_EMOTIONS } from '../src/pixel-omni/emotions.js';
import { getPortraitDensity } from '../src/pixel-omni/portrait-density.js';
import { motionCuePaths } from '../src/pixel-omni/motion-density.js';

test('every happy portrait keeps at least one pixel between eyes and mouth throughout its loop', () => {
  for (const avatar of FLAT_PIXEL_AVATARS) for (const detail of [16, 12, 8]) {
    const art = getPixelArtwork(avatar, detail);
    const mouth = art.layers.find(layer => layer.id === 'mouth').cells.flatMap((role, i) => role === '.' ? [] : [{ x: i % art.n + art.pad, y: Math.floor(i / art.n) + art.pad }]);
    for (let phase = 0; phase < 8; phase++) {
      const frame = emotionPixelFrame(avatar, art, 'happy', phase);
      const eyes = frame.pixels.filter(p => p.role === 'i' && !mouth.some(q => p.x === q.x && p.y === q.y));
      assert(eyes.length >= 2, `${avatar.name}/${detail}/${phase} retains both eyes`);
      for (const p of eyes) for (const q of mouth) {
        assert(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) > 1, `${avatar.name}/${detail}/${phase} eyes never touch smile corners`);
      }
    }
  }
});

test('32-grid Sleeping draws finer Zzz on both flat and seeded palettes', async () => {
  for (const avatar of [FLAT_PIXEL_AVATARS[0], await createPixelIdentity('agent-44')]) {
    const source = getPixelArtwork(avatar);
    const density = getPortraitDensity(source, 32, avatar);
    const ink = source.layers ? 'o' : 'O';
    const light = source.layers ? 'l' : 'L';
    const frames = Array.from({ length: 16 }, (_, tick) => sleepingPixelFrame(avatar, density.artwork, tick / 2));
    assert(frames.every(frame => frame.pixels.every(({ x, y }) => x >= frame.tile - 8 && x < frame.tile && y >= 0 && y < frame.tile)));
    const first = frames[0].pixels.filter(pixel => pixel.role === ink);
    assert.equal(new Set(first.map(pixel => pixel.x)).size, 5);
    assert.equal(new Set(first.map(pixel => pixel.y)).size, 5);
    assert(Math.min(...frames[1].pixels.map(pixel => pixel.y)) < Math.min(...frames[0].pixels.map(pixel => pixel.y)),
      'the cue moves within the first expression phase');
    assert(frames[6].pixels.length > frames[0].pixels.length, 'the smaller letters follow the lead Z');
    assert.equal(frames[14].pixels.length, 1);
    assert.equal(frames[15].pixels.length, 0);
    const mounted = motionCuePaths(avatar, source, density, 3);
    assert(mounted[ink] && mounted[light], 'the live cue uses both roles in the avatar’s palette');
  }
});

test('emotions preserve body silhouettes, default faces and blinks; Sleeping has a bounded rising cue', () => {
  for (const avatar of FLAT_PIXEL_AVATARS) for (const detail of [16, 12, 8]) {
    const art = getPixelArtwork(avatar, detail);
    for (const closed of [false, true]) assert.deepEqual(emotionPixelFrame(avatar, art, 'default', 3, closed), blinkPixelFrame(avatar, art, closed));
    const expected = new Set(blinkPixelFrame(avatar, art).pixels.map(p => `${p.x}:${p.y}`));
    for (const emotion of PIXEL_EMOTIONS.slice(1)) for (let phase = 0; phase < 8; phase++) {
      const frame = emotionPixelFrame(avatar, art, emotion.id, phase);
      assert.deepEqual(new Set(frame.pixels.map(p => `${p.x}:${p.y}`)), expected, `${avatar.name}/${detail}/${emotion.id} preserves every silhouette pixel`);
    }
    const cue = sleepingPixelFrame(avatar, art, 3);
    assert(cue.pixels.length > 14, 'the full Zzz appears during the loop');
    assert(cue.pixels.every(p => p.x >= 0 && p.x < art.tile && p.y >= 0 && p.y < art.tile));
    assert(sleepingPixelFrame(avatar, art, 4).pixels.length < cue.pixels.length, 'letters shrink as they drift away');
    assert.equal(sleepingPixelFrame(avatar, art, 6).pixels.length, 1, 'the last letter dwindles to one pixel');
    assert.equal(sleepingPixelFrame(avatar, art, 7).pixels.length, 0, 'the cue clears before looping');
  }
});
