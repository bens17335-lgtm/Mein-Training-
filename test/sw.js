/* Testversion. Hält die App für den Start ohne Internet bereit. Trainings liegen nicht hier, sondern im localStorage der App.
   Die Seite selbst kommt zuerst aus dem Netz. Dauert das länger als 2,5 s oder fehlt das Netz, kommt die gespeicherte Version. */
/* Der Name darf nicht mit 'mein-training-' beginnen, sonst löscht der Service Worker der normalen App diesen Cache. */
const CACHE = 'test-mein-training-v1';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const PAGE = new URL('./', self.registration.scope).href;

let first = false;
self.addEventListener('install', e => {
  e.waitUntil(caches.has(CACHE).then(h => { first = !h; return caches.open(CACHE); })
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  /* Kennt der Browser schon die normale App, zeigt deren Service Worker beim allerersten Aufruf die normale App.
     Deshalb lädt die Seite nach der Installation einmal neu. */
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('test-mein-training-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => self.clients.matchAll({ type: 'window' }))
    .then(cs => { if (first) cs.filter(c => c.url.startsWith(self.registration.scope)).forEach(c => c.navigate(c.url).catch(() => {})); }));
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
