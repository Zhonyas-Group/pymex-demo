-- Plantillas de roles: conjuntos reutilizables de permisos que el dueño
-- puede aplicar a sus empleados como punto de partida. Los permisos del
-- empleado siguen siendo individuales (se copian al momento de aplicar la
-- plantilla) y pueden ajustarse sin afectar la plantilla original.

CREATE TABLE IF NOT EXISTS public.roles_plantilla (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  empresa_id bigint NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nombre    text NOT NULL CHECK (char_length(trim(nombre)) BETWEEN 1 AND 60),
  permisos  text[] NOT NULL DEFAULT '{}',
  creado_en timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, nombre)
);

ALTER TABLE public.empresa_miembros
  ADD COLUMN IF NOT EXISTS rol_plantilla_id bigint
    REFERENCES public.roles_plantilla(id) ON DELETE SET NULL;

-- RLS
ALTER TABLE public.roles_plantilla ENABLE ROW LEVEL SECURITY;

CREATE POLICY roles_plantilla_select ON public.roles_plantilla
  FOR SELECT TO authenticated
  USING (empresa_id = public.mi_empresa_id());

CREATE POLICY roles_plantilla_insert ON public.roles_plantilla
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id = public.mi_empresa_id()
    AND public.tiene_permiso(public.mi_empresa_id(), 'miembros.gestionar')
  );

CREATE POLICY roles_plantilla_update ON public.roles_plantilla
  FOR UPDATE TO authenticated
  USING (
    empresa_id = public.mi_empresa_id()
    AND public.tiene_permiso(public.mi_empresa_id(), 'miembros.gestionar')
  );

CREATE POLICY roles_plantilla_delete ON public.roles_plantilla
  FOR DELETE TO authenticated
  USING (
    empresa_id = public.mi_empresa_id()
    AND public.tiene_permiso(public.mi_empresa_id(), 'miembros.gestionar')
  );

-- El trigger genérico asignar_empresa_id() ya existe (multiempresa_triggers.sql)
DROP TRIGGER IF EXISTS trg_roles_plantilla_empresa_id ON public.roles_plantilla;
CREATE TRIGGER trg_roles_plantilla_empresa_id
  BEFORE INSERT ON public.roles_plantilla
  FOR EACH ROW EXECUTE FUNCTION public.asignar_empresa_id();

-- Permisos de tabla para el rol autenticado
GRANT SELECT, INSERT, UPDATE, DELETE ON public.roles_plantilla TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.roles_plantilla_id_seq TO authenticated;
