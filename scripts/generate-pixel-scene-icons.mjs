// Compile the vendored Lucide SVGs to opaque, whole-pixel animation frames.
// Uses ffmpeg/librsvg offline; no network, browser or icon runtime dependency.
import {readFile, writeFile, mkdtemp, rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const root = new URL('../', import.meta.url), sources = new URL('scripts/pixel-omni/lucide/', root);
const provenance = JSON.parse(await readFile(new URL('source.json', sources), 'utf8'));
const definitions = {
  planning: ['calendar-days', 'Dates are selected in sequence.'],
  'fetching-data': ['database-arrow-up', 'The arrow rises from the database and resets.'],
  analyzing: ['chart-column-increasing', 'The three bars grow from left to right, then hold.'],
  writing: ['file-pen-line', 'The pen writes while its short line extends.'],
  designing: ['pen-tool', 'The pen nib pivots gently around its point.'],
  testing: ['list-checks', 'The checks appear in sequence.'],
  evaluating: ['gauge', 'The needle sweeps toward a result and holds.'],
  connecting: ['link', 'The two chain halves approach, join, hold the connection, then separate.'],
  paused: ['pause', 'Steady filled pause bars.'],
  stopped: ['square', 'A steady filled stop square.'],
  waiting: ['message-circle-question-mark', 'An enlarged question mark stays visible without the message-circle outline; its dot alternates dark ink tones.'],
};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const svgs = {}, paths = {}, sourceHashes = {};
for (const [icon] of Object.values(definitions)) {
  const svg = await readFile(new URL(`icons/${icon}.svg`, sources), 'utf8');
  if (hash(svg) !== provenance.icons[icon].sha256) throw new Error(`Lucide source hash mismatch: ${icon}`);
  svgs[icon] = svg;
  paths[icon] = svg.match(/<(?:path|rect|circle|ellipse|line|polyline|polygon)\b[^>]*\/>/g);
  sourceHashes[icon] = hash(svg);
}

function element(action, part, phase, size) {
  const [icon] = definitions[action], source = paths[icon][part];
  let transform = '', fill = 'none', stroke = '#000', extra = '';
  const accent = () => { stroke = '#f00'; };
  const rotate = (angle, x = 12, y = 12) => `rotate(${angle} ${x} ${y})`;
  if (action === 'planning' && part >= 4) {
    // Four corner dates at the coarsest grid leave a clear paper gap.
    if (size === 7 && [5,8].includes(part)) return '';
    const dates = size === 7 ? [4,6,7,9] : [4,5,6,7,8,9];
    const selected = dates[Math.floor(phase * dates.length / 8)];
    if (part === selected) { accent(); extra = 'stroke-width="4"'; }
  } else if (action === 'fetching-data' && [0,2].includes(part)) {
    // Enlarge the actual Lucide arrow as one connected unit. At native size
    // its original six-unit shaft otherwise collapses to a two-cell fleck.
    transform = `translate(0 ${[1,1,0,0,-2,-2,-1,0][phase]}) translate(19 19) scale(1.25) translate(-19 -19)`;
    accent(); extra = 'stroke-width="2.5"';
  } else if (action === 'analyzing' && part !== 2) {
    const order = {3:0,0:1,1:2}[part];
    const grow = Math.max(.2, Math.min(1, (phase - order + 1) / 3));
    transform = `translate(0 17) scale(1 ${grow}) translate(0 -17)`; accent();
  } else if (action === 'writing') {
    if (part === 0) { transform = `translate(${[-1,-1,1,1,2,2,0,0][phase]} ${[1,1,0,0,-1,-1,0,0][phase]})`; accent(); }
    if (part === 3) transform = `translate(8 0) scale(${1 + Math.min(phase,5)} 1) translate(-8 0)`;
  } else if (action === 'designing') {
    transform = rotate([-4,-4,0,6,6,0,-4,-4][phase],3,3);
    if (part === 3) accent();
  } else if (action === 'testing' && part >= 3) {
    if (part === 3 && phase < 4) return '';
    if (part === 4 && phase < 1) return '';
    accent();
  } else if (action === 'evaluating' && part === 0) {
    transform = rotate([-100,-80,-55,-30,-10,0,0,0][phase],12,14); accent();
  } else if (action === 'connecting') {
    const separation=[2,2,1,0,0,0,0,1][phase];
    if(part===2) {
      if(separation) return '';
      accent(); extra='stroke-width="3"';
    } else {
      const offset=part===0 ? separation : -separation;
      transform=`translate(${offset} ${-offset})`;
    }
  } else if (action === 'paused') {
    // Keep the Lucide bars solid and compact, with a full paper moat.
    transform = 'translate(0 12) scale(1 .67) translate(0 -12)';
    fill = '#000'; stroke = 'none';
  } else if (action === 'stopped') {
    transform = 'translate(12 12) scale(.55) translate(-12 -12)';
    fill = '#000'; stroke = 'none';
  } else if (action === 'waiting') {
    // Give the question itself the full icon region, without a competing
    // message-circle outline. Snap its dot separately below the hook so the
    // two cannot merge when the seven-cell grid is rasterized.
    if (part !== 1) return '';
    extra = 'stroke-width="2.8"';
  }
  return `<g${transform ? ` transform="${transform}"` : ''} stroke="${stroke}" fill="${fill}" ${extra}>${source}</g>`;
}

const sizes = [12,9,7], magnify = 8;
// Render one sprite sheet at an integer supersampling rate. Threshold its
// actual covered area; the app draws only solid native pixels, with no alpha.
const cell = 12 * magnify, columns = 8, width = cell * columns;
const tasks = Object.keys(definitions).flatMap(action => sizes.flatMap(size =>
  Array.from({length:8},(_,phase) => ({action,size,phase}))));
const height = cell * Math.ceil(tasks.length / columns);
const fragments = tasks.map(({action,size,phase}, index) => {
  const x = index % columns * cell, y = Math.floor(index / columns) * cell;
  const stroke = size === 12 ? 2 : size === 9 ? 2.4 : 2.8;
  const viewBox = action === 'waiting' ? '6 4 12 20' : '-2 -2 28 28';
  return `<svg x="${x}" y="${y}" width="${size*magnify}" height="${size*magnify}" viewBox="${viewBox}" fill="none" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(.2 .2)">${paths[definitions[action][0]].map((_,part)=>element(action,part,phase,size)).join('')}</g></svg>`;
});
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#fff"/>${fragments.join('')}</svg>`;
const scratch = await mkdtemp(join(tmpdir(),'omni-lucide-'));
let result;
try {
  const input = join(scratch,'icons.svg');
  await writeFile(input,sheet);
  result = spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-i',input,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],
    {maxBuffer:width*height*3+1024*1024});
} finally { await rm(scratch,{recursive:true,force:true}); }
if (result.status) throw new Error(result.stderr.toString());
if (result.stdout.length !== width*height*3) throw new Error('Incomplete Lucide raster sheet');
const scenes = Object.fromEntries(Object.entries(definitions).map(([action,[icon,motion]]) => [action,{icon,motion,frames:{}}]));
tasks.forEach(({action,size,phase},index) => {
  const ox = index % columns * cell, oy = Math.floor(index / columns) * cell;
  let grid = '';
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let dark = 0, accent = 0;
    for (let sy = 0; sy < magnify; sy++) for (let sx = 0; sx < magnify; sx++) {
      const i = ((oy+y*magnify+sy)*width+ox+x*magnify+sx)*3;
      const r = result.stdout[i], g = result.stdout[i+1];
      dark += 1-r/255; accent += (r-g)/255;
    }
    const covered = (dark+accent)/(magnify*magnify);
    // A borderless paper plate is whitespace behind the icon, not another
    // outline box. Leave only its four outside corner pixels transparent.
    const corner = (x === 0 || x === size-1) && (y === 0 || y === size-1);
    let role = covered >= .4 ? (accent > dark ? 'a' : 'i') : corner ? '.' : 'p';
    if (action === 'waiting') {
      if (y >= size - 3) role = corner ? '.' : 'p';
      const dot = size === 12 ? 2 : 1, left = Math.floor((size - dot) / 2), top = size - dot - 1;
      if (x >= left && x < left + dot && y >= Math.floor(size / 2) && y <= top - 2) role = 'i';
      if (x >= left && x < left + dot && y >= top && y < top + dot) role = phase < 4 ? 'i' : 'a';
    }
    grid += role;
  }
  (scenes[action].frames[size] ||= [])[phase] = grid;
});
for (const [action,scene] of Object.entries(scenes)) for (const size of sizes) {
  const frames = scene.frames[size];
  if (frames.length !== 8 || frames.some(grid => grid.length !== size*size || !/[ia]/.test(grid)))
    throw new Error(`Missing Lucide icon pixels: ${action}/${size}`);
  const poses = new Set(frames).size;
  if (['paused','stopped'].includes(action) ? poses !== 1 : poses < 2)
    throw new Error(`Incorrect Lucide motion poses: ${action}/${size}/${poses}`);
}
const atlas = {version:'lucide-scenes-v1',source:'https://github.com/lucide-icons/lucide',
  sourceHashes,compilerSha256:hash(await readFile(fileURLToPath(import.meta.url))),
  encoding:{'.':'transparent',p:'opaque warm paper',i:'darkest avatar ink',a:'dark avatar-tinted accent'},scenes};
await writeFile(new URL('src/pixel-omni/lucide-scenes.generated.json',root),JSON.stringify(atlas)+'\n');
console.log(`Compiled ${Object.keys(scenes).length} Lucide icons ×3 grids ×8 phases into solid native-pixel frames.`);
