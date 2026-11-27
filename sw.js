const CACHE_NAME = 'guido-fla-v4';
const ASSETS = [
  '/',
  '/index.html',
  '/celular.html',
  '/jornada.html',
  '/4telas.html',
  '/admin.html',
  '/styles.css',
  '/app.js',
  '/admin.js',
  '/manifest.json',
  '/assets/crests/flamengo.svg',
  '/assets/crests/fluminense.svg',
  '/assets/crests/athletico_pr.svg',
  '/assets/crests/chapecoense.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('/api/')) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
