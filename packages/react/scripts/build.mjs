import { build } from 'esbuild';
import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const names = (await readdir(`${root}/src/avatars`)).filter(name => name.endsWith('.js'));
await rm(`${root}/dist`, { recursive: true, force: true });
await mkdir(`${root}/dist/avatars`, { recursive: true });
await build({
  absWorkingDir: root,
  entryPoints: { index: 'src/index.js', ...Object.fromEntries(names.map(name => [`avatars/${name.slice(0,-3)}`, `src/avatars/${name}`])) },
  outdir: 'dist', bundle: true, splitting: true, format: 'esm', platform: 'browser', target: 'es2020', jsx: 'automatic',
  external: ['react', 'react/jsx-runtime'],
});
await cp(`${root}/src/styles.css`, `${root}/dist/styles.css`);
await cp(`${root}/src/index.d.ts`, `${root}/dist/index.d.ts`);
for (const name of names) await cp(`${root}/src/avatars/${name.slice(0,-3)}.d.ts`, `${root}/dist/avatars/${name.slice(0,-3)}.d.ts`);
console.log(`Built @omnitar/react and ${names.length} individual avatars.`);
