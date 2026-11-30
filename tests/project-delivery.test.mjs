import test from 'node:test';
import assert from 'node:assert/strict';
import { config, assertGitIdentity, assertVercelUser, assertProject } from '../scripts/project-delivery.mjs';

test('project delivery rejects personal Git attribution even when the Vercel CLI is correct', () => {
  const work = `Ajay Alfred <${config.gitEmail}> 1 +0000`, personal = 'Ajay Alfred <ajayalfred07@gmail.com> 1 +0000';
  assert.doesNotThrow(() => assertGitIdentity(config.gitEmail, work, work));
  assert.throws(() => assertGitIdentity(config.gitEmail, personal, work), /author/);
  assert.throws(() => assertGitIdentity(config.gitEmail, work, personal), /committer/);
  assert.throws(() => assertGitIdentity('', work, work), /local Git email/);
});
test('project delivery verifies the work Vercel user and rejects the personal account', () => {
  assert.doesNotThrow(() => assertVercelUser({ id: config.vercelUserId, email: config.vercelEmail }));
  assert.throws(() => assertVercelUser({ id: 'RowAcNtriuPZ6ALwOnfIYYg5', email: 'ajayalfred07@gmail.com' }), /Wrong Vercel account/);
  assert.throws(() => assertVercelUser({ id: config.vercelUserId, email: 'ajayalfred07@gmail.com' }), /Wrong Vercel account/);
});
test('project delivery rejects a correct account targeting another project or team', () => {
  const project = { id: config.projectId, accountId: config.teamId, link: { productionBranch: 'main', org: 'ajayalfred', repo: 'avatar-studio' } };
  assert.doesNotThrow(() => assertProject(project));
  assert.throws(() => assertProject({ ...project, accountId: 'another-team' }), /Wrong Vercel project/);
  assert.throws(() => assertProject({ ...project, id: 'another-project' }), /Wrong Vercel project/);
  assert.throws(() => assertProject({ ...project, link: { ...project.link, repo: 'another-repo' } }), /different Git repository/);
});
