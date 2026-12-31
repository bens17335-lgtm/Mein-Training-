/* Hält die App für den Start ohne Internet bereit. Trainings liegen nicht hier, sondern im localStorage der App.
   Die Seite selbst kommt zuerst aus dem Netz. Dauert das länger als 2,5 s oder fehlt das Netz, kommt die gespeicherte Version. */
const CACHE = 'mein-training-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const PAGE = new URL('./', self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('mein-training-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  if (r.mode === 'navigate') {
    const net = fetch(PAGE, { cache: 'no-cache' }).then(async res => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      if (!res.redirected) await (await caches.open(CACHE)).put(PAGE, res.clone());
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    const slow = new Promise(ok => setTimeout(ok, 2500)).then(() => caches.match(PAGE));
    e.respondWith(Promise.race([net, slow.then(c => c || net)])
      .catch(async () => (await caches.match(PAGE)) || Response.error()));
    return;
  }
  e.respondWith(caches.match(r).then(c => c || fetch(r)));
});
