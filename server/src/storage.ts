import { mkdir, writeFile, rename, unlink, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';

export const storageDirectory = resolve(process.env.STORAGE_DIR ?? 'uploads');
export const storagePublicBaseUrl = (process.env.STORAGE_PUBLIC_BASE_URL ?? 'http://localhost:8787').replace(/\/$/, '');

const publicBase = new URL(storagePublicBaseUrl);
if (!['https:', 'http:'].includes(publicBase.protocol) || publicBase.search || publicBase.hash || publicBase.username || publicBase.password) {
  throw new Error('STORAGE_PUBLIC_BASE_URL debe ser una URL HTTP(S) sin credenciales, query ni fragmento.');
}
if (process.env.NODE_ENV === 'production' && !process.env.STORAGE_PUBLIC_BASE_URL) {
  throw new Error('Configura STORAGE_PUBLIC_BASE_URL con la URL pública de la API.');
}

export async function checkStorageHealth(): Promise<void> {
  await mkdir(storageDirectory, { recursive: true });
  await access(storageDirectory, constants.R_OK | constants.W_OK);
}

export async function saveImage(path: string, body: Buffer, contentType: string): Promise<void> {
  if (!/^(productos|logos)\/[1-9]\d*\/[a-zA-Z0-9_-]+\.(png|jpg)$/.test(path)) {
    throw new Error('Ruta de imagen inválida.');
  }
  const png = body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpeg = body.length >= 3 && body[0] === 255 && body[1] === 216 && body[2] === 255;
  if (contentType === 'image/png' ? !png : contentType !== 'image/jpeg' || !jpeg) {
    throw Object.assign(new Error('El contenido no corresponde a una imagen JPEG o PNG.'), { status: 400 });
  }
  const destination = resolve(storageDirectory, path);
  await mkdir(dirname(destination), { recursive: true });
  const temporary = resolve(dirname(destination), `.${randomUUID()}.tmp`);
  try {
    await writeFile(temporary, body, { flag: 'wx', mode: 0o600 });
    await rename(temporary, destination);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}
