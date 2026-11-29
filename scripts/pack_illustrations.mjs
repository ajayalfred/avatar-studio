import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const destination = resolve('outputs');
mkdirSync(destination, { recursive: true });
const cache = mkdtempSync(join(tmpdir(), 'omnitar-illustrations-pack-'));
try {
  const [packed] = JSON.parse(execFileSync('npm', ['pack', '--workspace=@omnitar/illustrations',
    '--pack-destination', destination, '--cache', cache, '--json'], { encoding: 'utf8' }));
  console.log(`Installable package: ${resolve(destination, packed.filename)}`);
  console.log(`${packed.files.length} files; ${(packed.size / 1024).toFixed(0)} KB compressed.`);
} finally { rmSync(cache, { recursive: true, force: true }); }
