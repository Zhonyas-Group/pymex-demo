-- Primera fase del cifrado por empresa: copia cifrada autenticada de los datos
-- de contacto, índices ciegos y utilidades restringidas al backend para
-- rellenar registros históricos. Las columnas legibles se conservan hasta el
-- corte posterior para no romper búsquedas/reportes existentes.

alter table public.clientes
  add column if not exists datos_cifrados text,
  add column if not exists rnc_hash text,
  add column if not exists telefono_hash text;

alter table public.proveedores
  add column if not exists datos_cifrados text,
  add column if not exists telefono_hash text,
  add column if not exists correo_hash text;

create unique index if not exists idx_clientes_empresa_rnc_hash_unico
  on public.clientes(empresa_id, rnc_hash) where rnc_hash is not null;
create index if not exists idx_clientes_empresa_telefono_hash
  on public.clientes(empresa_id, telefono_hash) where telefono_hash is not null;
create index if not exists idx_proveedores_empresa_telefono_hash
  on public.proveedores(empresa_id, telefono_hash) where telefono_hash is not null;
create index if not exists idx_proveedores_empresa_correo_hash
  on public.proveedores(empresa_id, correo_hash) where correo_hash is not null;

create or replace function public.contactos_pendientes_cifrado(p_limite integer default 200)
returns table(entidad text, id bigint, empresa_id bigint, datos jsonb)
language sql
security definer
set search_path = public
as $$
  select 'cliente'::text, c.id, c.empresa_id,
         jsonb_build_object(
           'nombre', c.nombre, 'nombres', c.nombres, 'apellidos', c.apellidos,
           'rnc', c.rnc, 'persona_contacto', c.persona_contacto,
           'telefono', c.telefono, 'correo', c.correo, 'direccion', c.direccion
         )
    from public.clientes c
   where c.datos_cifrados is null
  union all
  select 'proveedor'::text, p.id, p.empresa_id,
         jsonb_build_object(
           'nombre', p.nombre, 'empresa', p.empresa, 'telefono', p.telefono,
           'correo', p.correo, 'direccion', p.direccion
         )
    from public.proveedores p
   where p.datos_cifrados is null
   limit greatest(1, least(coalesce(p_limite, 200), 1000));
$$;

create or replace function public.guardar_contacto_cifrado(
  p_entidad text,
  p_id bigint,
  p_datos_cifrados text,
  p_hash_principal text default null,
  p_hash_secundario text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_datos_cifrados is null or p_datos_cifrados not like 'pymex:v1:%' then
    raise exception 'Carga cifrada inválida.';
  end if;
  if p_entidad = 'cliente' then
    update public.clientes
       set datos_cifrados = p_datos_cifrados,
           rnc_hash = p_hash_principal,
           telefono_hash = p_hash_secundario
     where id = p_id;
  elsif p_entidad = 'proveedor' then
    update public.proveedores
       set datos_cifrados = p_datos_cifrados,
           telefono_hash = p_hash_principal,
           correo_hash = p_hash_secundario
     where id = p_id;
  else
    raise exception 'Entidad de cifrado inválida.';
  end if;
end;
$$;

revoke all on function public.contactos_pendientes_cifrado(integer) from public, anon, authenticated;
revoke all on function public.guardar_contacto_cifrado(text,bigint,text,text,text) from public, anon, authenticated;
grant execute on function public.contactos_pendientes_cifrado(integer) to authenticator;
grant execute on function public.guardar_contacto_cifrado(text,bigint,text,text,text) to authenticator;

create or replace function public.guardar_cifrado_cliente_documento(
  p_tipo text,
  p_numero text,
  p_empresa_id bigint,
  p_datos_cifrados text,
  p_telefono_hash text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cliente_id bigint;
begin
  if p_datos_cifrados is null or p_datos_cifrados not like 'pymex:v1:%' then
    raise exception 'Carga cifrada inválida.';
  end if;

  if p_tipo = 'cotizacion' then
    select c.cliente_id into v_cliente_id
      from public.cotizaciones c
     where c.empresa_id = p_empresa_id and c.numero_cotizacion = p_numero;
    if auth.role() = 'anon' then
      if v_cliente_id is null then raise exception 'Cotización inválida.'; end if;
    elsif not public.tiene_permiso(p_empresa_id, 'cotizaciones.crear') then
      raise exception 'No autorizado.';
    end if;
  elsif p_tipo = 'factura' then
    if auth.role() <> 'authenticated' or not public.tiene_permiso(p_empresa_id, 'facturas.crear') then
      raise exception 'No autorizado.';
    end if;
    select f.cliente_id into v_cliente_id
      from public.facturas f
     where f.empresa_id = p_empresa_id and f.numero_factura = p_numero;
  else
    raise exception 'Tipo de documento inválido.';
  end if;

  if v_cliente_id is null then raise exception 'Documento inválido.'; end if;
  update public.clientes
     set datos_cifrados = p_datos_cifrados,
         telefono_hash = p_telefono_hash
   where id = v_cliente_id and empresa_id = p_empresa_id;
end;
$$;

revoke all on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) from public;
grant execute on function public.guardar_cifrado_cliente_documento(text,text,bigint,text,text) to anon, authenticated;
