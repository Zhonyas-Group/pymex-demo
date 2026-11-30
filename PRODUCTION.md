# Instalación de Pymex en un VPS

## Requisitos previos

- VPS Linux de 64 bits con Docker Engine y Docker Compose v2 recientes.
- Un dominio administrado en Cloudflare y un túnel nombrado en Zero Trust.
- Espacio en disco para la base de datos, fotos, logos y sus respaldos.

## 1. Copiar y configurar

Extrae el proyecto en el VPS y entra a su directorio. Después:

```bash
cp docker/supabase/.env.example docker/supabase/.env
sh docker/supabase/generate-keys.sh --update-env
```

Edita `docker/supabase/.env` y completa, como mínimo:

- `SITE_URL`: `https://pymex.zhonyas.com`.
- `TENANT_DATA_MASTER_KEY`: genera una sola vez una clave de 32 bytes con
  `openssl rand -base64 32`. No reutilices `JWT_SECRET` ni una contraseña.
- `CLOUDFLARE_TUNNEL_TOKEN`: token del túnel nombrado, obtenido desde
  Cloudflare Zero Trust. No lo guardes en el repositorio.
- `STORAGE_PUBLIC_BASE_URL`: `https://pymex.zhonyas.com/backend` (por defecto se deriva de `SITE_URL`).

El archivo contiene secretos y no debe copiarse a repositorios ni compartirse.
Conserva además una copia segura de `TENANT_DATA_MASTER_KEY` fuera del VPS:
perderla impide recuperar las copias cifradas, y cambiarla sin un proceso de
rotación hace que el servidor no pueda continuar el cifrado con la misma clave.
En el VPS limita su lectura al usuario de despliegue:

```bash
chmod 600 docker/supabase/.env
```

En Cloudflare Zero Trust, configura el hostname público del túnel:

- Hostname: `pymex.zhonyas.com`.
- Tipo de servicio: `HTTP`.
- URL interna: `web:80`. El stack también fija este origen mediante
  `TUNNEL_URL`, para que el conector no quede sin reglas si el túnel todavía
  no tiene una configuración remota de ingreso.

No agregues una segunda ruta para la API: Nginx recibe `/backend/*` y la
reenvía internamente al contenedor `api`.

## 2. Arrancar producción

```bash
docker compose \
  --env-file docker/supabase/.env \
  -f docker-compose.yml \
  -f docker-compose.production.yml \
  up -d --build --wait
```

Cloudflare termina HTTPS y el contenedor `cloudflared` establece una conexión
saliente cifrada. PostgreSQL, API y frontend no publican puertos al exterior;
el VPS no necesita aceptar conexiones entrantes en 80/443 para Pymex.

En una instalación nueva se ejecutan automáticamente, en orden, el bootstrap
de PostgreSQL, los scripts de negocio y las migraciones numeradas de
`docker/postgres/migrations/`. No hay que pegarlas manualmente.

## 3. Crear el primer superadministrador

```bash
docker compose \
  --env-file docker/supabase/.env \
  -f docker-compose.yml \
  -f docker-compose.production.yml \
  run --rm api node dist/create-user.js admin@dominio.com "CONTRASEÑA_SEGURA"
```

Copia el `id` mostrado y regístralo una sola vez:

```bash
docker compose \
  --env-file docker/supabase/.env \
  -f docker-compose.yml \
  -f docker-compose.production.yml \
  exec db psql -U postgres -d postgres \
  -c "insert into super_administradores(usuario_id) values ('UUID_COPIADO');"
```

Después inicia sesión en `https://pymex.zhonyas.com/super`. Desde ese panel se crean
los demás usuarios, empresas, membresías y contraseñas temporales.

Toda cuenta creada o restaurada desde `/super` recibe una contraseña temporal.
Al iniciar sesión solo podrá reemplazarla; las demás rutas permanecerán
bloqueadas hasta completar el cambio. Si vuelve a olvidarla, debe contactar al
operador para un nuevo restablecimiento. No existe recuperación automática por
correo.

La sesión sobrevive recargas dentro de la misma pestaña mediante
`sessionStorage`, vence según `JWT_EXPIRY` y se elimina al cerrar la pestaña. El
panel avisa cinco minutos antes y permite renovarla explícitamente, pero nunca
más allá de `JWT_MAX_SESSION_SECONDS` desde el inicio de la jornada (ocho horas
por defecto). El token nunca se conserva en `localStorage`.

## Copias de seguridad

El proyecto incluye respaldos verificados con retención configurable. Para
crear uno manualmente:

```bash
sh scripts/backup-production.sh
```

El destino y la retención se controlan con `PYMEX_BACKUP_DIR` y
`PYMEX_BACKUP_RETENTION_DAYS` en `docker/supabase/.env`. El script crea primero
un par de archivos: `pymex-FECHA.dump` y `pymex-FECHA.uploads.tar.gz`.
Valida ambos antes de publicar el dump; conserva y restaura siempre el par.

Para instalar en Ubuntu el respaldo diario y la comprobación de salud cada
cinco minutos:

```bash
sudo env \
  PYMEX_PROJECT_DIR="$(pwd)" \
  PYMEX_SERVICE_USER="$USER" \
  sh scripts/install-production-services.sh
```

Consulta sus ejecuciones con:

```bash
systemctl list-timers 'pymex-*'
journalctl -u pymex-backup.service -u pymex-monitor.service
```

El respaldo local debe sincronizarse además con otro equipo o almacenamiento
remoto; un archivo guardado únicamente en el mismo disco no protege contra una
avería física.

