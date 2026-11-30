#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$SCRIPT_DIR/production-common.sh"

# Guardar SHA actual para poder revertir git si el deploy falla.
PREV_SHA=""
if [ -d "$PROJECT_DIR/.git" ]; then
  PREV_SHA=$(git -C "$PROJECT_DIR" rev-parse HEAD)
fi

rollback() {
  echo "ERROR durante el deploy. Iniciando rollback..." >&2
  if [ -n "$PREV_SHA" ]; then
    git -C "$PROJECT_DIR" reset --hard "$PREV_SHA" || true
  fi
  compose up -d --build || true
  echo "Rollback completado. Verifica el estado con: compose ps" >&2
}
trap rollback ERR

echo "1/5 Creando respaldo previo..."
sh "$SCRIPT_DIR/backup-production.sh"
BACKUP_PATH=$(ls -t "${PYMEX_BACKUP_DIR:-$PROJECT_DIR/backups/production}"/pymex-*.dump 2>/dev/null | head -1 || true)
[ -n "$BACKUP_PATH" ] && echo "  Respaldo en: $BACKUP_PATH"

if [ "${PYMEX_SKIP_GIT_PULL:-false}" != "true" ] && [ -d "$PROJECT_DIR/.git" ]; then
  echo "2/5 Descargando cambios..."
  git -C "$PROJECT_DIR" pull --ff-only
else
  echo "2/5 Descarga omitida; se usará el código presente."
fi

echo "3/5 Aplicando migraciones pendientes..."
sh "$SCRIPT_DIR/migrate-production.sh"

echo "4/5 Reconstruyendo servicios..."
compose up -d --build --wait

echo "5/5 Verificando despliegue..."
sh "$SCRIPT_DIR/check-production.sh"

trap - ERR
echo "Actualización de Pymex completada."
