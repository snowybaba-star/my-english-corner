const CACHE_NAME = 'my-english-corner-v1';
const APP_ROOT = '/my-english-corner/';
const APP_FILES = [
  APP_ROOT,
  APP_ROOT + 'index.html',
  APP_ROOT + 'manifest.webmanifest',
  APP_ROOT + 'icons/icon-192.png',
  APP_ROOT + 'icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(APP_ROOT)) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(APP_ROOT + 'index.html', copy));
      return response;
    }).catch(() => caches.match(APP_ROOT + 'index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
