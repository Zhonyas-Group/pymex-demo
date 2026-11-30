#!/usr/bin/env sh
set -eu

PROJECT_DIR=${PYMEX_PROJECT_DIR:-$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)}
ENV_FILE=${PYMEX_ENV_FILE:-"$PROJECT_DIR/docker/supabase/.env"}
COMPOSE_BASE="$PROJECT_DIR/docker-compose.yml"
COMPOSE_PRODUCTION="$PROJECT_DIR/docker-compose.production.yml"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: falta $ENV_FILE" >&2
  exit 1
fi

compose() {
  # Git Bash convierte rutas POSIX en argumentos de Windows. Las rutas locales
  # del proyecto sí deben convertirse, pero /workspace pertenece al contenedor.
  MSYS2_ARG_CONV_EXCL="${MSYS2_ARG_CONV_EXCL:+$MSYS2_ARG_CONV_EXCL;}/workspace" docker compose \
    --env-file "$ENV_FILE" \
    -f "$COMPOSE_BASE" \
    -f "$COMPOSE_PRODUCTION" \
    "$@"
}

env_value() {
  key="$1"
  value=$(sed -n "s/^${key}=//p" "$ENV_FILE" | tail -n 1)
  printf '%s' "$value"
}

POSTGRES_DB_NAME=$(env_value POSTGRES_DB)
POSTGRES_DB_NAME=${POSTGRES_DB_NAME:-postgres}
