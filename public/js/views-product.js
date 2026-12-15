// Ficha de producto: convertir tendencia en decisión.
import { productById, SUPPLIERS, stateByCode, searchLinks } from './data.js';
import { esc, money, fmtDate, badge, trendBadge, icon, illustration, toneBadge } from './ui.js';
import { landedCost, marginRange, routesFor, arrivalDate } from './cost.js';
import { recommend } from './recommend.js';
import { geoModule, bindGeo, categoryName, publicationSheet } from './cards.js';
import { recommendationCard, costTable, quoteSheet, shareProduct } from './decision.js';

async function rememberRecommendation(ctx, product, rec) {
  const history = await ctx.store.listRecommendations();
  const dup = history.find((h) => h.product_id === product.id && h.action === rec.action && String(h.created_at).slice(0, 10) === ctx.today);
  if (dup) return;
  await ctx.store.addRecommendation({
    product_id: product.id, action: rec.action, rationale: rec.why.join(' '), confidence: rec.confidence,
    score: rec.base.margin.mid, assumptions: { fx: rec.base.cost.assumptions.fxMxnPerUsd, supplier: rec.base.supplier.id, quantity: rec.base.cost.quantity },
    expires_at: rec.expiresAt,
  });
}

export async function renderProduct(ctx, [id]) {
  const p = productById(id);
  if (!p) throw new Error('Producto no encontrado.');
  const supplier = SUPPLIERS[0];
  const rec = recommend({ product: p, supplier, suppliers: SUPPLIERS, quantity: p.moq, today: ctx.today });
  const cost = rec.base.cost;
  const margin = rec.base.margin;
  const st = stateByCode(p.signalState);
  const saved = ctx.saved.has(p.id);
  const supplierRows = SUPPLIERS.map((s) => {
    const route = routesFor(s)[0];
    const c = landedCost({ product: p, supplier: s, quantity: p.moq, route });
    const m = marginRange({ retailMxn: p.retailMxn, perUnitExIva: c.perUnitExIva });
    return `<tr><th scope="row">${esc(s.name)}<small>${esc(s.region)}, ${esc(s.country)} · KYC ${badge(s.verification)}</small></th>
      <td>US$${(p.unitCostUsd * s.priceFactor).toFixed(2)}<small>origen</small></td>
      <td>${p.moq.toLocaleString('es-MX')}<small>MOQ</small></td>
      <td>${money(c.perUnit)}<small>puesto</small></td>
      <td>${m.low}–${m.high}%<small>margen</small></td>
      <td>${fmtDate(arrivalDate({ today: ctx.today, supplier: s, route }))}<small>llegada est.</small></td></tr>`;
  }).join('');

  const html = `
  <article class="product">
    ${illustration(p, 'hero-illus')}
    <section class="pad">
      <p class="eyebrow">${esc(categoryName(p.category))}</p>
      <h1 class="page-title">${esc(p.name)}</h1>
      <p class="muted">${esc(p.variant)}</p>
      <p class="flags">${badge('DEMO')} ${trendBadge(p.trend)} ${toneBadge(`Saturación ${p.saturation}`, p.saturation === 'alta' ? 'bad' : p.saturation === 'media' ? 'warn' : 'ok')}</p>
      <p>${esc(p.description)}</p>
      <div class="price-box">
        <div><small>Precio visto en fuente</small><strong>${money(p.refPrice.amount, p.refPrice.currency)}</strong></div>
        <div><small>Fecha</small><strong>${fmtDate(p.refPrice.date)}</strong></div>
        <div><small>Fuente</small><strong>${esc(p.refPrice.source)}</strong> ${badge(p.refPrice.status)}</div>
      </div>

      <div class="action-row">
        <button class="btn ${saved ? 'on' : ''}" id="save-btn" aria-pressed="${saved}">${icon('bookmark', 18)} ${saved ? 'Guardado' : 'Guardar producto'}</button>
        <button class="btn" id="share-btn">${icon('share', 18)} Compartir oportunidad</button>
      </div>

      <a class="analyzing" href="#/analisis/${p.id}">
        <span class="pulse"></span><span><strong>Pay Mex está analizando tu oportunidad</strong><small>7 etapas · ${badge('SIMULACIÓN')}</small></span>
        <span class="link">Ver análisis ${icon('chevron', 16)}</span>
      </a>

      ${recommendationCard(rec)}

      <section class="card">
        <h2>Publicaciones y videos relacionados</h2>
        <p class="small">${badge('NO_DISPONIBLE')} Sin publicaciones verificadas. Pay Mex no inventa enlaces, vistas ni likes.</p>
        <button class="btn sm" id="pub-btn">Ver estado de fuentes y búsquedas públicas</button>
      </section>

      <section class="card">
        <h2>Resumen de comentarios</h2>
        <p class="small">${badge('NO_DISPONIBLE')} No hay comentarios autorizados para analizar. Cuando existan, verás dudas de precio, calidad, tallas, envío, disponibilidad e intención de compra con tamaño de muestra.</p>
        <div class="split">
          <div class="kpi"><small>Interés (intención observada)</small><strong>—</strong>${badge('PENDIENTE')}</div>
          <div class="kpi"><small>Conversión verificada</small><strong>—</strong>${badge('PENDIENTE')}</div>
        </div>
        <p class="small muted">Vistas y likes nunca se cuentan como venta. La conversión solo proviene de ventas propias o fuentes autorizadas.</p>
      </section>

      ${geoModule()}

      <section class="card">
        <h2>Temporada y saturación</h2>
        <dl class="facts">
          <div><dt>Estacionalidad</dt><dd>${esc(p.seasonality)}</dd></div>
          <div><dt>Vigencia estimada</dt><dd>Hasta ${fmtDate(p.seasonEnds)} ${badge('ESTIMADO')}</dd></div>
          <div><dt>Saturación</dt><dd>${esc(p.saturation)} ${badge('DEMO')}</dd></div>
          <div><dt>Zona de ejemplo</dt><dd>${esc(p.signalCity)}, ${esc(st?.name)} ${badge('DEMO')}</dd></div>
        </dl>
      </section>

      <section class="card" id="proveedores">
        <h2>Proveedores potenciales</h2>
        <p class="small muted">Cotizaciones DEMO fechadas ${fmtDate(ctx.today)} · vigencia no confirmada · ${esc(p.hsNote)}</p>
        <div class="table-scroll"><table class="suppliers"><tbody>${supplierRows}</tbody></table></div>
      </section>

      <section class="card">
        <h2>Costo total puesto en México</h2>
        <p class="small muted">${p.moq.toLocaleString('es-MX')} unidades con ${esc(supplier.name)}. Todos los componentes son estimados.</p>
        ${costTable(cost)}
        <div class="margin">
          <small>Rango de margen bruto (no es promesa de ganancia)</small>
          <strong>${margin.low}% – ${margin.high}%</strong>
          <span class="small muted">Precio de venta supuesto ${money(p.retailMxn)} con IVA; IVA de importación tratado como acreditable.</span>
        </div>
      </section>

      <section class="card">
        <h2>Riesgos y datos faltantes</h2>
        <ul>
          <li>Señales sociales y geográficas: no disponibles.</li>
          <li>Precio de origen, MOQ y plazo: DEMO, sin cotización real.</li>
          <li>Fracción arancelaria y regulaciones (NOM, etiquetado): por confirmar.</li>
          <li>Tipo de cambio: supuesto, no oficial.</li>
          <li>Stock y plazos: no confirmados; ninguna entrega está garantizada.</li>
        </ul>
      </section>

      <div class="sticky-actions">
        <a class="btn" href="#/comprar?p=${p.id}&cmp=1">Comparar proveedores</a>
        <a class="btn" href="#/comprar?p=${p.id}">Calcular costo puesto</a>
        <button class="btn primary" id="quote-btn">Solicitar cotización</button>
      </div>
      <p class="small muted">Búsquedas públicas sugeridas: ${searchLinks(p.searchQuery).map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.platform}</a>`).join(' · ')} (no son evidencia).</p>
    </section>
  </article>`;

  return {
    html,
    mount(root) {
      bindGeo(root);
      rememberRecommendation(ctx, p, rec).catch(() => {});
      root.querySelector('#pub-btn').addEventListener('click', () => publicationSheet(ctx, p));
      root.querySelector('#quote-btn').addEventListener('click', () => quoteSheet(ctx, p));
      root.querySelector('#share-btn').addEventListener('click', () => shareProduct(ctx, p));
      const sb = root.querySelector('#save-btn');
      sb.addEventListener('click', async () => {
        try {
          const on = await ctx.toggleSaved(p.id);
          sb.classList.toggle('on', on);
          sb.setAttribute('aria-pressed', String(on));
          sb.innerHTML = `${icon('bookmark', 18)} ${on ? 'Guardado' : 'Guardar producto'}`;
        } catch (error) { ctx.toast(`No se pudo guardar: ${error.message}`); }
      });
    },
  };
}
