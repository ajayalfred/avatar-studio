import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const config = JSON.parse(await readFile(new URL('../delivery.config.json', import.meta.url), 'utf8'));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const normalize = url => url.replace(/^git@github\.com:/, 'https://github.com/').replace(/\.git$/, '').replace(/\/$/, '');
export function checkRepository() {
  if (normalize(git('remote', 'get-url', 'origin')) !== config.repository) throw new Error('Delivery configuration belongs only to ' + config.repository);
}
export function assertGitIdentity(localEmail, author, committer) {
  if (localEmail !== config.gitEmail) throw new Error('Set this repository’s proven Git author email with npm run setup:delivery; it is separate from the work Vercel deployer email.');
  for (const [role, identity] of [['author', author], ['committer', committer]]) {
    const email = identity.match(/<([^>]+)>/)?.[1];
    if (email !== config.gitEmail) throw new Error(`Effective Git ${role} email is ${email || 'missing'}; expected ${config.gitEmail}. Check GIT_${role.toUpperCase()}_EMAIL overrides.`);
  }
}
export function assertVercelUser(user) {
  if (user?.id !== config.vercelUserId || user?.email?.toLowerCase() !== config.vercelEmail) {
    throw new Error(`Wrong Vercel account: use ${config.vercelUsername} (${config.vercelEmail}), stable user ID ${config.vercelUserId}. Personal ajayalfred is not valid for this project.`);
  }
}
export function assertProject(project) {
  if (project?.id !== config.projectId || project?.name !== config.projectName || project?.accountId !== config.teamId || project?.link?.productionBranch !== config.productionBranch) throw new Error('Wrong Vercel project, team or production branch.');
  if (project?.link?.org !== 'ajayalfred' || project?.link?.repo !== 'avatar-studio') throw new Error('Vercel project is linked to a different Git repository.');
}
export async function setup() {
  checkRepository();
  git('config', '--local', 'user.name', config.gitName);
  git('config', '--local', 'user.email', config.gitEmail);
  const destination = path.join(root, '.vercel/project.json');
  let previous;
  try { previous = JSON.parse(await readFile(destination, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (previous && (previous.projectId !== config.projectId || previous.orgId !== config.teamId)) {
    const backup = path.join(root, '.isaac/delivery-setup'); await mkdir(backup, { recursive: true });
    await writeFile(path.join(backup, `previous-project-${Date.now()}.json`), JSON.stringify(previous, null, 2) + '\n');
  }
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, JSON.stringify({ ...previous, projectId: config.projectId, orgId: config.teamId, projectName: config.projectName }, null, 2) + '\n');
  console.log('Configured only this checkout: proven GitHub author identity and the work-team Vercel project link.');
}
export async function check({ vercel = false } = {}) {
  checkRepository();
  let localEmail = '';
  try { localEmail = git('config', '--local', '--get', 'user.email'); } catch { /* Explicit setup required for a fresh delivery checkout. */ }
  assertGitIdentity(localEmail, git('var', 'GIT_AUTHOR_IDENT'), git('var', 'GIT_COMMITTER_IDENT'));
  const projectLink = JSON.parse(await readFile(path.join(root, '.vercel/project.json'), 'utf8'));
  if (projectLink.projectId !== config.projectId || projectLink.projectName !== config.projectName || projectLink.orgId !== config.teamId) throw new Error('Incorrect checkout-local Vercel link; run npm run setup:delivery.');
  console.log(`PASS: effective Git author/committer use ${config.gitEmail}; checkout project/team link is correct.`);
  if (!vercel) return;
  let token = process.env.VERCEL_TOKEN;
  if (!token) {
    const dataHome = process.platform === 'darwin' ? path.join(os.homedir(), 'Library/Application Support') : process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share');
    try { token = JSON.parse(await readFile(path.join(dataHome, 'com.vercel.cli/auth.json'), 'utf8')).token; } catch { /* Give a safe error without credential contents. */ }
  }
  if (!token) throw new Error('Vercel credential unavailable. Use the existing work-account CLI credential or VERCEL_TOKEN; never switch global accounts for this project.');
  const request = async (route, body) => {
    const response = await fetch('https://api.vercel.com' + route, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Vercel request HTTP ${response.status}; inspect this project’s deployment status before retrying a creation request.`);
    return response.json();
  };
  assertVercelUser((await request('/v2/user')).user);
  assertProject(await request(`/v9/projects/${config.projectId}?teamId=${config.teamId}`));
  console.log(`PASS: Vercel user ${config.vercelUsername}, project ${config.projectName}, team ${config.teamSlug}, production branch main.`);
  return request;
}
export function assertDeployment(deployment, sha) {
  if (deployment.projectId !== config.projectId || deployment.team?.id !== config.teamId || deployment.target !== 'production') throw new Error('Deployment does not belong to this production project/team.');
  if (deployment.creator?.uid !== config.vercelUserId) throw new Error('Deployment was not created by the verified work Vercel user.');
  if ((deployment.gitSource?.sha || deployment.gitSource?.ref) !== sha || String(deployment.gitSource?.repoId) !== String(config.gitRepositoryId)) throw new Error('Deployment Git source does not match the exact pushed commit/repository.');
}
export async function deploy(request) {
  if (git('branch', '--show-current') !== config.productionBranch || git('status', '--porcelain', '--untracked-files=no')) throw new Error('Deploy only a clean committed main checkout.');
  const sha = git('rev-parse', 'HEAD');
  if (git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0] !== sha) throw new Error('Push main before production deployment.');
  const query = `?teamId=${config.teamId}`;
  const listing = await request(`/v6/deployments${query}&projectId=${config.projectId}&limit=20`);
  let id;
  for (const item of listing.deployments || []) {
    if (item.gitSource?.sha !== sha && item.gitSource?.ref !== sha && item.meta?.githubCommitSha !== sha && item.meta?.gitCommitSha !== sha) continue;
    const candidate = await request(`/v13/deployments/${item.uid || item.id}${query}`);
    if (candidate.creator?.uid === config.vercelUserId && candidate.target === 'production' && !['ERROR', 'CANCELED', 'BLOCKED'].includes(candidate.readyState)) { assertDeployment(candidate, sha); id = candidate.id; break; }
  }
  if (!id) {
    // Existing project Git integration fetches this immutable commit. No local
    // source upload and no account-wide GitHub connection changes are involved.
    const created = await request(`/v13/deployments${query}`, { name: config.projectName, project: config.projectId, target: 'production', gitSource: { type: 'github', repoId: String(config.gitRepositoryId), ref: sha } });
    if (!created.id) throw new Error('Vercel did not return a deployment ID; inspect project history before retrying.');
    id = created.id;
  }
  console.log(`Verifying work-account production deployment ${id} for ${sha}`);
  let previous;
  for (let attempt = 0; attempt < 150; attempt++) {
    const deployment = await request(`/v13/deployments/${id}${query}`);
    assertDeployment(deployment, sha);
    if (previous !== deployment.readyState) { console.log(deployment.readyState); previous = deployment.readyState; }
    if (deployment.readyState === 'READY') {
      console.log(JSON.stringify({ sha, deploymentId: id, creatorId: deployment.creator.uid, target: deployment.target, url: `https://${deployment.url}`, aliases: deployment.alias || [] }));
      return;
    }
    if (['ERROR', 'CANCELED', 'BLOCKED'].includes(deployment.readyState)) throw new Error(deployment.readyStateReason || `Production deployment ${deployment.readyState}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  throw new Error(`Deployment ${id} still pending; check its status rather than creating another deployment.`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.includes('--setup')) await setup();
    const request = await check({ vercel: process.argv.includes('--vercel') || process.argv.includes('--deploy') });
    if (process.argv.includes('--deploy')) await deploy(request);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
