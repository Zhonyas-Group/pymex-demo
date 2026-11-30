# Pymex · Demo

> **Demo en vivo:** https://zhonyas-group.github.io/pymex-demo/
>
> Esta es una copia de demostración de Pymex que funciona **completa dentro del navegador**:
> no usa servidores ni datos reales. Cada visitante tiene su propia base de datos
> PostgreSQL local, así que puede crear, editar y borrar con total libertad.

## Cuentas de prueba

Contraseña para todas: **`12345678`** (también aparecen como accesos rápidos en la pantalla de inicio de sesión).

| Cuenta | Rol | Qué permite probar |
| --- | --- | --- |
| `admin@test.com` | Superadministrador | Panel de plataforma: empresas, usuarios, auditoría, soporte y exportaciones. |
| `dueno@test.com` | Dueño · Ferretería El Progreso | Todos los módulos: inventario, ventas, cobros, caja, gastos, sucursales, reportes, equipo y configuración. |
| `ventas@test.com` | Empleado · Ventas y caja | Catálogo, cotizaciones, facturas, cobros, anticipos, clientes y caja. |
| `inventario@test.com` | Empleado · Inventario | Productos, costos, entradas, salidas, proveedores y transferencias entre sucursales. |
| `caribe@test.com` | Dueña · Salón Caribe | Negocio de servicios: agenda de citas, colores propios y vitrina pública. |
| `empleado@test.com` | Empleada · Estilista | Alcance "propio": solo ve las cotizaciones, facturas y citas que ella registra. |

