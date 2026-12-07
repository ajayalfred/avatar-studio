import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, stat, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { vercelToken } from '../scripts/vercel-auth.mjs';

const reply = (data, status = 200) => new Response(JSON.stringify(data), { status });
const work = { id: 'work-user', email: 'work@example.test' };
const verifyUser = user => assert.deepEqual(user, work, 'only the intended work account is valid');
const authPath = root => path.join(root, '.vercel/local-auth/com.vercel.cli/auth.json');
async function put(file, value) { await mkdir(path.dirname(file), { recursive: true }); await writeFile(file, JSON.stringify(value)); }
async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'omni-vercel-auth-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return { root, home: path.join(root, 'home'), env: {}, platform: 'linux', verifyUser,
    now: () => 1000000, log: () => {} };
}

test('saved project login is discovered without XDG_DATA_HOME or a global login', async t => {
  const options = await fixture(t);
  await put(authPath(options.root), { token: 'project-access', expiresAt: 2000 });
  await put(path.join(options.home, '.local/share/com.vercel.cli/auth.json'), { token: 'other-account' });
  const token = await vercelToken({ ...options, fetchImpl: async (url, init) => {
    assert.equal(url, 'https://api.vercel.com/v2/user');
    assert.equal(init.headers.Authorization, 'Bearer project-access');
    return reply({ user: work });
  } });
  assert.equal(token, 'project-access');
});

test('expired project login refreshes once and securely saves rotated credentials', async t => {
  const options = await fixture(t), calls = [];
  await put(authPath(options.root), { token: 'expired', refreshToken: 'old-refresh', expiresAt: 900 });
  const token = await vercelToken({ ...options, fetchImpl: async (url, init) => {
    calls.push(url);
    if (url.endsWith('/token')) {
      assert.equal(init.body.get('grant_type'), 'refresh_token');
      assert.equal(init.body.get('refresh_token'), 'old-refresh');
      return reply({ token_type: 'Bearer', access_token: 'new-access', refresh_token: 'new-refresh', expires_in: 3600 });
    }
    assert.equal(init.headers.Authorization, 'Bearer new-access');
    return reply({ user: work });
  } });
  assert.equal(token, 'new-access'); assert.equal(calls.length, 2);
  assert.deepEqual(JSON.parse(await readFile(authPath(options.root), 'utf8')), { token: 'new-access', refreshToken: 'new-refresh', expiresAt: 4600 });
  assert.equal((await stat(authPath(options.root))).mode & 0o777, 0o600);
  assert.equal((await stat(path.dirname(authPath(options.root)))).mode & 0o777, 0o700);
});

test('a rejected token without expiry metadata refreshes and preserves an unrotated refresh token', async t => {
  const options = await fixture(t);
  await put(authPath(options.root), { token: 'rejected', refreshToken: 'refresh' });
  const token = await vercelToken({ ...options, fetchImpl: async (url, init) => {
    if (url.endsWith('/token')) return reply({ token_type: 'Bearer', access_token: 'fresh', expires_in: 3600 });
    return init.headers.Authorization === 'Bearer rejected' ? reply({}, 403) : reply({ user: work });
  } });
  assert.equal(token, 'fresh');
  assert.equal(JSON.parse(await readFile(authPath(options.root), 'utf8')).refreshToken, 'refresh');
});

test('renewing a fallback CLI login writes only the project copy', async t => {
  const options = await fixture(t), globalFile = path.join(options.home, '.local/share/com.vercel.cli/auth.json');
  const previous = { token: 'expired', refreshToken: 'global-refresh', expiresAt: 900 };
  await put(globalFile, previous);
  await vercelToken({ ...options, fetchImpl: async url => url.endsWith('/token')
    ? reply({ token_type: 'Bearer', access_token: 'project-fresh', expires_in: 3600 }) : reply({ user: work }) });
  assert.deepEqual(JSON.parse(await readFile(globalFile, 'utf8')), previous);
  assert.equal(JSON.parse(await readFile(authPath(options.root), 'utf8')).token, 'project-fresh');
});

test('a refreshed personal-account credential cannot replace the saved work login', async t => {
  const options = await fixture(t), previous = { token: 'expired', refreshToken: 'refresh', expiresAt: 900 };
  await put(authPath(options.root), previous);
  await assert.rejects(vercelToken({ ...options, fetchImpl: async url => url.endsWith('/token')
    ? reply({ token_type: 'Bearer', access_token: 'personal', expires_in: 3600 })
    : reply({ user: { id: 'personal-user' } }) }), /intended work account/);
  assert.deepEqual(JSON.parse(await readFile(authPath(options.root), 'utf8')), previous);
});

test('revoked refresh login reconnects through official device auth and returns to the caller', async t => {
  const options = await fixture(t); let time = 1000000, polls = 0, refreshes = 0;
  await put(authPath(options.root), { token: 'expired', refreshToken: 'revoked', expiresAt: 900 });
  const token = await vercelToken({ ...options, allowLogin: true, now: () => time,
    sleep: async ms => { time += ms; }, fetchImpl: async (url, init) => {
      if (url.endsWith('/device-authorization')) return reply({ verification_uri_complete: 'https://vercel.com/activate?user_code=TEST', device_code: 'device', expires_in: 120, interval: 5 });
      if (url.endsWith('/token')) {
        if (init.body.get('grant_type') === 'refresh_token') { refreshes++; return reply({ error: 'invalid_grant' }, 400); }
        assert.equal(init.body.get('device_code'), 'device');
        return ++polls === 1 ? reply({ error: 'authorization_pending' }, 400)
          : reply({ token_type: 'Bearer', access_token: 'reconnected', refresh_token: 'renewable', expires_in: 3600 });
      }
      return reply({ user: work });
    } });
  assert.equal(token, 'reconnected'); assert.equal(refreshes, 1); assert.equal(polls, 2);
  assert.equal(JSON.parse(await readFile(authPath(options.root), 'utf8')).refreshToken, 'renewable');
});

test('read-only checks never initiate device login when credentials are missing', async t => {
  const options = await fixture(t);
  await assert.rejects(vercelToken({ ...options, fetchImpl: () => assert.fail('no network call expected') }), /npm run login:vercel/);
});

test('refresh service errors stop without launching device login or printing token contents', async t => {
  const options = await fixture(t);
  await put(authPath(options.root), { token: 'expired-secret', refreshToken: 'refresh-secret', expiresAt: 900 });
  await assert.rejects(vercelToken({ ...options, allowLogin: true, fetchImpl: async url => {
    assert.equal(url, 'https://api.vercel.com/login/oauth/token');
    return reply({ error: 'server_error', error_description: 'refresh-secret' }, 503);
  } }), error => error.message.includes('HTTP 503') && !error.message.includes('secret'));
});
