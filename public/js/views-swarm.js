// Cómo funciona, análisis amigable (7 etapas) y vista avanzada del enjambre de 33 agentes.
// Toda la actividad mostrada es SIMULACIÓN; los cálculos de costo y recomendación son reales.
import { AGENTS, AGENT_LAYERS, ANALYSIS_STEPS, SUPPLIERS, SOURCES, productById } from './data.js';
import { esc, badge, icon, money } from './ui.js';
import { recommend } from './recommend.js';

const STEP_MS = 420;
const BLOCKED_SOCIAL = new Set(['AG-01', 'AG-02', 'AG-03', 'AG-04', 'AG-05', 'AG-09', 'AG-10', 'AG-11', 'AG-12', 'AG-13', 'AG-14']);
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion() ? 0 : ms));

export async function renderHow() {
  const html = `
  <section class="pad how">
    <h1 class="page-title">Cómo funciona Pay Mex</h1>
    <p class="lead">Descubrimos oportunidades, validamos señales, encontramos condiciones competitivas y coordinamos la operación hasta la entrega.</p>
    <ol class="steps big">
      <li><span class="step-ic">${icon('trend')}</span><div><strong>Descubre</strong><p>Productos con señales de demanda por categoría y zona, desde fuentes autorizadas.</p></div></li>
      <li><span class="step-ic">${icon('shield')}</span><div><strong>Valida</strong><p>Separamos promoción, intención y compra. Cada dato dice de dónde viene y qué tan confiable es.</p></div></li>
      <li><span class="step-ic">${icon('calc')}</span><div><strong>Compara y calcula</strong><p>Proveedores, MOQ, flete, seguro, impuestos y última milla: costo puesto en México con supuestos visibles.</p></div></li>
      <li><span class="step-ic">${icon('spark')}</span><div><strong>Decide</strong><p>Pay Mex sugiere comprar, esperar, negociar o cambiar, y explica por qué. Tú autorizas.</p></div></li>
      <li><span class="step-ic">${icon('box')}</span><div><strong>Opera y aprende</strong><p>Seguimiento de cotización a entrega. Los resultados reales mejoran las siguientes recomendaciones.</p></div></li>
    </ol>
    <section class="card">
      <h2>Fuentes de datos hoy</h2>
      <ul class="src-list">${SOURCES.map((s) => `<li><span>${esc(s.name)}</span>${badge(s.status)}<small>${esc(s.note)}</small></li>`).join('')}</ul>
    </section>
    <section class="card">
      <h2>Lo que Pay Mex no hace</h2>
      <ul><li>No es banco, no custodia fondos ni presta dinero.</li><li>No necesitas Bitcoin ni criptomonedas para usar Pay Mex.</li>
      <li>No compra nada sin tu autorización expresa.</li><li>No usa scraping que viole términos de plataformas ni recopila datos personales de comentaristas.</li></ul>
    </section>
    <a class="btn primary block" href="#/tendencias">Explorar oportunidades</a>
  </section>`;
  return { html };
}

