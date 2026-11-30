-- ============================================================================
-- FlorisManager · Fase 1 SaaS: triggers de empresa_id y numeración por empresa
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql. Es IDEMPOTENTE.
--
-- Reemplaza los generadores de identificadores (codigo/numero_entrada/
-- numero_salida) de codigos_automaticos.sql, que eran GLOBALES (una sola
-- secuencia para toda la base), por versiones ESCOPADAS POR EMPRESA usando el
-- mismo patrón de `pg_advisory_xact_lock` + `max()` acotado que ya usa
-- `numero_cotizacion` en reservas.sql. Hace falta tocarlos de todas formas para
-- agregar empresa_id, y `codigo` ya no puede derivarse de nombre+color (el
-- color se eliminó del inventario genérico).
--
-- `empresa_id` ya quedó NOT NULL en multiempresa_schema.sql (las tablas se
-- vaciaron antes de agregar la columna), así que aquí no hace falta un paso
-- aparte de "agregar NOT NULL": el trigger de abajo simplemente tiene que
-- completarlo ANTES de que ese constraint se evalúe.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) mi_empresa_id(): empresa activa del usuario autenticado actual. La usan
--    tanto el trigger de abajo como las políticas RLS de multiempresa_rls.sql.
-- ----------------------------------------------------------------------------
create or replace function public.mi_empresa_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select empresa_id from empresa_miembros
  where usuario_id = auth.uid() and estado = 'Activo'
  limit 1;
$$;


-- ----------------------------------------------------------------------------
-- 2) Autocompletar empresa_id en el INSERT, sin que el frontend tenga que
--    enviarlo nunca (mismo espíritu que los triggers de codigo/numero_*):
--    corre en `BEFORE INSERT`, así que para cuando el RLS `WITH CHECK` evalúa
--    la fila, empresa_id ya está poblado.
-- ----------------------------------------------------------------------------
create or replace function public.asignar_empresa_id()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    new.empresa_id := public.mi_empresa_id();
  end if;
  if new.empresa_id is null then
    raise exception 'El usuario no pertenece a ninguna empresa activa.';
  end if;
  return new;
end;
$$;

-- cotizacion_detalles hereda su empresa_id de la cotización padre (no del
-- usuario): es más robusto también cuando lo inserta una función SECURITY
-- DEFINER (crear_cotizacion_publica/crear_cotizacion_admin en reservas.sql).
create or replace function public.asignar_empresa_id_detalle()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    select empresa_id into new.empresa_id from cotizaciones where id = new.cotizacion_id;
  end if;
  return new;
end;
$$;

-- Nombrado "00" a propósito: Postgres ejecuta los triggers BEFORE del mismo
-- evento en orden alfabético por nombre, así que esta asignación debe correr
-- ANTES que los triggers "10_..." que generan codigo/numero_* (necesitan
-- empresa_id ya poblado para acotar su búsqueda de colisiones).
drop trigger if exists trg_00_productos_asignar_empresa on productos;
create trigger trg_00_productos_asignar_empresa
  before insert on productos
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_proveedores_asignar_empresa on proveedores;
create trigger trg_00_proveedores_asignar_empresa
  before insert on proveedores
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_clientes_asignar_empresa on clientes;
create trigger trg_00_clientes_asignar_empresa
  before insert on clientes
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_entradas_asignar_empresa on entradas;
create trigger trg_00_entradas_asignar_empresa
  before insert on entradas
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_salidas_asignar_empresa on salidas;
create trigger trg_00_salidas_asignar_empresa
  before insert on salidas
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_cotizaciones_asignar_empresa on cotizaciones;
create trigger trg_00_cotizaciones_asignar_empresa
  before insert on cotizaciones
  for each row execute function public.asignar_empresa_id();

drop trigger if exists trg_00_cotdet_asignar_empresa on cotizacion_detalles;
create trigger trg_00_cotdet_asignar_empresa
  before insert on cotizacion_detalles
  for each row execute function public.asignar_empresa_id_detalle();


