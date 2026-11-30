# Plan QA y correcciones — Etapa 2

Fecha: 2026-10-28

## Objetivo

Mejorar la continuidad del trabajo y la practicidad del panel sin relajar la
seguridad de sesión ni mezclar información entre usuarios, empresas o
sucursales.

## Sección 1 — Continuidad y vencimiento de sesión

Estado: completada y verificada.

- Avisar cinco minutos antes del vencimiento del JWT sin interrumpir el
  formulario abierto.
- Permitir que el usuario continúe explícitamente la sesión.
- Validar la renovación contra la versión vigente de la sesión, de modo que una
  contraseña restablecida, una empresa suspendida o una sesión revocada no
  puedan renovarse.
- Mantener un límite absoluto de ocho horas por jornada autenticada, configurable
  mediante `JWT_MAX_SESSION_SECONDS`, para impedir renovaciones indefinidas.
- Diferenciar en el inicio de sesión los mensajes de vencimiento, revocación y
  límite de jornada.
- Conservar la sesión únicamente en `sessionStorage`; no introducir cookies ni
  persistencia transversal entre pestañas.

Verificación:

- Renovar una sesión válida y comprobar que conserva identidad y permisos.
- Rechazar renovaciones sin token y con una versión de sesión revocada.
- Comprobar TypeScript y build de frontend y API.
- Ejecutar la suite de integración completa.

Resultado:

- Frontend y API aprobaron TypeScript y build de producción.
- Los archivos Compose de prueba y desarrollo resolvieron correctamente.
- La suite aislada terminó con 41 pruebas aprobadas y 0 fallidas, incluidas
  renovación válida, rechazo sin token y rechazo tras revocar la sesión.

## Sección 2 — Borradores de documentos

Estado: completada y verificada automáticamente; la revisión visual integral
queda agrupada en la sección 4.

- Guardar automáticamente cotizaciones y facturas nuevas después de 600 ms de
  inactividad y también al ocultar o recargar la pestaña.
- Aislar cada borrador por tipo de documento, usuario, empresa y sucursal.
- Mantenerlo únicamente en `sessionStorage` y eliminarlo después de 24 horas.
- Ofrecer recuperación o descarte explícitos al volver a abrir el formulario.
- Bloquear los campos hasta resolver el borrador pendiente para evitar que se
  sobrescriba por accidente.
- Revalidar productos activos, disponibilidad, cantidades y límites de precio
  al recuperar; informar si una línea fue retirada o ajustada.
- Eliminar el borrador después de crear correctamente el documento o cuando el
  usuario lo descarta.
- No crear documentos, reservar inventario ni llamar a la API durante el
  guardado o la recuperación local.

Verificación:

- Cuatro pruebas unitarias cubren aislamiento, formulario vacío, recuperación,
  descarte y vencimiento.
- TypeScript y build de producción del frontend aprobados.
- Las pruebas unitarias forman parte del job de validación de CI.
- No se realizó una prueba visual manual; se reserva para el recorrido completo
  de escritorio y móvil de la sección 4.

## Sección 3 — Diálogos y accesibilidad

Estado: completada y verificada automáticamente; la comprobación visual con
teclado queda incluida en el recorrido integral de la sección 4.

- Se inventariaron 36 diálogos distribuidos en 17 archivos.
- Los 15 diálogos que no utilizaban el patrón común adoptaron
  `useModalDialog`; `ConfirmDialog` conserva su implementación autocontenida
  equivalente.
- El patrón común coloca el foco inicial, mantiene `Tab` dentro del diálogo,
  cierra con `Escape`, devuelve el foco al control de origen y bloquea el
  desplazamiento de la página.
- Los diálogos anidados activan únicamente el manejador superior para evitar
  cierres dobles.
- Los cierres por botón, fondo o `Escape` quedan bloqueados mientras hay una
  operación de guardado, impresión o generación en curso.
- Todos los diálogos cuentan con `aria-modal` y nombre accesible. Una prueba de
  inventario impide incorporar un diálogo nuevo sin el patrón documentado.

Verificación:

- `npm run lint`: aprobado.
- `npm run test:dialogs`: 36 diálogos en 17 archivos, aprobado.
- `npm run test:unit`: 4 pruebas aprobadas.
- `npm run build`: aprobado.
- `git diff --check`: aprobado.
- `test:dialogs` forma parte del job de validación de CI.

## Sección 4 — Recorrido QA funcional

Estado: completada y verificada en el entorno local aislado.

Cobertura:

- Recorrido automatizado de 51 combinaciones de ruta, rol y viewport.
- Perfiles comprobados: superadministrador, dueño, ventas, inventario y
  empleado de una segunda empresa.
- Las 15 rutas operativas del dueño se revisaron a 1440 × 1000 y 390 × 844.
- Se verificaron controles sin nombre accesible, identificadores duplicados,
  desbordamiento horizontal, errores de JavaScript, respuestas HTTP fallidas y
  restricciones visibles por permisos.
- Se capturaron para revisión visual Dashboard, Inventario, Catálogo,
  Cotizaciones y Facturas en móvil, además de SuperAdmin en escritorio.
- Los flujos con escritura, aislamiento multiempresa, sucursales, inventario,
  documentos, caja, agenda, soporte y sesiones se cubrieron mediante la suite
  de integración aislada.

Hallazgos corregidos:

- Las seis referencias de diálogo de SuperAdmin apuntaban al objeto devuelto
  por el hook en vez de a `dialogRef`; `Escape` funcionaba, pero `Tab` podía
  salir del diálogo. Se corrigieron y se comprobó foco inicial, ciclo de `Tab`,
  `Escape` y retorno del foco.
- El botón flotante del carrito quedaba parcialmente cubierto por la barra de
  navegación móvil. Ahora respeta la altura de esa barra y el área segura.
- El cierre del recordatorio inicial y la actualización de caja aumentaron a
  objetivos táctiles de 40 × 40 px.
- Se actualizaron únicamente versiones parche compatibles de Vite,
  DOMPurify, `source-map-js`, Express, `body-parser`, `proxy-addr`,
  `ip-address` y `qs`. Las auditorías de producción quedaron en cero.
- Se agregó `npm run test:browser` para repetir el recorrido con Chrome local;
  el informe y las capturas se escriben en una carpeta temporal, no en el
  repositorio.

Resultado:

- 51 páginas: 0 desbordamientos de página, 0 controles sin nombre, 0 IDs
  duplicados, 0 errores de ejecución, 0 solicitudes fallidas y 0 respuestas
  HTTP de error.
- SuperAdmin y Proveedores aprobaron el ensayo dinámico de foco, `Tab`,
  `Escape` y retorno del foco.
- Frontend y API aprobaron TypeScript y build.
- Cuatro pruebas unitarias y el inventario de 36 diálogos aprobaron.
- La suite aislada terminó con 41 pruebas aprobadas y 0 fallidas.
- `npm audit --omit=dev` aprobó con 0 vulnerabilidades en frontend y API.

## Punto de reanudación

Las cuatro secciones de la etapa 2 están completadas localmente. El próximo
paso debe ser una propuesta separada para preparar el commit y, posteriormente,
otra autorización explícita para publicar o desplegar.

No crear un commit, hacer push, desplegar ni aplicar la migración `045` en un
VPS sin una autorización nueva.
