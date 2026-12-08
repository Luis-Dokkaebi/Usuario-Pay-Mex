// Tendencias: radar de categorías de temporada con estado de fuentes.
import { PRODUCTS, CATEGORIES, SOURCES, TREND_LABELS } from './data.js';
import { esc, badge, icon } from './ui.js';
import { productCard, bindCardActions, geoModule, bindGeo } from './cards.js';

const CAT_GROUPS = {
  sudaderas: ['sudaderas', 'termica'],
  chamarras: ['chamarras', 'termica'],
};

export async function renderTrends(ctx, _params, query) {
  const cat = query.get('cat') || 'todas';
  const trend = query.get('t') || 'todas';
  const cats = CAT_GROUPS[cat] || [cat];
  const list = PRODUCTS
    .filter((p) => cat === 'todas' || cats.includes(p.category))
    .filter((p) => trend === 'todas' || p.trend === trend);
  const chip = (key, label, active, param) => `<a class="fchip ${active ? 'on' : ''}" href="#/tendencias?${param}=${key}${param === 't' && cat !== 'todas' ? `&cat=${cat}` : ''}${param === 'cat' && trend !== 'todas' ? `&t=${trend}` : ''}">${esc(label)}</a>`;

  const html = `
  <section class="pad">
    <h1 class="page-title">Radar de tendencias</h1>
    <p class="muted">Categorías de temporada · invierno y Navidad 2026</p>
    <div class="notice t-off">${icon('info', 18)}<div>
      <strong>Fuentes sociales: CONEXIÓN PENDIENTE</strong>
      <p class="small">TikTok, Instagram y Facebook requieren APIs oficiales aprobadas. Mientras tanto, los productos son DEMO y no se muestran publicaciones, métricas ni comentarios inventados.</p>
      <details><summary>Ver estado de cada fuente</summary>
        <ul class="src-list">${SOURCES.map((s) => `<li><span>${esc(s.name)}</span>${badge(s.status)}<small>${esc(s.note)}</small></li>`).join('')}</ul>
      </details>
    </div></div>
    <div class="filters" role="toolbar" aria-label="Categorías">
      ${chip('todas', 'Todas', cat === 'todas', 'cat')}
      ${CATEGORIES.map((c) => chip(c.id, c.name.split(' ')[0], cat === c.id, 'cat')).join('')}
    </div>
    <div class="filters" role="toolbar" aria-label="Etiqueta de tendencia">
      ${chip('todas', 'Cualquier tendencia', trend === 'todas', 't')}
      ${Object.entries(TREND_LABELS).map(([k, v]) => chip(k, v.label, trend === k, 't')).join('')}
    </div>
    <p class="small muted">${list.length} producto(s) · etiquetas de tendencia DEMO</p>
    <div class="grid">${list.map((p) => productCard(p, ctx)).join('') || '<p class="muted">Sin productos con ese filtro.</p>'}</div>
    ${geoModule()}
  </section>`;
  return { html, mount: (root) => { bindCardActions(root, ctx); bindGeo(root); } };
}
