-- Corrige colisión de numeración entre empresas en las funciones que buscan
-- cotización/factura por número. Sin el filtro de empresa_id, dos empresas
-- con el mismo número (p.ej. COT-2026-001) podían interferir entre sí,
-- devolviendo "No autorizado" al dueño legítimo.

-- Redefine usar_cliente_existente_cotizacion (originalmente en 024_qa_hardening.sql)
CREATE OR REPLACE FUNCTION public.usar_cliente_existente_cotizacion(
  p_numero   text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cotizacion  record;
  v_cliente_empresa bigint;
BEGIN
  SELECT id, empresa_id, cliente_id INTO v_cotizacion
    FROM cotizaciones
   WHERE numero_cotizacion = p_numero
     AND empresa_id = public.mi_empresa_id()
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La cotización no existe.';
  END IF;
  IF NOT public.tiene_permiso(v_cotizacion.empresa_id, 'cotizaciones.crear') THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  SELECT empresa_id INTO v_cliente_empresa FROM clientes WHERE id = p_cliente_id;
  IF NOT FOUND OR v_cliente_empresa <> v_cotizacion.empresa_id THEN
    RAISE EXCEPTION 'El cliente seleccionado no pertenece a esta empresa.';
  END IF;

  UPDATE cotizaciones SET cliente_id = p_cliente_id WHERE id = v_cotizacion.id;
END;
$$;

-- Redefine usar_cliente_existente_factura (originalmente en 005_cliente_existente_factura.sql)
CREATE OR REPLACE FUNCTION public.usar_cliente_existente_factura(
  p_numero     text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_factura         record;
  v_cliente_empresa bigint;
BEGIN
  SELECT id, empresa_id, cliente_id INTO v_factura
    FROM facturas
   WHERE numero_factura = p_numero
     AND empresa_id = public.mi_empresa_id()
   FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'La factura no existe.';
  END IF;
  IF NOT public.tiene_permiso(v_factura.empresa_id, 'facturas.crear') THEN
    RAISE EXCEPTION 'No autorizado.';
  END IF;

  SELECT empresa_id INTO v_cliente_empresa FROM clientes WHERE id = p_cliente_id;
  IF NOT FOUND OR v_cliente_empresa <> v_factura.empresa_id THEN
    RAISE EXCEPTION 'El cliente seleccionado no pertenece a esta empresa.';
  END IF;

  UPDATE facturas SET cliente_id = p_cliente_id WHERE id = v_factura.id;
END;
$$;
