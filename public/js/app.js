// Shell de la app: router por hash, barra superior, navegación inferior, hojas modales.
import { createStore } from './store.js';
import { stateByCode, DEMO_ORDERS, productById } from './data.js';
import { esc, icon, toast } from './ui.js';
import { renderHome } from './views-home.js';
import { renderTrends } from './views-trends.js';
import { renderProduct } from './views-product.js';
import { renderBuy } from './views-buy.js';
import { renderOrders, renderOrder } from './views-orders.js';
import { renderProfile } from './views-profile.js';
import { renderHow, renderAnalysis, renderSwarm } from './views-swarm.js';
import { renderTour } from './views-tour.js';
import { openLocationSheet } from './location.js';

const ROUTES = [
  { re: /^\/?$/, tab: 'inicio', view: renderHome, home: true },
  { re: /^\/tendencias$/, tab: 'tendencias', view: renderTrends, title: 'Tendencias' },
  { re: /^\/producto\/([\w-]+)$/, tab: 'tendencias', view: renderProduct, title: 'Producto' },
  { re: /^\/analisis\/([\w-]+)$/, tab: 'tendencias', view: renderAnalysis, title: 'Análisis' },
  { re: /^\/comprar$/, tab: 'comprar', view: renderBuy, title: 'Comprar' },
  { re: /^\/pedidos$/, tab: 'pedidos', view: renderOrders, title: 'Mis pedidos' },
  { re: /^\/pedidos\/([\w-]+)$/, tab: 'pedidos', view: renderOrder, title: 'Pedido' },
  { re: /^\/perfil$/, tab: 'perfil', view: renderProfile, title: 'Perfil' },
  { re: /^\/como-funciona$/, tab: 'inicio', view: renderHow, title: 'Cómo funciona' },
  { re: /^\/enjambre$/, tab: 'perfil', view: renderSwarm, title: 'Enjambre Pay Mex' },
  { re: /^\/inversionistas$/, tab: 'inicio', view: renderTour, title: 'Inversionistas', immersive: true },
];

const TABS = [
  ['inicio', '#/', 'home', 'Inicio'],
  ['tendencias', '#/tendencias', 'trend', 'Tendencias'],
  ['comprar', '#/comprar', 'cart', 'Comprar'],
  ['pedidos', '#/pedidos', 'box', 'Pedidos'],
  ['perfil', '#/perfil', 'user', 'Perfil'],
];

const ctx = {
  store: null,
  profile: null,
  saved: new Set(),
  today: new Date().toISOString().slice(0, 10),
  navigate: (hash) => { location.hash = hash; },
  refresh: () => render(),
  sheet: openSheet,
  closeSheet,
  toast,
  async setProfile(patch) {
    ctx.profile = await ctx.store.saveProfile(patch);
    renderTopbar(currentRoute());
    return ctx.profile;
  },
  async toggleSaved(productId) {
    const on = await ctx.store.toggleSaved(productId);
    ctx.saved = on ? new Set([...ctx.saved, productId]) : new Set([...ctx.saved].filter((x) => x !== productId));
    toast(on ? 'Producto guardado' : 'Producto quitado de guardados');
    return on;
  },
};

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  return { path, query: new URLSearchParams(query) };
}

function currentRoute() {
  const { path, query } = parseHash();
  for (const r of ROUTES) {
    const m = path.match(r.re);
    if (m) return { ...r, params: m.slice(1), query };
  }
  return null;
}

function renderTopbar(route) {
  const bar = document.getElementById('topbar');
  const st = stateByCode(ctx.profile?.preferred_state);
  const modeLabel = ctx.profile?.location_mode === 'autorizada' ? 'Autorizada · aprox. a estado' : 'Manual';
  const alerts = DEMO_ORDERS.filter((o) => o.alert).length;
  if (!route || route.home) {
    bar.className = 'topbar home';
    bar.innerHTML = `
      <div class="brand">
        <span class="logo-chip"><img src="/assets/brand/logo-paymex-btc.webp" alt="Logo Pay Mex" width="44" height="44"></span>
        <span class="wordmark">PAY MEX</span>
      </div>
      <div class="top-actions">
        <button class="icon-btn" data-act="notifs" aria-label="Notificaciones (${alerts})">${icon('bell')}${alerts ? `<span class="dot">${alerts}</span>` : ''}</button>
        <a class="avatar" href="#/perfil" aria-label="Perfil"><img src="/assets/profile/foto-perfil.jpg" alt="Foto de perfil" width="36" height="36"></a>
      </div>
      <button class="loc-pill" data-act="location" aria-label="Cambiar ubicación">
        ${icon('pin', 18)}<span><strong>${esc(ctx.profile?.preferred_city || 'Elige ciudad')}</strong>, ${esc(st?.name || 'estado')}</span>
        <em class="loc-mode">${esc(modeLabel)}</em>
      </button>`;
  } else {
    bar.className = 'topbar sub';
    bar.innerHTML = `
      <button class="icon-btn" data-act="back" aria-label="Regresar">${icon('back')}</button>
      <h1>${esc(route.title || '')}</h1>
      <span class="logo-chip sm"><img src="/assets/brand/logo-paymex-btc.webp" alt="Logo Pay Mex" width="32" height="32"></span>`;
  }
}

