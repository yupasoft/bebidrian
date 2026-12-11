// BEBIDRIAN: guarda la app para abrir rápido y sin internet; siempre pregunta si hay versión nueva.
const V = 'bebidrian-v10';
const PROPIOS = ['./', 'index.html', 'app.html', 'app.webmanifest', 'icono.svg', 'icono-180.png', 'icono-192.png', 'icono-512.png', 'compartir.jpg', 'debidrian.js', 'publi-logo.png', 'qr-tienda.png', 'fotos.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(PROPIOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bebidrian-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/bebidrian/')) return;   // la base y las letras van directo
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(k => k.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
