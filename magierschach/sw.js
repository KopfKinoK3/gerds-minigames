/* Magierschach: Offline-Speicher für die Web-App (0.10.0, Duke Jera 14.12.: Weg 1, Spiel aufs iPhone).
   Läuft nur über https oder localhost. Neue Version = neuer Cache-Name, alte Caches räumt der Browser beim Aktivieren weg. */
var VERSION = 'magierschach-0.15.0';
var DATEIEN = ['./Magierschach.html', './manifest.webmanifest', './modelle.js?v=0.15.0', './arena3d.js?v=0.15.0', './figuren.js?v=0.15.0',
  './magierschach-regeln.js?v=0.15.0', './magierschach-partie.js?v=0.15.0', './kalle-texte.js?v=0.15.0', './hackercode.js?v=0.15.0', './hacker.js?v=0.15.0', './bilder/kalle.png',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(DATEIEN); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (alle) { return Promise.all(alle.filter(function (k) { return k.indexOf('magierschach-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* Seite: erst Netz (neue Version kommt sofort), sonst Cache. Skripte und Bilder: erst Cache, die ?v= im Namen sorgt für Frische. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var seite = e.request.mode === 'navigate';
  if (seite) {
    e.respondWith(fetch(e.request).then(function (r) { var k = r.clone(); caches.open(VERSION).then(function (c) { c.put('./Magierschach.html', k); }); return r; })
      .catch(function () { return caches.match('./Magierschach.html'); }));
  } else {
    e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); }));
  }
});
