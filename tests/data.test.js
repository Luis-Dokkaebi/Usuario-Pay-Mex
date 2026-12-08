import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { STATES, AGENTS, PRODUCTS, DEMO_ORDERS, ORDER_STAGES, SOURCES, searchLinks } from '../public/js/data.js';
import { nearestState } from '../public/js/location.js';

test('mapa con las 32 entidades federativas, sin celdas repetidas', () => {
  assert.equal(STATES.length, 32);
  assert.equal(new Set(STATES.map((s) => s.code)).size, 32);
  assert.equal(new Set(STATES.map((s) => `${s.gx},${s.gy}`)).size, 32);
});

test('catálogo de 33 agentes AG-00 a AG-32', () => {
  assert.equal(AGENTS.length, 33);
  assert.deepEqual(AGENTS.map((a) => a.id), Array.from({ length: 33 }, (_, i) => `AG-${String(i).padStart(2, '0')}`));
});

test('todo precio tiene moneda, fecha y estado; todos los productos son DEMO', () => {
  for (const p of PRODUCTS) {
    assert.match(p.refPrice.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(p.refPrice.currency, 'MXN');
    assert.equal(p.refPrice.status, 'DEMO');
    assert.equal(p.coverage, 0);
  }
});

test('pedidos demo con folio DEMO- y etapa válida', () => {
  for (const o of DEMO_ORDERS) {
    assert.match(o.id, /^DEMO-\d{4}$/);
    assert.ok(o.stageIndex >= 0 && o.stageIndex < ORDER_STAGES.length);
  }
});

test('ninguna fuente social figura como verificada', () => {
  assert.ok(SOURCES.every((s) => s.status !== 'VERIFICADO'));
});

test('los enlaces externos son solo búsquedas públicas de cada plataforma', () => {
  const urls = searchLinks('sudadera térmica').map((l) => l.url);
  assert.deepEqual(urls.map((u) => new URL(u).hostname), ['www.tiktok.com', 'www.instagram.com', 'www.facebook.com']);
  const src = readdirSync('public/js').map((f) => readFileSync(`public/js/${f}`, 'utf8')).join('\n');
  const hard = [...src.matchAll(/https:\/\/[^\s'"`)]+/g)].map((m) => m[0]);
  const allowed = /^https:\/\/(www\.tiktok\.com\/search|www\.instagram\.com\/explore\/tags\/|www\.facebook\.com\/search\/top|esm\.sh\/@supabase)/;
  assert.deepEqual(hard.filter((u) => !allowed.test(u)), []);
});

test('ubicación aproximada se reduce al estado más cercano', () => {
  assert.equal(nearestState(25.68, -100.31).code, 'NL');
  assert.equal(nearestState(20.97, -89.62).code, 'YUC');
  assert.equal(nearestState(19.43, -99.13).code, 'CDMX');
});
