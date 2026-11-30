# Plan QA y correcciones — Etapa 1

Fecha: 2026-10-28

## Objetivo

Cerrar los riesgos funcionales prioritarios detectados en la revisión QA sin
alterar documentos comerciales existentes ni ampliar el alcance hacia la
renovación de sesiones o la normalización general de diálogos.

## Sección 1 — Servicio general por empresa

Estado: completada y verificada.

- Mantener como máximo un servicio general oficial por empresa.
- Permitir eliminarlo cuando no tenga historial y desactivarlo cuando deba
  conservarse por integridad documental.
- Incorporar una acción explícita para agregarlo o restaurarlo desde
  Inventario.
- Reutilizar el servicio general inactivo o un servicio existente con el nombre
  normalizado `Servicio general` antes de insertar una fila nueva.
- No recrearlo automáticamente después de una eliminación voluntaria.
- Excluirlo del catálogo público para no presentar un concepto flexible con
  precio cero como si fuera un servicio gratuito.
- Mantenerlo disponible en cotizaciones y facturas internas, donde el precio se
  acuerda por línea.

Verificación:

- Crear, desactivar, restaurar y eliminar sin historial.
- Rechazar duplicados y comprobar concurrencia mediante la restricción única.
- Conservar el historial cuando no sea posible eliminar físicamente.
- Confirmar que no aparece en el endpoint de productos públicos.

## Sección 2 — Carrito aislado por empresa

Estado: completada y verificada mediante comprobación TypeScript y build.

- Sustituir la clave global `app_cart` por almacenamiento versionado y separado
  por `empresaId`.
- Ignorar de forma segura el carrito global anterior para no mezclar conceptos
  entre empresas.
- Mantener sincronización entre componentes y pestañas para la misma empresa.

Verificación:

- Dos empresas mantienen carritos independientes.
- Recargar conserva únicamente el carrito de la empresa actual.
- El contador coincide con las líneas visibles.

## Sección 3 — Aislamiento adicional por sucursal

Estado: completada y verificada mediante prueba de integración entre sucursales.

- Redefinir `aplicar_precios_documento_interno()` en una migración nueva para
  exigir que el documento pertenezca a `mi_sucursal_id()`.
- No editar migraciones aplicadas (`042`–`044`).

Verificación:

- Una sucursal no puede aplicar precios a documentos de otra sucursal.
- Los flujos normales de cotización y factura continúan funcionando.

## Sección 4 — Validaciones obligatorias en CI

Estado: completada; el workflow exige validación antes de publicar imágenes.

- Instalar dependencias bloqueadas de frontend y API.
- Ejecutar comprobaciones TypeScript y builds.
- Levantar el stack aislado, ejecutar las pruebas de integración y desmontarlo
  siempre.
- Publicar imágenes únicamente después de superar las validaciones.

Verificación:

- El workflow es válido y respeta el orden validación → publicación.
- Las comprobaciones locales equivalentes terminan correctamente.

## Fuera de alcance de esta etapa

- Renovación o extensión de sesiones JWT.
- Borradores automáticos de cotizaciones y facturas.
- Homogeneización de todos los diálogos y alertas accesibles.
- Cambios generales de identidad visual o navegación.

Estos puntos quedan reservados para una segunda etapa, sujeta a una propuesta y
autorización independientes.
