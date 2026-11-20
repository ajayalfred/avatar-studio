// Install the actual packed archive into an isolated offline consumer. No browser.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
const root = resolve('.');
const fixture = mkdtempSync(join(tmpdir(), 'omnitar-consumer-'));
try {
  const archive = resolve('outputs/omnitar-react-0.1.0.tgz');
  assert(existsSync(archive), 'Run npm run pack:library first.');
  writeFileSync(join(fixture, 'package.json'), JSON.stringify({ name: 'isolated-omnitar-consumer', private: true, type: 'module', dependencies: { '@omnitar/react': `file:${archive}`, react: `file:${root}/node_modules/react` } }));
  execFileSync('npm', ['install', '--offline', '--no-audit', '--no-fund', '--cache', join(fixture, '.npm-cache')], { cwd: fixture, stdio: 'pipe', timeout: 30000 });
  const source = `import { createElement } from 'react';
import { Omnitar, type OmnitarHandle, type Activity, type Costume, type EyeStyle } from '@omnitar/react';
import { otto } from '@omnitar/react/avatars/otto';
import '@omnitar/react/styles.css';
const activity: Activity = 'planning';
const costume: Costume = 'santa-hat';
const eyes: EyeStyle = 'light';
export const avatar = createElement(Omnitar, { avatar: otto, activity, costume, eyes, material: 'felt', size: 48 });
export function command(handle: OmnitarHandle) { handle.play('jump'); handle.express('happy'); }
// @ts-expect-error Internal legacy task names are not in the public API.
const invalid: Activity = 'building';
// @ts-expect-error Unrecognized costumes are not in the public API.
const invalidCostume: Costume = 'unknown';
// @ts-expect-error Unrecognized eye styles are not in the public API.
const invalidEyes: EyeStyle = 'unknown';
`;
  writeFileSync(join(fixture, 'entry.tsx'), source);
  writeFileSync(join(fixture, 'tsconfig.json'), JSON.stringify({ compilerOptions: { strict: true, noEmit: true, module: 'NodeNext', moduleResolution: 'NodeNext', target: 'ES2020', jsx: 'react-jsx', baseUrl: fixture, paths: { react: [`${root}/node_modules/@types/react/index.d.ts`], 'react/*': [`${root}/node_modules/@types/react/*`] }, types: [] }, include: ['entry.tsx'] }));
  execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', join(fixture, 'tsconfig.json')], { stdio: 'pipe' });
  const output = await build({ absWorkingDir: fixture, entryPoints: ['entry.tsx'], outdir: 'dist', bundle: true, format: 'esm', platform: 'browser', metafile: true, write: true });
  const inputs = Object.keys(output.metafile.inputs);
  const avatarInputs = inputs.filter(name => /\/avatars\/.*\.js$/.test(name));
  assert.equal(avatarInputs.length, 1); assert(avatarInputs[0].endsWith('/otto.js'));
  assert(!inputs.some(name => /public\/media|catalog.generated|huddle|FlatStudio/.test(name)));
  const css = readFileSync(join(fixture, 'dist/entry.css'), 'utf8');
  assert(/\.omnitar\[data-texture=(?:"felt"|felt)\]/.test(css)); assert(!css.includes('#flat-avatar-demo'));
  const packedFiles = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' }).trim().split('\n');
  assert(packedFiles.every(name => /^package\/(dist\/|README\.md$|package\.json$)/.test(name)));
  assert.equal(packedFiles.filter(name => /\/avatars\/[^/]+\.js$/.test(name)).length, 25);
  console.log('Passed: actual archive installs offline; public declarations compile; CSS is included; Otto-only bundle excludes the rest of the cast and gallery.');
} catch (error) {
  if (error.stdout) console.error(error.stdout.toString());
  if (error.stderr) console.error(error.stderr.toString());
  throw error;
} finally { rmSync(fixture, { recursive: true, force: true }); }
