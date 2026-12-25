// Service worker: makes the app installable, opens fast, and keeps the face program on the phone. Attendance data always comes live from Google.
const C = 'face-att-v4', M = 'face-models-1.7.15', LIB = ['https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/', 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs-backend-wasm@4.22.0/'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'manifest.json', 'icon-192.png']))); self.skipWaiting(); });
// delete only OUR old versions: other apps on the same github.io address have their own caches
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => (x.startsWith('face-att-') && x !== C) || (x.startsWith('face-models-') && x !== M)).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (LIB.some(x => e.request.url.startsWith(x))) {   // fixed version: from the phone if it is there, else download once
    e.respondWith(caches.open(M).then(c => c.match(e.request.url).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request.url, r.clone()); return r; }))));
    return;
  }
  if (new URL(e.request.url).origin !== location.origin) return;   // never cache Google API calls
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
