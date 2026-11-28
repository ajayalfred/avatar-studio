import { bindDataFlow } from './data-flow.js';
import { sampleAccentBounce } from './accent-motion.js';
import { sampleClockHands } from './clock-motion.js';
export const AUTOMATION_ENTRANCE_MS = 2200;
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => 1 - (1 - value) ** 3;
const progress = (time, start, duration) => clamp((time - start) / duration);
const wave = (time, duration) => (1 - Math.cos(time / duration * Math.PI * 2)) / 2;
const around = (x, y, value) => `translate(${x} ${y}) ${value} translate(${-x} ${-y})`;

/** Absolute samples compose parallel entrances and restrained, scene-specific loops. */
export function sampleAutomation(scene, timeMs, reduced = false) {
  const time = Math.max(0, timeMs), elapsed = Math.max(0, time - AUTOMATION_ENTRANCE_MS);
  const active = !reduced && time >= AUTOMATION_ENTRANCE_MS, ambient = active ? elapsed : 0;
  const phase = ambient % 4800 / 4800, ring = progress(phase, .36, .24);
  const clock=sampleClockHands(ambient);
  return { active, ambient,
    backdrop: reduced ? 1 : ease(progress(time, 0, 700)), backdropScale: 1 + .01 * wave(ambient, 6800),
    message: { press: active && phase >= .27 && phase <= .40 ? Math.sin((phase - .27) / .13 * Math.PI) : 0,
      angle: active && ring > 0 && ring < 1 ? Math.sin(ring * Math.PI * 8) * (1 - ring) * 3 : 0,
    },
    flight: { y: Math.sin(ambient / 5200 * Math.PI * 2) * 2.7, bank: Math.sin(ambient / 6200 * Math.PI * 2) * 1.4, wake: ambient / 110 },
    dispatch: { minute: clock.minute, hour: clock.hour, spinner: ambient * .044,
    },
    night: { breath: wave(ambient, 4200) * .014, moon: wave(ambient, 7000) * 2,
      sleep: [0, 1].map(index => {
        const p = active ? ((ambient + index * 2100) % 4200) / 4200 : 0;
        const enter = ease(progress(ambient, 0, 700));
        const alpha = Math.min(1, p / .15, (1 - p) / .22);
        return { y: -p * 9 * enter, opacity: active ? 1 + (alpha - 1) * enter : 1 };
      }),
      stars: [0, 1].map(index => active ? .45 + .55 * wave(ambient + index * 1700, 4000) : 1) },
    history: { minute: clock.minute, hour: clock.hour,
      fan: Math.sin(ambient / 6200 * Math.PI * 2) * .6 },
  };
}

