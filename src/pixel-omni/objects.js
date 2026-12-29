import { transitionPixelFrame } from './poses.js';

const DENSITY = 32;
const PAD = 6;
const TILE = DENSITY + PAD * 2;
const PHASES = 16;
const STEP_DURATION = 160;
const SPINNER_STEP_DURATION = 50;
const THOUGHT_SHIMMER_STEPS = 24;
const THOUGHT_SHIMMER_STEP_DURATION = 36;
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

  return { cells, dot, rect, panel, ellipse, silhouette };
}

function inEllipse(x, y, cx, cy, rx, ry) {
  return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
}

function inRoundedRect(x, y, left, top, width, height, radius) {
  if (x < left || x >= left + width || y < top || y >= top + height) return false;
  const cx = Math.max(left + radius, Math.min(x + .5, left + width - radius));
  const cy = Math.max(top + radius, Math.min(y + .5, top + height - radius));
  return Math.hypot(x + .5 - cx, y + .5 - cy) <= radius;
}

function writing({ panel, rect }, phase) {
  panel(5, 1, 22, 30, 'p');
  rect(25, 3, 1, 26, 'q');
  rect(6, 28, 19, 2, 'q');
  rect(7, 2, 16, 1, 'w');
  rect(9, 5, 11, 2, 'a');
  rect(9, 7, 8, 1, 'h');
  rect(22, 5, 2, 2, 'h');
  rect(22, 7, 2, 1, 'a');
  rect(9, 10, 14, 1, 's');

  const rows = [[12, [4, 3, 5]], [15, [6, 3, 2]], [18, [3, 5]], [22, [5, 3, 4]], [25, [6, 3]]];
  let cursor = [9, 12];
  rows.forEach(([y, words], index) => {
    const elapsed = phase - 1 - index * 2;
    if (elapsed < 0) return;
    const width = words.reduce((sum, word) => sum + word, words.length - 1);
    const written = Math.min(width, 2 + elapsed * 7);
    let x = 9;
    for (const word of words) {
      rect(x, y, Math.max(0, Math.min(word, 9 + written - x)), 1, 'l');
      x += word + 1;
    }
    cursor = [9 + written, y];
  });
  if (phase <= 11 && phase !== 0) rect(cursor[0], cursor[1] - 1, 1, 3, 'o');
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
  const beat = phase % 8;
  rect(4, 8, 7, 2, page === 0 ? 'a' : 'v');
  rect(20, 9, 7, 1, page === 0 ? 'a' : 'v');
  const widths = page === 0 ? [8, 9, 6, 7] : [6, 8, 9, 6];
  [12, 15, 18, 21].forEach((y, index) => {
    rect(4, y, widths[index], 1, beat === index ? 'o' : 'l');
    rect(19, y, widths[3 - index], 1, beat === index + 2 ? 'o' : 'l');
  });

  if (beat < 4) return;
  const progress = (beat - 4 + inbetween) / 4;
  const sweep = Math.round(12 * (1 - 2 * progress));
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

function searching({ dot, rect, ellipse }, phase) {
  const dx = [-2, -2, -1, -1, 0, 1, 1, 2, 2, 2, 2, 1, 1, 0, -1, -2][phase];
  const dy = phase >= 5 && phase <= 11 ? 1 : 0;
  for (let i = 0; i < 11; i++) {
    rect(19 + i + dx, 19 + i + dy, 3, 3, 'r');
    dot(20 + i + dx, 20 + i + dy, 'd');
    dot(20 + i + dx, 19 + i + dy, 'a');
  }
  ellipse(12.5 + dx, 12.5 + dy, 12.5, 12.5, 'r');
  ellipse(12.5 + dx, 12.5 + dy, 11.5, 11.5, 'd');
  ellipse(11.9 + dx, 11.9 + dy, 10.5, 10.5, 'a');
  ellipse(12.5 + dx, 12.5 + dy, 9.4, 9.4, 'c');
  ellipse(12 + dx, 12 + dy, 8.6, 8.6, 'w');
  rect(8 + dx, 6 + dy, 5, 1, 'c');
  rect(6 + dx, 8 + dy, 2, 2, 'c');
  rect(5 + dx, 10 + dy, 1, 3, 'c');

  for (const [x, y, length] of [[7, 11, 12], [9, 14, 7], [10, 17, 11]]) {
    for (let column = x; column < x + length; column++) {
      if (inEllipse(column, y, 12.5 + dx, 12.5 + dy, 7, 7)) dot(column, y, 'c');
    }
  }
  if (phase >= 8 && phase <= 11) rect(13, 14, 4, 1, 'b');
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
  '.rwwwwwwwwwwwwwwwwwwwwwwwwwwwr.',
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
    if (role !== '.') dot(left + x, top + y, role);
  }));

  THOUGHT_DOTS.forEach((role, index) => {
    const x = left + 7 + index * 7, y = top + 10;
    rect(x + 1, y, 2, 4, role);
    rect(x, y + 1, 4, 2, role);
  });
}

