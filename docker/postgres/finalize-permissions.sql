grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated;

-- El historial de migraciones es infraestructura interna. La API no necesita
-- leerlo ni modificarlo, aunque los grants generales anteriores incluyan
-- automáticamente cualquier tabla nueva del esquema public.
revoke all on table public.pymex_schema_migrations from anon, authenticated;