-- ----------------------------------------------------------------------------
-- 3) PRODUCTOS · código por empresa (P-0001, P-0002, ...). Reemplaza el
--    esquema anterior derivado de nombre+color (R-RED-01), que ya no tiene
--    equivalente genérico.
-- ----------------------------------------------------------------------------
create or replace function public.generar_codigo_producto(p_empresa_id bigint)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next    int;
  candidato text;
begin
  perform pg_advisory_xact_lock(hashtext('productos_codigo:' || p_empresa_id::text));
  select coalesce(max((substring(codigo from '(\d+)$'))::int), 0) + 1
    into v_next
    from productos
    where empresa_id = p_empresa_id and codigo ~ '\d+$';
  candidato := 'P-' || lpad(coalesce(v_next, 1)::text, 4, '0');
  return candidato;
end;
$$;

create or replace function public.productos_asignar_codigo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.codigo := public.generar_codigo_producto(new.empresa_id);
  return new;
end;
$$;

-- El trigger anterior (trg_flores_asignar_codigo) quedó apuntando a una
-- función que lee new.color, columna que ya no existe: hay que reemplazarlo,
-- no solo la función.
drop trigger if exists trg_flores_asignar_codigo on productos;
drop trigger if exists trg_10_productos_asignar_codigo on productos;
create trigger trg_10_productos_asignar_codigo
  before insert on productos
  for each row
  execute function public.productos_asignar_codigo();

create or replace function public.productos_bloquear_codigo()
returns trigger
language plpgsql
as $$
begin
  if new.codigo is distinct from old.codigo then
    raise exception 'El código único de un producto no se puede modificar (% -> %).', old.codigo, new.codigo;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_flores_bloquear_codigo on productos;
drop trigger if exists trg_productos_bloquear_codigo on productos;
create trigger trg_productos_bloquear_codigo
  before update on productos
  for each row
  execute function public.productos_bloquear_codigo();

-- Las secuencias globales anteriores quedan sin uso.
drop sequence if exists flores_codigo_seq;


-- ----------------------------------------------------------------------------
-- 4) ENTRADAS · numeración ENT-<año>-<correlativo>, ahora acotada por empresa
--    (antes era una secuencia global para toda la base).
-- ----------------------------------------------------------------------------
create or replace function public.entradas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anio    text;
  v_next    int;
  candidato text;
begin
  v_anio := to_char(coalesce(new.fecha, current_date), 'YYYY');
  perform pg_advisory_xact_lock(hashtext('entradas_numero:' || new.empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_entrada from '(\d+)$'))::int), 0) + 1
    into v_next
    from entradas
    where empresa_id = new.empresa_id and numero_entrada like 'ENT-' || v_anio || '-%';
  candidato := 'ENT-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');
  new.numero_entrada := candidato;
  return new;
end;
$$;
-- El trigger `trg_entradas_asignar_numero` ya existe (codigos_automaticos.sql)
-- y sigue apuntando a esta misma función tras el `create or replace`; como su
-- nombre ordena alfabéticamente después de "trg_00_...", sigue corriendo
-- después de la asignación de empresa_id sin tocarlo.

drop sequence if exists entradas_numero_seq;


-- ----------------------------------------------------------------------------
-- 5) SALIDAS · numeración SAL-<año>-<correlativo>, acotada por empresa.
-- ----------------------------------------------------------------------------
create or replace function public.salidas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_anio    text;
  v_next    int;
  candidato text;
begin
  v_anio := to_char(coalesce(new.fecha, current_date), 'YYYY');
  perform pg_advisory_xact_lock(hashtext('salidas_numero:' || new.empresa_id::text || ':' || v_anio));
  select coalesce(max((substring(numero_salida from '(\d+)$'))::int), 0) + 1
    into v_next
    from salidas
    where empresa_id = new.empresa_id and numero_salida like 'SAL-' || v_anio || '-%';
  candidato := 'SAL-' || v_anio || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');
  new.numero_salida := candidato;
  return new;
end;
$$;
-- Mismo razonamiento que en (4): `trg_salidas_asignar_numero` ya existe y
-- ordena después de "trg_00_...".

drop sequence if exists salidas_numero_seq;
