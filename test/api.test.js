'use strict';

// Integration tests using Node's built-in test runner. Runs against an
// in-memory database so it never touches your real data.
process.env.DB_PATH = ':memory:';

const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
});

test.after(() => server.close());

async function api(method, path, body) {
  const res = await fetch(baseUrl + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

test('full CRUD lifecycle', async () => {
  // CREATE
  const created = await api('POST', '/api/products', {
    name: 'Test Widget',
    description: 'A widget',
    price: 9.99,
    quantity: 5,
  });
  assert.strictEqual(created.status, 201);
  assert.strictEqual(created.body.name, 'Test Widget');
  const { id } = created.body;
  assert.ok(id > 0);

  // READ single
  const read = await api('GET', `/api/products/${id}`);
  assert.strictEqual(read.status, 200);
  assert.strictEqual(read.body.price, 9.99);

  // READ list
  const list = await api('GET', '/api/products');
  assert.strictEqual(list.status, 200);
  assert.strictEqual(list.body.total, 1);
  assert.strictEqual(list.body.items.length, 1);

  // UPDATE (PUT)
  const replaced = await api('PUT', `/api/products/${id}`, {
    name: 'Updated Widget',
    description: 'Updated',
    price: 12.5,
    quantity: 8,
  });
  assert.strictEqual(replaced.status, 200);
  assert.strictEqual(replaced.body.name, 'Updated Widget');
  assert.strictEqual(replaced.body.quantity, 8);

  // UPDATE (PATCH)
  const patched = await api('PATCH', `/api/products/${id}`, { price: 15 });
  assert.strictEqual(patched.status, 200);
  assert.strictEqual(patched.body.price, 15);
  assert.strictEqual(patched.body.name, 'Updated Widget');

  // DELETE
  const deleted = await api('DELETE', `/api/products/${id}`);
  assert.strictEqual(deleted.status, 204);

  // Confirm gone
  const gone = await api('GET', `/api/products/${id}`);
  assert.strictEqual(gone.status, 404);
});

test('validation rejects invalid create', async () => {
  const res = await api('POST', '/api/products', { name: '', price: -5 });
  assert.strictEqual(res.status, 400);
  assert.ok(Array.isArray(res.body.error.details));
});

test('missing required field is rejected', async () => {
  const res = await api('POST', '/api/products', { description: 'no name or price' });
  assert.strictEqual(res.status, 400);
});

test('404 for non-existent product', async () => {
  const res = await api('GET', '/api/products/999999');
  assert.strictEqual(res.status, 404);
});

test('400 for invalid id', async () => {
  const res = await api('GET', '/api/products/abc');
  assert.strictEqual(res.status, 400);
});

test('malformed JSON returns 400', async () => {
  const res = await fetch(baseUrl + '/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ bad json',
  });
  assert.strictEqual(res.status, 400);
});

test('unknown route returns 404', async () => {
  const res = await api('GET', '/api/nope');
  assert.strictEqual(res.status, 404);
});
