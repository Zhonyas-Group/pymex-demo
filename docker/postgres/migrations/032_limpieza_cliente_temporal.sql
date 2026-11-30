-- Conserva el filtro multiempresa agregado por 030_fix_numeracion_empresa.sql
-- y restaura la limpieza del cliente temporal que se perdió en esa redefinición.

CREATE OR REPLACE FUNCTION public.usar_cliente_existente_cotizacion(
  p_numero text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cotizacion record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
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

  v_cliente_temporal := v_cotizacion.cliente_id;
  UPDATE cotizaciones SET cliente_id = p_cliente_id WHERE id = v_cotizacion.id;

  IF v_cliente_temporal <> p_cliente_id
     AND NOT EXISTS (
       SELECT 1 FROM clientes
        WHERE id = v_cliente_temporal AND nombre = 'Cliente sin especificar'
     )
     AND NOT EXISTS (SELECT 1 FROM cotizaciones WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM facturas WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM citas WHERE cliente_id = v_cliente_temporal)
  THEN
    DELETE FROM clientes WHERE id = v_cliente_temporal;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.usar_cliente_existente_factura(
  p_numero text,
  p_cliente_id bigint
) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_factura record;
  v_cliente_empresa bigint;
  v_cliente_temporal bigint;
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

  v_cliente_temporal := v_factura.cliente_id;
  UPDATE facturas SET cliente_id = p_cliente_id WHERE id = v_factura.id;

  IF v_cliente_temporal <> p_cliente_id
     AND NOT EXISTS (
       SELECT 1 FROM clientes
        WHERE id = v_cliente_temporal AND nombre = 'Cliente sin especificar'
     )
     AND NOT EXISTS (SELECT 1 FROM cotizaciones WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM facturas WHERE cliente_id = v_cliente_temporal)
     AND NOT EXISTS (SELECT 1 FROM citas WHERE cliente_id = v_cliente_temporal)
  THEN
    DELETE FROM clientes WHERE id = v_cliente_temporal;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.usar_cliente_existente_cotizacion(text, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usar_cliente_existente_cotizacion(text, bigint) TO authenticated;
REVOKE ALL ON FUNCTION public.usar_cliente_existente_factura(text, bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usar_cliente_existente_factura(text, bigint) TO authenticated;
