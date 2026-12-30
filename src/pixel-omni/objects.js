import { transitionPixelFrame } from './poses.js';
import { pixelLoopStep } from './loop-timing.js';
import * as workflow from './workflow-objects.js';

const DENSITY = 32;
const PAD = 6;
const TILE = DENSITY + PAD * 2;
const PHASES = 16;
const STEP_DURATION = 160;
const SPINNER_STEP_DURATION = 75;
const THOUGHT_SHIMMER_STEPS = 24;
const THOUGHT_SHIMMER_STEP_DURATION = 36;
const STAR_TWINKLE_STEP_DURATION = 320;
const QUESTION_CLEAR_PHASE = 12;
export const THOUGHT_DOTS = ['dot1', 'dot2', 'dot3'];
export const EMPTY_OBJECT_FRAME = { tile: TILE, pixels: [] };

function objectCanvas() {
  const cells = Array(TILE ** 2).fill('.');

  function dot(x, y, role) {
    const column = x + PAD, row = y + PAD;
    if (column >= 0 && column < TILE && row >= 0 && row < TILE) cells[row * TILE + column] = role;
  }

  function rect(x, y, width, height, role) {
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) dot(column, row, role);
    }
  }

  function panel(x, y, width, height, fill, rim = 'r') {
    rect(x + 1, y, width - 2, height, rim);
    rect(x, y + 1, width, height - 2, rim);
    rect(x + 1, y + 1, width - 2, height - 2, fill);
  }

  function ellipse(cx, cy, rx, ry, role) {
    for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x < Math.ceil(cx + rx); x++) {
        if (inEllipse(x, y, cx, cy, rx, ry)) dot(x, y, role);
      }
    }
  }

  function silhouette(contains, shade, rim = 'r') {
    for (let y = 0; y < DENSITY; y++) {
      for (let x = 0; x < DENSITY; x++) {
        if (!contains(x, y)) continue;
        const inner = contains(x - 1, y) && contains(x + 1, y) && contains(x, y - 1) && contains(x, y + 1);
        dot(x, y, inner ? shade(x, y) : rim);
      }
    }
  }

  return { cells, dot, rect, panel, ellipse, inEllipse, silhouette };
}

function inEllipse(x, y, cx, cy, rx, ry) {
  return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
}

function bubbleFill(x, y, cx, cy, rx, ry) {
  if (inEllipse(x, y, cx, cy, rx, ry)) return 'w';
  return y + .5 >= cy + 2 ? 'a' : 'h';
}

function inRoundedRect(x, y, left, top, width, height, radius) {
  if (x < left || x >= left + width || y < top || y >= top + height) return false;
  const cx = Math.max(left + radius, Math.min(x + .5, left + width - radius));
  const cy = Math.max(top + radius, Math.min(y + .5, top + height - radius));
  return Math.hypot(x + .5 - cx, y + .5 - cy) <= radius;
}

function reading({ dot, rect }, phase, inbetween) {
  const crown = [7, 6, 5, 4, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 7, 8];
  for (let x = 0; x < DENSITY; x++) {
    const edge = Math.min(x, DENSITY - x - 1);
    const top = crown[edge];
    const bottom = edge === 0 ? 23 : edge < 3 ? 25 : edge > 12 ? 28 : 27;
    rect(x, top, 1, bottom - top + 1, 'r');
    if (!edge) continue;
    rect(x, top + 1, 1, bottom - top - 4, edge === 15 ? 's' : edge === 14 || edge === 1 ? 'q' : 'p');
    dot(x, bottom - 3, 's');
    dot(x, bottom - 2, 'a');
    dot(x, bottom - 1, 'd');
  }

  const page = Math.floor(phase / 8);
  const beat = phase % 8 + inbetween;
  const turn = Math.max(0, Math.min(1, (beat - 4) / 3.5));
  const left = turn === 1 ? 1 - page : page;
  const right = turn > 0 ? 1 - page : page;
  const widths = [[8, 9, 6, 7], [6, 8, 9, 6]];
  rect(4, 8, 7, 2, left === 0 ? 'a' : 'v');
  rect(20, 9, 7, 1, right === 0 ? 'a' : 'v');
  [12, 15, 18, 21].forEach((y, index) => {
    const ink = Math.floor(beat) === index ? 'o' : 'l';
    rect(4, y, widths[left][index], 1, ink);
    rect(19, y, widths[right][3 - index], 1, ink);
  });

  if (beat < 4 || turn === 1) return;
  const sweep = Math.round(13 * (1 - 2 * turn));
  const reach = Math.max(1, Math.abs(sweep));
  for (let offset = 0; offset <= reach; offset++) {
    const x = sweep > 0 ? 16 + offset : 15 - offset;
    const lift = Math.round(offset * 4 / reach);
    const top = 8 - lift, bottom = 24 - Math.round(lift / 2);
    rect(x, top, 1, bottom - top + 1, offset === reach ? 's' : 'p');
    dot(x, top, 'q');
    dot(x, bottom, 's');
    if (offset > 1 && offset < reach - 1) {
      for (const y of [top + 4, top + 7, top + 10]) dot(x, y, 'l');
    }
  }
}

