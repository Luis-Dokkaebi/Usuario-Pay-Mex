// Pruebas E2E en emulación HONOR (MagicOS 7.1 / Android 13, Chrome) contra el sitio DESPLEGADO.
// Uso: BASE_URL=https://pay-mex-user.vercel.app node scripts/e2e-honor.mjs [carpeta-salida]
import { createRequire } from 'node:module';

// Playwright puede estar instalado globalmente (NODE_PATH); createRequire lo resuelve en ambos casos.
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, renameSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'https://pay-mex-user.vercel.app';
const OUT = process.argv[2] || 'docs/evidencia';
const UA = 'Mozilla/5.0 (Linux; Android 13; RMO-NX1 Build/HONORRMO-N21) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.230 Mobile Safari/537.36';
const DEVICES = {
  'honor-393x873': { viewport: { width: 393, height: 873 } },
  'min-360x800': { viewport: { width: 360, height: 800 } },
  'horizontal-873x393': { viewport: { width: 873, height: 393 } },
};
const ROUTES = ['#/', '#/tendencias', '#/producto/sudadera-termica', '#/analisis/sudadera-termica', '#/comprar?p=chamarra-puffer', '#/pedidos', '#/pedidos/DEMO-0001', '#/perfil', '#/como-funciona', '#/enjambre', '#/inversionistas', '#/inversionistas?s=7'];
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}\n`); };

mkdirSync(`${OUT}/capturas`, { recursive: true });
mkdirSync(`${OUT}/video`, { recursive: true });
const browser = await chromium.launch();
const ctxFor = (dev, extra = {}) => browser.newContext({ ...DEVICES[dev], userAgent: UA, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'es-MX', ...extra });

// 1) Layout por dispositivo y ruta
for (const dev of Object.keys(DEVICES)) {
  const ctx = await ctxFor(dev);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const r of ROUTES) {
    await page.goto(`${BASE}/${r}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const info = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const small = [...document.querySelectorAll('main a, main button, nav a, header button, header a, select, input')]
        .filter((e) => e.offsetParent && !e.closest('.geo-grid') && !e.closest('p'))
        .map((e) => [e, e.getBoundingClientRect()])
        .filter(([, b]) => b.height < 40 || b.width < 40)
        .map(([e, b]) => `${e.tagName}:${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 20)}(${Math.round(b.width)}x${Math.round(b.height)})`);
      const logo = document.querySelector('.logo-chip img');
      return { overflow: document.documentElement.scrollWidth > W, small, logo: !!logo && logo.complete && logo.naturalWidth > 0, h1: !!document.querySelector('main h1, .topbar h1'), err: !!document.querySelector('.empty.error') };
    });
    check(`[${dev}] ${r} sin scroll horizontal`, !info.overflow);
    check(`[${dev}] ${r} logo cargado y título visible`, info.logo && info.h1 && !info.err);
    if (dev === 'honor-393x873') check(`[${dev}] ${r} áreas táctiles ≥ 40 px`, info.small.length === 0, info.small.slice(0, 4).join(', '));
    if (dev === 'honor-393x873') {
      const n = r.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'inicio';
      await page.screenshot({ path: `${OUT}/capturas/${String(ROUTES.indexOf(r) + 1).padStart(2, '0')}-${n}.png` });
    }
  }
  if (dev === 'horizontal-873x393') { await page.goto(`${BASE}/#/`); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}/capturas/13-inicio-horizontal.png` }); }
  const relevant = errors.filter((e) => !/favicon/.test(e));
  check(`[${dev}] sin errores de consola`, relevant.length === 0, relevant.slice(0, 2).join(' | '));
  await ctx.close();
}

// 2) Flujos funcionales con persistencia (local; Supabase cuando se configure)
{
  const ctx = await ctxFor('honor-393x873', { permissions: ['geolocation'], geolocation: { latitude: 25.67, longitude: -100.31 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle' });
  check('Home es la primera pantalla', await page.locator('h1', { hasText: 'Encuentra productos que tu mercado está buscando' }).isVisible());

  for (const [label, re] of [['Tendencias', /Radar de tendencias/], ['Comprar', /Calcular costo/], ['Pedidos', /Mis pedidos/], ['Perfil', /Tu perfil|Perfil/], ['Inicio', /Encuentra productos/]]) {
    await page.locator('#tabbar a', { hasText: label }).click();
    await page.waitForTimeout(400);
    check(`Navega a ${label}`, re.test(await page.locator('main').innerText()));
  }

  await page.locator('[data-act="location"]').click();
  await page.selectOption('#loc-form select[name=state]', 'JAL');
  await page.selectOption('#loc-form select[name=city]', 'Zapopan');
  await page.locator('#loc-form button[type=submit]').click();
  await page.reload({ waitUntil: 'networkidle' });
  check('Ubicación manual se guarda sin pedir ubicación precisa', (await page.locator('.loc-pill').innerText()).includes('Zapopan'));

  await page.locator('[data-act="location"]').click();
  await page.locator('#geo-btn').click();
  await page.waitForTimeout(800);
  const pill = await page.locator('.loc-pill').innerText();
  check('Permiso explícito de ubicación se reduce a estado', pill.includes('Nuevo León') && /Autorizada/.test(pill), pill.replace(/\s+/g, ' '));

  await page.goto(`${BASE}/#/producto/manta-sherpa`, { waitUntil: 'networkidle' });
  check('Ficha muestra recomendación', /CAMBIAR DE PROVEEDOR|COMPRAR AHORA|ESPERAR|NEGOCIAR|NO COMPRAR|CAMBIAR CANTIDAD/.test(await page.locator('.rec-action').innerText()));
  await page.locator('#pub-btn').click();
  const hrefs = await page.locator('.sheet-panel a[target=_blank]').evaluateAll((as) => as.map((a) => a.href));
  check('Fuentes: muestra NO DISPONIBLE y solo búsquedas públicas', (await page.locator('.sheet-panel').innerText()).includes('FUENTE NO DISPONIBLE') && hrefs.length === 3 && hrefs.every((h) => /tiktok\.com\/search|instagram\.com\/explore|facebook\.com\/search/.test(h)));
  await page.locator('.sheet-close').click();

  await page.locator('#save-btn').click();
  await page.locator('#quote-btn').click();
  await page.fill('#quote-form input[name=quantity]', '350');
  await page.fill('#quote-form textarea[name=notes]', '<script>alert(1)</script> colores rojo y gris');
  await page.locator('#quote-form button[type=submit]').click();
  await page.waitForTimeout(500);
  await page.goto(`${BASE}/#/perfil`, { waitUntil: 'networkidle' });
  await page.reload({ waitUntil: 'networkidle' });
  const perfil = await page.locator('main').innerText();
  check('Guardado persiste tras recargar', perfil.includes('Manta sherpa doble vista') && /Productos guardados \(1\)/.test(perfil));
  check('Historial de recomendaciones persiste', /Historial de recomendaciones[\s\S]*Manta sherpa/.test(perfil));
  await page.goto(`${BASE}/#/comprar`, { waitUntil: 'networkidle' });
  const quotes = page.locator('.quotes li');
  check('Cotización creada y leída', (await quotes.count()) === 1 && (await quotes.first().innerText()).includes('350'));
  check('Entrada de usuario escapada (sin XSS)', (await page.locator('.quotes script').count()) === 0);
  await page.locator('[data-del-quote]').click();
  await page.waitForTimeout(400);
  check('Cotización eliminada', (await page.locator('.quotes li').count()) === 0);

  await page.goto(`${BASE}/#/perfil`, { waitUntil: 'networkidle' });
  await page.fill('#name-form input[name=display_name]', 'Demo VC');
  await page.locator('#name-form button[type=submit]').click();
  await page.waitForTimeout(400);
  check('Perfil se actualiza', (await page.locator('main h1').innerText()).includes('Demo VC'));

  await page.goto(`${BASE}/#/pedidos`, { waitUntil: 'networkidle' });
  check('Pedidos demo identificados', (await page.locator('main').innerText()).includes('DEMO — datos ilustrativos') && (await page.locator('.order-card').count()) === 4);

  await page.goto(`${BASE}/#/enjambre`, { waitUntil: 'networkidle' });
  await page.locator('#sw-run').click();
  await page.waitForFunction(() => !document.querySelector('#sw-run').disabled, null, { timeout: 20000 });
  check('Enjambre: 33 agentes, conectores sociales bloqueados, marcado SIMULACIÓN',
    (await page.locator('.agent[data-agent^="AG-"]').count()) === 32 && (await page.locator('.agent.st-blocked').count()) > 0 && (await page.locator('main').innerText()).includes('SIMULACIÓN'));

  // Todos los enlaces internos llevan a una vista válida
  const links = new Set();
  for (const r of ROUTES) {
    await page.goto(`${BASE}/${r}`, { waitUntil: 'networkidle' });
    (await page.locator('a[href^="#/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))).forEach((h) => links.add(h));
  }
  const broken = [];
  for (const h of links) {
    await page.goto(`${BASE}/${h}`);
    await page.waitForTimeout(250);
    if (await page.locator('.empty.error, .empty:has-text("Página no encontrada")').count()) broken.push(h);
  }
  check(`Sin enlaces internos rotos (${links.size} revisados)`, broken.length === 0, broken.join(', '));

  // Botones sin acción: cada botón visible debe tener data-act, data-*, id con listener o type submit
  const orphan = [];
  for (const r of ROUTES) {
    await page.goto(`${BASE}/${r}`, { waitUntil: 'networkidle' });
    orphan.push(...await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent)
      .filter((b) => !(b.dataset.act || b.dataset.pub || b.dataset.save || b.dataset.geoToggle !== undefined || b.dataset.delQuote || b.id || b.type === 'submit'))
      .map((b) => `${location.hash}:${b.innerText.trim().slice(0, 20)}`)));
  }
  check('No hay botones sin acción', orphan.length === 0, orphan.join(', '));
  await ctx.close();
}

