-- ============================================================================
-- FlorisManager · Códigos AUTOMÁTICOS (flores, entradas, salidas)
--                 + retiro del concepto de Categorías
-- ----------------------------------------------------------------------------
-- Cómo usarlo:
--   1. Supabase → SQL Editor → New query → pega TODO → Run.
--   2. Ejecutar DESPUÉS de schema.sql y rls_policies.sql.
--   Es IDEMPOTENTE (puede correrse varias veces sin duplicar nada).
--
-- ----------------------------------------------------------------------------
-- QUÉ HACE
-- ----------------------------------------------------------------------------
--   1) Los identificadores los genera SIEMPRE la base de datos. Los formularios
--      no los envían, el administrador no los escribe y no los ve al registrar.
--
--        flores.codigo            R-RED-01       inicial + color + correlativo
--        entradas.numero_entrada  ENT-2026-001   prefijo + año + correlativo
--        salidas.numero_salida    SAL-2026-001   prefijo + año + correlativo
--
--   2) Ninguno se puede editar después de creado: los triggers BEFORE UPDATE
--      rechazan cualquier intento de cambiarlos.
--
--   3) `flores.categoria_id` pasa a ser opcional. La columna y la tabla
--      `categorias` NO se eliminan: los registros antiguos conservan su valor,
--      pero la aplicación ya no lee ni escribe categorías.
--
-- ----------------------------------------------------------------------------
-- POR QUÉ SECUENCIAS Y NO `max(...) + 1`
-- ----------------------------------------------------------------------------
--   Una inserción de varias filas en un solo INSERT no ve las filas que ella
--   misma acaba de crear: con max()+1 todas recibirían el mismo número y
--   chocarían entre sí. Las secuencias entregan valores únicos siempre.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Categorías: se vuelven opcionales sin perder los datos históricos.
--    La app ya no envía categoria_id, así que las flores nuevas quedan en NULL.
-- ----------------------------------------------------------------------------
alter table flores alter column categoria_id drop not null;


-- ----------------------------------------------------------------------------
-- 2) Normalización de texto: quita acentos y eñes para poder derivar iniciales
--    y códigos de color de forma estable ("Orquídea" -> "Orquidea").
-- ----------------------------------------------------------------------------
create or replace function public.texto_ascii(p_texto text)
returns text
language sql
immutable
as $$
  select translate(
    coalesce(p_texto, ''),
    'áéíóúüñÁÉÍÓÚÜÑàèìòùâêîôûçÀÈÌÒÙÂÊÎÔÛÇ',
    'aeiouunAEIOUUNaeiouaeioucAEIOUAEIOUC'
  );
$$;


-- ----------------------------------------------------------------------------
-- 3) Color -> 3 letras. Se reconocen los colores habituales (equivalencias en
--    inglés, como en los datos originales: Rojo->RED, Blanco->WHT, Rosado->PNK).
--    Cualquier otro color usa sus primeras 3 letras sin acentos (Fucsia->FUS).
-- ----------------------------------------------------------------------------
create or replace function public.flores_codigo_color(p_color text)
returns text
language plpgsql
immutable
as $$
declare
  c    text;
  base text;
begin
  c := lower(public.texto_ascii(p_color));

  if c ~ 'rojo|carmes|escarlata'        then return 'RED'; end if;
  if c ~ 'amarillo'                     then return 'YEL'; end if;
  if c ~ 'blanco'                       then return 'WHT'; end if;
  if c ~ 'rosado|rosa'                  then return 'PNK'; end if;
  if c ~ 'verde'                        then return 'GRN'; end if;
  if c ~ 'azul'                         then return 'BLU'; end if;
  if c ~ 'naranja|anaranjado'           then return 'ORG'; end if;
  if c ~ 'morado|violeta|lila|purpura'  then return 'PUR'; end if;
  if c ~ 'negro'                        then return 'BLK'; end if;
  if c ~ 'fucsia'                       then return 'FUS'; end if;
  if c ~ 'dorado'                       then return 'GLD'; end if;
  if c ~ 'salmon'                       then return 'SLM'; end if;
  if c ~ 'crema'                        then return 'CRM'; end if;
  if c ~ 'celeste'                      then return 'SKY'; end if;
  if c ~ 'multicolor|surtido'           then return 'MIX'; end if;

  -- Respaldo: primeras 3 letras del color, rellenando con X si es más corto.
  base := upper(regexp_replace(public.texto_ascii(p_color), '[^A-Za-z]', '', 'g'));
  if base = '' then
    return 'XXX';
  end if;
  return rpad(left(base, 3), 3, 'X');
end;
$$;


-- ----------------------------------------------------------------------------
-- 4) Nombre -> inicial. Ignora acentos, espacios y signos ("(Lilium)" -> L).
-- ----------------------------------------------------------------------------
create or replace function public.flores_codigo_inicial(p_nombre text)
returns text
language sql
immutable
as $$
  select coalesce(
    nullif(upper(left(regexp_replace(public.texto_ascii(p_nombre), '[^A-Za-z0-9]', '', 'g'), 1)), ''),
    'X'
  );
$$;


-- ----------------------------------------------------------------------------
-- 5) Secuencias, sincronizadas con el mayor correlativo ya existente.
--    setval(..., is_called => false): el próximo nextval() devuelve ese valor.
-- ----------------------------------------------------------------------------
create sequence if not exists flores_codigo_seq   as bigint;
create sequence if not exists entradas_numero_seq as bigint;
create sequence if not exists salidas_numero_seq  as bigint;

