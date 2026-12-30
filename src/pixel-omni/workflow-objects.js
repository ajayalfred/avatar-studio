function progress(time, start, duration) {
  return Math.max(0, Math.min(1, (time - start) / duration));
}

function ease(amount) {
  return amount ** 2 * (3 - 2 * amount);
}

function textLine(rect, x, y, words, amount, ink) {
  const width = words.reduce((sum, word) => sum + word, words.length - 1);
  const end = x + Math.floor(width * amount);
  for (const word of words) {
    rect(x, y, Math.max(0, Math.min(word, end - x)), 1, ink);
    x += word + 1;
  }
  return end;
}

function checkmark(dot, x, y, ink = 'g') {
  for (const [dx, dy] of [[0, 1], [1, 2], [2, 3], [3, 2], [4, 1], [5, 0]]) {
    dot(x + dx, y + dy, ink);
  }
}

const completionCheck = [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]];
export const RUN_HANDOFF_PHASE = 11;
const RUN_HANDOFF_DURATION = 4.5;

function drawCompletion(rect, left, top, ink, amount = 1) {
  const visible = Math.round(completionCheck.length * amount);
  for (const [x, y] of completionCheck.slice(0, visible)) rect(left + x, top + y, 1, 2, ink);
}

function clipRows(rect, start, end) {
  return (x, y, width, height, ink) => {
    const top = Math.max(start, y), bottom = Math.min(end, y + height);
    if (top < bottom) rect(x, top, width, bottom - top, ink);
  };
}

const clockHands = [[0, -3], [2, -2], [3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2]];
const HISTORY_PAGE_HEIGHT = 21;

function drawHistoryPage(rect, top, rows) {
  rect(4, top, 17, HISTORY_PAGE_HEIGHT, 'r');
  rect(3, top + 1, 19, HISTORY_PAGE_HEIGHT - 2, 'r');
  rect(4, top + 1, 17, HISTORY_PAGE_HEIGHT - 2, 'h');
  rect(4, top + 1, 17, 3, 'a');
  rect(6, top + 4, 13, 1, 'r');
  rows.forEach((amount, index) => {
    const y = top + 6 + 6 * index;
    rect(14, y + 2, Math.ceil(5 * amount), 1, 'o');
    drawCompletion(rect, 6, y, 'o', amount);
  });
}

export function runHistory({ dot, ellipse, panel, rect }, phase, inbetween) {
  const time = phase + inbetween;
  const top = 10, bottom = top + HISTORY_PAGE_HEIGHT;
  const travel = ease(progress(time, RUN_HANDOFF_PHASE, RUN_HANDOFF_DURATION));
  const offset = Math.round(HISTORY_PAGE_HEIGHT * travel);

  panel(8, 2, 19, 24, 'p');
  drawCompletion(rect, 11, 4, 'g');
  rect(19, 6, 5, 1, 'o');

  // File the completed page while a fresh record follows it through the stack.
  const paper = clipRows(rect, top, bottom);
  drawHistoryPage(paper, top - offset, [progress(time, 2, 3), progress(time, 5.6, 3.6)]);
  if (offset > 0) drawHistoryPage(paper, bottom - offset, [0, 0]);

  ellipse(24.5, 24.5, 6.5, 6.5, 'r');
  ellipse(24.5, 24.5, 5.5, 5.5, 'a');
  ellipse(24.5, 24.5, 4, 4, 'w');
  dot(21, 24, 'l');
  dot(24, 27, 'l');
  const tick = Math.floor(clockHands.length * progress(time, 0, 10)) % clockHands.length;
  const [x, y] = clockHands[tick];
  for (let step = 0; step <= 3; step++) dot(24 + Math.round(x * step / 3), 24 + Math.round(y * step / 3), 'o');
  dot(25, 24, 'o');
  dot(26, 25, 'o');
}

export function overnightStars({ dot, rect }, brightStar) {
  [[11, 6], [29, 9]].forEach(([x, y], index) => {
    dot(x, y, 'a');
    if (brightStar === undefined || brightStar === index) {
      rect(x - 1, y, 3, 1, 'a');
      rect(x, y - 1, 1, 3, 'a');
    }
  });
}

