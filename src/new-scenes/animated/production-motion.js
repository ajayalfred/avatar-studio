import { FACTORY_FORMS } from '../illustrations/factory-production-geometry.js';

export const PRODUCTION_ENTRANCE_MS = 2200;
export const PRODUCTION_MOTIONS = Object.fromEntries([
  ['idea-factory', 'Idea Factory', 4600, null],
  ['brief-to-feature', 'Brief to Feature', 4800, 'house'],
  ['bugs-to-fix', 'Bugs to Fix', 4400, 'works'],
  ['data-to-report', 'Data to Report', 5100, 'house'],
  ['wireframe-to-interface', 'Wireframe to Interface', 4700, 'works'],
  ['code-to-build', 'Code to Tested Build', 4900, 'hall'],
  ['documents-to-answer', 'Documents to Answer', 5200, 'house'],
  ['contributions-to-release', 'Contributions to Release', 5000, 'hall'],
].map(([id, title, duration, form]) => [id, { title, duration, form,
  stages: ['Material enters', 'Factory processes the work', 'Completed work emerges', 'Next material approaches'],
}]));
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
const ramp = (p, a, b) => ease((p - a) / (b - a));
const out = n => 1 - (1 - clamp(n)) ** 3;
// Motion values below SVG precision must serialize identically across JS engines.
const number = n => Number(n.toFixed(6));
const around = (x, y, t) => `translate(${number(x)} ${number(y)}) ${t} translate(${number(-x)} ${number(-y)})`;

export function sampleProduction(scene, time, reduced = false) {
  const config = PRODUCTION_MOTIONS[scene];
  const elapsed = Math.max(0, time - PRODUCTION_ENTRANCE_MS);
  const phase = reduced ? 0 : elapsed % config.duration / config.duration;
  return { phase, entrance: reduced ? 1 : out(time / PRODUCTION_ENTRANCE_MS),
    stage: config.stages[Math.min(3, Math.floor(phase * 4))],
    bounce: { y: reduced ? 0 : -(Math.sin(phase * Math.PI * 2) ** 2), angle: 0 } };
}

