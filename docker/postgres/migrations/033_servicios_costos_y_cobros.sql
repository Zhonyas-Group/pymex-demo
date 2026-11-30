-- Servicios sin unidades, costo histórico y cobros auditables con anticipos.

alter table public.productos
  add column if not exists costo_estimado numeric(12,2) not null default 0
    check (costo_estimado >= 0);

alter table public.cotizacion_detalles
  add column if not exists costo_unitario_historico numeric(12,2) not null default 0
    check (costo_unitario_historico >= 0);
alter table public.factura_detalles
  add column if not exists costo_unitario_historico numeric(12,2) not null default 0
    check (costo_unitario_historico >= 0);

alter table public.cotizaciones
  add column if not exists fecha_vencimiento date,
  add column if not exists condiciones_pago text;

create or replace function public._registrar_venta_productos(p_items jsonb,p_observaciones text,p_fecha date)
returns void language plpgsql security definer set search_path=public as $$
declare r record;
begin
 for r in select (it->>'producto_id')::bigint producto_id,(it->>'cantidad')::int cantidad
   from jsonb_array_elements(p_items) it join productos p on p.id=(it->>'producto_id')::bigint and p.tipo='Producto'
 loop
  insert into salidas(fecha,producto_id,cantidad,motivo,observaciones) values(p_fecha,r.producto_id,r.cantidad,'Venta',p_observaciones);
  update productos set cantidad_disponible=cantidad_disponible-r.cantidad,actualizado_en=now() where id=r.producto_id;
 end loop;
end; $$;

create or replace function public._revertir_venta_productos(p_items jsonb,p_observaciones text,p_fecha date)
returns void language plpgsql security definer set search_path=public as $$
declare r record;
begin
 for r in select (it->>'producto_id')::bigint producto_id,(it->>'cantidad')::int cantidad
   from jsonb_array_elements(p_items) it join productos p on p.id=(it->>'producto_id')::bigint and p.tipo='Producto'
 loop
  insert into entradas(fecha,producto_id,cantidad,precio_compra_historico,observaciones,tipo_movimiento)
  values(p_fecha,r.producto_id,r.cantidad,coalesce((select e.precio_compra_historico from entradas e where e.producto_id=r.producto_id order by e.id desc limit 1),0),p_observaciones,'Compensatoria');
  update productos set cantidad_disponible=cantidad_disponible+r.cantidad,actualizado_en=now() where id=r.producto_id;
 end loop;
end; $$;

alter table public.factura_pagos
  add column if not exists numero_recibo text,
  add column if not exists referencia text,
  add column if not exists descripcion_metodo text,
  add column if not exists registrado_por uuid references auth.users(id) on delete restrict,
  add column if not exists anulado_por uuid references auth.users(id) on delete restrict,
  add column if not exists anulado_en timestamptz,
  add column if not exists motivo_anulacion text;

revoke all on function public.eliminar_pago_factura(bigint) from public, authenticated;

create unique index if not exists idx_factura_pagos_empresa_recibo
  on public.factura_pagos(empresa_id, numero_recibo) where numero_recibo is not null;

create or replace function public.factura_pagos_completar_auditoria()
returns trigger language plpgsql security definer set search_path=public as $$
declare v_anio text; v_next int;
begin
  if new.registrado_por is null then new.registrado_por := auth.uid(); end if;
  if new.numero_recibo is null then
    v_anio := to_char(coalesce(new.fecha,current_date),'YYYY');
    perform pg_advisory_xact_lock(hashtext('recibo:'||new.empresa_id::text||':'||v_anio));
    select coalesce(max((substring(numero_recibo from '(\d+)$'))::int),0)+1 into v_next
      from factura_pagos where empresa_id=new.empresa_id and numero_recibo like 'REC-'||v_anio||'-%';
    new.numero_recibo := 'REC-'||v_anio||'-'||lpad(v_next::text,4,'0');
  end if;
  return new;
end; $$;
drop trigger if exists trg_10_factura_pagos_auditoria on public.factura_pagos;
create trigger trg_10_factura_pagos_auditoria before insert on public.factura_pagos
for each row execute function public.factura_pagos_completar_auditoria();

