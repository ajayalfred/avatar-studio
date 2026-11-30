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
  if (localEmail !== config.gitEmail) throw new Error('Set this repository’s local Git email with npm run setup:delivery; global identity is not sufficient.');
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
  if (project?.id !== config.projectId || project?.accountId !== config.teamId || project?.link?.productionBranch !== config.productionBranch) throw new Error('Wrong Vercel project, team or production branch.');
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
  console.log('Configured only this checkout: work Git identity and the omnitar-studio Vercel project link.');
}
export async function check({ vercel = false } = {}) {
  checkRepository();
  let localEmail = '';
  try { localEmail = git('config', '--local', '--get', 'user.email'); } catch { /* Explicit setup required for a fresh delivery checkout. */ }
  assertGitIdentity(localEmail, git('var', 'GIT_AUTHOR_IDENT'), git('var', 'GIT_COMMITTER_IDENT'));
  const projectLink = JSON.parse(await readFile(path.join(root, '.vercel/project.json'), 'utf8'));
  if (projectLink.projectId !== config.projectId || projectLink.orgId !== config.teamId) throw new Error('Incorrect checkout-local Vercel link; run npm run setup:delivery.');
  console.log(`PASS: effective Git author/committer use ${config.gitEmail}; checkout project/team link is correct.`);
  if (!vercel) return;
  let token = process.env.VERCEL_TOKEN;
  if (!token) {
    const dataHome = process.platform === 'darwin' ? path.join(os.homedir(), 'Library/Application Support') : process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share');
    try { token = JSON.parse(await readFile(path.join(dataHome, 'com.vercel.cli/auth.json'), 'utf8')).token; } catch { /* Give a safe error without credential contents. */ }
  }
  if (!token) throw new Error('Vercel credential unavailable. Use the existing work-account CLI credential or VERCEL_TOKEN; never switch global accounts for this project.');
  const get = async route => {
    const response = await fetch('https://api.vercel.com' + route, { headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Vercel preflight HTTP ${response.status}; no account or project settings changed.`);
    return response.json();
  };
  assertVercelUser((await get('/v2/user')).user);
  assertProject(await get(`/v9/projects/${config.projectId}?teamId=${config.teamId}`));
  console.log(`PASS: Vercel user ${config.vercelUsername}, project ${config.projectName}, team ${config.teamSlug}, production branch main.`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.includes('--setup')) await setup();
    await check({ vercel: process.argv.includes('--vercel') });
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
