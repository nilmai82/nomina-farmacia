const CACHE = 'nomina-farmacia-v6';
const BASE = ['./', './manifest.json?v=5', './icon.svg?v=5', './icon-192.png?v=5', './icon-512.png?v=5'];

// Guarda la app al instalar; si falta algún archivo, no bloquea la instalación
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(BASE.map(u => c.add(u)))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('nomina-farmacia-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero; la copia guardada solo se usa sin conexión
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(res => {
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(r, copy)));
      }
      return res;
    }).catch(async () =>
      (await caches.match(r)) ||
      (r.mode === 'navigate' && (await caches.match('./'))) ||
      Response.error())
  );
});
