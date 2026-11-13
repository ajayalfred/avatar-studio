import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
const destination = resolve('outputs');
mkdirSync(destination, { recursive: true });
const cache = mkdtempSync(join(tmpdir(), 'omnitar-pack-cache-'));
try {
  const packed = JSON.parse(execFileSync('npm', ['pack', '--workspace=@omnitar/react', '--pack-destination', destination, '--cache', cache, '--json'], { encoding: 'utf8' }));
  console.log(`Installable package: ${resolve(destination, packed[0].filename)}`);
  console.log(`${packed[0].files.length} files; ${(packed[0].size / 1024).toFixed(0)} KB compressed.`);
} finally { rmSync(cache, { recursive: true, force: true }); }