/** Animate the actual approved loads, walls and mechanisms. No visible geometry is added. */
export function bindProductionArtwork(host, scene) {
  const svg = host.tagName === 'svg' ? host : host.querySelector('svg');
  const doc = svg.ownerDocument, NS = 'http://www.w3.org/2000/svg';
  const make = name => doc.createElementNS(NS, name);
  const owner = name => svg.querySelector(`[data-occluder="${name}"]`);
  const config = PRODUCTION_MOTIONS[scene], idea = scene === 'idea-factory';
  const prefix = `${svg.querySelector('clipPath')?.id || 'factory'}-production`;
  const cache = svg._productionBinding;
  if (cache?.scene === scene) return cache.paint;
  const wrap = (node, name) => {
    if (!node) return null;
    if (node.parentNode.getAttribute('data-production-motion') === name) return node.parentNode;
    const group = make('g'); group.setAttribute('data-production-motion', name);
    node.parentNode.insertBefore(group, node); group.append(node); return group;
  };
  const backdrop = svg.querySelector('[data-scene-backdrop]');
  const backdropTransform = backdrop.getAttribute('transform') || '';
  const building = idea ? owner('factory') : svg.querySelector('[data-production-building]');
  const body = wrap(building, 'building');
  const intake = wrap(idea ? svg.querySelector('[data-part="intake"]') : svg.querySelector('[data-production-part="input-belt"]'), 'intake');
  const extraIntakes = [...svg.querySelectorAll('[data-production-part="second-input-belt"]')].map((node, i) => wrap(node, `extra-intake-${i}`));
  const dispatch = wrap(idea ? svg.querySelector('[data-part="dispatch"]') : svg.querySelector('[data-production-part="output-belt"]'), 'dispatch');
  const inputNodes = idea ? [svg.querySelector('[data-part="idea"]')]
    : [...svg.querySelectorAll('[data-production-load]')].filter(node => ['input-material', 'rear-input-sheet', 'second-contribution'].includes(node.getAttribute('data-production-load')));
  const outputNodes = idea ? [owner('parcel')]
    : [...svg.querySelectorAll('[data-production-load]')].filter(node => !inputNodes.includes(node));
  const inputs = inputNodes.map((node, i) => wrap(node, `input-${i}`));
  const inputFeet = inputNodes.map(node => [Number(node.getAttribute('data-load-base-x')), Number(node.getAttribute('data-load-base-y'))]);
  const mainOutput = outputNodes.find(node => node.getAttribute('data-production-load') !== 'answer-source-tab') || outputNodes[0];
  const outputFoot = [Number(mainOutput.getAttribute('data-load-base-x')), Number(mainOutput.getAttribute('data-load-base-y'))];
  // The source tab and its answer travel as one fitted assembly.
  const output = make('g'); output.setAttribute('data-production-motion', 'output');
  outputNodes[0].parentNode.insertBefore(output, outputNodes[0]); output.append(...outputNodes);
  const gears = [...svg.querySelectorAll('[data-occluder="factory-gear"]')].map((node, i) => ({
    node: wrap(node, `gear-${i}`), x: Number(node.querySelector('circle').getAttribute('cx')),
    y: Number(node.querySelector('circle').getAttribute('cy')),
  }));
  const dots = [...svg.querySelectorAll('[data-production-mechanism="status-dots"] circle')].map(node => ({ node, fill: node.getAttribute('fill') }));
  const pistons = [...svg.querySelectorAll('[data-production-mechanism]')].filter(node => node.getAttribute('data-production-mechanism').endsWith('piston')).map((node, i) => {
    const rod = node.querySelector('[data-occluder$="-rod"]');
    const head = node.querySelector('[data-occluder$="-head"]');
    const d = rod.querySelector('[data-occlusion-surface]').getAttribute('d');
    const top = Number(d.match(/^M[-\d.]+ ([-\d.]+)/)[1]), length = Number(d.match(/v([-\d.]+)/)[1]);
    return { node, rod: wrap(rod, `rod-${i}`), head: wrap(head, `head-${i}`), bottom: top + length, length };
  });
  const clouds = [...svg.querySelectorAll('[data-production-mechanism="chimney-cloud"]')].map((node, i) => ({
    node, original: node.getAttribute('transform') || '',
    puffs: [...node.querySelectorAll('[data-production-puff]')].map((puff, j) => ({
      node: puff, original: puff.getAttribute('transform') || '', inner: wrap(puff.firstElementChild, `cloud-${i}-puff-${j}`),
    })),
  }));
  const entries = new Map();
  function entry(node, name, time, start, duration, bounds, reduced) {
    if (!node) return;
    let state = entries.get(name);
    if (!state) {
      const defs = make('defs'), clip = make('clipPath'), rect = make('rect'), group = make('g');
      clip.id = `${prefix}-entry-${name}`; clip.append(rect); defs.append(clip); svg.insertBefore(defs, svg.firstChild);
      node.parentNode.insertBefore(group, node); group.append(node);
      group.setAttribute('data-production-entry', name); state = { rect, group, ref: `url(#${clip.id})` }; entries.set(name, state);
    }
    const a = reduced ? 1 : out((time - start) / duration), [x, y, width, height] = bounds;
    state.rect.setAttribute('x', number(x)); state.rect.setAttribute('y', number(y + height * (1 - a)));
    state.rect.setAttribute('width', number(width)); state.rect.setAttribute('height', number(height * a));
    state.group.setAttribute('clip-path', a === 1 ? 'none' : state.ref);
    node.setAttribute('data-factory-entry-progress', number(a));
  }
  // Fixed owner-space clips hide wrap resets at the incoming / outgoing belt ends.
  const defs = make('defs'), inputClip = make('clipPath'), inputRect = make('rect');
  inputClip.id = `${prefix}-input-window`; inputClip.append(inputRect);
  const form = config.form ? FACTORY_FORMS[config.form] : null;
  inputRect.setAttribute('x', form ? form.x - 83 + .65 * 18 : 32);
  inputRect.setAttribute('y', 30); inputRect.setAttribute('width', 325); inputRect.setAttribute('height', 310);
  defs.append(inputClip);
  const inputWindows = inputs.map((node, i) => {
    const group = make('g'); group.setAttribute('data-production-input-window', i);
    node.parentNode.insertBefore(group, node); group.append(node); return group;
  });
  const mask = make('mask'); mask.id = `${prefix}-output-wall`;
  mask.setAttribute('maskUnits', 'userSpaceOnUse'); mask.setAttribute('x', 0); mask.setAttribute('y', 0); mask.setAttribute('width', 400); mask.setAttribute('height', 400);
  const delivery = make('rect'); delivery.setAttribute('x', 0); delivery.setAttribute('y', 0);
  delivery.setAttribute('width', form ? form.x + form.width + 101 + .65 * 57 : 367);
  delivery.setAttribute('height', 360); delivery.setAttribute('fill', 'white'); mask.append(delivery);
  const walls = idea ? [owner('factory')] : [...building.querySelectorAll('[data-occluder]')].filter(n => /factory-(front-wall|return-wall|roof-\d)/.test(n.getAttribute('data-occluder')));
  for (const wall of walls) {
    const path = make('path'); path.setAttribute('d', wall.querySelector('[data-occlusion-surface]').getAttribute('d')); path.setAttribute('fill', 'black'); mask.append(path);
  }
  const originalDoor = idea ? [...owner('factory').querySelectorAll('path')].find(n => n.getAttribute('d')?.startsWith('m246 289')) : building.querySelector('[data-production-door]');
  const door = make('path'); door.setAttribute('d', originalDoor.getAttribute('d')); door.setAttribute('fill', 'white'); mask.append(door);
  // A flat drawing of the wall is only an occluder while a load is BEHIND it.
  // Once a load crosses its projected exit plane it owns the foreground, even
  // where its tall face overlaps the wall's silhouette in screen coordinates.
  // The former silhouette-only mask incorrectly cut a vertical strip out of
  // already-emerged reports, interfaces and boxes.
  const foreground = make('rect');
  const exitX = form ? form.x + form.width + .65 * 26 : 279;
  const endX = Number(delivery.getAttribute('width'));
  foreground.setAttribute('data-production-foreground-release', '');
  foreground.setAttribute('x', exitX); foreground.setAttribute('y', 0);
  foreground.setAttribute('width', endX - exitX); foreground.setAttribute('height', 360);
  foreground.setAttribute('fill', 'white'); mask.append(foreground);
  defs.append(mask); svg.insertBefore(defs, svg.firstChild);
  const outputWindow = make('g'); outputWindow.setAttribute('data-production-output-window', '');
  output.parentNode.insertBefore(outputWindow, output); outputWindow.append(output);
  const structural = idea ? [owner('chimney'), owner('hopper')] : [];
  const details = [...svg.querySelectorAll('[data-production-load] [data-occluder]')].flatMap((node, i) => {
    const content = [...node.children].find(n => n.tagName === 'g' && n.hasAttribute('clip-path'));
    const paths = content ? [...content.children].filter(n => n.tagName === 'path' && n.getAttribute('fill') !== 'var(--illustration-surface, #ffffff)') : [];
    return paths.length ? [wrap(paths.at(-1), `content-${i}`)] : [];
  });

  function paint(time, reduced = false) {
    const pose = sampleProduction(scene, time, reduced), p = pose.phase;
    const active = !reduced && time >= PRODUCTION_ENTRANCE_MS;
    svg.setAttribute('data-factory-stage', pose.stage);
    const a = reduced ? 1 : out(time / 650);
    backdrop.setAttribute('transform', `${backdropTransform} ${around(200, 214, `scale(${number(.5 + .5 * a)})`)}`);
    backdrop.setAttribute('opacity', number(a));
    entry(body, 'building', time, 100, 650, [95, 65, 230, 260], reduced);
    entry(intake, 'intake', time, 70, 500, [25, 195, 175, 125], reduced);
    extraIntakes.forEach((node, i) => entry(node, `extra-intake-${i}`, time, 100, 500, [25, 175, 190, 120], reduced));
    entry(dispatch, 'dispatch', time, 150, 550, [205, 235, 170, 110], reduced);
    inputs.forEach((node, i) => {
      entry(node, `input-${i}`, time, 200 + i * 90, 600, [25, 105, 300, 220], reduced);
      inputWindows[i].setAttribute('clip-path', active ? `url(#${inputClip.id})` : 'none');
      let dx = 0, dy = 0, scale = 1;
      if (idea && !reduced) {
        // Seat the bulb on the current side belt; its old route climbed to the
        // former inclined intake. Travel follows the belt's projected 0.22 slope.
        const q = active ? p : 0;
        dx = q < .57 ? 125 * ramp(q, 0, .57) : q < .72 ? 125 : -82 * (1 - ramp(q, .72, 1));
        dy = 39.2 + .22 * dx;
      } else if (active) {
        const q = p;
        dx = q < .57 ? 125 * ramp(q, 0, .57) : q < .72 ? 125 : -82 * (1 - ramp(q, .72, 1));
        dy = .22 * dx - .8 * Math.sin(q * Math.PI * 2) ** 2;
      }
      const anchor = idea ? [78, 185] : inputFeet[i];
      node.setAttribute('transform', `translate(${number(dx)} ${number(dy)}) ${around(anchor[0], anchor[1], `scale(${number(scale)})`)}`);
    });
    entry(output, 'output', time, 650, 650, [205, 180, 175, 150], reduced);
    let dx = 0;
    if (active) dx = p < .24 ? 110 * ramp(p, 0, .24) : p < .28 ? -100 : -100 * (1 - ramp(p, .28, 1));
    // Tall doors accommodate the actual work: preserve the canonical load size.
    const outputScale = 1;
    output.setAttribute('data-production-load-scale', number(outputScale));
    output.setAttribute('transform', `translate(${number(dx)} ${number(active ? .22 * dx - .65 * Math.sin(p * Math.PI * 2) ** 2 : 0)}) ${around(outputFoot[0], outputFoot[1], `scale(${number(outputScale)})`)}`);
    outputWindow.setAttribute('mask', active ? `url(#${mask.id})` : 'none');
    gears.forEach(({ node, x, y }) => {
      const amount = reduced ? 1 : out((time - 450) / 550);
      node.setAttribute('transform', around(x, y, `rotate(${number(active ? p * 360 : 0)}) scale(${number(amount)})`));
    });
    dots.forEach(({ node, fill }, i) => {
      if (!active) { node.setAttribute('fill', fill); node.removeAttribute('fill-opacity'); }
      else {
        const q = p * 3 % 1, center = i / 3, distance = Math.min(Math.abs(q - center), 1 - Math.abs(q - center));
        node.setAttribute('fill', 'currentColor'); node.setAttribute('fill-opacity', number(distance >= .19 ? 0 : .5 + .5 * Math.cos(distance / .19 * Math.PI)));
      }
      node.setAttribute('visibility', reduced || time >= 700 + i * 90 ? 'visible' : 'hidden');
    });
    pistons.forEach(({ node, rod, head, bottom, length }, i) => {
      // One short and one extended canonical rod swap heights in exact opposition.
      const stroke = active ? 6 * (1 - Math.cos(p * Math.PI * 4)) : 0;
      const lift = i % 2 ? stroke : -stroke;
      head.setAttribute('transform', `translate(0 ${number(lift)})`);
      rod.setAttribute('transform', around(0, bottom, `scale(1 ${number((length - lift) / length)})`));
      const top = Number(head.firstElementChild?.querySelector?.('[data-occlusion-surface]')?.getAttribute('d')?.match(/^M[-\d.]+ ([-\d.]+)/)?.[1] || 80);
      entry(node, `piston-${i}`, time, 400 + i * 100, 600, [25, top - 5, 300, bottom - top + 20], reduced);
    });
    clouds.forEach(({ node, original, puffs }, i) => {
      node.setAttribute('transform', original); node.setAttribute('opacity', 1);
      puffs.forEach(({ node: puff, original: rest, inner }, j) => {
        const phase = (Math.max(0, time - 650) / 2600 + j * .5) % 1;
        const alpha = reduced ? 1 : phase >= .8 ? 0 : Math.sin(phase / .8 * Math.PI) ** 2 * ramp(time, 650, 1000);
        puff.setAttribute('transform', reduced ? rest : `translate(${number(8 * phase)} ${number(-64 * phase)}) scale(${number(.6 + .9 * ease(phase / .8))})`);
        puff.setAttribute('opacity', number(alpha));
        entry(inner, `cloud-${i}-puff-${j}`, time, 650, 400, [-25, -28, 50, 40], reduced);
      });
    });
    structural.forEach((node, i) => entry(node, `structure-${i}`, time, 170 + i * 70, 600, [120, 85, 170, 135], reduced));
    details.forEach((node, i) => entry(node, `detail-${i}`, time, 700 + Math.min(i, 4) * 110, 500, [-5, -5, 90, 90], reduced));
  }
  svg._productionBinding = { scene, paint }; return paint;
}