export function overnightRun({ inEllipse, panel, rect, silhouette }, phase, inbetween) {
  const time = phase + inbetween;
  const travel = ease(progress(time, RUN_HANDOFF_PHASE, RUN_HANDOFF_DURATION));
  silhouette((x, y) => inEllipse(x, y, 23, 6.5, 5.7, 5.7)
    && !inEllipse(x, y, 26, 4.9, 4.73, 4.73), () => 'a');

  panel(4, 12, 24, 16, 'h');
  rect(6, 14, 20, 12, 'n');
  rect(1, 27, 30, 2, 'r');
  rect(2, 27, 28, 1, 'p');
  rect(3, 29, 26, 1, 'r');
  rect(13, 27, 6, 1, 'h');

  const written = Math.round(12 * progress(time, 1, 6.5));
  rect(10, 23, 12, 1, 'k');
  // Scroll the finished result off the screen as one item.
  const offset = Math.round(10 * travel);
  const screen = clipRows(rect, 14, 26);
  screen(10, 23 - offset, written, 1, 't');
  drawCompletion(screen, 13, 16 - offset, 'm', progress(time, 7.5, 2.5));
}

export function writing({ rect }, phase, inbetween) {
  const time = phase + inbetween;
  rect(4, 1, 24, 30, 'r');
  rect(5, 2, 22, 28, 'p');
  rect(6, 3, 20, 1, 'w');
  rect(25, 5, 1, 24, 'q');
  rect(6, 28, 20, 1, 'q');
  rect(8, 6, 13, 2, 'a');
  rect(8, 9, 9, 1, 'r');
  rect(8, 11, 16, 1, 'q');

  const lines = [[14, [4, 5, 4]], [17, [6, 3, 5]], [20, [3, 5, 4]], [25, [5, 3]]];
  lines.forEach(([y, words], index) => {
    const start = 1 + index * 2.7;
    const amount = progress(time, start, 2.45);
    const end = textLine(rect, 8, y, words, amount, 'o');
    if (time >= start - .25 && time < start + 2.4) rect(end, y - 1, 1, 3, 'r');
  });
}

export function fetching({ rect, ellipse, dot, panel }, phase, inbetween) {
  const center = 11.5, radius = 10.5;
  rect(1, 7, 21, 18, 'r');
  ellipse(center, 25, radius, 4.5, 'r');
  rect(2, 7, 19, 18, 'a');
  ellipse(center, 25, radius - 1, 3.5, 'a');
  rect(18, 8, 3, 17, 'd');
  for (let x = 2; x <= 20; x++) {
    const edge = (x + .5 - center) / radius;
    const curve = Math.round(3 * Math.sqrt(1 - edge ** 2));
    dot(x, 12 + curve, 'r');
    dot(x, 18 + curve, 'r');
  }
  ellipse(center, 7, radius, 4.5, 'r');
  ellipse(center, 7, radius - 1, 3.5, 'h');
  ellipse(center, 6.5, 7, 2, 'p');

  const time = phase + inbetween;
  const activeTier = 2 - Math.floor((time - .5) / 1.35);
  [12, 18, 24].forEach((y, tier) => {
    const active = tier === activeTier;
    rect(5, y, active ? 5 : 3, 1, active ? 'w' : 'h');
  });

  const railLeft = 19, railCenter = railLeft + 5;
  panel(railLeft, 7, 11, 20, 'p', 'p');
  rect(railCenter, 15, 1, 10, 'q');
  for (let row = 0; row < 4; row++) rect(railCenter - row, 9 + row, row * 2 + 1, 1, 'o');
  rect(railCenter - 1, 13, 3, 3, 'o');
  // Read the three tiers before sending one packet up the rail.
  if (time >= 4.5 && time < 10.5) {
    const lift = Math.round(11 * progress(time, 4.5, 6));
    rect(railCenter - 1, 24 - lift, 3, 2, 'r');
  } else if (time >= 10.5) {
    const remaining = 3 - Math.floor(3 * progress(time, 13, 2.5));
    rect(railCenter - 1, 13, 3, remaining, 'g');
  }
}

