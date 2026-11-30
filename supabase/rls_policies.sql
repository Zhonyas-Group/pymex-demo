-- ============================================================================
-- FlorisManager · Políticas RLS granulares + RPC de cotización pública
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Entra a tu proyecto en https://supabase.com
--   2. Menú lateral → "SQL Editor" → "New query"
--   3. Pega TODO este archivo y pulsa "Run".
--
-- Es IDEMPOTENTE: puedes ejecutarlo las veces que quieras sin duplicar nada.
-- Ejecútalo DESPUÉS de supabase/schema.sql (las tablas ya deben existir).
--
-- ----------------------------------------------------------------------------
-- MODELO DE ACCESO (arquitectura de florería profesional)
-- ----------------------------------------------------------------------------
--   🌸 Catálogo (flores, categorias) ....... LECTURA pública (rol anon).
--   🌸 Cotización pública .................. SOLO vía la función
--        crear_cotizacion_publica() (SECURITY DEFINER). El visitante NUNCA
--        lee ni escribe directamente clientes, cotizaciones ni detalles.
--   👑 Escritura de catálogo / inventario / movimientos / gestión comercial
--        (aprobar, eliminar, etc.) ......... SOLO el administrador autenticado
--        (Supabase Auth → rol authenticated).
--
-- Nota: en esta aplicación TODO usuario autenticado es el administrador (solo se
-- crean usuarios admin en Supabase Auth), por eso el rol `authenticated` equivale
-- a "admin". Si en el futuro se agregan usuarios no-admin, habría que refinar las
-- políticas con un claim de rol (p. ej. auth.jwt() ->> 'role').
-- ============================================================================

-- 1) Asegurar RLS activo en las 8 tablas y eliminar la política abierta anterior.
--    (NO usamos FORCE ROW LEVEL SECURITY: la función SECURITY DEFINER de abajo
--     necesita poder escribir saltándose RLS como su dueño.)
do $$
declare t text;
begin
  foreach t in array array[
    'categorias','proveedores','clientes','flores',
    'entradas','salidas','cotizaciones','cotizacion_detalles'
  ] loop
    execute format('alter table %I enable row level security;', t);
    execute format('drop policy if exists "acceso_abierto" on %I;', t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 2) CATÁLOGO PÚBLICO: lectura para cualquiera (anon + authenticated),
--    escritura solo para el administrador autenticado.
-- ----------------------------------------------------------------------------

-- flores (productos / inventario)
drop policy if exists "flores_select_publico" on flores;
create policy "flores_select_publico" on flores
  for select to anon, authenticated using (true);

drop policy if exists "flores_admin_todo" on flores;
create policy "flores_admin_todo" on flores
  for all to authenticated using (true) with check (true);

-- categorias
drop policy if exists "categorias_select_publico" on categorias;
create policy "categorias_select_publico" on categorias
  for select to anon, authenticated using (true);

drop policy if exists "categorias_admin_todo" on categorias;
create policy "categorias_admin_todo" on categorias
  for all to authenticated using (true) with check (true);

