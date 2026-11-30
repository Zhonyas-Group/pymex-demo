-- ============================================================================
-- Estado de pago de facturas (Pendiente / Parcial / Pagada)
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de facturacion.sql. Es IDEMPOTENTE.
--
-- Explícitamente FUERA de alcance: NCF / facturación electrónica (e-CF) / ITBIS.
-- Esto es solo seguimiento de cobro — una factura sigue siendo "no fiscal"
-- (ver la nota al inicio de facturacion.sql, que sigue vigente).
--
-- Se registran los pagos como bitácora (factura_pagos), no como un simple
-- flag "pagada"/"no pagada": permite abonos parciales reales a lo largo del
-- tiempo. El saldo pendiente y el estado de pago se DERIVAN siempre de esa
-- bitácora (saldo_pagos_por_factura(), abajo) — nunca se guardan como columna
-- en `facturas`, mismo motivo que stock_disponible_por_producto() en
-- reservas.sql no se guarda en `productos`: evita que dos fuentes de verdad
-- se desincronicen.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Esquema. Mismo patrón que factura_detalles (empresa_id heredado de la
--    factura padre).
-- ----------------------------------------------------------------------------
create table if not exists factura_pagos (
  id             bigint generated always as identity primary key,
  factura_id     bigint not null references facturas(id) on delete cascade,
  empresa_id     bigint not null references empresas(id) on delete cascade,
  fecha          date not null,
  monto          numeric(12,2) not null check (monto > 0),
  metodo_pago    text not null default 'Efectivo' check (metodo_pago in ('Efectivo', 'Transferencia', 'Tarjeta', 'Otro')),
  observaciones  text,
  creado_en      timestamptz not null default now()
);
create index if not exists idx_facturapagos_factura on factura_pagos(factura_id);

alter table factura_pagos enable row level security;

create or replace function public.asignar_empresa_id_pago_factura()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.empresa_id is null then
    select empresa_id into new.empresa_id from facturas where id = new.factura_id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_00_facturapagos_asignar_empresa on factura_pagos;
create trigger trg_00_facturapagos_asignar_empresa
  before insert on factura_pagos
  for each row execute function public.asignar_empresa_id_pago_factura();


-- ----------------------------------------------------------------------------
-- 2) RLS: solo lectura vía política de tabla — toda escritura pasa por las RPC
--    de abajo (SECURITY DEFINER), mismo patrón que facturas/factura_detalles.
-- ----------------------------------------------------------------------------
drop policy if exists "factura_pagos_select" on factura_pagos;
create policy "factura_pagos_select" on factura_pagos for select to authenticated
  using (public.tiene_permiso(empresa_id, 'facturas.ver'));


-- ----------------------------------------------------------------------------
-- 3) RPC: registrar un pago (abono) sobre una factura Emitida.
-- ----------------------------------------------------------------------------
create or replace function public.registrar_pago_factura(
  p_factura_id     bigint,
  p_monto          numeric,
  p_metodo_pago    text,
  p_fecha          date,
  p_observaciones  text
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_factura   record;
  v_pagado    numeric(12,2);
  v_pago_id   bigint;
begin
  -- Se lee la factura PRIMERO y el permiso se evalúa con el empresa_id DE ESA
  -- FILA, no con mi_empresa_id() de quien llama — mismo motivo documentado en
  -- anular_factura/cambiar_estado_cotizacion: al ser SECURITY DEFINER esta
  -- función se salta RLS, así que sin este orden cualquier usuario autenticado
  -- podría registrar un pago sobre la factura de OTRA empresa adivinando su id.
  select id, empresa_id, total, estado into v_factura
    from facturas where id = p_factura_id for update;
  if not found then
    raise exception 'La factura no existe.';
  end if;
  if not public.tiene_permiso(v_factura.empresa_id, 'facturas.registrar_pago') then
    raise exception 'No autorizado.';
  end if;
  if v_factura.estado <> 'Emitida' then
    raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.';
  end if;
  if p_monto is null or p_monto <= 0 then
    raise exception 'El monto debe ser mayor que cero.';
  end if;

  select coalesce(sum(monto), 0) into v_pagado from factura_pagos where factura_id = p_factura_id;
  if v_pagado + p_monto > v_factura.total then
    raise exception 'El monto excede el saldo pendiente de la factura.';
  end if;

  insert into factura_pagos (factura_id, fecha, monto, metodo_pago, observaciones)
  values (p_factura_id, p_fecha, p_monto, coalesce(nullif(btrim(coalesce(p_metodo_pago, '')), ''), 'Efectivo'),
          nullif(btrim(coalesce(p_observaciones, '')), ''))
  returning id into v_pago_id;

  return v_pago_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 4) RPC: eliminar un pago (corregir un abono mal registrado).
-- ----------------------------------------------------------------------------
create or replace function public.eliminar_pago_factura(p_pago_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pago  record;
begin
  select id, empresa_id into v_pago from factura_pagos where id = p_pago_id for update;
  if not found then
    raise exception 'El pago no existe.';
  end if;
  if not public.tiene_permiso(v_pago.empresa_id, 'facturas.registrar_pago') then
    raise exception 'No autorizado.';
  end if;

  delete from factura_pagos where id = p_pago_id;
end;
$$;


-- ----------------------------------------------------------------------------
-- 5) Saldo por factura (para FacturasView): mismo patrón que
--    stock_disponible_por_producto() en reservas.sql — agregado SECURITY
--    DEFINER sin filtrar por empresa en el cuerpo (server/routes/data.ts lo
--    fusiona solo sobre las facturas que el caller ya obtuvo vía RLS, igual
--    que hace con productos/stock).
-- ----------------------------------------------------------------------------
create or replace function public.saldo_pagos_por_factura()
returns table(factura_id bigint, pagado numeric, saldo numeric)
language sql
security definer
set search_path = public
stable
as $$
  select f.id as factura_id,
         coalesce(p.pagado, 0)::numeric(12,2) as pagado,
         greatest(f.total - coalesce(p.pagado, 0), 0)::numeric(12,2) as saldo
  from facturas f
  left join (
    select factura_id, sum(monto) as pagado
    from factura_pagos
    group by factura_id
  ) p on p.factura_id = f.id;
$$;


-- ----------------------------------------------------------------------------
-- 6) Permisos de ejecución (solo authenticated, igual que crear_factura_pos /
--    anular_factura — sin acceso anónimo).
-- ----------------------------------------------------------------------------
revoke all on function public.registrar_pago_factura(bigint, numeric, text, date, text) from public;
grant execute on function public.registrar_pago_factura(bigint, numeric, text, date, text) to authenticated;

revoke all on function public.eliminar_pago_factura(bigint) from public;
grant execute on function public.eliminar_pago_factura(bigint) to authenticated;

revoke all on function public.saldo_pagos_por_factura() from public;
grant execute on function public.saldo_pagos_por_factura() to authenticated;