export function analyzing({ panel, rect, dot }, phase, inbetween) {
  const time = phase + inbetween;
  panel(1, 5, 30, 23, 'p');
  rect(2, 6, 28, 4, 'a');
  rect(2, 9, 28, 1, 'd');
  for (const x of [4, 7, 10]) dot(x, 7, 'w');
  rect(21, 7, 7, 1, 'h');
  rect(11, 11, 1, 14, 'q');
  for (const y of [13, 17, 21]) rect(13, y, 15, 1, 'q');
  rect(13, 24, 15, 1, 'l');

  const bars = [[13, 6, 1, 'h'], [19, 12, 4, 'a'], [25, 8, 7, 'h']];
  for (const [x, height, start, fill] of bars) {
    const drawn = Math.ceil(height * progress(time, start, 2.5));
    rect(x, 24 - drawn, 4, drawn, 'r');
    if (drawn > 1) rect(x + 1, 25 - drawn, 2, drawn - 1, fill);
  }
  rect(4, 13, 5, 2, time >= 11 ? 'b' : 'j');
  rect(4, 17, 4, 1, time >= 11 ? 'o' : 's');
  rect(4, 20, 5, 1, time >= 11.5 ? 'l' : 'q');
  // Compare the finished bars and mark the largest value.
  if (time >= 10) rect(13, 12, 6, 1, 'b');
  if (time >= 11) rect(19, 11, 4, 2, 'b');
}

export function testing({ panel, rect, dot }, phase, inbetween) {
  const time = phase + inbetween;
  panel(4, 4, 24, 27, 'd');
  rect(5, 5, 22, 25, 'a');
  rect(7, 6, 18, 22, 'p');
  rect(7, 27, 18, 1, 'q');
  panel(10, 1, 12, 7, 'd');
  rect(12, 2, 8, 1, 'a');
  rect(14, 4, 4, 1, time >= 12 ? 'm' : 'h');

  [10, 16, 22].forEach((y, index) => {
    const run = progress(time, 1 + index * 3.5, 2.75);
    const width = index === 1 ? 7 : 8;
    rect(16, y, width, 1, 'o');
    rect(16, y + 2, width, 1, 'q');
    if (run === 1) {
      checkmark(dot, 9, y);
    } else {
      rect(9, y, 4, 4, 'l');
      rect(10, y + 1, 2, 2, 'p');
    }
    rect(16, y + 2, Math.floor(width * run), 1, run === 1 ? 'g' : 'b');
  });
}

export function folder({ panel, rect }, phase, inbetween) {
  const time = phase + inbetween;
  panel(1, 4, 13, 12, 'd');
  panel(1, 8, 30, 18, 'd');
  rect(2, 5, 10, 3, 'a');

  const flap = 13 + Math.round(4 * (progress(time, 0, 3) - progress(time, 10, 3)));
  const page = 17 - Math.round(12 * (progress(time, 2.5, 2.5) - progress(time, 6, 3.5)));
  // Draw the paper behind the flap so it disappears into the folder.
  if (time >= 2.5 && page < flap) {
    panel(6, page, 20, flap + 2 - page, 'p');
    viewportRect(rect, 8, page + 2, 15, 1, page, flap, 'w');
    viewportRect(rect, 9, page + 5, 10, 2, page, flap, 'a');
    viewportRect(rect, 9, page + 9, 12, 1, page, flap, 'o');
    viewportRect(rect, 9, page + 12, 9, 1, page, flap, 'l');
  }
  panel(0, flap, 32, 29 - flap, 'a');
  rect(1, flap + 1, 30, 1, 'h');
  rect(30, flap + 2, 1, 26 - flap, 'd');
  rect(1, 26, 30, 2, 'd');
  rect(4, flap + 5, 9, 1, 'h');
  rect(4, flap + 7, 6, 1, 'h');
}

