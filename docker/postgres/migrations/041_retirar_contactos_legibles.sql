-- Segunda fase: una vez que existe la copia cifrada, retirar de las columnas
-- operativas los datos privados de clientes y proveedores. Se conservan las
-- columnas por compatibilidad estructural, pero solo contienen marcadores.

create or replace function public.contactos_pendientes_depuracion(p_limite integer default 200)
returns table(entidad text, id bigint)
language sql security definer set search_path=public as $$
  select 'cliente'::text,c.id from clientes c
   where c.datos_cifrados is not null
     and c.nombre <> 'Cliente sin especificar'
     and (c.nombre <> '[dato cifrado]' or c.telefono <> '[dato cifrado]' or c.rnc is not null
          or c.correo is not null or c.direccion is not null or c.persona_contacto is not null)
  union all
  select 'proveedor'::text,p.id from proveedores p
   where p.datos_cifrados is not null
     and (p.nombre <> '[dato cifrado]' or p.empresa <> '[dato cifrado]' or p.telefono <> '[dato cifrado]'
          or p.correo is not null or p.direccion is not null)
  limit greatest(1,least(coalesce(p_limite,200),1000));
$$;

create or replace function public.depurar_contacto_legible(p_entidad text,p_id bigint)
returns void language plpgsql security definer set search_path=public as $$
begin
  if p_entidad='cliente' then
    update clientes set nombre='[dato cifrado]',nombres='[dato cifrado]',apellidos=null,
      rnc=null,persona_contacto=null,telefono='[dato cifrado]',correo=null,direccion=null
    where id=p_id and datos_cifrados is not null and nombre<>'Cliente sin especificar';
  elsif p_entidad='proveedor' then
    update proveedores set nombre='[dato cifrado]',empresa='[dato cifrado]',telefono='[dato cifrado]',
      correo=null,direccion=null where id=p_id and datos_cifrados is not null;
  else raise exception 'Entidad de cifrado inválida.';
  end if;
end; $$;

revoke all on function public.contactos_pendientes_depuracion(integer) from public,anon,authenticated;
revoke all on function public.depurar_contacto_legible(text,bigint) from public,anon,authenticated;
grant execute on function public.contactos_pendientes_depuracion(integer) to authenticator;
grant execute on function public.depurar_contacto_legible(text,bigint) to authenticator;

create or replace function public.guardar_cifrado_cliente_documento(
  p_tipo text,p_numero text,p_empresa_id bigint,p_datos_cifrados text,p_telefono_hash text
) returns void language plpgsql security definer set search_path=public as $$
declare v_cliente_id bigint;
begin
  if p_datos_cifrados is null or p_datos_cifrados not like 'pymex:v1:%' then raise exception 'Carga cifrada inválida.'; end if;
  if p_tipo='cotizacion' then
    select cliente_id into v_cliente_id from cotizaciones where empresa_id=p_empresa_id and numero_cotizacion=p_numero;
    if auth.role()='anon' then
      if v_cliente_id is null then raise exception 'Cotización inválida.'; end if;
    elsif not public.tiene_permiso(p_empresa_id,'cotizaciones.crear') then raise exception 'No autorizado.'; end if;
  elsif p_tipo='factura' then
    if auth.role()<>'authenticated' or not public.tiene_permiso(p_empresa_id,'facturas.crear') then raise exception 'No autorizado.'; end if;
    select cliente_id into v_cliente_id from facturas where empresa_id=p_empresa_id and numero_factura=p_numero;
  else raise exception 'Tipo de documento inválido.'; end if;
  if v_cliente_id is null then raise exception 'Documento inválido.'; end if;
  update clientes set datos_cifrados=p_datos_cifrados,telefono_hash=p_telefono_hash
   where id=v_cliente_id and empresa_id=p_empresa_id;
  perform public.depurar_contacto_legible('cliente',v_cliente_id);
end; $$;
revoke all on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) from public;
grant execute on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) to anon,authenticated;

create or replace function public.clientes_cifrados_autorizados(p_permiso text)
returns table(id bigint,datos_cifrados text)
language plpgsql security definer stable set search_path=public as $$
declare v_empresa_id bigint;
begin
  if p_permiso not in ('clientes.ver','cotizaciones.ver','facturas.ver','reportes.ver') then raise exception 'Permiso inválido.'; end if;
  v_empresa_id:=public.mi_empresa_id();
  if v_empresa_id is null or not public.tiene_permiso(v_empresa_id,p_permiso) then raise exception 'No autorizado.'; end if;
  return query select c.id,c.datos_cifrados from clientes c where c.empresa_id=v_empresa_id and c.datos_cifrados is not null;
end; $$;
revoke all on function public.clientes_cifrados_autorizados(text) from public;
grant execute on function public.clientes_cifrados_autorizados(text) to authenticated;