function thoughtShimmer(frame) {
  return Array.from({ length: THOUGHT_SHIMMER_STEPS }, (_, step) => {
    const dotOpacity = Object.fromEntries(THOUGHT_DOTS.map((role, index) => {
      const angle = (step / THOUGHT_SHIMMER_STEPS - index / THOUGHT_DOTS.length) * 2 * Math.PI;
      const brightness = (1 + Math.cos(angle)) / 2;
      return [role, (.67 + .33 * brightness).toFixed(3)];
    }));
    return { ...frame, dotOpacity };
  });
}

function planning({ panel, rect }, phase) {
  panel(2, 5, 28, 24, 'p');
  rect(3, 6, 26, 6, 'a');
  rect(3, 11, 26, 1, 'd');
  for (const x of [8, 22]) {
    rect(x, 3, 3, 5, 'r');
    rect(x + 1, 3, 1, 2, 'h');
  }
  for (let day = 0; day < 6; day++) {
    const x = 7 + day % 3 * 7, y = 15 + Math.floor(day / 3) * 6;
    rect(x, y, 4, 4, day === Math.min(5, Math.floor(phase / 2)) ? 'o' : 'q');
  }
}

function fetching({ rect, ellipse, dot, panel }, phase) {
  rect(2, 6, 24, 19, 'r');
  ellipse(14, 25, 12, 5, 'r');
  rect(3, 6, 22, 19, 'a');
  ellipse(14, 25, 11, 4, 'a');
  rect(22, 7, 3, 19, 'd');
  ellipse(14, 6, 12, 5, 'r');
  ellipse(14, 6, 11, 4, 'h');
  ellipse(14, 6, 8, 2.5, 'p');

  const activeTier = 2 - Math.floor((phase - 1) / 3);
  for (let x = 3; x < 25; x++) {
    const curve = Math.floor(3.8 * Math.sqrt(1 - ((x + .5 - 14) / 11) ** 2));
    [7, 14, 21].forEach((y, tier) => {
      dot(x, y + curve, tier === activeTier ? 'h' : 'd');
      if (tier > 0 && x > 5 && x < 23) dot(x, y + curve + 1, tier === activeTier ? 'p' : 'h');
    });
  }
  for (const y of [11, 18, 25]) rect(5, y, 2, 1, 'h');
  const y = phase < 3 || phase > 13 ? 16 : phase < 7 ? 14 : 12;
  panel(21, y, 11, 13, 'p');
  rect(25, y + 3, 3, 2, 'o');
  rect(23, y + 5, 7, 2, 'o');
  rect(25, y + 7, 3, 4, 'o');
}

function analyzing({ panel, rect }, phase) {
  panel(1, 5, 30, 23, 'p');
  rect(2, 6, 28, 4, 'a');
  rect(2, 9, 28, 1, 'd');
  rect(4, 7, 2, 1, 'w');
  rect(7, 7, 1, 1, 'h');
  rect(9, 7, 1, 1, 'h');
  rect(22, 7, 6, 1, 'h');
  rect(12, 11, 1, 14, 's');
  rect(4, 13, 6, 2, 'a');
  rect(4, 16, phase >= 6 && phase < 14 ? 6 : 4, 1, 'l');
  rect(4, 20, 6, 2, 'j');
  rect(4, 23, 5, 1, 'l');
  for (const y of [13, 17, 21]) rect(15, y, 12, 1, 'q');
  rect(15, 24, 13, 1, 'l');
  const bars = [[16, 3, 4, 7, 'd'], [20, 6, 7, 10, 'v'], [24, 9, 10, 8, 'b']];
  for (const [x, start, before, after, color] of bars) {
    const progress = Math.max(0, Math.min(1, (phase - start) / 2, (15 - phase) / 3));
    const height = Math.round(before + (after - before) * progress);
    rect(x, 24 - height, 3, height, color);
  }
}

