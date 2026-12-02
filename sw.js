const VERSION = 'accueil-v2';
const COQUILLE = ['./', './index.html', './app.css', './app.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './icons/apps/tel.svg', './icons/apps/sms.svg', './icons/apps/musique.svg', './icons/apps/photos.svg',
  './icons/apps/instagram.svg', './icons/apps/youtube.svg', './icons/apps/netflix.svg',
  './icons/apps/trading.svg', './icons/apps/pokemon.svg', './icons/apps/meteo.svg',
  './icons/apps/reveil.svg', './icons/apps/raccourcis.svg', './icons/apps/tv.svg',
  './icons/apps/reglages.svg', './icons/apps/lien.svg',
  './icons/apps/soleil.svg', './icons/apps/nuage.svg', './icons/apps/pluie.svg',
  './icons/apps/neige.svg', './icons/apps/brouillard.svg', './icons/apps/orage.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks =>
    Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  }
});
