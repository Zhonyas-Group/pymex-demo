#!/usr/bin/env bash
set -euo pipefail

# Carga el esquema de negocio del proyecto (supabase/*.sql) DESPUÉS de que la
# el bootstrap de PostgreSQL haya creado el esquema auth, los roles de RLS y
# auth.uid(). Mismo orden
# documentado en CLAUDE.md ("SQL migration order") — mantener ambos en sync si
# se agrega un nuevo archivo .sql al proyecto.
#
# storage.sql se SALTA a propósito: creaba el bucket `flores` y políticas
# sobre storage.objects, esquema que no existe en esta arquitectura (los
# archivos viven en el volumen uploads del VPS, no en Supabase Storage — no corre
# Storage-API). marca_empresa.sql ya viene recortado en el propio repo (sin
# la parte de storage.buckets/storage.objects del bucket `logos`) — ver la
# nota al inicio de ese archivo.
#
# reservas.sql corre DESPUÉS de multiempresa_rls.sql, no en su posición
# histórica (justo después de entradas_sin_proveedor.sql): el archivo fue
# reescrito in-place para ser multi-tenant (usa empresa_id/tiene_permiso()),
# así que sobre una base fresca solo hace falta ejecutarlo UNA vez, ya en su
# versión actual — ver el encabezado de reservas.sql/multiempresa_schema.sql,
# que documentan esta misma dependencia.

SQL_DIR=/workspace/supabase

run_sql() {
  psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f "$1"
}

psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" <<'SQL'
create table if not exists public.pymex_schema_migrations (
  version text primary key,
  checksum text not null,
  aplicado_en timestamptz not null default now()
);
SQL

run_migration() {
  migration_path="$1"
  migration_name=$(basename "$migration_path")
  case "$migration_name" in
    [0-9][0-9][0-9]_[a-z0-9_]*.sql) ;;
    *) echo "ERROR: nombre de migración inválido: $migration_name" >&2; exit 1 ;;
  esac
  migration_checksum=$(sha256sum "$migration_path" | awk '{print $1}')
  applied_checksum=$(psql -X -A -t -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    -c "select checksum from public.pymex_schema_migrations where version = '$migration_name'" | tr -d '[:space:]')

  if [ -n "$applied_checksum" ]; then
    if [ "$applied_checksum" != "$migration_checksum" ]; then
      echo "ERROR: ${migration_name} fue modificada después de aplicarse." >&2
      exit 1
    fi
    echo "==> postgres/migrations/${migration_name} (ya aplicada)"
    return
  fi

  echo "==> postgres/migrations/${migration_name}"
  psql -X -v ON_ERROR_STOP=1 -1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" \
    -f "$migration_path" \
    -c "insert into public.pymex_schema_migrations(version, checksum) values ('$migration_name', '$migration_checksum')"
}

for f in \
  schema.sql \
  rls_policies.sql \
  codigos_automaticos.sql \
  entradas_sin_proveedor.sql \
  multiempresa_schema.sql \
  multiempresa_triggers.sql \
  multiempresa_rls.sql \
  reservas.sql \
  marca_empresa.sql \
  tema_empresa.sql \
  facturacion.sql \
  vitrina_publica.sql \
  tipos_producto.sql \
  pagos_factura.sql \
  citas.sql \
  integridad_operativa.sql
do
  echo "==> ${f}"
  run_sql "${SQL_DIR}/${f}"
done

# Migraciones propias del backend PostgreSQL. Se mantienen fuera de
# supabase/ porque no dependen de servicios Supabase; solo usan PostgreSQL.
for migration_path in /workspace/docker/postgres/migrations/[0-9][0-9][0-9]_*.sql
do
  run_migration "$migration_path"
done

run_sql "/workspace/docker/postgres/finalize-permissions.sql"
