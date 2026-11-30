// Generate public entries from the existing registry; never duplicate drawing sources.
import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const packageRoot = path.join(root, 'packages/illustrations');
await mkdir(path.join(root, 'work'), { recursive: true });
const scratch = await mkdtemp(path.join(root, 'work/illustration-package-'));
const factory = new Set(['idea-factory', 'divide-the-task', 'shared-codebase', 'separate-workspaces', 'resume-here', 'choose-an-approach', 'show-the-working-result', 'release-crew']);
for (const id of ['brief-to-feature','bugs-to-fix','data-to-report','wireframe-to-interface','code-to-build','documents-to-answer','contributions-to-release']) factory.add(id);
const animated = new Set([...factory, 'daily-briefing', 'message-trigger', 'ticket-to-task', 'agent-dispatch', 'overnight-run', 'run-history']);
try {
  await build({ entryPoints: [path.join(root, 'src/new-scenes/illustrations/index.js')],
    outfile: path.join(scratch, 'registry.mjs'), bundle: true, format: 'esm', platform: 'node',
    packages: 'external', jsx: 'automatic', logLevel: 'silent' });
  const { INK_SCENES, INK_SCENE_GROUPS, LEGACY_FACTORY_SCENES } = await import(pathToFileURL(path.join(scratch, 'registry.mjs')));
  const exports = new Map();
  const illustrationDir = path.join(root, 'src/new-scenes/illustrations');
  for (const file of await readdir(illustrationDir)) {
    if (!file.endsWith('.jsx')) continue;
    const source = await readFile(path.join(illustrationDir, file), 'utf8');
    for (const match of source.matchAll(/export function (\w+)\(/g)) exports.set(match[1], path.join(illustrationDir, file));
  }
  await rm(path.join(packageRoot, 'dist'), { recursive: true, force: true });
  await mkdir(path.join(packageRoot, 'dist/motion'), { recursive: true });
  const entryPoints = {}, declarations = [];
  const core = JSON.stringify(path.join(packageRoot, 'src/createIllustration.jsx'));
  for (const scene of [...INK_SCENES, ...LEGACY_FACTORY_SCENES]) {
    const name = scene.Illustration.name, publicName = scene.exportName || name;
    if (!exports.has(name)) throw new Error(`Missing canonical source export: ${name}`);
    const group = INK_SCENE_GROUPS.find(group => group.id === scene.groupId);
    const motion = animated.has(scene.id);
    const entry = `import { ${name} as Artwork } from ${JSON.stringify(exports.get(name))};
import { createIllustration } from ${core};
export const ${publicName} = /* @__PURE__ */ createIllustration({id:${JSON.stringify(scene.id)},Artwork,artworkScale:${group.artworkScale ?? 1}${motion ? `,loadMotion:()=>import('./motion-${scene.id}.jsx')` : ''}});\n`;
    const entryFile = path.join(scratch, `${scene.id}.jsx`);
    await writeFile(entryFile, entry);
    entryPoints[scene.id] = entryFile;
    declarations.push(`export { ${publicName} } from './${scene.id}.js';`);
    await writeFile(path.join(packageRoot, `dist/${scene.id}.d.ts`), `import type { IllustrationComponent } from './types.js';\nexport declare const ${publicName}: IllustrationComponent;\n`);
    if (motion) {
      const daily = scene.id === 'daily-briefing', isFactory = factory.has(scene.id);
      const artworkFile = path.join(root, `src/new-scenes/animated/${isFactory ? 'FactoryAnimated' : daily ? 'DailyBriefingAnimated' : 'AutomationArtwork'}.jsx`);
      const artworkName = isFactory ? 'FactoryArtwork' : daily ? 'DailyBriefingArtwork' : `${name}Artwork`;
      const binderFile = path.join(root, `src/new-scenes/animated/${isFactory ? 'factory' : daily ? 'briefing' : 'automation'}-motion.js`);
      const binderName = isFactory ? 'bindFactoryArtwork' : daily ? 'bindBriefingArtwork' : 'bindAutomationArtwork';
      await writeFile(path.join(scratch, `motion-${scene.id}.jsx`), `import { createMotion } from ${JSON.stringify(path.join(packageRoot, 'src/createMotion.jsx'))};
${isFactory ? `import { createElement } from 'react';` : ''}
import { ${artworkName} } from ${JSON.stringify(artworkFile)};
import { ${binderName} } from ${JSON.stringify(binderFile)};
export default createMotion(${isFactory ? `props=>createElement(FactoryArtwork,{...props,scene:${JSON.stringify(scene.id)}})` : artworkName}, ${daily ? binderName : `host=>${binderName}(host,${JSON.stringify(scene.id)})`});\n`);
    }
  }
  await writeFile(path.join(scratch, 'index.js'), declarations.join('\n').replaceAll(".js'", ".jsx'") + '\n');
  entryPoints.index = path.join(scratch, 'index.js');
  await build({ entryPoints, outdir: path.join(packageRoot, 'dist'), bundle: true, splitting: true,
    format: 'esm', platform: 'browser', target: 'es2020', jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'], chunkNames: 'chunks/[name]-[hash]',
    banner: { js: '"use client";' }, logLevel: 'silent' });
  await cp(path.join(packageRoot, 'src/types.d.ts'), path.join(packageRoot, 'dist/types.d.ts'));
  await writeFile(path.join(packageRoot, 'dist/index.d.ts'), `export type { IllustrationProps, IllustrationComponent, IllustrationMetadata } from './types.js';\n${declarations.join('\n')}\n`);
  const catalog = INK_SCENES.map(({ id, name, groupId, title, features }) => ({ id, name, groupId, prompt: title, features, hasAnimation: animated.has(id) }));
  const legacy = LEGACY_FACTORY_SCENES.map(({ id, name, groupId, title, features }) => ({ id, name, groupId, prompt: title, features, hasAnimation: true }));
  await writeFile(path.join(packageRoot, 'dist/catalog.js'), `export const illustrations = ${JSON.stringify(catalog, null, 2)};\nexport const legacyIllustrations = ${JSON.stringify(legacy, null, 2)};\n`);
  await writeFile(path.join(packageRoot, 'dist/catalog.d.ts'), `import type { IllustrationMetadata } from './types.js';\nexport declare const illustrations: readonly IllustrationMetadata[];\nexport declare const legacyIllustrations: readonly IllustrationMetadata[];\n`);
  console.log(`Built @omnitar/illustrations: ${catalog.length} current + ${legacy.length} legacy components; ${catalog.filter(scene => scene.hasAnimation).length + legacy.length} optional animations.`);
} finally { await rm(scratch, { recursive: true, force: true }); }
