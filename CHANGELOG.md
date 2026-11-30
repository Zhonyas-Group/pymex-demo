# Historial de cambios

## Caja en sección independiente — 2026-09-01

- El cierre diario de caja deja de ocupar espacio en el dashboard y dispone de
  una vista propia dentro del menú Movimientos.
- La ruta `/caja` conserva los permisos de consulta, apertura, cierre y
  movimientos manuales ya existentes.
- La vista se carga de forma diferida, reduciendo el tamaño inicial del módulo
  del dashboard.

## Descuentos con precio mínimo — 2026-09-01

- Facturas y cotizaciones internas permiten acordar un precio menor que el de
  lista, sin bajar del costo promedio ponderado de la sucursal.
- El precio sugerido conserva los descuentos automáticos por cantidad y se
  limita al costo cuando ese descuento reduciría demasiado el importe.
- La API y PostgreSQL validan nuevamente cada precio para impedir que una
  solicitud manipulada venda bajo costo o por encima del precio de lista.
- Los servicios, al no tener costo de inventario, admiten precios desde cero;
  el catálogo público continúa usando precios automáticos no editables.

## Apertura y cierre diario de caja — 2026-08-31

- Cada sucursal dispone de una caja diaria con efectivo inicial esperado y
  contado, cobros y gastos en efectivo, aportes, retiros y conteo final.
- El saldo dejado al cierre se propone como apertura del día siguiente y las
  diferencias se muestran como sobrante o faltante.
- Los empleados pueden operar la caja únicamente mediante permisos asignados
  por el dueño; el retiro final y las correcciones quedan reservados al dueño.
- Las correcciones exigen un motivo y generan auditoría. Las operaciones en
  efectivo registradas después del cierre lo marcan automáticamente para revisión.
- Se conserva un historial de 30 días por sucursal sin eliminar cierres.

## Separación temporal de movimientos — 2026-08-31

- PostgreSQL usa `America/Santo_Domingo` como zona horaria del negocio para que
  los movimientos creados después de las 8:00 p. m. no salten al día siguiente.
- Transferencias, clientes y productos nuevos se asignan al período según su
  fecha local dominicana, aunque el instante se almacene en UTC.
- El costo vendido respeta el orden de registro dentro de un mismo día: una
  entrada posterior a la salida ya no modifica retroactivamente su costo.
- Se agregan pruebas de regresión para el límite de medianoche y el orden
  intradía de entradas y salidas.

## Reporte automático de actividad por período — 2026-08-31

- El dashboard permite seleccionar un mes completo o cualquier rango de hasta
  366 días para revisar la actividad de la sucursal activa.
- El informe se construye automáticamente con facturas, cobros, compras y
  entradas, salidas, gastos, cotizaciones, citas, transferencias y altas de
  clientes y productos registradas en Pymex.
- La descarga Excel separa cada tipo de movimiento en su propia hoja e incluye
  indicadores financieros y un resumen diario del período elegido.
- Se conserva la comparación con un período anterior de la misma duración y el
  cálculo operativo sin ITBIS.
- El Excel incorpora resumen ejecutivo, guía de lectura, formato monetario y
  columnas seleccionadas con nombres pensados para el usuario final.
- Los indicadores distinguen ventas registradas, dinero cobrado, costo de los
  productos vendidos, ganancia estimada y balance estimado.
- La hoja de entradas identifica de forma orientativa inventario inicial,
  reposiciones, transferencias y ajustes para evitar confundirlos con pérdidas.

## Gastos y utilidad operativa sin ITBIS — 2026-08-31

- Se pueden registrar gastos por fecha, categoría, concepto, monto y método de
  pago, y anularlos sin borrar su historial.
- El resumen mensual separa compras de inventario, costo estimado de las
  unidades vendidas, gastos, utilidad bruta, utilidad neta y flujo de caja.
- El detalle diario y el libro Excel incluyen los mismos indicadores y una
  hoja específica de gastos.
- El costo de ventas se estima con el promedio ponderado acumulado de compras
  reales por producto y sucursal; las entradas compensatorias por anulaciones
  no se cuentan como compras ni alteran ese promedio.
- Se agregan permisos independientes para ver, registrar y anular gastos.
- El módulo es deliberadamente operativo: no calcula ITBIS ni sustituye las
  obligaciones fiscales de la empresa.

## Seguimiento operativo y exportaciones — 2026-08-31

- El dashboard incorpora un resumen financiero mensual por sucursal, desglose
  diario, comparación con el mes anterior y descarga en Excel.
- La exportación integral de una empresa cambia de JSON a un libro Excel con
  hojas separadas y protección frente a fórmulas introducidas por usuarios.
- Las solicitudes entre sucursales se organizan en bandejas de recibidas,
  enviadas e historial, con respuesta obligatoria al aprobar o rechazar.
