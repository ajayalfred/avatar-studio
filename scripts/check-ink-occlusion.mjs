// Raster checks at actual foreground surfaces, including a deliberately broken control.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';

const { values } = parseArgs({ options: {
  input: { type: 'string', default: 'outputs/new-scenes' }, 'sharp-module': { type: 'string' },
} });
const sharp = createRequire(import.meta.url)(values['sharp-module'] || 'sharp');
const probes = [
  { scene: 'idea-factory', object: 'parcel', point: [305, 259], role: 'surface' },
  { scene: 'idea-factory', object: 'parcel', point: [333, 254], role: 'surface' },
  { scene: 'team-planning', object: 'pointing-arm', point: [150, 169], role: 'surface' },
  { scene: 'empty-inbox', object: 'tray-front', point: [200, 291], role: 'surface' },
  { scene: 'empty-inbox', object: 'tray-side', point: [294, 276], role: 'accent' },
  { scene: 'document-library', object: 'folder-front', point: [270, 280], role: 'accent' },
  { scene: 'successful-launch', object: 'rocket-body', point: [211, 203], role: 'accent', rotation: [26, 200, 200] },
  { scene: 'paused-workflow', object: 'pause-card', point: [231, 232], role: 'accent' },
  { scene: 'paused-workflow', object: 'completed-step', point: [111, 157], role: 'surface' },
  { scene: 'daily-briefing', object: 'morning-brief', point: [147, 247], role: 'accent' },
  { scene: 'daily-briefing', object: 'coffee-cup', point: [341, 263], role: 'surface' },
  { scene: 'message-trigger', object: 'trigger-bubble', point: [100, 152], role: 'surface' },
  { scene: 'ticket-to-task', object: 'ticket-plane', point: [205, 227], role: 'accent' },
  { scene: 'agent-dispatch', object: 'dispatch-scheduler', point: [112, 270], role: 'accent' },
  { scene: 'overnight-run', object: 'sleeper-forearm', point: [144, 261], role: 'surface' },
  { scene: 'run-history', object: 'latest-run', point: [185, 240], role: 'accent' },
  { scene: 'team-from-brief', object: 'engineering-brief', point: [126, 190], role: 'accent' },
  { scene: 'parallel-build', object: 'shared-code-module', point: [217, 220], role: 'accent' },
  { scene: 'bug-hunt', object: 'found-bug', point: [195, 164], role: 'accent' },
  { scene: 'test-bench', object: 'tested-code-card', point: [207, 287], role: 'surface' },
  { scene: 'test-bench', object: 'stamp-operating-arm', point: [222, 185], role: 'surface' },
  { scene: 'patch-review', object: 'review-comment', point: [270, 150], role: 'accent' },
  { scene: 'merge-together', object: 'merged-code-file', point: [231, 323], role: 'accent' },
  { scene: 'release-crew', object: 'team-rocket', point: [202, 223], role: 'accent' },
  // Regression: the old late ground stroke crossed this body near canvas (300, 323.25).
  { scene: 'release-crew', object: 'release-deploy-agent', point: [18.2, 49.32], placement: [280, 269, 1.1], role: 'surface' },
  { scene: 'workflow-decision', object: 'decision-diamond', point: [181, 217], role: 'accent' },
  { scene: 'approval-queue', object: 'approval-page', point: [132, 305], role: 'surface' },
  { scene: 'workflow-retry', object: 'retry-current', point: [267, 255], role: 'accent' },
  { scene: 'product-roadmap', object: 'roadmap-paper', point: [101, 192], role: 'surface' },
  { scene: 'calendar-schedule', object: 'selected-date', point: [175, 223], role: 'accent', rotation: [-7, 200, 200] },
  { scene: 'priority-board', object: 'first-priority', point: [145, 190], role: 'accent' },
  { scene: 'shipment-ready', object: 'shipment-parcel', point: [255, 240], role: 'surface' },
  { scene: 'milestone-reached', object: 'milestone-flag', point: [330, 120], role: 'accent' },
  { scene: 'release-ready', object: 'release-card', point: [229, 216], role: 'surface' },
  { scene: 'document-search', object: 'search-lens', point: [228, 140], role: 'accent' },
  { scene: 'open-notebook', object: 'notebook-right', point: [288, 245], role: 'accent' },
  { scene: 'version-history', object: 'current-version', point: [276, 287], role: 'accent' },
  { scene: 'team-conversation', object: 'conversation-bubble', point: [245, 144], role: 'accent' },
  { scene: 'notification-bell', object: 'notification-dome', point: [232, 228], role: 'accent' },
  { scene: 'outgoing-mail', object: 'outgoing-letter', point: [152, 136], role: 'accent', rotation: [-8, 200, 210] },
];
const catalog = JSON.parse(await readFile(path.join(values.input, 'catalog.json'), 'utf8'));
for (const scene of catalog.scenes) assert(probes.some(probe => probe.scene === scene.id), `${scene.id} needs a real overlap probe`);
const palettes = {
  light: { ink: '#191919', accent: '#38a1ff', surface: '#f7f7f7', strokeWidth: 2.0 },
  dark: { ink: '#efeeeb', accent: '#bb96ff', surface: '#1c1c1c', strokeWidth: 1.0 },
};
const rgb = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16));
const rasterize = async (document, palette) => sharp(Buffer.from(resolveIllustrationSvg(document.documentElement.outerHTML, palette)))
  .flatten({ background: palette.surface }).removeAlpha().raw().toBuffer();
