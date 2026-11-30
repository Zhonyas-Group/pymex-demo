-- ============================================================================
-- FlorisManager · Fase 1 SaaS: fundamentos multi-tenant (esquema y renames)
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de schema.sql, rls_policies.sql, codigos_automaticos.sql,
--      entradas_sin_proveedor.sql y reservas.sql (el orden histórico completo).
--   3. Después de este archivo, ejecutar EN ESTE ORDEN:
--        multiempresa_triggers.sql
--        multiempresa_rls.sql
--        reservas.sql (ya actualizado con los renames producto/producto_id)
--
-- ⚠️  DESTRUCTIVO A PROPÓSITO: este archivo VACÍA todas las tablas de negocio
--     (flores/productos, entradas, salidas, cotizaciones, cotizacion_detalles,
--     clientes, proveedores, categorias) antes de reestructurarlas. Es una
--     decisión de producto ya tomada: la app pasa de una sola floristería a un
--     SaaS multi-empresa genérico y no hace falta preservar los datos/demo
--     actuales. NO ejecutar este archivo sobre una base con datos reales que
--     deban conservarse.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 0) Vaciar las tablas de negocio existentes (ver advertencia arriba).
-- ----------------------------------------------------------------------------
truncate table
  cotizacion_detalles, cotizaciones, salidas, entradas,
  flores, clientes, proveedores, categorias
  restart identity cascade;


-- ----------------------------------------------------------------------------
-- 1) Empresas (tenants).
--    `slug` se reserva para la vitrina pública por empresa de una fase futura
--    (/{slug}); no se usa todavía en ninguna consulta ni política.
-- ----------------------------------------------------------------------------
create table if not exists empresas (
  id          bigint generated always as identity primary key,
  slug        text not null unique check (slug ~ '^[a-z0-9](-?[a-z0-9])*$'),
  nombre      text not null,
  estado      text not null default 'Activa' check (estado in ('Activa','Suspendida')),
  creado_en   timestamptz not null default now()
);


-- ----------------------------------------------------------------------------
-- 2) Super-administradores (nivel plataforma, fuera de cualquier empresa).
--    El primer registro se inserta a mano en el SQL Editor (sesión `postgres`,
--    sin RLS): es el único paso de bootstrap manual de todo este sistema.
-- ----------------------------------------------------------------------------
create table if not exists super_administradores (
  usuario_id  uuid primary key references auth.users(id) on delete cascade,
  creado_en   timestamptz not null default now()
);


-- ----------------------------------------------------------------------------
-- 3) Membresía empresa <-> usuario, con permisos granulares por acción.
--    Un usuario pertenece A LO SUMO A UNA empresa activa (índice único parcial
--    más abajo): no hay selector de "empresa activa" en esta fase. Pasar a
--    multi-empresa después es borrar ese índice, no un rediseño.
--    `rol = 'dueño'` implica TODOS los permisos; `permisos` solo se consulta
--    cuando `rol = 'empleado'` (ver función tiene_permiso en multiempresa_rls.sql
--    y el catálogo de claves en src/permissions.ts).
-- ----------------------------------------------------------------------------
create table if not exists empresa_miembros (
  id          bigint generated always as identity primary key,
  empresa_id  bigint not null references empresas(id) on delete cascade,
  usuario_id  uuid   not null references auth.users(id) on delete cascade,
  email       text   not null, -- denormalizado al crear: el navegador no puede hacer join con auth.users
  rol         text   not null default 'empleado' check (rol in ('dueño','empleado')),
  permisos    text[] not null default '{}',
  estado      text   not null default 'Activo' check (estado in ('Activo','Inactivo')),
  creado_en   timestamptz not null default now()
);
create index if not exists idx_empresa_miembros_empresa on empresa_miembros(empresa_id);
create unique index if not exists idx_empresa_miembros_usuario_activo
  on empresa_miembros(usuario_id) where estado = 'Activo';


-- ----------------------------------------------------------------------------
-- 4) flores -> productos: inventario genérico (deja de ser específico de
--    floristería). Se quita `color` (obligatorio, floristería) y las columnas
--    ya obsoletas `categoria_id`/`precio_compra`; se agrega `categoria` libre
--    y opcional, y `empresa_id`.
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'flores') then
    alter table flores rename to productos;
  end if;
end $$;

alter table productos drop constraint if exists flores_codigo_key; -- unique global anterior sobre codigo
alter table productos drop column if exists color;
alter table productos drop column if exists categoria_id;
alter table productos drop column if exists precio_compra;
alter table productos add column if not exists categoria text;
alter table productos add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
alter table productos add constraint productos_empresa_codigo_unique unique (empresa_id, codigo);
create index if not exists idx_productos_empresa on productos(empresa_id);

drop table if exists categorias cascade;


-- ----------------------------------------------------------------------------
-- 5) proveedores, clientes: se agrega empresa_id.
-- ----------------------------------------------------------------------------
alter table proveedores add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_proveedores_empresa on proveedores(empresa_id);

alter table clientes add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_clientes_empresa on clientes(empresa_id);


-- ----------------------------------------------------------------------------
-- 6) entradas, salidas, cotizacion_detalles: flor_id -> producto_id
--    (Postgres conserva la FK automáticamente al renombrar la columna) y se
--    agrega empresa_id.
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'entradas' and column_name = 'flor_id') then
    alter table entradas rename column flor_id to producto_id;
  end if;
end $$;
alter table entradas add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
alter table entradas add constraint entradas_empresa_numero_unique unique (empresa_id, numero_entrada);
create index if not exists idx_entradas_empresa on entradas(empresa_id);

do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'salidas' and column_name = 'flor_id') then
    alter table salidas rename column flor_id to producto_id;
  end if;
end $$;
alter table salidas add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
alter table salidas add constraint salidas_empresa_numero_unique unique (empresa_id, numero_salida);
create index if not exists idx_salidas_empresa on salidas(empresa_id);


-- ----------------------------------------------------------------------------
-- 7) cotizaciones, cotizacion_detalles: se agrega empresa_id. La numeración
--    (numero_cotizacion) SIGUE SIENDO GLOBAL por ahora a propósito: esa lógica
--    vive dentro de crear_cotizacion_publica/crear_cotizacion_admin, que quedan
--    fuera de esta fase (se revisan junto con facturación).
-- ----------------------------------------------------------------------------
alter table cotizaciones add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_cotizaciones_empresa on cotizaciones(empresa_id);

do $$
begin
  if exists (select 1 from information_schema.columns where table_name = 'cotizacion_detalles' and column_name = 'flor_id') then
    alter table cotizacion_detalles rename column flor_id to producto_id;
  end if;
end $$;
alter table cotizacion_detalles add column if not exists empresa_id bigint not null references empresas(id) on delete cascade;
create index if not exists idx_cotdet_empresa on cotizacion_detalles(empresa_id);


-- ----------------------------------------------------------------------------
-- 8) RLS: se activa en las tablas nuevas. Las políticas concretas (helpers de
--    permisos, políticas por módulo) viven en multiempresa_rls.sql.
-- ----------------------------------------------------------------------------
alter table empresas enable row level security;
alter table super_administradores enable row level security;
alter table empresa_miembros enable row level security;