Vitrinas públicas (sin iniciar sesión):
[Ferretería El Progreso](https://zhonyas-group.github.io/pymex-demo/ferreteria-progreso) ·
[Salón Caribe](https://zhonyas-group.github.io/pymex-demo/salon-caribe).

El botón **DEMO** en la parte superior permite restablecer los datos de ejemplo.

## Cómo funciona el demo

- El frontend es el mismo de Pymex (`src/`).
- El backend real (`server/src/routes`) se empaqueta para el navegador: `demo/runtime/shims`
  sustituye `pg`, `express`, `jsonwebtoken` y `node:crypto` por equivalentes que corren en el navegador.
- La base de datos es PostgreSQL 17 compilado a WebAssembly ([PGlite](https://pglite.dev)),
  con el mismo esquema, las mismas migraciones, funciones `SECURITY DEFINER` y políticas RLS
  que producción (`demo/scripts/generar-esquema.mjs`). Se guarda en IndexedDB.
- `demo/navegador/arranque.ts` abre la base, crea los datos de ejemplo la primera vez
  (`demo/runtime/sembrado.ts`) e intercepta las llamadas `fetch` a la API.
- `public/demo-sw.js` sirve las fotos y logos subidos.

```bash
npm ci
npm run dev        # http://localhost:3000
npm run demo:test  # prueba el backend del demo en Node
npm run build      # sitio estático en dist/ (DEMO_BASE=/pymex-demo/ para GitHub Pages)
```

Para publicar una nueva versión en GitHub Pages: `npm run deploy` (prueba el backend, construye y sube `dist/` a la rama `gh-pages`).

---

## Pymex (proyecto original)


**Pymex** es una aplicación web multiempresa para inventario, cotizaciones, facturas no fiscales,
pagos, clientes, proveedores y agenda de servicios. Cada empresa está aislada
mediante PostgreSQL Row Level Security y permisos granulares por usuario.

## Arquitectura

- Frontend: React 19, TypeScript, Vite y Tailwind CSS.
- API: Node.js y Express (`server/`).
- Base de datos: PostgreSQL 17 oficial en Docker, con esquema de autenticación
  y roles RLS propios versionados en el repositorio.
- Publicación: Cloudflare Tunnel, sin exponer la base de datos ni la API.
- Archivos: fotos y logos en el volumen persistente del VPS, con subidas autorizadas por la API.

No se ejecutan GoTrue, PostgREST, Supabase Storage, Kong ni Supabase Studio.

## Funciones de la V1

- Inventario editable de productos y servicios, imágenes agregables después del alta, entradas, salidas y stock reservado.
- Clientes organizados por nombres/apellidos y directorio de proveedores.
- Vitrina pública por empresa, carrito y cotizaciones.
- Facturas no fiscales, abonos parciales, anulación e historial de pagos.
- Solicitudes internas de mercancía multiproducto con borrador, aprobación parcial, despacho y recepción.
- Agenda de citas, panel principal y reportes exportables a CSV.
- Usuarios, empresas, roles y permisos granulares.
- Suspensión de empresas, restablecimiento administrativo con contraseña temporal obligatoria y auditoría.

Las reglas sensibles —aislamiento, precios, descuentos, stock, estados y
permisos— se validan en la API/PostgreSQL, no solamente en la interfaz.

## Desarrollo local

Requisitos: Node.js 22 y Docker.

### Todo dentro de Docker (recomendado para otra PC)

Este entorno usa contenedores y un volumen llamados `pymex-local`, separados
de producción y del stack de pruebas automatizadas. No necesita Node.js en la
PC; basta con Git y Docker Desktop/Docker Engine con Compose v2.

1. Crea el archivo local de variables (PowerShell):

   ```powershell
   Copy-Item docker/local/.env.example docker/local/.env
   ```

   En macOS/Linux o Git Bash:

   ```bash
   cp docker/local/.env.example docker/local/.env
   ```

2. Construye y arranca frontend, API y PostgreSQL:

   ```bash
   docker compose --env-file docker/local/.env -f docker-compose.local.yml up -d --build --wait
   ```

3. Abre `http://localhost:3000`. El login muestra accesos rápidos; todas las
   cuentas usan la contraseña `12345678`. La base incluye dos empresas y datos
   de muestra para probar aislamiento, inventario, ventas y agenda.

Después de hacer `git pull`, vuelve a ejecutar el comando del paso 2 para ver
los cambios reconstruidos. Para detenerlo sin borrar datos:

```bash
docker compose --env-file docker/local/.env -f docker-compose.local.yml down
```

Para reiniciar exclusivamente esta base local desde cero:

```bash
docker compose --env-file docker/local/.env -f docker-compose.local.yml down -v
docker compose --env-file docker/local/.env -f docker-compose.local.yml up -d --build --wait
```

El archivo `docker/local/.env` está ignorado por Git. Los valores del ejemplo
son deliberadamente locales: los puertos escuchan solo en `127.0.0.1`, no hay
túnel público y ninguna credencial de producción se comparte. Logos y fotos
se guardan en el volumen local `uploads` y sobreviven al reinicio del API.
Los demás datos persisten en el volumen local de PostgreSQL. `down -v` elimina
ambos volúmenes.

### Frontend con recarga en caliente

1. Instala las dependencias del frontend y del API:

   ```bash
   npm install
   npm --prefix server install
   ```

2. Configura el frontend:

   ```bash
   cp .env.example .env
   ```

3. Configura y levanta PostgreSQL/API siguiendo
   [docker/supabase/README.md](docker/supabase/README.md).

4. Inicia el frontend:

   ```bash
   npm run dev
   ```

## Validación

```bash
npm run lint
npm run build
npm --prefix server run lint
npm --prefix server run build
```

La última validación completa aprobó 22/22 pruebas de integración. Consulta
[VALIDATION.md](VALIDATION.md) para la cobertura y los límites.

Consulta [CLAUDE.md](CLAUDE.md) para la arquitectura completa, reglas
multiempresa y orden de los scripts SQL.

Para preparar el pendrive y desplegar con HTTPS en un VPS, consulta
[PRODUCTION.md](PRODUCTION.md).

Los cambios de la versión están resumidos en [CHANGELOG.md](CHANGELOG.md).

## Pruebas de integración aisladas

Las pruebas usan `docker-compose.test.yml`: puertos distintos y PostgreSQL en
`tmpfs`, sin montar ni reutilizar el volumen de desarrollo. Preparación manual:

```bash
docker compose -f docker-compose.test.yml up -d --build --wait
npm run test:integration
docker compose -f docker-compose.test.yml down
```

El stack de pruebas no debe ejecutarse contra una base de desarrollo o
producción. Los comandos Docker se dejan deliberadamente fuera de `npm test`
para que levantar o eliminar contenedores siempre sea una decisión explícita.