create or replace function public.validar_detalle_servicio()
returns trigger language plpgsql set search_path=public as $$
declare v_producto record;
begin
  select tipo,costo_estimado into v_producto from productos where id=new.producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then
    if new.cantidad<>1 then raise exception 'Los servicios deben registrarse una sola vez y no admiten cantidades.'; end if;
    if tg_op='INSERT' or new.costo_unitario_historico is null then
      new.costo_unitario_historico := round(v_producto.costo_estimado,2);
    end if;
    if new.precio_unitario_historico < new.costo_unitario_historico then
      raise exception 'El precio del servicio no puede ser menor que su costo estimado.';
    end if;
    new.subtotal_linea := round(new.precio_unitario_historico,2);
  end if;
  return new;
end; $$;
drop trigger if exists trg_30_cotizacion_detalle_servicio on public.cotizacion_detalles;
create trigger trg_30_cotizacion_detalle_servicio before insert or update on public.cotizacion_detalles
for each row execute function public.validar_detalle_servicio();
drop trigger if exists trg_30_factura_detalle_servicio on public.factura_detalles;
create trigger trg_30_factura_detalle_servicio before insert or update on public.factura_detalles
for each row execute function public.validar_detalle_servicio();

create or replace function public.precio_sugerido_cotizacion(
  p_producto_id bigint,p_sucursal_id bigint,p_fecha date,p_cantidad integer
) returns numeric language plpgsql security definer set search_path=public stable as $$
declare v_producto record; v_costo numeric(12,2); v_factor numeric;
begin
  select tipo,precio_venta,costo_estimado into v_producto from productos where id=p_producto_id;
  if not found then raise exception 'El producto o servicio no existe.'; end if;
  if v_producto.tipo='Servicio' then return greatest(round(v_producto.precio_venta,2),round(v_producto.costo_estimado,2)); end if;
  select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0)
    into v_costo from entradas where producto_id=p_producto_id and sucursal_id=p_sucursal_id
      and fecha<=p_fecha and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%';
  v_factor:=case when p_cantidad>=24 then .85 when p_cantidad>=12 then .90 when p_cantidad>=6 then .95 else 1 end;
  return greatest(round(v_producto.precio_venta*v_factor,2),coalesce(v_costo,0));
end; $$;

create or replace function public.aplicar_precios_documento_interno(
  p_tipo text,p_numero text,p_fecha date,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_documento record; v_item jsonb; v_producto record;
  v_precio numeric(12,2); v_costo numeric(12,2); v_cantidad int; v_actualizadas int;
begin
  if p_tipo not in ('cotizacion','factura') then raise exception 'El tipo de documento no es válido.'; end if;
  if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Debe agregar al menos un artículo.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,case when p_tipo='cotizacion' then 'cotizaciones.crear' else 'facturas.crear' end) then raise exception 'No autorizado.'; end if;
  if p_tipo='cotizacion' then
    select id,empresa_id,sucursal_id into v_documento from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id for update;
  else
    select id,empresa_id,sucursal_id into v_documento from facturas where numero_factura=p_numero and empresa_id=v_empresa_id for update;
  end if;
  if not found then raise exception 'El documento no existe.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado
      into v_producto from productos where id=(v_item->>'producto_id')::bigint and empresa_id=v_empresa_id;
    if not found then raise exception 'Uno o más productos no están disponibles.'; end if;
    v_cantidad:=(v_item->>'cantidad')::int;
    if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
    if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
    else select coalesce(round(sum(cantidad*precio_compra_historico)/nullif(sum(cantidad),0),2),0) into v_costo
      from entradas where producto_id=v_producto.id and sucursal_id=v_documento.sucursal_id and fecha<=p_fecha
        and lower(coalesce(observaciones,'')) not like 'entrada compensatoria%'; end if;
    v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
    if v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
    if v_producto.tipo='Producto' and v_precio>v_producto.precio_venta then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_producto.precio_venta,'FM999999999990.00'); end if;
    if p_tipo='cotizacion' then
      update cotizacion_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where cotizacion_id=v_documento.id and producto_id=v_producto.id;
    else
      update factura_detalles set cantidad=v_cantidad,precio_unitario_historico=v_precio,costo_unitario_historico=v_costo,subtotal_linea=round(v_cantidad*v_precio,2)
       where factura_id=v_documento.id and producto_id=v_producto.id;
    end if;
    get diagnostics v_actualizadas=row_count;
    if v_actualizadas<>1 then raise exception 'No se pudo aplicar el precio a una línea del documento.'; end if;
  end loop;
  if p_tipo='cotizacion' then update cotizaciones set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from cotizacion_detalles where cotizacion_id=v_documento.id)x where id=v_documento.id;
  else update facturas set subtotal=x.total,total=x.total from (select coalesce(sum(subtotal_linea),0)::numeric(12,2) total from factura_detalles where factura_id=v_documento.id)x where id=v_documento.id; end if;
