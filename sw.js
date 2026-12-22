// Only cache the public home page and its artwork within this Pages project.
const scope = self.registration.scope;
const cacheName = 'home-v1:' + scope;
const assets = [scope, 'images/home.webp', 'images/favicon.png']
  .map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache: 'force-cache'})))
  ));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const key = request.url === scope + 'index.html' ? scope : request.url;
  if (!assets.includes(key)) return;

  // Serve repeat visits immediately. Reload always checks the network first.
  const cached = caches.open(cacheName).then(cache => cache.match(key)).catch(() => null);
  const network = fetch(request);
  event.waitUntil(network.then(response => {
    if (response.status === 200 && !response.redirected) {
      const copy = response.clone();
      return caches.open(cacheName).then(cache => cache.put(key, copy));
    }
  }).catch(() => {}));
  event.respondWith(request.cache === 'reload' || request.cache === 'no-cache'
    ? network.catch(async error => (await cached) || Promise.reject(error))
    : cached.then(hit => hit || network));
});
