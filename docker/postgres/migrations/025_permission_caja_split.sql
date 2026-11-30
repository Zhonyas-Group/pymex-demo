-- Separa caja.movimientos en caja.aportes y caja.retiros, y agrega catalogo.usar.

-- 1. Backfill caja: quienes tenían movimientos reciben ambos nuevos permisos
update public.empresa_miembros
   set permisos = array_remove(permisos, 'caja.movimientos')
               || array['caja.aportes', 'caja.retiros']
 where 'caja.movimientos' = any(permisos);

-- 2. Backfill catalogo: quienes tenían productos.ver reciben catalogo.usar
update public.empresa_miembros
   set permisos = permisos || array['catalogo.usar']
 where 'productos.ver' = any(permisos)
   and not ('catalogo.usar' = any(permisos));

-- 3. SELECT en cierres_caja: aceptar los dos nuevos permisos de caja
drop policy if exists cierres_caja_select on public.cierres_caja;
create policy cierres_caja_select on public.cierres_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'caja.ver')
    or public.tiene_permiso(empresa_id, 'caja.abrir')
    or public.tiene_permiso(empresa_id, 'caja.cerrar')
    or public.tiene_permiso(empresa_id, 'caja.aportes')
    or public.tiene_permiso(empresa_id, 'caja.retiros')
  );

-- 4. SELECT en movimientos_caja: ídem
drop policy if exists movimientos_caja_select on public.movimientos_caja;
create policy movimientos_caja_select on public.movimientos_caja for select to authenticated
  using (
    public.tiene_permiso(empresa_id, 'caja.ver')
    or public.tiene_permiso(empresa_id, 'caja.abrir')
    or public.tiene_permiso(empresa_id, 'caja.cerrar')
    or public.tiene_permiso(empresa_id, 'caja.aportes')
    or public.tiene_permiso(empresa_id, 'caja.retiros')
  );

-- 5. INSERT en movimientos_caja: una política por tipo de movimiento.
--    El trigger movimiento_caja_asignar_contexto() fija empresa_id antes de
--    que se evalúe el WITH CHECK, por lo que tiene_permiso() ya lo tiene.
drop policy if exists movimientos_caja_insert on public.movimientos_caja;
create policy movimientos_caja_insert_aporte on public.movimientos_caja
  for insert to authenticated
  with check (tipo = 'Aporte' and public.tiene_permiso(empresa_id, 'caja.aportes'));
create policy movimientos_caja_insert_retiro on public.movimientos_caja
  for insert to authenticated
  with check (tipo = 'Retiro' and public.tiene_permiso(empresa_id, 'caja.retiros'));
