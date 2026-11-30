// Raster checks at actual foreground surfaces, including a deliberately broken control.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { FACTORY_FORMS, factoryPoint } from '../src/new-scenes/illustrations/factory-production-geometry.js';
import { DEFAULT_STROKES } from '../src/new-scenes/controls.js';
import { resolveIllustrationSvg } from '../.agents/skills/themed-ink-scenes/scripts/resolve-svg.mjs';

const { values } = parseArgs({ options: {
  input: { type: 'string', default: 'outputs/new-scenes' }, 'sharp-module': { type: 'string' },
} });
const sharp = createRequire(import.meta.url)(values['sharp-module'] || 'sharp');
const probes = [
  { scene: 'idea-factory', object: 'parcel', point: [305, 259], role: 'surface', placement: [0, 17.5, 1] },
  { scene: 'idea-factory', object: 'parcel', point: [333, 254], role: 'surface', placement: [0, 17.5, 1] },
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
  { scene: 'divide-the-task', object: 'parent-task', point: [140, 220], role: 'accent' },
  { scene: 'shared-codebase', object: 'repository-front', point: [242, 272], role: 'accent' },
  { scene: 'separate-workspaces', object: 'workspace-one', point: [93, 67], role: 'accent', rotation: [-6, 0, 0], placement: [75, 157, 1] },
  { scene: 'separate-workspaces', object: 'workspace-two', point: [93, 67], role: 'surface', rotation: [5, 0, 0], placement: [229, 89, 1] },
  { scene: 'resume-here', object: 'saved-position-bookmark', point: [236, 226], role: 'accent' },
  { scene: 'choose-an-approach', object: 'selected-approach', point: [130, 93], role: 'accent', rotation: [-6, 0, 0], placement: [181, 222, 1] },
  { scene: 'show-the-working-result', object: 'working-result', point: [195, 128], role: 'accent', matrix: [1, .073, -.081, 1, 134, 110] },
  { scene: 'show-the-working-result', object: 'result-code-tag', point: [113, 317], role: 'surface' },
  { scene: 'release-crew', object: 'team-rocket', point: [202, 223], role: 'surface' },
    // The return wall of every new central setting must be a complete opaque surface.
  { scene: 'release-crew', object: 'launch-platform', point: [200, 294], role: 'surface' },
  { scene: 'workflow-decision', object: 'decision-diamond', point: [181, 217], role: 'accent' },
  { scene: 'product-roadmap', object: 'roadmap-paper', point: [101, 192], role: 'surface' },
  { scene: 'milestone-reached', object: 'milestone-flag', point: [330, 120], role: 'accent' },
  { scene: 'document-search', object: 'search-lens', point: [228, 140], role: 'accent' },
  { scene: 'open-notebook', object: 'notebook-right', point: [288, 245], role: 'accent' },
  { scene: 'version-history', object: 'current-version', point: [276, 287], role: 'accent' },
  { scene: 'team-conversation', object: 'conversation-bubble', point: [245, 144], role: 'accent' },
  { scene: 'notification-bell', object: 'notification-dome', point: [232, 228], role: 'accent' },
  { scene: 'outgoing-mail', object: 'outgoing-letter', point: [152, 136], role: 'accent', rotation: [-8, 200, 210] },
  { scene: 'goal-compass', object: 'compass-plan', point: [211, 238], role: 'surface' },
  { scene: 'scope-lens', object: 'scope-lens', point: [250, 160], role: 'surface' },
  { scene: 'time-blocks', object: 'time-plan', point: [142, 270], role: 'surface' },
  { scene: 'priority-balance', object: 'priority-weight', point: [283, 293], role: 'accent' },
  { scene: 'plan-shelter', object: 'planning-umbrella', point: [284, 167], role: 'accent' },
  { scene: 'room-to-grow', object: 'growing-plan', point: [106, 264], role: 'surface' },
  { scene: 'finish-line', object: 'finished-parcel', point: [220, 202], role: 'surface' },
  { scene: 'ready-handoff', object: 'handoff-folio', point: [145, 244], role: 'accent' },
  { scene: 'release-window', object: 'release-shutter', point: [80, 189], role: 'accent' },
  { scene: 'signed-sent', object: 'signed-sheet', point: [219, 247], role: 'surface' },
  { scene: 'soft-landing', object: 'landed-release', point: [184, 294], role: 'surface' },
  { scene: 'live-beacon', object: 'live-module', point: [278, 255], role: 'surface' },
];
// The production drawings share an actual projection, including each load's belt contact.
for (const [scene, variant, height, output] of [
  ['brief-to-feature', 'house', 56, 'app'], ['bugs-to-fix', 'works', 56, 'fixed'],
  ['data-to-report', 'house', 54, 'report'], ['wireframe-to-interface', 'works', 51, 'app'],
  ['code-to-build', 'hall', 56, 'parcel'], ['documents-to-answer', 'house', 54, 'answer'],
  ['contributions-to-release', 'hall', 56, 'app'],
]) {
  const form=FACTORY_FORMS[variant], P=(u,v,z=8)=>factoryPoint(form,u,v,z);
  const input=P(-66,24), out=P(form.width+36,26);
  probes.push({scene,object:'factory-front-wall',point:P(15,0,17),role:'surface'});
  probes.push({scene,object:'factory-return-wall',point:P(form.width,10,20),role:'surface'});
  probes.push({scene,object:'input-material',point:[41,height-5],role:'accent',matrix:[1,.22,0,1,input[0],input[1]-height]});
  if(output==='parcel') probes.push({scene,object:'tested-build',point:[out[0]+38,out[1]-20],role:'accent'});
  else {
    const name={app:'finished-application',fixed:'repaired-code',report:'finished-report',answer:'finished-answer'}[output];
    const h={app:51,fixed:60,report:62,answer:62}[output];
    probes.push({scene,object:name,point:[output==='app'?54:44,h-5],role:'accent',matrix:[1,.22,0,1,out[0],out[1]-h]});
  }
}
const catalog = JSON.parse(await readFile(path.join(values.input, 'catalog.json'), 'utf8'));
for (const scene of catalog.scenes) assert(probes.some(probe => probe.scene === scene.id), `${scene.id} needs a real overlap probe`);
const palettes = {
  light: { ink: '#191919', accent: '#38a1ff', surface: '#f7f7f7', strokeWidth: DEFAULT_STROKES.light },
  dark: { ink: '#efeeeb', accent: '#bb96ff', surface: '#1c1c1c', strokeWidth: DEFAULT_STROKES.dark },
};
const rgb = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16));
const rasterize = async (document, palette) => sharp(Buffer.from(resolveIllustrationSvg(document.documentElement.outerHTML, palette)))
  .flatten({ background: palette.surface }).removeAlpha().raw().toBuffer();
