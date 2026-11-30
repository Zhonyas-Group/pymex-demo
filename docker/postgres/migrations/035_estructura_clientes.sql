-- Datos comerciales y de contacto estructurados para clientes.

alter table public.clientes
  add column if not exists rnc text,
  add column if not exists persona_contacto text;

create or replace function public.clientes_normalizar_datos()
returns trigger language plpgsql set search_path=public as $$
begin
  new.rnc:=nullif(regexp_replace(coalesce(new.rnc,''),'[^0-9]','','g'),'');
  new.persona_contacto:=nullif(btrim(coalesce(new.persona_contacto,'')),'');
  new.telefono:=btrim(new.telefono);
  new.correo:=nullif(lower(btrim(coalesce(new.correo,''))),'');
  new.direccion:=nullif(btrim(coalesce(new.direccion,'')),'');
  return new;
end; $$;

drop trigger if exists clientes_normalizar_datos_trigger on public.clientes;
create trigger clientes_normalizar_datos_trigger
before insert or update of rnc,persona_contacto,telefono,correo,direccion on public.clientes
for each row execute function public.clientes_normalizar_datos();

alter table public.clientes
  add constraint clientes_rnc_formato_chk check(rnc is null or rnc ~ '^([0-9]{9}|[0-9]{11})$') not valid,
  add constraint clientes_contacto_longitud_chk check(persona_contacto is null or char_length(persona_contacto) between 2 and 160) not valid;

create unique index if not exists idx_clientes_empresa_rnc_unico
  on public.clientes(empresa_id,rnc) where rnc is not null;
