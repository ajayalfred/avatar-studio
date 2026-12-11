// Native-frame graphic contrast audit, without a browser. Surface/rim form one
// two-tone silhouette: at least one must separate from every avatar color by
// 3:1, and every meaningful mark must separate from the paper by 4.5:1.
// This checks color and visibility constraints, not human semantic recognition.
import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {FLAT_PIXEL_AVATARS} from '../src/pixel-omni/flat-cast.js';
import {FLAT_GROUP_CRITTERS, OTHER_GROUP_CRITTER_SEEDS} from '../src/pixel-omni/collections.js';
import {createPixelIdentity, getPixelArtwork, REPRESENTATIVE_SEEDS} from '../src/pixel-omni/generator.js';
import {actionPixelFrame} from '../src/pixel-omni/activities.js';
import {ENTERPRISE_OBJECTS} from '../src/pixel-omni/enterprise-objects.js';

const linear = hex => hex.match(/\w\w/g).map(channel => {
  const value = parseInt(channel, 16) / 255;
  return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
});
const luminance = hex => linear(hex.slice(1)).reduce((sum, value, i) => sum + value * [.2126,.7152,.0722][i], 0);
const ratio = (a, b) => {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + .05) / (values[1] + .05);
};
const seeds = [...new Set([...REPRESENTATIVE_SEEDS, ...FLAT_GROUP_CRITTERS.map(item => item.seed), ...OTHER_GROUP_CRITTER_SEEDS])];
const identities = [...FLAT_PIXEL_AVATARS, ...await Promise.all(seeds.map(createPixelIdentity))];
const actions = [...ENTERPRISE_OBJECTS, 'waiting', 'christmas'];
const failures = [], counts = {avatars:identities.length, scenes:actions.length, details:3, phases:8, frames:0};
let minimumMark = Infinity, minimumSeparation = Infinity, minimumPaperFraction = Infinity;
const check = (condition, context, message) => { if (!condition) failures.push(`${context}: ${message}`); };
for (const identity of identities) for (const detail of [16,12,8]) for (const action of actions) {
  const art = getPixelArtwork(identity, detail), outline = art.layers ? 'i' : 'E', ink = art.layers ? 'o' : 'O';
  for (let phase = 0; phase < 8; phase++) {
    const frame = actionPixelFrame(identity, art, action, phase), context = `${identity.name}/${detail}/${action}/${phase}`;
    counts.frames++;
    if (action === 'christmas') {
      check(frame.pixels.some(p => p.role === '_santaRed') && frame.pixels.some(p => p.role === '_santaWhite') && frame.pixels.some(p => p.role === '_santaPomEdge'), context, 'cap, white trim and pom-pom edge must all remain visible');
      check(ratio(frame.colors._santaWhite, frame.colors._santaRed) >= 4.5, context, 'white trim must contrast with the red cap');
      // User requested a softer decorative border; retain visible separation
      // without applying the text/enterprise-glyph threshold to the trim.
      check(ratio(frame.colors._santaWhite, frame.colors._santaPomEdge) >= 2, context, 'pom-pom needs a visible soft edge on white backgrounds');
      const positions = new Set();
      for (const p of frame.pixels) {
        check(/^#[0-9a-f]{6}$/i.test(frame.colors[p.role]), context, 'missing or translucent hat color');
        check(Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < art.tile && p.y < art.tile, context, 'clipped hat pixel');
        check(!positions.has(`${p.x}:${p.y}`), context, 'overlapping hat pixels');
        positions.add(`${p.x}:${p.y}`);
      }
      continue;
    }
    const paper = frame.pixels.filter(p => p.role === '_paper'), marks = frame.pixels.filter(p => p.role !== '_paper');
    const fraction = paper.length / frame.pixels.length;
    minimumPaperFraction = Math.min(minimumPaperFraction, fraction);
    check(fraction >= .1, context, `opaque paper surface too small (${(fraction * 100).toFixed(1)}%)`);
    for (const role of new Set(marks.map(p => p.role))) {
      check([outline, ink].includes(role), context, `${role} can blend into the avatar body`);
      const contrast = ratio(frame.colors[role], frame.colors._paper);
      minimumMark = Math.min(minimumMark, contrast);
      check(contrast >= 4.5, context, `${role}/paper contrast ${contrast.toFixed(2)} < 4.5`);
    }
    for (const color of new Set(Object.values(identity.colors))) {
      const separation = Math.max(ratio(color, frame.colors._paper), ratio(color, frame.colors[outline]));
      minimumSeparation = Math.min(minimumSeparation, separation);
      check(separation >= 3, context, `two-tone silhouette/underlying ${color} contrast ${separation.toFixed(2)} < 3`);
    }
    const positions = new Set();
    for (const p of frame.pixels) {
      check(/^#[0-9a-f]{6}$/i.test(frame.colors[p.role]), context, 'missing or translucent pixel color');
      check(Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < art.tile && p.y < art.tile, context, 'invalid or clipped native pixel');
      check(!positions.has(`${p.x}:${p.y}`), context, 'overlapping native pixels');
      positions.add(`${p.x}:${p.y}`);
    }
    if (action === 'paused' || action === 'stopped') {
      // Status icons are filled Lucide shapes on borderless paper plates.
      const glyph = marks;
      const bounds = pixels => [Math.min(...pixels.map(p => p.x)), Math.min(...pixels.map(p => p.y)), Math.max(...pixels.map(p => p.x)), Math.max(...pixels.map(p => p.y))];
      const box = bounds(frame.pixels), symbol = bounds(glyph);
      check(Math.abs(symbol[0] + symbol[2] - box[0] - box[2]) <= 1 && Math.abs(symbol[1] + symbol[3] - box[1] - box[3]) <= 1, context, 'status glyph is not centered in its badge');
      check(symbol[0] - box[0] >= 2 && symbol[1] - box[1] >= 2 && box[2] - symbol[2] >= 2 && box[3] - symbol[3] >= 2, context, 'status glyph crowds its badge rim');
      const cells = new Map(frame.pixels.map(p => [`${p.x}:${p.y}`, p.role]));
      for (const p of glyph) for (const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]) {
        const neighbor = cells.get(`${p.x+dx}:${p.y+dy}`);
        check(neighbor === outline || neighbor === ink || neighbor === '_paper', context, 'status symbol has no continuous paper clearance');
      }
      if (action === 'paused') {
        const xs = [...new Set(glyph.map(p => p.x))].sort((a,b) => a-b);
        check(xs.some((x,i) => i && x-xs[i-1] > 1), context, 'pause bars merged');
      }
    }
  }
}
const sources = {};
for (const file of ['src/pixel-omni/christmas.js','src/pixel-omni/enterprise-objects.js','src/pixel-omni/lucide-scenes.generated.json','scripts/generate-pixel-scene-icons.mjs','scripts/pixel-omni/lucide/source.json','src/pixel-omni/enterprise-scenes.js','src/pixel-omni/activities.js','src/pixel-omni/poses.js','src/pixel-omni/flat-cast.generated.json','src/pixel-omni/atlas.generated.json'])
  sources[file] = createHash('sha256').update(await readFile(new URL(`../${file}`,import.meta.url))).digest('hex');
const report = {pass:!failures.length, ...counts, sources,
  limits:{markOnPaper:4.5, twoToneSilhouetteAgainstAvatar:3, minimumOpaquePaperFraction:.1},
  observed:{minimumMarkContrast:minimumMark, minimumSilhouetteSeparation:minimumSeparation, minimumOpaquePaperFraction:minimumPaperFraction},
  scope:'Current Lucide enterprise objects, native Waiting question panel and Christmas hat cap/trim/pom-pom separation. Christmas uses its own red/white accessory contrast criteria. Reading, Searching, Thinking and Processing retain their established artwork. Graphic contrast checks do not establish semantic recognition or browser behavior.',
  failures};
const output = process.argv.find(arg => arg.startsWith('--output='))?.slice(9);
if (output) { await mkdir(output, {recursive:true}); await writeFile(`${output}/contrast.json`, JSON.stringify(report,null,2)+'\n'); }
console.log(JSON.stringify({...report,failures:failures.slice(0,16)},null,2));
assert.equal(failures.length, 0, `${failures.length} scene contrast/visibility findings`);
