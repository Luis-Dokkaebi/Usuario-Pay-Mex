import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/config.js';

function mockRes() {
  return { statusCode: 0, headers: {}, body: null,
    setHeader(k, v) { this.headers[k] = v; }, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
}

test('sin variables, la configuración queda pendiente y no expone nada', () => {
  delete process.env.SUPABASE_URL; delete process.env.SUPABASE_ANON_KEY;
  const res = handler({ method: 'GET' }, mockRes());
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.status, 'pending');
  assert.equal(res.body.supabaseUrl, null);
});

test('con variables válidas entrega solo URL y anon key', () => {
  process.env.SUPABASE_URL = 'https://abcd1234.supabase.co/';
  process.env.SUPABASE_ANON_KEY = 'x'.repeat(40);
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'secreto-que-no-debe-salir';
  const res = handler({ method: 'GET' }, mockRes());
  assert.equal(res.body.supabaseUrl, 'https://abcd1234.supabase.co');
  assert.ok(!JSON.stringify(res.body).includes('secreto'));
  assert.equal(res.headers['Cache-Control'], 'no-store');
});

test('rechaza URL que no es de Supabase y métodos distintos de GET', () => {
  process.env.SUPABASE_URL = 'https://evil.example.com';
  assert.equal(handler({ method: 'GET' }, mockRes()).body.status, 'pending');
  assert.equal(handler({ method: 'POST' }, mockRes()).statusCode, 405);
});
