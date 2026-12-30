import { THOUGHT_DOTS } from './objects.js';
import { pixelFramePaths } from './poses.js';

const colors = {
  o: '#383044', p: '#FFF9EC', s: '#D8CEC9', q: '#ECE1D5', l: '#796E81', u: '#AAA0A8', w: '#FFFFFF',
  b: '#3D698F', c: '#D5E6EE', v: '#608DAC', j: '#A9BECF', n: '#34374A', k: '#484E67', m: '#9AE6BD', g: '#287656',
  e: '#A33551', f: '#F7E2E6',
  reviewSurface: '#E4DBF5', reviewInk: '#523873', reviewCheck: '#206747',
};
const thoughtDotColors = Object.fromEntries(THOUGHT_DOTS.map(role => [role, colors.o]));

function insetTint(light, accent) {
  const channels = [1, 3, 5].map(start => {
    const base = parseInt(light.slice(start, start + 2), 16);
    const tint = parseInt(accent.slice(start, start + 2), 16);
    return Math.round((base * 2 + tint) / 3).toString(16).padStart(2, '0');
  });
  return '#' + channels.join('');
}

export function objectPalette(avatar) {
  const accent = avatar.colors.b ?? avatar.colors.B;
  const light = avatar.colors.l ?? avatar.colors.L;
  return { ...colors, r: avatar.colors.o ?? avatar.colors.O, a: accent,
    d: avatar.colors.d ?? avatar.colors.D, h: light, t: insetTint(light, accent), ...thoughtDotColors };
}

const drawings = new WeakMap();
export function objectDrawing(frame) {
  if (drawings.has(frame)) return drawings.get(frame);
  const paths = pixelFramePaths(frame);
  // Keep the cloud white behind the translucent dots even on a transparent tile.
  if (frame.dotOpacity) paths.w = (paths.w ?? '') + THOUGHT_DOTS.map(role => paths[role] ?? '').join('');
  const drawing = { paths, opacity: frame.dotOpacity ?? {} };
  drawings.set(frame, drawing);
  return drawing;
}
