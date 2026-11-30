-- 031_rls_factura_pagos_y_renombrar_indice.sql
--
-- DAT-C2: Políticas RLS explícitas de escritura denegada en factura_pagos.
--   Con RLS habilitado, la ausencia de política ya deniega la operación;
--   estas políticas hacen la intención visible y evitan sorpresas si en el
--   futuro se agrega un GRANT de INSERT/UPDATE accidentalmente.
--   Toda escritura real va por las RPCs SECURITY DEFINER
--   (registrar_pago_factura / eliminar_pago_factura).
--
-- DAT-L11: Renombrar índice legado idx_cotdet_flor → idx_cotdet_producto
--   (el campo se llama producto_id desde la migración multiempresa_schema.sql).

-- DAT-C2 -----------------------------------------------------------------------
drop policy if exists "factura_pagos_insert_deny" on public.factura_pagos;
create policy "factura_pagos_insert_deny" on public.factura_pagos
  for insert to authenticated with check (false);

drop policy if exists "factura_pagos_update_deny" on public.factura_pagos;
create policy "factura_pagos_update_deny" on public.factura_pagos
  for update to authenticated using (false) with check (false);

drop policy if exists "factura_pagos_delete_deny" on public.factura_pagos;
create policy "factura_pagos_delete_deny" on public.factura_pagos
  for delete to authenticated using (false);

-- DAT-L11 -----------------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from pg_indexes
    where schemaname = 'public' and indexname = 'idx_cotdet_flor'
  ) then
    alter index public.idx_cotdet_flor rename to idx_cotdet_producto;
  end if;
end;
$$;
