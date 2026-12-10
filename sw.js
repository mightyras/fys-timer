// Fys-timer: sparar appen på enheten så att den fungerar utan nät.
const V = 'fys-timer-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['./', './index.html'])));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const same = new URL(req.url).origin === location.origin;
  if (same || req.mode === 'navigate') {
    // Nät först (så att uppdateringar kommer med), sparad kopia om nätet saknas eller är segt.
    const net = fetch(req).then(r => put(req, r));
    const slow = new Promise((_, rej) => setTimeout(rej, 3000));
    e.respondWith(Promise.race([net, slow]).catch(() =>
      caches.match(req).then(r => r || caches.match('./index.html')).then(r => r || net)));
    return;
  }
  // Typsnitt m.m.: sparad kopia först.
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => put(req, res))));
});
