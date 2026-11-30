#!/usr/bin/env sh
set -eu

psql \
  --set=ON_ERROR_STOP=1 \
  --set=app_password="$POSTGRES_PASSWORD" \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  --file /workspace/docker/postgres/bootstrap.sql