export function bindAutomationArtwork(host, scene) {
  const paintFlow = bindDataFlow(host,scene);
  const parts = Object.fromEntries([...host.querySelectorAll('[data-motion-part]')].map(node => [node.dataset.motionPart, node]));
  const entries = [...host.querySelectorAll('[data-motion-entry]')].map(node => ({ node, name: node.dataset.motionPart,
    timing: node.dataset.motionEntry.split(',').map(Number), offset: node.dataset.offset.split(',').map(Number) }));
  const reveals = [...host.querySelectorAll('[data-motion-reveal]')].map(node => ({ node, bounds: node.dataset.bounds.split(',').map(Number),
    timing: node.dataset.entry.split(',').map(Number), direction: node.dataset.direction }));
  const strokes = [...host.querySelectorAll('[data-motion-draw]')].map(node => ({ node, timing: node.dataset.motionDraw.split(',').map(Number),
    length: typeof node.getTotalLength === 'function' ? node.getTotalLength() : Number(node.dataset.length), dashed: node.getAttribute('stroke-dasharray') }));
  const bases = {};
  const transform = (name, value = '') => parts[name]?.setAttribute('transform', `${bases[name] || ''} ${value}`.trim());
  const opacity = (name, value) => parts[name]?.setAttribute('opacity', value);
  return (time, reduced = false) => {
    const pose = sampleAutomation(scene, time, reduced);
    const bounce=sampleAccentBounce(scene,pose.ambient),moonBounce=sampleAccentBounce(scene,pose.ambient,1);
    for (const { node, name, timing: [start, duration], offset: [x, y] } of entries) {
      const amount = reduced ? 1 : ease(progress(time, start, duration));
      bases[name] = `translate(${x * (1 - amount)} ${y * (1 - amount)})`; node.setAttribute('transform', bases[name]);
    }
    for (const { node, bounds: [x, y, width, height], timing: [start, duration], direction } of reveals) {
      const amount = reduced ? 1 : ease(progress(time, start, duration));
      node.setAttribute('width', direction === 'right' ? width * amount : width);
      node.setAttribute('height', direction === 'right' ? height : height * amount);
      node.setAttribute('y', direction === 'right' ? y : y + height * (1 - amount)); node.setAttribute('x', x);
    }
    for (const { node, timing: [start, duration], length, dashed } of strokes) {
      const amount = reduced ? 1 : progress(time, start, duration);
      node.setAttribute('visibility', amount > 0 ? 'visible' : 'hidden');
      node.setAttribute('stroke-dasharray', amount === 1 ? (dashed || 'none') : `${length} ${length}`);
      node.setAttribute('stroke-dashoffset', length * (1 - amount));
    }
    transform('backdrop', around(200, 214, `scale(${(.35 + .65 * pose.backdrop) * pose.backdropScale})`)); opacity('backdrop', pose.backdrop);
    if (scene === 'message-trigger') {
      transform('message', `translate(0 ${pose.message.press * 1.5})`); transform('button', `translate(0 ${pose.message.press * 3.4})`);
      transform('bell', `rotate(${pose.message.angle} 232 225)`);
      opacity('ring-marks', pose.active ? 1 + (.12 + Math.min(1,Math.abs(pose.message.angle)*.5)*.88 - 1) * ease(progress(pose.ambient,0,400)) : 1);

    } else if (scene === 'ticket-to-task') {
      transform('plane', `translate(0 ${pose.flight.y}) rotate(${pose.flight.bank} 205 225)`); transform('ticket', `rotate(${-pose.flight.bank * .45} 112 180)`);
      if (pose.active) parts['flight-trail'].setAttribute('stroke-dashoffset', -pose.flight.wake);
    } else if (scene === 'agent-dispatch') {
      transform('clock-assembly',`translate(0 ${bounce.y}) rotate(${bounce.angle} 130 215)`);
      transform('dispatch-minute', `rotate(${pose.dispatch.minute} 130 215)`); transform('dispatch-hour', `rotate(${pose.dispatch.hour} 130 215)`); transform('worker-spinner', `rotate(${pose.dispatch.spinner} 302 186)`);
      opacity('queue-one',1); opacity('queue-two',1);
    } else if (scene === 'overnight-run') {
      transform('breathing', around(125,278,`scale(1 ${1+pose.night.breath})`)+` translate(0 ${bounce.y})`); transform('moon', `translate(0 ${-pose.night.moon+moonBounce.y}) rotate(${moonBounce.angle} 283 105)`);
      opacity('star-one',pose.night.stars[0]); opacity('star-two',pose.night.stars[1]);
      pose.night.sleep.forEach((p,i) => { const name=i?'sleep-two':'sleep-one'; transform(name,`translate(0 ${p.y})`); opacity(name,p.opacity); });
    } else if (scene === 'run-history') {
      transform('latest-page',`translate(0 ${bounce.y}) rotate(${bounce.angle} 172 244)`);
      transform('history-minute',`rotate(${pose.history.minute} 291 269)`); transform('history-hour',`rotate(${pose.history.hour} 291 269)`); transform('earlier-page',`rotate(${-pose.history.fan} 140 280)`);

    }
    if(scene==='message-trigger')transform('task',`translate(0 ${bounce.y}) rotate(${bounce.angle} 209 297)`);
    const flow=paintFlow(time,AUTOMATION_ENTRANCE_MS,reduced);
    if(flow?.active){
      if(scene==='ticket-to-task'){
        const carry=flow.index===1?Math.sin(flow.progress*Math.PI):0;
        transform('plane',`translate(${carry*6} ${pose.flight.y-carry*5}) rotate(${pose.flight.bank+carry*1.5} 205 225)`);
      }
      if(scene==='message-trigger'){
        const press=flow.index===1&&flow.progress<.25?Math.sin(flow.progress/.25*Math.PI):0;
        transform('button',`translate(0 ${press*3.4})`);
        const ring=flow.index===1?Math.min(1,flow.progress/.7):1;
        const angle=ring>0&&ring<1?Math.sin(ring*Math.PI*8)*(1-ring)*3:0;
        transform('bell',`rotate(${angle} 232 225)`);opacity('ring-marks',.12+Math.min(1,Math.abs(angle)*.5)*.88);
      }
      if(scene==='agent-dispatch'){
        const processing=Math.max(0,Math.min(1,(flow.cycle-.35)/.37));
        transform('worker-spinner',`rotate(${processing*360} 302 186)`);
      }

    }
  };
}