select setval(
  'flores_codigo_seq',
  coalesce((select max((regexp_match(codigo, '([0-9]+)$'))[1]::bigint)
              from flores where codigo ~ '[0-9]+$'), 0) + 1,
  false
);

select setval(
  'entradas_numero_seq',
  coalesce((select max((regexp_match(numero_entrada, '([0-9]+)$'))[1]::bigint)
              from entradas where numero_entrada ~ '[0-9]+$'), 0) + 1,
  false
);

select setval(
  'salidas_numero_seq',
  coalesce((select max((regexp_match(numero_salida, '([0-9]+)$'))[1]::bigint)
              from salidas where numero_salida ~ '[0-9]+$'), 0) + 1,
  false
);


-- ----------------------------------------------------------------------------
-- 6) FLORES · generador y triggers.
--    El bucle solo cubre el caso de que un código heredado ya ocupe el número
--    que la secuencia entrega (p. ej. tras restaurar un respaldo parcial).
-- ----------------------------------------------------------------------------
create or replace function public.generar_codigo_flor(p_nombre text, p_color text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  prefijo   text;
  candidato text;
begin
  prefijo := public.flores_codigo_inicial(p_nombre) || '-' || public.flores_codigo_color(p_color) || '-';

  loop
    candidato := prefijo || lpad(nextval('flores_codigo_seq')::text, 2, '0');
    exit when not exists (select 1 from flores where codigo = candidato);
  end loop;

  return candidato;
end;
$$;

-- El código lo pone la base de datos, siempre. Se ignora a propósito cualquier
-- `codigo` que llegue desde el cliente.
create or replace function public.flores_asignar_codigo()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.codigo := public.generar_codigo_flor(new.nombre, new.color);
  return new;
end;
$$;

drop trigger if exists trg_flores_asignar_codigo on flores;
create trigger trg_flores_asignar_codigo
  before insert on flores
  for each row
  execute function public.flores_asignar_codigo();

create or replace function public.flores_bloquear_codigo()
returns trigger
language plpgsql
as $$
begin
  if new.codigo is distinct from old.codigo then
    raise exception 'El código único de una flor no se puede modificar (% -> %).', old.codigo, new.codigo;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_flores_bloquear_codigo on flores;
create trigger trg_flores_bloquear_codigo
  before update on flores
  for each row
  execute function public.flores_bloquear_codigo();


-- ----------------------------------------------------------------------------
-- 7) ENTRADAS · numeración automática ENT-<año de la fecha>-<correlativo>.
--    Sobrescribe también el número que arma `cambiar_estado_cotizacion`
--    (reservas.sql) al generar entradas compensatorias: un solo origen de verdad.
-- ----------------------------------------------------------------------------
create or replace function public.entradas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  prefijo   text;
  candidato text;
begin
  prefijo := 'ENT-' || to_char(coalesce(new.fecha, current_date), 'YYYY') || '-';

  loop
    candidato := prefijo || lpad(nextval('entradas_numero_seq')::text, 3, '0');
    exit when not exists (select 1 from entradas where numero_entrada = candidato);
  end loop;

  new.numero_entrada := candidato;
  return new;
end;
$$;

drop trigger if exists trg_entradas_asignar_numero on entradas;
create trigger trg_entradas_asignar_numero
  before insert on entradas
  for each row
  execute function public.entradas_asignar_numero();

create or replace function public.entradas_bloquear_numero()
returns trigger
language plpgsql
as $$
begin
  if new.numero_entrada is distinct from old.numero_entrada then
    raise exception 'El número de una entrada no se puede modificar (% -> %).', old.numero_entrada, new.numero_entrada;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_entradas_bloquear_numero on entradas;
create trigger trg_entradas_bloquear_numero
  before update on entradas
  for each row
  execute function public.entradas_bloquear_numero();


-- ----------------------------------------------------------------------------
-- 8) SALIDAS · numeración automática SAL-<año de la fecha>-<correlativo>.
--    Igual que arriba, también cubre las salidas que crea la aprobación de una
--    cotización.
-- ----------------------------------------------------------------------------
create or replace function public.salidas_asignar_numero()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  prefijo   text;
  candidato text;
begin
  prefijo := 'SAL-' || to_char(coalesce(new.fecha, current_date), 'YYYY') || '-';

  loop
    candidato := prefijo || lpad(nextval('salidas_numero_seq')::text, 3, '0');
    exit when not exists (select 1 from salidas where numero_salida = candidato);
  end loop;

  new.numero_salida := candidato;
  return new;
end;
$$;

drop trigger if exists trg_salidas_asignar_numero on salidas;
create trigger trg_salidas_asignar_numero
  before insert on salidas
  for each row
  execute function public.salidas_asignar_numero();

create or replace function public.salidas_bloquear_numero()
returns trigger
language plpgsql
as $$
begin
  if new.numero_salida is distinct from old.numero_salida then
    raise exception 'El número de una salida no se puede modificar (% -> %).', old.numero_salida, new.numero_salida;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_salidas_bloquear_numero on salidas;
create trigger trg_salidas_bloquear_numero
  before update on salidas
  for each row
  execute function public.salidas_bloquear_numero();


-- ----------------------------------------------------------------------------
-- 9) Limpieza: la previsualización del código de flor ya no se usa (el
--    administrador no ve el código al registrar). Se elimina si quedó de una
--    ejecución anterior de este script.
-- ----------------------------------------------------------------------------
drop function if exists public.previsualizar_codigo_flor(text, text);