function designing({ panel, rect }, phase) {
  panel(1, 5, 30, 23, 'c');
  rect(2, 6, 3, 20, 'v');
  rect(5, 6, 1, 20, 'q');
  rect(6, 25, 24, 2, 'j');
  const segments = [
    [10, 10, 15, 2], [23, 12, 2, 10], [10, 20, 13, 2], [10, 12, 2, 8],
    [16, 12, 2, 8], [18, 15, 5, 2],
  ];
  segments.slice(0, Math.floor(phase / 2) + 1).forEach(([x, y, width, height], index) => {
    rect(x, y, width, height, index < 4 ? 'b' : 'o');
  });
}

function testing({ panel, rect, dot }, phase) {
  panel(4, 4, 24, 27, 'd');
  rect(5, 5, 22, 25, 'a');
  rect(7, 6, 18, 22, 'p');
  rect(7, 27, 18, 1, 'q');
  panel(10, 1, 12, 7, 'd');
  rect(12, 2, 8, 1, 'a');
  rect(14, 4, 4, 1, 'h');
  [11, 17, 23].forEach((y, index) => {
    if (phase >= 2 + index * 4) {
      for (const [x, dy] of [[9, 1], [10, 2], [11, 1], [12, 0]]) dot(x, y + dy, 'g');
    } else {
      rect(9, y, 4, 4, 'u');
      rect(10, y + 1, 2, 2, 'p');
    }
    rect(15, y + 1, index === 1 ? 7 : 8, 1, 'l');
    if (index < 2) rect(15, y + 3, 5, 1, 's');
  });
}

