// Componentes compartidos: tarjeta de producto, hoja de publicaciones y mapa por estado.
import { CATEGORIES, SOURCES, STATES, DEMO_GEO_EXAMPLE, searchLinks, stateByCode } from './data.js';
import { esc, money, fmtDate, badge, trendBadge, icon, illustration } from './ui.js';

export function categoryName(id) {
  return CATEGORIES.find((c) => c.id === id)?.name || id;
}

export function productCard(p, ctx, { compact = false } = {}) {
  const st = stateByCode(p.signalState);
  const saved = ctx.saved.has(p.id);
  return `
  <article class="pcard ${compact ? 'compact' : ''}" data-product="${p.id}">
    <a class="pcard-media" href="#/producto/${p.id}" aria-label="Ver ${esc(p.name)}">
      ${illustration(p)}
      <span class="pcard-flags">${badge('DEMO')}${trendBadge(p.trend)}</span>
    </a>
    <div class="pcard-body">
      <p class="eyebrow">${esc(categoryName(p.category))}</p>
      <h3><a href="#/producto/${p.id}">${esc(p.name)}</a></h3>
      <p class="price"><strong>${money(p.refPrice.amount, p.refPrice.currency)}</strong> <small>ref. ${fmtDate(p.refPrice.date)}</small></p>
      <p class="meta">${icon('pin', 14)} Ejemplo: ${esc(p.signalCity)}, ${esc(st?.code)}</p>
      <p class="meta">${icon('shield', 14)} Confianza <strong>${esc(p.confidence)}</strong> · cobertura ${p.coverage}%</p>
      <div class="pcard-actions">
        <a class="btn sm primary" href="#/producto/${p.id}">Ver producto</a>
        <button class="btn sm" data-pub="${p.id}">Ver publicación</button>
        <a class="btn sm" href="#/comprar?p=${p.id}">Calcular costo</a>
      </div>
    </div>
    <button class="save-btn ${saved ? 'on' : ''}" data-save="${p.id}" aria-pressed="${saved}" aria-label="${saved ? 'Quitar de guardados' : 'Guardar producto'}">${icon('bookmark', 20)}</button>
  </article>`;
}

export function publicationSheet(ctx, p) {
  const links = searchLinks(p.searchQuery);
  ctx.sheet(`
    <h2>Publicaciones de “${esc(p.name)}”</h2>
    <div class="notice t-off">${icon('info', 18)}<div><strong>FUENTE NO DISPONIBLE / CONEXIÓN PENDIENTE</strong>
      <p class="small">Pay Mex no muestra enlaces a publicaciones, vistas, likes ni comentarios que no haya verificado con una fuente autorizada. Aún no hay APIs oficiales conectadas.</p></div></div>
    <h3>Estado de fuentes</h3>
    <ul class="src-list">${SOURCES.map((s) => `<li><span>${esc(s.name)}</span>${badge(s.status)}<small>${esc(s.note)}</small></li>`).join('')}</ul>
    <h3>Explorar por tu cuenta</h3>
    <p class="small muted">Estos enlaces abren la <strong>búsqueda pública</strong> de cada plataforma. No son evidencia ni publicaciones seleccionadas por Pay Mex.</p>
    <div class="link-list">${links.map((l) => `<a class="btn block" href="${l.url}" target="_blank" rel="noopener noreferrer">${icon('link', 18)} Buscar “${esc(p.searchQuery)}” en ${l.platform}</a>`).join('')}</div>
  `);
}

export function bindCardActions(root, ctx, onChange) {
  root.addEventListener('click', async (e) => {
    const pub = e.target.closest('[data-pub]');
    if (pub) {
      const { productById } = await import('./data.js');
      publicationSheet(ctx, productById(pub.dataset.pub));
      return;
    }
    const sv = e.target.closest('[data-save]');
    if (sv) {
      sv.disabled = true;
      try {
        const on = await ctx.toggleSaved(sv.dataset.save);
        sv.classList.toggle('on', on);
        sv.setAttribute('aria-pressed', String(on));
        sv.setAttribute('aria-label', on ? 'Quitar de guardados' : 'Guardar producto');
        if (onChange) onChange();
      } catch (error) {
        ctx.toast(`No se pudo guardar: ${error.message}`);
      } finally {
        sv.disabled = false;
      }
    }
  });
}

