-- ============================================================================
-- FlorisManager · Fase 1 SaaS: RLS multi-tenant y helpers de permisos
-- ----------------------------------------------------------------------------
-- Ejecutar DESPUÉS de multiempresa_schema.sql y multiempresa_triggers.sql
-- (usa `mi_empresa_id()`, definida allí). Es IDEMPOTENTE.
--
-- Reemplaza el modelo anterior ("todo usuario autenticado es el administrador,
-- acceso total") por: cada empresa ve y edita SOLO sus propias filas, y dentro
-- de una empresa, un 'empleado' solo puede hacer lo que su lista `permisos`
-- (empresa_miembros.permisos) le habilite explícitamente. Un 'dueño' siempre
-- tiene todos los permisos. Mismo patrón "sin FORCE ROW LEVEL SECURITY" que ya
-- usa este proyecto: las funciones SECURITY DEFINER de abajo necesitan poder
-- leer empresa_miembros/super_administradores saltándose RLS como su dueño.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1) Helpers.
-- ----------------------------------------------------------------------------
create or replace function public.es_super_administrador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(select 1 from super_administradores where usuario_id = auth.uid());
$$;

-- Nota: a propósito NO le da bypass a super_administrador() sobre las tablas de
-- negocio de los tenants (productos/clientes/cotizaciones/...) — el operador de
-- la plataforma no ve datos de negocio de ninguna empresa, solo administra
-- empresas/membresías.
create or replace function public.tiene_permiso(p_empresa_id bigint, p_permiso text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from empresa_miembros m
    where m.usuario_id = auth.uid() and m.empresa_id = p_empresa_id and m.estado = 'Activo'
      and (m.rol = 'dueño' or p_permiso = any(m.permisos))
  );
$$;

-- RPC angosta para el panel /super: resuelve un email ya existente en
-- Supabase Auth a su UUID (el navegador no tiene acceso a auth.users vía
-- PostgREST). El usuario se crea antes desde el Dashboard de Supabase.
create or replace function public.buscar_usuario_por_email(p_email text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_id uuid;
begin
  if not public.es_super_administrador() then
    raise exception 'No autorizado.';
  end if;
  select id into v_id from auth.users where email = p_email;
  return v_id;
end;
$$;
revoke all on function public.buscar_usuario_por_email(text) from public;
grant execute on function public.buscar_usuario_por_email(text) to authenticated;


-- ----------------------------------------------------------------------------
-- 2) Retirar las políticas abiertas anteriores ("todo autenticado = admin").
--    Los nombres "flores_*" siguen existiendo tras el rename a `productos`
--    (renombrar una tabla no renombra sus políticas).
-- ----------------------------------------------------------------------------
drop policy if exists "flores_select_publico" on productos;
drop policy if exists "flores_admin_todo" on productos;
drop policy if exists "proveedores_admin_todo" on proveedores;
drop policy if exists "clientes_admin_todo" on clientes;
drop policy if exists "entradas_admin_todo" on entradas;
drop policy if exists "salidas_admin_todo" on salidas;
drop policy if exists "cotizaciones_admin_todo" on cotizaciones;
drop policy if exists "cotizacion_detalles_admin_todo" on cotizacion_detalles;


-- ----------------------------------------------------------------------------
-- 3) Políticas por módulo, una tabla por bloque. `select`/`update` usan
--    `.ver` para decidir qué filas son visibles; `insert`/`update`/`delete`
--    exigen además el permiso específico de la acción en el WITH CHECK/USING.
-- ----------------------------------------------------------------------------

-- productos
drop policy if exists "productos_select" on productos;
create policy "productos_select" on productos for select to authenticated
  using (public.tiene_permiso(empresa_id, 'productos.ver'));
drop policy if exists "productos_insert" on productos;
create policy "productos_insert" on productos for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'productos.crear'));
drop policy if exists "productos_update" on productos;
create policy "productos_update" on productos for update to authenticated
  using (public.tiene_permiso(empresa_id, 'productos.ver'))
  with check (public.tiene_permiso(empresa_id, 'productos.editar'));
drop policy if exists "productos_delete" on productos;
create policy "productos_delete" on productos for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'productos.eliminar'));

-- proveedores
drop policy if exists "proveedores_select" on proveedores;
create policy "proveedores_select" on proveedores for select to authenticated
  using (public.tiene_permiso(empresa_id, 'proveedores.ver'));
