#!/usr/bin/env sh
# Sube el último dump local a Cloudflare R2 para retención remota.
# Prerequisito: rclone instalado y configurado con un remote llamado "r2" que
# apunte al bucket de backups. Ver PRODUCTION.md para instrucciones.
#
# Uso típico: agregar como cron diario después de backup-production.sh.
#   0 3 * * * sh /opt/pymex/scripts/sync-backup-r2.sh >> /var/log/pymex-sync.log 2>&1
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$SCRIPT_DIR/production-common.sh"

BACKUP_DIR=${PYMEX_BACKUP_DIR:-"$PROJECT_DIR/backups/production"}
R2_REMOTE=${PYMEX_R2_BACKUP_REMOTE:-"r2:pymex-backups"}

if ! command -v rclone >/dev/null 2>&1; then
  echo "ERROR: rclone no está instalado. Ver https://rclone.org/install/" >&2
  exit 1
fi

latest=$(ls -t "$BACKUP_DIR"/pymex-*.dump 2>/dev/null | head -1 || true)
if [ -z "$latest" ]; then
  echo "ERROR: no hay dumps en $BACKUP_DIR" >&2
  exit 1
fi

echo "Subiendo $(basename "$latest") a $R2_REMOTE..."
rclone copy "$latest" "$R2_REMOTE/" --progress
echo "Sincronización completada: $R2_REMOTE/$(basename "$latest")"