// 3) Video corto de navegación de usuario
{
  const ctx = await ctxFor('honor-393x873', { deviceScaleFactor: 1, recordVideo: { dir: `${OUT}/video`, size: { width: 393, height: 873 } } });
  const page = await ctx.newPage();
  const pause = (ms) => page.waitForTimeout(ms);
  await page.goto(`${BASE}/#/`, { waitUntil: 'networkidle' }); await pause(1800);
  await page.mouse.wheel(0, 700); await pause(1200);
  await page.locator('.rail').first().evaluate((el) => el.scrollBy({ left: 300, behavior: 'smooth' })); await pause(1200);
  await page.goto(`${BASE}/#/tendencias`); await pause(1500);
  await page.goto(`${BASE}/#/producto/sudadera-termica`); await pause(1500);
  await page.mouse.wheel(0, 900); await pause(1500);
  await page.goto(`${BASE}/#/analisis/sudadera-termica`); await pause(3800);
  await page.goto(`${BASE}/#/comprar?p=sudadera-termica`); await pause(1500);
  await page.mouse.wheel(0, 600); await pause(1200);
  await page.goto(`${BASE}/#/pedidos/DEMO-0001`); await pause(1800);
  await page.goto(`${BASE}/#/inversionistas`); await pause(1500);
  await page.goto(`${BASE}/#/inversionistas?s=7`); await pause(1800);
  const v = page.video();
  await ctx.close();
  renameSync(await v.path(), `${OUT}/video/recorrido-usuario-honor.webm`);
}

await browser.close();
const failed = results.filter((r) => !r.ok);
process.stdout.write(`\n${results.length - failed.length}/${results.length} verificaciones pasaron.\n`);
process.exit(failed.length ? 1 : 0);
