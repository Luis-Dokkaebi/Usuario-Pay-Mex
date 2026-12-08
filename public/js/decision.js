// Bloques de decisión compartidos: recomendación, desglose de costo y solicitud de cotización.
import { SUPPLIERS, supplierById } from './data.js';
import { esc, money, fmtDate, badge, toneBadge, icon } from './ui.js';

export function recommendationCard(rec) {
  const list = (items) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `
  <section class="card rec t-${rec.tone}">
    <div class="rec-head">
      <p class="eyebrow">¿Qué recomienda Pay Mex?</p>
      <h2 class="rec-action">${esc(rec.label)}</h2>
      <p class="small">${toneBadge(`Confianza ${rec.confidence}`, 'muted')} ${badge('ESTIMADO')} Caduca ${fmtDate(rec.expiresAt)}</p>
    </div>
    <h3>Por qué</h3>${list(rec.why)}
    <h3>Evidencia que la respalda</h3>${list(rec.evidence)}
    <h3>Qué puede salir mal</h3>${list(rec.risks)}
    ${rec.alternative ? `<h3>Mejor alternativa</h3><p>${esc(rec.alternative)}</p>` : ''}
    <h3>Qué cambiaría la decisión</h3>${list(rec.changeIf)}
    <p class="small muted">${esc(rec.confidenceNote)} No es garantía de rentabilidad. Pay Mex no ejecuta compras sin tu autorización expresa.</p>
  </section>`;
}

export function costTable(cost, { final = false } = {}) {
  return `
  <table class="cost">
    <caption class="small muted">${final ? 'Costo final' : 'Costo estimado'} · ${esc(cost.routeLabel)} · TC ${cost.assumptions.fxMxnPerUsd} MXN/USD (${fmtDate(cost.assumptions.fxDate)}, ${esc(cost.assumptions.fxSource)})</caption>
    <tbody>
      ${cost.lines.map((l) => `<tr class="${l.applies ? '' : 'na'}"><th scope="row">${esc(l.label)}<small>${l.applies ? esc(l.basis) : 'No aplica en compra nacional'}</small></th><td>${l.applies ? money(l.amount) : '—'}${l.applies ? `<span class="tag">${final ? 'DEMO' : 'ESTIMADO'}</span>` : ''}</td></tr>`).join('')}
    </tbody>
    <tfoot>
      <tr><th scope="row">Total puesto en destino</th><td>${money(cost.total)}</td></tr>
      <tr><th scope="row">Por unidad</th><td>${money(cost.perUnit)}</td></tr>
    </tfoot>
  </table>`;
}

export function quoteSheet(ctx, product, { supplierId = SUPPLIERS[0].id, quantity = product.moq } = {}) {
  ctx.sheet(`
    <h2>Solicitar cotización</h2>
    <p class="small muted">${esc(product.name)} · ${esc(product.variant)}</p>
    <div class="notice t-demo">${icon('info', 18)}<p class="small">Modo DEMO: la solicitud se guarda en tu cuenta, pero no se envía a proveedores reales ni genera cargos.</p></div>
    <form class="form" id="quote-form" novalidate>
      <label>Proveedor
        <select name="supplier">${SUPPLIERS.map((s) => `<option value="${s.id}" ${s.id === supplierId ? 'selected' : ''}>${esc(s.name)} · ${esc(s.region)}, ${esc(s.country)}</option>`).join('')}</select>
      </label>
      <label>Cantidad (unidades)
        <input name="quantity" type="number" inputmode="numeric" min="1" max="100000" step="1" value="${quantity}" required>
        <small>MOQ de referencia: ${product.moq.toLocaleString('es-MX')} u</small>
      </label>
      <label>Notas para el proveedor (opcional)
        <textarea name="notes" maxlength="500" rows="3" placeholder="Colores, tallas, empaque, fecha deseada…"></textarea>
      </label>
      <p class="form-error" role="alert" hidden></p>
      <button class="btn primary block" type="submit">Guardar solicitud</button>
    </form>`, (panel) => {
    const form = panel.querySelector('#quote-form');
    const err = form.querySelector('.form-error');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const qty = Number(form.quantity.value);
      const supplier = supplierById(form.supplier.value);
      const notes = form.notes.value.trim().slice(0, 500);
      if (!Number.isInteger(qty) || qty < 1 || qty > 100000) { err.textContent = 'Escribe una cantidad entera entre 1 y 100,000.'; err.hidden = false; return; }
      if (!supplier) { err.textContent = 'Elige un proveedor válido.'; err.hidden = false; return; }
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Guardando…';
      try {
        await ctx.store.addQuote({ product_id: product.id, supplier_id: supplier.id, quantity: qty, notes });
        ctx.closeSheet();
        document.dispatchEvent(new CustomEvent('paymex:quote'));
        ctx.toast('Solicitud guardada · la verás en Comprar y Perfil');
      } catch (error) {
        err.textContent = `No se pudo guardar: ${error.message}`; err.hidden = false;
        btn.disabled = false; btn.textContent = 'Guardar solicitud';
      }
    });
  });
}

export async function shareProduct(ctx, product) {
  const url = `${location.origin}/#/producto/${product.id}`;
  const data = { title: `Pay Mex · ${product.name}`, text: `Oportunidad (DEMO) en Pay Mex: ${product.name}`, url };
  try {
    if (navigator.share) { await navigator.share(data); return; }
    await navigator.clipboard.writeText(url);
    ctx.toast('Enlace copiado');
  } catch (error) {
    if (error.name !== 'AbortError') ctx.toast('No se pudo compartir');
  }
}
