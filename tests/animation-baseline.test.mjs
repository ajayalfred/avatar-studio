import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { animationSignatures } = createRequire(import.meta.url)('./helpers/animation-signatures.cjs');
test('canonical runtime retains pre-extraction geometry, timing and interruption signatures', () => {
  assert.deepEqual(animationSignatures(), JSON.parse(readFileSync(new URL('./fixtures/animation-baseline.json', import.meta.url))));
});
