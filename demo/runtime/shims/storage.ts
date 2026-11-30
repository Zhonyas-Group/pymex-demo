// Reemplazo de server/src/storage.ts. En producción las fotos se escriben en
// el volumen del VPS; en el demo se guardan en IndexedDB del navegador (o en
// memoria durante las pruebas en Node) y las sirve el service worker.
import { Buffer } from 'buffer';

export interface DemoFileStore {
  put(path: string, bytes: Uint8Array, contentType: string): Promise<void>;
  get(path: string): Promise<{ bytes: Uint8Array; contentType: string } | null>;
}

const memory = new Map<string, { bytes: Uint8Array; contentType: string }>();
const memoryStore: DemoFileStore = {
  async put(path, bytes, contentType) { memory.set(path, { bytes, contentType }); },
  async get(path) { return memory.get(path) ?? null; },
};

let fileStore: DemoFileStore = memoryStore;

export function setDemoFileStore(store: DemoFileStore): void {
  fileStore = store;
}

export function getDemoFileStore(): DemoFileStore {
  return fileStore;
}

export const storageDirectory = 'demo';
export const storagePublicBaseUrl = String(
  (globalThis as any).process?.env?.STORAGE_PUBLIC_BASE_URL ?? 'http://localhost:3000/backend'
).replace(/\/$/, '');

export async function checkStorageHealth(): Promise<void> {}

export async function saveImage(path: string, body: Buffer, contentType: string): Promise<void> {
  if (!/^(productos|logos)\/[1-9]\d*\/[a-zA-Z0-9_-]+\.(png|jpg)$/.test(path)) {
    throw new Error('Ruta de imagen inválida.');
  }
  const png = body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = body.length >= 3 && body[0] === 255 && body[1] === 216 && body[2] === 255;
  if (contentType === 'image/png' ? !png : contentType !== 'image/jpeg' || !jpeg) {
    throw Object.assign(new Error('El contenido no corresponde a una imagen JPEG o PNG.'), { status: 400 });
  }
  await fileStore.put(path, new Uint8Array(body), contentType);
}
