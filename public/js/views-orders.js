// Mis pedidos: línea de progreso, documentos, costos, alertas e historial. Todo DEMO.
import { DEMO_ORDERS, ORDER_STAGES, productById, supplierById } from './data.js';
import { esc, money, fmtDate, badge, icon, illustration } from './ui.js';
import { landedCost } from './cost.js';
import { costTable } from './decision.js';

const STATE_LABEL = { done: 'Completado', warn: 'En proceso / requiere atención', bad: 'Incidencia o bloqueo', pending: 'Pendiente' };

function stageState(order, i) {
  if (i < order.stageIndex || order.delivered) return 'done';
  if (i === order.stageIndex) return order.stageState === 'done' ? 'done' : order.stageState;
  return 'pending';
}

function progress(order) {
  return `<ol class="timeline" aria-label="Avance del pedido">${ORDER_STAGES.map((s, i) => {
    const st = stageState(order, i);
    return `<li class="ts-${st}"><span class="tdot" aria-hidden="true">${st === 'done' ? icon('check', 14) : st === 'bad' ? '!' : ''}</span><span class="tlabel">${esc(s)}${s === 'Pago' ? ' <small>(si aplica)</small>' : ''}</span><span class="sr">${STATE_LABEL[st]}</span></li>`;
  }).join('')}</ol>`;
}

function orderCost(order) {
  const product = productById(order.productId);
  const supplier = supplierById(order.supplierId);
  return landedCost({ product, supplier, quantity: order.quantity, route: order.route });
}

export async function renderOrders() {
  const html = `
  <section class="pad">
    <h1 class="page-title">Mis pedidos</h1>
    <div class="notice t-demo">${icon('info', 18)}<p class="small"><strong>DEMO — datos ilustrativos.</strong> Folios, montos y eventos no corresponden a operaciones reales.</p></div>
    <div class="legend small">
      <span><i class="ld done"></i>Completado</span><span><i class="ld warn"></i>En proceso / atención</span>
      <span><i class="ld bad"></i>Incidencia</span><span><i class="ld pending"></i>Pendiente</span>
    </div>
    <div class="stack">${DEMO_ORDERS.map((o) => {
      const p = productById(o.productId);
      const s = supplierById(o.supplierId);
      const c = orderCost(o);
      return `<a class="order-card t-${o.delivered ? 'done' : o.stageState}" href="#/pedidos/${o.id}">
        <div class="order-top">${illustration(p, 'thumb')}
          <div><strong>${esc(p.name)}</strong><small>${esc(o.id)} · ${o.quantity.toLocaleString('es-MX')} u · ${esc(s.name)} (${esc(s.country)})</small>
          <small>Solicitado ${fmtDate(o.requestedAt)}</small></div>${badge('DEMO')}</div>
        <p class="order-status"><span class="sdot"></span>${esc(o.delivered ? 'Entregado' : ORDER_STAGES[o.stageIndex])} · ${esc(STATE_LABEL[o.delivered ? 'done' : o.stageState])}</p>
        ${progress(o)}
        ${o.alert ? `<p class="alert small">${icon('info', 16)} ${esc(o.alert)}</p>` : ''}
        <p class="small">Costo ${o.delivered ? 'final' : 'estimado'}: <strong>${money(c.total)}</strong></p>
      </a>`;
    }).join('')}</div>
  </section>`;
  return { html };
}

export async function renderOrder(ctx, [id]) {
  const o = DEMO_ORDERS.find((x) => x.id === id);
  if (!o) throw new Error('Pedido no encontrado.');
  const p = productById(o.productId);
  const s = supplierById(o.supplierId);
  const c = orderCost(o);
  const paid = o.stageIndex >= 2 || o.delivered ? Math.round(c.total * (o.delivered ? 1 : 0.4)) : 0;
  const html = `
  <section class="pad">
    <div class="notice t-demo small">${icon('info', 16)} DEMO — datos ilustrativos</div>
    <div class="order-top big">${illustration(p, 'thumb')}<div>
      <h1 class="page-title">${esc(p.name)}</h1>
      <p class="muted">${esc(o.id)} · ${o.quantity.toLocaleString('es-MX')} unidades</p>
      <p class="small">${esc(s.name)} · ${esc(s.region)}, ${esc(s.country)} · KYC ${badge(s.verification)}</p>
      <p class="small">Solicitado ${fmtDate(o.requestedAt)}</p></div></div>

    <section class="card"><h2>Estado actual</h2>
      <p class="order-status t-${o.delivered ? 'done' : o.stageState}"><span class="sdot"></span><strong>${esc(o.delivered ? 'Entregado' : ORDER_STAGES[o.stageIndex])}</strong> · ${esc(STATE_LABEL[o.delivered ? 'done' : o.stageState])}</p>
      ${progress(o)}
      ${o.alert ? `<p class="alert">${icon('info', 18)} ${esc(o.alert)}</p>` : ''}
      <h3>Próximo paso</h3><p>${esc(o.next)}</p>
    </section>

    <section class="card"><h2>Documentos</h2>
      <ul class="docs">${o.documents.map((d) => `<li>${icon('doc', 18)}<span>${esc(d.name)}</span>${badge(d.status)}</li>`).join('')}</ul>
      <p class="small muted">Los documentos DEMO no son descargables.</p>
    </section>

    <section class="card"><h2>Desglose de costos</h2>
      ${costTable(c, { final: o.delivered })}
      <dl class="facts">
        <div><dt>Costo estimado</dt><dd>${money(c.total)}</dd></div>
        <div><dt>Costo final</dt><dd>${o.delivered ? `${money(c.total)} (DEMO)` : 'Pendiente hasta el cierre'}</dd></div>
        <div><dt>Total pagado</dt><dd>${money(paid)} (DEMO, sin cobro real)</dd></div>
        <div><dt>Saldo pendiente</dt><dd>${money(Math.max(0, c.total - paid))}</dd></div>
      </dl>
      <p class="small muted">El cálculo fiscal depende de la fracción arancelaria, el origen y el régimen; no se da por confirmado.</p>
    </section>

    <section class="card"><h2>Historial de eventos</h2>
      <ol class="events">${[...o.events].reverse().map(([d, t, st]) => `<li class="ev-${st}"><time>${fmtDate(d)}</time><span>${esc(t)}</span></li>`).join('')}</ol>
    </section>
  </section>`;
  return { html };
}
