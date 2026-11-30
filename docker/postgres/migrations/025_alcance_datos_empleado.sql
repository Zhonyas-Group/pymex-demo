-- 025_alcance_datos_empleado.sql
-- El dueño configura si un empleado ve los registros de toda la empresa
-- o únicamente los que él mismo creó (cotizaciones, facturas, citas).

-- 1. Columna de configuración en la membresía
ALTER TABLE empresa_miembros
  ADD COLUMN IF NOT EXISTS alcance_datos text NOT NULL DEFAULT 'empresa'
    CHECK (alcance_datos IN ('empresa', 'propio'));

-- 2. Columna creado_por en las tablas operativas (NULL = registro histórico,
--    visible para todos sin importar el alcance configurado)
ALTER TABLE cotizaciones ADD COLUMN IF NOT EXISTS creado_por uuid REFERENCES auth.users(id);
ALTER TABLE facturas     ADD COLUMN IF NOT EXISTS creado_por uuid REFERENCES auth.users(id);
ALTER TABLE citas        ADD COLUMN IF NOT EXISTS creado_por uuid REFERENCES auth.users(id);

-- 3. Función helper: devuelve el alcance del usuario activo.
--    Siempre retorna 'empresa' para dueños y para usuarios sin membresía activa.
CREATE OR REPLACE FUNCTION public.mi_alcance_datos()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT COALESCE(
    (SELECT CASE WHEN rol = 'dueño' THEN 'empresa' ELSE alcance_datos END
       FROM empresa_miembros
      WHERE usuario_id = auth.uid()
        AND empresa_id = public.mi_empresa_id()
        AND estado = 'Activo'
      LIMIT 1),
    'empresa'
  )
$$;

-- 4. Función trigger: registra quién creó cada registro de cotización, factura o cita.
--    Solo rellena el campo si no viene ya informado (permite tests que lo pasen explícito).
CREATE OR REPLACE FUNCTION public.asignar_creado_por()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NEW.creado_por IS NULL THEN
    NEW.creado_por := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_cotizaciones_creado_por ON cotizaciones;
CREATE TRIGGER trg_cotizaciones_creado_por
  BEFORE INSERT ON cotizaciones
  FOR EACH ROW EXECUTE FUNCTION public.asignar_creado_por();

DROP TRIGGER IF EXISTS trg_facturas_creado_por ON facturas;
CREATE TRIGGER trg_facturas_creado_por
  BEFORE INSERT ON facturas
  FOR EACH ROW EXECUTE FUNCTION public.asignar_creado_por();

DROP TRIGGER IF EXISTS trg_citas_creado_por ON citas;
CREATE TRIGGER trg_citas_creado_por
  BEFORE INSERT ON citas
  FOR EACH ROW EXECUTE FUNCTION public.asignar_creado_por();