El procedimiento PostgreSQL equivalente, útil para diagnóstico, es:

Crear una copia consistente en el VPS:

```bash
docker compose --env-file docker/supabase/.env -f docker-compose.yml -f docker-compose.production.yml \
  exec -T db pg_dump -U postgres -d postgres -Fc > inventario.dump
```

Guarda la copia fuera del VPS y prueba periódicamente su restauración en un
entorno aislado. Las imágenes están en el volumen Docker `uploads` del VPS.
El dump manual de PostgreSQL por sí solo no incluye esos archivos.

El acceso de soporte, las exportaciones y las solicitudes de entrega,
corrección o eliminación de datos se describen en `PRIVACIDAD_Y_SOPORTE.md`.

## Almacenamiento y restauración de imágenes

Las subidas nuevas se guardan en `/app/uploads`, sobre el volumen Docker
`uploads` (`pymex_uploads` en producción). Sobrevive a reinicios y recreaciones
del contenedor. La API corre como usuario `node`; la imagen prepara el directorio
con ese propietario. No montes una carpeta del host sin ajustar sus permisos.
Las fotos y logos son públicos; subir requiere permisos de la empresa. Se
aceptan JPEG/PNG hasta 5 MB, con nombres generados por el servidor y escritura
atómica. Las autorizaciones de carga duran 60 segundos y se consumen una vez.
Si la API se reinicia durante una carga, vuelve a seleccionar la imagen.

R2 está vacío en esta instalación: no hay migración de archivos ni de SQL.
Tras desplegar, pueden retirarse las variables `R2_*` antiguas del entorno.
Cloudflare Tunnel continúa proporcionando el acceso HTTPS al sitio.
`docker-compose.server.yml` también monta el volumen; esa variante requiere
publicar primero las nuevas imágenes de API y web en GHCR. Si la usas para
restaurar, cambia la función `dc` de abajo para pasar únicamente
`-f docker-compose.server.yml`.

Para restaurar, usa un par verificado de la misma fecha. Estos comandos
reemplazan la base de datos del destino: ejecútalos primero en un entorno de
recuperación aislado, con un volumen de imágenes vacío y las mismas versiones
de esquema y aplicación. Cambia las rutas por las del respaldo elegido:

```bash
dc() {
  docker compose --env-file docker/supabase/.env \
    -f docker-compose.yml -f docker-compose.production.yml "$@"
}
dc stop web api
dc exec -T db pg_restore -U postgres -d postgres \
  --clean --if-exists --exit-on-error < /ruta/pymex-FECHA.dump
dc run --rm --no-deps -T api tar -xzf - -C /app/uploads \
  < /ruta/pymex-FECHA.uploads.tar.gz
dc up -d --wait api web
```

Comprueba `/backend/health`, una foto y un logo después de restaurar. Los
respaldos incluyen la base primero y las imágenes después; pueden contener
archivos extra subidos durante la copia, pero las imágenes existentes no se
sobrescriben ni eliminan. No borres archivos huérfanos durante un respaldo.
El script conserva la opción previa de copia remota con
`PYMEX_R2_BACKUP_REMOTE`; sin esa variable, todo el respaldo queda en el VPS.

## Recursos y logs

Producción limita CPU y memoria por servicio mediante las variables
`PYMEX_*_MEMORY_LIMIT` y `PYMEX_*_CPU_LIMIT`. Los valores del `.env.example`
son un punto de partida para un VPS pequeño; revísalos después de observar el
consumo real. Docker conserva como máximo cinco archivos locales de 20 MB por
contenedor.

El endpoint `/backend/health` solo responde `ok: true` cuando la API puede
consultar PostgreSQL con sus dos roles internos y acceder al directorio de imágenes. Las respuestas incluyen
`X-Request-ID` y la API registra solicitudes en JSON sin bodies ni tokens.

## Actualización y diagnóstico

Con un repositorio Git configurado en el VPS, la actualización habitual se
reduce a un comando:

```bash
sh scripts/update-production.sh
```

El script crea un respaldo, ejecuta `git pull --ff-only`, aplica solamente las
migraciones pendientes, reconstruye los contenedores y verifica el endpoint
público. Si el código ya fue copiado por otro medio, usa:

```bash
PYMEX_SKIP_GIT_PULL=true sh scripts/update-production.sh
```

Las migraciones aplicadas se registran con su checksum en
`public.pymex_schema_migrations`. Una migración aplicada nunca debe editarse:
los cambios posteriores deben agregarse como un archivo numerado nuevo.

Comprobaciones manuales:

```bash
docker compose --env-file docker/supabase/.env -f docker-compose.yml -f docker-compose.production.yml ps
docker compose --env-file docker/supabase/.env -f docker-compose.yml -f docker-compose.production.yml logs --tail=200
sh scripts/check-production.sh
```

No uses `docker compose down -v`: `-v` elimina los volúmenes de base de datos e imágenes.

Después del primer despliegue sigue la comprobación externa descrita en
`VALIDATION.md`: login, HTTPS, subida/lectura de imágenes en el VPS y restauración de respaldo.

## Preparar el pendrive

Desde la computadora de desarrollo:

```bash
sh scripts/export-production.sh
```

Se genera `pymex-produccion.tar.gz` sin contraseñas locales, `.git`,
dependencias ni compilaciones. Copia ese archivo al pendrive junto con una
copia de seguridad verificada si ya existen datos reales.