const sample = (buffer, [x, y]) => {
  const offset = (Math.round(y * 2) * 800 + Math.round(x * 2)) * 3;
  return [...buffer.subarray(offset, offset + 3)];
};

for (const [theme, palette] of Object.entries(palettes)) {
  for (const probe of probes) {
    const source = await readFile(path.join(values.input, `${probe.scene}.svg`), 'utf8');
    const dom = new JSDOM(source, { contentType: 'image/svg+xml' });
    try {
      const { document } = dom.window;
      document.documentElement.setAttribute('width', '800');
      document.documentElement.setAttribute('height', '800');
      const object = document.querySelector(`[data-occluder="${probe.object}"]`);
      assert(object, `${probe.scene}: ${probe.object} exists`);
      const surface = object.querySelector('[data-occlusion-surface]');
      assert(surface, `${probe.object} has an opaque silhouette`);
      assert.match(surface.getAttribute('d'), /[zZ]\s*$/, 'the silhouette is explicitly closed');
      const [x, y] = probe.point;
      let canvasPoint = probe.point;
      if (probe.rotation) {
        const [degrees, cx, cy] = probe.rotation, angle = degrees * Math.PI / 180;
        canvasPoint = [cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle), cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle)];
      }
      if (probe.placement) {
        const [tx, ty, scale] = probe.placement;
        canvasPoint = [tx + canvasPoint[0] * scale, ty + canvasPoint[1] * scale];
      }
      const baseline = sample(await rasterize(document, palette), canvasPoint);
      assert.deepEqual(baseline, rgb(palette[probe.role]), `${probe.scene} ${theme}: foreground owns the overlap pixel`);
      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      marker.setAttribute('d', `M${x - 6} ${y}h12`);
      marker.setAttribute('stroke-width', '4');
      marker.setAttribute('stroke', palette[probe.role === 'surface' ? 'accent' : 'ink']);
      object.parentNode.insertBefore(marker, object);
      assert.deepEqual(sample(await rasterize(document, palette), canvasPoint), baseline, `${probe.scene} ${theme}: rear line is hidden`);
      surface.remove();
      assert.notDeepEqual(sample(await rasterize(document, palette), canvasPoint), baseline, `${probe.scene} ${theme}: removing the silhouette exposes the regression`);
    } finally {
      dom.window.close();
    }
  }
}
console.log(`Passed ${probes.length * 2} overlap checks across ${catalog.scenes.length} scenes, in both themes, with broken-silhouette controls.`);