function searching({ dot, rect, ellipse }, phase, inbetween) {
  const time = phase + inbetween;
  const sweep = Math.min(time, PHASES - time);
  const dx = Math.min(2, Math.max(-2, Math.round(sweep - 3.5)));
  const dy = dx >= 1 ? 1 : 0;
  const lensX = 13.5 + dx, lensY = 13.5 + dy;
  for (let i = 0; i < 8; i++) {
    const x = 18 + i + dx, y = 18 + i + dy;
    rect(x, y, 2, 2, 'r');
    dot(x + 1, y, 'a');
  }
  ellipse(lensX, lensY, 8.5, 8.5, 'r');
  ellipse(lensX, lensY, 7.5, 7.5, 'd');
  ellipse(lensX - .4, lensY - .4, 7, 7, 'a');
  ellipse(lensX, lensY, 6.1, 6.1, 'c');
  ellipse(lensX - .25, lensY - .25, 5.8, 5.8, 'w');
  rect(11 + dx, 9 + dy, 4, 1, 'c');
  rect(9 + dx, 10 + dy, 2, 2, 'c');

  for (const [x, y, length] of [[10, 12, 8], [11, 14, 5], [12, 16, 7]]) {
    for (let column = x; column < x + length; column++) {
      if (inEllipse(column, y, lensX, lensY, 4.9, 4.9)) dot(column, y, 'c');
    }
  }
  if (dx === 2) rect(14, 14, 3, 1, 'b');
}

const thoughtBubble = [
  '.............rrrr..............',
  '..........rrrwwwwrrr...........',
  '.........rwwwwwwwwwwr..........',
  '........rwwwwwwwwwwwwr.........',
  '.......rwwwwwwwwwwwwwwrrr......',
  '....rrrwwwwwwwwwwwwwwwwwwrr....',
  '..rrwwwwwwwwwwwwwwwwwwwwwwwrr..',
  '.rwwwwwwwwwwwwwwwwwwwwwwwwwwr..',
  '.rwwwwwwwwwwwwwwwwwwwwwwwwwwwr.',
  'rwwwwwwwwwwwwwwwwwwwwwwwwwwwwr.',
  'rwwwwwwwwwwwwwwwwwwwwwwwwwwwwwr',
  'rwwwwwwwwwwwwwwwwwwwwwwwwwwwwwr',
  'rwwwwwwwwwwwwwwwwwwwwwwwwwwwwwr',
  'rwwwwwwwwwwwwwwwwwwwwwwwwwwwwwr',
  'rwwwwwwwwwwwwwwwwwwwwwwwwwwwwr.',
  '.raaaaaahhhhhhhhhhhhhhhaaaaaar.',
  '.rqqqqqqqqqqrrrrrrqqqqqqqqqqr..',
  '..rrqqqqqqrr......rrqqqqqqqrr..',
  '....rrrrrr..........rrqqqrr....',
  '......................rrr......',
  '...............................',
  '.....rr........................',
  '....rwwr.......................',
  '....rwwr.......................',
  '.....rr........................',
  '...............................',
  '..rr...........................',
  '..rr...........................',
];

