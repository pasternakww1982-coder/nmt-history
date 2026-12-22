/* «Дике Поле» без інтернету (створює make_app.py — руками не правити).
   Гра (index.html): спершу мережа, щоб нова версія підтягувалась сама; без мережі — збережена копія.
   Шрифти й іконки: спершу збережені. */
const VER = '9.11.1-7f720e73';
const FILES = ["", "app.webmanifest", "fonts.css", "fonts/alegreyasans-400-cyrillic-ext.woff2", "fonts/alegreyasans-400-cyrillic.woff2", "fonts/alegreyasans-400-latin-ext.woff2", "fonts/alegreyasans-400-latin.woff2", "fonts/alegreyasans-700-cyrillic-ext.woff2", "fonts/alegreyasans-700-cyrillic.woff2", "fonts/alegreyasans-700-latin-ext.woff2", "fonts/alegreyasans-700-latin.woff2", "fonts/kurale-400-cyrillic-ext.woff2", "fonts/kurale-400-cyrillic.woff2", "fonts/kurale-400-latin-ext.woff2", "fonts/kurale-400-latin.woff2", "icons/apple-180.png", "icons/favicon-64.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
const CACHE = 'dp-' + VER;
const BASE = new URL('./', self.location).href;
const keyOf = u => { const x = new URL(u); x.search = ''; x.hash = ''; if (x.pathname.endsWith('/index.html')) x.pathname = x.pathname.slice(0, -10); return x.href; };
const timeout = (p, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('timeout')), ms); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(FILES.map(async f => { const r = await fetch(BASE + f, { cache: 'no-cache' }); if (r.ok) await c.put(BASE + f, r); }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('dp-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
async function handle(req) {
  const key = keyOf(req.url), c = await caches.open(CACHE);
  if (key === BASE || req.mode === 'navigate') {   // сторінки: спершу мережа, без мережі — збережена (кожна під своєю адресою)
    try {
      const r = await timeout(fetch(key, { cache: 'no-cache' }), 4000);
      if (r.ok) { await c.put(key, r.clone()); return r; }
    } catch (err) {}
    const hit = await c.match(key); if (hit) return hit;
    return fetch(req);
  }
  const hit = await c.match(key); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(key, r.clone()); return r;
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || !req.url.startsWith(BASE)) return;
  e.respondWith(handle(req));
});
self.addEventListener('message', e => { if (e.data === 'ver' && e.source) e.source.postMessage({ ver: VER }); });
