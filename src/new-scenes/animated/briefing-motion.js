import { bindDataFlow } from './data-flow.js';
import { sampleAccentBounce } from './accent-motion.js';
/** Parallel entrances settle in 2.6 seconds, followed by an action/reaction cycle. */
export const BRIEFING_ENTRANCE_MS = 2600;
const clamp = value => Math.max(0, Math.min(1, value));
const progress = (time, start, duration) => clamp((time - start) / duration);
const ease = value => 1 - (1 - value) ** 3;
const wave = (time, period) => (1 - Math.cos(time / period * Math.PI * 2)) / 2;
const lines = {
  window: [60, 650], sill: [350, 280],
  'ray-1': [550, 200], 'ray-2': [650, 200], 'ray-3': [750, 200],
  'leg-1': [120, 300], 'leg-2': [160, 300],
  keys: [730, 300], 'screen-line-1': [900, 260], 'screen-line-2': [1100, 260], 'screen-check': [1360, 260],
  'item-1': [1130, 200], 'check-1': [1320, 240],
  'item-2': [1540, 200], 'check-2': [1730, 240],
  'item-3': [1950, 200], 'check-3': [2140, 260],
};

export function sampleBriefing(timeMs, reducedMotion = false) {
  const time = Math.max(0, timeMs);
  const ambient = Math.max(0, time - BRIEFING_ENTRANCE_MS);
  const at = (start, duration) => reducedMotion ? 1 : ease(progress(time, start, duration));
  return {
    backdrop: at(0, 700), backdropBreathe: reducedMotion ? 0 : .012 * wave(ambient, 7200),
    sun: at(220, 800), sunLift: reducedMotion ? 0 : 2.5 * wave(ambient, 6400),
    desk: at(100, 650), laptop: at(300, 720), keyboard: at(420, 480),
    paper: at(620, 780), coffee: at(260, 730),
    paperCurl: reducedMotion ? 0 : Math.sin(ambient / 4800 * Math.PI * 2) * 2.5,
    lines: Object.fromEntries(Object.entries(lines).map(([name, [start, duration]]) => [name, reducedMotion ? 1 : progress(time, start, duration)])),
    steam: [0, 1, 2].map(index => {
      if (reducedMotion) return { x: 0, y: 0, opacity: index === 0 ? 1 : 0 };
      const elapsed = time - 800 - index * 950;
      if (elapsed < 0) return { x: 0, y: 0, opacity: 0 };
      const phase = (elapsed % 2850) / 2850;
      return { x: Math.sin(phase * Math.PI * 2) * 2.5 + (index - 1) * 4, y: 6 - phase * 22,
        opacity: Math.min(1, phase / .18, (1 - phase) / .28) };
    }),
  };
}

/** Cache all lookups and native path measurements once; only live SVG attributes change. */
export function bindBriefingArtwork(host) {
  const paintFlow = bindDataFlow(host,'daily-briefing');
  const parts = Object.fromEntries([...host.querySelectorAll('[data-briefing-part]')].map(node => [node.dataset.briefingPart, node]));
  const reveals = Object.fromEntries([...host.querySelectorAll('[data-briefing-reveal]')].map(node => [node.dataset.briefingReveal, node]));
  const strokes = [...host.querySelectorAll('[data-briefing-line]')].map(node => {
    const length = typeof node.getTotalLength === 'function' ? node.getTotalLength() : Number(node.dataset.length);
    node.setAttribute('stroke-dasharray', `${length} ${length}`);
    return { node, length, name: node.dataset.briefingLine };
  });
  const steam = [...host.querySelectorAll('[data-briefing-steam]')];
  const paperPaths = [...host.querySelectorAll('[data-occluder="morning-brief"] path')].filter(node => !node.dataset.briefingLine);
  const transform = (name, value) => parts[name].setAttribute('transform', value);
  return (time, reducedMotion = false) => {
    const pose = sampleBriefing(time, reducedMotion);
    const bounce=sampleAccentBounce('daily-briefing',reducedMotion?0:Math.max(0,time-BRIEFING_ENTRANCE_MS));
    transform('backdrop', `translate(200 214) scale(${.35 + .65 * pose.backdrop + pose.backdropBreathe}) translate(-200 -214)`);
    parts.backdrop.setAttribute('opacity', pose.backdrop);
    transform('sun', `translate(0 ${53 * (1 - pose.sun) - pose.sunLift})`);
    transform('rays', `translate(0 ${-pose.sunLift})`);
    reveals.desk.setAttribute('width', 326 * pose.desk);
    reveals.laptop.setAttribute('y', 275 - 124 * pose.laptop);
    reveals.laptop.setAttribute('height', 124 * pose.laptop);
    transform('laptop', `translate(0 ${8 * (1 - pose.laptop)})`);
    // Anchor the keyboard's scale to its own baseline, not the SVG origin.
    transform('keyboard', `translate(0 ${299 * (1 - pose.keyboard)}) scale(1 ${pose.keyboard})`);
    parts.keyboard.setAttribute('visibility', pose.keyboard > 0 ? 'visible' : 'hidden');
    reveals.paper.setAttribute('height', 128 * pose.paper);
    transform('paper', `translate(0 ${205 * .06 * (1 - pose.paper)}) scale(1 ${.94 + .06 * pose.paper}) translate(0 ${bounce.y}) rotate(${bounce.angle} 136 255)`);
    for (const node of paperPaths) node.setAttribute('d', `M86 205q42 10 87 1l-6 65q-2 27 ${18 + pose.paperCurl} ${47 - pose.paperCurl * .5}l${-91 - pose.paperCurl} ${-5 + pose.paperCurl * .5}q-17-20-14-43Z`);
    reveals.coffee.setAttribute('y', 280 - 58 * pose.coffee);
    reveals.coffee.setAttribute('height', 58 * pose.coffee);
    for (const { node, length, name } of strokes) {
      const drawn = pose.lines[name];
      node.setAttribute('stroke-dasharray', drawn === 1 ? 'none' : `${length} ${length}`);
      node.setAttribute('stroke-dashoffset', length * (1 - drawn));
      node.setAttribute('visibility', drawn > 0 ? 'visible' : 'hidden');
    }
    steam.forEach((node, index) => {
      const puff = pose.steam[index];
      node.setAttribute('transform', `translate(${puff.x} ${puff.y})`);
      node.setAttribute('opacity', puff.opacity);
      node.setAttribute('visibility', puff.opacity > 0 ? 'visible' : 'hidden');
    });
    paintFlow(time,BRIEFING_ENTRANCE_MS,reducedMotion);
  };
}
