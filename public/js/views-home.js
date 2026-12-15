// Inicio: la primera pantalla cuenta toda la propuesta.
import { PRODUCTS, DEMO_ORDERS, ORDER_STAGES, productById, stateByCode } from './data.js';
import { esc, icon, badge } from './ui.js';
import { productCard, bindCardActions } from './cards.js';

function rail(title, subtitle, products, ctx, href) {
  return `
  <section class="module">
    <div class="module-head">
      <div><h2>${esc(title)}</h2>${subtitle ? `<p class="small muted">${subtitle}</p>` : ''}</div>
      ${href ? `<a class="link" href="${href}">Ver todo ${icon('chevron', 16)}</a>` : ''}
    </div>
    <div class="rail" tabindex="0" aria-label="${esc(title)}">${products.map((p) => productCard(p, ctx, { compact: true })).join('')}</div>
  </section>`;
}

function ordersModule() {
  const active = DEMO_ORDERS.filter((o) => !o.delivered);
  return `
  <section class="module">
    <div class="module-head"><div><h2>Seguimiento de mis pedidos</h2><p class="small muted">DEMO — datos ilustrativos</p></div>
      <a class="link" href="#/pedidos">Ver pedidos ${icon('chevron', 16)}</a></div>
    <div class="stack">${active.map((o) => {
      const p = productById(o.productId);
      const pct = Math.round(((o.stageIndex + (o.delivered ? 1 : 0.5)) / ORDER_STAGES.length) * 100);
      return `<a class="order-mini t-${o.stageState}" href="#/pedidos/${o.id}">
        <div><strong>${esc(p.name)}</strong><small>${esc(o.id)} · ${esc(ORDER_STAGES[o.stageIndex])}</small></div>
        <div class="bar"><span style="width:${pct}%"></span></div></a>`;
    }).join('')}</div>
  </section>`;
}

function validationModule() {
  const steps = [
    ['trend', 'Señal', 'Detectamos interés en fuentes autorizadas y separamos promoción, intención y compra.'],
    ['shield', 'Validación', 'Verificamos producto, proveedor y evidencia con fecha y origen.'],
    ['calc', 'Costo real', 'Calculamos costo puesto en México con cada impuesto y supuesto visible.'],
    ['box', 'Operación', 'Coordinamos cotización, aduana, transporte y entrega con estados claros.'],
  ];
  return `
  <section class="module">
    <div class="module-head"><div><h2>Cómo Pay Mex valida cada oportunidad</h2></div></div>
    <ol class="steps">${steps.map(([ic, t, d], i) => `<li><span class="step-ic">${icon(ic, 20)}</span><div><strong>${i + 1}. ${t}</strong><p class="small">${d}</p></div></li>`).join('')}</ol>
    <a class="btn block" href="#/como-funciona">Ver cómo funciona Pay Mex</a>
  </section>`;
}

export async function renderHome(ctx) {
  const st = stateByCode(ctx.profile?.preferred_state);
  const byCat = (...cats) => PRODUCTS.filter((p) => cats.includes(p.category));
  const growing = PRODUCTS.filter((p) => ['creciendo', 'emergente'].includes(p.trend));
  const wholesale = [...PRODUCTS].filter((p) => p.moq >= 300 && p.trend !== 'saturada').sort((a, b) => b.moq - a.moq);
  const near = [...PRODUCTS].sort((a, b) => (b.signalState === st?.code) - (a.signalState === st?.code));
  const name = ctx.profile?.display_name ? `, ${esc(ctx.profile.display_name)}` : '';

  const html = `
  <section class="hero">
    <p class="greet">Hola${name}, ¿qué oportunidad estás buscando?</p>
    <h1>Encuentra productos que tu mercado está buscando</h1>
    <p class="lead">Tendencias, proveedores y oportunidades comerciales en un solo lugar.</p>
    <div class="hero-ctas">
      <a class="btn primary lg" href="#/tendencias">Explorar oportunidades</a>
      <a class="btn ghost lg" href="#/como-funciona">Ver cómo funciona Pay Mex</a>
    </div>
    <p class="hero-note">${badge('DEMO')} Productos y precios ilustrativos. Fuentes sociales: conexión pendiente.</p>
  </section>

  <nav class="quick" aria-label="Categorías">
    <a href="#/tendencias?cat=sudaderas">${icon('trend', 18)}Sudaderas</a>
    <a href="#/tendencias?cat=chamarras">${icon('layers', 18)}Chamarras</a>
    <a href="#/tendencias?cat=navidad">${icon('spark', 18)}Navidad</a>
    <a href="#/comprar">${icon('calc', 18)}Mayoreo</a>
  </nav>

  ${rail('Tendencias cerca de ti', `Para ${esc(st?.name || 'tu estado')} · señales por estado no disponibles; orden DEMO`, near.slice(0, 5), ctx, '#/tendencias')}
  ${rail('Sudaderas y ropa para frío', '', byCat('sudaderas', 'termica'), ctx, '#/tendencias?cat=sudaderas')}
  ${rail('Chamarras y prendas de temporada', '', byCat('chamarras', 'termica', 'accesorios'), ctx, '#/tendencias?cat=chamarras')}
  ${rail('Regalos de Navidad', 'Ventana corta: la demanda cae después del 24 de diciembre', byCat('navidad'), ctx, '#/tendencias?cat=navidad')}
  ${rail('Productos que están creciendo', 'Etiqueta de tendencia DEMO hasta conectar fuentes', growing, ctx, '#/tendencias')}

  <section class="module">
    <div class="module-head"><div><h2>Oportunidades para comprar al mayoreo</h2><p class="small muted">MOQ del proveedor y costo puesto estimado</p></div></div>
    <ul class="wholesale">${wholesale.slice(0, 4).map((p) => `<li><a href="#/comprar?p=${p.id}"><span><strong>${esc(p.name)}</strong><small>MOQ ${p.moq.toLocaleString('es-MX')} u · ${esc(p.variant)}</small></span>${icon('chevron', 18)}</a></li>`).join('')}</ul>
  </section>

  ${ordersModule()}
  ${validationModule()}

  <section class="investor-entry">
    <a href="#/inversionistas">${icon('chart', 18)} Experiencia para inversionistas <span>Recorrido guiado · 3–5 min</span></a>
  </section>
  <footer class="legal small muted">
    Pay Mex no es banco, no custodia fondos ni presta dinero. Las recomendaciones no garantizan rentabilidad. Web app (PWA); no es una aplicación Android nativa.
  </footer>`;

  return { html, mount: (root) => bindCardActions(root, ctx) };
}