end; $$;

create table if not exists public.anticipos (
  id bigint generated always as identity primary key,
  empresa_id bigint not null references empresas(id) on delete cascade,
  sucursal_id bigint not null references sucursales(id) on delete restrict,
  cliente_id bigint not null references clientes(id) on delete restrict,
  cotizacion_id bigint references cotizaciones(id) on delete restrict,
  cita_id bigint references citas(id) on delete restrict,
  numero_recibo text not null,
  fecha date not null,
  monto numeric(12,2) not null check(monto>0),
  metodo_pago text not null check(metodo_pago in('Efectivo','Transferencia','Tarjeta','Otro')),
  referencia text,
  descripcion_metodo text,
  observaciones text,
  estado text not null default 'Activo' check(estado in('Activo','Anulado')),
  registrado_por uuid not null references auth.users(id) on delete restrict,
  anulado_por uuid references auth.users(id) on delete restrict,
  anulado_en timestamptz,
  motivo_anulacion text,
  creado_en timestamptz not null default now(),
  unique(empresa_id,numero_recibo),
  check(num_nonnulls(cotizacion_id,cita_id)=1)
);
create table if not exists public.anticipo_aplicaciones (
  id bigint generated always as identity primary key,
  anticipo_id bigint not null references anticipos(id) on delete restrict,
  factura_id bigint not null references facturas(id) on delete restrict,
  monto numeric(12,2) not null check(monto>0),
  aplicado_por uuid not null references auth.users(id) on delete restrict,
  creado_en timestamptz not null default now(),
  unique(anticipo_id,factura_id)
);
create index if not exists idx_anticipos_sucursal_fecha on anticipos(sucursal_id,fecha desc);
create index if not exists idx_anticipo_aplicaciones_factura on anticipo_aplicaciones(factura_id);
alter table anticipos enable row level security;
alter table anticipo_aplicaciones enable row level security;
create policy anticipos_lectura on anticipos for select to authenticated using(
  public.tiene_permiso(empresa_id,'anticipos.ver') or public.tiene_permiso(empresa_id,'facturas.crear')
);
create policy anticipos_insertar on anticipos for insert to authenticated with check(
  empresa_id=public.mi_empresa_id() and sucursal_id=public.mi_sucursal_id()
  and registrado_por=auth.uid() and public.tiene_permiso(empresa_id,'anticipos.registrar')
);
create policy anticipos_actualizar on anticipos for update to authenticated using(
  empresa_id=public.mi_empresa_id() and sucursal_id=public.mi_sucursal_id()
  and (public.tiene_permiso(empresa_id,'anticipos.anular') or public.tiene_permiso(empresa_id,'anticipos.aplicar') or public.tiene_permiso(empresa_id,'facturas.crear'))
) with check(empresa_id=public.mi_empresa_id() and sucursal_id=public.mi_sucursal_id());
create policy anticipo_aplicaciones_lectura on anticipo_aplicaciones for select to authenticated using(exists(select 1 from anticipos a where a.id=anticipo_id and (
  public.tiene_permiso(a.empresa_id,'anticipos.ver') or public.tiene_permiso(a.empresa_id,'anticipos.anular') or public.tiene_permiso(a.empresa_id,'anticipos.aplicar') or public.tiene_permiso(a.empresa_id,'facturas.crear')
)));
create policy anticipo_aplicaciones_insertar on anticipo_aplicaciones for insert to authenticated with check(
  aplicado_por=auth.uid() and exists(select 1 from anticipos a where a.id=anticipo_id and a.empresa_id=public.mi_empresa_id() and a.sucursal_id=public.mi_sucursal_id()
    and (public.tiene_permiso(a.empresa_id,'anticipos.aplicar') or public.tiene_permiso(a.empresa_id,'facturas.crear')))
);
create policy anticipo_aplicaciones_actualizar on anticipo_aplicaciones for update to authenticated using(
  exists(select 1 from anticipos a where a.id=anticipo_id and a.empresa_id=public.mi_empresa_id() and a.sucursal_id=public.mi_sucursal_id()
    and public.tiene_permiso(a.empresa_id,'anticipos.aplicar'))
) with check(exists(select 1 from anticipos a where a.id=anticipo_id and a.empresa_id=public.mi_empresa_id() and a.sucursal_id=public.mi_sucursal_id()));