drop policy if exists "proveedores_insert" on proveedores;
create policy "proveedores_insert" on proveedores for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'proveedores.crear'));
drop policy if exists "proveedores_update" on proveedores;
create policy "proveedores_update" on proveedores for update to authenticated
  using (public.tiene_permiso(empresa_id, 'proveedores.ver'))
  with check (public.tiene_permiso(empresa_id, 'proveedores.editar'));
drop policy if exists "proveedores_delete" on proveedores;
create policy "proveedores_delete" on proveedores for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'proveedores.eliminar'));

-- clientes
drop policy if exists "clientes_select" on clientes;
create policy "clientes_select" on clientes for select to authenticated
  using (public.tiene_permiso(empresa_id, 'clientes.ver'));
drop policy if exists "clientes_insert" on clientes;
create policy "clientes_insert" on clientes for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'clientes.crear'));
drop policy if exists "clientes_update" on clientes;
create policy "clientes_update" on clientes for update to authenticated
  using (public.tiene_permiso(empresa_id, 'clientes.ver'))
  with check (public.tiene_permiso(empresa_id, 'clientes.editar'));
drop policy if exists "clientes_delete" on clientes;
create policy "clientes_delete" on clientes for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'clientes.eliminar'));

-- entradas (sin update/delete: la app no ofrece editar/borrar movimientos)
drop policy if exists "entradas_select" on entradas;
create policy "entradas_select" on entradas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'entradas.ver'));
drop policy if exists "entradas_insert" on entradas;
create policy "entradas_insert" on entradas for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'entradas.crear'));

-- salidas (sin update/delete, mismo motivo)
drop policy if exists "salidas_select" on salidas;
create policy "salidas_select" on salidas for select to authenticated
  using (public.tiene_permiso(empresa_id, 'salidas.ver'));
drop policy if exists "salidas_insert" on salidas;
create policy "salidas_insert" on salidas for insert to authenticated
  with check (public.tiene_permiso(empresa_id, 'salidas.crear'));

-- cotizaciones / cotizacion_detalles: las escrituras van SIEMPRE por las
-- funciones SECURITY DEFINER de reservas.sql (crear_cotizacion_*,
-- cambiar_estado_cotizacion), que se saltan RLS como su dueño — por eso aquí
-- solo hacen falta políticas de LECTURA y de BORRADO (StorageManager.
-- deleteCotizacion hace un delete directo).
-- Limitación conocida de esta fase: esas funciones no distinguen todavía
-- 'cotizaciones.crear' de 'cotizaciones.cambiar_estado' permiso por permiso
-- (cualquier miembro activo de la empresa puede invocarlas) — se cierra junto
-- con el diseño detallado de cotizaciones/facturación de la próxima fase.
drop policy if exists "cotizaciones_select" on cotizaciones;
create policy "cotizaciones_select" on cotizaciones for select to authenticated
  using (public.tiene_permiso(empresa_id, 'cotizaciones.ver'));
drop policy if exists "cotizaciones_delete" on cotizaciones;
create policy "cotizaciones_delete" on cotizaciones for delete to authenticated
  using (public.tiene_permiso(empresa_id, 'cotizaciones.eliminar'));

drop policy if exists "cotizacion_detalles_select" on cotizacion_detalles;
create policy "cotizacion_detalles_select" on cotizacion_detalles for select to authenticated
  using (public.tiene_permiso(empresa_id, 'cotizaciones.ver'));


-- ----------------------------------------------------------------------------
-- 4) empresas / empresa_miembros / super_administradores.
-- ----------------------------------------------------------------------------
drop policy if exists "empresas_select_miembro" on empresas;
create policy "empresas_select_miembro" on empresas for select to authenticated
  using (id = public.mi_empresa_id() or public.es_super_administrador());
drop policy if exists "empresas_super_admin_todo" on empresas;
create policy "empresas_super_admin_todo" on empresas for all to authenticated
  using (public.es_super_administrador())
  with check (public.es_super_administrador());

drop policy if exists "empresa_miembros_select_propia_fila" on empresa_miembros;
create policy "empresa_miembros_select_propia_fila" on empresa_miembros for select to authenticated
  using (usuario_id = auth.uid());
