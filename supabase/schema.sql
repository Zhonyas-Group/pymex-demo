-- ============================================================================
-- FlorisManager · Esquema de base de datos para Supabase (PostgreSQL)
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Entra a tu proyecto en https://supabase.com
--   2. Menú lateral → "SQL Editor" → "New query"
--   3. Pega TODO este archivo y pulsa "Run".
--
-- Crea las 8 tablas del sistema con sus relaciones (llaves foráneas) e IDs
-- autoincrementales. El orden respeta las dependencias entre tablas.
--
-- NOTA DE SEGURIDAD: al final se activa RLS con políticas abiertas (acceso con
-- la llave anónima), equivalente al modelo actual de localStorage (sin login en
-- la base). Cuando se migre la autenticación, estas políticas deben endurecerse.
-- ============================================================================

-- --- Categorías (OBSOLETA) ---------------------------------------------------
-- La aplicación ya no usa categorías. La tabla y la columna `flores.categoria_id`
-- se conservan únicamente para no romper los registros históricos; nada las lee
-- ni las escribe. Ver `supabase/codigo_flor.sql`.
create table if not exists categorias (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  creado_en   timestamptz not null default now()
);

-- --- Proveedores ------------------------------------------------------------
create table if not exists proveedores (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  empresa     text not null,
  telefono    text not null,
  correo      text,
  direccion   text,
  creado_en   timestamptz not null default now()
);

-- --- Clientes ---------------------------------------------------------------
create table if not exists clientes (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  telefono    text not null,
  correo      text,
  direccion   text,
  creado_en   timestamptz not null default now()
);

-- --- Flores (Inventario) ----------------------------------------------------
create table if not exists flores (
  id                    bigint generated always as identity primary key,
  -- El código lo asigna un trigger (ver supabase/codigo_flor.sql); nunca el cliente.
  codigo                text not null unique,
  nombre                text not null,
  categoria_id          bigint references categorias(id) on delete restrict, -- obsoleta, siempre NULL en registros nuevos
  color                 text not null,
  precio_compra         numeric(12,2) not null default 0, -- obsoleto: el costo se registra en cada entrada (precio_compra_historico)
  precio_venta          numeric(12,2) not null default 0,
  cantidad_disponible   integer not null default 0,
  stock_minimo          integer not null default 5,
  estado                text not null default 'Activo' check (estado in ('Activo','Inactivo')),
  imagen_url            text,
  descripcion           text,
  actualizado_en        timestamptz not null default now()
);

-- --- Entradas (ingreso de inventario) ---------------------------------------
create table if not exists entradas (
  id                        bigint generated always as identity primary key,
  -- El número lo asigna un trigger (ver supabase/codigos_automaticos.sql).
  numero_entrada            text not null,
  fecha                     date not null,
  flor_id                   bigint not null references flores(id) on delete restrict,
  proveedor_id              bigint references proveedores(id) on delete restrict, -- obsoleto, siempre NULL en registros nuevos
  cantidad                  integer not null check (cantidad > 0),
  precio_compra_historico   numeric(12,2) not null default 0,
  observaciones             text,
  creado_en                 timestamptz not null default now()
);

-- --- Salidas (egreso de inventario) -----------------------------------------
create table if not exists salidas (
  id                bigint generated always as identity primary key,
  numero_salida     text not null,
  fecha             date not null,
  flor_id           bigint not null references flores(id) on delete restrict,
  cantidad          integer not null check (cantidad > 0),
  motivo            text not null check (motivo in ('Venta','Merma','Daño','Uso interno','Otro')),
  observaciones     text,
  creado_en         timestamptz not null default now()
);

-- --- Cotizaciones -----------------------------------------------------------
create table if not exists cotizaciones (
  id                  bigint generated always as identity primary key,
  numero_cotizacion   text not null,
  fecha               date not null,
  cliente_id          bigint not null references clientes(id) on delete restrict,
  subtotal            numeric(12,2) not null default 0,
  total               numeric(12,2) not null default 0,
  observaciones       text,
  estado              text not null default 'Pendiente' check (estado in ('Pendiente','Aprobada','Rechazada')),
  creado_en           timestamptz not null default now()
);

-- --- Detalles de cotización (líneas de cada cotización) ----------------------
create table if not exists cotizacion_detalles (
  id                          bigint generated always as identity primary key,
  cotizacion_id               bigint not null references cotizaciones(id) on delete cascade,
  flor_id                     bigint not null references flores(id) on delete restrict,
  cantidad                    integer not null check (cantidad > 0),
  precio_unitario_historico   numeric(12,2) not null default 0,
  subtotal_linea              numeric(12,2) not null default 0
);

-- Índices útiles para las búsquedas de integridad (candados de borrado) y joins
create index if not exists idx_flores_categoria       on flores(categoria_id);
create index if not exists idx_entradas_flor          on entradas(flor_id);
create index if not exists idx_entradas_proveedor     on entradas(proveedor_id);
create index if not exists idx_salidas_flor           on salidas(flor_id);
create index if not exists idx_cotizaciones_cliente   on cotizaciones(cliente_id);
create index if not exists idx_cotdet_cotizacion      on cotizacion_detalles(cotizacion_id);
create index if not exists idx_cotdet_flor            on cotizacion_detalles(flor_id);

-- ============================================================================
-- Row Level Security (RLS)
-- ----------------------------------------------------------------------------
-- Supabase activa RLS por defecto y sin políticas NO deja leer ni escribir.
-- Aquí SOLO se habilita RLS (denegación por defecto). Las políticas granulares
-- (catálogo público, cotización pública controlada y acceso administrativo con
-- Supabase Auth) viven en `supabase/rls_policies.sql`.
--
--   ➜ IMPORTANTE: tras ejecutar este archivo, ejecuta también rls_policies.sql,
--     o de lo contrario las tablas quedarán bloqueadas para todos. Después,
--     codigo_flor.sql (código automático de flores) y reservas.sql.
-- ============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'categorias','proveedores','clientes','flores',
    'entradas','salidas','cotizaciones','cotizacion_detalles'
  ] loop
    execute format('alter table %I enable row level security;', t);
    -- Limpia la política abierta de versiones anteriores, si existiera.
    execute format('drop policy if exists "acceso_abierto" on %I;', t);
  end loop;
end $$;