-- ----------------------------------------------------------------------------
-- 3) TABLAS ADMINISTRATIVAS: acceso total SOLO para el administrador autenticado.
--    El rol anon no recibe ninguna política -> RLS deniega por defecto
--    (lectura devuelve 0 filas; cualquier escritura directa se rechaza).
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'proveedores','clientes','entradas','salidas',
    'cotizaciones','cotizacion_detalles'
  ] loop
    execute format('drop policy if exists "%s_admin_todo" on %I;', t, t);
    execute format(
      'create policy "%s_admin_todo" on %I for all to authenticated using (true) with check (true);',
      t, t
    );
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 4) COTIZACIÓN PÚBLICA CONTROLADA (SECURITY DEFINER)
-- ----------------------------------------------------------------------------
-- Un visitante sin sesión NO tiene acceso directo a clientes/cotizaciones/
-- detalles. La única vía pública para cotizar es esta función, que corre con los
-- privilegios de su dueño (salta RLS) y expone SOLO lo estrictamente necesario:
--   • Registra al visitante como cliente.
--   • Genera el número correlativo COT-<año>-NNN del lado del servidor.
--   • Toma el precio REAL desde flores.precio_venta (no confía en el cliente,
--     evita manipulación de precios).
--   • Inserta la cotización y sus líneas; devuelve solo el número generado.
-- Recibe p_items como jsonb: [{ "flor_id": <int>, "cantidad": <int> }, ...]
-- ----------------------------------------------------------------------------
create or replace function public.crear_cotizacion_publica(
  p_cliente_nombre    text,
  p_cliente_telefono  text,
  p_fecha             date,
  p_observaciones     text,
  p_items             jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente_id  bigint;
  v_cot_id      bigint;
  v_numero      text;
  v_next        int;
  v_subtotal    numeric(12,2);
  v_item_count  int;
  v_match_count int;
begin
  -- Validaciones de entrada.
  if coalesce(btrim(p_cliente_nombre), '') = '' or coalesce(btrim(p_cliente_telefono), '') = '' then
    raise exception 'Nombre y teléfono son obligatorios.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'La cotización debe incluir al menos un ítem.';
  end if;

  -- Cada flor_id debe existir y estar Activa (evita cotizar productos inválidos).
  v_item_count := jsonb_array_length(p_items);
  select count(*) into v_match_count
  from jsonb_array_elements(p_items) as it
  join flores f on f.id = (it->>'flor_id')::bigint and f.estado = 'Activo';
  if v_match_count <> v_item_count then
    raise exception 'Uno o más productos no están disponibles.';
  end if;

  -- Registrar al visitante como cliente.
  insert into clientes (nombre, telefono)
  values (btrim(p_cliente_nombre), btrim(p_cliente_telefono))
  returning id into v_cliente_id;

  -- Número correlativo COT-<año>-NNN calculado en el servidor (sin colisiones).
  select coalesce(max((substring(numero_cotizacion from '(\d+)$'))::int), 0) + 1
    into v_next
    from cotizaciones
    where numero_cotizacion ~ '\d+$';
  v_numero := 'COT-' || to_char(p_fecha, 'YYYY') || '-' || lpad(coalesce(v_next, 1)::text, 3, '0');

  -- Subtotal a partir del precio de venta real en flores (autoridad del servidor).
  select coalesce(sum(greatest((it->>'cantidad')::int, 0) * f.precio_venta), 0)
    into v_subtotal
    from jsonb_array_elements(p_items) as it
    join flores f on f.id = (it->>'flor_id')::bigint;

  -- Encabezado de la cotización.
  insert into cotizaciones (numero_cotizacion, fecha, cliente_id, subtotal, total, observaciones, estado)
  values (v_numero, p_fecha, v_cliente_id, v_subtotal, v_subtotal,
          nullif(btrim(coalesce(p_observaciones, '')), ''), 'Pendiente')
  returning id into v_cot_id;

  -- Líneas de detalle (precio y subtotal tomados del servidor).
  insert into cotizacion_detalles (cotizacion_id, flor_id, cantidad, precio_unitario_historico, subtotal_linea)
  select v_cot_id,
         f.id,
         (it->>'cantidad')::int,
         f.precio_venta,
         (it->>'cantidad')::int * f.precio_venta
  from jsonb_array_elements(p_items) as it
  join flores f on f.id = (it->>'flor_id')::bigint
  where (it->>'cantidad')::int > 0;

  return v_numero;
end;
$$;

-- Solo anon (visitantes) y authenticated (admin) pueden EJECUTAR la función.
revoke all on function public.crear_cotizacion_publica(text, text, date, text, jsonb) from public;
grant execute on function public.crear_cotizacion_publica(text, text, date, text, jsonb) to anon, authenticated;
