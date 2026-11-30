// Test setup: a fresh database + the app on a random port + small HTTP clients with their own cookies.
// Needs TEST_DATABASE_URL pointing at an EMPTY, throwaway database (it is wiped).
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const hasTestDb = Boolean(process.env.TEST_DATABASE_URL);

export async function startApp() {
  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.JWT_SECRET ||= 'test-secret-test-secret-test-secret-123456';
  process.env.UPLOAD_DIR = await mkdtemp(join(tmpdir(), 'billy-uploads-'));

  const { pool } = await import('../src/config/db.js');
  await pool.query('drop schema public cascade; create schema public;');
  const { migrate } = await import('../src/db/migrate.js');
  await migrate({ log: () => {} });
  const users = await import('../src/services/users.service.js');
  await users.create({ email: 'billy@test.dev', password: 'billy-password', name: 'Billy', role: 'admin' });

  const { default: app } = await import('../src/app.js');
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    pool,
    async stop() {
      await new Promise((r) => server.close(r));
      await pool.end();
    },
  };
}

/** fetch wrapper that keeps its own session cookie, like one browser. */
export function client(base) {
  let cookie = '';
  async function call(method, path, body) {
    const headers = {};
    if (cookie) headers.cookie = cookie;
    let payload;
    if (body instanceof FormData) payload = body;
    else if (body !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(body);
    }
    const res = await fetch(base + path, { method, headers, body: payload });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0].endsWith('=') ? '' : set.split(';')[0];
    const type = res.headers.get('content-type') || '';
    const data = type.includes('json') ? await res.json() : await res.arrayBuffer();
    return { status: res.status, body: data, headers: res.headers };
  }
  return {
    get: (p) => call('GET', p),
    post: (p, b) => call('POST', p, b),
    patch: (p, b) => call('PATCH', p, b),
    del: (p) => call('DELETE', p),
  };
}

export function inDays(n) {
  const d = new Date(Date.now() + n * 86400000);
  return d.toISOString().slice(0, 10);
}

export const tinyJpeg = () =>
  new Blob([Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64')], { type: 'image/jpeg' });
