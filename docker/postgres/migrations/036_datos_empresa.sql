-- Datos fiscales, comerciales y de contacto de cada empresa.

alter table public.empresas
  add column if not exists razon_social text,
  add column if not exists rnc text,
  add column if not exists direccion text,
  add column if not exists telefono text,
  add column if not exists whatsapp text,
  add column if not exists correo text,
  add column if not exists sitio_web text,
  add column if not exists instagram text,
  add column if not exists facebook text,
  add column if not exists mensaje_documentos text,
  add column if not exists mostrar_direccion_documentos boolean not null default false;

create or replace function public.empresas_normalizar_datos()
returns trigger language plpgsql set search_path=public as $$
begin
  new.nombre:=btrim(new.nombre);
  new.razon_social:=nullif(btrim(coalesce(new.razon_social,'')),'');
  new.rnc:=nullif(regexp_replace(coalesce(new.rnc,''),'[^0-9]','','g'),'');
  new.direccion:=nullif(btrim(coalesce(new.direccion,'')),'');
  new.telefono:=nullif(btrim(coalesce(new.telefono,'')),'');
  new.whatsapp:=nullif(btrim(coalesce(new.whatsapp,'')),'');
  new.correo:=nullif(lower(btrim(coalesce(new.correo,''))),'');
  new.sitio_web:=nullif(btrim(coalesce(new.sitio_web,'')),'');
  new.instagram:=nullif(btrim(coalesce(new.instagram,'')),'');
  new.facebook:=nullif(btrim(coalesce(new.facebook,'')),'');
  new.mensaje_documentos:=nullif(btrim(coalesce(new.mensaje_documentos,'')),'');
  return new;
end; $$;

drop trigger if exists empresas_normalizar_datos_trigger on public.empresas;
create trigger empresas_normalizar_datos_trigger
before insert or update of nombre,razon_social,rnc,direccion,telefono,whatsapp,correo,sitio_web,instagram,facebook,mensaje_documentos on public.empresas
for each row execute function public.empresas_normalizar_datos();

alter table public.empresas
  add constraint empresas_rnc_formato_chk check(rnc is null or rnc ~ '^([0-9]{9}|[0-9]{11})$') not valid,
  add constraint empresas_datos_longitud_chk check(
    char_length(nombre) between 2 and 160
    and (razon_social is null or char_length(razon_social) between 2 and 160)
    and (direccion is null or char_length(direccion) <= 500)
    and (telefono is null or char_length(telefono) <= 40)
    and (whatsapp is null or char_length(whatsapp) <= 40)
    and (correo is null or char_length(correo) <= 254)
    and (sitio_web is null or char_length(sitio_web) <= 300)
    and (instagram is null or char_length(instagram) <= 200)
    and (facebook is null or char_length(facebook) <= 200)
    and (mensaje_documentos is null or char_length(mensaje_documentos) <= 300)
  ) not valid;
