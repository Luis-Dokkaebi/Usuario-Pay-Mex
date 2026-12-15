// Experiencia para inversionistas: recorrido guiado de 7 pasos (3–5 minutos).
// Sin valuaciones, clientes, GMV ni métricas inventadas.
import { PRODUCT_STATUS, AGENT_LAYERS, AGENTS } from './data.js';
import { esc, icon, badge } from './ui.js';

const list = (items) => `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

const STEPS = [
  {
    title: 'El problema',
    body: () => `
      <p class="lead">Descubrir demanda y operar comercio internacional está fragmentado.</p>
      <div class="frag">${['Redes sociales', 'Marketplaces', 'Proveedores', 'Tipo de cambio', 'Aduana', 'Fletes', 'Última milla'].map((x) => `<span>${x}</span>`).join('')}</div>
      <p>Una pyme mexicana hoy usa muchas herramientas y personas distintas para decidir qué comprar, a quién y cuánto le costará realmente. Las decisiones se toman con intuición y la información llega tarde.</p>`,
  },
  {
    title: 'La solución',
    body: () => `
      <p class="lead">Pay Mex conecta tendencia, producto, proveedor, costo, logística y entrega en una sola experiencia.</p>
      <ol class="flow">${['Tendencia', 'Producto', 'Proveedor', 'Costo puesto', 'Logística', 'Entrega'].map((x, i) => `<li><b>${i + 1}</b>${x}</li>`).join('')}</ol>
      <blockquote>“Pay Mex no busca ser otra aplicación de pagos. Busca convertirse en la infraestructura inteligente que permite a una empresa descubrir una oportunidad comercial y coordinar su ejecución hasta la entrega.”</blockquote>`,
  },
  {
    title: 'Un ejemplo, con honestidad',
    body: () => `
      <p class="lead">Sudadera térmica con capucha ${badge('DEMO')}</p>
      <p>Aún no tenemos una publicación, proveedor y costo verificados de punta a punta: las APIs sociales oficiales y las cotizaciones reales están pendientes. Por eso este ejemplo es DEMO y está etiquetado en cada pantalla.</p>
      <p>Lo que sí es real: el motor de costo puesto, la recomendación explicable y el flujo completo de la app.</p>
      <a class="btn" href="#/producto/sudadera-termica">Abrir la ficha del ejemplo</a>`,
  },
  {
    title: 'La experiencia del usuario',
    body: () => `
      <p class="lead">Explorar, comparar, solicitar cotización y seguir el pedido.</p>
      <div class="tour-links">
        <a href="#/tendencias">${icon('trend')}<span>Explorar tendencias</span></a>
        <a href="#/comprar?p=chamarra-puffer&cmp=1">${icon('calc')}<span>Comparar proveedores y costo</span></a>
        <a href="#/producto/manta-sherpa">${icon('spark')}<span>Ver una recomendación</span></a>
        <a href="#/pedidos/DEMO-0001">${icon('box')}<span>Seguir un pedido</span></a>
      </div>`,
  },
  {
    title: 'La inteligencia',
    body: () => `
      <p class="lead">33 agentes especialistas + enjambres de subagentes por transacción + verificación y aprendizaje.</p>
      <ul class="layers-mini">${AGENT_LAYERS.map((l) => `<li><strong>${esc(l.name)}</strong><span>${AGENTS.filter((a) => a.layer === l.id).length}</span></li>`).join('')}</ul>
      <p>El usuario ve una explicación simple; el enjambre trabaja por detrás. Los agentes no pueden cambiar su propio código, permisos ni límites de gasto sin aprobación.</p>
      <a class="btn" href="#/enjambre">Ver el enjambre ${badge('SIMULACIÓN')}</a>`,
  },
  {
    title: 'Modelo de negocio',
    body: () => `
      <p class="lead">${badge('PENDIENTE')} Hipótesis comercial: aún no hay ingresos que la demuestren.</p>
      ${list(PRODUCT_STATUS.hypothesis)}
      <p class="small muted">Pay Mex no es banco, no custodia fondos ni presta dinero. Medios de pago digitales serían módulos opcionales solo con estructura legal habilitada.</p>`,
  },
  {
    title: 'Qué funciona hoy y qué sigue',
    body: () => `
      <div class="status-grid">
        <section><h3>${badge('VERIFICADO')} Funcionalidad implementada</h3>${list(PRODUCT_STATUS.implemented)}</section>
        <section><h3>${badge('OBSERVADO')} Piloto</h3>${list(PRODUCT_STATUS.pilot)}</section>
        <section><h3>${badge('DEMO')} Demo</h3>${list(PRODUCT_STATUS.demo)}</section>
        <section><h3>${badge('PENDIENTE')} Pendiente de integrar</h3>${list(PRODUCT_STATUS.pending)}</section>
        <section><h3>${badge('ESTIMADO')} Roadmap</h3>${list(PRODUCT_STATUS.roadmap)}</section>
      </div>
      <p class="final-msg">Pay Mex convierte señales de mercado en oportunidades comerciales y coordina el camino desde el producto hasta la entrega.</p>`,
  },
];

export async function renderTour(ctx, _params, query) {
  const n = Math.min(STEPS.length, Math.max(1, Number(query.get('s')) || 1));
  const step = STEPS[n - 1];
  const html = `
  <section class="tour">
    <div class="tour-progress" aria-label="Paso ${n} de ${STEPS.length}">${STEPS.map((_, i) => `<span class="${i < n ? 'on' : ''}"></span>`).join('')}</div>
    <p class="eyebrow">Paso ${n} de ${STEPS.length}</p>
    <h1>${esc(step.title)}</h1>
    <div class="tour-body">${step.body()}</div>
    <div class="tour-nav">
      ${n > 1 ? `<a class="btn" href="#/inversionistas?s=${n - 1}">Anterior</a>` : '<a class="btn" href="#/">Salir</a>'}
      ${n < STEPS.length ? `<a class="btn primary" href="#/inversionistas?s=${n + 1}">Siguiente</a>` : '<a class="btn primary" href="#/">Ir a la app</a>'}
    </div>
  </section>`;
  return { html };
}