export async function renderAnalysis(ctx, [id]) {
  const p = productById(id);
  if (!p) throw new Error('Producto no encontrado.');
  const rec = recommend({ product: p, supplier: SUPPLIERS[0], suppliers: SUPPLIERS, quantity: p.moq, today: ctx.today });
  const results = [
    'Fuentes sociales no disponibles: sin publicaciones verificadas. Se usa catálogo DEMO.',
    `Producto identificado: ${p.name} (${p.variant}). Saturación ${p.saturation}.`,
    `${SUPPLIERS.length} proveedores DEMO comparados; KYC pendiente en todos.`,
    `Costo puesto estimado: ${money(rec.base.cost.perUnit)} por unidad.`,
    `Llegada estimada ${rec.base.arrives}; temporada hasta ${p.seasonEnds}.`,
    'Verificador: datos DEMO marcados; ninguna cifra presentada como real.',
    `Recomendación: ${rec.label} (confianza ${rec.confidence}).`,
  ];
  const html = `
  <section class="pad">
    <h1 class="page-title">Pay Mex está analizando tu oportunidad</h1>
    <p class="muted">${esc(p.name)} · ${badge('SIMULACIÓN')} tiempos simulados; resultados calculados con el motor local.</p>
    <ol class="analysis" id="analysis">${ANALYSIS_STEPS.map((s, i) => `
      <li class="an-wait" data-i="${i}"><span class="an-dot"></span><div><strong>${esc(s.name)}</strong>
      <small class="an-res">En espera</small><small class="muted">Agentes: ${s.agents.join(', ')}</small></div></li>`).join('')}</ol>
    <div class="action-row">
      <a class="btn primary" href="#/producto/${p.id}">Ver recomendación completa</a>
      <a class="btn" href="#/enjambre">Ver enjambre completo</a>
    </div>
  </section>`;
  return {
    html,
    async mount(root) {
      const items = root.querySelectorAll('#analysis li');
      for (const [i, li] of items.entries()) {
        li.className = 'an-run';
        li.querySelector('.an-res').textContent = 'Analizando…';
        await wait(STEP_MS);
        if (!li.isConnected) return;
        li.className = i === 0 ? 'an-warn' : 'an-done';
        li.querySelector('.an-res').textContent = results[i];
      }
    },
  };
}

function agentChip(a) {
  return `<li class="agent st-idle" data-agent="${a.id}" title="${esc(a.purpose)}"><span class="adot"></span><span><b>${a.id}</b> ${esc(a.name)}</span></li>`;
}

