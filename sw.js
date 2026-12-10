/* Flúo sin internet: la cáscara se guarda al instalar; el resto (PDF, apps, presentaciones) se guarda la primera vez que lo abrís. */
const VERSION = 'fluo-202612100127';
const CASCARA = [
  './', 'index.html', 'manifest.webmanifest', 'css/fuentes.css', 'css/fluo.css', 'css/ilus.css', 'icons/fluo-icons.svg', 'icons/icono.svg', 'icons/icono-192.png',
  'js/app.js', 'js/util.js', 'js/store.js', 'js/catalogo.js', 'js/campus.js', 'js/mascota.js', 'js/temas.js', 'js/cursada.js', 'js/reloj.js', 'js/sonido.js', 'js/dxf.js',
  'js/vistas/hoy.js', 'js/vistas/agenda.js', 'js/vistas/foco.js', 'js/vistas/materias.js', 'js/vistas/taller.js', 'js/vistas/nueva.js', 'js/vistas/ajustes.js',
  'fonts/Bricolage-latin-normal.woff2', 'fonts/Figtree-latin-normal.woff2', 'fonts/Caveat-latin-normal.woff2',
  'img/stk/idea.webp', 'img/stk/repaso.webp', 'img/stk/tiempo.webp', 'img/stk/logro.webp', 'img/stk/practica.webp', 'img/stk/ejemplo.webp', 'img/stk/aplauso.webp', 'img/stk/racha.webp',
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CASCARA)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k.startsWith('fluo-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* las páginas (portada, entrenadores, apps): primero internet, así nunca se ve una versión vieja; sin red, la copia guardada */
/* el resto (css, js, fuentes, PDF): primero la copia guardada y por detrás se actualiza; si no hay red ni copia, la portada */
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate' || r.destination === 'document' || r.destination === 'iframe') {
    e.respondWith(caches.open(VERSION).then(c => fetch(r, { cache: 'no-cache' })
      .then(res => { if (res.ok && res.type === 'basic') c.put(r, res.clone()); return res; })
      .catch(async () => (await c.match(r, { ignoreSearch: true })) || c.match('index.html'))));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {
    const guardada = await c.match(r, { ignoreSearch: true });
    const red = fetch(r).then(res => { if (res.ok && res.type === 'basic') c.put(r, res.clone()); return res; }).catch(() => null);
    if (guardada) { e.waitUntil(red); return guardada; }
    return (await red) || (r.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(cs => cs[0] ? cs[0].focus() : self.clients.openWindow('./#/foco')));
});
