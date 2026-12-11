/* SOBUJ BD TRACKER — service worker
   - App shell: cached on install, served cache-first (works offline)
   - Apify API: always network (never cached — usage and scans must be live)
   - Fonts & Adobe Stock thumbnails: cached at runtime (stale-while-revalidate)
   Bump VERSION whenever you upload a new index.html so users get the update. */
const VERSION = 'v2.0.0';
const SHELL = `sbt-shell-${VERSION}`;
const RUNTIME = 'sbt-runtime';
const SHELL_FILES = [
  './',
  './index.html',
  './app.js',
  './app.css',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png'
];
const MAX_RUNTIME = 400;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('sbt-shell-') && k !== SHELL).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

async function trimRuntime() {
  const c = await caches.open(RUNTIME);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_RUNTIME; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never cache the Apify API
  if (url.hostname.endsWith('apify.com')) return;

  // App pages: cache-first, fall back to network, then to cached index for offline navigation
  if (url.origin === location.origin) {
    e.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: req.mode === 'navigate' });
      if (cached) return cached;
      try {
        return await fetch(req);
      } catch (err) {
        if (req.mode === 'navigate') return caches.match('./index.html');
        throw err;
      }
    })());
    return;
  }

  // Fonts and stock thumbnails: stale-while-revalidate
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || /ftcdn\.net$/.test(url.hostname) || url.hostname === 'cdn.sheetjs.com') {
    e.respondWith((async () => {
      const c = await caches.open(RUNTIME);
      const cached = await c.match(req);
      const network = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) { c.put(req, res.clone()); trimRuntime(); }
        return res;
      }).catch(() => cached);
      return cached || network;
    })());
  }
});