create or replace function public.saldo_pagos_por_factura()
returns table(factura_id bigint,pagado numeric,saldo numeric) language sql security definer set search_path=public stable as $$
 select f.id,
   (coalesce(p.pagado,0)+coalesce(a.aplicado,0))::numeric(12,2),
   greatest(f.total-coalesce(p.pagado,0)-coalesce(a.aplicado,0),0)::numeric(12,2)
 from facturas f
 left join(select factura_id,sum(monto) pagado from factura_pagos where estado='Activo' group by factura_id)p on p.factura_id=f.id
 left join(select aa.factura_id,sum(aa.monto) aplicado from anticipo_aplicaciones aa join anticipos a on a.id=aa.anticipo_id and a.estado='Activo' group by aa.factura_id)a on a.factura_id=f.id;
$$;

create or replace function public.actualizar_condiciones_documento(
 p_tipo text,p_numero text,p_fecha_vencimiento date,p_condiciones_pago text
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_fecha date; v_permitido boolean;
begin
 v_empresa_id:=public.mi_empresa_id(); v_sucursal_id:=public.mi_sucursal_id();
 if v_empresa_id is null or v_sucursal_id is null then raise exception 'No hay una empresa y sucursal activas.'; end if;
 if p_tipo='cotizacion' then
  v_permitido:=public.tiene_permiso(v_empresa_id,'cotizaciones.crear') or public.tiene_permiso(v_empresa_id,'cotizaciones.editar');
  select fecha into v_fecha from cotizaciones where numero_cotizacion=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
  if not found then raise exception 'La cotización no existe.'; end if;
  if not v_permitido then raise exception 'No autorizado.'; end if;
  if p_fecha_vencimiento is not null and p_fecha_vencimiento<v_fecha then raise exception 'El vencimiento no puede ser anterior a la cotización.'; end if;
  update cotizaciones set fecha_vencimiento=p_fecha_vencimiento,condiciones_pago=nullif(btrim(coalesce(p_condiciones_pago,'')),'') where numero_cotizacion=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
 elsif p_tipo='factura' then
  if not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
  select fecha into v_fecha from facturas where numero_factura=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
  if not found then raise exception 'La factura no existe.'; end if;
  if p_fecha_vencimiento is not null and p_fecha_vencimiento<v_fecha then raise exception 'El vencimiento no puede ser anterior a la factura.'; end if;
  update facturas set fecha_vencimiento=p_fecha_vencimiento,condiciones_pago=nullif(btrim(coalesce(p_condiciones_pago,'')),'') where numero_factura=p_numero and empresa_id=v_empresa_id and sucursal_id=v_sucursal_id;
 else raise exception 'El tipo de documento no es válido.';
 end if;
end; $$;
revoke all on function public.actualizar_condiciones_documento(text,text,date,text) from public;
grant execute on function public.actualizar_condiciones_documento(text,text,date,text) to authenticated;

create or replace function public.sincronizar_factura_desde_cotizacion(p_numero text)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_empresa_id bigint;
begin
 v_empresa_id:=public.mi_empresa_id();
 select f.id,f.cotizacion_id,f.sucursal_id into v_factura from facturas f where f.numero_factura=p_numero and f.empresa_id=v_empresa_id for update;
 if not found or v_factura.cotizacion_id is null then raise exception 'La factura derivada no existe.'; end if;
 if v_factura.sucursal_id<>public.mi_sucursal_id() or not public.tiene_permiso(v_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
 update factura_detalles fd set costo_unitario_historico=cd.costo_unitario_historico
   from cotizacion_detalles cd where fd.factura_id=v_factura.id and cd.cotizacion_id=v_factura.cotizacion_id and cd.producto_id=fd.producto_id;
 update facturas f set fecha_vencimiento=case when c.fecha_vencimiento is null then null else greatest(c.fecha_vencimiento,f.fecha) end,condiciones_pago=c.condiciones_pago
   from cotizaciones c where f.id=v_factura.id and c.id=v_factura.cotizacion_id;
end; $$;
revoke all on function public.sincronizar_factura_desde_cotizacion(text) from public;
grant execute on function public.sincronizar_factura_desde_cotizacion(text) to authenticated;

create or replace function public.aplicar_anticipos_cotizacion(p_factura_id bigint,p_cotizacion_id bigint)
returns void language plpgsql security definer set search_path=public as $$
declare v_factura record; v_anticipo record; v_restante numeric(12,2); v_aplicar numeric(12,2);
begin
 select id,empresa_id,sucursal_id,cliente_id,cotizacion_id,total into v_factura from facturas where id=p_factura_id for update;
 if not found or v_factura.cotizacion_id<>p_cotizacion_id then raise exception 'La factura no corresponde a la cotización.'; end if;
 if v_factura.empresa_id<>public.mi_empresa_id() or v_factura.sucursal_id<>public.mi_sucursal_id() or not public.tiene_permiso(v_factura.empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
 select greatest(coalesce(saldo,v_factura.total),0) into v_restante from public.saldo_pagos_por_factura() where factura_id=v_factura.id;
 for v_anticipo in
  select a.id,greatest(a.monto-coalesce((select sum(aa.monto) from anticipo_aplicaciones aa where aa.anticipo_id=a.id),0),0) disponible
    from anticipos a where a.cotizacion_id=p_cotizacion_id and a.cliente_id=v_factura.cliente_id and a.empresa_id=v_factura.empresa_id and a.sucursal_id=v_factura.sucursal_id and a.estado='Activo'
    order by a.fecha,a.id for update
 loop
  exit when v_restante<=0;
  v_aplicar:=round(least(v_restante,v_anticipo.disponible),2);
  if v_aplicar>0 then
   insert into anticipo_aplicaciones(anticipo_id,factura_id,monto,aplicado_por) values(v_anticipo.id,v_factura.id,v_aplicar,auth.uid())
   on conflict(anticipo_id,factura_id) do update set monto=anticipo_aplicaciones.monto+excluded.monto;
   v_restante:=round(v_restante-v_aplicar,2);
  end if;
 end loop;
end; $$;
revoke all on function public.aplicar_anticipos_cotizacion(bigint,bigint) from public;
grant execute on function public.aplicar_anticipos_cotizacion(bigint,bigint) to authenticated;

create or replace function public.liberar_anticipos_factura_anulada()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.estado='Anulada' and old.estado is distinct from new.estado then
  delete from anticipo_aplicaciones where factura_id=new.id;
 end if;
 return new;
end; $$;
drop trigger if exists trg_90_liberar_anticipos_factura on facturas;
create trigger trg_90_liberar_anticipos_factura after update of estado on facturas
for each row execute function public.liberar_anticipos_factura_anulada();

create or replace function public.registrar_pago_factura(
 p_factura_id bigint,p_monto numeric,p_metodo_pago text,p_fecha date,p_observaciones text,
 p_referencia text default null,p_descripcion_metodo text default null
) returns bigint language plpgsql security definer set search_path=public as $$
declare v_factura record; v_pagado numeric; v_id bigint; v_metodo text;
begin
 select id,empresa_id,sucursal_id,total,estado into v_factura from facturas where id=p_factura_id for update;
 if not found then raise exception 'La factura no existe.'; end if;
 if not public.tiene_permiso(v_factura.empresa_id,'facturas.registrar_pago') then raise exception 'No autorizado.'; end if;
 if v_factura.sucursal_id<>public.mi_sucursal_id() then raise exception 'La factura no pertenece a la sucursal activa.'; end if;
 if v_factura.estado<>'Emitida' then raise exception 'Solo se pueden registrar pagos sobre facturas Emitidas.'; end if;
 if p_monto is null or p_monto<=0 then raise exception 'El monto debe ser mayor que cero.'; end if;
 if p_fecha is null or p_fecha>current_date then raise exception 'La fecha del pago no puede ser futura.'; end if;
 v_metodo:=coalesce(nullif(btrim(p_metodo_pago),''),'Efectivo');
 if v_metodo not in('Efectivo','Transferencia','Tarjeta','Otro') then raise exception 'El método de pago no es válido.'; end if;
 if v_metodo in('Transferencia','Tarjeta') and coalesce(btrim(p_referencia),'')='' then raise exception 'La referencia del pago es obligatoria.'; end if;
 if v_metodo='Otro' and coalesce(btrim(p_descripcion_metodo),'')='' then raise exception 'Describe el método de pago utilizado.'; end if;
 select coalesce(pagado,0) into v_pagado from public.saldo_pagos_por_factura() where factura_id=p_factura_id;
 if v_pagado+p_monto>v_factura.total then raise exception 'El monto excede el saldo pendiente de la factura.'; end if;
 insert into factura_pagos(factura_id,fecha,monto,metodo_pago,referencia,descripcion_metodo,observaciones)
 values(p_factura_id,p_fecha,round(p_monto,2),v_metodo,nullif(btrim(p_referencia),''),nullif(btrim(p_descripcion_metodo),''),nullif(btrim(p_observaciones),'')) returning id into v_id;
 return v_id;
end; $$;

create or replace function public.anular_pago_factura(p_pago_id bigint,p_motivo text)
returns void language plpgsql security definer set search_path=public as $$
declare v_pago record;
begin
 select p.id,p.empresa_id,p.estado,f.sucursal_id into v_pago from factura_pagos p join facturas f on f.id=p.factura_id where p.id=p_pago_id for update;
 if not found then raise exception 'El pago no existe.'; end if;
 if not public.tiene_permiso(v_pago.empresa_id,'facturas.anular_pago') then raise exception 'No autorizado.'; end if;
 if v_pago.sucursal_id<>public.mi_sucursal_id() then raise exception 'El pago no pertenece a la sucursal activa.'; end if;
 if v_pago.estado='Anulado' then raise exception 'El pago ya fue anulado.'; end if;
 if char_length(btrim(coalesce(p_motivo,'')))<3 then raise exception 'Indica el motivo de la anulación.'; end if;
 update factura_pagos set estado='Anulado',motivo_anulacion=btrim(p_motivo),anulado_por=auth.uid(),anulado_en=now() where id=p_pago_id;
end; $$;

revoke all on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) from public;
grant execute on function public.registrar_pago_factura(bigint,numeric,text,date,text,text,text) to authenticated;
revoke all on function public.anular_pago_factura(bigint,text) from public;
grant execute on function public.anular_pago_factura(bigint,text) to authenticated;

create or replace function public.editar_cotizacion(
 p_id bigint,p_cliente_id bigint,p_fecha date,p_observaciones text,p_items jsonb
) returns void language plpgsql security definer set search_path=public as $$
declare v_empresa_id bigint; v_sucursal_id bigint; v_cliente_actual bigint; v_estado text; v_subtotal numeric(12,2);
 v_distintas int; v_propios int; v_item jsonb; v_producto record; v_cantidad int;
 v_precio numeric(12,2); v_costo numeric(12,2); v_precio_lista numeric(12,2);
begin
 select empresa_id,sucursal_id,estado,cliente_id into v_empresa_id,v_sucursal_id,v_estado,v_cliente_actual from cotizaciones where id=p_id for update;
 if not found then raise exception 'Cotización no encontrada.'; end if;
 if not public.tiene_permiso(v_empresa_id,'cotizaciones.editar') then raise exception 'No autorizado.'; end if;
 if v_sucursal_id<>public.mi_sucursal_id() then raise exception 'La cotización no pertenece a la sucursal activa.'; end if;
 if v_estado<>'Pendiente' then raise exception 'Solo se pueden editar cotizaciones en estado Pendiente.'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'La cotización debe incluir al menos un ítem.'; end if;
 if exists(select 1 from jsonb_array_elements(p_items) it where (it->>'cantidad')::int<=0) then raise exception 'Todas las cantidades deben ser mayores que cero.'; end if;
 if exists(select 1 from(select (it->>'producto_id')::bigint id,count(*) c from jsonb_array_elements(p_items) it group by 1)x where c>1) then raise exception 'Cada producto o servicio debe aparecer una sola vez.'; end if;
 v_distintas:=(select count(distinct (it->>'producto_id')::bigint) from jsonb_array_elements(p_items)it);
 select count(*) into v_propios from(select distinct (it->>'producto_id')::bigint id from jsonb_array_elements(p_items)it)req join productos p on p.id=req.id and p.empresa_id=v_empresa_id and p.estado='Activo';
 if v_propios<>v_distintas then raise exception 'Uno o más productos no están disponibles.'; end if;
 if p_cliente_id is not null and not exists(select 1 from clientes where id=p_cliente_id and empresa_id=v_empresa_id) then raise exception 'El cliente seleccionado no pertenece a esta empresa.'; end if;
 if p_cliente_id is not null and p_cliente_id<>v_cliente_actual and exists(select 1 from anticipos where cotizacion_id=p_id and estado='Activo') then raise exception 'No se puede cambiar el cliente de una cotización con anticipos activos.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
  v_cantidad:=(v_item->>'cantidad')::int;
  select id,nombre,tipo,round(precio_venta,2) precio_venta,round(costo_estimado,2) costo_estimado into v_producto from productos where id=(v_item->>'producto_id')::bigint;
  if v_producto.tipo='Servicio' and v_cantidad<>1 then raise exception 'Los servicios no admiten cantidades.'; end if;
  v_precio_lista:=v_producto.precio_venta;
  if v_producto.tipo='Servicio' then v_costo:=v_producto.costo_estimado;
  else select coalesce(round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2),0) into v_costo from entradas e where e.producto_id=v_producto.id and e.sucursal_id=v_sucursal_id and e.fecha<=p_fecha and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'; end if;
  v_costo:=coalesce(v_costo,0);
  if v_producto.tipo='Producto' and v_precio_lista<v_costo then raise exception 'El precio de venta de % es menor que su costo (%). Actualiza el precio de lista antes de cotizar.',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  v_precio:=round((v_item->>'precio_unitario_historico')::numeric,2);
  if not(v_precio>=0) then raise exception 'El precio de % no es válido.',v_producto.nombre; end if;
  if v_precio<v_costo then raise exception 'El precio de % no puede ser menor que su costo (%).',v_producto.nombre,to_char(v_costo,'FM999999999990.00'); end if;
  if v_producto.tipo='Producto' and v_precio>v_precio_lista then raise exception 'El precio de % no puede superar su precio de venta (%).',v_producto.nombre,to_char(v_precio_lista,'FM999999999990.00'); end if;
 end loop;
 delete from cotizacion_detalles where cotizacion_id=p_id;
 insert into cotizacion_detalles(cotizacion_id,producto_id,cantidad,precio_unitario_historico,subtotal_linea)
 select p_id,(it->>'producto_id')::bigint,(it->>'cantidad')::int,round((it->>'precio_unitario_historico')::numeric,2),round((it->>'cantidad')::int*(it->>'precio_unitario_historico')::numeric,2) from jsonb_array_elements(p_items)it;
 select coalesce(sum(subtotal_linea),0) into v_subtotal from cotizacion_detalles where cotizacion_id=p_id;
 update cotizaciones set cliente_id=coalesce(p_cliente_id,cliente_id),fecha=p_fecha,observaciones=nullif(btrim(coalesce(p_observaciones,'')),''),subtotal=v_subtotal,total=v_subtotal where id=p_id;
end; $$;
revoke all on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) from public;
grant execute on function public.editar_cotizacion(bigint,bigint,date,text,jsonb) to authenticated;
