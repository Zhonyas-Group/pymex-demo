-- Nuevo permiso dashboard.kpis: controla si el empleado ve métricas agregadas
-- del negocio en el dashboard (totales de ventas, ganancias, stock, etc.).
-- El dueño siempre los ve (rol='dueño' implica todos los permisos).

-- Backfill: todos los empleados activos reciben el permiso para no romper
-- el comportamiento existente. El dueño puede quitárselo a quienes prefiera.
UPDATE public.empresa_miembros
   SET permisos = permisos || ARRAY['dashboard.kpis']
 WHERE rol = 'empleado'
   AND estado = 'Activo'
   AND NOT ('dashboard.kpis' = ANY(permisos));
