#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$SCRIPT_DIR/production-common.sh"

compose up -d db --wait

compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d "$POSTGRES_DB_NAME" <<'SQL'
create table if not exists public.pymex_schema_migrations (
  version text primary key,
  checksum text not null,
  aplicado_en timestamptz not null default now()
);
revoke all on table public.pymex_schema_migrations from anon, authenticated;
SQL

found=false
for migration_path in "$PROJECT_DIR"/docker/postgres/migrations/[0-9][0-9][0-9]_*.sql
do
  [ -f "$migration_path" ] || continue
  found=true
  migration_name=$(basename "$migration_path")
  case "$migration_name" in
    [0-9][0-9][0-9]_[a-z0-9_]*.sql) ;;
    *) echo "ERROR: nombre de migración inválido: $migration_name" >&2; exit 1 ;;
  esac

  migration_checksum=$(sha256sum "$migration_path" | awk '{print $1}')
  applied_checksum=$(compose exec -T db psql -X -A -t -v ON_ERROR_STOP=1 \
    -U postgres -d "$POSTGRES_DB_NAME" \
    -c "select checksum from public.pymex_schema_migrations where version = '$migration_name'" | tr -d '[:space:]')

  if [ -n "$applied_checksum" ]; then
    if [ "$applied_checksum" != "$migration_checksum" ]; then
      echo "ERROR: $migration_name cambió después de aplicarse; crea una migración nueva." >&2
      exit 1
    fi
    echo "Migración ya aplicada: $migration_name"
    continue
  fi

  container_path="/workspace/docker/postgres/migrations/$migration_name"
  echo "Aplicando migración: $migration_name"
  compose exec -T db psql -X -v ON_ERROR_STOP=1 -1 -U postgres -d "$POSTGRES_DB_NAME" \
    -f "$container_path" \
    -c "insert into public.pymex_schema_migrations(version, checksum) values ('$migration_name', '$migration_checksum')"
done

if [ "$found" != true ]; then
  echo "ERROR: no se encontraron migraciones numeradas." >&2
  exit 1
fi

compose exec -T db psql -X -v ON_ERROR_STOP=1 -U postgres -d "$POSTGRES_DB_NAME" \
  -f /workspace/docker/postgres/finalize-permissions.sql

echo "Migraciones verificadas correctamente."
