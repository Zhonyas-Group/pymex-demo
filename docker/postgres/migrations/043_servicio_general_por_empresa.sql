-- Un servicio reutilizable para conceptos no recurrentes por cada empresa.

alter table public.productos
  add column if not exists es_servicio_general boolean not null default false;

alter table public.productos
  drop constraint if exists productos_servicio_general_tipo_check;
alter table public.productos
  add constraint productos_servicio_general_tipo_check
  check (not es_servicio_general or tipo='Servicio');

-- Si una empresa ya creó manualmente un servicio con este nombre, se reutiliza
-- el primero en lugar de agregarle un duplicado.
with candidatos as (
  select distinct on (p.empresa_id) p.id
    from public.productos p
   where p.tipo='Servicio'
     and lower(btrim(p.nombre))='servicio general'
     and not exists (
       select 1
         from public.productos marcado
        where marcado.empresa_id=p.empresa_id
          and marcado.es_servicio_general
     )
   order by p.empresa_id,p.id
)
update public.productos p
   set es_servicio_general=true,
       precio_venta=0,
       cantidad_disponible=0,
       stock_minimo=0
  from candidatos c
 where p.id=c.id;

create unique index if not exists productos_servicio_general_empresa_unique
  on public.productos(empresa_id)
  where es_servicio_general;

create or replace function public.crear_servicio_general_empresa(p_empresa_id bigint)
returns void
language plpgsql
security definer
set search_path=public
as $$
begin
  if not exists (
    select 1
      from productos
     where empresa_id=p_empresa_id
       and es_servicio_general
  ) then
    insert into productos(
      empresa_id,nombre,categoria,precio_venta,costo_estimado,
      cantidad_disponible,stock_minimo,estado,descripcion,tipo,
      es_servicio_general
    ) values (
      p_empresa_id,'Servicio general','Servicios',0,0,
      0,0,'Activo','Servicio flexible para conceptos no recurrentes.','Servicio',
      true
    );
  end if;
end;
$$;

do $$
declare v_empresa record;
begin
  for v_empresa in select id from public.empresas order by id loop
    perform public.crear_servicio_general_empresa(v_empresa.id);
  end loop;
end;
$$;

create or replace function public.crear_servicio_general_nueva_empresa()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
  perform public.crear_servicio_general_empresa(new.id);
  return new;
end;
$$;

drop trigger if exists trg_empresa_crear_servicio_general on public.empresas;
create trigger trg_empresa_crear_servicio_general
after insert on public.empresas
for each row execute function public.crear_servicio_general_nueva_empresa();

revoke all on function public.crear_servicio_general_empresa(bigint) from public;
revoke all on function public.crear_servicio_general_nueva_empresa() from public;
