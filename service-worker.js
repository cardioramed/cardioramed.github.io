/* CardioraMed offline support. Offline packs are cached only after a successful online fetch. */
var CACHE_NAME = 'cardioramed-offline-v7';
var APP_SHELL = ['./', './index.html', './question-bank/manifest.json'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE_NAME).then(function (cache) {
    return cache.addAll(APP_SHELL.map(function (path) { return new Request(new URL(path, self.registration.scope).href, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (key) { return key.indexOf('cardioramed-offline-') === 0 && key !== CACHE_NAME; }).map(function (key) { return caches.delete(key); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  var url = new URL(request.url);
  var inScope = url.origin === self.location.origin && url.href.indexOf(self.registration.scope) === 0;
  var isQuestionBank = inScope && url.pathname.indexOf('/question-bank/') !== -1;
  var isAppShell = inScope && (url.pathname === new URL(self.registration.scope).pathname || /\/index\.html$/.test(url.pathname));
  var isStaticDependency = request.destination === 'script' || request.destination === 'style' || request.destination === 'font';
  if (!isQuestionBank && !isAppShell && !isStaticDependency) return;

  // Network-first keeps deployed fixes and reviewed question packs from being trapped behind an old cache.
  event.respondWith(fetch(isAppShell ? new Request(request, { cache: 'no-store' }) : request).then(function (response) {
    if (response && (response.ok || response.type === 'opaque')) {
      caches.open(CACHE_NAME).then(function (cache) { cache.put(request, response.clone()).catch(function () {}); });
    }
    return response;
  }).catch(function () {
    return caches.match(request).then(function (cached) {
      return cached || (isAppShell ? caches.match(new URL('./index.html', self.registration.scope).href) : Response.error());
    });
  }));
});
