/* Service Worker — cache aset statis (cache-first), tampilan HTML (stale-while-revalidate).
   Permintaan ke backend Apps Script TIDAK pernah di-cache (data pribadi siswa). */
const VERSI = 'ak-v1.0.0';
const INTI = ['./', 'index.html', 'css/tw.css', 'css/app.css', 'js/config.js', 'js/core.js', 'js/ui.js', 'js/routes.js', 'assets/logo.png', 'manifest.json', 'shells/admin.html', 'shells/ks.html', 'shells/siswa.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(VERSI).then(c => c.match(r).then(h => h || fetch(r).then(x => { c.put(r, x.clone()); return x; }))));
    return; // backend & lainnya: langsung ke jaringan
  }
  e.respondWith(caches.open(VERSI).then(async c => { const h = await c.match(r, { ignoreSearch: true }); const f = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }).catch(() => h); return h || f; }));
});