drop policy if exists "empresa_miembros_select_mi_empresa" on empresa_miembros;
create policy "empresa_miembros_select_mi_empresa" on empresa_miembros for select to authenticated
  using (public.tiene_permiso(empresa_id, 'miembros.ver'));
drop policy if exists "empresa_miembros_update_mi_empresa" on empresa_miembros;
create policy "empresa_miembros_update_mi_empresa" on empresa_miembros for update to authenticated
  using (public.tiene_permiso(empresa_id, 'miembros.gestionar'))
  with check (public.tiene_permiso(empresa_id, 'miembros.gestionar'));
drop policy if exists "empresa_miembros_super_admin_todo" on empresa_miembros;
create policy "empresa_miembros_super_admin_todo" on empresa_miembros for all to authenticated
  using (public.es_super_administrador())
  with check (public.es_super_administrador());

-- ----------------------------------------------------------------------------
-- Cierra los huecos de la política de UPDATE de arriba: 'miembros.gestionar'
-- permite administrar a otros empleados, pero nunca autoeditarse ni tocar la
-- fila de un dueño. Solo un dueño (o super-admin) puede cambiar rol/empresa.
-- Además, ninguna operación puede dejar una empresa sin al menos un dueño
-- activo. El advisory lock serializa dos desactivaciones concurrentes.
-- ----------------------------------------------------------------------------
create or replace function public.empresa_miembros_bloquear_escalada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtext('empresa_dueno:' || old.empresa_id::text));

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.usuario_id = auth.uid()
  then
    raise exception 'Un empleado no puede modificar su propia membresía.';
  end if;

  if not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
     and old.rol = 'dueño'
  then
    raise exception 'Solo un dueño puede modificar la membresía de otro dueño.';
  end if;

  if (new.rol is distinct from old.rol or new.empresa_id is distinct from old.empresa_id)
     and not public.es_super_administrador()
     and not exists (
       select 1 from empresa_miembros m
       where m.usuario_id = auth.uid() and m.empresa_id = old.empresa_id
         and m.estado = 'Activo' and m.rol = 'dueño'
     )
  then
    raise exception 'Solo el dueño de la empresa puede cambiar el rol o reasignar la empresa de un miembro.';
  end if;

  if old.rol = 'dueño' and old.estado = 'Activo'
     and (new.rol <> 'dueño' or new.estado <> 'Activo' or new.empresa_id <> old.empresa_id)
     and not exists (
       select 1 from empresa_miembros m
       where m.empresa_id = old.empresa_id and m.id <> old.id
         and m.rol = 'dueño' and m.estado = 'Activo'
     )
  then
    raise exception 'La empresa debe conservar al menos un dueño activo.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_00_empresa_miembros_bloquear_escalada on empresa_miembros;
create trigger trg_00_empresa_miembros_bloquear_escalada
  before update on empresa_miembros
  for each row execute function public.empresa_miembros_bloquear_escalada();

-- super_administradores: cada quien solo puede comprobar su propia fila (para
-- decidir si mostrar el acceso a /super). Agregar nuevos super-admins sigue
-- siendo un paso manual por SQL en esta fase (ver comentario de bootstrap en
-- multiempresa_schema.sql).
drop policy if exists "super_administradores_select_self" on super_administradores;
create policy "super_administradores_select_self" on super_administradores for select to authenticated
  using (usuario_id = auth.uid());


-- ----------------------------------------------------------------------------
-- 5) Cerrar el acceso público (anon) que tenía sentido con un solo tenant y
--    deja de tenerlo en cuanto exista una segunda empresa: ya no hay ninguna
--    política que otorgue nada a `anon` sobre `productos` (arriba, en el
--    bloque 3, todas las políticas nuevas son `to authenticated`), y aquí se
--    revoca por si acaso la ejecución de las RPC públicas — la fuente de
--    verdad de esos GRANT queda en reservas.sql (ya actualizado sin `anon`),
--    esto es solo una red de seguridad adicional, idempotente.
-- ----------------------------------------------------------------------------
revoke execute on function public.crear_cotizacion_publica(text, text, date, text, jsonb) from anon;
-- stock_disponible_por_flor() se renombra a stock_disponible_por_producto()
-- en la pasada de reservas.sql (fuente de verdad de sus GRANT); no hace falta
-- un revoke aquí porque esa función vieja se elimina (drop function) en ese
-- mismo archivo.
