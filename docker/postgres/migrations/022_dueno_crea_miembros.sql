-- Permite que un dueño activo agregue empleados a su propia empresa.
-- La API crea primero la cuenta y fuerza rol='empleado'; esta política mantiene
-- la misma restricción incluso si otro cliente intenta llamar la base de datos.
drop policy if exists "empresa_miembros_insert_dueno" on public.empresa_miembros;
create policy "empresa_miembros_insert_dueno"
on public.empresa_miembros
for insert
to authenticated
with check (
  rol = 'empleado'
  and estado = 'Activo'
  and exists (
    select 1
    from public.empresa_miembros dueno
    where dueno.empresa_id = empresa_miembros.empresa_id
      and dueno.usuario_id = auth.uid()
      and dueno.estado = 'Activo'
      and dueno.rol = 'dueño'
  )
);
