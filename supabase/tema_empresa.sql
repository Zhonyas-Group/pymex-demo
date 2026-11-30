-- ============================================================================
-- Tema visual por empresa
-- ----------------------------------------------------------------------------
-- Ejecutar después de marca_empresa.sql. Es idempotente y reutiliza la política
-- empresas_update_mi_empresa, protegida por el permiso empresa.editar.
-- ============================================================================

alter table empresas add column if not exists tema jsonb;

alter table empresas drop constraint if exists empresas_tema_valido;
alter table empresas add constraint empresas_tema_valido check (
  tema is null or (
    jsonb_typeof(tema) = 'object'
    and tema ?& array['primary', 'secondary', 'background']
    and tema->>'primary' ~ '^#[0-9A-Fa-f]{6}$'
    and tema->>'secondary' ~ '^#[0-9A-Fa-f]{6}$'
    and tema->>'background' ~ '^#[0-9A-Fa-f]{6}$'
  )
);

