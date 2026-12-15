import { test } from 'node:test';
import assert from 'node:assert/strict';
import { landedCost, marginRange, arrivalDate, addDays, routesFor } from '../public/js/cost.js';
import { productById, supplierById } from '../public/js/data.js';

const hoodie = productById('sudadera-termica');
const asia = supplierById('sup-a');
const mx = supplierById('sup-c');

test('el total puesto es la suma exacta de sus componentes', () => {
  const c = landedCost({ product: hoodie, supplier: asia, quantity: 300, route: 'maritimo' });
  const sum = c.lines.reduce((s, l) => s + l.amount, 0);
  assert.ok(Math.abs(sum - c.total) < 0.05);
  assert.equal(c.lines.length, 9);
  assert.ok(c.lines.every((l) => l.status === 'ESTIMADO'));
});

test('IVA de importación se calcula sobre valor en aduana + IGI + DTA', () => {
  const c = landedCost({ product: hoodie, supplier: asia, quantity: 300, route: 'maritimo' });
  const get = (k) => c.lines.find((l) => l.key === k).amount;
  const customs = get('merchandise') + get('freight') + get('insurance');
  const expected = (customs + get('igi') + get('dta')) * 0.16;
  assert.ok(Math.abs(get('iva') - expected) < 0.05);
});

test('compra nacional no aplica IGI, DTA ni agente aduanal', () => {
  const c = landedCost({ product: hoodie, supplier: mx, quantity: 300, route: 'nacional' });
  for (const k of ['igi', 'dta', 'broker']) {
    const line = c.lines.find((l) => l.key === k);
    assert.equal(line.applies, false);
    assert.equal(line.amount, 0);
  }
});

test('subir el tipo de cambio sube el costo puesto', () => {
  const a = landedCost({ product: hoodie, supplier: asia, quantity: 300, route: 'maritimo', assumptions: { fxMxnPerUsd: 18 } });
  const b = landedCost({ product: hoodie, supplier: asia, quantity: 300, route: 'maritimo', assumptions: { fxMxnPerUsd: 20 } });
  assert.ok(b.total > a.total);
});

test('rechaza cantidades inválidas y rutas desconocidas', () => {
  assert.throws(() => landedCost({ product: hoodie, supplier: asia, quantity: 0, route: 'maritimo' }), /cantidad/);
  assert.throws(() => landedCost({ product: hoodie, supplier: asia, quantity: 1.5, route: 'maritimo' }), /cantidad/);
  assert.throws(() => landedCost({ product: hoodie, supplier: asia, quantity: 10, route: 'tren' }), /Ruta/);
});

test('el rango de margen es ordenado (bajo ≤ central ≤ alto)', () => {
  const m = marginRange({ retailMxn: 399, perUnitExIva: 200 });
  assert.ok(m.low <= m.mid && m.mid <= m.high);
  assert.equal(m.netPrice, 343.97);
});

test('fechas: suma días y estima llegada con plazo + tránsito', () => {
  assert.equal(addDays('2026-12-30', 3), '2027-01-02');
  assert.equal(arrivalDate({ today: '2026-12-08', supplier: mx, route: 'nacional' }), '2026-12-18');
  assert.deepEqual(routesFor(asia), ['maritimo', 'aereo']);
  assert.deepEqual(routesFor(mx), ['nacional']);
});
