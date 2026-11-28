const CACHE = 'macros-v3';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg', './chart.umd.min.js', './html5-qrcode.min.js', './usda-foods.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});

// Android/Chrome installed apps: periodic background check for the end-of-day reminder
self.addEventListener('periodicsync', e => {
  if (e.tag === 'eod-reminder') e.waitUntil(maybeRemind());
});
async function maybeRemind() {
  const h = new Date().getHours();
  if (h >= 20) {
    await self.registration.showNotification('Finalise today’s food log', {
      body: 'Review what you ate today and tap Finalise day.', icon: 'icon.svg', tag: 'eod'
    });
  }
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs[0] ? cs[0].focus() : self.clients.openWindow('./index.html')));
});
