// Confirm canonical exports are the exact drawings approved by the independent reviewer.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseArgs } from 'node:util';
import path from 'node:path';

const { values } = parseArgs({ options: {
  input: { type: 'string', default: 'outputs/new-scenes' },
  approval: { type: 'string', default: 'docs/illustration-reviews/approved.json' },
  motion: { type: 'boolean', default: false },
} });
const approval = JSON.parse(await readFile(values.approval, 'utf8'));
const catalog = JSON.parse(await readFile(path.join(values.input, 'catalog.json'), 'utf8'));
assert.equal(approval.status, 'approved');
assert.equal(approval.reviewer_session, '77290926293501');
if (values.motion) {
  let studies;
  try { studies = JSON.parse(await readFile(path.join(values.input, 'motion-sources.json'), 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    studies = [JSON.parse(await readFile(path.join(values.input, 'motion-source.json'), 'utf8'))];
  }
  let checkedFrames = 0;
  for (const motion of studies) {
  const ownerEvidence=approval.motion_verifications?.find(record=>record.id===motion.scene);
  const evidence=ownerEvidence||approval.motion_studies?.find(record=>record.id===motion.scene);
  if(ownerEvidence){
    assert.equal(evidence.status,'verified');
    assert.equal(evidence.verification_mode,'owner-directed');
    assert(evidence.verification_report,`${motion.scene} needs a concrete verification report`);
  }else assert.equal(evidence?.status,'approved',`${motion.scene} motion needs approval evidence`);
  assert.equal(evidence.source_hash, motion.sourceHash, 'motion source changed since approval');
  assert.equal(createHash('sha256').update(JSON.stringify(motion.sourceFiles)).digest('hex'), motion.sourceHash);
  for (const source of motion.sourceFiles) {
    assert.equal(createHash('sha256').update(await readFile(source.file)).digest('hex'), source.sha256, `${source.file} changed since review`);
  }
  const frames = catalog.scenes.filter(frame => !frame.sceneId || frame.sceneId === motion.scene);
  assert.equal(evidence.frames.length, frames.length, 'every exported motion frame needs verification evidence');
  for (const scene of frames) {
    const frame = evidence.frames.find(record => record.id === scene.id);
    assert(frame?.sha256, `${scene.id} has no approved frame`);
    assert.equal(createHash('sha256').update(await readFile(path.join(values.input, scene.svg))).digest('hex'), frame.sha256, `${scene.id} changed since review`);
  }
  checkedFrames += frames.length;
  console.log(`Verified ${ownerEvidence?'owner-directed motion evidence':'independent motion review'} for ${motion.scene}: ${frames.length} frames and ${motion.sourceFiles.length} source files.`);
  }
  assert.equal(checkedFrames, catalog.scenes.length, 'every exported frame belongs to a reviewed motion study');
  process.exit(0);
}
assert.equal(approval.scenes.length, catalog.scenes.length, 'every scene needs independent review');
for (const scene of catalog.scenes) {
  const evidence = approval.scenes.find(record => record.id === scene.id);
  assert(evidence?.approved_in, `${scene.id} has no approval evidence`);
  const source = await readFile(path.join(values.input, scene.svg));
  assert.equal(createHash('sha256').update(source).digest('hex'), evidence.sha256, `${scene.id} changed since visual approval; return it for review`);
}
console.log(`Verified independent review evidence for all ${catalog.scenes.length} exported drawings.`);
