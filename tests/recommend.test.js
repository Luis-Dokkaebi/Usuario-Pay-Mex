import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend, ACTIONS } from '../public/js/recommend.js';
import { productById, supplierById, SUPPLIERS, PRODUCTS } from '../public/js/data.js';

const run = (id, supplierId, quantity, today = '2026-12-08') => {
  const product = productById(id);
  return recommend({ product, supplier: supplierById(supplierId), suppliers: SUPPLIERS, quantity: quantity ?? product.moq, today });
};

test('producto eléctrico sin evidencia NOM: NO COMPRAR', () => {
  assert.equal(run('luces-led-cortina', 'sup-a').action, 'NO_COMPRAR');
});

test('cantidad menor al MOQ: CAMBIAR CANTIDAD', () => {
  assert.equal(run('sudadera-termica', 'sup-a', 50).action, 'CAMBIAR_CANTIDAD');
});

test('llegada después de temporada con alternativa a tiempo: CAMBIAR DE PROVEEDOR', () => {
  const r = run('manta-sherpa', 'sup-a');
  assert.equal(r.action, 'CAMBIAR_PROVEEDOR');
  assert.match(r.alternative, /Proveedor Demo C/);
});

test('mercado saturado con margen insuficiente: ESPERAR', () => {
  assert.equal(run('sudadera-oversize', 'sup-a').action, 'ESPERAR');
});

test('sin alternativa dentro de temporada: NO COMPRAR', () => {
  assert.equal(run('kit-taza-calcetines', 'sup-a', 500, '2026-12-20').action, 'NO_COMPRAR');
});

test('toda recomendación explica, advierte, caduca y declara confianza baja con datos DEMO', () => {
  for (const p of PRODUCTS) {
    const r = run(p.id, 'sup-a');
    assert.ok(ACTIONS[r.action], p.id);
    assert.ok(r.why.length > 0 && r.evidence.length > 0 && r.risks.length > 0 && r.changeIf.length > 0);
    assert.equal(r.confidence, 'baja');
    assert.equal(r.expiresAt, '2026-12-11');
    assert.ok(r.evidence.some((e) => /fuente no disponible/.test(e)), 'declara que no hay señales sociales');
  }
});