function viewportRect(rect, x, y, width, height, top, bottom, ink) {
  const start = Math.max(top, y);
  rect(x, start, width, Math.max(0, Math.min(bottom, y + height) - start), ink);
}

export function browsing({ panel, rect, dot }, phase, inbetween) {
  panel(1, 4, 30, 25, 'p');
  rect(2, 5, 28, 5, 'a');
  rect(2, 10, 28, 1, 'd');
  for (const x of [4, 7, 10]) dot(x, 7, 'w');
  panel(13, 6, 14, 3, 'w', 'w');
  rect(15, 7, 7, 1, 'b');
  rect(3, 11, 26, 16, 'w');
  rect(27, 12, 1, 13, 'q');

  const time = phase + inbetween;
  const travel = Math.min(time, 16 - time);
  const scroll = Math.round(13 * ease(progress(travel, 1, 5.5)));
  const content = [
    [5, 13, 20, 6, 'c'], [7, 15, 10, 1, 'b'], [7, 17, 7, 1, 'v'],
    [5, 21, 16, 1, 'o'], [5, 24, 13, 1, 'l'],
    [5, 28, 8, 7, 't'], [15, 28, 10, 2, 'b'], [15, 32, 8, 1, 'l'],
    [5, 37, 18, 1, 'o'],
  ];
  for (const [x, y, width, height, ink] of content) viewportRect(rect, x, y - scroll, width, height, 12, 26, ink);
  rect(27, 12 + Math.round(scroll * .62), 1, 4, 'v');
}

export function chatting({ panel, rect, dot }, phase, inbetween) {
  const time = phase + inbetween;
  panel(1, 4, 22, 12, 'p');
  rect(3, 15, 4, 2, 'r');
  rect(3, 17, 2, 1, 'r');
  rect(4, 15, 2, 1, 'p');
  textLine(rect, 5, 8, [5, 7], progress(time, .5, 2), 'o');
  textLine(rect, 5, 11, [4, 5], progress(time, 2.5, 2), 'l');

  const entrance = progress(time, 4.75, 2.75);
  if (entrance === 0) return;
  const growth = ease(entrance);
  const width = Math.max(3, Math.round(21 * growth));
  const height = Math.max(3, Math.round(12 * growth));
  panel(31 - width, 28 - height, width, height, 'h');
  if (width >= 6) {
    rect(25, 27, 4, 2, 'r');
    rect(27, 29, 2, 1, 'r');
    rect(26, 27, 2, 1, 'h');
  }
  if (entrance < 1) return;

  if (time < 9) {
    for (let i = 0; i < 3; i++) dot(16 + i * 4, 21, Math.floor(time * 2) % 3 === i ? 'o' : 'l');
  } else {
    textLine(rect, 14, 20, [4, 7], progress(time, 9, 1.75), 'o');
    textLine(rect, 14, 23, [6, 3], progress(time, 10.75, 1.75), 'o');
  }
}

export const REVIEW_HANDOFF_PHASE = 12;

function reviewHandoff(time) {
  return ease(progress(time, REVIEW_HANDOFF_PHASE, 3.5));
}

function drawReviewBadge({ ellipse, rect }, x, y, scale, checked) {
  if (scale === 0) return;
  const radius = 5.6 * scale;
  ellipse(x + .5, y + .5, radius, radius, 'r');
  if (radius > 1) ellipse(x + .5, y + .5, radius - 1, radius - 1, 'm');
  if (radius >= 5) drawCompletion(rect, x - 3, y - 2, 'reviewCheck', checked);
}

function drawReviewDiff(rect, top, time) {
  rect(5, top + 1, 22, 5, 'f');
  rect(5, top + 8, 22, 5, 'reviewSurface');
  rect(7, top + 3, 3, 1, 'e');
  rect(7, top + 10, 3, 1, 'reviewInk');
  rect(8, top + 9, 1, 3, 'reviewInk');
  rect(12, top + 3, 10, 2, 'e');
  rect(12, top + 10, 12, 2, 'reviewInk');

  for (const [row, start, color] of [[1, .75, 'e'], [8, 3.75, 'reviewInk']]) {
    if (time < start || time >= start + 2.75) continue;
    const scan = Math.round(18 * progress(time, start, 2.25));
    rect(5 + scan, top + row, 4, 1, color);
    rect(5 + scan, top + row + 4, 4, 1, color);
    rect(5 + scan, top + row, 1, 5, color);
  }
}

