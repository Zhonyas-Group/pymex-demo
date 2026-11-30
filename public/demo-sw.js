// Service worker del demo de Pymex: sirve a las etiquetas <img> las fotos y
// logos que el backend del demo guardó en IndexedDB (en producción las sirve
// el VPS en /backend/api/storage/local/...).
const DB_ARCHIVOS = 'pymex-demo-archivos';
const STORE = 'archivos';
const MARCA = '/backend/api/storage/local/';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

function leer(path) {
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_ARCHIVOS, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const get = db.transaction(STORE, 'readonly').objectStore(STORE).get(path);
        get.onsuccess = () => { resolve(get.result ?? null); db.close(); };
        get.onerror = () => { resolve(null); db.close(); };
      } catch {
        resolve(null);
        db.close();
      }
    };
  });
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const indice = url.pathname.indexOf(MARCA);
  if (url.origin !== self.location.origin || indice === -1 || event.request.method !== 'GET') return;
  const path = decodeURIComponent(url.pathname.slice(indice + MARCA.length));
  event.respondWith(
    leer(path).then((archivo) => archivo
      ? new Response(archivo.bytes, { headers: { 'Content-Type': archivo.contentType, 'Cache-Control': 'no-cache' } })
      : new Response('Archivo no encontrado', { status: 404 }))
  );
});
