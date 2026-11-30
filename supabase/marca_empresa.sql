-- ============================================================================
-- Fase 1 SaaS · Logo por empresa
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql, multiempresa_triggers.sql y
-- multiempresa_rls.sql. Es IDEMPOTENTE.
--
-- Cada empresa puede subir su propio logo (se usa en la navegación del panel,
-- el PDF de cotización y el ticket térmico). El login NO lo usa: se renderiza
-- antes de saber a qué empresa pertenece quien entra, así que sigue mostrando
-- una marca neutra (ver src/views/LoginView.tsx).
--
-- NO crea nada en el esquema `storage`: los archivos (logos y fotos de
-- producto) viven en Cloudflare R2, no en Supabase Storage — no hay servicio
-- Storage-API corriendo en esta arquitectura (ver docker/README.md). La
-- autorización que antes vivía en políticas RLS sobre `storage.objects`
-- (bucket `logos`, carpeta `{empresa_id}/...`) se reimplementa en
-- `server/routes/storage.ts`, reutilizando la misma `tiene_permiso()` de
-- abajo antes de emitir una URL firmada de subida a R2.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Columna logo_url en empresas.
-- ----------------------------------------------------------------------------
alter table empresas add column if not exists logo_url text;


-- ----------------------------------------------------------------------------
-- 2) Nuevo permiso: 'empresa.editar' (catálogo completo en src/permissions.ts).
--    No requiere ninguna tabla nueva: `tiene_permiso()` ya evalúa cualquier
--    clave contra `empresa_miembros.permisos` (o `rol = 'dueño'`).
-- ----------------------------------------------------------------------------
-- (sin objetos SQL propios — la clave 'empresa.editar' se usa directamente
-- abajo, en las políticas.)


-- ----------------------------------------------------------------------------
-- 3) Los miembros de una empresa pueden actualizar SU PROPIA fila en
--    `empresas` (hoy solo tenían `select`). Escrito para que además de
--    logo_url pueda cubrir otros campos de "configuración de empresa" a
--    futuro sin tocar la política de nuevo.
-- ----------------------------------------------------------------------------
drop policy if exists "empresas_update_mi_empresa" on empresas;
create policy "empresas_update_mi_empresa" on empresas for update to authenticated
  using (public.tiene_permiso(id, 'empresa.editar'))
  with check (public.tiene_permiso(id, 'empresa.editar'));
