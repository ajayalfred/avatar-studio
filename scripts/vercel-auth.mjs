import { readFile, writeFile, mkdir, chmod, rename } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';

// Public client ID and official endpoints used by Vercel CLI's device login.
const clientId = 'cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp';
const tokenEndpoint = 'https://api.vercel.com/login/oauth/token';
const deviceEndpoint = 'https://api.vercel.com/login/oauth/device-authorization';

export async function vercelToken({ root, verifyUser, allowLogin = false, env = process.env,
  home = os.homedir(), platform = process.platform, fetchImpl = fetch,
  now = Date.now, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), log = console.log }) {
  const projectFile = path.join(root, '.vercel/local-auth/com.vercel.cli/auth.json');
  const dataHome = platform === 'darwin' ? path.join(home, 'Library/Application Support') : env.XDG_DATA_HOME || path.join(home, '.local/share');
  const files = [...new Set([projectFile, path.join(dataHome, 'com.vercel.cli/auth.json')])];
  async function verified(token) {
    const response = await fetchImpl('https://api.vercel.com/v2/user', {
      headers: { Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(20000),
    });
    if ([401, 403].includes(response.status)) return false;
    if (!response.ok) throw new Error(`Vercel account verification HTTP ${response.status}.`);
    verifyUser((await response.json()).user);
    return true;
  }
  async function grant(params) {
    const response = await fetchImpl(tokenEndpoint, { method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, ...params }), signal: AbortSignal.timeout(20000),
    });
    return { response, tokens: await response.json() };
  }
  async function save(tokens, previous = {}) {
    if (tokens.token_type !== 'Bearer' || !tokens.access_token || !(tokens.expires_in > 0)) throw new Error('Invalid Vercel login response.');
    if (!await verified(tokens.access_token)) throw new Error('Vercel rejected the renewed login.');
    const directory = path.dirname(projectFile);
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await chmod(directory, 0o700);
    const temporary = `${projectFile}.${process.pid}.tmp`;
    await writeFile(temporary, JSON.stringify({ token: tokens.access_token,
      refreshToken: tokens.refresh_token || previous.refreshToken,
      expiresAt: Math.floor(now() / 1000) + tokens.expires_in,
    }) + '\n', { mode: 0o600, flag: 'wx' });
    await rename(temporary, projectFile);
    return tokens.access_token;
  }
  if (env.VERCEL_TOKEN) {
    if (await verified(env.VERCEL_TOKEN)) return env.VERCEL_TOKEN;
    throw new Error('VERCEL_TOKEN was rejected. Remove the stale override and use npm run login:vercel.');
  }
  let saved;
  for (const file of files) {
    try { saved = JSON.parse(await readFile(file, 'utf8')); break; }
    catch (error) {
      if (error.code !== 'ENOENT') throw new Error(`Cannot read Vercel login at ${file}; reconnect with npm run login:vercel.`);
    }
  }
  if (saved?.token && (!saved.expiresAt || saved.expiresAt > now() / 1000 + 60) && await verified(saved.token)) return saved.token;
  if (saved?.refreshToken) {
    const { response, tokens } = await grant({ grant_type: 'refresh_token', refresh_token: saved.refreshToken });
    if (response.ok) {
      const token = await save(tokens, saved);
      log('Refreshed the saved project-local Vercel work-account login.');
      return token;
    }
    if (tokens.error !== 'invalid_grant' || response.status >= 500) throw new Error(`Vercel login refresh HTTP ${response.status}; retry authentication before creating a deployment.`);
  }
  if (!allowLogin) throw new Error('Vercel login requires reconnection. Run npm run login:vercel; no manual token creation is needed.');

  const authorization = await fetchImpl(deviceEndpoint, { method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: clientId, scope: 'openid offline_access' }), signal: AbortSignal.timeout(20000),
  });
  const device = await authorization.json();
  if (!authorization.ok) throw new Error(`Vercel device login HTTP ${authorization.status}.`);
  const verification = new URL(device.verification_uri_complete);
  if (verification.protocol !== 'https:' || verification.hostname !== 'vercel.com') throw new Error('Unexpected Vercel verification website.');
  log(`Authorize the Vercel work account here: ${verification.href}`);
  let interval = Math.max(5, device.interval || 5) * 1000;
  const deadline = now() + device.expires_in * 1000;
  while (now() < deadline) {
    await sleep(interval);
    if (now() >= deadline) break;
    const { response, tokens } = await grant({ grant_type: 'urn:ietf:params:oauth:grant-type:device_code', device_code: device.device_code });
    if (response.ok) return save(tokens);
    if (tokens.error === 'authorization_pending') continue;
    if (tokens.error === 'slow_down') { interval += 5000; continue; }
    throw new Error(`Vercel device login HTTP ${response.status}; reconnect with npm run login:vercel.`);
  }
  throw new Error('Vercel sign-in expired. Run npm run login:vercel to reconnect.');
}