function thinking({ dot, rect }) {
  const left = 1, top = 2;
  thoughtBubble.forEach((row, y) => [...row].forEach((role, x) => {
    if (role === '.') return;
    let fill = role === 'q' ? 'a' : role;
    if (role === 'w') {
      if (y < 13) {
        const touchesRim = thoughtBubble[y - 1]?.[x] === 'r' || row[x - 1] === 'r' || row[x + 1] === 'r';
        fill = touchesRim ? 'h' : 'w';
      } else {
        fill = bubbleFill(x, y, 15.5, 11, 12, 6);
      }
    }
    dot(left + x, top + y, fill);
  }));

  THOUGHT_DOTS.forEach((role, index) => {
    const x = left + 7 + index * 7, y = top + 9;
    rect(x + 1, y, 2, 4, role);
    rect(x, y + 1, 4, 2, role);
  });
}

function thoughtShimmer(frame) {
  return Array.from({ length: THOUGHT_SHIMMER_STEPS }, (_, step) => {
    const dotOpacity = Object.fromEntries(THOUGHT_DOTS.map((role, index) => {
      const angle = (step / THOUGHT_SHIMMER_STEPS - index / THOUGHT_DOTS.length) * 2 * Math.PI;
      const brightness = (1 + Math.cos(angle)) / 2;
      return [role, (.3 + .7 * brightness).toFixed(3)];
    }));
    return { ...frame, dotOpacity };
  });
}

function planning({ dot, panel, rect }, phase, inbetween) {
  panel(1, 5, 30, 24, 'p');
  rect(2, 6, 28, 4, 'a');
  rect(2, 10, 28, 1, 'd');
  rect(2, 27, 28, 1, 'q');
  for (const x of [8, 22]) {
    rect(x, 3, 3, 5, 'r');
    rect(x + 1, 3, 1, 2, 'h');
  }
  for (const x of [7, 14, 21, 28]) rect(x, 12, 1, 14, 'q');

  const time = phase + inbetween;
  const tasks = [
    [8, 13, 9, 1, 'h'],
    [13, 18, 10, 5, 'a'],
    [19, 23, 6, 9, 'h'],
  ];
  for (const [x, y, width, start, fill] of tasks) {
    const progress = Math.max(0, Math.min(1, (time - start) / 3));
    const length = Math.ceil(width * progress);
    rect(4, y + 1, 2, 1, length ? 'r' : 's');
    rect(x, y, length, 3, 'r');
    if (length > 2) rect(x + 1, y + 1, length - 2, 1, fill);
  }

  if (time >= 12) rect(26, 23, 3, 3, 'r');
  if (time >= 12.5) {
    rect(25, 24, 5, 1, 'r');
    rect(27, 22, 1, 5, 'r');
    dot(27, 24, 'h');
  }
}

function traceCard({ dot, rect }, x, y, width, height, progress) {
  if (progress >= 1) rect(x + 1, y + 1, width - 2, height - 2, 'w');
  const perimeter = 2 * (width + height) - 4;
  let remaining = Math.floor(perimeter * Math.min(1, progress));
  for (let offset = 0; offset < width && remaining > 0; offset++, remaining--) dot(x + offset, y, 'b');
  for (let offset = 1; offset < height && remaining > 0; offset++, remaining--) dot(x + width - 1, y + offset, 'b');
  for (let offset = width - 2; offset >= 0 && remaining > 0; offset--, remaining--) dot(x + offset, y + height - 1, 'b');
  for (let offset = height - 2; offset > 0 && remaining > 0; offset--, remaining--) dot(x, y + offset, 'b');
}

