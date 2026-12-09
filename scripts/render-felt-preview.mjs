// Local stills from the actual React artwork. Requires ffmpeg with librsvg;
// this does not start a server or browser, or run a test suite.
import { build } from 'esbuild';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import catalog from '../src/avatar/catalog.generated.json' with { type: 'json' };
import { FELT_EXPRESSIONS } from '../src/felt/eyes.js';
import { feltMotionPose } from '../src/felt/motion.js';
import { FELT_CAST } from '../src/felt/cast.js';
import { feltGeometry } from '../src/felt/geometry.js';

const output = process.argv[2] || 'outputs/felt/v10-front-facing';
await mkdir(output, { recursive: true });
await mkdir('work', { recursive: true });
const scratch = await mkdtemp(path.resolve('work/felt-preview-'));
try {
  const bundle = await build({ entryPoints: ['src/felt/FeltAvatar.jsx'], bundle: true,
    write: false, format: 'esm', platform: 'node', packages: 'external', jsx: 'automatic', loader: { '.png': 'dataurl' } });
  const compiled = path.join(scratch, 'avatar.mjs');
  await writeFile(compiled, bundle.outputFiles[0].text);
  const { FeltAvatar } = await import(pathToFileURL(compiled));
  const tile = (avatar, index, size, x, y, pose, id) => renderToStaticMarkup(h(FeltAvatar,
    { avatar, index, size, pose, idPrefix: id })).replace('<svg ', `<svg x="${x}" y="${y}" `);
  async function render(name, width, height, background, content, quiet = false) {
    const filename = path.join(output, name);
    // Embed the PNG once per sheet, keeping the actual React pattern geometry.
    // Repeated data URIs otherwise inflate the XML past offline parser limits.
    const texture = content.match(/href="(data:image\/png;base64,[^"]+)"/)?.[1];
    let shared = '';
    if (texture) {
      const sourceImage = content.match(/<image\b[^>]*\/>|<image\b[^>]*><\/image>/)?.[0];
      shared = `<defs>${sourceImage.replace('<image ', '<image id="preview-fleece" ')}</defs>`;
      content = content.replace(/<image\b[^>]*\/>|<image\b[^>]*><\/image>/g,
        '<use href="#preview-fleece" xlink:href="#preview-fleece"/>');
    }
    await writeFile(filename + '.svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${background}"/>${shared}${content}</svg>`);
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', filename + '.svg',
      '-frames:v', '1', '-update', '1', filename + '.png'], { stdio: 'pipe' });
    if (!quiet) console.log(filename + '.png');
  }
  if (!process.argv.includes('--motion-only') && !process.argv.includes('--edges-only')) {
  for (const [theme, background, ink] of [['dark', '#1c1c1c', '#c7c7c7'], ['light', '#f7f7f7', '#666666']]) {
    for (const [size, columns] of [[48, 5], [96, 7], [160, 5]]) {
      const column = size + (size === 48 ? 32 : size === 96 ? 80 : 60), row = size === 48 ? 82 : size + 47;
      const content = FELT_CAST.map(({ avatar, index }, position) => {
        const x = position % columns * column + (column - size) / 2, y = Math.floor(position / columns) * row + (size === 48 ? 44 : 58);
        const pose = size === 48 ? feltMotionPose({ reduced: true }) : feltMotionPose({ time: 2.8, index });
        return tile(avatar, index, size, x, y, pose, `cast-${index}`) +
          `<text x="${x + size / 2}" y="${y + size + 12}" text-anchor="middle" font-family="sans-serif" font-size="${size === 48 ? 10 : size === 96 ? 11 : 12}" fill="${ink}">${avatar.name}</text>`;
      }).join('');
      const width = columns * column;
      const title = `<text x="${width / 2}" y="30" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="${size === 48 ? 11 : 13}" letter-spacing="3">FELT${size === 48 ? ' · 48px' : ''}</text>`;
      await render(size === 160 ? `full-cast-${theme}` : `${theme}-cast-${size}`, width,
        Math.ceil(FELT_CAST.length / columns) * row + 75, background, title + content);
    }
  }
  const details = ['four-petal-flower', 'starfish', 'cloud', 'squircle'].map(id => catalog.avatars.find(a => a.id === id));
  await render('detail', 1400, 350, '#1c1c1c', details.map((avatar, index) => tile(avatar,
    catalog.avatars.indexOf(avatar), 330, 10 + index * 350, 10, feltMotionPose({ expression: 'default', strength: 1, gaze: [0, 0], blink: 0 }), `detail-${index}`)).join(''));
  const expressions = ['default', ...FELT_EXPRESSIONS];
  await render('eyes', expressions.length * 140, 180, '#f7f7f7', expressions.map((name, index) =>
    tile(catalog.avatars[3], 3, 136, index * 140, 4, feltMotionPose({ expression: name, strength: 1, gaze: [0, 0], blink: 0 }), `pose-${index}`) +
    `<text x="${index * 140 + 68}" y="160" text-anchor="middle" font-family="sans-serif" font-size="11">${name}</text>`).join(''));
  // Narrow silhouettes deserve a separate view at gaze limits.
  const gazes = ['default', 'curious', 'aha'].flatMap(expression => [-0.17, 0.17].map(yaw =>
    ({ expression, gaze: [yaw, -0.05], strength: 1, blink: 0 })));
  const narrow = ['rounded-triangle', 'asymmetric-triangle'].map(id => catalog.avatars.find(a => a.id === id));
  await render('gaze', gazes.length * 150, narrow.length * 168, '#1c1c1c', narrow.map((avatar, row) =>
    gazes.map((pose, column) => tile(avatar, catalog.avatars.indexOf(avatar), 148, column * 150, row * 168,
      feltMotionPose(pose), `gaze-${row}-${column}`)).join('')).join(''));
  const closing = [0, 0.5, 1];
  await render('blink-slits', 450, 185, '#1c1c1c', closing.map((blink, column) =>
    tile(catalog.avatars[9], 9, 144, column * 150 + 3, 4,
      feltMotionPose({ reduced: true, expression: 'default', strength: 1, blink }), `blink-${column}`) +
      `<text x="${column * 150 + 75}" y="170" fill="#bdbdbd" text-anchor="middle" font-family="sans-serif" font-size="11">${['Open pill', 'Closing', 'Closed slit'][column]}</text>`).join(''));
  }
  if (process.argv.includes('--edges-only')) {
    const examples = ['cloud', 'squircle', 'starfish'];
    for (const [theme, background, ink] of [['dark', '#1c1c1c', '#bdbdbd'], ['light', '#f7f7f7', '#555']]) {
      for (const size of [96, 240]) {
        const column = size + 24;
        const content = examples.map((id, i) => {
          const avatar = catalog.avatars.find(avatar => avatar.id === id), index = catalog.avatars.indexOf(avatar);
          return tile(avatar, index, size, i * column + 12, 4, feltMotionPose({ reduced: true }), `edge-${i}`) +
            `<text x="${i * column + column / 2}" y="${size + 24}" fill="${ink}" text-anchor="middle" font-family="sans-serif" font-size="11">${avatar.name}</text>`;
        }).join('');
        await render(`edges-${theme}-${size}`, column * examples.length, size + 40, background, content);
      }
    }
  }
  if (process.argv.includes('--motion') || process.argv.includes('--motion-only')) {
    await mkdir(path.join(output, 'motion-frames'), { recursive: true });
    const examples = [['starfish', 'curious'], ['four-petal-flower', 'look'], ['cloud', 'thinking']];
    const fps = 10, frames = 80;
    for (let frame = 0; frame < frames; frame++) {
      const content = examples.map(([id, expression], column) => {
        const index = catalog.avatars.findIndex(avatar => avatar.id === id), avatar = catalog.avatars[index];
        return tile(avatar, index, 128, 16 + column * 160, 12,
          feltMotionPose({ time: frame / fps, index, expression, ground: feltGeometry(avatar).bounds.bottom }), `motion-${column}`) +
          `<text x="${column * 160 + 80}" y="164" fill="#bdbdbd" text-anchor="middle" font-family="sans-serif" font-size="11">${avatar.name} · ${expression}</text>`;
      }).join('');
      await render(`motion-frames/frame-${String(frame).padStart(3, '0')}`, 480, 180, '#1c1c1c', content, true);
      if ((frame + 1) % 20 === 0) console.log(`Motion frames ${frame + 1}/${frames}`);
    }
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(fps),
      '-i', path.join(output, 'motion-frames/frame-%03d.png'), '-filter_complex',
      '[0:v]split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a',
      '-loop', '0', path.join(output, 'body-motion.gif')], { stdio: 'pipe' });
    console.log(path.join(output, 'body-motion.gif'));
  }
} finally { await rm(scratch, { recursive: true, force: true }); }
