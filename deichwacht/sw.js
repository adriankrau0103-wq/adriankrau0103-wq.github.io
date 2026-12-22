const NAME = 'dw-c9402cbe84';
const FILES = ['./', 'daten-c9402cbe84.bin', 'bilder-f629b3f5f7.bin', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'app.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => f.startsWith('bilder-') ? f : new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dw-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const gespeichert = () => caches.match(e.request, {ignoreSearch: true}).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // Die Seite selbst kommt zuerst aus dem Internet (höchstens 4 Sekunden Geduld), alles andere aus dem Speicher.
  if (e.request.mode === 'navigate') {
    const netz = fetch(e.request.url, {cache: 'no-cache'}).then(r => r.ok ? r : Promise.reject());
    const geduld = new Promise((_, nein) => setTimeout(nein, 4000));
    e.respondWith(Promise.race([netz, geduld]).catch(() => gespeichert().then(hit => hit || netz)));
    return;
  }
  e.respondWith(gespeichert().then(hit => hit || fetch(e.request)));
});
