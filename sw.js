const CACHE_NAME = 'lilith-pwa-v091';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './images/chars/lilith_adult.webp',
  './images/chars/lilith_young.webp',
  './images/chars/slime_base.webp',
  './images/bg/menu_bg.webp'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* Динамическое кеширование: всё, что открывается в игре (картинки, музыка, звуки), сохраняется в память телефона для офлайна */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const fetchPromise = fetch(e.request).then((networkRes) => {
        if (networkRes && (networkRes.status === 200 || networkRes.status === 206)) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, clone)).catch(() => {});
        }
        return networkRes;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});