// Service Worker for offline capability
const CACHE_NAME = 'credential-wallet-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// On install, open a named Cache Storage and pre-cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[Service Worker] Pre-caching failed, continuing install:', err);
      });
    })
  );
  self.skipWaiting();
});

// On activate, take control of the page and clean up outdated caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache', cache);
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Intercept fetch requests
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Specifically intercept GET requests targeting /api/credentials
  if (url.pathname.includes('/api/credentials') && event.request.method === 'GET') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // On successful network response, clone it and store it in Cache Storage
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch((err) => {
          console.warn('[Service Worker] Network failed, attempting cache lookup:', err);
          // If network fails (offline), serve the last cached response
          return caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) {
              console.log('[Service Worker] Serving credentials from Cache Storage');
              return cachedResponse;
            }
            // If cache is empty, serve a graceful fallback Response with appropriate JSON headers
            console.log('[Service Worker] Cache empty, serving graceful fallback JSON');
            const fallbackData = {
              items: [],
              isOfflineFallback: true,
              message: 'You are offline, and no cached credential details are available.'
            };
            return new Response(JSON.stringify(fallbackData), {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            });
          });
        })
    );
  } else {
    // Standard caching strategy (Cache first, then network fallback) for static assets
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        return cachedResponse || fetch(event.request).catch(() => {
          // If we fail to fetch an HTML file, we can return the cached root
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
        });
      })
    );
  }
});
