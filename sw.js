/* CheSiGuarda — service worker: l'interfaccia funziona offline, i dati TMDB no (restano sempre freschi). */
const CACHE = 'chesiguarda-v4';
const FILES = ['./', 'index.html', 'manifest.json', 'fonts/fraunces-latin.woff2', 'fonts/fraunces-latin-ext.woff2', 'fonts/jakarta-latin.woff2', 'fonts/jakarta-latin-ext.woff2', 'icone/icon-192.png', 'icone/icon-512.png', 'icone/icon-maskable-512.png', 'icone/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;            /* TMDB, Worker, immagini: sempre dalla rete */
  /* prima la rete (così gli aggiornamenti arrivano subito), la copia solo se si è offline */
  e.respondWith(
    fetch(req).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return r;
    }).catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
