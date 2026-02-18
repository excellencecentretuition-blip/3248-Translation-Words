/* Service worker for English to Urdu Words PWA – caches the app for offline use. */
const CACHE_NAME = 'urdu-words-pwa-v1';

self.addEventListener('install', function (event) {
  var appUrl = new URL('index.html', self.location.href).href;
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.add(appUrl).catch(function () { return cache.add('./index.html'); });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key !== CACHE_NAME) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.mode !== 'navigate') return;
  if (event.request.url.indexOf(self.location.origin) !== 0) return;
  event.respondWith(
    fetch(event.request).then(function (response) {
      var clone = response.clone();
      caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, clone); });
      return response;
    }).catch(function () {
      return caches.match(event.request).then(function (cached) {
        return cached || caches.match(new URL('index.html', self.location.href).href);
      });
    })
  );
});