- La agenda distingue responsables o recursos, permite configurar la
  anticipación del recordatorio y bloquea cruces de horario para el mismo
  recurso sin impedir citas simultáneas de recursos distintos.
- Se añaden índices y rutas paginadas para listados comerciales de alto volumen,
  junto con campos de vencimiento y condiciones de pago para seguimiento.
- Se incorporan simuladores reproducibles para validar treinta días de
  operación y una carga mensual de volumen sin duplicar datos existentes.

## Solicitudes internas y catálogos escalables — 2026-08-30

- Las transferencias se preparan como solicitudes internas multiproducto, con
  borrador privado editable, observaciones y envío explícito a la sucursal que
  surtirá la mercancía.
- Se mantienen la aprobación parcial, el despacho, la recepción y la reserva de
  inventario únicamente después de aprobar la solicitud.
- La edición de productos existentes queda visible como “Editar artículo” y
  permite agregar o cambiar su imagen después de registrar existencias.
- La creación de facturas usa un buscador desplegable con resultados limitados
  y deja de renderizar el catálogo completo debajo del formulario.
- Los datos del cliente se escriben directamente en los campos de nombre y
  teléfono; ya no existe un selector separado en facturas ni cotizaciones.

## Identidad Pymex

- La aplicación adopta **Pymex** como nombre oficial en la interfaz,
  metadatos, paquetes, contenedores y documentación.
- El despliegue público queda previsto en `https://pymex.zhonyas.com`.

## Usabilidad y navegación

- Los menús se cierran al navegar, pulsar fuera o usar `Escape`, tanto en
  escritorio como en móvil.
- La navegación y los accesos rápidos muestran únicamente acciones permitidas
  para la membresía activa.
- "Nueva cotización" abre directamente el formulario correspondiente.
- Productos, servicios y clientes se seleccionan mediante búsqueda por texto,
  evitando listas completas difíciles de usar cuando crece el catálogo.
- El acceso local de desarrollo permanece disponible, pero sus credenciales ya
  no se muestran en la pantalla de inicio.
- Facturación permite filtrar por estado de pago y crear una factura directamente
  desde su propia pantalla; al finalizar abre el detalle para descargar, enviar
  o imprimir el documento.

## V1 preparada para producción — 2026-08-10

### Arquitectura y despliegue

- Sustituido el acceso directo a Supabase por una API propia Node/Express.
- Adoptado PostgreSQL 17 oficial en Docker, sin imágenes ni servicios Supabase.
- Añadido bootstrap propio de `auth.users`, roles RLS y `auth.uid()`.
- Añadidos frontend Nginx, proxy interno y HTTPS automático con Caddy.
- Preparados Compose de producción y pruebas aisladas, configuración validada,
  exportación segura para pendrive y guía de VPS.
- Cloudflare R2 queda como almacenamiento externo de imágenes mediante URLs
  firmadas y límites de tamaño/tipo.

### Seguridad y administración

- Autenticación JWT propia con bcrypt, límites de intentos y cabeceras seguras.
- Restablecimiento de contraseña exclusivo del superadministrador.
- Revocación inmediata de todas las sesiones afectadas por un cambio de
  contraseña o suspensión/reactivación de empresa.
- Gestión completa de usuarios, empresas, roles, permisos y membresías.
- Auditoría inmutable de acciones administrativas sin guardar contraseñas.
- Una empresa suspendida pierde acceso interno, login y vitrina pública.

### Integridad comercial

- Aislamiento multiempresa mediante RLS verificado.
- Protección contra autoescalada de empleados y pérdida del último dueño.
- Servicios excluidos de movimientos y cálculos de inventario.
- Salidas manuales respetan unidades reservadas por cotizaciones pendientes.
- Precios y descuentos se recalculan en PostgreSQL; se ignoran importes
  manipulados desde el navegador.
- Cotizaciones aprobadas o facturadas no pueden eliminarse ni cambiar de estado
  de forma incoherente.
- Corregido el ciclo cotización–factura–anulación para evitar reposiciones
  dobles de stock y permitir facturas sustitutas.
- Los pagos de facturas anuladas se conservan como historial anulado, dejan de
  contar como ingreso y producen saldo pendiente cero.

### Clientes y reportes

- Clientes organizados por nombres y apellidos sin fusionar homónimos.
- La selección de un cliente existente reutiliza su ficha sin crear duplicados.
- `reportes.ver` usa un canal de solo lectura con datos completos del reporte,
  sin conceder acceso operativo ni permisos de escritura.

### Validación

- TypeScript del frontend y API sin errores.
- Builds de producción del frontend, API e imagen web completados.
- Auditorías npm de producción: 0 vulnerabilidades conocidas.
- Suite aislada sobre una base PostgreSQL nueva: 15/15 pruebas aprobadas.

Consulta `VALIDATION.md` para el alcance exacto y `PRODUCTION.md` para el VPS.
