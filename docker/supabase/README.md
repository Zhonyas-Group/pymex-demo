# Backend propio en Docker (local, listo para VPS)

Dos servicios: **`db`** (imagen oficial `postgres:17-alpine`, con esquema
`auth` y roles propios) y **`api`** (`server/`, un servidor Express
propio que es el único backend HTTP de la app). Los archivos (fotos de
productos, logos) viven en el volumen persistente `uploads` de este stack.

`server/db.ts::withTx()` abre una transacción, adopta el rol `anon` o
`authenticated` y fija el UUID del usuario para `auth.uid()`. Las políticas
RLS y funciones `SECURITY DEFINER` siguen siendo la barrera de autorización.

## Arranque

```bash
cp docker/supabase/.env.example docker/supabase/.env
sh docker/supabase/generate-keys.sh --update-env   # genera POSTGRES_PASSWORD/JWT_SECRET reales
# configura STORAGE_PUBLIC_BASE_URL=http://localhost:8787 para acceso directo
docker compose --env-file docker/supabase/.env up -d
docker compose --env-file docker/supabase/.env ps  # espera a que db y api digan "healthy"/"running"
```

El flag `--env-file docker/supabase/.env` es obligatorio en **todos** los
comandos de `docker compose` de este proyecto (`up`, `down`, `logs`,
`exec`...) — por defecto Docker Compose solo lee un `.env` junto al
`docker-compose.yml`, y el nuestro vive a propósito en `docker/supabase/.env`,
separado del `.env` de la raíz (ese es el de Vite/el navegador — nunca metas
ahí los secretos de este stack).

`generate-keys.sh` usa `openssl`, sin llamadas de red. Conserva generación de
variables históricas que este stack ya no consume; las necesarias son
`POSTGRES_PASSWORD` y `JWT_SECRET`.

## Imágenes en el VPS

La API guarda JPEG y PNG (hasta 5 MB) en `/app/uploads`, montado sobre el
volumen `uploads`. Las rutas incluyen el tipo de imagen y la empresa.
`STORAGE_PUBLIC_BASE_URL` debe apuntar a la API pública: con Nginx,
`https://pymex.zhonyas.com/backend`; con la API directa, `http://localhost:8787`.
No se necesitan buckets ni credenciales de R2. Consulta `PRODUCTION.md` para
respaldar y restaurar los archivos.

## Qué pasa al arrancar

1. `docker/postgres/bootstrap.sql` crea el esquema `auth`, su tabla de usuarios
   y los roles mínimos `anon`, `authenticated`, `authenticator` y
   `app_auth_admin` sobre PostgreSQL oficial.
2. `docker/supabase/volumes/db/init-business-schema.sh` corre justo después,
   cargando `supabase/*.sql` del proyecto en el orden documentado en
   `CLAUDE.md` ("SQL migration order").
3. Ejecuta `docker/postgres/migrations/001`–`008` y finaliza los permisos.
4. El contenedor `api` (`server/`) queda escuchando en el puerto `API_PORT`
   (por defecto `8787`): ese es el valor que va en `VITE_API_URL` (root
   `.env`, no este).

## Crear el primer usuario (equivalente al antiguo Dashboard de Supabase)

No hay Studio ni ningún dashboard web en este stack — usa el script incluido
en el repo (conecta directo a Postgres, no pasa por la API):

```bash
npm run create-user -- correo@ejemplo.com "contraseña"
```

Imprime el `id` del usuario creado y el `insert` necesario para hacerlo
super-admin si aplica:

```sql
insert into super_administradores (usuario_id) values ('<uuid impreso arriba>');
```

Corre ese `insert` con `psql` contra la base (o cualquier cliente Postgres
apuntando al puerto expuesto en `docker/supabase/.env`). Desde `/super` en la
app (con `VITE_API_URL` apuntando a este stack), crea una empresa y su dueño
como de costumbre.

## Camino al VPS

El despliegue completo, incluyendo frontend, proxy interno y HTTPS automático,
está documentado en `PRODUCTION.md` y usa `docker-compose.production.yml`.

## Notas

- Los datos de Postgres persisten en un volumen nombrado de Docker (`db-data`),
  no en `./docker/supabase/` — `docker compose down` lo deja intacto; hace
  falta `-v` para borrarlo. Las imágenes persisten en el volumen
  `uploads`, que también se elimina si se usa `down -v`.
- La validación actual y sus resultados están en `VALIDATION.md`.