function designing(canvas, phase, inbetween) {
  const { panel, rect } = canvas;
  panel(1, 5, 30, 23, 'c');
  rect(2, 6, 3, 20, 'v');
  rect(5, 6, 1, 20, 'q');
  rect(6, 25, 24, 2, 'j');

  const time = phase + inbetween;
  rect(8, 8, Math.min(20, 2 + Math.floor(time * 10)), 3, 'b');
  if (time >= 2) rect(10, 9, 6, 1, 'w');

  traceCard(canvas, 8, 13, 12, 10, (time - 2) / 4);
  if (time >= 6) {
    // One preview tile and a pair of supporting cards form the finished layout.
    rect(10, 17, 8, 4, 'c');
    rect(12, 18, 4, 3, 'v');
    rect(13, 17, 2, 1, 'v');
    rect(10, 15, 3, 1, 'b');
  }
  traceCard(canvas, 22, 13, 6, 4, (time - 6) / 2.5);
  if (time >= 8.5) rect(24, 14, 2, 2, 'v');
  traceCard(canvas, 22, 19, 6, 4, (time - 8.5) / 2.5);
  if (time >= 11) rect(23, 20, 4, 1, 'b');
}

function processing({ dot, ellipse, silhouette }, phase) {
  silhouette((x, y) => inEllipse(x, y, 16, 16, 14, 14), (x, y) => y >= 26 ? 'q' : 'p');
  const rotation = phase / PHASES;
  const ringRadius = 8.15;
  const tail = .09, head = .82;
  for (let y = 5; y < 27; y++) {
    for (let x = 5; x < 27; x++) {
      const dx = x + .5 - 16, dy = y + .5 - 16;
      const distance = Math.hypot(dx, dy);
      if (distance < ringRadius - 1.6 || distance > ringRadius + 1.65) continue;
      const angle = (Math.atan2(dy, dx) / (2 * Math.PI) - rotation + 2) % 1;
      if (angle >= tail && angle <= head) dot(x, y, angle < .25 ? 't' : angle < .44 ? 'a' : angle < .60 ? 'd' : 'o');
    }
  }
  for (const [position, role, capRadius] of [[tail, 't', 1.45], [head, 'o', 1.65]]) {
    const angle = (rotation + position) * 2 * Math.PI;
    ellipse(16 + ringRadius * Math.cos(angle), 16 + ringRadius * Math.sin(angle), capRadius, capRadius, role);
  }
}

function statusBadge({ silhouette, rect }) {
  silhouette((x, y) => inRoundedRect(x, y, 3, 3, 26, 26, 7), (x, y) => y >= 25 ? 'q' : 'p');
  rect(11, 5, 10, 1, 'w');
}

function paused(canvas) {
  statusBadge(canvas);
  for (const left of [9, 18]) {
    canvas.silhouette((x, y) => inRoundedRect(x, y, left, 8, 5, 16, 1.5), () => 'd', 'o');
  }
}

function stopped(canvas) {
  statusBadge(canvas);
  canvas.silhouette((x, y) => inRoundedRect(x, y, 9, 9, 14, 14, 2), (x, y) => y < 20 ? 'd' : 'a', 'o');
  canvas.rect(12, 11, 8, 1, 'a');
}

// Draw the left hook first, then the curve, stem and separate dot.
const questionMark = [
  '...222233...',
  '..12222333..',
  '.1112..3334.',
  '111.....3344',
  '111......444',
  '.........444',
  '........444.',
  '.......444..',
  '......555...',
  '.....555....',
  '.....555....',
  '......55....',
  '............',
  '.....666....',
  '.....666....',
];

function waiting({ silhouette }, phase, inbetween) {
  // The tail joins the round badge as one silhouette, underneath the glyph.
  const tail = (x, y) => y >= 22 && y <= 29 && x >= 7 - Math.max(0, y - 26) && x <= 13 - Math.max(0, y - 24);
  const badge = (x, y) => inEllipse(x, y, 16, 14.5, 14.5, 13) || tail(x, y);
  silhouette(badge, (x, y) => bubbleFill(x, y, 16, 14.5, 11, 9.75));
  const revealed = phase - 2;
  const cleared = Math.max(0, Math.floor((phase + inbetween - QUESTION_CLEAR_PHASE) * 4.5));
  const visibleMark = (x, y) => {
    if (y < 7 + cleared) return false;
    const step = Number(questionMark[y - 7]?.[x - 10]);
    return step > 0 && step <= revealed;
  };
  silhouette(visibleMark, () => 'r', 'o');
}