export function diffReview(canvas, phase, inbetween) {
  const { panel, rect } = canvas;
  const time = phase + inbetween;
  const handoff = reviewHandoff(time);
  panel(2, 4, 28, 24, 'p');
  rect(3, 5, 26, 5, 'h');
  rect(3, 10, 26, 1, 'd');
  rect(5, 7, 7, 2, 'r');
  rect(14, 7, 4, 2, 't');

  const height = 14, top = 12, bottom = top + height;
  const offset = Math.round(height * handoff);
  const viewport = clipRows(rect, top, bottom);
  drawReviewDiff(viewport, top - offset, time);
  if (offset > 0) drawReviewDiff(viewport, bottom - offset, 0);

  drawReviewBadge(canvas, 25, 7, ease(progress(time, 7, 1.75)) * (1 - handoff), progress(time, 8.75, 2.25));
}

function drawReviewComment({ panel, rect }, open, scale) {
  const width = Math.round((8 + 7 * open) * scale);
  const height = Math.round((7 + 4 * open) * scale);
  if (width < 3 || height < 3) return;
  const x = Math.round(28 - 3.5 * open - width / 2);
  const y = 16 - Math.ceil(height / 2);
  const fill = open > 0 ? 'w' : 'h';
  if (width >= 6) {
    rect(x + 1, y + height - 2, 3, 3, 'r');
    rect(x, y + height - 1, 2, 3, 'r');
  }
  panel(x, y, width, height, fill);
  if (width >= 6) rect(x + 1, y + height - 2, 2, 1, fill);
  const dots = width >= 13 ? 3 : width >= 10 ? 2 : 1;
  const dotWidth = Math.min(2, width - 2);
  for (let index = 0; index < dots; index++) {
    const offset = Math.floor((width - 4 * (dots - 1) - dotWidth) / 2) + index * 4;
    rect(x + offset, 15, dotWidth, dots > 1 ? 2 : 1, 'r');
  }
}

export function resolveComment(canvas, phase, inbetween) {
  const { panel, rect } = canvas;
  const time = phase + inbetween;
  const handoff = reviewHandoff(time);
  const open = ease(progress(time, .75, 3));
  const edit = progress(time, 5, 2.75);
  panel(2, 4, 25, 24, 'p');
  rect(3, 5, 23, 5, 'h');
  rect(3, 9, 23, 1, 'd');
  for (const x of [5, 9, 13]) rect(x, 6, 2, 2, 'r');
  rect(6, 13, 12, 1, 'l');
  rect(6, 22, 13, 1, 'l');
  rect(6, 25, 7, 1, 's');

  // Scroll the edited line out before the next comment enters.
  const viewport = clipRows(rect, 16, 20);
  const offset = Math.round(4 * handoff);
  viewport(4, 16 - offset, Math.round(20 * open), 4, edit === 1 ? 'reviewSurface' : 'h');
  viewport(6, 17 - offset, 9 + Math.round(5 * edit), 2, edit === 1 ? 'reviewInk' : 'o');
  if (offset > 0) viewport(6, 21 - offset, 9, 2, 'o');

  const closing = ease(progress(time, 7.75, 1.5));
  if (closing < 1) drawReviewComment(canvas, open, 1 - closing);
  drawReviewBadge(canvas, 25, 17, ease(progress(time, 8.5, 1.5)) * (1 - handoff), progress(time, 10, 1.5));
  if (handoff > .5) drawReviewComment(canvas, 0, progress(handoff, .5, .5));
}

