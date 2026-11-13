// Layout-only movement: live SVG nodes and their animation controller stay intact.
function randomGroups(count, random) {
  const indices = Array.from({ length: count }, (_, index) => index);
  for (let index = indices.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [indices[index], indices[other]] = [indices[other], indices[index]];
  }
  // Keep plenty of solo chat rows, with pairs and trios mixed through the list.
  const clusters = Math.floor(count / 8);
  const sizes = Array(count - 5 * clusters).fill(1);
  for (let index = 0; index < clusters; index++) sizes.push(2, 3);
  for (let index = sizes.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [sizes[index], sizes[other]] = [sizes[other], sizes[index]];
  }
  const groups = [];
  let offset = 0;
  for (const take of sizes) {
    groups.push(indices.slice(offset, offset + take));
    offset += take;
  }
  return groups;
}

// OKLab measures visible color separation more reliably than RGB distance.
function perceptualColor(hex) {
  const rgb = hex.replace('#', '').match(/../g).map(channel => {
    const value = parseInt(channel, 16) / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  const [r, g, b] = rgb;
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const lightness = .2104542553 * l + .793617785 * m - .0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s;
  const blue = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return { lightness, a, b: blue, hue: Math.atan2(blue, a) * 180 / Math.PI };
}

function colorRelationships(colors) {
  const palette = colors.map(perceptualColor);
  const peak = (angle, center, width) => Math.exp(-(((angle - center) / width) ** 2));
  return palette.map(first => palette.map(second => {
    const difference = Math.abs(first.hue - second.hue);
    const angle = Math.min(difference, 360 - difference);
    const distance = Math.hypot(first.lightness - second.lightness, first.a - second.a, first.b - second.b);
    const related = peak(angle, 45, 28);
    const contrast = peak(angle, 155, 35);
    // Duplicate/near-duplicate colors should not disappear into each other.
    const similarity = 6 * Math.max(0, 1 - distance / .11) ** 2 + (distance < .035 ? 8 : 0);
    return { related, contrast, harmony: Math.max(.75 * related, contrast) - similarity,
      boundary: Math.min(1, distance / .16) - similarity };
  }));
}

function permutations(items) {
  return items.length < 2 ? [items] : items.flatMap((item, index) =>
    permutations(items.filter((_, other) => other !== index)).map(rest => [item, ...rest]));
}
const orders = [[], ...[1, 2, 3].map(count => permutations(Array.from({ length: count }, (_, index) => index)))];
// Front neighbors overlap slightly less than either does with the back avatar.
const neighbors = {
  1: [], 2: [[0, 1, 1]], 3: [[0, 1, 1], [1, 2, 1], [0, 2, .7]],
};

function coordinatedGroup(group, relationships) {
  const pair = (first, second) => relationships[group[first]][group[second]];
  let harmony = 0, pairs = 0, pattern = 0;
  for (let first = 0; first < group.length; first++) {
    for (let second = first + 1; second < group.length; second++) {
      harmony += pair(first, second).harmony;
      pairs++;
    }
  }
  if (group.length === 3) {
    // Two neighboring hues, balanced by an accent across the color wheel.
    for (const [a, b, c] of orders[3]) {
      pattern = Math.max(pattern, (pair(a, b).related + pair(a, c).contrast + pair(b, c).contrast) / 3);
    }
  }
  let bestOrder = group, bestBoundary = -Infinity;
  for (const order of orders[group.length]) {
    const boundary = neighbors[group.length].reduce((sum, [a, b, weight]) => sum + weight * pair(order[a], order[b]).boundary, 0);
    if (boundary > bestBoundary) {
      bestBoundary = boundary;
      bestOrder = order.map(index => group[index]);
    }
  }
  const weight = neighbors[group.length].reduce((sum, edge) => sum + edge[2], 0);
  return { group: bestOrder, score: harmony / (pairs || 1) + .65 * pattern + .35 * bestBoundary / (weight || 1) };
}

export function createHuddleGroups(colors, random = Math.random) {
  if (!colors.length) return [];
  const relationships = colorRelationships(colors);
  const candidates = [];
  for (let attempt = 0; attempt < 192; attempt++) {
    const groups = randomGroups(colors.length, random).map(group => coordinatedGroup(group, relationships));
    candidates.push({ groups: groups.map(item => item.group), score: groups.reduce((sum, item) => sum + item.score, 0) });
  }
  candidates.sort((first, second) => second.score - first.score);
  // Keep variety, but only choose among groupings close to the strongest result.
  const strongest = candidates.slice(0, 8).filter(candidate => candidate.score >= candidates[0].score - .5);
  return strongest[Math.floor(random() * strongest.length)].groups;
}

const poses = {
  // Center offsets, tilt, stacking depth, and scale relative to the selected size.
  1: [[0, 0, 0, 0, 1]],
  2: [[-.31, .04, -6, 0, 1], [.31, -.02, 6, 1, 1]],
  3: [[-.27, .12, -7, 1, .72], [0, -.30, 0, 0, 1.12], [.27, .12, 7, 2, .72]],
};

export function getHuddleTargets(groups, width, size, cardWidth) {
  const inset = Math.min(16, Math.max(0, (width - cardWidth) / 2));
  const xScale = Math.max(0, Math.min(1, (width - cardWidth - 2 * inset) / (1.10 * size)));
  const targets = [], rows = [];
  let height = 0;
  groups.forEach((group, groupIndex) => {
    const groupPoses = poses[group.length];
    const minY = Math.min(...groupPoses.map(([ , y, , , scale]) => y - scale / 2));
    const maxY = Math.max(...groupPoses.map(([ , y, , , scale]) => y + scale / 2));
    const rowHeight = (maxY - minY) * size + 24;
    const originY = height + 12 - minY * size;
    rows.push({ top: height, height: rowHeight });
    const originX = inset - Math.min(...groupPoses.map(([x, , , , scale]) => x * size * xScale - scale * cardWidth / 2));
    group.forEach((index, member) => {
      const [x, y, tilt, depth, scale] = groupPoses[member];
      targets[index] = {
        x: originX + x * size * xScale - scale * cardWidth / 2,
        y: originY + (y - scale / 2) * size,
        tilt, scale, depth: groupIndex * 3 + depth, group: groupIndex,
      };
    });
    height += rowHeight;
  });
  return { targets, rows, height };
}

export function createHuddleLayout(root, { random = Math.random } = {}) {
  const viewport = root.querySelector('.flat-avatar-viewport');
  const grid = root.querySelector('.flat-avatars');
  const cards = Array.from(grid.querySelectorAll('.flat-avatar'));
  const colors = cards.map(card => card.dataset.avatarColor);
  const stage = cards[0]?.querySelector('.flat-stage');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Map();
  let enabled = false, groups = [], frame = 0, destroyed = false;
  let lastWidth = 0, lastSize = 0;

  function cancelAnimations() {
    animations.forEach(animation => animation.cancel());
    animations.clear();
  }
  function resetStyles() {
    root.style.removeProperty('--huddle-height');
    grid.style.removeProperty('height');
    grid.style.removeProperty('--huddle-dividers');
    cards.forEach(card => {
      for (const property of ['transform', 'z-index', '--huddle-tilt']) card.style.removeProperty(property);
      delete card.dataset.huddleGroup;
    });
  }
  function fitHeight() {
    if (enabled) {
      const top = root.getBoundingClientRect().top + (window.scrollY || 0);
      root.style.setProperty('--huddle-height', `${Math.max(240, window.innerHeight - top - 12)}px`);
    }
  }
  function arrange(animate = true, resetScroll = false) {
    if (destroyed) return;
    const size = stage?.offsetWidth;
    if (!grid.clientWidth || !size) return;
    const before = cards.map(card => {
      const rect = card.getBoundingClientRect();
      return { left: rect.left, top: rect.top, scale: rect.width / card.offsetWidth };
    });
    cancelAnimations();
    root.dataset.huddled = String(enabled);
    fitHeight();
    if (resetScroll) viewport.scrollTop = 0;
    // Switching to the sidebar changes the width; measure after applying its CSS.
    const width = grid.clientWidth;
    lastWidth = width; lastSize = size;
    let targets;
    if (enabled) {
      const layout = getHuddleTargets(groups, width, size, cards[0].offsetWidth);
      targets = layout.targets;
      grid.style.height = `${layout.height}px`;
      const dividers = layout.rows.map(row => {
        const bottom = row.top + row.height;
        return `transparent ${bottom - 1}px, var(--line-color) ${bottom - 1}px, var(--line-color) ${bottom}px, transparent ${bottom}px`;
      });
      grid.style.setProperty('--huddle-dividers', `linear-gradient(to bottom, transparent 0px, ${dividers.join(', ')})`);
      cards.forEach((card, index) => {
        const target = targets[index];
        card.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) scale(${target.scale})`;
        card.style.zIndex = String(target.depth);
        card.style.setProperty('--huddle-tilt', `${target.tilt}deg`);
        card.dataset.huddleGroup = String(target.group);
      });
    } else resetStyles();
    const after = cards.map(card => card.getBoundingClientRect());
    if (!animate || motion.matches) return;
    cards.forEach((card, index) => {
      const x = targets?.[index].x ?? 0, y = targets?.[index].y ?? 0;
      const scale = targets?.[index].scale ?? 1;
      const dx = before[index].left - after[index].left, dy = before[index].top - after[index].top;
      if ((Math.abs(dx) + Math.abs(dy) < .5 && Math.abs(before[index].scale - scale) < .001) || !card.animate) return;
      const animation = card.animate([
        { transform: `translate3d(${x + dx}px, ${y + dy}px, 0) scale(${before[index].scale})` },
        { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})` },
      ], { duration: 800, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      animations.set(card, animation);
      animation.onfinish = () => { if (animations.get(card) === animation) animations.delete(card); };
    });
  }
  function resize() {
    if (!enabled || destroyed || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      fitHeight();
      if (grid.clientWidth !== lastWidth || stage?.offsetWidth !== lastSize) arrange();
    });
  }
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
  observer?.observe(grid);
  if (stage) observer?.observe(stage);
  window.addEventListener('resize', resize);
  const onMotionChange = () => { if (motion.matches) cancelAnimations(); };
  motion.addEventListener('change', onMotionChange);
  return {
    setEnabled(value) {
      if (destroyed || enabled === value) return;
      enabled = value;
      if (enabled) {
        groups = createHuddleGroups(colors, random);
      }
      arrange(true, true);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimations();
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', onMotionChange);
      delete root.dataset.huddled;
      resetStyles();
      viewport.scrollTop = 0;
    },
  };
}