const sample = (buffer, [x, y]) => {
  const offset = (Math.round(y * 2) * 800 + Math.round(x * 2)) * 3;
  return [...buffer.subarray(offset, offset + 3)];
};

const activeProbes = probes.filter(probe => catalog.scenes.some(scene => scene.id === probe.scene));
for (const [theme, palette] of Object.entries(palettes)) {
  for (const probe of activeProbes) {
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
      if (probe.matrix) {
        const [a, b, c, d, e, f] = probe.matrix, [px, py] = canvasPoint;
        canvasPoint = [a * px + c * py + e, b * px + d * py + f];
      }
      const composition = document.querySelector('[data-scene-composition]');
      if (composition) {
        const [tx, ty, scale] = composition.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
        canvasPoint = [tx + canvasPoint[0] * scale, ty + canvasPoint[1] * scale];
      }
      const baseline = sample(await rasterize(document, palette), canvasPoint);
      if (probe.role === 'avatar') {
        assert.notDeepEqual(baseline, rgb(palette.surface), 'the original Satin body owns this pixel');
        assert.notDeepEqual(baseline, rgb(palette.ink), 'the probe is inside the colored body, clear of the face');
      } else assert.deepEqual(baseline, rgb(palette[probe.role]), `${probe.scene}/${probe.object} ${theme}: foreground owns the overlap pixel`);
      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      marker.setAttribute('d', `M${x - 6} ${y}h12`);
      marker.setAttribute('stroke-width', '4');
      marker.setAttribute('stroke', palette[probe.role === 'surface' ? 'accent' : 'ink']);
      if (object.hasAttribute('transform')) marker.setAttribute('transform', object.getAttribute('transform'));
      object.parentNode.insertBefore(marker, object);
      assert.deepEqual(sample(await rasterize(document, palette), canvasPoint), baseline, `${probe.scene}/${probe.object} ${theme}: rear line is hidden`);
      surface.remove();
      assert.notDeepEqual(sample(await rasterize(document, palette), canvasPoint), baseline, `${probe.scene}/${probe.object} ${theme}: removing the silhouette exposes the regression`);
    } finally {
      dom.window.close();
    }
  }
}
console.log(`Passed ${activeProbes.length * 2} overlap checks across ${catalog.scenes.length} scenes, in both themes, with broken-silhouette controls.`);
