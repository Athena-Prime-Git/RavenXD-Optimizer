const CACHE_NAME = 'ravenxd-cache-v4';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/aistudio/IMG_20261109_232825_12f6f1f8.png',
  '/assets/aistudio/file_00000000642881f4bacd087658b1cee5_51539253.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(STATIC_ASSETS);
      try {
        const htmlRes = await fetch('/index.html', { cache: 'no-cache' });
        if (htmlRes && htmlRes.ok) {
          const html = await htmlRes.text();
          const matches = [...html.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)];
          const assetUrls = [...new Set(matches.map((m) => m[1]))];
          if (assetUrls.length > 0) {
            await Promise.allSettled(assetUrls.map((url) => cache.add(url)));
          }
        }
      } catch {
        // Ignore dynamic asset discovery errors (e.g. dev mode)
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  const isSameOrigin = requestUrl.origin === self.location.origin;

  event.respondWith(
    caches.match(event.request, { ignoreVary: true }).then((cachedResponse) => {
      if (cachedResponse) {
        if (isSameOrigin) {
          fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.ok && networkResponse.status === 200) {
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
              }
            })
            .catch(() => {});
        }
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (isSameOrigin && networkResponse && networkResponse.ok && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return Response.error();
        });
    })
  );
});