export function tasks({ panel, rect }, phase, inbetween) {
  panel(1, 4, 30, 24, 'p');
  rect(2, 5, 28, 4, 'a');
  rect(2, 9, 28, 1, 'd');
  rect(4, 7, 7, 1, 'w');
  for (const x of [11, 21]) rect(x, 11, 1, 15, 'q');
  for (const x of [3, 13, 23]) rect(x, 11, 6, 1, 'l');
  panel(3, 21, 6, 4, 'h', 's');
  panel(13, 21, 6, 4, 'h', 's');

  function drawCard(x, complete) {
    // Keep cards inside the board as they enter and leave the column lanes.
    function strip(left, y, width, role) {
      const start = Math.max(2, left);
      rect(start, y, Math.max(0, Math.min(30, left + width) - start), 1, role);
    }

    strip(x + 1, 14, 5, 'r');
    for (const y of [15, 16, 17]) {
      strip(x, y, 7, 'r');
      strip(x + 1, y, 5, complete ? 'm' : 'w');
    }
    strip(x + 1, 18, 5, 'r');
    if (complete) {
      for (const [dx, dy] of [[2, 2], [3, 3], [4, 2], [5, 1]]) strip(x + dx, 14 + dy, 1, 'o');
    } else {
      strip(x + 2, 16, 3, 'o');
    }
  }

  const time = phase + inbetween;
  const x = 3 + Math.round(10 * (progress(time, 2, 3) + progress(time, 6, 3)));
  const departure = Math.round(8 * ease(progress(time, 12, 2.75)));
  drawCard(x + departure, time >= 9.5);
  const arrival = Math.round(8 * ease(progress(time, 13, 2.5)));
  drawCard(-5 + arrival, false);
}

export function subagents({ panel, rect, dot }, phase, inbetween) {
  const time = phase + inbetween;
  panel(0, 1, 32, 30, 'p', 'p');
  panel(10, 3, 12, 8, 'a');
  rect(13, 6, 6, 2, 'w');
  rect(15, 11, 2, Math.ceil(5 * progress(time, .5, 2)), 'r');

  [1, 11, 21].forEach((x, index) => {
    const start = 2.5 + index * 2.75;
    const length = Math.ceil(10 * progress(time, start, 1.25));
    if (index === 0) rect(16 - length, 15, length, 2, 'r');
    if (index === 2) rect(16, 15, length, 2, 'r');
    const drop = Math.ceil(6 * progress(time, start + 1.25, 1.25));
    rect(x + 4, 16, 2, drop, 'r');
    const arrived = time >= start + 2.5;
    panel(x, 22, 10, 7, arrived ? 'h' : 'p');
    if (arrived) {
      dot(x + 3, 25, 'r');
      dot(x + 6, 25, 'r');
    } else {
      rect(x + 3, 25, 4, 1, 'q');
    }
  });
}

const terminalCommand = [
  ['110', '101', '110', '101'],
  ['101', '101', '101', '111'],
  ['101', '111', '111', '101'],
];

export function terminal({ panel, rect, dot }, phase, inbetween) {
  const time = phase + inbetween;
  panel(1, 5, 30, 23, 'n');
  rect(2, 6, 28, 4, 'k');
  rect(2, 10, 28, 1, 'o');
  for (const x of [4, 7, 10]) dot(x, 7, x === 4 ? 'm' : 'j');
  rect(22, 7, 6, 1, 'j');
  for (let i = 0; i < 5; i++) dot(5 + Math.min(i, 4 - i), 13 + i, 'm');

  const typed = Math.floor(terminalCommand.length * progress(time, 1, 4));
  terminalCommand.slice(0, typed).forEach((glyph, index) => {
    glyph.forEach((row, y) => [...row].forEach((cell, x) => {
      if (cell === '1') dot(10 + index * 4 + x, 13 + y, 'w');
    }));
  });
  if (time < 5.5) rect(10 + typed * 4, 13, 2, 4, 'm');
  if (time >= 5.5) rect(5, 20, Math.floor(19 * progress(time, 5.5, 3.75)), 1, 'j');
  if (time >= 9.25) {
    checkmark(dot, 5, 22, 'm');
    rect(13, 23, 11, 2, 'm');
  }
}

