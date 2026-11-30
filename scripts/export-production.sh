#!/usr/bin/env sh
set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
OUTPUT_PATH=${1:-"$PROJECT_DIR/pymex-produccion.tar.gz"}

tar \
  --exclude='.git' \
  --exclude='.claude' \
  --exclude='.agents' \
  --exclude='.codex' \
  --exclude='.env' \
  --exclude='.env.old' \
  --exclude='server/.env' \
  --exclude='docker/supabase/.env' \
  --exclude='docker/supabase/.env.old' \
  --exclude='node_modules' \
  --exclude='server/node_modules' \
  --exclude='uploads' \
  --exclude='backups' \
  --exclude='dist' \
  --exclude='*.log' \
  --exclude='pymex-produccion.tar.gz' \
  -czf "$OUTPUT_PATH" \
  -C "$PROJECT_DIR" .

echo "Paquete creado en: $OUTPUT_PATH"
