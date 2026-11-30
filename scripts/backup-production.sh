#!/usr/bin/env sh
set -eu
umask 077

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$SCRIPT_DIR/production-common.sh"

BACKUP_DIR=${PYMEX_BACKUP_DIR:-$(env_value PYMEX_BACKUP_DIR)}
BACKUP_DIR=${BACKUP_DIR:-"$PROJECT_DIR/backups/production"}
RETENTION_DAYS=${PYMEX_BACKUP_RETENTION_DAYS:-$(env_value PYMEX_BACKUP_RETENTION_DAYS)}
RETENTION_DAYS=${RETENTION_DAYS:-14}

case "$RETENTION_DAYS" in
  ''|*[!0-9]*) echo "ERROR: PYMEX_BACKUP_RETENTION_DAYS debe ser un entero." >&2; exit 1 ;;
esac
if [ "$RETENTION_DAYS" -lt 1 ]; then
  echo "ERROR: la retención debe ser de al menos un día." >&2
  exit 1
fi

case "$BACKUP_DIR" in
  ''|'/'|'/opt'|'/var'|"$PROJECT_DIR")
    echo "ERROR: directorio de respaldo demasiado amplio: $BACKUP_DIR" >&2
    exit 1
    ;;
esac

mkdir -p "$BACKUP_DIR"

# Cada ejecución crea una copia actual, también antes de un despliegue.
timestamp=$(date -u +%Y%m%dT%H%M%SZ)
final_path="$BACKUP_DIR/pymex-$timestamp.dump"
partial_path="$final_path.partial"
images_path="$BACKUP_DIR/pymex-$timestamp.uploads.tar.gz"
images_partial="$images_path.partial"

cleanup() {
  rm -f -- "$partial_path" "$images_partial"
}
trap cleanup EXIT HUP INT TERM

compose exec -T db pg_dump -U postgres -d "$POSTGRES_DB_NAME" -Fc > "$partial_path"

# Verificar que el dump no está vacío (tamaño mínimo razonable para una BD real)
dump_bytes=$(wc -c < "$partial_path")
if [ "$dump_bytes" -lt 4096 ]; then
  echo "ERROR: el respaldo parece vacío o corrupto ($dump_bytes bytes)." >&2
  exit 1
fi

# Verificar que el formato del dump es legible
compose exec -T db pg_restore --list < "$partial_path" >/dev/null
# La primera actualización desde R2 todavía puede ejecutar la API antigua.
# Solo en ese caso el archivo de imágenes está vacío (R2 no tiene imágenes).
if compose exec -T api test -d /app/uploads; then
  compose exec -T api tar -czf - -C /app/uploads --exclude='.*.tmp' . > "$images_partial"
else
  # No ocultar un fallo de acceso en una API que ya usa almacenamiento local.
  compose exec -T api node -e 'if (process.env.STORAGE_DIR) process.exit(1)'
  tar -czf "$images_partial" --files-from /dev/null
fi
tar -tzf "$images_partial" >/dev/null
mv -- "$images_partial" "$images_path"
# El dump publicado marca que el par terminó de verificarse.
mv -- "$partial_path" "$final_path"
trap - EXIT HUP INT TERM

find "$BACKUP_DIR" -type f \( -name 'pymex-*.dump' -o -name 'pymex-*.uploads.tar.gz' \) -mtime "+$RETENTION_DAYS" -delete
echo "Respaldo verificado: $final_path + $images_path"

# PROD-H3: sincronizar a R2 si rclone está disponible y PYMEX_R2_BACKUP_REMOTE está configurado
# Ejemplo de valor: r2:mi-bucket/pymex-backups (configurar rclone con las credenciales de R2 antes)
if command -v rclone >/dev/null 2>&1 && [ -n "${PYMEX_R2_BACKUP_REMOTE:-}" ]; then
  rclone copy "$final_path" "$PYMEX_R2_BACKUP_REMOTE/" --transfers=1 --no-traverse
  rclone copy "$images_path" "$PYMEX_R2_BACKUP_REMOTE/" --transfers=1 --no-traverse
  echo "Sincronizado a R2: $PYMEX_R2_BACKUP_REMOTE"
fi