export function searchText({ rect, dot, ellipse, inEllipse }, phase, inbetween) {
  const time = phase + inbetween;
  const sweep = Math.min(time, 16 - time);
  const secondLine = ease(progress(sweep, 1.5, 2.5));
  const thirdLine = ease(progress(sweep, 4.5, 2.5));
  const lensX = 17 + Math.round(-3 * secondLine + 5 * thirdLine);
  const lensY = 9.5 + Math.round(5 * secondLine + 5 * thirdLine);
  const aperture = 6.2;
  const rows = [[9, 5, 7, 3], [14, 3, 7, 5], [19, 6, 6, 3], [25, 5, 5, 2]];

  function drawText(draw, underLens) {
    draw(5, 5, 8, 2, 'a');
    for (const [y, lead, word, tail] of rows) {
      const wordX = 6 + lead;
      const match = underLens && Math.abs(y + .5 - lensY) <= 2;
      if (match) draw(wordX - 1, y - 1, word + 2, 4, 'c');
      draw(5, y, lead, 2, 'l');
      draw(wordX, y, word, 2, match ? 'o' : 'l');
      draw(wordX + word + 1, y, tail, 2, 'l');
    }
  }

  rect(2, 1, 23, 30, 'o');
  rect(3, 2, 21, 28, 'p');
  rect(23, 2, 1, 28, 'q');
  drawText(rect, false);

  for (let offset = 5; offset <= 10; offset++) {
    const x = lensX + offset, y = Math.floor(lensY) + offset;
    rect(x, y, 3, 3, 'o');
    dot(x + 1, y + 1, 'a');
  }
  ellipse(lensX, lensY, 8.6, 8.6, 'o');
  ellipse(lensX, lensY, 7.4, 7.4, 'a');
  ellipse(lensX, lensY, aperture, aperture, 'w');

  // Repaint the same text through the lens so the highlight travels with it.
  drawText((x, y, width, height, role) => {
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) {
        if (inEllipse(column, row, lensX, lensY, aperture, aperture)) dot(column, row, role);
      }
    }
  }, true);
}

const spaceTiles = [
  [4, 6, [[2, 2, 6, 1], [2, 4, 4, 1]]],
  [17, 6, [[2, 2, 2, 2], [5, 2, 2, 2], [2, 5, 2, 1], [5, 5, 2, 1]]],
  [4, 17, [[2, 2, 6, 3], [3, 5, 2, 1]]],
  [17, 17, [[2, 4, 2, 2], [5, 2, 2, 4]]],
];

export function spaces({ panel, rect }, phase, inbetween) {
  panel(2, 4, 28, 24, 'p');
  const time = phase + inbetween;
  spaceTiles.forEach(([x, y, marks], index) => {
    panel(x, y, 11, 9, 'w', 's');
    const tile = progress(time, .5 + index * 3, 2.25);
    const drawn = Math.ceil(tile * 7);
    rect(x + 1, y + 1, 9, drawn, index % 2 ? 'h' : 't');
    if (tile === 1) {
      for (const [dx, dy, width, height] of marks) rect(x + dx, y + dy, width, height, 'r');
    }
  });
}

export function diffs({ panel, rect, dot }, phase, inbetween) {
  const time = phase + inbetween;
  panel(1, 4, 30, 25, 'p');
  rect(2, 5, 28, 5, 'n');
  for (const x of [4, 7, 10]) dot(x, 7, 'j');
  rect(20, 7, 7, 1, 'w');
  rect(8, 12, 13, 1, 'l');
  rect(8, 25, 16, 1, 'l');

  const removed = Math.ceil(26 * progress(time, 1.5, 3));
  const added = Math.ceil(26 * progress(time, 6, 3));
  rect(3, 14, removed, 4, 'f');
  rect(3, 19, added, 5, 'm');
  if (removed > 5) rect(5, 16, 4, 1, 'e');
  if (added > 5) {
    rect(5, 21, 3, 1, 'o');
    rect(6, 20, 1, 3, 'o');
  }
  rect(11, 16, Math.max(0, Math.min(12, removed - 8)), 1, 'e');
  rect(11, 21, Math.max(0, Math.min(15, added - 8)), 1, 'o');
}
