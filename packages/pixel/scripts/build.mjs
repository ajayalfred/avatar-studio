import { build } from 'esbuild';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildPortraitCatalog32 } from '../../../src/pixel-omni/catalog-32.js';
import { PIXEL_EMOTIONS } from '../../../src/pixel-omni/emotions.js';
import { PIXEL_DENSITY, PIXEL_SIZES } from '../src/definition.js';
import { PIXEL_SCENES } from '../src/scene.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const pkg = path.join(root, 'packages/pixel'), dist = path.join(pkg, 'dist');
await mkdir(path.join(root, 'work'), { recursive: true });
const scratch = await mkdtemp(path.join(root, 'work/pixel-package-'));
try {
  await rm(dist, { recursive: true, force: true });
  await mkdir(path.join(dist, 'avatars'), { recursive: true });
  await mkdir(path.join(scratch, 'avatars'), { recursive: true });

  const avatars = await buildPortraitCatalog32();
  const entries = Object.fromEntries(['index', 'export'].map(name => [name, path.join(pkg, 'src', name + '.js')]));
  const names = new Set(), declarations = [], imports = [], catalog = [];
  for (const avatar of avatars) {
    const name = avatar.name.toLowerCase();
    if (!/^[a-z]+$/.test(name) || name === 'grid' || names.has(name)) {
      throw new Error('Invalid or duplicate Pixel Omni avatar import: ' + name);
    }
    names.add(name);
    const source = path.join(scratch, 'avatars', name + '.js');
    await writeFile(source, 'export const ' + name + ' = ' + JSON.stringify(avatar) + ';\n');
    entries['avatars/' + name] = source;
    imports.push('import { ' + name + " } from './" + name + ".js';");
    const declaration = 'export declare const ' + name + ': PixelAvatarDefinition;';
    declarations.push(declaration);
    await writeFile(path.join(dist, 'avatars', name + '.d.ts'),
      "import type { PixelAvatarDefinition } from '../types.js';\n" + declaration + '\n');
    catalog.push({ id: avatar.seed.startsWith('recolor:') ? name : avatar.id ?? name, name: avatar.name,
      seed: avatar.seed, species: avatar.species ?? avatar.shape, importPath: '@omnitar/pixel/avatars/' + name });
  }
  const avatarEntry = path.join(scratch, 'avatars/index.js');
  await writeFile(avatarEntry, imports.join('\n') + '\nexport { ' + [...names].join(', ') +
    ' };\nexport const avatars = [' + [...names].join(', ') + '];\n');
  entries['avatars/index'] = avatarEntry;
  const catalogEntry = path.join(scratch, 'catalog.js');
  await writeFile(catalogEntry, Object.entries({
    avatars: catalog, scenes: PIXEL_SCENES, emotions: PIXEL_EMOTIONS, density: PIXEL_DENSITY, sizes: PIXEL_SIZES,
  }).map(([name, data]) => 'export const ' + name + ' = ' + JSON.stringify(data) + ';').join('\n'));
  entries.catalog = catalogEntry;

  await build({
    entryPoints: entries, outdir: dist, bundle: true, splitting: true, format: 'esm',
    platform: 'browser', target: 'es2020', jsx: 'automatic', external: ['react', 'react-dom', 'react/jsx-runtime'],
    chunkNames: 'chunks/[name]-[hash]', logLevel: 'silent',
  });
  const componentEntry = path.join(dist, 'index.js');
  await writeFile(componentEntry, "'use client';\n" + await readFile(componentEntry, 'utf8'));
  await cp(path.join(pkg, 'src/types.d.ts'), path.join(dist, 'types.d.ts'));
  await writeFile(path.join(dist, 'index.d.ts'), `
export type * from './types.js';
import type { PixelOmniComponent, PixelOmniTileComponent, PixelDensity, PixelSize, PixelScene, PixelEmotion } from './types.js';
export declare const PixelOmni: PixelOmniComponent;
export declare const PixelOmniTile: PixelOmniTileComponent;
export declare const PIXEL_DENSITY: PixelDensity;
export declare const PIXEL_SIZES: readonly PixelSize[];
export declare const PIXEL_SCENES: readonly { readonly id: PixelScene; readonly label: string }[];
export declare const PIXEL_EMOTIONS: readonly { readonly id: PixelEmotion; readonly label: string }[];
`);
  await writeFile(path.join(dist, 'avatars/index.d.ts'), `import type { PixelAvatarDefinition } from '../types.js';
${declarations.join('\n')}
export declare const avatars: readonly PixelAvatarDefinition[];
`);
  await writeFile(path.join(dist, 'catalog.d.ts'), `
import type { PixelAvatarMetadata, PixelDensity, PixelSize, PixelScene, PixelEmotion } from './types.js';
export type { PixelAvatarMetadata } from './types.js';
export declare const avatars: readonly PixelAvatarMetadata[];
export declare const scenes: readonly { readonly id: PixelScene; readonly label: string }[];
export declare const emotions: readonly { readonly id: PixelEmotion; readonly label: string }[];
export declare const density: PixelDensity;
export declare const sizes: readonly PixelSize[];
`);
  await writeFile(path.join(dist, 'export.d.ts'), `
import type { PixelAvatarDefinition, PixelExportOptions } from './types.js';
export type { PixelExportOptions } from './types.js';
export declare function pixelSvg(avatar: PixelAvatarDefinition, options?: PixelExportOptions): string;
export declare function pixelPng(avatar: PixelAvatarDefinition, options?: PixelExportOptions): Promise<Blob>;
`);
  console.log('Built @omnitar/pixel with ' + avatars.length + ' 32-grid avatars and ' + (PIXEL_SCENES.length - 1) + ' scenes.');
} finally {
  await rm(scratch, { recursive: true, force: true });
}