function processing({ dot, ellipse, silhouette }, phase) {
  silhouette((x, y) => inEllipse(x, y, 16, 16, 14, 14), (x, y) => y >= 26 ? 'q' : 'p');
  const rotation = phase / PHASES;
  const tail = .09, head = .82;
  for (let y = 5; y < 27; y++) {
    for (let x = 5; x < 27; x++) {
      const dx = x + .5 - 16, dy = y + .5 - 16;
      const radius = Math.hypot(dx, dy);
      if (radius < 7.55 || radius > 10.8) continue;
      const angle = (Math.atan2(dy, dx) / (2 * Math.PI) - rotation + 2) % 1;
      if (angle >= tail && angle <= head) dot(x, y, angle < .25 ? 't' : angle < .44 ? 'a' : angle < .60 ? 'd' : 'o');
    }
  }
  for (const [position, role, radius] of [[tail, 't', 1.45], [head, 'o', 1.65]]) {
    const angle = (rotation + position) * 2 * Math.PI;
    ellipse(16 + 9.15 * Math.cos(angle), 16 + 9.15 * Math.sin(angle), radius, radius, role);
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

function waiting({ silhouette }, phase) {
  // The tail joins the round badge as one silhouette, underneath the glyph.
  const tail = (x, y) => y >= 22 && y <= 29 && x >= 7 - Math.max(0, y - 26) && x <= 13 - Math.max(0, y - 24);
  const badge = (x, y) => inEllipse(x, y, 16, 14.5, 14.5, 13) || tail(x, y);
  silhouette(badge, (x, y) => inEllipse(x, y, 14.5, 12.5, 14.5, 12.5) ? 'w' : 'p');
  const revealed = phase - 2;
  const visibleMark = (x, y) => {
    const step = Number(questionMark[y - 7]?.[x - 10]);
    return step > 0 && step <= revealed;
  };
  silhouette(visibleMark, () => 'r', 'o');
}

function folder({ panel, rect }, phase, inbetween) {
  panel(1, 4, 13, 12, 'd');
  panel(1, 8, 30, 18, 'd');
  rect(2, 5, 10, 3, 'a');
  const progress = phase + inbetween;
  const top = 10 - Math.round(5 * Math.max(0, Math.min(1, (progress - 2) / 3, (14 - progress) / 3)));
  rect(4, top, 23, 14 - top, 'q');
  rect(5, top, 21, 13 - top, 'p');
  rect(8, top + 2, 8, 1, 's');
  if (top < 9) rect(8, top + 4, 12, 1, 'l');
  panel(0, 13, 32, 15, 'a');
  rect(1, 14, 29, 1, 'h');
  rect(30, 15, 1, 11, 'd');
  rect(1, 25, 30, 2, 'd');
  rect(4, 18, 10, 1, 'h');
  rect(4, 19, 7, 1, 'h');
}

function terminal({ panel, rect, dot }, phase) {
  panel(1, 5, 30, 23, 's');
  rect(2, 6, 28, 4, 'a');
  rect(2, 9, 28, 1, 'd');
  for (const [x, role] of [[4, 'w'], [6, 'h'], [8, 'h']]) dot(x, 7, role);
  rect(22, 7, 6, 1, 'h');
  rect(3, 11, 26, 15, 'n');
  rect(4, 12, 24, 1, 'k');
  for (let i = 0; i < 5; i++) dot(6 + Math.min(i, 4 - i), 15 + i, 'm');

  const command = [['110', '101', '110', '101'], ['101', '101', '101', '111'], ['101', '111', '111', '101']];
  const typed = Math.min(3, Math.floor(phase / 2));
  command.slice(0, typed).forEach((glyph, index) => {
    glyph.forEach((row, y) => [...row].forEach((cell, x) => {
      if (cell === '1') dot(11 + index * 4 + x, 15 + y, 'm');
    }));
  });
  if (phase < 8 && phase % 2 === 0) rect(11 + typed * 4, 15, 1, 4, 'w');
  if (phase >= 8 && phase < 11) rect(6, 22, (phase - 7) * 4, 1, 'v');
  if (phase >= 11) {
    for (const [x, y] of [[6, 22], [7, 23], [8, 22], [9, 21]]) dot(x, y, 'm');
    rect(12, 22, 12, 1, 'j');
  }
}

const definitions = {
  reading: ['Reading', reading, 3],
  searching: ['Searching', searching, 9],
  thinking: ['Thinking', thinking],
  planning: ['Planning', planning],
  'fetching-data': ['Fetching Data', fetching],
  analyzing: ['Analyzing', analyzing],
  writing: ['Writing', writing, 12],
  designing: ['Designing', designing],
  testing: ['Testing', testing],
  processing: ['Processing', processing],
  paused: ['Paused', paused, 0, true],
  stopped: ['Stopped', stopped, 0, true],
  waiting: ['Waiting for You', waiting],
  folder: ['Folder', folder],
  terminal: ['Terminal', terminal],
};
export const PIXEL_OBJECTS = Object.entries(definitions).map(([id, [label, draw, still = 11, steady = false]]) =>
  ({ id, label, draw, still, steady }));

const framesByObject = new WeakMap();
const transitions = new WeakMap();

export function objectArtwork(object) {
  if (framesByObject.has(object)) return framesByObject.get(object);
  const shimmer = object.id === 'thinking';
  const substeps = object.id === 'reading' || object.id === 'folder' ? 2 : 1;
  const frames = Array.from({ length: object.steady || shimmer ? 1 : PHASES * substeps }, (_, frame) => {
    const canvas = objectCanvas();
    object.draw(canvas, Math.floor(frame / substeps), (frame % substeps) / substeps);
    const pixels = canvas.cells.flatMap((role, index) => role === '.' ? [] :
      [{ x: index % TILE, y: Math.floor(index / TILE), role }]);
    return { tile: TILE, pixels };
  });
  const stepDuration = object.id === 'processing' ? SPINNER_STEP_DURATION : STEP_DURATION / substeps;
  const artwork = shimmer
    ? { frames: thoughtShimmer(frames[0]), still: frames[0], stepDuration: THOUGHT_SHIMMER_STEP_DURATION }
    : { frames, still: frames[object.still * substeps], stepDuration };
  framesByObject.set(object, artwork);
  return artwork;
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
