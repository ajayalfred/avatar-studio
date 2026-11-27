// Export the same React geometry used by New Scenes as standalone editable SVGs.
import { build } from 'esbuild';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import path from 'node:path';

const { values } = parseArgs({ options: { output: { type: 'string', default: 'outputs/new-scenes' } } });
const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.resolve(values.output);
await mkdir(path.join(root, 'work'), { recursive: true });
const scratch = await mkdtemp(path.join(root, 'work', 'ink-scene-export-'));
try {
  const bundle = path.join(scratch, 'illustrations.mjs');
  await build({
    entryPoints: [path.join(root, 'src/new-scenes/illustrations/index.js')],
    outfile: bundle, bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic',
  });
  const { INK_SCENES, INK_SCENE_GROUPS } = await import(pathToFileURL(bundle));
  await mkdir(output, { recursive: true });
  for (const { id, Illustration } of INK_SCENES) {
    await writeFile(path.join(output, `${id}.svg`), renderToStaticMarkup(createElement(Illustration)) + '\n');
  }
  await writeFile(path.join(output, 'catalog.json'), JSON.stringify({
    version: 1,
    groups: INK_SCENE_GROUPS,
    scenes: INK_SCENES.map(({ id, label, title, groupId, features }) => ({ id, label, prompt: title, groupId, features, svg: `${id}.svg` })),
  }, null, 2) + '\n');
  console.log(`Exported ${INK_SCENES.length} editable SVG scenes to ${output}`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
