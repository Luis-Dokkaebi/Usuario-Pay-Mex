// Comprar: calculadora de costo puesto, comparación de proveedores, recomendación y cotizaciones.
import { PRODUCTS, SUPPLIERS, productById, supplierById } from './data.js';
import { esc, money, fmtDate, badge, icon, emptyState } from './ui.js';
import { landedCost, marginRange, routesFor, routeInfo, arrivalDate, DEFAULT_ASSUMPTIONS } from './cost.js';
import { recommend } from './recommend.js';
import { recommendationCard, costTable, quoteSheet } from './decision.js';

function compareTable(product, quantity, fx, today) {
  const rows = SUPPLIERS.flatMap((s) => routesFor(s).map((route) => {
    const c = landedCost({ product, supplier: s, quantity, route, assumptions: { fxMxnPerUsd: fx } });
    const m = marginRange({ retailMxn: product.retailMxn, perUnitExIva: c.perUnitExIva });
    const arrives = arrivalDate({ today, supplier: s, route });
    return { s, route, c, m, arrives, inSeason: arrives <= product.seasonEnds };
  }));
  const best = [...rows].filter((r) => r.inSeason).sort((a, b) => b.m.mid - a.m.mid)[0];
  return `
  <div class="table-scroll"><table class="compare">
    <thead><tr><th>Proveedor · ruta</th><th>Por unidad</th><th>Margen</th><th>Llegada est.</th></tr></thead>
    <tbody>${rows.map((r) => `<tr class="${r === best ? 'best' : ''} ${r.inSeason ? '' : 'late'}">
      <th scope="row">${esc(r.s.name)}<small>${esc(routeInfo(r.route).label)}</small></th>
      <td>${money(r.c.perUnit)}</td><td>${r.m.low}–${r.m.high}%</td>
      <td>${fmtDate(r.arrives)}${r.inSeason ? '' : '<small class="t-bad">fuera de temporada</small>'}</td></tr>`).join('')}
    </tbody></table></div>
  <p class="small muted">${best ? `Mejor opción en temporada: <strong>${esc(best.s.name)}</strong> (${esc(routeInfo(best.route).label)}).` : 'Ninguna opción llega dentro de temporada.'} Proveedores DEMO, KYC pendiente.</p>`;
}

function quotesList(quotes) {
  if (!quotes.length) return emptyState('Sin solicitudes', 'Cuando solicites una cotización aparecerá aquí.');
  return `<ul class="quotes">${quotes.map((q) => {
    const p = productById(q.product_id);
    const s = supplierById(q.supplier_id);
    return `<li><div><strong>${esc(p?.name || q.product_id)}</strong>
      <small>${Number(q.quantity).toLocaleString('es-MX')} u · ${esc(s?.name || q.supplier_id)} · ${fmtDate(q.created_at)} · ${esc(q.status || 'solicitada')}</small>
      ${q.notes ? `<small class="muted">“${esc(q.notes)}”</small>` : ''}</div>
      ${badge('DEMO')}<button class="icon-btn" data-del-quote="${esc(q.id)}" aria-label="Eliminar solicitud">${icon('trash', 18)}</button></li>`;
  }).join('')}</ul>`;
}

