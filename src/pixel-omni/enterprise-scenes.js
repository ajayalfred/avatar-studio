// Draw at the final grid pitch. These geometries are shared by both avatar
// collections; owning-avatar palettes are applied by the activity sampler.
const geometry = new Map();
export const ENTERPRISE_SCENES = Object.freeze([
  'thinking', 'planning', 'fetching-data', 'analyzing', 'summarizing', 'writing',
  'designing', 'building', 'testing', 'evaluating', 'using-tools', 'coordinating',
  'waiting', 'paused', 'stopped', 'processing',
]);

function drawing(art, action, step) {
  const flat = Boolean(art.layers), base = flat ? 'b' : 'B', ink = flat ? 'i' : 'E';
  const outline = flat ? 'o' : 'O', shade = flat ? 'd' : 'D', light = flat ? 'l' : 'L';
  const limit = Math.floor(art.tile * .6);
  const w = action === 'thinking' ? art.tile : action === 'processing' ? limit - 2 : limit;
  const h = action === 'thinking' ? Math.floor(art.tile * .6) : w;
  const pixels = new Map();
  const put = (x, y, role) => {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < w && y < h) pixels.set(`${x}:${y}`, {x, y, role});
  };
  const rect = (role, x0, y0, x1, y1) => {
    for (let y = Math.round(y0); y <= Math.round(y1); y++)
      for (let x = Math.round(x0); x <= Math.round(x1); x++) put(x, y, role);
  };
  const line = (role, x0, y0, x1, y1) => {
    const length = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= length; i++) put(x0 + (x1 - x0) * i / length, y0 + (y1 - y0) * i / length, role);
  };
  const circle = (role, cx, cy, radius) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (Math.hypot(x - cx, y - cy) <= radius) put(x, y, role);
  };
  const panel = (x, y, width, height, fill = '_paper') => {
    rect(outline, x, y, x + width - 1, y + height - 1);
    if (width > 2 && height > 2) rect(fill, x + 1, y + 1, x + width - 2, y + height - 2);
  };
  const cx = (w - 1) / 2, cy = (h - 1) / 2;

  if (action === 'thinking') {
    // A single broad rounded cloud reaches the tile's upper-right corner.
    // Paired square dots sit exactly at its center, excluding the quiet tail.
    let bodyH = h - 3;
    if (bodyH % 2) bodyH--;
    const inside = (x, y) => {
      if (y < 0 || y >= bodyH) return false;
      const inset = y === 0 || y === bodyH - 1 ? (w >= 16 ? 3 : 2)
        : y === 1 || y === bodyH - 2 ? 1 : 0;
      return x >= inset && x < w - inset;
    };
    for (let y = 0; y < bodyH; y++) for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const rim = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => !inside(x + dx, y + dy));
      put(x, y, rim ? outline : '_paper');
    }
    const spacing = w >= 16 ? 4 : 3, span = spacing * 2 + 2;
    const start = (w - span) / 2, row = (bodyH - 2) / 2;
    for (let i = 0; i < 3; i++) rect(i === Math.floor(step / 2) % 3 ? ink : base,
      start + i * spacing, row, start + i * spacing + 1, row + 1);
    put(3, bodyH + 1, outline); put(1, bodyH + 2, outline);
  } else if (action === 'planning') {
    panel(0, 0, w, h);
    const columns = [1, Math.floor(cx), w - 2];
    rect(base, 1, 1, w - 2, 1);
    for (let i = 0; i < 3; i++) {
      const x = columns[i], selected = Math.floor(step / 2) % 3 === i;
      rect(selected ? ink : base, x, 3, x, Math.min(h - 2, 4 + (i % 2)));
      if (w >= 10 && x + 1 < w - 1) rect(selected ? base : shade, x + 1, 3, x + 1, 4);
    }
  } else if (action === 'fetching-data') {
    const dw = Math.max(4, w - 4);
    panel(0, 1, dw, h - 1, base);
    rect(outline, 1, 0, dw - 2, 0);
    for (const y of [Math.floor(h / 3), Math.floor(h * 2 / 3)]) rect(outline, 1, y, dw - 2, y);
    put(1, 1 + step % Math.max(1, h - 2), '_paper');
    const y = Math.floor(cy);
    line(outline, dw, y, w - 1, y);
    put(w - 2, y - 1, outline); put(w - 2, y + 1, outline);
    put(dw + step % (w - dw), y, base);
  } else if (action === 'analyzing') {
    panel(0, 0, w, h);
    const positions = [2, Math.floor(cx), w - 3];
    for (let i = 0; i < 3; i++) {
      const height = 1 + (step + i * 2) % Math.max(2, h - 4);
      const x = positions[i];
      rect(i === step % 3 ? ink : base, x, h - 2 - height, x, h - 2);
      if (w >= 10) rect(shade, x + 1, h - 2 - height, x + 1, h - 2);
    }
  } else if (action === 'summarizing') {
    const pw = Math.ceil(w * .65), front = w - pw;
    panel(0, 0, pw, h - 2);
    for (let y = 2; y < h - 3; y += 2) rect(shade, 1, y, pw - 2, y);
    panel(front, 2, pw, h - 2);
    const end = Math.min(w - 2, front + 1 + step % Math.max(2, pw - 2));
    rect(ink, front + 1, 4, end, 4);
    if (h >= 9) rect(base, front + 1, 6, w - 3, 6);
  } else if (action === 'writing') {
    panel(1, 0, w - 1, h);
    rect(shade, 2, 2, w - 2, 2);
    const row = h >= 10 ? 5 : 4, end = 2 + step % Math.max(2, w - 4);
    if (end > 2) rect(base, 2, row, end - 1, row);
    rect(ink, end, row - 1, end, row + 1);
  } else if (action === 'designing') {
    panel(0, 0, w, h);
    rect(base, 1, 1, w - 2, 1);
    const sidebar = Math.max(2, Math.floor(w / 3));
    rect(shade, sidebar, 3, sidebar, h - 2);
    rect(outline, sidebar + 2, 3, w - 2, Math.min(5, h - 3));
    const y = Math.min(h - 2, 4 + step % Math.max(2, h - 5));
    put(w - 3, y, base); put(w - 2, y + 1, ink);
  } else if (action === 'building') {
    const bw = Math.floor((w - 1) / 2), bh = Math.max(3, Math.floor(h / 3));
    panel(0, h - bh, bw, bh, base);
    panel(w - bw, h - bh, bw, bh, shade);
    const bob = [2, 1, 0, 0, 0, 0, 1, 2][step] % Math.max(2, h - bh * 2 + 1);
    panel(Math.floor((w - bw) / 2), h - bh * 2 - bob, bw, bh, step < 4 ? base : light);
  } else if (action === 'testing') {
    const side = Math.floor((w - 1) / 2);
    for (let i = 0; i < 4; i++) {
      const x = i % 2 * (w - side), y = Math.floor(i / 2) * (h - side);
      panel(x, y, side, side);
      const passed = i <= Math.floor(step / 2);
      put(x + Math.floor(side / 2), y + Math.floor(side / 2), passed ? base : shade);
      if (passed && side >= 5) {
        put(x + 1, y + 2, ink); put(x + 2, y + 3, ink); put(x + 3, y + 2, ink);
      }
    }
  } else if (action === 'evaluating') {
    panel(0, 1, w, h - 1);
    rect(outline, Math.floor(cx) - 1, 0, Math.floor(cx) + 1, 2);
    put(Math.floor(cx), 1, base);
    const rows = h >= 10 ? [4, 7, 9] : [3, 5];
    rows.forEach((y, i) => {
      const available = w - 3, length = 1 + (step + i * 2) % available;
      rect(shade, 1, y, w - 2, y); rect(i === step % rows.length ? ink : base, 1, y, length, y);
    });
  } else if (action === 'using-tools') {
    const bob = step < 4 ? 0 : 1, hx = w - 3, hy = 2 + bob, radius = w >= 10 ? 2.6 : 1.6;
    line(outline, 1, h - 2, hx, hy);
    line(outline, 2, h - 1, hx + 1, hy + 1);
    line(base, 2, h - 2, hx, hy + 1);
    circle(outline, hx, hy, radius); circle(base, hx, hy, radius - 1);
    // An open jaw, with paper contrast so the wrench survives busy avatars.
    rect('_paper', hx, hy - 2, hx + 2, hy - 1);
    put(1, h - 2, ink);
  } else if (action === 'coordinating') {
    const top = [Math.floor(cx), 1], left = [1, h - 2], right = [w - 2, h - 2];
    for (const [a, b] of [[top, left], [left, right], [right, top]]) line(outline, ...a, ...b);
    for (const [i, p] of [top, left, right].entries()) {
      circle(outline, ...p, 1.4); put(...p, i === Math.floor(step / 2) % 3 ? base : '_paper');
    }
    const route = [top, right, left, top], progress = step * 3 / 8, segment = Math.floor(progress), t = progress % 1;
    const a = route[segment], b = route[segment + 1];
    put(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, base);
  } else if (action === 'waiting') {
    panel(0, 0, w, h - 2);
    put(2, h - 2, outline); put(1, h - 1, outline);
    const x = Math.floor(cx) - 1, y = Math.max(1, Math.floor((h - 7) / 2));
    const glyph = [[0, 0], [1, 0], [2, 1], [1, 2], [1, 4]];
    for (const [dx, dy] of glyph) put(x + dx, y + dy, step < 4 ? ink : base);
  } else if (action === 'paused' || action === 'stopped') {
    const radius = Math.min(cx, cy) + .2;
    circle(outline, cx, cy, radius); circle('_paper', cx, cy, radius - 1);
    if (action === 'paused') {
      const bar = w >= 10 ? 2 : 1, x = Math.floor(cx) - (w >= 10 ? 3 : 1);
      rect(ink, x, 2, x + bar - 1, h - 3);
      rect(ink, w - 1 - x - bar + 1, 2, w - 1 - x, h - 3);
    } else {
      const inset = Math.max(2, Math.floor(w / 3));
      rect(base, inset, inset, w - 1 - inset, h - 1 - inset);
    }
  } else if (action === 'processing') {
    const radius = Math.min(cx, cy) + .2;
    circle('_paper', cx, cy, radius);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const r = Math.hypot(x - cx, y - cy);
      if (r < radius * .37 || r > radius * .77) continue;
      const sector = Math.floor((Math.atan2(y - cy, x - cx) + Math.PI * 2) / (Math.PI / 4)) % 8;
      const phase = (sector - step + 8) % 8;
      if (phase >= 2) put(x, y, phase === 2 ? light : phase === 3 ? base : outline);
    }
  }
  return [...pixels.values()];
}

export function enterpriseScenePixels(art, action, step) {
  const key = `${art.n}:${art.pad}:${art.tile}:${Boolean(art.layers)}:${action}`;
  if (!geometry.has(key)) {
    const frames = Array.from({length: 8}, (_, phase) => drawing(art, action, phase));
    const all = frames.flat();
    if (!all.length) throw new RangeError(`Unknown enterprise scene: ${action}`);
    const right = Math.max(...all.map(p => p.x)) + 1, bottom = Math.max(...all.map(p => p.y)) + 1;
    const dx = action === 'thinking' ? art.tile - right : art.tile - art.pad - right;
    const dy = action === 'thinking' ? 0 : art.tile - art.pad - bottom;
    geometry.set(key, frames.map(frame => frame.map(p => ({...p, x: p.x + dx, y: p.y + dy}))));
  }
  return geometry.get(key)[step];
}