const definitions = {
  reading: ['Reading', reading, 3],
  searching: ['Searching', searching, 9],
  planning: ['Planning', planning, 13],
  'run-history': ['AUTO - Run history', workflow.runHistory, 10, false, workflow.RUN_HANDOFF_PHASE],
  'overnight-run': ['AUTO - Overnight run', workflow.overnightRun, 10, false, workflow.RUN_HANDOFF_PHASE],
  'fetching-data': ['Fetching Data', workflow.fetching, 13],
  analyzing: ['Analyzing', workflow.analyzing, 13],
  writing: ['Writing', workflow.writing, 13],
  designing: ['Designing', designing, 13],
  testing: ['Testing', workflow.testing, 13],
  processing: ['Processing', processing],
  paused: ['Paused', paused, 0, true],
  stopped: ['Stopped', stopped, 0, true],
  waiting: ['Waiting for You', waiting, 11, false, QUESTION_CLEAR_PHASE],
  thinking: ['Thinking', thinking],
  folder: ['Folder', workflow.folder, 13],
  browsing: ['Browsing', workflow.browsing, 13],
  chatting: ['Chatting', workflow.chatting, 13],
  'pull-requests': ['PR - Diff Review', workflow.diffReview, 11.5, false, workflow.REVIEW_HANDOFF_PHASE],
  'resolve-comment': ['PR - Resolve a Comment', workflow.resolveComment, 11.5, false, workflow.REVIEW_HANDOFF_PHASE],
  tasks: ['Tasks', workflow.tasks, 13],
  subagents: ['Subagents', workflow.subagents, 13],
  terminal: ['Terminal', workflow.terminal, 13],
  'search-text': ['Search text', workflow.searchText, 13],
  spaces: ['Spaces', workflow.spaces, 13],
  diffs: ['Diffs', workflow.diffs, 13],
};
export const PIXEL_OBJECTS = Object.entries(definitions).map(([id, [label, draw, still = 11, steady = false, holdPhase]]) =>
  ({ id, label, draw, still, steady, holdPhase }));

const pacedObjects = new Set([
  'reading', 'searching', 'planning', 'run-history', 'overnight-run',
  'fetching-data', 'analyzing', 'writing', 'designing', 'testing', 'waiting', 'folder',
  'browsing', 'chatting', 'pull-requests', 'resolve-comment', 'tasks', 'subagents', 'terminal', 'search-text', 'spaces', 'diffs',
]);

// Advance the finished content and its replacement inside the existing frame.
// Each entry describes the part of the object that belongs to the page or run.
const pageAdvances = {
  planning: { area: [2, 11, 28, 16], axis: 'x', edge: 's' },
  analyzing: { area: [3, 11, 26, 15], axis: 'x', edge: 's' },
  writing: { area: [6, 5, 19, 22], edge: 's' },
  designing: { area: [6, 7, 24, 17], axis: 'x', edge: 'j' },
  testing: { area: [7, 8, 18, 19], edge: 's' },
  chatting: { area: [0, 0, 32, 32] },
  subagents: { area: [1, 11, 30, 18], axis: 'x', edge: 's' },
  terminal: { area: [3, 11, 26, 16], edge: 'k' },
  spaces: { area: [3, 5, 26, 22], axis: 'x', edge: 's' },
  diffs: { area: [3, 11, 26, 16], edge: 's' },
};

