// Service worker: caché del "app shell" para uso offline. /api nunca se cachea.
const CACHE = 'paymex-v3';
const SHELL = [
  '/', '/index.html', '/styles.css', '/manifest.webmanifest',
  '/assets/brand/logo-paymex-btc.webp', '/assets/brand/icon-192.png', '/assets/profile/foto-perfil.jpg',
  '/js/app.js', '/js/data.js', '/js/ui.js', '/js/cost.js', '/js/recommend.js', '/js/store.js', '/js/cards.js',
  '/js/decision.js', '/js/location.js', '/js/views-home.js', '/js/views-trends.js', '/js/views-product.js',
  '/n4/orquestacion-n4.js', '/n4/venture-n4.js', '/js/views-buy.js', '/js/views-orders.js', '/js/views-profile.js', '/js/views-swarm.js', '/js/views-tour.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  // Red primero (contenido fresco), caché como respaldo sin conexión.
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('/index.html')))
  );
});
