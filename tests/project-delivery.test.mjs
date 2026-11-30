import test from 'node:test';
import assert from 'node:assert/strict';
import { config, assertGitIdentity, assertVercelUser, assertProject, assertDeployment } from '../scripts/project-delivery.mjs';

test('project delivery keeps the proven GitHub author separate from the work Vercel deployer', () => {
  const work = `Ajay Alfred <${config.gitEmail}> 1 +0000`, personal = 'Ajay Alfred <ajay.alfred@databricks.com> 1 +0000';
  assert.doesNotThrow(() => assertGitIdentity(config.gitEmail, work, work));
  assert.throws(() => assertGitIdentity(config.gitEmail, personal, work), /author/);
  assert.throws(() => assertGitIdentity(config.gitEmail, work, personal), /committer/);
  assert.throws(() => assertGitIdentity('', work, work), /proven Git author email/);
});
test('project delivery verifies the work Vercel user and rejects the personal account', () => {
  assert.doesNotThrow(() => assertVercelUser({ id: config.vercelUserId, email: config.vercelEmail }));
  assert.throws(() => assertVercelUser({ id: 'RowAcNtriuPZ6ALwOnfIYYg5', email: 'ajayalfred07@gmail.com' }), /Wrong Vercel account/);
  assert.throws(() => assertVercelUser({ id: config.vercelUserId, email: 'ajayalfred07@gmail.com' }), /Wrong Vercel account/);
});
test('project delivery rejects a correct account targeting another project or team', () => {
  const project = { id: config.projectId, name: config.projectName, accountId: config.teamId, link: { productionBranch: 'main', org: 'ajayalfred', repo: 'avatar-studio' } };
  assert.doesNotThrow(() => assertProject(project));
  assert.throws(() => assertProject({ ...project, accountId: 'another-team' }), /Wrong Vercel project/);
  assert.throws(() => assertProject({ ...project, id: 'another-project' }), /Wrong Vercel project/);
  assert.throws(() => assertProject({ ...project, id: 'prj_COyeaQ2AKatKfHDpKFNteEmwCxkn', name: 'omnitar-studio' }), /Wrong Vercel project/);
  assert.throws(() => assertProject({ ...project, name: 'omnitar-studio' }), /Wrong Vercel project/);
  assert.throws(() => assertProject({ ...project, link: { ...project.link, repo: 'another-repo' } }), /different Git repository/);
});

test('production deployment requires the work creator and exact pushed Git source', () => {
  const sha='e8f14ecb46460ebd91349fec0f19799f92aead65';
  const d={projectId:config.projectId,team:{id:config.teamId},target:'production',creator:{uid:config.vercelUserId,username:'ajayalfred-1285'},gitSource:{sha,repoId:config.gitRepositoryId}};
  assert.doesNotThrow(()=>assertDeployment(d,sha));
  assert.throws(()=>assertDeployment({...d,creator:{uid:'personal-account'}},sha),/work Vercel user/);
  assert.throws(()=>assertDeployment(d,'another-sha'),/exact pushed commit/);
  assert.throws(()=>assertDeployment({...d,team:{id:'another-team'}},sha),/project\/team/);
  assert.throws(()=>assertDeployment({...d,projectId:'prj_COyeaQ2AKatKfHDpKFNteEmwCxkn'},sha),/project\/team/);
});