// Mapa esquemático (cartograma) de las 32 entidades. Sin evidencia, todo aparece como
// "sin datos". El ejemplo DEMO solo se dibuja al activarlo y lo indica en pantalla.
export function geoModule({ demo = false } = {}) {
  const dist = demo ? DEMO_GEO_EXAMPLE.distribution : {};
  const max = Math.max(1, ...Object.values(dist));
  const cells = STATES.map((s) => {
    const v = dist[s.code];
    const style = v ? `--a:${0.25 + (0.75 * v) / max}` : '';
    return `<div class="geo-cell ${v ? 'has' : 'none'}" style="grid-column:${s.gx + 1};grid-row:${s.gy + 1};${style}" title="${esc(s.name)}${v ? `: ${v}%` : ': sin datos'}"><span>${s.code}</span>${v ? `<b>${v}%</b>` : ''}</div>`;
  }).join('');
  const top = Object.entries(dist).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => stateByCode(c)?.name);
  return `
    <div class="geo">
      <div class="geo-head">
        <h3>¿Dónde está generando interés este producto?</h3>
        ${demo ? badge('DEMO') : badge('NO_DISPONIBLE')}
      </div>
      ${demo
        ? `<p class="small"><strong>Ejemplo ilustrativo:</strong> en la muestra DEMO, el mayor interés observado proviene de ${esc(top.join(', '))}.</p>`
        : '<p class="small"><strong>Distribución geográfica no disponible.</strong> Ninguna fuente autorizada entrega ubicación de comentarios o audiencia. Pay Mex no infiere estados por nombre, acento, horario ni contenido.</p>'}
      <div class="geo-grid" role="img" aria-label="Mapa esquemático de las 32 entidades de México">${cells}</div>
      <div class="geo-legend"><span><i class="lgd has"></i>mayor muestra</span><span><i class="lgd low"></i>menor muestra</span><span><i class="lgd none"></i>sin datos</span></div>
      <dl class="facts">
        <div><dt>Muestra</dt><dd>${demo ? `${DEMO_GEO_EXAMPLE.sampleSize} respuestas (DEMO)` : '0 comentarios geolocalizables'}</dd></div>
        <div><dt>Periodo</dt><dd>${demo ? `${fmtDate(DEMO_GEO_EXAMPLE.periodStart)} – ${fmtDate(DEMO_GEO_EXAMPLE.periodEnd)}` : '—'}</dd></div>
        <div><dt>Fuente y método</dt><dd>${demo ? esc(DEMO_GEO_EXAMPLE.method) : 'Pendiente: encuesta voluntaria o datos agregados propios'}</dd></div>
        <div><dt>Cobertura</dt><dd>${demo ? `${Object.keys(dist).length}/32 entidades` : '0/32 entidades'}</dd></div>
        <div><dt>Confianza</dt><dd>${demo ? 'No aplica (ficticio)' : 'Sin evaluar'}</dd></div>
      </dl>
      <p class="small muted">Ubicación de audiencia, ubicación de comprador y ubicación del comentario no son equivalentes; Pay Mex las reporta por separado y nunca muestra ubicación individual.</p>
      <button class="btn sm" data-geo-toggle>${demo ? 'Ocultar ejemplo DEMO' : 'Ver ejemplo DEMO de cómo se verá'}</button>
    </div>`;
}

export function bindGeo(root) {
  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-geo-toggle]');
    if (!t) return;
    const box = t.closest('.geo');
    const demo = !box.querySelector('.geo-cell.has');
    box.outerHTML = geoModule({ demo });
  });
}
