# Privacidad, exportaciones y soporte

## Control del superadministrador

El superadministrador tiene control operativo sobre todas las empresas y no
necesita solicitar autorización al dueño para atender un incidente. Antes de
exportar datos de una empresa debe abrir una sesión de soporte desde
`/super`, indicando un motivo y una duración de 1 a 72 horas.

La sesión es autoautorizada: no existe un paso de aprobación del cliente. Su
apertura, cierre y las exportaciones realizadas quedan registradas en la
auditoría administrativa con el usuario que ejecutó la acción. Cada operador
usa su propia sesión; una sesión de otro superadministrador no sirve para
exportar.

## Acceso del dueño y exportaciones

El dueño accede desde **Mi empresa → Exportación de datos y soporte** y puede
descargar los datos de su empresa sin abrir una sesión de soporte. La
exportación es un libro de Excel (`.xlsx`) organizado en hojas para productos,
clientes, facturas, inventario y las demás categorías disponibles. También
puede seleccionar un cliente y generar una entrega limitada a sus datos
relacionados.

Los empleados no pueden exportar datos ni administrar solicitudes. Las
políticas RLS de PostgreSQL y la función de exportación vuelven a comprobar
estas reglas en el servidor; ocultar botones en la interfaz no es la barrera
de seguridad.

## Solicitudes de clientes

El dueño o un superadministrador puede registrar solicitudes de:

- **Entrega:** preparar y entregar una copia de los datos relacionados.
- **Corrección:** documentar el dato incorrecto y la corrección aplicada.
- **Eliminación:** evaluar qué información puede eliminarse y dejar constancia
  de la decisión.

Cada solicitud conserva solicitante, contacto, detalle, estado y resolución.
Los estados disponibles son `Recibida`, `En revisión`, `Completada` y
`Rechazada`.

Registrar una solicitud de eliminación no borra datos automáticamente. Antes
de eliminar información debe revisarse si está vinculada a facturas,
movimientos, auditoría u otras obligaciones de conservación. La resolución
debe explicar qué se eliminó, qué se corrigió o por qué se rechazó.

## Respaldos

El proyecto incluye un respaldo diario verificado de PostgreSQL mediante un
temporizador `systemd`, que se habilita durante la instalación del VPS. Además
debe sincronizarse fuera del servidor y probarse su restauración periódicamente.
Las fotos y logos guardados en el VPS se incluyen en un archivo de respaldo
junto con el dump; ambos deben conservarse y restaurarse como un par. El
procedimiento completo está documentado en `PRODUCTION.md`.

## Restablecimiento de acceso

No se realiza recuperación automática por correo. Cuando un usuario no recuerda
su contraseña debe contactar al operador. El superadministrador asigna una
contraseña temporal desde `/super`, todas las sesiones anteriores quedan
revocadas y el usuario debe elegir una contraseña definitiva antes de acceder a
los datos de la empresa. Tanto el restablecimiento como el cambio quedan
registrados en auditoría.