function renderTabbar(route) {
  const nav = document.getElementById('tabbar');
  nav.hidden = Boolean(route?.immersive);
  nav.innerHTML = TABS.map(([id, href, ic, label]) =>
    `<a href="${href}" class="tab ${route?.tab === id ? 'on' : ''}" ${route?.tab === id ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></a>`).join('');
}

async function render() {
  const route = currentRoute();
  const main = document.getElementById('view');
  renderTopbar(route);
  renderTabbar(route);
  document.body.classList.toggle('immersive', Boolean(route?.immersive));
  if (!route) {
    main.innerHTML = `<section class="pad"><div class="empty"><strong>Página no encontrada</strong><p>La ruta no existe.</p><a class="btn primary" href="#/">Ir a Inicio</a></div></section>`;
    return;
  }
  main.innerHTML = '<div class="loading" role="status"><span class="spinner"></span>Cargando…</div>';
  try {
    const out = await route.view(ctx, route.params, route.query);
    main.innerHTML = out.html;
    if (out.mount) out.mount(main);
  } catch (error) {
    main.innerHTML = `<section class="pad"><div class="empty error"><strong>No pudimos cargar esta sección</strong><p>${esc(error.message)}</p><button class="btn" data-act="retry">Reintentar</button></div></section>`;
  }
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function openSheet(html, mount) {
  const host = document.getElementById('sheet');
  host.innerHTML = `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <div class="sheet-panel" role="dialog" aria-modal="true">
      <button class="icon-btn sheet-close" data-act="close-sheet" aria-label="Cerrar">${icon('close')}</button>
      ${html}
    </div>`;
  host.hidden = false;
  document.body.classList.add('sheet-open');
  if (mount) mount(host.querySelector('.sheet-panel'));
  host.querySelector('.sheet-panel')?.focus();
}

function closeSheet() {
  const host = document.getElementById('sheet');
  host.hidden = true;
  host.innerHTML = '';
  document.body.classList.remove('sheet-open');
}

function notificationsSheet() {
  const items = DEMO_ORDERS.filter((o) => o.alert || o.next).map((o) => {
    const p = productById(o.productId);
    const tone = o.stageState === 'bad' ? 'bad' : o.alert ? 'warn' : 'ok';
    return `<a class="notif t-${tone}" href="#/pedidos/${o.id}" data-act="close-sheet-nav">
      <span class="ndot"></span><span><strong>${esc(o.id)} · ${esc(p?.name)}</strong><small>${esc(o.alert || o.next)}</small></span></a>`;
  }).join('');
  openSheet(`<h2>Notificaciones</h2><p class="muted small">DEMO — datos ilustrativos de pedidos de demostración.</p><div class="notif-list">${items}</div>`);
}

function bindGlobal() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'back') { history.length > 1 ? history.back() : ctx.navigate('#/'); }
    if (act === 'close-sheet') closeSheet();
    if (act === 'close-sheet-nav') closeSheet();
    if (act === 'notifs') notificationsSheet();
    if (act === 'location') openLocationSheet(ctx);
    if (act === 'retry') render();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  window.addEventListener('hashchange', () => { closeSheet(); render(); });
  const net = () => document.getElementById('offline').hidden = navigator.onLine;
  window.addEventListener('online', net);
  window.addEventListener('offline', net);
  net();
}

async function boot() {
  bindGlobal();
  ctx.store = await createStore();
  try {
    ctx.profile = await ctx.store.getProfile();
    ctx.saved = new Set((await ctx.store.listSaved()).map((s) => s.product_id));
  } catch (error) {
    toast(`No se pudieron leer tus datos: ${error.message}`);
    ctx.profile = { preferred_state: 'CHIH', preferred_city: 'Chihuahua', location_mode: 'manual' };
  }
  await render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

boot();
