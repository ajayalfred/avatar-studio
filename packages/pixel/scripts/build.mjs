// Bundle the canonical Pixel Omni implementation; generate definitions from exact
// pixel sources, without depending on either of the other React workspaces.
import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { FLAT_PIXEL_AVATARS } from '../../../src/pixel-omni/flat-cast.js';
import { FLAT_GROUP_CRITTERS, OTHER_NAMED_CRITTERS, collectionPixelIdentity } from '../../../src/pixel-omni/collections.js';
import { createPixelIdentity, getPixelArtwork } from '../../../src/pixel-omni/generator.js';
import { PIXEL_ACTIONS } from '../../../src/pixel-omni/activities.js';
import { PIXEL_DETAILS, PIXEL_SIZES } from '../src/definition.js';
import { fitPrimaryPortrait } from '../../../src/pixel-omni/placement.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const pkg = path.join(root, 'packages/pixel'), dist = path.join(pkg, 'dist');
await mkdir(path.join(root, 'work'), { recursive: true });
const scratch = await mkdtemp(path.join(root, 'work/pixel-package-'));
try {
  await rm(dist, { recursive: true, force: true });
  await mkdir(path.join(dist, 'avatars'), { recursive: true });
  const primary = [...FLAT_PIXEL_AVATARS, ...await Promise.all(FLAT_GROUP_CRITTERS.map(async entry =>
    collectionPixelIdentity(await createPixelIdentity(entry.seed))))];
  const primarySeeds = new Set(primary.map(identity => identity.seed));
  const identities = [...primary, ...await Promise.all(OTHER_NAMED_CRITTERS.map(async entry =>
    collectionPixelIdentity(await createPixelIdentity(entry.seed))))];
  await mkdir(path.join(scratch, 'avatars'), { recursive: true });
  const entries = Object.fromEntries(['index', 'generator', 'export'].map(name => [name, path.join(pkg, `src/${name}.js`)]));
  const names = new Set(), declarations = [], imports = [], originals = [], catalog = [];
  for (const identity of identities) {
    const name = identity.name.toLowerCase();
    if (!/^[a-z]+$/.test(name) || names.has(name)) throw new Error(`Invalid/duplicate pixel avatar import: ${name}`);
    names.add(name);
    const definition = { ...identity, frames: Object.fromEntries(PIXEL_DETAILS.map(detail => [detail, fitPrimaryPortrait(getPixelArtwork(identity, detail), identity)])) };
    const source = path.join(scratch, `avatars/${name}.js`);
    await writeFile(source, `export const ${name} = ${JSON.stringify(definition)};\n`);
    entries[`avatars/${name}`] = source;
    imports.push(`import { ${name} } from './${name}.js';`);
    declarations.push(`export declare const ${name}: PixelAvatarDefinition;`);
    if (identity.kind === 'flat') originals.push(name);
    await writeFile(path.join(dist, `avatars/${name}.d.ts`), `import type { PixelAvatarDefinition } from '../types.js';\nexport declare const ${name}: PixelAvatarDefinition;\n`);
    if (primarySeeds.has(identity.seed)) catalog.push({ id: identity.id ?? name, name: identity.name, seed: identity.seed,
      species: identity.species ?? identity.shape, importPath: `@omnitar/pixel/avatars/${name}` });
  }
  // Separate aggregate entry: importing the renderer or one character never loads this list.
  const avatarEntry = path.join(scratch, 'avatars/index.js');
  await mkdir(path.dirname(avatarEntry), { recursive: true });
  await writeFile(avatarEntry, `${imports.join('\n')}\nexport { ${[...names].join(', ')} };\nexport const avatars = [${primary.map(identity => identity.name.toLowerCase()).join(', ')}];\nexport const originalAvatars = [${originals.join(', ')}];\n`);
  entries['avatars/index'] = avatarEntry;
  const catalogEntry = path.join(scratch, 'catalog.js');
  await writeFile(catalogEntry, `export const avatars = ${JSON.stringify(catalog)};\nexport const scenes = ${JSON.stringify(PIXEL_ACTIONS)};\nexport const details = ${JSON.stringify(PIXEL_DETAILS)};\nexport const sizes = ${JSON.stringify(PIXEL_SIZES)};\n`);
  entries.catalog = catalogEntry;
  await build({ entryPoints: entries, outdir: dist, bundle: true, splitting: true, format: 'esm',
    platform: 'browser', target: 'es2020', jsx: 'automatic', external: ['react', 'react-dom', 'react/jsx-runtime'],
    chunkNames: 'chunks/[name]-[hash]', logLevel: 'silent',
  });
  // The renderer is the only client boundary; data/generator can run on the server.
  const componentEntry = path.join(dist, 'index.js');
  await writeFile(componentEntry, `'use client';\n${await readFile(componentEntry, 'utf8')}`);
  await cp(path.join(pkg, 'src/types.d.ts'), path.join(dist, 'types.d.ts'));
  await writeFile(path.join(dist, 'index.d.ts'), `export type { PixelDetail, PixelScene, PixelEmotion, PixelTransition, PixelSpeechPosition, PixelSpeechTheme, PixelAvatarDefinition, PixelBackgroundOptions, PixelOmniProps, PixelOmniComponent, PixelOmniSpeechProps, PixelOmniSpeechComponent } from './types.js';
import type { PixelOmniComponent, PixelOmniSpeechComponent, PixelDetail, PixelScene, PixelEmotion } from './types.js';
export declare const PixelOmni: PixelOmniComponent;
export declare const PixelOmniSpeech: PixelOmniSpeechComponent;
export declare const PIXEL_DETAILS: readonly PixelDetail[];
export declare const PIXEL_SIZES: readonly number[];
export declare const PIXEL_SCENES: readonly { readonly id: PixelScene; readonly label: string }[];
export declare const PIXEL_EMOTIONS: readonly { readonly id: PixelEmotion; readonly label: string }[];
`);
  await writeFile(path.join(dist, 'avatars/index.d.ts'), `import type { PixelAvatarDefinition } from '../types.js';\n${declarations.join('\n')}\nexport declare const avatars: readonly PixelAvatarDefinition[];\nexport declare const originalAvatars: readonly PixelAvatarDefinition[];\n`);
  await writeFile(path.join(dist, 'generator.d.ts'), `import type { PixelAvatarDefinition } from './types.js';
export declare function createPixelIdentity(seed: string): Promise<PixelAvatarDefinition>;
export declare const PIXEL_VERSION: string;
export declare const PIXEL_SPECIES: readonly string[];
export declare const PIXEL_COLORS: readonly string[];
export declare const REPRESENTATIVE_SEEDS: readonly string[];
`);
  await writeFile(path.join(dist, 'catalog.d.ts'), `import type { PixelAvatarMetadata, PixelDetail, PixelScene } from './types.js';
export type { PixelAvatarMetadata } from './types.js';
export declare const avatars: readonly PixelAvatarMetadata[];
export declare const scenes: readonly { readonly id: PixelScene; readonly label: string }[];
export declare const details: readonly PixelDetail[];
export declare const sizes: readonly number[];
`);
  await writeFile(path.join(dist, 'export.d.ts'), `import type { PixelAvatarDefinition, PixelExportOptions } from './types.js';
export type { PixelExportOptions } from './types.js';
export declare function pixelSvg(avatar: PixelAvatarDefinition, options?: PixelExportOptions): string;
export declare function pixelPng(avatar: PixelAvatarDefinition, options?: PixelExportOptions): Promise<Blob>;
`);
  console.log(`Built @omnitar/pixel: ${primary.length} primary avatars, ${identities.length} individual imports, ${PIXEL_ACTIONS.length - 1} scenes, optional seed generator and exports.`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
