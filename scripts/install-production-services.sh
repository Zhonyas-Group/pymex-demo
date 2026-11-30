#!/usr/bin/env sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
  echo "Ejecuta este instalador con sudo." >&2
  exit 1
fi

PROJECT_DIR=${PYMEX_PROJECT_DIR:-$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)}
SERVICE_USER=${PYMEX_SERVICE_USER:-${SUDO_USER:-}}

case "$PROJECT_DIR" in
  *[!A-Za-z0-9_./-]*) echo "ERROR: la ruta del proyecto contiene caracteres no compatibles." >&2; exit 1 ;;
esac
case "$SERVICE_USER" in
  ''|*[!A-Za-z0-9_-]*) echo "ERROR: define PYMEX_SERVICE_USER con el usuario del servidor." >&2; exit 1 ;;
esac
if ! id "$SERVICE_USER" >/dev/null 2>&1; then
  echo "ERROR: el usuario $SERVICE_USER no existe." >&2
  exit 1
fi
if ! id -nG "$SERVICE_USER" | tr ' ' '\n' | grep -qx docker; then
  echo "ERROR: agrega $SERVICE_USER al grupo docker antes de instalar los servicios." >&2
  exit 1
fi

ENV_FILE="$PROJECT_DIR/docker/supabase/.env"
if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: falta $ENV_FILE" >&2
  exit 1
fi
BACKUP_DIR=$(sed -n 's/^PYMEX_BACKUP_DIR=//p' "$ENV_FILE" | tail -n 1)
BACKUP_DIR=${BACKUP_DIR:-/opt/pymex-backups}
case "$BACKUP_DIR" in
  ''|'/'|'/opt'|'/var'|"$PROJECT_DIR") echo "ERROR: directorio de respaldo demasiado amplio." >&2; exit 1 ;;
esac
mkdir -p "$BACKUP_DIR"
chown "$SERVICE_USER":"$SERVICE_USER" "$BACKUP_DIR"
chmod 0700 "$BACKUP_DIR"

render_unit() {
  source_file="$1"
  target_file="$2"
  sed \
    -e "s|@PROJECT_DIR@|$PROJECT_DIR|g" \
    -e "s|@SERVICE_USER@|$SERVICE_USER|g" \
    "$source_file" > "$target_file"
  chmod 0644 "$target_file"
}

render_unit "$PROJECT_DIR/deploy/systemd/pymex-backup.service" /etc/systemd/system/pymex-backup.service
render_unit "$PROJECT_DIR/deploy/systemd/pymex-backup.timer" /etc/systemd/system/pymex-backup.timer
render_unit "$PROJECT_DIR/deploy/systemd/pymex-monitor.service" /etc/systemd/system/pymex-monitor.service
render_unit "$PROJECT_DIR/deploy/systemd/pymex-monitor.timer" /etc/systemd/system/pymex-monitor.timer

systemctl daemon-reload
systemctl enable --now pymex-backup.timer pymex-monitor.timer
echo "Respaldo diario y monitoreo cada cinco minutos instalados."
