// HTTP-level checks that do not need a database: routing, auth guard, input validation, headers.
process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

let server;
let base;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const post = (path, body) =>
  fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('health check and security headers', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('unknown routes return 404 JSON', async () => {
  const res = await fetch(`${base}/api/nope`);
  assert.equal(res.status, 404);
});

test('protected routes reject requests without a session', async () => {
  for (const path of ['/api/listings/mine', '/api/listings/favorites', '/api/listings/inquiries/received', '/api/auth/me']) {
    assert.equal((await fetch(base + path)).status, 401, path);
  }
  assert.equal((await post('/api/listings', { title: 'x' })).status, 401);
  assert.equal((await post('/api/listings/abc/favorite', {})).status, 401);
  assert.equal((await fetch(`${base}/api/listings/abc`, { method: 'DELETE' })).status, 401);
});

test('a forged token is rejected', async () => {
  const forged = jwt.sign({ sub: '64b000000000000000000000' }, 'wrong-secret');
  const res = await fetch(`${base}/api/listings/mine`, { headers: { cookie: `pro_token=${forged}` } });
  assert.equal(res.status, 401);
});

test('register validates input before touching the database', async () => {
  assert.equal((await post('/api/auth/register', { email: 'a@b.co', password: 'longenough' })).status, 400); // no name
  assert.equal((await post('/api/auth/register', { name: 'A', email: 'nope', password: 'longenough' })).status, 400);
  assert.equal((await post('/api/auth/register', { name: 'A', email: 'a@b.co', password: 'short' })).status, 400);
  // type confusion: an object where a password string is expected
  assert.equal((await post('/api/auth/register', { name: 'A', email: 'a@b.co', password: { $gt: '' } })).status, 400);
});
