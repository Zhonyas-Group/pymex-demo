import { withMaintenance } from './db.js';
import { encryptTenantJson, tenantBlindIndex } from './tenant-crypto.js';

interface PendingContact {
  entidad: 'cliente' | 'proveedor';
  id: string | number;
  empresa_id: string | number;
  datos: Record<string, unknown>;
}

export async function backfillTenantContactEncryption(): Promise<number> {
  let processed = 0;
  while (true) {
    const batch = await withMaintenance(async (client) => (
      await client.query<PendingContact>('select * from public.contactos_pendientes_cifrado($1)', [200])
    ).rows);
    if (batch.length === 0) break;

    await withMaintenance(async (client) => {
      await client.query('begin');
      try {
        for (const row of batch) {
          const empresaId = Number(row.empresa_id);
          const encrypted = encryptTenantJson(empresaId, row.entidad, row.datos);
          const primaryHash = row.entidad === 'cliente'
            ? tenantBlindIndex(empresaId, 'cliente:rnc', row.datos.rnc)
            : tenantBlindIndex(empresaId, 'proveedor:telefono', row.datos.telefono);
          const secondaryHash = row.entidad === 'cliente'
            ? tenantBlindIndex(empresaId, 'cliente:telefono', row.datos.telefono)
            : tenantBlindIndex(empresaId, 'proveedor:correo', row.datos.correo);
          await client.query(
            'select public.guardar_contacto_cifrado($1,$2,$3,$4,$5)',
            [row.entidad, row.id, encrypted, primaryHash, secondaryHash]
          );
          processed++;
        }
        await client.query('commit');
      } catch (error) {
        await client.query('rollback').catch(() => {});
        throw error;
      }
    });
  }

  while (true) {
    const batch = await withMaintenance(async (client) => (
      await client.query<{ entidad: 'cliente' | 'proveedor'; id: string | number }>(
        'select * from public.contactos_pendientes_depuracion($1)', [200]
      )
    ).rows);
    if (batch.length === 0) return processed;
    await withMaintenance(async (client) => {
      await client.query('begin');
      try {
        for (const row of batch) await client.query('select public.depurar_contacto_legible($1,$2)', [row.entidad,row.id]);
        await client.query('commit');
      } catch (error) {
        await client.query('rollback').catch(() => {});
        throw error;
      }
    });
  }
}
