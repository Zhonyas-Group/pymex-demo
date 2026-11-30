# Plan pendiente — Correcciones de facturación

Fecha: 2026-10-28

## Estado

Implementado localmente el 2026-10-29 tras autorización del usuario. La
migración `046`, las defensas del servidor, la interfaz y las regresiones de
integración están terminadas. No se ha realizado commit, push ni despliegue a
producción; esas acciones requieren una autorización separada.

## Objetivos

1. Impedir que una cotización o venta directa con total de RD$0 genere una
   factura.
2. Permitir corregir una facturación accidental sin eliminar el historial de
   la factura, sus pagos ni sus movimientos de inventario.

No se habilitará la eliminación física de facturas. Las facturas anuladas se
conservarán para trazabilidad y podrán archivarse de forma recuperable.

## Sección 1 — Impedir facturas en RD$0

- Permitir que una cotización permanezca en RD$0 mientras su precio esté por
  acordar.
- Deshabilitar la acción de facturar y explicar que primero debe definirse el
  precio acordado.
- Rechazar en la base de datos cualquier factura cuyo total final sea menor o
  igual a cero, tanto desde una cotización como desde una venta directa.
- Ejecutar esta validación antes de consumir numeración, descontar inventario o
  aplicar anticipos.
- Mostrar las facturas históricas de RD$0 como `Sin saldo`, no como `Pendiente`.

## Sección 2 — Corregir una facturación accidental

Flujo esperado:

1. El dueño anula la factura incorrecta e indica el motivo.
2. Los pagos quedan anulados y visibles en el historial.
3. El inventario físico se repone mediante los movimientos compensatorios
   existentes.
4. Los anticipos aplicados vuelven a quedar disponibles.
5. La acción `Reabrir cotización` devuelve la cotización de `Aprobada` a
   `Pendiente`.
6. El usuario corrige los conceptos, cantidades, precios, cliente y condiciones
   que correspondan.
7. La cotización se aprueba nuevamente y genera una factura con un número
   nuevo.
8. La factura anulada conserva su número y contenido histórico.

La reapertura solo será válida cuando no exista una factura emitida vinculada,
todas las facturas vinculadas estén anuladas, el usuario sea dueño y el
documento pertenezca a su empresa y sucursal activa. Los anticipos activos
seguirán impidiendo cambiar el cliente mientras no se anulen o reasignen de
forma controlada.

## Sección 3 — Organización del historial

- Permitir al dueño archivar y restaurar facturas anuladas.
- Ocultar por defecto las facturas archivadas y ofrecer un filtro para
  consultarlas.
- Conservar auditoría, pagos, anticipos, inventario y numeración; archivar no
  equivale a eliminar.
- Mantener la eliminación de cotizaciones solo para documentos pendientes o
  rechazados que no tengan facturas ni anticipos asociados.
- Mostrar la acción `Eliminar cotización` únicamente cuando la operación sea
  válida, para evitar errores previsibles del servidor.

## Sección 4 — Base de datos y seguridad

- Crear `docker/postgres/migrations/046_correccion_facturacion_accidental.sql`;
  no editar migraciones ya aplicadas.
- Incorporar validación autoritativa de total positivo, reapertura controlada y
  archivo recuperable.
- Registrar en auditoría el usuario, la fecha y el motivo de anulación,
  reapertura, archivo y restauración.
- Mantener aislamiento por empresa y sucursal y restringir reapertura y archivo
  al dueño.
- Conservar las verificaciones del servidor aunque la interfaz deshabilite una
  acción.

## Sección 5 — Verificación

- Confirmar que una cotización en RD$0 no cree factura, no consuma numeración,
  no aplique anticipos y no mueva inventario.
- Confirmar que una factura pagada pueda anularse una sola vez, que sus pagos
  queden anulados y que el inventario se reponga una sola vez.
- Confirmar que los anticipos aplicados recuperen su disponibilidad.
- Reabrir, editar, aprobar y refacturar una cotización, conservando la factura
  anulada original.
- Verificar que una factura emitida bloquee la reapertura.
- Verificar que empleados, otras empresas y otras sucursales no puedan reabrir,
  archivar ni restaurar documentos ajenos.
- Ejecutar lint y build de frontend y API, pruebas unitarias, inventario de
  diálogos, suite de integración y `git diff --check`.

## Resultado local

- Las facturas con total menor o igual a cero se bloquean antes de asignar
  número, mover inventario o aplicar anticipos; los documentos históricos en
  cero se muestran como `Sin saldo`.
- La anulación exige motivo, conserva pagos anulados, repone inventario, libera
  anticipos y registra auditoría.
- El dueño puede reabrir una cotización cuando todas sus facturas están
  anuladas, corregirla, aprobarla y emitir una factura con número nuevo.
- Las facturas anuladas pueden archivarse y restaurarse sin borrar historial.
- La eliminación de cotizaciones se limita en interfaz y base de datos a los
  estados y relaciones permitidos.
- La suite de integración cubre motivo obligatorio, roles, archivo/restauración,
  reapertura/refacturación, número nuevo y rechazo de facturas en cero.
