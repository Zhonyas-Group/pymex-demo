import express, { Router } from 'express';
import { withTx } from '../db.js';
import { asyncHandler } from '../helpers.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { saveImage, storagePublicBaseUrl } from '../storage.js';
import { randomUUID } from 'node:crypto';

const router = Router();

// Solo fotos reales — el flujo de subida (src/utils/storage.ts::comprimirImagen)
// siempre recomprime a jpg/png antes de subir, así que cualquier otro
// content-type es o un cliente roto o alguien probando a alojar contenido
// arbitrario (p. ej. HTML) detrás del dominio público del bucket.
const CONTENT_TYPES_PERMITIDOS = new Set(['image/jpeg', 'image/png']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

// Permisos temporales de un solo uso; los archivos se guardan en disco.
const localUploads = new Map<string, { path: string; contentType: string; size: number; expiresAt: number }>();

router.put(
  '/local-upload/:token',
  express.raw({ type: ['image/jpeg', 'image/png'], limit: MAX_IMAGE_BYTES }),
  asyncHandler(async (req, res) => {
    const upload = localUploads.get(req.params.token);
    localUploads.delete(req.params.token);
    if (!upload || upload.expiresAt < Date.now()) {
      res.status(403).json({ error: { message: 'La URL de carga expiró.' } });
      return;
    }
    if (req.header('content-type') !== upload.contentType || !Buffer.isBuffer(req.body) || req.body.length !== upload.size) {
      res.status(400).json({ error: { message: 'El archivo recibido no coincide con la carga autorizada.' } });
      return;
    }
    await saveImage(upload.path, req.body, upload.contentType);
    res.status(200).end();
  })
);

/** Autoriza fotos de la empresa propia y logos con permiso empresa.editar. */
router.post(
  '/presign',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { bucket, path, contentType, size } = req.body ?? {};
    if (bucket !== 'productos' && bucket !== 'logos') {
      res.status(400).json({ error: { message: 'Bucket inválido.' } });
      return;
    }
    if (!CONTENT_TYPES_PERMITIDOS.has(contentType)) {
      res.status(400).json({ error: { message: 'Tipo de archivo no permitido. Solo JPEG o PNG.' } });
      return;
    }
    const imageSize = Number(size);
    if (!Number.isInteger(imageSize) || imageSize <= 0 || imageSize > MAX_IMAGE_BYTES) {
      res.status(400).json({ error: { message: 'La imagen debe pesar como máximo 5 MB.' } });
      return;
    }
    const extension = contentType === 'image/png' ? 'png' : 'jpg';
    const nombreArchivo = `${bucket === 'logos' ? 'logo' : 'producto'}-${randomUUID()}.${extension}`;
    let objectPath = nombreArchivo;

    if (bucket === 'logos') {
      const empresaId = Number(String(path).split('/')[0]);
      if (!Number.isSafeInteger(empresaId) || empresaId <= 0) {
        res.status(400).json({ error: { message: 'Empresa inválida.' } });
        return;
      }
      const autorizado = await withTx('authenticated', req.userId!, async (client) => {
        const { rows } = await client.query('select public.tiene_permiso($1, $2) as ok', [empresaId, 'empresa.editar']);
        return Boolean(rows[0]?.ok);
      });
      if (!autorizado || !Number.isFinite(empresaId)) {
        res.status(403).json({ error: { code: 'unauthorized', message: 'No tienes permiso para subir esta imagen.' } });
        return;
      }
      objectPath = `${empresaId}/${nombreArchivo}`;
    } else {
      const empresaId = await withTx('authenticated', req.userId!, async (client) => {
        const { rows } = await client.query(
          `select mi_empresa_id() as empresa_id,
                  public.tiene_permiso(mi_empresa_id(), 'productos.crear')
                    or public.tiene_permiso(mi_empresa_id(), 'productos.editar') as ok`
        );
        return rows[0]?.ok ? Number(rows[0].empresa_id) : null;
      });
      if (empresaId == null) {
        res.status(403).json({ error: { code: 'unauthorized', message: 'No tienes permiso para subir esta imagen.' } });
        return;
      }
      objectPath = `${empresaId}/${nombreArchivo}`;
    }

    for (const [key, value] of localUploads) {
      if (value.expiresAt < Date.now()) localUploads.delete(key);
    }
    if (localUploads.size >= 10000) {
      res.status(503).json({ error: { message: 'Intenta subir la imagen más tarde.' } });
      return;
    }
    const token = randomUUID();
    const localPath = bucket + '/' + objectPath;
    localUploads.set(token, { path: localPath, contentType, size: imageSize, expiresAt: Date.now() + 60_000 });
    // Base explícita: no depende de Host ni de encabezados del proxy.
    res.json({
      uploadUrl: storagePublicBaseUrl + '/api/storage/local-upload/' + token,
      publicUrl: storagePublicBaseUrl + '/api/storage/local/' + localPath,
    });
  })
);

export default router;
