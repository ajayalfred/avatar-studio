import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';
const { values } = parseArgs({ options: { input: { type: 'string', default: 'outputs/new-scenes/factory-production-motion-v8' }, 'sharp-module': { type: 'string' } } });
const sharp = createRequire(import.meta.url)(values['sharp-module'] || 'sharp');
const geometry = [];
const base = values.input, catalog = JSON.parse(await readFile(path.join(base, 'source/catalog.json'))), results = [];
const palettes = { light: { ink: '#202020', accent: '#38a1ff', surface: '#f7f7f7', strokeWidth: 1.8 }, dark: { ink: '#efeeeb', accent: '#bb96ff', surface: '#1c1c1c', strokeWidth: 1 } };
const rgb = hex => hex.slice(1).match(/../g).map(n => parseInt(n, 16));
const probes = {
  'idea-factory': ['factory', [283, 228], 'surface'],
  'divide-the-task': ['parent-task', [140, 250], 'accent'],
  'shared-codebase': ['repository-front', [242, 284], 'accent'],
  'separate-workspaces': ['workspace-one', [93, 67], 'accent'],
  'resume-here': ['saved-position-bookmark', [236, 226], 'accent'],
  'choose-an-approach': ['selected-approach', [130, 93], 'accent'],
  'show-the-working-result': ['working-result', [195, 128], 'accent'],
  'release-crew': ['team-rocket', [221, 229], 'surface'],
  ...Object.fromEntries(['brief-to-feature','bugs-to-fix','data-to-report','wireframe-to-interface','code-to-build','documents-to-answer','contributions-to-release'].map(scene=>[scene,['factory-front-wall',[123,275],'surface']])),
};
function transformPoint(point, node) {
  let [x, y] = point;
  for (let parent = node; parent && parent.tagName !== 'svg'; parent = parent.parentNode) {
    const operations = [...(parent.getAttribute?.('transform') || '').matchAll(/(matrix|translate|scale|rotate)\(([^)]+)\)/g)].reverse();
    for (const [, op, args] of operations) {
      const n = args.trim().split(/[ ,]+/).map(Number);
      if (op === 'matrix') [x, y] = [n[0] * x + n[2] * y + n[4], n[1] * x + n[3] * y + n[5]];
      if (op === 'translate') { x += n[0]; y += n[1] || 0; }
      if (op === 'scale') { x *= n[0]; y *= n[1] ?? n[0]; }
      if (op === 'rotate') { const a = n[0] * Math.PI / 180, cx = n[1] || 0, cy = n[2] || 0; [x, y] = [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]; }
    }
  }
  return [x, y];
}
const render = async (svg, palette, size = 800, composite = false) => {
  let image = sharp(Buffer.from(resolveIllustrationSvg(svg, palette)));
  if (composite) { const scaled = Math.round(size * 1.15), inset = Math.floor((scaled - size) / 2); image = image.resize(scaled, scaled).extract({left:inset,top:inset,width:size,height:size}); }
  else image = image.resize(size, size);
  if (composite) image = image.flatten({ background: palette.surface });
  return image.ensureAlpha().raw().toBuffer();
};
for (const [theme, palette] of Object.entries(palettes)) {
  for (const scene of Object.keys(probes)) {
    const frames = catalog.scenes.filter(s => s.sceneId === scene);
    if (!frames.length) continue;
    const rest = frames.find(s => s.id.endsWith('-rest'));
    const canonical = await readFile(path.join(base, 'source/canonical', `${scene}.svg`), 'utf8');
    const still = await readFile(path.join(base, 'source', rest.svg), 'utf8');
    const [a, b] = await Promise.all([render(canonical, palette, 720, true), render(still, palette, 720, true)]);
    let maxChannelDifference = 0, changedPixels = 0;
    for (let i = 0; i < a.length; i += 4) { const d = Math.max(...[0, 1, 2, 3].map(c => Math.abs(a[i + c] - b[i + c]))); maxChannelDifference = Math.max(maxChannelDifference, d); if (d) changedPixels++; }
    // Reduced motion bypasses the moving parcel mask and restores canonical pixels.
    assert.equal(maxChannelDifference, 0, `${scene}/${theme}: canonical still pixels are unchanged`);
    geometry.push({scene, theme, changedPixels, maxChannelDifference});
    // The rocket now leaves the canvas; probe its opaque hull only while visible.
    const overlapFrames = scene === 'release-crew'
      ? [frames[5], frames[9], frames[10], frames[12], rest]
      : [frames[5], frames[7], frames[9], frames[12], rest];
    for (const frame of overlapFrames) {
      const dom = new JSDOM(await readFile(path.join(base, 'source', frame.svg), 'utf8'), { contentType: 'image/svg+xml' });
      try {
        const doc = dom.window.document, [owner, point, role] = probes[scene], object = doc.querySelector(`[data-occluder="${owner}"]`);
        const surface = object.querySelector('[data-occlusion-surface]');
        const pixel = transformPoint(point, object.parentNode), offset = (Math.round(pixel[1] * 2) * 800 + Math.round(pixel[0] * 2)) * 4;
        const sample = async () => [...(await render(doc.documentElement.outerHTML, palette)).subarray(offset, offset + 4)];
        const baseline = await sample(); assert.deepEqual(baseline, [...rgb(palette[role]), 255], `${scene}/${theme}/${frame.label}: opaque foreground`);
        const marker = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
        marker.setAttribute('d', `M${point[0] - 7} ${point[1]}h14`); marker.setAttribute('stroke', palette[role === 'accent' ? 'ink' : 'accent']); marker.setAttribute('stroke-width', '5');
        object.parentNode.insertBefore(marker, object);
        assert.deepEqual(await sample(), baseline, `${scene}: rear mark hidden`);
        surface.remove(); assert.notDeepEqual(await sample(), baseline, `${scene}: deliberately broken surface exposes regression`);
        results.push({ scene, theme, frame: frame.id, opaque: true, brokenControlDetected: true });
      } finally { dom.window.close(); }
    }
  }
}
await writeFile(path.join(base, 'canonical-geometry.json'), JSON.stringify(geometry, null, 2) + '\n');
await writeFile(path.join(base, 'occlusion-checks.json'), JSON.stringify(results, null, 2) + '\n');
console.log(`${geometry.length} exact canonical still comparisons and ${results.length} moving/rest overlap probes PASS (second accent, broken controls).`);