export async function renderSwarm() {
  const waves = [
    ['CORE'], ['A'], ['B'], ['C'], ['D'], ['E'], ['F'],
  ];
  const html = `
  <section class="pad swarm">
    <h1 class="page-title">Cómo trabaja el enjambre de Pay Mex</h1>
    <p class="muted">Vista avanzada para inversionistas. 33 agentes especialistas (AG-00 a AG-32) coordinados por un orquestador central.</p>
    <div class="notice t-demo">${icon('info', 18)}<p class="small"><strong>SIMULACIÓN.</strong> En esta demo no hay eventos de producción: los estados se animan localmente. En producción esta vista se alimenta de la tabla <code>agent_runs</code>.</p></div>

    <div class="swarm-controls">
      <label>Producto <select id="sw-product">${['sudadera-termica', 'manta-sherpa', 'luces-led-cortina'].map((id) => `<option value="${id}">${esc(productById(id).name)}</option>`).join('')}</select></label>
      <button class="btn primary" id="sw-run">${icon('play', 18)} Desplegar enjambre (simulación)</button>
    </div>

    <div class="metrics" id="sw-metrics">
      <div><small>Tareas</small><strong data-m="tasks">0</strong></div>
      <div><small>Subagentes</small><strong data-m="subs">0</strong></div>
      <div><small>Tiempo simulado</small><strong data-m="time">0 ms</strong></div>
      <div><small>Costo simulado</small><strong data-m="cost">0 u</strong></div>
    </div>

    <div class="orchestrator" data-agent="AG-00"><span class="adot"></span><div><strong>AG-00 · Meta-Orchestrator</strong><small>Descompone el objetivo, asigna agentes, gestiona dependencias</small></div></div>

    ${AGENT_LAYERS.filter((l) => l.id !== 'CORE').map((l) => `
      <section class="layer">
        <h3>${esc(l.name)} <small class="muted">${l.id === 'D' ? 'paralelo + subagentes por proveedor' : l.id === 'F' ? 'verificadores / critic' : 'ejecución paralela'}</small></h3>
        <ul class="agents">${AGENTS.filter((a) => a.layer === l.id).map(agentChip).join('')}</ul>
        ${l.id === 'D' ? '<ul class="agents subs" id="sw-subs"></ul>' : ''}
      </section>`).join('<div class="dep" aria-hidden="true">↓ depende de la capa anterior</div>')}

    <section class="card">
      <h2>Evidencias y auditoría</h2>
      <ol class="events small" id="sw-log"><li><span>Sin ejecución. Pulsa “Desplegar enjambre”.</span></li></ol>
    </section>

    <section class="card">
      <h2>Aprendizaje bajo control</h2>
      <ul><li>Los agentes aprenden de resultados reales con evaluación, backtesting, <em>shadow mode</em> y versionado.</li>
      <li>Ningún agente puede cambiar su código de producción, sus permisos, límites de gasto ni políticas críticas sin revisión y aprobación humana.</li>
      <li>Ningún agente mueve dinero ni ejecuta compras.</li></ul>
    </section>
    <p class="small muted">Leyenda: <span class="lg-a st-idle">espera</span> <span class="lg-a st-run">ejecutando</span> <span class="lg-a st-verify">verificando</span> <span class="lg-a st-done">completado</span> <span class="lg-a st-blocked">bloqueado</span></p>
  </section>`;

  return {
    html,
    mount(root) {
      const btn = root.querySelector('#sw-run');
      const log = root.querySelector('#sw-log');
      const m = (k, v) => { root.querySelector(`[data-m="${k}"]`).textContent = v; };
      const set = (id, st) => root.querySelectorAll(`[data-agent="${id}"]`).forEach((el) => { el.className = el.className.replace(/st-\w+/, '') + ` st-${st}`; });
      const addLog = (t) => { log.insertAdjacentHTML('afterbegin', `<li><time>${new Date().toLocaleTimeString('es-MX')}</time><span>${esc(t)}</span></li>`); };
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        const product = productById(root.querySelector('#sw-product').value);
        log.innerHTML = '';
        root.querySelectorAll('[data-agent]').forEach((el) => { el.className = el.className.replace(/st-\w+/, '') + ' st-idle'; });
        const subs = root.querySelector('#sw-subs');
        subs.innerHTML = '';
        let tasks = 0; let time = 0; let cost = 0;
        set('AG-00', 'run'); addLog(`Objetivo recibido: evaluar ${product.name} (SIMULACIÓN).`);
        for (const layer of ['A', 'B', 'C', 'D', 'E', 'F']) {
          const group = AGENTS.filter((a) => a.layer === layer);
          group.forEach((a) => set(a.id, 'run'));
          if (layer === 'D') {
            subs.innerHTML = SUPPLIERS.map((s) => `<li class="agent st-run" data-agent="SUB-${s.id}"><span class="adot"></span><span><b>sub</b> Verificación · ${esc(s.name)}</span></li>`).join('');
            m('subs', SUPPLIERS.length);
            addLog(`Desplegados ${SUPPLIERS.length} subagentes efímeros (uno por proveedor).`);
          }
          await wait(STEP_MS * 1.4);
          if (!btn.isConnected) return;
          group.forEach((a) => {
            const blocked = BLOCKED_SOCIAL.has(a.id);
            set(a.id, blocked ? 'blocked' : layer === 'F' ? 'verify' : 'done');
          });
          if (layer === 'D') SUPPLIERS.forEach((s) => set(`SUB-${s.id}`, 'done'));
          tasks += group.length; time += 300 + group.length * 40; cost += group.length * 2;
          m('tasks', tasks); m('time', `${time} ms`); m('cost', `${cost} u`);
          if (layer === 'A') addLog('Capa A: conectores sociales BLOQUEADOS — fuente no disponible. Se continúa con catálogo DEMO.');
          if (layer === 'B') addLog('Capa B: sin comentarios autorizados; intención y sentimiento no evaluados.');
          if (layer === 'C') addLog(`Capa C: saturación ${product.saturation}; temporada hasta ${product.seasonEnds}.`);
          if (layer === 'D') addLog('Capa D: costo puesto calculado con supuestos (AG-25).');
          if (layer === 'E') addLog('Capa E: plazo de entrega marcado como no garantizado (AG-27).');
        }
        await wait(STEP_MS);
        const rec = recommend({ product, supplier: SUPPLIERS[0], suppliers: SUPPLIERS, quantity: product.moq, today: new Date().toISOString().slice(0, 10) });
        AGENTS.filter((a) => a.layer === 'F').forEach((a) => set(a.id, 'done'));
        set('AG-00', 'done');
        addLog(`AG-31 verificó etiquetas DEMO/ESTIMADO. Recomendación consolidada: ${rec.label}.`);
        btn.disabled = false;
      });
    },
  };
}
