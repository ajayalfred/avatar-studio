export const RELEASE_MOTION = {
  title: 'Release Crew', duration: 11000,
  stages: ['Release the assembled rocket', 'Launch beyond the frame', 'Fit the next body and fins', 'Seat the nose and prepare the payload'],
};
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
const ramp = (p, a, b) => smooth((p - a) / (b - a));
const number = n => Number(n.toFixed(6));
const translate = (x, y) => `translate(${number(x)} ${number(y)})`;
const rotate = (angle, x, y) => `rotate(${number(angle)} ${x} ${y})`;

/** Two fitted robot arms assemble the canonical parts; the complete rocket flies away. */
export function bindReleaseArtwork(host) {
  const svg = host.tagName === 'svg' ? host : host.querySelector('svg');
  if (svg._releaseBinding) return svg._releaseBinding;
  const doc = svg.ownerDocument, make = tag => doc.createElementNS('http://www.w3.org/2000/svg', tag);
  const rocket = svg.querySelector('[data-rocket-assembly]'); rocket.setAttribute('data-factory-part', 'rocket');
  const pieces = Object.fromEntries([...rocket.querySelectorAll('[data-rocket-piece]')].map(n => [n.getAttribute('data-rocket-piece'), n]));
  const flame = rocket.querySelector('[data-rocket-flame]');
  const payloadPath = svg.querySelector('[data-rocket-payload]'), payload = make('g');
  payload.setAttribute('data-factory-part', 'payload'); payloadPath.parentNode.insertBefore(payload, payloadPath); payload.append(payloadPath);
  const backdrop = svg.querySelector('[data-scene-backdrop]'), backdropRest = backdrop.getAttribute('transform');
  const arms = [...svg.querySelectorAll('[data-rocket-arm]')].map(node => ({
    node, lower: node.querySelector('[data-robot-link="lower"]'), upper: node.querySelector('[data-robot-link="upper"]'),
    elbow: node.querySelector('[data-robot-joint="elbow"]'), hand: node.querySelector('[data-robot-gripper]'),
  }));
  const defs = make('defs'); svg.insertBefore(defs, svg.firstChild);
  const prefix = svg.querySelector('clipPath').id, clips = new Map();
  function reveal(node, name, amount, bounds) {
    let state = clips.get(name);
    if (!state) {
      const clip = make('clipPath'), rect = make('rect'), group = make('g');
      clip.id = `${prefix}-release-${name}`; clip.append(rect); defs.append(clip);
      group.setAttribute('data-factory-entry', name); node.parentNode.insertBefore(group, node); group.append(node);
      state = { group, rect, id: clip.id }; clips.set(name, state);
    }
    const [x, y, width, height] = bounds;
    for (const [attr, value] of Object.entries({x, y:y + height * (1 - amount), width, height:height * amount})) state.rect.setAttribute(attr, number(value));
    state.group.setAttribute('clip-path', amount === 1 ? 'none' : `url(#${state.id})`);
    node.setAttribute('data-factory-entry-progress', number(amount));
  }
  function positionArm(arm, dx, dy) {
    if (!dx && !dy) {
      for (const node of [arm.lower, arm.upper, arm.elbow, arm.hand]) node.removeAttribute('transform');
      return;
    }
    // Fixed-length links solve the wrist target, keeping both joints attached.
    const bx = 126, by = 270, ex = 100, ey = 208, wx = 151, wy = 203;
    const l1 = Math.hypot(ex - bx, ey - by), l2 = Math.hypot(wx - ex, wy - ey);
    const tx = wx + dx, ty = wy + dy, distance = Math.hypot(tx - bx, ty - by);
    const angle = Math.atan2(ty - by, tx - bx) - Math.acos(Math.max(-1, Math.min(1, (l1*l1 + distance*distance - l2*l2) / (2*l1*distance))));
    const nx = bx + l1 * Math.cos(angle), ny = by + l1 * Math.sin(angle);
    const lowerAngle = (angle - Math.atan2(ey - by, ex - bx)) * 180 / Math.PI;
    const upperAngle = (Math.atan2(ty - ny, tx - nx) - Math.atan2(wy - ey, wx - ex)) * 180 / Math.PI;
    arm.lower.setAttribute('transform', rotate(lowerAngle, bx, by));
    arm.upper.setAttribute('transform', `${translate(nx - ex, ny - ey)} ${rotate(upperAngle, ex, ey)}`);
    arm.elbow.setAttribute('transform', translate(nx - ex, ny - ey));
    arm.hand.setAttribute('transform', translate(dx, dy));
  }
  function paint(time, reduced = false) {
    const elapsed = Math.max(0, time - 2200), p = reduced ? 0 : elapsed % RELEASE_MOTION.duration / RELEASE_MOTION.duration;
    const active = !reduced && time >= 2200;
    const entry = (start, duration) => reduced ? 1 : 1 - (1 - clamp((time - start) / duration)) ** 3;
    svg.setAttribute('data-factory-stage', reduced ? 'Finished still' : RELEASE_MOTION.stages[Math.min(3, Math.floor(p * 4))]);
    const a = entry(0, 650);
    backdrop.setAttribute('transform', `${backdropRest} translate(200 214) scale(${number(.5 + .5 * a)}) translate(-200 -214)`);
    backdrop.setAttribute('opacity', number(a));
    reveal(svg.querySelector('[data-occluder="launch-platform"]').parentNode, 'platform', entry(70, 580), [102, 231, 217, 108]);
    reveal(pieces.body, 'rocket-body', entry(200, 650), [150, 108, 100, 170]);
    reveal(pieces['fin-left'], 'fin-left', entry(650, 600), [125, 215, 55, 75]);
    reveal(pieces['fin-right'], 'fin-right', entry(740, 600), [220, 215, 55, 75]);
    reveal(pieces.nose, 'nose', entry(1050, 600), [165, 65, 70, 70]);
    arms.forEach((arm, i) => reveal(arm.node, `robot-${i}`, entry(250 + i * 100, 650), [85, 185, 90, 105]));
    let lift = 0, bodyY = 0, finX = 0, finY = 0, noseY = 0, armX = 0, armY = 0;
    if (active) {
      if (p < .48) lift = -650 * clamp((p - .16) / .26) ** 2;
      else {
        bodyY = 240 * (1 - ramp(p, .48, .66));
        finX = -180 * (1 - ramp(p, .5, .78)); finY = 12 * (1 - ramp(p, .5, .78));
        noseY = -240 * (1 - ramp(p, .69, .86));
      }
      if (p < .48) { armX = -23 * ramp(p, .01, .12); armY = 18 * ramp(p, .01, .12); }
      else if (p < .56) { armX = -23 - 37 * ramp(p, .48, .56); armY = 18 + (27 + finY) * ramp(p, .48, .56); }
      else { const release = 1 - ramp(p, .79, .93); armX = Math.max(-60, finX) * release; armY = (45 + finY) * release; }
    }
    rocket.setAttribute('transform', translate(0, lift));
    const firing = active && p >= .16 && p < .42;
    flame.setAttribute('visibility', firing ? 'visible' : 'hidden');
    const ignition = ramp(p, .16, .19), flicker = .95 + .1 * Math.sin(elapsed / 65);
    flame.setAttribute('transform', reduced || !firing ? 'translate(0 0)' : `translate(200 269) scale(${number(flicker)} ${number(ignition * (1 + .12 * Math.sin(elapsed / 47)))}) translate(-200 -269)`);
    pieces.body.setAttribute('transform', translate(0, bodyY));
    pieces['fin-left'].setAttribute('transform', translate(finX, finY));
    pieces['fin-right'].setAttribute('transform', translate(-finX, finY));
    pieces.nose.setAttribute('transform', translate(0, noseY));
    // Empty space below the real platform hides the arrival reset of the next body.
    reveal(rocket, 'launch-bay', 1, [30, -700, 340, 982]);
    // This fixed bay bound is fully open above, with its floor at the platform.
    const bay = clips.get('launch-bay');
    bay.rect.setAttribute('y', -700); bay.rect.setAttribute('height', 982);
    bay.group.setAttribute('clip-path', reduced || !active || p < .48 ? 'none' : `url(#${bay.id})`);
    arms.forEach(arm => positionArm(arm, armX, armY));
    const code = reduced ? 1 : active ? p < .48 ? 1 : ramp(p, .72, .89) : entry(1200, 600);
    if (code === 1) { payloadPath.removeAttribute('stroke-dasharray'); payloadPath.removeAttribute('stroke-dashoffset'); payload.removeAttribute('visibility'); }
    else { payloadPath.setAttribute('stroke-dasharray', '80 80'); payloadPath.setAttribute('stroke-dashoffset', number(80 * (1 - code))); payload.setAttribute('visibility', code ? 'visible' : 'hidden'); }
  }
  svg._releaseBinding = paint; return paint;
}
