#!/usr/bin/env sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$SCRIPT_DIR/production-common.sh"

SITE_URL=$(env_value SITE_URL)
ALERT_WEBHOOK_URL=${PYMEX_ALERT_WEBHOOK_URL:-$(env_value PYMEX_ALERT_WEBHOOK_URL)}

notify_failure() {
  message="Pymex: verificación de producción falló en $(hostname) a las $(date -u +%Y-%m-%dT%H:%M:%SZ)."
  echo "$message" >&2
  if [ -n "$ALERT_WEBHOOK_URL" ] && command -v curl >/dev/null 2>&1; then
    escaped=$(printf '%s' "$message" | sed 's/\\/\\\\/g; s/"/\\"/g')
    curl -fsS -m 10 -H 'Content-Type: application/json' \
      -d "{\"text\":\"$escaped\"}" "$ALERT_WEBHOOK_URL" >/dev/null 2>&1 || true
  fi
}

trap 'notify_failure' 0

for service in db api web cloudflared
do
  if ! compose ps --status running --services | grep -qx "$service"; then
    echo "ERROR: el servicio $service no está ejecutándose." >&2
    exit 1
  fi
done

compose exec -T api node -e \
  "fetch('http://127.0.0.1:8787/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
compose exec -T web wget -qO- http://127.0.0.1/ >/dev/null

if [ -n "$SITE_URL" ] && command -v curl >/dev/null 2>&1; then
  curl -fsS -m 20 "${SITE_URL%/}/backend/health" | grep -q '"ok":true'
fi

trap - 0
echo "Producción saludable: servicios internos y endpoint público disponibles."
