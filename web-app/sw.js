// Apple Standby Clock — Service Worker
// Bump CACHE_NAME on every release that changes cached assets.
const CACHE_NAME = 'apple-standby-clock-v1.0.5';
// Relative URLs: the app is served from a sub-path on GitHub Pages
// (e.g. /standby-clock/), so root-absolute paths would 404.
const urlsToCache = [
  './',
  './index.html',
  './css/styles.css',
  './fonts/manrope-latin.woff2',
  './js/app.js',
  './js/themes.js',
  './manifest.json',
  './assets/images/icon-192x192.png',
  './assets/images/icon-512x512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(
        urlsToCache.map(url =>
          cache.add(url).catch(err => console.warn('SW cache miss:', url, err))
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(cacheNames => Promise.all(
        cacheNames
          .filter(cacheName => cacheName.startsWith('apple-standby-clock-') && cacheName !== CACHE_NAME)
          .map(cacheName => caches.delete(cacheName))
      ))
      .then(() => self.clients.claim())
  );
});

// Allow the page to force-activate a waiting worker after an update.
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  // Navigations: network-first, fall back to cache (fresh HTML, offline OK).
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static assets: stale-while-revalidate.
  event.respondWith(
    caches.match(event.request).then(cached => {
      const network = fetch(event.request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
