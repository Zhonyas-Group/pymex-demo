/** Fotos y logos públicos guardados en el volumen persistente del VPS. */

import { getAccessToken } from '../authClient';

const API_URL = import.meta.env.VITE_API_URL as string | undefined;

type Bucket = 'productos' | 'logos';

/** Genera un nombre de archivo único y seguro (sin depender del nombre original). */
function nombreUnico(prefijo: string, extension: string): string {
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${prefijo}-${uuid}.${extension}`;
}

async function subirImagenPublica(bucket: Bucket, ruta: string, file: Blob): Promise<string> {
  if (!API_URL) {
    throw new Error('El almacenamiento no está configurado. Falta VITE_API_URL.');
  }
  const token = getAccessToken();
  const contentType = file.type || 'image/jpeg';

  const presignRes = await fetch(`${API_URL}/api/storage/presign`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ bucket, path: ruta, contentType, size: file.size }),
  });

  if (!presignRes.ok) {
    const body = await presignRes.json().catch(() => ({}));
    if (body?.error?.code === 'unauthorized' || presignRes.status === 403) {
      throw new Error('No tienes permiso para subir esta imagen. Inicia sesión con una cuenta autorizada e inténtalo de nuevo.');
    }
    if (body?.error?.code === 'storage_not_configured') {
      throw new Error('El almacenamiento de imágenes todavía no está configurado.');
    }
    throw new Error('No se pudo subir la imagen. Revisa tu conexión e inténtalo de nuevo.');
  }

  const { uploadUrl, publicUrl } = await presignRes.json();

  const putRes = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': contentType }, body: file });
  if (!putRes.ok) {
    throw new Error('No se pudo subir la imagen. Revisa tu conexión e inténtalo de nuevo.');
  }
  if (!publicUrl) {
    throw new Error('El almacenamiento no devolvió una URL de imagen válida.');
  }
  return publicUrl as string;
}

/**
 * Sube la foto de un producto del inventario y devuelve su URL pública.
 * Lanza un error con mensaje claro si la subida falla (sin sesión, red, etc.).
 */
export async function uploadProductoImagen(file: Blob): Promise<string> {
  const extension = file.type === 'image/png' ? 'png' : 'jpg';
  return subirImagenPublica('productos', nombreUnico('producto', extension), file);
}

/**
 * Sube el logo de una empresa (en su propia carpeta, `{empresaId}/logo-*`) y
 * devuelve su URL pública. El servidor exige el permiso 'empresa.editar'
 * sobre esa empresa antes de firmar la URL de subida.
 */
export async function uploadLogoEmpresa(file: Blob, empresaId: number): Promise<string> {
  const extension = file.type === 'image/png' ? 'png' : 'jpg';
  return subirImagenPublica('logos', `${empresaId}/${nombreUnico('logo', extension)}`, file);
}

// ============================================================================
// Compresión de imágenes antes de subirlas: redimensiona y recomprime a JPEG
// para acelerar la carga desde el móvil y ocupar menos almacenamiento.
// Compartida por el formulario de productos y el de logo de empresa.
// ============================================================================
const MAX_IMAGE_DIMENSION = 700;
const IMAGE_QUALITY = 0.7;

export function comprimirImagen(file: File, opciones: { preservarTransparencia?: boolean } = {}): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > MAX_IMAGE_DIMENSION) {
          height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
          width = MAX_IMAGE_DIMENSION;
        } else if (height >= width && height > MAX_IMAGE_DIMENSION) {
          width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
          height = MAX_IMAGE_DIMENSION;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const formatoSalida = opciones.preservarTransparencia ? 'image/png' : 'image/jpeg';
        canvas.toBlob(
          blob => {
            if (blob) resolve(blob);
            else reject(new Error('No se pudo procesar la imagen.'));
          },
          formatoSalida,
          IMAGE_QUALITY
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
