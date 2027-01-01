/* Keeps the whole app on the phone, so it opens with no internet.
   Entries are not in here: they live in the phone's own storage, and no update touches them. */
const VERSION = 'steady-shell 1.1.0';
const BASE = new URL('./', self.location).pathname;
const FILES = ['index.html', 'app.css', 'config.js', 'figure.js', 'exercises.js', 'info.js', 'core.js', 'sync.js', 'app.js', 'fonts/next-latin.woff2', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask.png'].map(f => BASE + f);

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);                              // all files of one version or none: a weak signal never leaves a mix
  try {
    await Promise.all(FILES.map(async u => {
      const r = await fetch(u, { cache: 'reload' }); if (!r.ok || r.redirected) throw new Error(u);
      await c.put(u, r);
    }));
  } catch (err) { await caches.delete(VERSION); throw err; }
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('steady-shell ') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
/* the app says when it is a good moment to switch to the new version */
self.addEventListener('message', e => { if (e.data === 'switch') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' && u.pathname.startsWith(BASE) ? BASE + 'index.html' : u.pathname;
  if (!FILES.includes(key)) return;
  e.respondWith((async () => (await (await caches.open(VERSION)).match(key)) || fetch(e.request))());
});