function advancePage(from, to, { area: [left, top, width, height], axis = 'y', edge }) {
  const inPage = ({ x, y }) => x >= left + PAD && x < left + PAD + width
    && y >= top + PAD && y < top + PAD + height;
  const start = (axis === 'x' ? left : top) + PAD;
  const span = axis === 'x' ? width : height;
  const outgoing = from.pixels.filter(inPage);
  const incoming = to.pixels.filter(inPage);
  const oldFrame = from.pixels.filter(pixel => !inPage(pixel));
  const newFrame = to.pixels.filter(pixel => !inPage(pixel));
  const steps = 10;

  return Array.from({ length: steps }, (_, index) => {
    const progress = (index + 1) / steps;
    const offset = Math.round(span * progress ** 2 * (3 - 2 * progress));
    if (offset === 0) return from;
    if (offset === span) return to;
    const pixels = [...(progress < .5 ? oldFrame : newFrame)];
    for (const pixel of outgoing) {
      const moved = { ...pixel, [axis]: pixel[axis] - offset };
      if (inPage(moved)) pixels.push(moved);
    }
    for (const pixel of incoming) {
      const moved = { ...pixel, [axis]: pixel[axis] + span - offset };
      if (edge && pixel[axis] === start) moved.role = edge;
      if (inPage(moved)) pixels.push(moved);
    }
    return { tile: TILE, pixels };
  });
}

const framesByObject = new WeakMap();
const transitions = new WeakMap();

function drawObjectFrame(draw) {
  const canvas = objectCanvas();
  draw(canvas);
  const pixels = canvas.cells.flatMap((role, index) => role === '.' ? [] :
    [{ x: index % TILE, y: Math.floor(index / TILE), role }]);
  return { tile: TILE, pixels };
}

function addOvernightStars(artwork) {
  const bothStars = drawObjectFrame(workflow.overnightStars).pixels;
  const twinkles = [0, 1].map(index => drawObjectFrame(canvas => workflow.overnightStars(canvas, index)).pixels);
  const combine = (frame, stars) => ({ ...frame, pixels: [...frame.pixels, ...stars] });
  const twinkleFrames = artwork.frames.map(frame => twinkles.map(stars => combine(frame, stars)));
  return { ...artwork, frames: twinkleFrames.map(([frame]) => frame), twinkleFrames, still: combine(artwork.still, bothStars) };
}

export function objectArtwork(object) {
  if (framesByObject.has(object)) return framesByObject.get(object);
  const shimmer = object.id === 'thinking';
  const substeps = pacedObjects.has(object.id) ? 2 : 1;
  const frames = Array.from({ length: object.steady || shimmer ? 1 : PHASES * substeps }, (_, frame) =>
    drawObjectFrame(canvas => object.draw(canvas, Math.floor(frame / substeps), (frame % substeps) / substeps)));
  const stepDuration = object.id === 'processing' ? SPINNER_STEP_DURATION : STEP_DURATION / substeps;
  const pageAdvance = pageAdvances[object.id];
  const still = frames[object.still * substeps];
  const holdAfter = object.holdPhase === undefined ? frames.length : object.holdPhase * substeps;
  if (pageAdvance) frames.push(...advancePage(frames.at(-1), frames[0], pageAdvance));
  let artwork = shimmer
    ? { frames: thoughtShimmer(frames[0]), still: frames[0], stepDuration: THOUGHT_SHIMMER_STEP_DURATION }
    : { frames, still, stepDuration, holdAfter };
  if (object.id === 'overnight-run') artwork = addOvernightStars(artwork);
  framesByObject.set(object, artwork);
  return artwork;
}

export function objectFrameAtTime(artwork, elapsed) {
  const phase = pixelLoopStep(elapsed, artwork.stepDuration, artwork.frames.length, artwork.holdAfter);
  if (!artwork.twinkleFrames) return artwork.frames[phase];
  // The laptop holds its completed result while the stars keep alternating.
  const twinkle = Math.floor(elapsed / STAR_TWINKLE_STEP_DURATION) % 2;
  return artwork.twinkleFrames[phase][twinkle];
}

export function objectTransitionFrame(from, to, progress) {
  if (progress <= 0) return from;
  if (progress >= 1) return to;
  let targets = transitions.get(from);
  if (!targets) transitions.set(from, targets = new WeakMap());
  let frames = targets.get(to);
  if (!frames) targets.set(to, frames = new Map());
  if (!frames.has(progress)) {
    const frame = transitionPixelFrame({ ...to, initial: from }, progress, 'dissolve-in-place');
    const dotOpacity = progress < .5 ? from.dotOpacity : to.dotOpacity;
    frames.set(progress, dotOpacity ? { ...frame, dotOpacity } : frame);
  }
  return frames.get(progress);
}
