-- El dueño puede elegir el rol al crear miembros de su propia empresa.
-- Mantiene intacta la política independiente del superadministrador.
drop policy if exists "empresa_miembros_insert_dueno" on public.empresa_miembros;
create policy "empresa_miembros_insert_dueno"
on public.empresa_miembros
for insert
to authenticated
with check (
  rol in ('empleado', 'dueño')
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
