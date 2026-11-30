// Fotos y logos subidos en el demo: viven en IndexedDB del navegador. El
// service worker (public/demo-sw.js) lee esta misma base para servirlas a <img>.
import type { DemoFileStore } from '../runtime/shims/storage';

export const DB_ARCHIVOS = 'pymex-demo-archivos';
const STORE = 'archivos';

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_ARCHIVOS, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function transaccion<T>(modo: IDBTransactionMode, operacion: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = operacion(db.transaction(STORE, modo).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export const almacenArchivosNavegador: DemoFileStore = {
  async put(path, bytes, contentType) {
    await transaccion('readwrite', (store) => store.put({ bytes, contentType }, path));
  },
  async get(path) {
    const valor = await transaccion<{ bytes: Uint8Array; contentType: string } | undefined>('readonly', (store) => store.get(path));
    return valor ?? null;
  },
};
