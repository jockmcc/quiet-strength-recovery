const CACHE_PREFIX = 'quiet-strength-recovery-qsr-';
const CACHE = CACHE_PREFIX + 'app-quality-20261223-v2';
const CORE = ['./support-now.js', './next-step.css', './', './explore.js', './explore.css', './styles.css', './app.js', './daily_readings.json', './video_library.json', './privacy-policy.html', './manifest.webmanifest', './assets/icon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png', './app-install.css', './app-install.js'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => (key.startsWith(CACHE_PREFIX) || key.startsWith('approved-icons-20261008-' + CACHE_PREFIX)) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

function navigationKey(url) {
  const relativePath = url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (relativePath === '' || relativePath === 'index.html') return './';
  if (relativePath === 'privacy-policy' || relativePath === 'privacy-policy.html') return './privacy-policy.html';
  return null;
}

async function cachedNavigation(request, key) {
  const cache = await caches.open(CACHE);
  const response = await cache.match(key);
  if (!response) return fetch(request);
  // Cloudflare redirects .html paths. Serve the cached document at either URL.
  if (response.redirected) {
    return new Response(response.body, { status: response.status, headers: response.headers });
  }
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    const key = navigationKey(url);
    if (key) event.respondWith(cachedNavigation(request, key));
    return;
  }
  // Keep the active release's app shell and scripts together during an update.
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
});