export async function renderBuy(ctx, _params, query) {
  const product = productById(query.get('p')) || PRODUCTS[0];
  const quotes = await ctx.store.listQuotes();
  const html = `
  <section class="pad">
    <h1 class="page-title">Calcular costo puesto en México</h1>
    <p class="muted">Ajusta producto, proveedor y cantidad. Cada componente muestra su supuesto.</p>
    <form class="form calc" id="calc" novalidate>
      <label>Producto
        <select name="product">${PRODUCTS.map((p) => `<option value="${p.id}" ${p.id === product.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
      </label>
      <div class="row2">
        <label>Proveedor
          <select name="supplier">${SUPPLIERS.map((s) => `<option value="${s.id}">${esc(s.name)} · ${esc(s.country)}</option>`).join('')}</select>
        </label>
        <label>Ruta
          <select name="route"></select>
        </label>
      </div>
      <div class="row2">
        <label>Cantidad
          <input name="quantity" type="number" inputmode="numeric" min="1" max="100000" step="1" value="${product.moq}">
        </label>
        <label>Tipo de cambio MXN/USD
          <input name="fx" type="number" inputmode="decimal" min="10" max="40" step="0.01" value="${DEFAULT_ASSUMPTIONS.fxMxnPerUsd}">
        </label>
      </div>
      <p class="small muted">Tipo de cambio: ${esc(DEFAULT_ASSUMPTIONS.fxSource)} · ${fmtDate(DEFAULT_ASSUMPTIONS.fxDate)}. IGI, DTA e IVA dependen de clasificación, origen y régimen.</p>
      <p class="form-error" role="alert" hidden></p>
    </form>
    <div id="calc-out" aria-live="polite"></div>
    <section class="card" id="compare-box">
      <h2>Comparar proveedores</h2>
      <div id="compare-out"></div>
    </section>
    <section class="card">
      <div class="module-head"><h2>Mis solicitudes de cotización</h2></div>
      <div id="quotes-out">${quotesList(quotes)}</div>
    </section>
  </section>`;

  return {
    html,
    mount(root) {
      const form = root.querySelector('#calc');
      const out = root.querySelector('#calc-out');
      const cmp = root.querySelector('#compare-out');
      const err = form.querySelector('.form-error');
      const fillRoutes = () => {
        const s = supplierById(form.supplier.value);
        form.route.innerHTML = routesFor(s).map((r) => `<option value="${r}">${esc(routeInfo(r).label)}</option>`).join('');
      };
      const compute = () => {
        const p = productById(form.product.value);
        const s = supplierById(form.supplier.value);
        const qty = Number(form.quantity.value);
        const fx = Number(form.fx.value);
        if (!Number.isInteger(qty) || qty < 1 || qty > 100000 || !(fx >= 10 && fx <= 40)) {
          err.textContent = 'Revisa los datos: cantidad entera entre 1 y 100,000 y tipo de cambio entre 10 y 40.';
          err.hidden = false;
          return;
        }
        err.hidden = true;
        const assumptions = { fxMxnPerUsd: fx };
        const cost = landedCost({ product: p, supplier: s, quantity: qty, route: form.route.value, assumptions });
        const m = marginRange({ retailMxn: p.retailMxn, perUnitExIva: cost.perUnitExIva });
        const rec = recommend({ product: p, supplier: s, suppliers: SUPPLIERS, quantity: qty, today: ctx.today, assumptions });
        out.innerHTML = `
          <section class="card total-card">
            <div><small>Total puesto en destino</small><strong>${money(cost.total)}</strong>${badge('ESTIMADO')}</div>
            <div><small>Por unidad</small><strong>${money(cost.perUnit)}</strong></div>
            <div><small>Margen bruto</small><strong>${m.low}–${m.high}%</strong></div>
          </section>
          <section class="card"><h2>Desglose</h2>${costTable(cost)}
            ${qty < p.moq ? `<p class="notice t-warn small">La cantidad es menor al MOQ (${p.moq.toLocaleString('es-MX')} u).</p>` : ''}
            <button class="btn primary block" id="quote-now">Solicitar cotización</button>
          </section>
          ${recommendationCard(rec)}`;
        out.querySelector('#quote-now').addEventListener('click', () => quoteSheet(ctx, p, { supplierId: s.id, quantity: qty }));
        cmp.innerHTML = compareTable(p, qty, fx, ctx.today);
      };
      form.supplier.addEventListener('change', () => { fillRoutes(); compute(); });
      form.product.addEventListener('change', () => { form.quantity.value = productById(form.product.value).moq; compute(); });
      form.addEventListener('input', (e) => { if (e.target.name !== 'supplier' && e.target.name !== 'product') compute(); });
      form.addEventListener('submit', (e) => e.preventDefault());
      fillRoutes();
      compute();
      if (query.get('cmp')) root.querySelector('#compare-box').scrollIntoView({ block: 'start' });

      const quotesOut = root.querySelector('#quotes-out');
      quotesOut.addEventListener('click', async (e) => {
        const del = e.target.closest('[data-del-quote]');
        if (!del) return;
        try {
          await ctx.store.deleteQuote(del.dataset.delQuote);
          quotesOut.innerHTML = quotesList(await ctx.store.listQuotes());
          ctx.toast('Solicitud eliminada');
        } catch (error) { ctx.toast(`No se pudo eliminar: ${error.message}`); }
      });
      const refreshQuotes = async () => { quotesOut.innerHTML = quotesList(await ctx.store.listQuotes()); };
      document.addEventListener('paymex:quote', refreshQuotes, { once: true });
    },
  };
}
