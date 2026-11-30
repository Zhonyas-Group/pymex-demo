-- Solicitudes de mercancía editables antes de enviarlas a la sucursal origen.

alter table public.solicitudes_transferencia
  drop constraint if exists solicitudes_transferencia_estado_check;
alter table public.solicitudes_transferencia
  add constraint solicitudes_transferencia_estado_check
  check (estado in ('Borrador','Solicitada','Aprobada','Aprobada parcialmente','Rechazada','En tránsito','Completada','Cancelada'));

-- El creador puede reemplazar los renglones de su propio borrador. Una vez
-- enviado, los detalles vuelven a ser inmutables para quien solicita.
drop policy if exists transferencia_detalles_edicion_borrador on public.solicitud_transferencia_detalles;
create policy transferencia_detalles_edicion_borrador
on public.solicitud_transferencia_detalles for all to authenticated
using (exists (
  select 1
    from solicitudes_transferencia st
   where st.id = solicitud_id
     and st.estado = 'Borrador'
     and st.solicitada_por = auth.uid()
     and public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
))
with check (exists (
  select 1
    from solicitudes_transferencia st
   where st.id = solicitud_id
     and st.estado = 'Borrador'
     and st.solicitada_por = auth.uid()
     and public.tiene_permiso(st.empresa_id, 'transferencias.solicitar')
));
