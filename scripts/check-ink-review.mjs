// Confirm canonical exports are the exact drawings approved by the independent reviewer.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import path from 'node:path';

const { values } = parseArgs({ options: {
  input: { type: 'string', default: 'outputs/new-scenes' },
  approval: { type: 'string', default: 'docs/illustration-reviews/approved.json' },
} });
const approval = JSON.parse(await readFile(values.approval, 'utf8'));
const catalog = JSON.parse(await readFile(path.join(values.input, 'catalog.json'), 'utf8'));
assert.equal(approval.status, 'approved');
assert.equal(approval.reviewer_session, '77290926293501');
assert.equal(approval.scenes.length, catalog.scenes.length, 'every scene needs independent review');
for (const scene of catalog.scenes) {
  const evidence = approval.scenes.find(record => record.id === scene.id);
  assert(evidence?.approved_in, `${scene.id} has no approval evidence`);
  const source = await readFile(path.join(values.input, scene.svg));
  assert.equal(createHash('sha256').update(source).digest('hex'), evidence.sha256, `${scene.id} changed since visual approval; return it for review`);
}
console.log(`Verified independent review evidence for all ${catalog.scenes.length} exported drawings.`);
