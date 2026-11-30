import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { strToU8, zipSync } from 'fflate';
import { withTx, withAuthAdmin } from '../db.js';
import { asyncHandler, callRpc, countWhere, deleteRow, HttpError, insertRow, listAll, registrarAuditoria, updateRow } from '../helpers.js';
import { optionalAuth, requireAuth, type AuthedRequest } from '../auth.js';
import type { PoolClient } from 'pg';
import { decryptTenantJson, encryptTenantJson, tenantBlindIndex } from '../tenant-crypto.js';

const router = Router();
const MAX_CANTIDAD_OPERACION = 1_000_000;

function valorExcel(value: unknown): string | number | boolean {
  if (value == null) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  const texto = typeof value === 'object' ? JSON.stringify(value) : String(value);
  // Evita que contenido introducido por usuarios se interprete como fórmula.
  return /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
}

function nombreHoja(value: string): string {
  return value
    .split('_')
    .map((parte) => parte ? parte[0].toUpperCase() + parte.slice(1) : parte)
    .join(' ')
    .slice(0, 31);
}

function escaparXml(value: unknown): string {
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function letraColumna(indice: number): string {
  let resultado = '';
  while (indice > 0) {
    indice--;
    resultado = String.fromCharCode(65 + (indice % 26)) + resultado;
    indice = Math.floor(indice / 26);
  }
  return resultado;
}

function celdaExcel(value: string | number | boolean, referencia: string, estilo = 0): string {
  const atributoEstilo = estilo ? ` s="${estilo}"` : '';
  if (typeof value === 'number' && Number.isFinite(value)) return `<c r="${referencia}"${atributoEstilo}><v>${value}</v></c>`;
  if (typeof value === 'boolean') return `<c r="${referencia}" t="b"${atributoEstilo}><v>${value ? 1 : 0}</v></c>`;
  return `<c r="${referencia}" t="inlineStr"${atributoEstilo}><is><t xml:space="preserve">${escaparXml(value)}</t></is></c>`;
}

function esColumnaMonetaria(columna: string): boolean {
  return /monto|total|precio|costo|venta|cobro|gasto|utilidad|ganancia|flujo|saldo|valor|efectivo/i.test(columna);
}

function crearHojaExcel(registros: unknown[]): string {
  const filas = registros.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object' && !Array.isArray(item));

  if (filas.length === 0) {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="20" customWidth="1"/></cols><sheetData><row r="1">${celdaExcel('Sin registros', 'A1', 1)}</row></sheetData></worksheet>`;
  }

  const columnas = [...new Set(filas.flatMap((fila) => Object.keys(fila)))];
  const anchos = columnas.map((columna) => Math.min(50, Math.max(12, columna.length + 2, ...filas.map((fila) => String(valorExcel(fila[columna])).length + 2))));
  const definicionColumnas = anchos.map((ancho, indice) => `<col min="${indice + 1}" max="${indice + 1}" width="${ancho}" customWidth="1"/>`).join('');
  const encabezado = columnas.map((columna, indice) => celdaExcel(columna, `${letraColumna(indice + 1)}1`, 1)).join('');
  const contenido = filas.map((fila, indiceFila) => {
    const numeroFila = indiceFila + 2;
    const celdas = columnas.map((columna, indiceColumna) => {
      const valor = valorExcel(fila[columna]);
      return celdaExcel(valor, `${letraColumna(indiceColumna + 1)}${numeroFila}`, typeof valor === 'number' && esColumnaMonetaria(columna) ? 2 : 0);
    }).join('');
    return `<row r="${numeroFila}">${celdas}</row>`;
  }).join('');
  const ultimaColumna = letraColumna(columnas.length);
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${definicionColumnas}</cols><sheetData><row r="1">${encabezado}</row>${contenido}</sheetData><autoFilter ref="A1:${ultimaColumna}${filas.length + 1}"/></worksheet>`;
}

function crearExportacionExcel(datos: Record<string, unknown>): Buffer {
  const hojas: Array<{ nombre: string; registros: unknown[] }> = [
    { nombre: 'Resumen', registros: [{ generado_en: datos.generado_en, alcance: datos.alcance }] },
  ];
  for (const [nombre, contenido] of Object.entries(datos)) {
    if (nombre === 'generado_en' || nombre === 'alcance') continue;
    hojas.push({ nombre: nombreHoja(nombre), registros: Array.isArray(contenido) ? contenido : [contenido] });
  }

  const tiposHojas = hojas.map((_, indice) => `<Override PartName="/xl/worksheets/sheet${indice + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('');
  const listaHojas = hojas.map((hoja, indice) => `<sheet name="${escaparXml(hoja.nombre)}" sheetId="${indice + 1}" r:id="rId${indice + 1}"/>`).join('');
  const relacionesHojas = hojas.map((_, indice) => `<Relationship Id="rId${indice + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${indice + 1}.xml"/>`).join('');
  const idEstilos = hojas.length + 1;
  const archivos: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${tiposHojas}</Types>`),
    '_rels/.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${listaHojas}</sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relacionesHojas}<Relationship Id="rId${idEstilos}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`),
    'xl/styles.xml': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2563EB"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'),
  };
  hojas.forEach((hoja, indice) => { archivos[`xl/worksheets/sheet${indice + 1}.xml`] = strToU8(crearHojaExcel(hoja.registros)); });
  return Buffer.from(zipSync(archivos, { level: 6 }));
}

function mesValido(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return false;
  const anio = Number(value.slice(0, 4));
  return anio >= 2000 && anio <= 2100;
}

function redondearMonto(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function construirResumenFinanciero(datos: Record<string, any>, desde: string, hasta: string) {
  const facturas = Array.isArray(datos.facturas) ? datos.facturas : [];
  const pagos = Array.isArray(datos.pagos) ? datos.pagos : [];
  const entradas = Array.isArray(datos.entradas) ? datos.entradas : [];
  const salidas = Array.isArray(datos.salidas) ? datos.salidas : [];
  const gastos = Array.isArray(datos.gastos) ? datos.gastos : [];
  const cotizaciones = Array.isArray(datos.cotizaciones) ? datos.cotizaciones : [];
  const citas = Array.isArray(datos.citas) ? datos.citas : [];
  const transferencias = Array.isArray(datos.transferencias) ? datos.transferencias : [];
  const clientesNuevos = Array.isArray(datos.clientes_nuevos) ? datos.clientes_nuevos : [];
  const productosNuevos = Array.isArray(datos.productos_nuevos) ? datos.productos_nuevos : [];
  const costosServicios = Array.isArray(datos.costos_servicios) ? datos.costos_servicios : [];
  const anticipos = Array.isArray(datos.anticipos) ? datos.anticipos : [];
  const gastosActivos = gastos.filter((gasto: any) => gasto.estado === 'Activo');
  const esCompraReal = (entrada: any) => !String(entrada.observaciones ?? '').toLocaleLowerCase('es').startsWith('entrada compensatoria');
  const comprasReales = entradas.filter(esCompraReal);
  const facturasEmitidas = facturas.filter((factura: any) => factura.estado === 'Emitida');
  const ventas = redondearMonto(facturasEmitidas.reduce((total: number, factura: any) => total + Number(factura.total ?? 0), 0));
  const cobros = redondearMonto(pagos.reduce((total: number, pago: any) => total + Number(pago.monto ?? 0), 0));
  const cobrosFacturas = redondearMonto(pagos.filter((pago: any) => pago.origen !== 'Anticipo').reduce((total: number, pago: any) => total + Number(pago.monto ?? 0), 0));
  const compras = redondearMonto(comprasReales.reduce((total: number, entrada: any) => total + Number(entrada.cantidad ?? 0) * Number(entrada.precio_compra_historico ?? 0), 0));
  const costoVentas = redondearMonto(salidas.reduce((total: number, salida: any) => total + Number(salida.costo_venta ?? 0), 0)
    + costosServicios.reduce((total: number, costo: any) => total + Number(costo.costo_venta ?? 0), 0));
  const gastosOperativos = redondearMonto(gastosActivos.reduce((total: number, gasto: any) => total + Number(gasto.monto ?? 0), 0));
  const saldoPendiente = redondearMonto(facturasEmitidas.reduce((total: number, factura: any) => total + Number(factura.saldo_pendiente ?? factura.total ?? 0), 0));
  const anticiposRecibidos = redondearMonto(anticipos.reduce((total: number, anticipo: any) => total + Number(anticipo.monto ?? 0), 0));
  const anticiposAplicados = redondearMonto(anticipos.reduce((total: number, anticipo: any) => total + Number(anticipo.monto_aplicado ?? 0), 0));
  const anticiposDisponibles = redondearMonto(anticipos.reduce((total: number, anticipo: any) => total + Number(anticipo.monto_disponible ?? anticipo.monto ?? 0), 0));
  const cobrosPorMetodo = Object.entries(pagos.reduce((acumulado: Record<string, number>, pago: any) => {
    const metodo = String(pago.metodo_pago || 'Sin especificar');
    acumulado[metodo] = redondearMonto((acumulado[metodo] ?? 0) + Number(pago.monto ?? 0));
    return acumulado;
  }, {})).map(([metodo, monto]) => ({ metodo, monto }));
  const utilidadBruta = redondearMonto(ventas - costoVentas);
  const utilidadNeta = redondearMonto(utilidadBruta - gastosOperativos);
  const flujoCaja = redondearMonto(cobros - compras - gastosOperativos);
  const ventasAnteriores = Number(datos.anterior?.ventas ?? 0);
  const costoVentasAnterior = Number(datos.anterior?.costo_ventas ?? 0);
  const gastosAnteriores = Number(datos.anterior?.gastos ?? 0);
  const utilidadNetaAnterior = redondearMonto(ventasAnteriores - costoVentasAnterior - gastosAnteriores);
  const variacion = (actual: number, anterior: number): number | null => anterior === 0 ? null : redondearMonto(((actual - anterior) / Math.abs(anterior)) * 100);

  const inicioUtc = new Date(`${desde}T00:00:00Z`);
  const finUtc = new Date(`${hasta}T00:00:00Z`);
  const cantidadDias = Math.floor((finUtc.getTime() - inicioUtc.getTime()) / 86_400_000) + 1;
  const dias = Array.from({ length: cantidadDias }, (_, indice) => {
    const fechaActual = new Date(inicioUtc);
    fechaActual.setUTCDate(fechaActual.getUTCDate() + indice);
    const fecha = fechaActual.toISOString().slice(0, 10);
    const facturasDia = facturasEmitidas.filter((factura: any) => String(factura.fecha).slice(0, 10) === fecha);
    const pagosDia = pagos.filter((pago: any) => String(pago.fecha).slice(0, 10) === fecha);
    const entradasDia = entradas.filter((entrada: any) => String(entrada.fecha).slice(0, 10) === fecha);
    const comprasDiaReales = entradasDia.filter(esCompraReal);
    const salidasDia = salidas.filter((salida: any) => String(salida.fecha).slice(0, 10) === fecha);
    const costosServiciosDia = costosServicios.filter((costo: any) => String(costo.fecha).slice(0, 10) === fecha);
    const gastosDia = gastosActivos.filter((gasto: any) => String(gasto.fecha).slice(0, 10) === fecha);
    const ventasDia = redondearMonto(facturasDia.reduce((total: number, factura: any) => total + Number(factura.total ?? 0), 0));
    const cobrosDia = redondearMonto(pagosDia.reduce((total: number, pago: any) => total + Number(pago.monto ?? 0), 0));
    const comprasDia = redondearMonto(comprasDiaReales.reduce((total: number, entrada: any) => total + Number(entrada.cantidad ?? 0) * Number(entrada.precio_compra_historico ?? 0), 0));
    const costoVentasDia = redondearMonto(salidasDia.reduce((total: number, salida: any) => total + Number(salida.costo_venta ?? 0), 0)
      + costosServiciosDia.reduce((total: number, costo: any) => total + Number(costo.costo_venta ?? 0), 0));
    const gastosDiaTotal = redondearMonto(gastosDia.reduce((total: number, gasto: any) => total + Number(gasto.monto ?? 0), 0));
    const utilidadBrutaDia = redondearMonto(ventasDia - costoVentasDia);
    return {
      fecha,
      ventas: ventasDia,
      cobros: cobrosDia,
      compras: comprasDia,
      costo_ventas: costoVentasDia,
      gastos: gastosDiaTotal,
      utilidad_bruta: utilidadBrutaDia,
      utilidad_neta: redondearMonto(utilidadBrutaDia - gastosDiaTotal),
      flujo_caja: redondearMonto(cobrosDia - comprasDia - gastosDiaTotal),
      resultado: redondearMonto(utilidadBrutaDia - gastosDiaTotal),
      facturas: facturasDia.length,
      entradas: entradasDia.length,
      salidas: salidasDia.length,
      gastos_registrados: gastosDia.length,
      unidades_entrada: entradasDia.reduce((total: number, entrada: any) => total + Number(entrada.cantidad ?? 0), 0),
      unidades_salida: salidasDia.reduce((total: number, salida: any) => total + Number(salida.cantidad ?? 0), 0),
    };
  });

  return {
    periodo: datos.periodo ?? `${desde}_${hasta}`,
    desde,
    hasta,
    sucursal: datos.sucursal ?? null,
    resumen: {
      ventas,
      cobros,
      cobros_facturas: cobrosFacturas,
      compras,
      costo_ventas: costoVentas,
      gastos: gastosOperativos,
      utilidad_bruta: utilidadBruta,
      utilidad_neta: utilidadNeta,
      flujo_caja: flujoCaja,
      resultado: utilidadNeta,
      saldo_pendiente: saldoPendiente,
      anticipos_recibidos: anticiposRecibidos,
      anticipos_aplicados: anticiposAplicados,
      anticipos_disponibles: anticiposDisponibles,
      facturas_emitidas: facturasEmitidas.length,
      entradas_registradas: entradas.length,
      salidas_registradas: salidas.length,
      gastos_registrados: gastosActivos.length,
      unidades_entrada: entradas.reduce((total: number, entrada: any) => total + Number(entrada.cantidad ?? 0), 0),
      unidades_salida: salidas.reduce((total: number, salida: any) => total + Number(salida.cantidad ?? 0), 0),
    },
    gastos_detalle: gastos,
    cobros_por_metodo: cobrosPorMetodo,
    actividad: {
      cotizaciones: cotizaciones.length,
      citas: citas.length,
      transferencias: transferencias.length,
      clientes_nuevos: clientesNuevos.length,
      productos_nuevos: productosNuevos.length,
      anticipos: anticipos.length,
    },
    comparacion: {
      ventas_mes_anterior: redondearMonto(ventasAnteriores),
      utilidad_neta_mes_anterior: utilidadNetaAnterior,
      resultado_mes_anterior: utilidadNetaAnterior,
      variacion_ventas_porcentaje: variacion(ventas, ventasAnteriores),
      variacion_utilidad_porcentaje: variacion(utilidadNeta, utilidadNetaAnterior),
      variacion_resultado_porcentaje: variacion(utilidadNeta, utilidadNetaAnterior),
    },
    dias,
    detalle: { facturas, pagos, anticipos, entradas, salidas, gastos, cotizaciones, citas, transferencias, clientesNuevos, productosNuevos },
  };
}

const PERMISOS_VALIDOS = new Set([
  'productos.ver', 'productos.crear', 'productos.editar', 'productos.eliminar',
  'transferencias.solicitar', 'transferencias.gestionar',
  'entradas.ver', 'entradas.crear', 'salidas.ver', 'salidas.crear',
  'cotizaciones.ver', 'cotizaciones.crear', 'cotizaciones.editar', 'cotizaciones.cambiar_estado', 'cotizaciones.eliminar',
  'facturas.ver', 'facturas.crear', 'facturas.anular', 'facturas.registrar_pago',
  'facturas.anular_pago', 'costos.ver', 'anticipos.ver', 'anticipos.registrar', 'anticipos.anular', 'anticipos.aplicar',
  'clientes.ver', 'clientes.crear', 'clientes.editar', 'clientes.eliminar',
  'proveedores.ver', 'proveedores.crear', 'proveedores.editar', 'proveedores.eliminar',
  'reportes.ver', 'miembros.ver', 'miembros.gestionar', 'empresa.editar',
  'gastos.ver', 'gastos.crear', 'gastos.anular',
  'caja.ver', 'caja.abrir', 'caja.cerrar', 'caja.aportes', 'caja.retiros',
  'catalogo.usar', 'dashboard.kpis',
  'citas.ver', 'citas.crear', 'citas.editar', 'citas.eliminar',
]);

function permisosValidos(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((permiso) => typeof permiso === 'string' && PERMISOS_VALIDOS.has(permiso));
}

function emailValido(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

interface DatosClienteValidados extends Record<string, unknown> {
  nombre: string;
  nombres: string;
  apellidos: null;
  rnc: string | null;
  persona_contacto: string | null;
  telefono: string;
  correo: string | null;
  direccion: string | null;
}

function validarDatosCliente(body: any): DatosClienteValidados {
  const nombreAnterior = [body?.nombres, body?.apellidos]
    .filter((valor): valor is string => typeof valor === 'string' && Boolean(valor.trim()))
    .map(valor => valor.trim()).join(' ');
  const nombre = (typeof body?.nombre === 'string' ? body.nombre : nombreAnterior).trim();
  if (nombre.length < 2 || nombre.length > 160) throw new HttpError(400, 'El nombre o razón social debe tener entre 2 y 160 caracteres.');

  const telefono = typeof body?.telefono === 'string' ? body.telefono.trim() : '';
  const digitosTelefono = telefono.replace(/[^0-9]/g, '');
  if (!/^\+?[0-9\-().\s]+$/.test(telefono) || digitosTelefono.length < 7 || digitosTelefono.length > 15) {
    throw new HttpError(400, 'El teléfono debe contener entre 7 y 15 dígitos; el signo + solo puede aparecer al inicio.');
  }

  const rncEscrito = typeof body?.rnc === 'string' ? body.rnc.trim() : '';
  if (rncEscrito && !/^[0-9\s-]+$/.test(rncEscrito)) throw new HttpError(400, 'El RNC solo puede contener números, espacios y guiones.');
  const rnc = rncEscrito.replace(/[^0-9]/g, '') || null;
  if (rnc && rnc.length !== 9 && rnc.length !== 11) throw new HttpError(400, 'El RNC debe contener 9 u 11 dígitos.');

  const personaContacto = typeof body?.personaContacto === 'string'
    ? body.personaContacto.trim()
    : typeof body?.persona_contacto === 'string' ? body.persona_contacto.trim() : '';
  if (personaContacto && (personaContacto.length < 2 || personaContacto.length > 160)) {
    throw new HttpError(400, 'La persona de contacto debe tener entre 2 y 160 caracteres.');
  }
  const correo = typeof body?.correo === 'string' ? body.correo.trim().toLowerCase() : '';
  if (correo && !emailValido(correo)) throw new HttpError(400, 'El correo electrónico no tiene un formato válido.');
  const direccion = typeof body?.direccion === 'string' ? body.direccion.trim() : '';
  if (direccion.length > 500) throw new HttpError(400, 'La dirección no puede superar 500 caracteres.');

  return {
    nombre, nombres: nombre, apellidos: null, rnc, persona_contacto: personaContacto || null,
    telefono, correo: correo || null, direccion: direccion || null,
  };
}

async function empresaActualId(client: PoolClient): Promise<number> {
  const empresaId = Number((await client.query('select public.mi_empresa_id()::bigint as id')).rows[0]?.id);
  if (!Number.isSafeInteger(empresaId) || empresaId <= 0) throw new HttpError(403, 'No hay una empresa activa para esta sesión.');
  return empresaId;
}

function camposCifradosCliente(empresaId: number, datos: Record<string, unknown>) {
  return {
    datos_cifrados: encryptTenantJson(empresaId, 'cliente', datos),
    rnc_hash: tenantBlindIndex(empresaId, 'cliente:rnc', datos.rnc),
    telefono_hash: tenantBlindIndex(empresaId, 'cliente:telefono', datos.telefono),
  };
}

function camposCifradosProveedor(empresaId: number, datos: Record<string, unknown>) {
  return {
    datos_cifrados: encryptTenantJson(empresaId, 'proveedor', datos),
    telefono_hash: tenantBlindIndex(empresaId, 'proveedor:telefono', datos.telefono),
    correo_hash: tenantBlindIndex(empresaId, 'proveedor:correo', datos.correo),
  };
}

function ocultarMetadatosCifrado<T extends Record<string, unknown>>(row: T): T {
  const result = row.datos_cifrados
    ? { ...row, ...decryptTenantJson(String(row.datos_cifrados)) }
    : { ...row };
  delete result.datos_cifrados;
  delete result.rnc_hash;
  delete result.telefono_hash;
  delete result.correo_hash;
  return result;
}

function hidratarContactos(value: any): any {
  if (Array.isArray(value)) return value.map(hidratarContactos);
  if (!value || typeof value !== 'object') return value;
  const hydrated = value.datos_cifrados ? ocultarMetadatosCifrado(value) : { ...value };
  for (const [key, child] of Object.entries(hydrated)) hydrated[key] = hidratarContactos(child);
  return hydrated;
}

function nombresClientes(rows: Array<Record<string, unknown>>): Map<number, string> {
  return new Map(rows.map((row) => {
    const datos = decryptTenantJson(String(row.datos_cifrados));
    return [Number(row.id), String(datos.nombre ?? 'Cliente')];
  }));
}

function hidratarReferenciasCliente(value: any, nombres: Map<number, string>, facturas = new Map<number, number>()): any {
  if (Array.isArray(value)) return value.map((item) => hidratarReferenciasCliente(item, nombres, facturas));
  if (!value || typeof value !== 'object') return value;
  const result: any = { ...value };
  const clienteId = Number(result.cliente_id ?? 0);
  const facturaId = Number(result.factura_id ?? 0);
  const nombre = nombres.get(clienteId || (facturaId ? facturas.get(facturaId) ?? 0 : 0));
  if (nombre) {
    if ('cliente' in result) result.cliente = nombre;
    if ('cliente_nombre' in result) result.cliente_nombre = nombre;
  }
  for (const [key, child] of Object.entries(result)) result[key] = hidratarReferenciasCliente(child, nombres, facturas);
  return result;
}

const MARCADOR_CIFRADO = '[dato cifrado]';

function columnasClienteCifradas(datos: DatosClienteValidados, empresaId: number) {
  return {
    nombre: MARCADOR_CIFRADO, nombres: MARCADOR_CIFRADO, apellidos: null,
    rnc: null, persona_contacto: null, telefono: MARCADOR_CIFRADO, correo: null, direccion: null,
    ...camposCifradosCliente(empresaId, datos),
  };
}

function columnasProveedorCifradas(datos: Record<string, unknown>, empresaId: number) {
  return {
    nombre: MARCADOR_CIFRADO, empresa: MARCADOR_CIFRADO, telefono: MARCADOR_CIFRADO,
    correo: null, direccion: null, ...camposCifradosProveedor(empresaId, datos),
  };
}

async function cifrarClienteDocumento(
  client: PoolClient,
  tipo: 'cotizacion' | 'factura',
  numero: string,
  empresaId: number,
  nombre: unknown,
  telefono: unknown
): Promise<void> {
  const datos = {
    nombre: typeof nombre === 'string' && nombre.trim() ? nombre.trim() : 'Cliente sin especificar',
    nombres: typeof nombre === 'string' && nombre.trim() ? nombre.trim() : 'Cliente sin especificar',
    apellidos: null,
    rnc: null,
    persona_contacto: null,
    telefono: typeof telefono === 'string' && telefono.trim() ? telefono.trim() : 'N/D',
    correo: null,
    direccion: null,
  };
  await callRpc(client, 'guardar_cifrado_cliente_documento', {
    p_tipo: tipo,
    p_numero: numero,
    p_empresa_id: empresaId,
    p_datos_cifrados: encryptTenantJson(empresaId, 'cliente', datos),
    p_telefono_hash: tenantBlindIndex(empresaId, 'cliente:telefono', datos.telefono),
  });
}

function idPositivo(value: unknown): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function itemsInventario(value: unknown): Array<{ producto_id: number; cantidad: number }> {
  if (!Array.isArray(value) || value.length === 0) throw new HttpError(400, 'Debe agregar al menos un producto.');
  const agrupados = new Map<number, number>();
  for (const item of value) {
    const productoId = idPositivo(item?.producto_id);
    const cantidad = Number(item?.cantidad);
    if (!productoId) throw new HttpError(400, 'Uno o más productos no están disponibles.');
    if (!Number.isSafeInteger(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD_OPERACION) {
      throw new HttpError(400, `Todas las cantidades deben ser enteros mayores que cero y no exceder ${MAX_CANTIDAD_OPERACION.toLocaleString('es-DO')}.`);
    }
    agrupados.set(productoId, (agrupados.get(productoId) ?? 0) + cantidad);
  }
  return [...agrupados].map(([producto_id, cantidad]) => ({ producto_id, cantidad }));
}

async function sucursalActual(client: PoolClient): Promise<number> {
  const { rows } = await client.query('select public.mi_sucursal_id() as id');
  const id = idPositivo(rows[0]?.id);
  if (!id) throw new HttpError(400, 'Tu usuario no tiene una sucursal activa.');
  return id;
}

async function validarDisponibilidadSucursal(
  client: PoolClient,
  rawItems: unknown
): Promise<void> {
  const items = itemsInventario(rawItems);
  const sucursalId = await sucursalActual(client);
  for (const item of items) {
    const { rows } = await client.query(
      `select p.nombre, p.tipo,
              coalesce((select sum(d.cantidad_aprobada)::int
                from solicitud_transferencia_detalles d
                join solicitudes_transferencia st on st.id = d.solicitud_id
               where d.producto_id = p.id and st.sucursal_origen_id = $2
                 and st.estado in ('Aprobada','Aprobada parcialmente')), 0) as reservado_transferencias
         from productos p
        where p.id = $1 for update`,
      [item.producto_id, sucursalId]
    );
    const row = rows[0];
    if (!row) throw new HttpError(400, 'Uno o más productos no están disponibles.');
    if (row.tipo === 'Servicio') continue;
    const inventario = (await client.query('select cantidad from inventario_sucursal where sucursal_id=$1 and producto_id=$2 for update', [sucursalId, item.producto_id])).rows[0];
    const disponible = Number(inventario?.cantidad ?? 0) - Number(row.reservado_transferencias);
    if (disponible < item.cantidad) {
      throw new HttpError(400, `Inventario insuficiente en esta sucursal para ${row.nombre}. Disponible: ${Math.max(disponible, 0)}.`);
    }
  }
}

interface ItemPrecioVenta {
  producto_id: number;
  cantidad: number;
  precio_unitario_historico: number;
  descripcion_linea: string | null;
}

function itemsCotizacionPublica(value: unknown): Array<{
  producto_id: number;
  cantidad: number;
  descripcion_linea: string | null;
}> {
  if (!Array.isArray(value) || value.length === 0) throw new HttpError(400, 'Debe agregar al menos un producto o servicio.');
  return value.map((item) => {
    const productoId = idPositivo(item?.producto_id);
    const cantidad = Number(item?.cantidad);
    const descripcion = typeof item?.descripcion_linea === 'string' ? item.descripcion_linea.trim() : '';
    if (!productoId || !Number.isSafeInteger(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD_OPERACION) {
      throw new HttpError(400, `Los artículos y cantidades deben ser válidos y no exceder ${MAX_CANTIDAD_OPERACION.toLocaleString('es-DO')}.`);
    }
    return { producto_id: productoId, cantidad, descripcion_linea: descripcion || null };
  });
}

async function validarPreciosVenta(
  client: PoolClient,
  rawItems: unknown,
  fecha: string
): Promise<ItemPrecioVenta[]> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) throw new HttpError(400, 'Debe agregar al menos un producto.');
  const sucursalId = await sucursalActual(client);
  const idsProductos = new Set<number>();
  const resultado: ItemPrecioVenta[] = [];

  for (const rawItem of rawItems) {
    const productoId = idPositivo(rawItem?.producto_id);
    const cantidad = Number(rawItem?.cantidad);
    if (!productoId || !Number.isSafeInteger(cantidad) || cantidad <= 0 || cantidad > MAX_CANTIDAD_OPERACION) {
      throw new HttpError(400, `Los artículos y cantidades deben ser válidos y no exceder ${MAX_CANTIDAD_OPERACION.toLocaleString('es-DO')}.`);
    }
    const { rows } = await client.query(
      `select p.nombre,p.tipo,p.precio_venta,p.costo_estimado,
              case when p.tipo='Servicio' then p.costo_estimado else coalesce((
                select round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2)
                  from entradas e
                 where e.producto_id=p.id and e.sucursal_id=$2 and e.fecha<=$3::date
                   and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'
              ),0) end as costo_unitario
         from productos p where p.id=$1 and p.empresa_id=public.mi_empresa_id()`,
      [productoId, sucursalId, fecha]
    );
    const producto = rows[0];
    if (!producto) throw new HttpError(400, 'Uno o más productos no están disponibles.');
    if (producto.tipo === 'Producto' && idsProductos.has(productoId)) {
      throw new HttpError(400, 'Cada producto físico debe aparecer una sola vez.');
    }
    if (producto.tipo === 'Producto') idsProductos.add(productoId);

    const precioLista = redondearMonto(Number(producto.precio_venta));
    const costo = redondearMonto(Number(producto.costo_unitario));
    const factor = producto.tipo === 'Servicio' ? 1 : cantidad >= 24 ? 0.85 : cantidad >= 12 ? 0.90 : cantidad >= 6 ? 0.95 : 1;
    const sugerido = producto.tipo === 'Servicio'
      ? precioLista
      : Math.max(redondearMonto(precioLista * factor), costo);
    const solicitadoRaw = rawItem?.precio_unitario_historico;
    const solicitado = solicitadoRaw === undefined || solicitadoRaw === null
      ? sugerido
      : redondearMonto(Number(solicitadoRaw));
    if (!Number.isFinite(solicitado) || solicitado < 0) throw new HttpError(400, `El precio de ${producto.nombre} no es válido.`);
    if (producto.tipo === 'Producto' && solicitado < costo) throw new HttpError(400, `El precio de ${producto.nombre} no puede ser menor que su costo (${costo.toFixed(2)}).`);
    if (producto.tipo === 'Producto' && solicitado > precioLista) throw new HttpError(400, `El precio de ${producto.nombre} no puede superar su precio de venta (${precioLista.toFixed(2)}).`);
    const descripcion = typeof rawItem?.descripcion_linea === 'string' ? rawItem.descripcion_linea.trim() : '';
    resultado.push({
      producto_id: productoId,
      cantidad,
      precio_unitario_historico: solicitado,
      descripcion_linea: descripcion || null,
    });
  }
  return resultado;
}

async function aplicarPreciosDocumento(
  client: PoolClient,
  tipo: 'cotizacion' | 'factura',
  numero: string,
  fecha: string,
  items: ItemPrecioVenta[]
): Promise<void> {
  await callRpc(client, 'aplicar_precios_documento_interno', {
    p_tipo: tipo,
    p_numero: numero,
    p_fecha: fecha,
    p_items: JSON.stringify(items),
  });
}

async function actualizarCondicionesDocumento(client: PoolClient, tipo: 'cotizacion' | 'factura', numero: string, fechaVencimiento: unknown, condicionesPago: unknown) {
  await callRpc(client, 'actualizar_condiciones_documento', {
    p_tipo: tipo,
    p_numero: numero,
    p_fecha_vencimiento: fechaVencimiento || null,
    p_condiciones_pago: String(condicionesPago ?? '').trim() || null,
  });
}

async function actualizarItbisDocumento(
  client: PoolClient,
  tipo: 'cotizacion' | 'factura',
  numero: string,
  aplicaItbis: unknown,
  preservarSiOmitido = false
) {
  if (aplicaItbis === undefined && preservarSiOmitido) return;
  if (aplicaItbis !== undefined && typeof aplicaItbis !== 'boolean') {
    throw new HttpError(400, 'La selección de ITBIS no es válida.');
  }
  await callRpc(client, 'actualizar_itbis_documento', {
    p_tipo: tipo,
    p_numero: numero,
    p_aplica_itbis: aplicaItbis === true,
  });
}

const COLOR_HEX = /^#[0-9A-Fa-f]{6}$/;

function temaEmpresaValido(value: unknown): value is { primary: string; secondary: string; background: string } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const tema = value as Record<string, unknown>;
  return COLOR_HEX.test(String(tema.primary ?? ''))
    && COLOR_HEX.test(String(tema.secondary ?? ''))
    && COLOR_HEX.test(String(tema.background ?? ''));
}

// Único write accesible SIN sesión (vitrina pública) — límite más estricto
// que el resto de la API, ya no hay una cuenta detrás para responsabilizar
// del abuso (spam de cotizaciones, agotar los correlativos, etc.).
const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'too_many_requests', message: 'Demasiadas solicitudes. Intenta de nuevo en unos minutos.' } },
});

// Reads públicos (catálogo, slug) — sin sesión, accesibles desde internet.
const publicReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: 'too_many_requests', message: 'Demasiadas solicitudes. Intenta de nuevo en unos minutos.' } },
});

// ---------------------------------------------------------------------------
// Perfil
// ---------------------------------------------------------------------------

router.get(
  '/perfil',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const perfil = await withTx('authenticated', req.userId!, async (client) => {
      const [miembroRes, superRes] = await Promise.all([
        client.query(
          `select m.id as miembro_id, m.empresa_id, m.rol, m.permisos, e.nombre as empresa_nombre,
                  e.logo_url as empresa_logo_url, e.tema as empresa_tema,
                  e.razon_social, e.rnc, e.direccion, e.telefono, e.whatsapp, e.correo,
                  e.sitio_web, e.instagram, e.facebook, e.mensaje_documentos, e.mostrar_direccion_documentos
           from empresa_miembros m join empresas e on e.id = m.empresa_id
           where m.usuario_id = $1 and m.estado = 'Activo' and e.estado = 'Activa' limit 1`,
          [req.userId]
        ),
        client.query('select usuario_id from super_administradores where usuario_id = $1 limit 1', [req.userId]),
      ]);
      const miembro = miembroRes.rows[0] ?? null;
      const sucursales = miembro ? (await client.query(
        `select s.id, s.nombre, s.codigo, s.direccion, s.telefono, s.es_principal, ms.es_predeterminada
           from miembro_sucursales ms join sucursales s on s.id = ms.sucursal_id
          where ms.miembro_id = $1 and s.estado = 'Activa' order by ms.es_predeterminada desc, s.nombre`,
        [miembro.miembro_id]
      )).rows : [];
      const sucursalActivaId = miembro ? Number((await client.query('select public.mi_sucursal_id() as id')).rows[0]?.id) || null : null;
      return {
        email: req.userEmail ?? '',
        empresaId: miembro ? Number(miembro.empresa_id) : null,
        empresaNombre: miembro?.empresa_nombre ?? null,
        empresaLogoUrl: miembro?.empresa_logo_url ?? null,
        empresaTema: miembro?.empresa_tema ?? null,
        empresaDatos: miembro ? {
          nombre: miembro.empresa_nombre,
          razon_social: miembro.razon_social,
          rnc: miembro.rnc,
          direccion: miembro.direccion,
          telefono: miembro.telefono,
          whatsapp: miembro.whatsapp,
          correo: miembro.correo,
          sitio_web: miembro.sitio_web,
          instagram: miembro.instagram,
          facebook: miembro.facebook,
          mensaje_documentos: miembro.mensaje_documentos,
          mostrar_direccion_documentos: Boolean(miembro.mostrar_direccion_documentos),
        } : null,
        rol: miembro?.rol ?? null,
        permisos: Array.isArray(miembro?.permisos) ? miembro.permisos : [],
        esSuperAdmin: Boolean(superRes.rows[0]),
        sucursales,
        sucursalActivaId,
      };
    });
    res.json(perfil);
  })
);

router.put(
  '/empresas/:id/logo',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const logoUrl = (req.body ?? {}).logoUrl ?? null;
    if (logoUrl !== null) {
      try {
        const url = new URL(String(logoUrl));
        if (url.protocol !== 'https:') throw new Error();
      } catch {
        res.status(400).json({ error: { message: 'La URL del logo debe ser HTTPS válida.' } });
        return;
      }
    }
    await withTx('authenticated', req.userId!, (client) =>
      updateRow(client, 'empresas', Number(req.params.id), { logo_url: logoUrl })
    );
    res.status(204).end();
  })
);

router.put(
  '/empresas/:id/tema',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const empresaId = idPositivo(req.params.id);
    const { tema } = req.body ?? {};
    if (!empresaId || (tema !== null && !temaEmpresaValido(tema))) {
      res.status(400).json({ error: { message: 'La paleta de colores no es válida.' } });
      return;
    }
    const temaNormalizado = tema === null ? null : {
      primary: tema.primary.toUpperCase(),
      secondary: tema.secondary.toUpperCase(),
      background: tema.background.toUpperCase(),
    };
    await withTx('authenticated', req.userId!, (client) =>
      updateRow(client, 'empresas', empresaId, { tema: temaNormalizado })
    );
    res.status(204).end();
  })
);

router.put(
  '/empresas/:id/datos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const empresaId = idPositivo(req.params.id);
    if (!empresaId) throw new HttpError(400, 'La empresa no es válida.');
    const datos = datosEmpresaValidos(req.body);
    await withTx('authenticated', req.userId!, (client) => updateRow(client, 'empresas', empresaId, datos));
    res.status(204).end();
  })
);

// ---------------------------------------------------------------------------
// Sucursales e inventario distribuido
// ---------------------------------------------------------------------------

router.get(
  '/sucursales',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => (await client.query(
      `select s.*,
              exists(select 1 from miembro_sucursales ms join empresa_miembros m on m.id = ms.miembro_id
                      where ms.sucursal_id = s.id and m.usuario_id = auth.uid() and m.estado = 'Activo') as asignada
         from sucursales s where s.empresa_id = public.mi_empresa_id() order by s.es_principal desc, s.nombre`
    )).rows);
    res.json(rows);
  })
);

router.post(
  '/sucursales',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, codigo, direccion, telefono } = req.body ?? {};
    if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 160) throw new HttpError(400, 'El nombre de la sucursal debe tener entre 1 y 160 caracteres.');
    let row;
    try {
      row = await withTx('authenticated', req.userId!, async (client) => {
        const empresaId = Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id);
        if (!empresaId || !(await client.query("select public.tiene_permiso($1, 'empresa.editar') as ok", [empresaId])).rows[0]?.ok) {
          throw new HttpError(403, 'No autorizado.');
        }
        const codigoNormalizado = String(codigo || nombre).trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
        if (!codigoNormalizado) throw new HttpError(400, 'El código de la sucursal no es válido.');
        return insertRow(client, 'sucursales', { empresa_id: empresaId, nombre: nombre.trim(), codigo: codigoNormalizado, direccion: direccion?.trim() || null, telefono: telefono?.trim() || null });
      });
    } catch (err: any) {
      if (err?.code === '23505') throw new HttpError(409, 'Ya existe una sucursal con ese código.');
      throw err;
    }
    res.status(201).json(row);
  })
);

router.put(
  '/sucursales/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, direccion, telefono, estado } = req.body ?? {};
    const nombreNormalizado = typeof nombre === 'string' ? nombre.trim() : '';
    if (!nombreNormalizado || nombreNormalizado.length > 160) {
      throw new HttpError(400, 'El nombre de la sucursal debe tener entre 1 y 160 caracteres.');
    }
    await withTx('authenticated', req.userId!, async (client) => {
      const id = idPositivo(req.params.id);
      if (!id) throw new HttpError(400, 'Sucursal inválida.');
      const { rows } = await client.query('select empresa_id, es_principal from sucursales where id = $1', [id]);
      if (!rows[0] || !(await client.query("select public.tiene_permiso($1, 'empresa.editar') as ok", [rows[0].empresa_id])).rows[0]?.ok) throw new HttpError(403, 'No autorizado.');
      if (rows[0].es_principal && estado === 'Inactiva') throw new HttpError(400, 'La sucursal principal no puede desactivarse.');
      if (estado === 'Inactiva') {
        const sinAlternativa = Number((await client.query(
          `select count(*)::int as n
             from miembro_sucursales actual
             join empresa_miembros m on m.id=actual.miembro_id and m.estado='Activo'
            where actual.sucursal_id=$1
              and not exists (
                select 1 from miembro_sucursales otra
                join sucursales s on s.id=otra.sucursal_id and s.estado='Activa' and s.id<>$1
                where otra.miembro_id=actual.miembro_id
              )`, [id]
        )).rows[0]?.n);
        if (sinAlternativa > 0) throw new HttpError(400, 'Reasigna primero a las personas que solo tienen acceso a esta sucursal.');
        const predeterminadas = (await client.query(
          `select actual.miembro_id,
                  (select otra.sucursal_id from miembro_sucursales otra
                    join sucursales s on s.id=otra.sucursal_id and s.estado='Activa' and s.id<>$1
                   where otra.miembro_id=actual.miembro_id
                   order by s.es_principal desc, s.id limit 1) as reemplazo
             from miembro_sucursales actual
             join empresa_miembros m on m.id=actual.miembro_id and m.estado='Activo'
            where actual.sucursal_id=$1 and actual.es_predeterminada`, [id]
        )).rows;
        for (const asignacion of predeterminadas) {
          await client.query('update miembro_sucursales set es_predeterminada=false where miembro_id=$1 and sucursal_id=$2', [asignacion.miembro_id, id]);
          await client.query('update miembro_sucursales set es_predeterminada=true where miembro_id=$1 and sucursal_id=$2', [asignacion.miembro_id, asignacion.reemplazo]);
        }
      }
      await updateRow(client, 'sucursales', id, { nombre: nombreNormalizado, direccion: direccion?.trim() || null, telefono: telefono?.trim() || null, estado: estado === 'Inactiva' ? 'Inactiva' : 'Activa' });
    });
    res.status(204).end();
  })
);

router.put(
  '/miembros/:id/sucursales',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const miembroId = idPositivo(req.params.id);
    const sucursalIds = Array.isArray(req.body?.sucursalIds) ? [...new Set(req.body.sucursalIds.map(idPositivo).filter(Boolean))] as number[] : [];
    const predeterminadaId = idPositivo(req.body?.predeterminadaId);
    if (!miembroId || sucursalIds.length === 0 || !predeterminadaId || !sucursalIds.includes(predeterminadaId)) throw new HttpError(400, 'Asigna al menos una sucursal y selecciona la predeterminada.');
    await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query('select empresa_id from empresa_miembros where id = $1', [miembroId]);
      const empresaId = Number(rows[0]?.empresa_id);
      if (!empresaId || !(await client.query("select public.tiene_permiso($1, 'miembros.gestionar') as ok", [empresaId])).rows[0]?.ok) throw new HttpError(403, 'No autorizado.');
      const validas = Number((await client.query('select count(*)::int as n from sucursales where empresa_id = $1 and estado = $2 and id = any($3::bigint[])', [empresaId, 'Activa', sucursalIds])).rows[0]?.n);
      if (validas !== sucursalIds.length) throw new HttpError(400, 'Una sucursal no pertenece a esta empresa.');
      await client.query('delete from miembro_sucursales where miembro_id = $1', [miembroId]);
      for (const sucursalId of sucursalIds) {
        await client.query('insert into miembro_sucursales(miembro_id, sucursal_id, es_predeterminada) values ($1,$2,$3)', [miembroId, sucursalId, sucursalId === predeterminadaId]);
      }
    });
    res.status(204).end();
  })
);

router.get(
  '/productos/:id/disponibilidad-sucursales',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const productoId = idPositivo(req.params.id);
    if (!productoId) throw new HttpError(400, 'Producto inválido.');
    const rows = await withTx('authenticated', req.userId!, async (client) => (await client.query(
      `select s.id as sucursal_id, s.nombre,
              coalesce(i.cantidad, 0)::int as fisico,
              greatest(coalesce(i.cantidad, 0)
                - coalesce((select sum(d.cantidad_aprobada) from solicitud_transferencia_detalles d join solicitudes_transferencia st on st.id=d.solicitud_id
                             where d.producto_id=$1 and st.sucursal_origen_id=s.id and st.estado in ('Aprobada','Aprobada parcialmente')),0), 0)::int as disponible
         from sucursales s join productos p on p.empresa_id=s.empresa_id and p.id=$1
         left join inventario_sucursal i on i.sucursal_id=s.id and i.producto_id=p.id
        where s.empresa_id=public.mi_empresa_id() and s.estado='Activa' order by s.nombre`, [productoId]
    )).rows);
    res.json(rows);
  })
);

router.get(
  '/transferencias',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const empresaId = Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id);
      const autorizado = empresaId && Boolean((await client.query(
        "select public.tiene_permiso($1, 'transferencias.solicitar') or public.tiene_permiso($1, 'transferencias.gestionar') as ok", [empresaId]
      )).rows[0]?.ok);
      if (!autorizado) throw new HttpError(403, 'No tienes permiso para consultar transferencias.');
      return (await client.query(
        `select st.*, so.nombre as sucursal_origen, ss.nombre as sucursal_solicitante,
              coalesce(jsonb_agg(jsonb_build_object('id',d.id,'producto_id',d.producto_id,'producto',p.nombre,
                'cantidad_solicitada',d.cantidad_solicitada,'cantidad_aprobada',d.cantidad_aprobada) order by d.id)
                filter (where d.id is not null), '[]'::jsonb) as detalles
         from solicitudes_transferencia st
         join sucursales so on so.id=st.sucursal_origen_id join sucursales ss on ss.id=st.sucursal_solicitante_id
         left join solicitud_transferencia_detalles d on d.solicitud_id=st.id left join productos p on p.id=d.producto_id
        where st.empresa_id=public.mi_empresa_id()
          and ((st.sucursal_solicitante_id=public.mi_sucursal_id()
                and (st.estado <> 'Borrador' or st.solicitada_por=$1))
            or (st.sucursal_origen_id=public.mi_sucursal_id() and st.estado <> 'Borrador'))
        group by st.id,so.nombre,ss.nombre order by st.id desc`,
        [req.userId!]
      )).rows;
    });
    res.json(rows);
  })
);

router.post(
  '/transferencias',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const sucursalOrigenId = idPositivo(req.body?.sucursalOrigenId);
    const items = itemsInventario(req.body?.items);
    const enviar = req.body?.enviar !== false;
    const observaciones = String(req.body?.observaciones ?? '').trim();
    if (!sucursalOrigenId) throw new HttpError(400, 'Selecciona la sucursal que puede completar la solicitud.');
    if (items.length > 100) throw new HttpError(400, 'Una solicitud no puede contener más de 100 productos.');
    if (observaciones.length > 1000) throw new HttpError(400, 'Las observaciones no pueden exceder 1000 caracteres.');
    const row = await withTx('authenticated', req.userId!, async (client) => {
      const solicitanteId = await sucursalActual(client);
      if (solicitanteId === sucursalOrigenId) throw new HttpError(400, 'Selecciona una sucursal diferente.');
      const empresaId = Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id);
      if (!empresaId || !(await client.query("select public.tiene_permiso($1, 'transferencias.solicitar') as ok", [empresaId])).rows[0]?.ok) {
        throw new HttpError(403, 'No tienes permiso para solicitar transferencias.');
      }
      const origenValido = (await client.query('select 1 from sucursales where id=$1 and empresa_id=$2 and estado=$3', [sucursalOrigenId, empresaId, 'Activa'])).rowCount;
      if (!origenValido) throw new HttpError(400, 'La sucursal seleccionada no está disponible.');
      const productoIds = items.map((item) => item.producto_id);
      const productosValidos = Number((await client.query(
        `select count(*)::int as n from productos
          where empresa_id=$1 and tipo='Producto' and estado='Activo' and id=any($2::bigint[])`,
        [empresaId, productoIds]
      )).rows[0]?.n);
      if (productosValidos !== productoIds.length) {
        throw new HttpError(400, 'Uno o más productos no pertenecen a esta empresa o no están activos.');
      }
      const solicitud = await insertRow(client, 'solicitudes_transferencia', { empresa_id: empresaId, sucursal_solicitante_id: solicitanteId, sucursal_origen_id: sucursalOrigenId, solicitada_por: req.userId!, estado: enviar ? 'Solicitada' : 'Borrador', observaciones: observaciones || null });
      for (const item of items) await client.query('insert into solicitud_transferencia_detalles(solicitud_id,producto_id,cantidad_solicitada) values($1,$2,$3)', [solicitud.id, item.producto_id, item.cantidad]);
      return solicitud;
    });
    res.status(201).json(row);
  })
);

router.put(
  '/transferencias/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const solicitudId = idPositivo(req.params.id);
    const sucursalOrigenId = idPositivo(req.body?.sucursalOrigenId);
    const items = itemsInventario(req.body?.items);
    const enviar = req.body?.enviar === true;
    const observaciones = String(req.body?.observaciones ?? '').trim();
    if (!solicitudId) throw new HttpError(400, 'Solicitud inválida.');
    if (!sucursalOrigenId) throw new HttpError(400, 'Selecciona la sucursal que puede completar la solicitud.');
    if (items.length > 100) throw new HttpError(400, 'Una solicitud no puede contener más de 100 productos.');
    if (observaciones.length > 1000) throw new HttpError(400, 'Las observaciones no pueden exceder 1000 caracteres.');

    await withTx('authenticated', req.userId!, async (client) => {
      const solicitanteId = await sucursalActual(client);
      const empresaId = Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id);
      if (!empresaId || !(await client.query("select public.tiene_permiso($1, 'transferencias.solicitar') as ok", [empresaId])).rows[0]?.ok) {
        throw new HttpError(403, 'No tienes permiso para editar solicitudes de mercancía.');
      }
      const { rows } = await client.query('select * from solicitudes_transferencia where id=$1 for update', [solicitudId]);
      const solicitud = rows[0];
      if (!solicitud) throw new HttpError(404, 'La solicitud no existe.');
      if (solicitud.estado !== 'Borrador' || solicitud.solicitada_por !== req.userId || Number(solicitud.sucursal_solicitante_id) !== solicitanteId) {
        throw new HttpError(403, 'Solo puedes editar tus propios borradores desde la sucursal solicitante.');
      }
      if (solicitanteId === sucursalOrigenId) throw new HttpError(400, 'Selecciona una sucursal diferente.');
      const origenValido = (await client.query('select 1 from sucursales where id=$1 and empresa_id=$2 and estado=$3', [sucursalOrigenId, empresaId, 'Activa'])).rowCount;
      if (!origenValido) throw new HttpError(400, 'La sucursal seleccionada no está disponible.');
      const productoIds = items.map((item) => item.producto_id);
      const productosValidos = Number((await client.query(
        `select count(*)::int as n from productos
          where empresa_id=$1 and tipo='Producto' and estado='Activo' and id=any($2::bigint[])`,
        [empresaId, productoIds]
      )).rows[0]?.n);
      if (productosValidos !== productoIds.length) throw new HttpError(400, 'Uno o más productos no pertenecen a esta empresa o no están activos.');

      await client.query('delete from solicitud_transferencia_detalles where solicitud_id=$1', [solicitudId]);
      for (const item of items) await client.query('insert into solicitud_transferencia_detalles(solicitud_id,producto_id,cantidad_solicitada) values($1,$2,$3)', [solicitudId, item.producto_id, item.cantidad]);
      await client.query(
        `update solicitudes_transferencia
            set sucursal_origen_id=$2, observaciones=$3, estado=$4, actualizado_en=now()
          where id=$1`,
        [solicitudId, sucursalOrigenId, observaciones || null, enviar ? 'Solicitada' : 'Borrador']
      );
    });
    res.status(204).end();
  })
);

router.put(
  '/transferencias/:id/estado',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const solicitudId = idPositivo(req.params.id);
    const accion = String(req.body?.accion ?? '');
    const respuesta = typeof req.body?.respuesta === 'string' ? req.body.respuesta.trim() : '';
    if (!solicitudId) throw new HttpError(400, 'Solicitud inválida.');
    await withTx('authenticated', req.userId!, async (client) => {
      const activa = await sucursalActual(client);
      const empresaId = Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id);
      const permiso = accion === 'cancelar' ? 'transferencias.solicitar' : 'transferencias.gestionar';
      if (!['aprobar','rechazar','despachar','recibir','cancelar'].includes(accion)) throw new HttpError(400, 'La acción indicada no es válida.');
      if (!empresaId || !(await client.query('select public.tiene_permiso($1, $2) as ok', [empresaId, permiso])).rows[0]?.ok) {
        throw new HttpError(403, 'No tienes permiso para realizar esta acción.');
      }
      if (['aprobar', 'rechazar'].includes(accion) && (respuesta.length < 3 || respuesta.length > 500)) {
        throw new HttpError(400, 'Escribe una respuesta de 3 a 500 caracteres para la sucursal solicitante.');
      }
      const { rows } = await client.query('select * from solicitudes_transferencia where id=$1 for update', [solicitudId]);
      const st = rows[0];
      if (!st) throw new HttpError(404, 'La solicitud no existe.');
      if (accion === 'aprobar' || accion === 'rechazar') {
        if (Number(st.sucursal_origen_id) !== activa || st.estado !== 'Solicitada') throw new HttpError(400, 'La solicitud no puede atenderse desde esta sucursal.');
        if (accion === 'rechazar') {
          await client.query("update solicitudes_transferencia set estado='Rechazada',atendida_por=$2,respuesta=$3,actualizado_en=now() where id=$1", [solicitudId, req.userId!, respuesta]);
          return;
        }
        const detalles = (await client.query('select * from solicitud_transferencia_detalles where solicitud_id=$1 order by id', [solicitudId])).rows;
        let parcial = false;
        let totalAprobado = 0;
        for (const detalle of detalles) {
          const solicitada = Number(detalle.cantidad_solicitada);
          const pedida = req.body?.cantidades?.[String(detalle.id)];
          const aprobada = pedida == null ? solicitada : Number(pedida);
          if (!Number.isSafeInteger(aprobada) || aprobada < 0 || aprobada > solicitada) {
            throw new HttpError(400, 'Las cantidades aprobadas deben ser enteros entre cero y la cantidad solicitada.');
          }
          const inv = (await client.query('select cantidad from inventario_sucursal where sucursal_id=$1 and producto_id=$2 for update', [activa, detalle.producto_id])).rows[0];
          const reservada = Number((await client.query(`select coalesce(sum(d.cantidad_aprobada),0)::int as n from solicitud_transferencia_detalles d join solicitudes_transferencia x on x.id=d.solicitud_id where d.producto_id=$1 and x.sucursal_origen_id=$2 and x.estado in ('Aprobada','Aprobada parcialmente')`, [detalle.producto_id, activa])).rows[0]?.n);
          if (aprobada > Number(inv?.cantidad ?? 0) - reservada) throw new HttpError(400, 'No hay inventario suficiente para aprobar la solicitud.');
          if (aprobada < solicitada) parcial = true;
          totalAprobado += aprobada;
          await client.query('update solicitud_transferencia_detalles set cantidad_aprobada=$2 where id=$1', [detalle.id, aprobada]);
        }
        if (totalAprobado === 0) throw new HttpError(400, 'Aprueba al menos una unidad o rechaza la solicitud.');
        await client.query("update solicitudes_transferencia set estado=$2,atendida_por=$3,respuesta=$4,actualizado_en=now() where id=$1", [solicitudId, parcial ? 'Aprobada parcialmente' : 'Aprobada', req.userId!, respuesta]);
        return;
      }
      if (accion === 'despachar') {
        if (Number(st.sucursal_origen_id) !== activa || !['Aprobada','Aprobada parcialmente'].includes(st.estado)) throw new HttpError(400, 'La solicitud no puede despacharse.');
        const detalles = (await client.query('select * from solicitud_transferencia_detalles where solicitud_id=$1 and cantidad_aprobada>0', [solicitudId])).rows;
        if (detalles.length === 0) throw new HttpError(400, 'La solicitud no tiene unidades aprobadas para despachar.');
        for (const d of detalles) {
          const result = await client.query('update inventario_sucursal set cantidad=cantidad-$3,actualizado_en=now() where sucursal_id=$1 and producto_id=$2 and cantidad >= $3', [st.sucursal_origen_id, d.producto_id, d.cantidad_aprobada]);
          if (!result.rowCount) throw new HttpError(400, 'El inventario cambió y ya no permite completar el despacho.');
        }
        await client.query("update solicitudes_transferencia set estado='En tránsito',actualizado_en=now() where id=$1", [solicitudId]);
        return;
      }
      if (accion === 'recibir') {
        if (Number(st.sucursal_solicitante_id) !== activa || st.estado !== 'En tránsito') throw new HttpError(400, 'La transferencia no puede recibirse.');
        const detalles = (await client.query('select * from solicitud_transferencia_detalles where solicitud_id=$1 and cantidad_aprobada>0', [solicitudId])).rows;
        for (const d of detalles) await client.query(`insert into inventario_sucursal(sucursal_id,producto_id,cantidad,stock_minimo) select $1,p.id,$3,p.stock_minimo from productos p where p.id=$2 on conflict(sucursal_id,producto_id) do update set cantidad=inventario_sucursal.cantidad+excluded.cantidad,actualizado_en=now()`, [st.sucursal_solicitante_id, d.producto_id, d.cantidad_aprobada]);
        await client.query("update solicitudes_transferencia set estado='Completada',actualizado_en=now() where id=$1", [solicitudId]);
        return;
      }
      if (accion === 'cancelar' && Number(st.sucursal_solicitante_id) === activa && ['Borrador','Solicitada','Aprobada','Aprobada parcialmente'].includes(st.estado)) {
        await client.query("update solicitudes_transferencia set estado='Cancelada',actualizado_en=now() where id=$1", [solicitudId]);
        return;
      }
      throw new HttpError(400, 'La acción no es válida para el estado actual.');
    });
    res.status(204).end();
  })
);

// ---------------------------------------------------------------------------
// Gastos operativos
// ---------------------------------------------------------------------------

const CATEGORIAS_GASTO = new Set(['Nómina', 'Alquiler', 'Servicios', 'Transporte', 'Mantenimiento', 'Mercadeo', 'Suministros', 'Comisiones', 'Otros']);
const METODOS_GASTO = new Set(['Efectivo', 'Transferencia', 'Tarjeta', 'Cheque', 'Otro']);

router.post(
  '/gastos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const fecha = typeof req.body?.fecha === 'string' ? req.body.fecha : '';
    const categoria = typeof req.body?.categoria === 'string' ? req.body.categoria : '';
    const concepto = typeof req.body?.concepto === 'string' ? req.body.concepto.trim() : '';
    const monto = Number(req.body?.monto);
    const metodoPago = typeof req.body?.metodoPago === 'string' ? req.body.metodoPago : 'Otro';
    const observaciones = typeof req.body?.observaciones === 'string' ? req.body.observaciones.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new HttpError(400, 'La fecha del gasto no es válida.');
    if (!CATEGORIAS_GASTO.has(categoria)) throw new HttpError(400, 'La categoría del gasto no es válida.');
    if (concepto.length < 3 || concepto.length > 160) throw new HttpError(400, 'El concepto debe tener entre 3 y 160 caracteres.');
    if (!Number.isFinite(monto) || monto <= 0 || monto > 999_999_999_999) throw new HttpError(400, 'El monto del gasto debe ser mayor que cero.');
    if (!METODOS_GASTO.has(metodoPago)) throw new HttpError(400, 'El método de pago no es válido.');
    if (observaciones.length > 1000) throw new HttpError(400, 'Las observaciones no pueden exceder 1000 caracteres.');
    const gasto = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'gastos.crear', 'No tienes permiso para registrar gastos.');
      const row = await insertRow(client, 'gastos', {
        fecha, categoria, concepto, monto: redondearMonto(monto), metodo_pago: metodoPago,
        observaciones: observaciones || null,
      });
      await registrarAuditoria(client, 'gasto.registrado', 'gasto', row.id, { categoria, monto: redondearMonto(monto), fecha });
      return row;
    });
    res.status(201).json(gasto);
  })
);

router.put(
  '/gastos/:id/anular',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const gastoId = idPositivo(req.params.id);
    if (!gastoId) throw new HttpError(400, 'El gasto no es válido.');
    await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'gastos.anular', 'No tienes permiso para anular gastos.');
      const { rows } = await client.query(
        `update gastos set estado='Anulado',anulado_por=auth.uid(),actualizado_en=now()
          where id=$1 and sucursal_id=public.mi_sucursal_id() and estado='Activo' returning *`,
        [gastoId]
      );
      if (!rows[0]) throw new HttpError(404, 'El gasto no existe o ya fue anulado.');
      await registrarAuditoria(client, 'gasto.anulado', 'gasto', gastoId, { monto: Number(rows[0].monto), fecha: rows[0].fecha });
    });
    res.status(204).end();
  })
);

// ---------------------------------------------------------------------------
// Apertura y cierre diario de caja
// ---------------------------------------------------------------------------

const TIPOS_MOVIMIENTO_CAJA = new Set(['Aporte', 'Retiro']);

async function contextoCaja(client: PoolClient) {
  const { rows } = await client.query(
    `select public.mi_empresa_id()::bigint empresa_id,
            public.mi_sucursal_id()::bigint sucursal_id,
            current_date::text hoy`
  );
  if (!rows[0]?.empresa_id || !rows[0]?.sucursal_id) throw new HttpError(400, 'No hay una empresa y sucursal activas.');
  return rows[0] as { empresa_id: string; sucursal_id: string; hoy: string };
}

async function tienePermisoCaja(client: PoolClient, empresaId: number, permiso: string): Promise<boolean> {
  const { rows } = await client.query('select public.tiene_permiso($1,$2) ok', [empresaId, permiso]);
  return Boolean(rows[0]?.ok);
}

/** Lanza 403 si el usuario no tiene el permiso en su empresa activa.
 *  Usa mi_empresa_id() que ya está disponible en el contexto authenticated. */
async function exigirPermiso(client: PoolClient, permiso: string, mensaje?: string): Promise<void> {
  const { rows } = await client.query(
    `select public.tiene_permiso(public.mi_empresa_id(), $1) as ok`,
    [permiso]
  );
  if (!rows[0]?.ok) throw new HttpError(403, mensaje ?? `No tienes permiso para realizar esta acción (${permiso}).`);
}

async function esDuenoCaja(client: PoolClient, empresaId: number): Promise<boolean> {
  const { rows } = await client.query(
    `select exists(
       select 1 from empresa_miembros
       where empresa_id=$1 and usuario_id=auth.uid() and rol='dueño' and estado='Activo'
     ) ok`,
    [empresaId]
  );
  return Boolean(rows[0]?.ok);
}

async function efectivoEsperadoCaja(client: PoolClient, cierre: any) {
  const { rows } = await client.query(
    `select
       (coalesce((
         select sum(fp.monto) from factura_pagos fp
         join facturas f on f.id=fp.factura_id
         where f.empresa_id=$1 and f.sucursal_id=$2 and fp.fecha=$3
           and fp.estado='Activo' and fp.metodo_pago='Efectivo'
       ),0) + coalesce((
         select sum(a.monto) from anticipos a
         where a.empresa_id=$1 and a.sucursal_id=$2 and a.fecha=$3
           and a.estado='Activo' and a.metodo_pago='Efectivo'
       ),0))::numeric cobros_efectivo,
       coalesce((
         select sum(g.monto) from gastos g
         where g.empresa_id=$1 and g.sucursal_id=$2 and g.fecha=$3
           and g.estado='Activo' and g.metodo_pago='Efectivo'
       ),0)::numeric gastos_efectivo,
       coalesce((select sum(m.monto) from movimientos_caja m where m.cierre_caja_id=$4 and m.tipo='Aporte'),0)::numeric aportes,
       coalesce((select sum(m.monto) from movimientos_caja m where m.cierre_caja_id=$4 and m.tipo='Retiro'),0)::numeric retiros`,
    [cierre.empresa_id, cierre.sucursal_id, cierre.fecha, cierre.id]
  );
  const totales = rows[0];
  const esperado = redondearMonto(
    Number(cierre.saldo_inicial_contado) + Number(totales.cobros_efectivo)
    - Number(totales.gastos_efectivo) + Number(totales.aportes) - Number(totales.retiros)
  );
  return { ...totales, efectivo_esperado_actual: esperado };
}

async function serializarCierreCaja(client: PoolClient, cierre: any) {
  const totales = await efectivoEsperadoCaja(client, cierre);
  const { rows: movimientos } = await client.query(
    'select id,tipo,monto,concepto,registrado_por,creado_en from movimientos_caja where cierre_caja_id=$1 order by creado_en,id',
    [cierre.id]
  );
  return {
    ...cierre,
    ...totales,
    movimientos,
    requiere_revision: cierre.estado === 'Cerrada'
      && Math.abs(Number(cierre.efectivo_esperado_cierre) - Number(totales.efectivo_esperado_actual)) >= 0.01,
  };
}

router.get(
  '/caja',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const desde = typeof req.query.desde === 'string' ? req.query.desde : '';
    const hasta = typeof req.query.hasta === 'string' ? req.query.hasta : '';
    const rango = validarRango(desde, hasta);
    const cierres = await withTx('authenticated', req.userId!, async (client) => {
      const contexto = await contextoCaja(client);
      const empresaId = Number(contexto.empresa_id);
      const puedeVer = await Promise.all(['caja.ver','caja.abrir','caja.cerrar','caja.aportes','caja.retiros'].map((p) => tienePermisoCaja(client, empresaId, p)));
      if (!puedeVer.some(Boolean)) throw new HttpError(403, 'No tienes permiso para consultar la caja.');
      const { rows } = await client.query(
        `select * from cierres_caja
         where empresa_id=$1 and sucursal_id=$2 and fecha between $3 and $4
         order by fecha desc,id desc`,
        [empresaId, contexto.sucursal_id, rango.desde, rango.hasta]
      );
      return Promise.all(rows.map((cierre) => serializarCierreCaja(client, cierre)));
    });
    res.json(cierres);
  })
);

router.get(
  '/caja/apertura-sugerida',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const fecha = typeof req.query.fecha === 'string' ? req.query.fecha : '';
    if (!fechaIsoValida(fecha)) throw new HttpError(400, 'La fecha de apertura no es válida.');
    const resultado = await withTx('authenticated', req.userId!, async (client) => {
      const contexto = await contextoCaja(client);
      const empresaId = Number(contexto.empresa_id);
      if (!(await tienePermisoCaja(client, empresaId, 'caja.abrir'))) throw new HttpError(403, 'No tienes permiso para abrir la caja.');
      const { rows } = await client.query(
        `select fecha,saldo_final from cierres_caja
         where empresa_id=$1 and sucursal_id=$2 and estado='Cerrada' and fecha<$3
         order by fecha desc limit 1`,
        [empresaId, contexto.sucursal_id, fecha]
      );
      return { fecha_anterior: rows[0]?.fecha ?? null, saldo_sugerido: Number(rows[0]?.saldo_final ?? 0) };
    });
    res.json(resultado);
  })
);

router.post(
  '/caja/apertura',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const fecha = typeof req.body?.fecha === 'string' ? req.body.fecha : '';
    const saldoInicial = Number(req.body?.saldoInicial);
    const observaciones = typeof req.body?.observaciones === 'string' ? req.body.observaciones.trim() : '';
    if (!fechaIsoValida(fecha)) throw new HttpError(400, 'La fecha de apertura no es válida.');
    if (!Number.isFinite(saldoInicial) || saldoInicial < 0) throw new HttpError(400, 'El efectivo inicial no puede ser negativo.');
    if (observaciones.length > 500) throw new HttpError(400, 'Las observaciones no pueden exceder 500 caracteres.');
    const cierre = await withTx('authenticated', req.userId!, async (client) => {
      const contexto = await contextoCaja(client);
      const empresaId = Number(contexto.empresa_id);
      if (!(await tienePermisoCaja(client, empresaId, 'caja.abrir'))) throw new HttpError(403, 'No tienes permiso para abrir la caja.');
      const dueno = await esDuenoCaja(client, empresaId);
      if (fecha > contexto.hoy || (!dueno && fecha !== contexto.hoy)) throw new HttpError(400, 'Los empleados solo pueden abrir la caja del día actual.');
      const existente = await client.query('select id from cierres_caja where sucursal_id=$1 and fecha=$2', [contexto.sucursal_id, fecha]);
      if (existente.rows[0]) throw new HttpError(409, 'La caja de esta fecha ya fue abierta.');
      const anterior = await client.query(
        `select fecha,saldo_final from cierres_caja
         where empresa_id=$1 and sucursal_id=$2 and estado='Cerrada' and fecha<$3
         order by fecha desc limit 1`,
        [empresaId, contexto.sucursal_id, fecha]
      );
      const esperado = redondearMonto(Number(anterior.rows[0]?.saldo_final ?? 0));
      const row = await insertRow(client, 'cierres_caja', {
        fecha, saldo_inicial_esperado: esperado, saldo_inicial_contado: redondearMonto(saldoInicial),
        observaciones_apertura: observaciones || null,
      });
      await registrarAuditoria(client, 'caja.abierta', 'cierre_caja', row.id, { fecha, saldo_inicial_esperado: esperado, saldo_inicial_contado: redondearMonto(saldoInicial) });
      return serializarCierreCaja(client, row);
    });
    res.status(201).json(cierre);
  })
);

router.post(
  '/caja/:id/movimientos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const cierreId = Number(req.params.id);
    const tipo = typeof req.body?.tipo === 'string' ? req.body.tipo : '';
    const monto = Number(req.body?.monto);
    const concepto = typeof req.body?.concepto === 'string' ? req.body.concepto.trim() : '';
    if (!Number.isSafeInteger(cierreId) || cierreId <= 0) throw new HttpError(400, 'La caja no es válida.');
    if (!TIPOS_MOVIMIENTO_CAJA.has(tipo)) throw new HttpError(400, 'El tipo de movimiento no es válido.');
    if (!Number.isFinite(monto) || monto <= 0) throw new HttpError(400, 'El monto debe ser mayor que cero.');
    if (concepto.length < 3 || concepto.length > 160) throw new HttpError(400, 'El concepto debe tener entre 3 y 160 caracteres.');
    const movimiento = await withTx('authenticated', req.userId!, async (client) => {
      const contexto = await contextoCaja(client);
      const empresaId = Number(contexto.empresa_id);
      const permisoMovimiento = tipo === 'Aporte' ? 'caja.aportes' : 'caja.retiros';
      if (!(await tienePermisoCaja(client, empresaId, permisoMovimiento))) throw new HttpError(403, `No tienes permiso para registrar ${tipo === 'Aporte' ? 'aportes' : 'retiros'} de caja.`);
      const cierre = (await client.query('select * from cierres_caja where id=$1 and empresa_id=$2 and sucursal_id=$3 for update', [cierreId, empresaId, contexto.sucursal_id])).rows[0];
      if (!cierre || cierre.estado !== 'Abierta') throw new HttpError(400, 'La caja no existe o ya está cerrada.');
      const row = await insertRow(client, 'movimientos_caja', { cierre_caja_id: cierreId, tipo, monto: redondearMonto(monto), concepto });
      await registrarAuditoria(client, tipo === 'Aporte' ? 'caja.aporte_registrado' : 'caja.retiro_registrado', 'movimiento_caja', row.id, { cierre_id: cierreId, monto: redondearMonto(monto), concepto });
      return row;
    });
    res.status(201).json(movimiento);
  })
);

router.post(
  '/caja/:id/cierre',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const cierreId = Number(req.params.id);
    const efectivoContado = Number(req.body?.efectivoContado);
    const retiroDueno = Number(req.body?.retiroDueno ?? 0);
    const observaciones = typeof req.body?.observaciones === 'string' ? req.body.observaciones.trim() : '';
    if (!Number.isSafeInteger(cierreId) || cierreId <= 0) throw new HttpError(400, 'La caja no es válida.');
    if (!Number.isFinite(efectivoContado) || efectivoContado < 0) throw new HttpError(400, 'El efectivo contado no puede ser negativo.');
    if (!Number.isFinite(retiroDueno) || retiroDueno < 0 || retiroDueno > efectivoContado) throw new HttpError(400, 'El retiro no puede exceder el efectivo contado.');
    if (observaciones.length > 500) throw new HttpError(400, 'Las observaciones no pueden exceder 500 caracteres.');
    const cierre = await withTx('authenticated', req.userId!, async (client) => {
      const contexto = await contextoCaja(client);
      const empresaId = Number(contexto.empresa_id);
      if (!(await tienePermisoCaja(client, empresaId, 'caja.cerrar'))) throw new HttpError(403, 'No tienes permiso para cerrar la caja.');
      if (retiroDueno > 0 && !(await esDuenoCaja(client, empresaId))) throw new HttpError(403, 'Solo el dueño puede retirar efectivo durante el cierre.');
      const actual = (await client.query('select * from cierres_caja where id=$1 and empresa_id=$2 and sucursal_id=$3 for update', [cierreId, empresaId, contexto.sucursal_id])).rows[0];
      if (!actual || actual.estado !== 'Abierta') throw new HttpError(400, 'La caja no existe o ya está cerrada.');
      const totales = await efectivoEsperadoCaja(client, actual);
      const contado = redondearMonto(efectivoContado);
      const retiro = redondearMonto(retiroDueno);
      const { rows } = await client.query(
        `update cierres_caja set estado='Cerrada',efectivo_esperado_cierre=$1,
           efectivo_contado_cierre=$2,diferencia_cierre=$3,retiro_cierre=$4,saldo_final=$5,
           observaciones_cierre=$6,cerrado_por=auth.uid(),cerrado_en=now(),actualizado_en=now()
         where id=$7 returning *`,
        [totales.efectivo_esperado_actual, contado, redondearMonto(contado-Number(totales.efectivo_esperado_actual)), retiro, redondearMonto(contado-retiro), observaciones || null, cierreId]
      );
      await registrarAuditoria(client, 'caja.cerrada', 'cierre_caja', cierreId, { fecha: actual.fecha, efectivo_esperado: totales.efectivo_esperado_actual, efectivo_contado: contado, retiro_dueno: retiro });
      return serializarCierreCaja(client, rows[0]);
    });
    res.json(cierre);
  })
);

router.put(
  '/caja/:id/correccion',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const cierreId = Number(req.params.id);
    const saldoInicial = Number(req.body?.saldoInicial);
    const efectivoContado = Number(req.body?.efectivoContado);
    const retiroDueno = Number(req.body?.retiroDueno ?? 0);
    const motivo = typeof req.body?.motivo === 'string' ? req.body.motivo.trim() : '';
    if (!Number.isSafeInteger(cierreId) || cierreId <= 0) throw new HttpError(400, 'La caja no es válida.');
    if (![saldoInicial, efectivoContado, retiroDueno].every(Number.isFinite) || saldoInicial < 0 || efectivoContado < 0 || retiroDueno < 0 || retiroDueno > efectivoContado) throw new HttpError(400, 'Los montos de la corrección no son válidos.');
    if (motivo.length < 5 || motivo.length > 300) throw new HttpError(400, 'El motivo debe tener entre 5 y 300 caracteres.');
    const cierre = await withTx('authenticated', req.userId!, async (client) => {
      const contexto = await contextoCaja(client);
      const empresaId = Number(contexto.empresa_id);
      if (!(await esDuenoCaja(client, empresaId))) throw new HttpError(403, 'Solo el dueño puede corregir un cierre de caja.');
      const actual = (await client.query('select * from cierres_caja where id=$1 and empresa_id=$2 and sucursal_id=$3 for update', [cierreId, empresaId, contexto.sucursal_id])).rows[0];
      if (!actual || actual.estado !== 'Cerrada') throw new HttpError(400, 'Solo puede corregirse una caja cerrada.');
      actual.saldo_inicial_contado = redondearMonto(saldoInicial);
      const totales = await efectivoEsperadoCaja(client, actual);
      const contado = redondearMonto(efectivoContado);
      const retiro = redondearMonto(retiroDueno);
      const { rows } = await client.query(
        `update cierres_caja set saldo_inicial_contado=$1,diferencia_apertura=round($1-saldo_inicial_esperado,2),
           efectivo_esperado_cierre=$2,efectivo_contado_cierre=$3,diferencia_cierre=$4,
           retiro_cierre=$5,saldo_final=$6,corregido_por=auth.uid(),motivo_ultima_correccion=$7,
           corregido_en=now(),actualizado_en=now() where id=$8 returning *`,
        [redondearMonto(saldoInicial), totales.efectivo_esperado_actual, contado, redondearMonto(contado-Number(totales.efectivo_esperado_actual)), retiro, redondearMonto(contado-retiro), motivo, cierreId]
      );
      await registrarAuditoria(client, 'caja.cierre_corregido', 'cierre_caja', cierreId, { motivo, saldo_inicial: redondearMonto(saldoInicial), efectivo_contado: contado, retiro_dueno: retiro });
      return serializarCierreCaja(client, rows[0]);
    });
    res.json(cierre);
  })
);

// ---------------------------------------------------------------------------
// Lecturas simples (panel)
// ---------------------------------------------------------------------------

// `productos` y `facturas` NO van aquí a propósito: tienen su propio GET más
// abajo que además hace merge de stock_disponible/pagado-saldo_pendiente vía
// RPC. Express usa el primer handler registrado para una misma ruta+método —
// si estas dos quedaran en este mapa, la ruta genérica (sin merge) ganaría
// siempre y la enriquecida de abajo nunca correría (pasó exactamente eso
// hasta este fix: stock_disponible/pagado/saldo_pendiente nunca llegaban al
// cliente, con el SQL funcionando perfecto).
const READ_TABLES: Record<string, string> = {
  proveedores: 'proveedores',
  clientes: 'clientes',
  entradas: 'entradas',
  salidas: 'salidas',
  cotizaciones: 'cotizaciones',
  'cotizacion-detalles': 'cotizacion_detalles',
  'factura-detalles': 'factura_detalles',
  'factura-pagos': 'factura_pagos',
  citas: 'citas',
};

for (const [path, table] of Object.entries(READ_TABLES)) {
  router.get(
    `/${path}`,
    requireAuth,
    asyncHandler(async (req: AuthedRequest, res) => {
      const rows = await withTx('authenticated', req.userId!, async (client) => {
        if (['entradas', 'salidas'].includes(table)) {
          return (await client.query(`select * from ${table} where sucursal_id = public.mi_sucursal_id() order by id`)).rows;
        }
        if (['cotizaciones', 'citas'].includes(table)) {
          return (await client.query(`select * from ${table} where sucursal_id = public.mi_sucursal_id() and (public.mi_alcance_datos()='empresa' or creado_por is null or creado_por=auth.uid()) order by id`)).rows;
        }
        if (table === 'cotizacion_detalles') {
          return (await client.query("select d.* from cotizacion_detalles d join cotizaciones c on c.id = d.cotizacion_id where c.sucursal_id = public.mi_sucursal_id() and (public.mi_alcance_datos()='empresa' or c.creado_por is null or c.creado_por=auth.uid()) order by d.id")).rows;
        }
        if (table === 'factura_detalles' || table === 'factura_pagos') {
          return (await client.query(`select d.* from ${table} d join facturas f on f.id = d.factura_id where f.sucursal_id = public.mi_sucursal_id() and (public.mi_alcance_datos()='empresa' or f.creado_por is null or f.creado_por=auth.uid()) order by d.id`)).rows;
        }
        return listAll(client, table);
      });
      res.json(['clientes', 'proveedores'].includes(table)
        ? rows.map((row) => ocultarMetadatosCifrado(row))
        : rows);
    })
  );
}

// productos: además del listado, se le suma la disponibilidad (RPC stock_disponible_por_producto).
router.get(
  '/productos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const productos = await listAll(client, 'productos');
      const puedeVerCostos = Boolean((await client.query("select public.tiene_permiso(public.mi_empresa_id(),'costos.ver') ok")).rows[0]?.ok);
      const { rows: stock } = await client.query(
        `select p.id as producto_id, coalesce(i.cantidad, 0)::int as fisico,
                case when p.tipo='Servicio' then 0 else coalesce((
                  select round(sum(e.cantidad*e.precio_compra_historico)/nullif(sum(e.cantidad),0),2)
                    from entradas e
                   where e.producto_id=p.id and e.sucursal_id=public.mi_sucursal_id()
                     and e.fecha<=current_date
                     and lower(coalesce(e.observaciones,'')) not like 'entrada compensatoria%'
                ),0) end as costo_unitario,
                coalesce((select sum(d.cantidad_aprobada)::int from solicitud_transferencia_detalles d
                  join solicitudes_transferencia st on st.id = d.solicitud_id
                 where d.producto_id = p.id and st.sucursal_origen_id = public.mi_sucursal_id()
                   and st.estado in ('Aprobada','Aprobada parcialmente')), 0) as reservado
           from productos p left join inventario_sucursal i
             on i.producto_id = p.id and i.sucursal_id = public.mi_sucursal_id()
          order by p.id`
      );
      const mapa = new Map(stock.map((s) => [Number(s.producto_id), s]));
      return productos.map((p) => {
        const s = mapa.get(Number(p.id));
        const fisico = p.tipo === 'Servicio' ? 0 : Number(s?.fisico ?? 0);
        const reservado = p.tipo === 'Servicio' ? 0 : Number(s?.reservado ?? 0);
        return { ...p, costo_estimado: puedeVerCostos ? Number(p.costo_estimado ?? 0) : 0, costo_unitario: puedeVerCostos ? Number(s?.costo_unitario ?? 0) : 0, cantidad_consolidada: Number(p.cantidad_disponible), cantidad_disponible: fisico, stock_reservado: reservado, stock_disponible: Math.max(fisico - reservado, 0) };
      });
    });
    res.json(rows);
  })
);

// facturas: además del listado, se le suma el saldo de pago (RPC saldo_pagos_por_factura).
router.get(
  '/facturas',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const { rows: facturas } = await client.query("select * from facturas where sucursal_id = public.mi_sucursal_id() and (public.mi_alcance_datos()='empresa' or creado_por is null or creado_por=auth.uid()) order by id");
      const saldos = await callRpc(client, 'saldo_pagos_por_factura', {});
      const mapa = new Map(saldos.map((s) => [Number(s.factura_id), s]));
      return facturas.map((f) => {
        const s = mapa.get(Number(f.id));
        return { ...f, pagado: s ? Number(s.pagado) : 0, saldo_pendiente: f.estado === 'Emitida' ? (s ? Number(s.saldo) : Number(f.total)) : 0 };
      });
    });
    res.json(rows);
  })
);

router.get(
  '/reportes/datos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const datos = await withTx('authenticated', req.userId!, async (client) => {
      // Esta función SECURITY DEFINER es el canal de lectura deliberado para
      // empleados que solo tienen reportes.ver. Las consultas directas quedan
      // correctamente ocultas por RLS para esos mismos usuarios.
      const { rows } = await client.query('select public.datos_reportes() as datos');
      return rows[0]?.datos ?? { productos: [], entradas: [], salidas: [], cotizaciones: [], clientes: [] };
    });
    res.json(hidratarContactos(datos));
  })
);

function parametrosPagina(query: Record<string, unknown>) {
  const page = Math.max(1, Math.floor(Number(query.page) || 1));
  const pageSize = Math.min(100, Math.max(10, Math.floor(Number(query.pageSize) || 25)));
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const estado = typeof query.estado === 'string' ? query.estado.trim() : '';
  return { page, pageSize, offset: (page - 1) * pageSize, q, estado };
}

// Listados de alto volumen. Los GET históricos se conservan para paneles y
// compatibilidad; estas rutas son las usadas por las pantallas operativas.
router.get(
  '/cotizaciones/pagina',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const p = parametrosPagina(req.query as Record<string, unknown>);
    const data = await withTx('authenticated', req.userId!, async (client) => {
      const values: unknown[] = [];
      const where = ["c.sucursal_id = public.mi_sucursal_id()", "(public.mi_alcance_datos()='empresa' or c.creado_por is null or c.creado_por=auth.uid())"];
      if (p.q) {
        const clientes = (await client.query("select * from public.clientes_cifrados_autorizados('cotizaciones.ver')")).rows
          .map(ocultarMetadatosCifrado)
          .filter((row) => `${row.nombre ?? ''} ${row.telefono ?? ''}`.toLocaleLowerCase('es').includes(p.q.toLocaleLowerCase('es')))
          .map((row) => Number(row.id));
        values.push(`%${p.q}%`);
        values.push(clientes);
        where.push(`(c.numero_cotizacion ilike $${values.length - 1} or c.cliente_id=any($${values.length}::bigint[]))`);
      }
      if (p.estado && p.estado !== 'Todas') {
        values.push(p.estado);
        where.push(`c.estado = $${values.length}`);
      }
      const sqlWhere = where.join(' and ');
      const total = Number((await client.query(
        `select count(*)::int as n from cotizaciones c join clientes cl on cl.id=c.cliente_id where ${sqlWhere}`,
        values
      )).rows[0]?.n ?? 0);
      values.push(p.pageSize, p.offset);
      const rows = (await client.query(
        `select c.* from cotizaciones c join clientes cl on cl.id=c.cliente_id
          where ${sqlWhere} order by c.fecha desc, c.id desc limit $${values.length - 1} offset $${values.length}`,
        values
      )).rows;
      return { rows, total, page: p.page, pageSize: p.pageSize };
    });
    res.json(data);
  })
);

router.get(
  '/facturas/pagina',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const p = parametrosPagina(req.query as Record<string, unknown>);
    const data = await withTx('authenticated', req.userId!, async (client) => {
      const values: unknown[] = [];
      const where = ["f.sucursal_id = public.mi_sucursal_id()", "(public.mi_alcance_datos()='empresa' or f.creado_por is null or f.creado_por=auth.uid())"];
      if (p.q) {
        const clientes = (await client.query("select * from public.clientes_cifrados_autorizados('facturas.ver')")).rows
          .map(ocultarMetadatosCifrado)
          .filter((row) => `${row.nombre ?? ''} ${row.telefono ?? ''}`.toLocaleLowerCase('es').includes(p.q.toLocaleLowerCase('es')))
          .map((row) => Number(row.id));
        values.push(`%${p.q}%`);
        values.push(clientes);
        where.push(`(f.numero_factura ilike $${values.length - 1} or f.cliente_id=any($${values.length}::bigint[]))`);
      }
      if (p.estado === 'Vencida') {
        where.push("f.estado='Emitida' and f.fecha_vencimiento < current_date and greatest(f.total-coalesce(pg.pagado,0),0) > 0");
      } else if (p.estado === 'Pendiente') {
        where.push("f.estado='Emitida' and coalesce(pg.pagado,0)=0 and f.total > 0 and (f.fecha_vencimiento is null or f.fecha_vencimiento>=current_date)");
      } else if (p.estado === 'Parcial') {
        where.push("f.estado='Emitida' and coalesce(pg.pagado,0)>0 and coalesce(pg.pagado,0)<f.total and (f.fecha_vencimiento is null or f.fecha_vencimiento>=current_date)");
      } else if (p.estado === 'Pagada') {
        where.push("f.estado='Emitida' and coalesce(pg.pagado,0)>=f.total");
      } else if (p.estado === 'Anulada') {
        where.push("f.estado='Anulada'");
      }
      const joins = `join clientes cl on cl.id=f.cliente_id left join lateral
        (select (coalesce((select sum(fp.monto) from factura_pagos fp where fp.factura_id=f.id and fp.estado='Activo'),0)
          +coalesce((select sum(aa.monto) from anticipo_aplicaciones aa join anticipos a on a.id=aa.anticipo_id where aa.factura_id=f.id and a.estado='Activo'),0))::numeric as pagado) pg on true`;
      const sqlWhere = where.join(' and ');
      const total = Number((await client.query(`select count(*)::int as n from facturas f ${joins} where ${sqlWhere}`, values)).rows[0]?.n ?? 0);
      values.push(p.pageSize, p.offset);
      const rows = (await client.query(
        `select f.*, coalesce(pg.pagado,0) as pagado,
                case when f.estado='Emitida' then greatest(f.total-coalesce(pg.pagado,0),0) else 0 end as saldo_pendiente
           from facturas f ${joins} where ${sqlWhere}
          order by f.fecha desc, f.id desc limit $${values.length - 1} offset $${values.length}`,
        values
      )).rows;
      return { rows, total, page: p.page, pageSize: p.pageSize };
    });
    res.json(data);
  })
);

function fechaIsoValida(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const fecha = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === value;
}

function validarRango(desde: unknown, hasta: unknown): { desde: string; hasta: string } {
  if (!fechaIsoValida(desde) || !fechaIsoValida(hasta)) throw new HttpError(400, 'Las fechas deben tener el formato AAAA-MM-DD.');
  const dias = Math.floor((new Date(`${hasta}T00:00:00Z`).getTime() - new Date(`${desde}T00:00:00Z`).getTime()) / 86_400_000) + 1;
  if (dias < 1 || dias > 366) throw new HttpError(400, 'El período debe contener entre 1 y 366 días.');
  return { desde, hasta };
}

function rangoMes(mes: string) {
  const [anio, numeroMes] = mes.split('-').map(Number);
  const hasta = new Date(Date.UTC(anio, numeroMes, 0)).toISOString().slice(0, 10);
  return { desde: `${mes}-01`, hasta };
}

async function cargarReportePeriodo(userId: string, desde: string, hasta: string) {
  const datos = await withTx('authenticated', userId, async (client) => {
    const empresaId = Number((await client.query('select public.mi_empresa_id()::bigint as id')).rows[0]?.id ?? 0);
    if (!empresaId) throw new HttpError(400, 'No hay una empresa activa.');
    const ok = (await client.query('select public.tiene_permiso($1, $2) as ok', [empresaId, 'facturas.ver'])).rows[0]?.ok;
    if (!ok) throw new HttpError(403, 'No tienes permiso para consultar reportes financieros.');
    const { rows } = await client.query('select public.datos_actividad_periodo($1::date,$2::date) as datos', [desde, hasta]);
    const datosBase = rows[0]?.datos ?? {};
    const clientesCifrados = (await client.query("select * from public.clientes_cifrados_autorizados('reportes.ver')")).rows;
    const mapaNombres = nombresClientes(clientesCifrados);
    const [anticiposRes, costosRes, saldosRes] = await Promise.all([
      client.query(`select a.*,c.nombre cliente,'Anticipo' origen,
                     coalesce(ap.monto_aplicado,0)::numeric monto_aplicado,
                     greatest(a.monto-coalesce(ap.monto_aplicado,0),0)::numeric monto_disponible
                    from anticipos a join clientes c on c.id=a.cliente_id
                    left join lateral(select sum(aa.monto) monto_aplicado from anticipo_aplicaciones aa where aa.anticipo_id=a.id) ap on true
                   where a.sucursal_id=public.mi_sucursal_id() and a.estado='Activo' and a.fecha between $1::date and $2::date
                   order by a.fecha,a.id`, [desde, hasta]),
      client.query(`select f.fecha,fd.factura_id,sum(fd.costo_unitario_historico*fd.cantidad)::numeric costo_venta from factura_detalles fd join facturas f on f.id=fd.factura_id join productos p on p.id=fd.producto_id where f.sucursal_id=public.mi_sucursal_id() and f.estado='Emitida' and p.tipo='Servicio' and f.fecha between $1::date and $2::date group by f.fecha,fd.factura_id`, [desde, hasta]),
      client.query(`select * from public.saldo_pagos_por_factura()`),
    ]);
    const mapaSaldos = new Map(saldosRes.rows.map(row => [Number(row.factura_id), row]));
    datosBase.facturas = (datosBase.facturas ?? []).map((factura: any) => {
      const saldo = mapaSaldos.get(Number(factura.id));
      return saldo ? { ...factura, pagado: Number(saldo.pagado), saldo_pendiente: factura.estado === 'Emitida' ? Number(saldo.saldo) : 0 } : factura;
    });
    datosBase.anticipos = anticiposRes.rows;
    datosBase.pagos = [
      ...(datosBase.pagos ?? []).map((pago: any) => ({ ...pago, origen: 'Pago de factura' })),
      ...anticiposRes.rows,
    ];
    datosBase.costos_servicios = costosRes.rows;
    const mapaFacturas = new Map<number,number>((datosBase.facturas ?? []).map((factura: any) => [Number(factura.id),Number(factura.cliente_id)]));
    return hidratarReferenciasCliente(hidratarContactos(datosBase), mapaNombres, mapaFacturas);
  });
  return construirResumenFinanciero(datos, desde, hasta);
}

function crearExcelReporte(reporte: any, desde: string, hasta: string) {
  const r = reporte.resumen;
  const a = reporte.actividad;
  const clasificarEntrada = (entrada: any) => {
    const observacion = String(entrada.observaciones ?? '').toLocaleLowerCase('es');
    if (observacion.includes('inventario inicial')) return 'Inventario inicial';
    if (observacion.includes('reposición') || observacion.includes('reposicion')) return 'Reposición';
    if (observacion.includes('transferencia')) return 'Transferencia';
    if (observacion.includes('ajuste')) return 'Ajuste';
    return 'Compra o entrada sin clasificar';
  };
  return crearExportacionExcel({
    generado_en: new Date().toISOString(),
    alcance: `reporte_actividad_${desde}_${hasta}`,
    resumen_ejecutivo: [
      { 'Sección': 'Período', 'Indicador': 'Sucursal', 'Valor': reporte.sucursal?.nombre ?? '', 'Qué significa': 'Este archivo corresponde únicamente a la sucursal indicada.' },
      { 'Sección': 'Período', 'Indicador': 'Desde', 'Valor': desde, 'Qué significa': 'Primer día incluido.' },
      { 'Sección': 'Período', 'Indicador': 'Hasta', 'Valor': hasta, 'Qué significa': 'Último día incluido.' },
      { 'Sección': 'Ingresos', 'Indicador': 'Ventas registradas (facturadas)', 'Valor': r.ventas, 'Qué significa': 'Facturas emitidas, se hayan cobrado o no.' },
      { 'Sección': 'Ingresos', 'Indicador': 'Dinero cobrado', 'Valor': r.cobros, 'Qué significa': 'Pagos activos recibidos de clientes durante el período.' },
      { 'Sección': 'Ingresos', 'Indicador': 'Cobros de facturas', 'Valor': r.cobros_facturas, 'Qué significa': 'Pagos recibidos directamente sobre facturas, sin contar anticipos.' },
      { 'Sección': 'Ingresos', 'Indicador': 'Pendiente por cobrar', 'Valor': r.saldo_pendiente, 'Qué significa': 'Saldo de las facturas emitidas del período.' },
      { 'Sección': 'Anticipos', 'Indicador': 'Anticipos recibidos', 'Valor': r.anticipos_recibidos, 'Qué significa': 'Dinero recibido por adelantado durante el período.' },
      { 'Sección': 'Anticipos', 'Indicador': 'Anticipos aplicados', 'Valor': r.anticipos_aplicados, 'Qué significa': 'Parte de esos anticipos aplicada actualmente a facturas.' },
      { 'Sección': 'Anticipos', 'Indicador': 'Anticipos disponibles', 'Valor': r.anticipos_disponibles, 'Qué significa': 'Parte de esos anticipos todavía disponible para aplicar.' },
      { 'Sección': 'Inventario', 'Indicador': 'Entradas de inventario valorizadas', 'Valor': r.compras, 'Qué significa': 'Cantidad ingresada por su costo; puede incluir inventario inicial y no siempre representa dinero pagado.' },
      { 'Sección': 'Resultado', 'Indicador': 'Costo de productos vendidos', 'Valor': r.costo_ventas, 'Qué significa': 'Costo promedio estimado únicamente de las unidades vendidas.' },
      { 'Sección': 'Resultado', 'Indicador': 'Gastos del negocio', 'Valor': r.gastos, 'Qué significa': 'Gastos operativos activos registrados.' },
      { 'Sección': 'Resultado', 'Indicador': 'Ganancia bruta estimada', 'Valor': r.utilidad_bruta, 'Qué significa': 'Ventas facturadas menos costo de productos vendidos.' },
      { 'Sección': 'Resultado', 'Indicador': 'Ganancia neta estimada', 'Valor': r.utilidad_neta, 'Qué significa': 'Ventas facturadas menos costo de productos vendidos y gastos.' },
      { 'Sección': 'Balance', 'Indicador': 'Balance estimado', 'Valor': r.flujo_caja, 'Qué significa': 'Cobros recibidos por cualquier método menos entradas de inventario valorizadas y gastos.' },
    ],
    actividad_del_periodo: [
      { 'Actividad': 'Facturas emitidas', 'Cantidad': r.facturas_emitidas },
      { 'Actividad': 'Entradas de inventario', 'Cantidad': r.entradas_registradas },
      { 'Actividad': 'Salidas de inventario', 'Cantidad': r.salidas_registradas },
      { 'Actividad': 'Gastos activos', 'Cantidad': r.gastos_registrados },
      { 'Actividad': 'Cotizaciones', 'Cantidad': a.cotizaciones },
      { 'Actividad': 'Citas', 'Cantidad': a.citas },
      { 'Actividad': 'Transferencias', 'Cantidad': a.transferencias },
      { 'Actividad': 'Clientes nuevos', 'Cantidad': a.clientes_nuevos },
      { 'Actividad': 'Productos nuevos', 'Cantidad': a.productos_nuevos },
      { 'Actividad': 'Anticipos recibidos', 'Cantidad': a.anticipos },
    ],
    guia_de_lectura: [
      { 'Concepto': 'Ventas y cobros no son iguales', 'Explicación': 'Una venta se registra al emitir la factura; un cobro se registra cuando el cliente paga.' },
      { 'Concepto': 'Costo vendido y entradas no son iguales', 'Explicación': 'El costo vendido corresponde solo a las unidades vendidas; las entradas incluyen mercancía que puede permanecer en inventario.' },
      { 'Concepto': 'Balance estimado', 'Explicación': 'Incluye cobros por cualquier método y actualmente considera toda entrada valorizada como salida. Revise la hoja Entradas Inventario para distinguir inventario inicial, reposiciones y compras.' },
      { 'Concepto': 'Ganancia neta estimada', 'Explicación': 'Es el indicador recomendado para evaluar el resultado operativo del período.' },
      { 'Concepto': 'Alcance fiscal', 'Explicación': 'Este informe es operativo, no calcula ITBIS y no sustituye la contabilidad fiscal.' },
    ],
    resumen_diario: reporte.dias.map((dia: any) => ({
      'Fecha': dia.fecha, 'Ventas facturadas': dia.ventas, 'Dinero cobrado': dia.cobros,
      'Entradas valorizadas': dia.compras, 'Costo de productos vendidos': dia.costo_ventas,
      'Gastos del negocio': dia.gastos, 'Ganancia bruta estimada': dia.utilidad_bruta,
      'Ganancia neta estimada': dia.utilidad_neta, 'Balance estimado': dia.flujo_caja,
      'Facturas': dia.facturas, 'Entradas': dia.entradas, 'Salidas': dia.salidas,
    })),
    facturas: reporte.detalle.facturas.map((x: any) => ({
      'Número': x.numero_factura, 'Fecha': x.fecha, 'Cliente': x.cliente, 'Estado': x.estado,
      'Subtotal': x.subtotal, 'Aplica ITBIS': x.aplica_itbis ? 'Sí' : 'No',
      'ITBIS (18%)': x.aplica_itbis ? x.itbis : 0,
      'Total facturado': x.total, 'Monto pagado': x.pagado, 'Saldo pendiente': x.saldo_pendiente,
    })),
    cobros: reporte.detalle.pagos.map((x: any) => ({
      'Origen': x.origen, 'Fecha': x.fecha, 'Recibo': x.numero_recibo, 'Factura': x.numero_factura,
      'Cliente': x.cliente, 'Método de pago': x.metodo_pago, 'Referencia': x.referencia,
      'Monto cobrado': x.monto, 'Estado': x.estado, 'Observaciones': x.observaciones,
    })),
    cobros_por_metodo: reporte.cobros_por_metodo.map((x: any) => ({
      'Método de pago': x.metodo, 'Monto cobrado': x.monto,
    })),
    anticipos: reporte.detalle.anticipos.map((x: any) => ({
      'Recibo': x.numero_recibo, 'Fecha': x.fecha, 'Cliente': x.cliente, 'Método de pago': x.metodo_pago,
      'Referencia': x.referencia, 'Monto recibido': x.monto, 'Monto aplicado': x.monto_aplicado,
      'Monto disponible': x.monto_disponible, 'Estado': x.estado, 'Observaciones': x.observaciones,
    })),
    entradas_inventario: reporte.detalle.entradas.map((x: any) => ({
      'Número': x.numero_entrada, 'Fecha': x.fecha, 'Código': x.producto_codigo, 'Producto': x.producto,
      'Clasificación orientativa': clasificarEntrada(x), 'Cantidad': x.cantidad,
      'Costo unitario': x.precio_compra_historico, 'Valor total de entrada': x.costo_total,
      'Incluida en balance estimado': 'Sí', 'Observaciones': x.observaciones,
    })),
    salidas_inventario: reporte.detalle.salidas.map((x: any) => ({
      'Número': x.numero_salida, 'Fecha': x.fecha, 'Código': x.producto_codigo, 'Producto': x.producto,
      'Cantidad': x.cantidad, 'Motivo': x.motivo, 'Costo estimado de lo vendido': x.costo_venta, 'Observaciones': x.observaciones,
    })),
    gastos: reporte.detalle.gastos.map((x: any) => ({
      'Fecha': x.fecha, 'Categoría': x.categoria, 'Concepto': x.concepto, 'Método de pago': x.metodo_pago,
      'Monto del gasto': x.monto, 'Estado': x.estado, 'Observaciones': x.observaciones,
    })),
    cotizaciones: reporte.detalle.cotizaciones.map((x: any) => ({
      'Número': x.numero_cotizacion, 'Fecha': x.fecha, 'Cliente': x.cliente, 'Estado': x.estado,
      'Subtotal': x.subtotal, 'Aplica ITBIS': x.aplica_itbis ? 'Sí' : 'No',
      'ITBIS (18%)': x.aplica_itbis ? x.itbis : 0,
      'Total cotizado': x.total, 'Observaciones': x.observaciones,
    })),
    citas: reporte.detalle.citas.map((x: any) => ({
      'Fecha': x.fecha, 'Hora inicial': x.hora_inicio, 'Hora final': x.hora_fin, 'Título': x.titulo,
      'Cliente': x.cliente, 'Servicio': x.servicio, 'Responsable': x.responsable, 'Estado': x.estado,
    })),
    transferencias: reporte.detalle.transferencias.map((x: any) => ({
      'Fecha de creación': x.creado_en, 'Desde': x.sucursal_origen, 'Hacia': x.sucursal_solicitante,
      'Estado': x.estado, 'Detalle de productos': x.detalles, 'Observaciones': x.observaciones, 'Respuesta': x.respuesta,
    })),
    clientes_nuevos: reporte.detalle.clientesNuevos.map((x: any) => ({
      'Fecha de creación': x.creado_en, 'Nombre o razón social': x.nombre, 'RNC': x.rnc,
      'Persona de contacto': x.persona_contacto, 'Teléfono de contacto': x.telefono, 'Correo': x.correo, 'Dirección': x.direccion,
    })),
    productos_nuevos: reporte.detalle.productosNuevos.map((x: any) => ({
      'Fecha de creación': x.creado_en, 'Código': x.codigo, 'Nombre': x.nombre, 'Tipo': x.tipo,
      'Precio de venta': x.precio_venta, 'Estado': x.estado,
    })),
  });
}

router.get(
  '/reportes/mensual',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const mes = req.query.mes;
    if (!mesValido(mes)) throw new HttpError(400, 'El período debe tener el formato AAAA-MM.');
    const rango = rangoMes(mes);
    const { detalle: _detalle, ...reporte } = await cargarReportePeriodo(req.userId!, rango.desde, rango.hasta);
    res.json({ ...reporte, periodo: mes });
  })
);

router.get(
  '/reportes/mensual/exportacion',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const mes = req.query.mes;
    if (!mesValido(mes)) throw new HttpError(400, 'El período debe tener el formato AAAA-MM.');
    const rango = rangoMes(mes);
    const reporte = await cargarReportePeriodo(req.userId!, rango.desde, rango.hasta);
    const archivo = crearExcelReporte(reporte, rango.desde, rango.hasta);
    res.setHeader('Content-Disposition', `attachment; filename="pymex-resumen-${mes}.xlsx"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Length', archivo.length);
    res.send(archivo);
  })
);

router.get(
  '/reportes/periodo',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rango = validarRango(req.query.desde, req.query.hasta);
    const { detalle: _detalle, ...reporte } = await cargarReportePeriodo(req.userId!, rango.desde, rango.hasta);
    res.json(reporte);
  })
);

router.get(
  '/reportes/periodo/exportacion',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rango = validarRango(req.query.desde, req.query.hasta);
    const reporte = await cargarReportePeriodo(req.userId!, rango.desde, rango.hasta);
    const archivo = crearExcelReporte(reporte, rango.desde, rango.hasta);
    res.setHeader('Content-Disposition', `attachment; filename="pymex-reporte-${rango.desde}-a-${rango.hasta}.xlsx"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Length', archivo.length);
    res.send(archivo);
  })
);

// ---------------------------------------------------------------------------
// Vitrina pública (sin sesión)
// ---------------------------------------------------------------------------

router.get(
  '/empresas/by-slug/:slug',
  publicReadLimiter,
  optionalAuth,
  asyncHandler(async (req, res) => {
    const empresa = await withTx('anon', null, async (client) => {
      const { rows } = await client.query(
        `select id,slug,nombre,estado,logo_url,tema,creado_en,razon_social,rnc,direccion,telefono,
                whatsapp,correo,sitio_web,instagram,facebook,mensaje_documentos,mostrar_direccion_documentos
           from empresas where slug = $1 limit 1`,
        [req.params.slug]
      );
      return rows[0] ?? null;
    });
    res.json(empresa);
  })
);

router.get(
  '/productos/publicos/:empresaId',
  publicReadLimiter,
  optionalAuth,
  asyncHandler(async (req, res) => {
    const empresaId = Number(req.params.empresaId);
    const rows = await withTx('anon', null, async (client) => {
      const { rows: productos } = await client.query(
        `select id,codigo,tipo,nombre,categoria,precio_venta,cantidad_disponible,stock_minimo,
                estado,imagen_url,descripcion,actualizado_en,empresa_id
           from productos
          where empresa_id = $1
            and estado = 'Activo'
            and not es_servicio_general
          order by id`,
        [empresaId]
      );
      const stock = await callRpc(client, 'stock_disponible_por_producto_publico', { p_empresa_id: empresaId });
      const mapa = new Map(stock.map((s) => [Number(s.producto_id), s]));
      return productos.map((p) => {
        const s = mapa.get(Number(p.id));
        return { ...p, stock_reservado: s ? Number(s.reservado) : 0, stock_disponible: s ? Number(s.disponible) : Number(p.cantidad_disponible) };
      });
    });
    res.json(rows);
  })
);

// ---------------------------------------------------------------------------
// Proveedores
// ---------------------------------------------------------------------------

router.post(
  '/proveedores',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, empresa, telefono, correo, direccion } = req.body ?? {};
    const row = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'proveedores.crear', 'No tienes permiso para crear proveedores.');
      const datos = { nombre, empresa, telefono, correo: correo ?? null, direccion: direccion ?? null };
      const empresaId = await empresaActualId(client);
      return insertRow(client, 'proveedores', columnasProveedorCifradas(datos, empresaId));
    });
    res.status(201).json(ocultarMetadatosCifrado(row));
  })
);

router.put(
  '/proveedores/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, empresa, telefono, correo, direccion } = req.body ?? {};
    await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'proveedores.editar', 'No tienes permiso para editar proveedores.');
      const datos = {
        nombre,
        empresa,
        telefono,
        correo: correo ?? null,
        direccion: direccion ?? null,
      };
      const empresaId = await empresaActualId(client);
      return updateRow(client, 'proveedores', Number(req.params.id), columnasProveedorCifradas(datos, empresaId));
    });
    res.status(204).end();
  })
);

router.delete(
  '/proveedores/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const ok = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'proveedores.eliminar', 'No tienes permiso para eliminar proveedores.');
      const bloqueado = await countWhere(client, 'entradas', 'proveedor_id', id);
      if (bloqueado > 0) return false;
      await deleteRow(client, 'proveedores', id);
      return true;
    }).catch(() => false);
    res.json({ ok });
  })
);

// ---------------------------------------------------------------------------
// Clientes
// ---------------------------------------------------------------------------

router.post(
  '/clientes',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const datos = validarDatosCliente(req.body);
    let row;
    try {
      row = await withTx('authenticated', req.userId!, async (client) => {
        await exigirPermiso(client, 'clientes.crear', 'No tienes permiso para crear clientes.');
        const empresaId = await empresaActualId(client);
        const rncHash = tenantBlindIndex(empresaId, 'cliente:rnc', datos.rnc);
        if (rncHash && (await client.query('select 1 from clientes where empresa_id=public.mi_empresa_id() and rnc_hash=$1', [rncHash])).rowCount) {
          throw new HttpError(409, 'Ya existe un cliente con este RNC en la empresa.');
        }
        return insertRow(client, 'clientes', columnasClienteCifradas(datos, empresaId));
      });
    } catch (err: any) {
      if (err?.code === '23505' && err?.constraint === 'idx_clientes_empresa_rnc_unico') {
        throw new HttpError(409, 'Ya existe un cliente con este RNC en la empresa.');
      }
      throw err;
    }
    res.status(201).json(ocultarMetadatosCifrado(row));
  })
);

router.put(
  '/clientes/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = idPositivo(req.params.id);
    if (!id) throw new HttpError(400, 'El cliente no es válido.');
    const datos = validarDatosCliente(req.body);
    try {
      await withTx('authenticated', req.userId!, async (client) => {
        await exigirPermiso(client, 'clientes.editar', 'No tienes permiso para editar clientes.');
        const empresaId = await empresaActualId(client);
        const rncHash = tenantBlindIndex(empresaId, 'cliente:rnc', datos.rnc);
        if (rncHash && (await client.query('select 1 from clientes where empresa_id=public.mi_empresa_id() and rnc_hash=$1 and id<>$2', [rncHash, id])).rowCount) {
          throw new HttpError(409, 'Ya existe otro cliente con este RNC en la empresa.');
        }
        return updateRow(client, 'clientes', id, columnasClienteCifradas(datos, empresaId));
      });
    } catch (err: any) {
      if (err?.code === '23505' && err?.constraint === 'idx_clientes_empresa_rnc_unico') {
        throw new HttpError(409, 'Ya existe otro cliente con este RNC en la empresa.');
      }
      throw err;
    }
    res.status(204).end();
  })
);

router.delete(
  '/clientes/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const result = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'clientes.eliminar', 'No tienes permiso para eliminar clientes.');
      const enCotizaciones = await countWhere(client, 'cotizaciones', 'cliente_id', id);
      if (enCotizaciones > 0) return { ok: false, error: 'El cliente tiene cotizaciones asociadas.' };
      const enFacturas = await countWhere(client, 'facturas', 'cliente_id', id);
      if (enFacturas > 0) return { ok: false, error: 'El cliente tiene facturas asociadas.' };
      const enCitas = await countWhere(client, 'citas', 'cliente_id', id);
      await deleteRow(client, 'clientes', id);
      return { ok: true, aviso: enCitas > 0 ? `El cliente tenía ${enCitas} cita${enCitas > 1 ? 's' : ''} asociada${enCitas > 1 ? 's' : ''}. Quedaron sin cliente asignado.` : undefined };
    }).catch(() => ({ ok: false, error: 'Error al eliminar el cliente.' }));
    res.json(result);
  })
);

// ---------------------------------------------------------------------------
// Citas
// ---------------------------------------------------------------------------

router.post(
  '/citas',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { cliente_id, producto_id, titulo, fecha, hora_inicio, hora_fin, estado, observaciones, responsable, recordatorio_minutos } = req.body ?? {};
    const responsableLimpio = String(responsable ?? '').trim() || 'Agenda general';
    const recordatorio = Number(recordatorio_minutos ?? 60);
    if (responsableLimpio.length > 120) throw new HttpError(400, 'El responsable o recurso no puede exceder 120 caracteres.');
    if (!Number.isInteger(recordatorio) || recordatorio < 0 || recordatorio > 10080) throw new HttpError(400, 'El recordatorio debe estar entre 0 y 10080 minutos.');
    let row;
    try {
      row = await withTx('authenticated', req.userId!, async (client) => {
        await exigirPermiso(client, 'citas.crear', 'No tienes permiso para crear citas.');
        return insertRow(client, 'citas', {
          cliente_id: cliente_id ?? null,
          producto_id: producto_id ?? null,
          titulo,
          fecha,
          hora_inicio,
          hora_fin,
          estado: estado ?? 'Pendiente',
          observaciones: observaciones ?? null,
          responsable: responsableLimpio,
          recordatorio_minutos: recordatorio,
        });
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('ya tiene otra cita')) throw new HttpError(409, error.message);
      throw error;
    }
    res.status(201).json(row);
  })
);

router.put(
  '/citas/:id/estado',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = idPositivo(req.params.id);
    const estado = String(req.body?.estado ?? '');
    if (!id || !['Pendiente', 'Confirmada', 'Completada', 'Cancelada'].includes(estado)) {
      throw new HttpError(400, 'El estado de la cita no es válido.');
    }
    await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'citas.editar', 'No tienes permiso para editar citas.');
      return updateRow(client, 'citas', id, { estado });
    });
    res.status(204).end();
  })
);

router.put(
  '/citas/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { cliente_id, producto_id, titulo, fecha, hora_inicio, hora_fin, estado, observaciones, responsable, recordatorio_minutos } = req.body ?? {};
    const responsableLimpio = String(responsable ?? '').trim() || 'Agenda general';
    const recordatorio = Number(recordatorio_minutos ?? 60);
    if (responsableLimpio.length > 120) throw new HttpError(400, 'El responsable o recurso no puede exceder 120 caracteres.');
    if (!Number.isInteger(recordatorio) || recordatorio < 0 || recordatorio > 10080) throw new HttpError(400, 'El recordatorio debe estar entre 0 y 10080 minutos.');
    try {
      await withTx('authenticated', req.userId!, async (client) => {
        await exigirPermiso(client, 'citas.editar', 'No tienes permiso para editar citas.');
        return updateRow(client, 'citas', Number(req.params.id), {
          cliente_id: cliente_id ?? null,
          producto_id: producto_id ?? null,
          titulo,
          fecha,
          hora_inicio,
          hora_fin,
          estado,
          observaciones: observaciones ?? null,
          responsable: responsableLimpio,
          recordatorio_minutos: recordatorio,
        });
      });
    } catch (error) {
      if (error instanceof Error && error.message.includes('ya tiene otra cita')) throw new HttpError(409, error.message);
      throw error;
    }
    res.status(204).end();
  })
);

router.delete(
  '/citas/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'citas.eliminar', 'No tienes permiso para eliminar citas.');
      return deleteRow(client, 'citas', Number(req.params.id));
    });
    res.status(204).end();
  })
);

// ---------------------------------------------------------------------------
// Productos
// ---------------------------------------------------------------------------

router.post(
  '/productos/servicio-general',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const producto = await withTx('authenticated', req.userId!, async (client) => {
      const rows = await callRpc(client, 'agregar_o_restaurar_servicio_general', {});
      const id = Number(rows[0]?.agregar_o_restaurar_servicio_general ?? rows[0]);
      const { rows: productos } = await client.query('select * from productos where id=$1 limit 1', [id]);
      if (!productos[0]) throw new HttpError(500, 'No se pudo recuperar el servicio general.');
      const puedeVerCostos = Boolean((await client.query("select public.tiene_permiso(public.mi_empresa_id(),'costos.ver') ok")).rows[0]?.ok);
      return { ...productos[0], costo_estimado: puedeVerCostos ? Number(productos[0].costo_estimado ?? 0) : 0 };
    });
    res.status(201).json(producto);
  })
);

router.post(
  '/productos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { tipo, nombre, categoria, precio_venta, costo_estimado, stock_minimo, estado, imagen_url, descripcion } = req.body ?? {};
    const precioNum = Number(precio_venta);
    const costoEstimado = tipo === 'Servicio' ? Number(costo_estimado ?? 0) : 0;
    if (!Number.isFinite(precioNum) || precioNum < 0 || (tipo !== 'Servicio' && precioNum === 0)) {
      res.status(400).json({ error: { message: tipo === 'Servicio' ? 'El precio base del servicio no puede ser negativo.' : 'El precio de venta debe ser mayor que cero.' } });
      return;
    }
    if (!Number.isFinite(costoEstimado) || costoEstimado < 0) {
      res.status(400).json({ error: { message: 'El costo estimado no puede ser negativo.' } });
      return;
    }
    const row = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'productos.crear', 'No tienes permiso para crear productos.');
      const puedeEditarCostos = Boolean((await client.query("select public.tiene_permiso(public.mi_empresa_id(),'costos.ver') ok")).rows[0]?.ok);
      return insertRow(client, 'productos', {
        tipo: tipo === 'Servicio' ? 'Servicio' : 'Producto',
        nombre,
        categoria: categoria ?? null,
        precio_venta: precioNum,
        costo_estimado: puedeEditarCostos ? costoEstimado : 0,
        cantidad_disponible: 0,
        stock_minimo,
        estado,
        imagen_url: imagen_url ?? null,
        descripcion: descripcion ?? null,
      });
    });
    res.status(201).json(row);
  })
);

// Alta masiva (importar CSV): cada fila pasa por el mismo insertRow que el
// alta individual (mismos triggers de codigo/empresa_id), pero con éxito
// PARCIAL vía SAVEPOINT — una fila con un problema que el cliente no anticipó
// no debe tumbar el resto de un import de cientos de filas ya válidas.
router.post(
  '/productos/importar',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      res.status(400).json({ error: { message: 'No hay filas para importar.' } });
      return;
    }
    if (items.length > 1000) {
      res.status(400).json({ error: { message: 'Máximo 1000 filas por importación.' } });
      return;
    }

    const resultados = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'productos.crear', 'No tienes permiso para importar productos.');
      const puedeEditarCostos = Boolean((await client.query("select public.tiene_permiso(public.mi_empresa_id(),'costos.ver') ok")).rows[0]?.ok);
      const out: Array<{ fila: number; ok: boolean; error?: string; producto?: unknown }> = [];
      for (let i = 0; i < items.length; i++) {
        const it = items[i] ?? {};
        const savepoint = `import_row_${i}`;
        await client.query(`SAVEPOINT ${savepoint}`);
        try {
          if (!it.nombre || typeof it.nombre !== 'string' || !it.nombre.trim()) {
            throw new Error('El nombre es obligatorio.');
          }
          const precio = Number(it.precio_venta);
          const tipo = it.tipo === 'Servicio' ? 'Servicio' : 'Producto';
          if (!Number.isFinite(precio) || precio < 0 || (tipo === 'Producto' && precio === 0)) {
            throw new Error(tipo === 'Servicio' ? 'El precio base del servicio no puede ser negativo.' : 'El precio de venta debe ser mayor que cero.');
          }
          const costoEstimado = tipo === 'Servicio' ? Number(it.costo_estimado ?? 0) : 0;
          if (!Number.isFinite(costoEstimado) || costoEstimado < 0) throw new Error('El costo estimado no puede ser negativo.');
          const stockMinimo = tipo === 'Servicio' ? 0 : Math.max(0, Math.floor(Number(it.stock_minimo) || 0));

          const row = await insertRow(client, 'productos', {
            tipo,
            nombre: it.nombre.trim(),
            categoria: it.categoria ? String(it.categoria).trim() || null : null,
            precio_venta: precio,
            costo_estimado: puedeEditarCostos ? costoEstimado : 0,
            cantidad_disponible: 0,
            stock_minimo: stockMinimo,
            estado: it.estado === 'Inactivo' ? 'Inactivo' : 'Activo',
            imagen_url: null,
            descripcion: it.descripcion ? String(it.descripcion).trim() || null : null,
          });
          await client.query(`RELEASE SAVEPOINT ${savepoint}`);
          out.push({ fila: i + 1, ok: true, producto: row });
        } catch (err) {
          await client.query(`ROLLBACK TO SAVEPOINT ${savepoint}`);
          out.push({ fila: i + 1, ok: false, error: err instanceof Error ? err.message : 'Error desconocido.' });
        }
      }
      return out;
    });

    const fallidas = resultados.filter((r) => !r.ok).length;
    res.status(fallidas > 0 ? 207 : 201).json({ resultados });
  })
);

router.put(
  '/productos/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, categoria, precio_venta, costo_estimado, stock_minimo, estado, imagen_url, descripcion } = req.body ?? {};
    const precioNum = Number(precio_venta);
    const costoEstimado = Number(costo_estimado ?? 0);
    if (!Number.isFinite(costoEstimado) || costoEstimado < 0) {
      res.status(400).json({ error: { message: 'El costo estimado no puede ser negativo.' } });
      return;
    }
    await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'productos.editar', 'No tienes permiso para editar productos.');
      const actual = (await client.query('select tipo,costo_estimado from productos where id=$1', [Number(req.params.id)])).rows[0];
      if (!actual) throw new HttpError(404, 'El producto o servicio no existe.');
      if (!Number.isFinite(precioNum) || precioNum < 0 || (actual.tipo === 'Producto' && precioNum === 0)) {
        throw new HttpError(400, actual.tipo === 'Servicio' ? 'El precio base del servicio no puede ser negativo.' : 'El precio de venta debe ser mayor que cero.');
      }
      const puedeEditarCostos = Boolean((await client.query("select public.tiene_permiso(public.mi_empresa_id(),'costos.ver') ok")).rows[0]?.ok);
      return updateRow(client, 'productos', Number(req.params.id), {
        nombre,
        categoria,
        precio_venta: precioNum,
        costo_estimado: actual.tipo === 'Servicio' ? (puedeEditarCostos ? costoEstimado : Number(actual.costo_estimado)) : 0,
        stock_minimo: actual.tipo === 'Servicio' ? 0 : stock_minimo,
        estado,
        imagen_url,
        descripcion,
        actualizado_en: new Date().toISOString(),
      });
    });
    res.status(204).end();
  })
);

router.get(
  '/productos/:id/delete-blockers',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const resultado = await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query('select cantidad_disponible from productos where id = $1', [id]);
      const stock = Number(rows[0]?.cantidad_disponible ?? 0);
      const [entradas, salidas, cotizaciones, facturas, transferencias] = await Promise.all([
        countWhere(client, 'entradas', 'producto_id', id),
        countWhere(client, 'salidas', 'producto_id', id),
        countWhere(client, 'cotizacion_detalles', 'producto_id', id),
        countWhere(client, 'factura_detalles', 'producto_id', id),
        countWhere(client, 'solicitud_transferencia_detalles', 'producto_id', id),
      ]);
      return {
        puedeEliminar: stock <= 0 && entradas === 0 && salidas === 0 && cotizaciones === 0 && facturas === 0 && transferencias === 0,
        stock,
        entradas,
        salidas,
        cotizaciones,
        facturas,
        transferencias,
      };
    });
    res.json(resultado);
  })
);

router.delete(
  '/productos/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    const ok = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'productos.eliminar', 'No tienes permiso para eliminar productos.');
      const { rows } = await client.query('select cantidad_disponible from productos where id = $1', [id]);
      const stock = Number(rows[0]?.cantidad_disponible ?? 0);
      const [entradas, salidas, cotizaciones, facturas, transferencias] = await Promise.all([
        countWhere(client, 'entradas', 'producto_id', id),
        countWhere(client, 'salidas', 'producto_id', id),
        countWhere(client, 'cotizacion_detalles', 'producto_id', id),
        countWhere(client, 'factura_detalles', 'producto_id', id),
        countWhere(client, 'solicitud_transferencia_detalles', 'producto_id', id),
      ]);
      if (!(stock <= 0 && entradas === 0 && salidas === 0 && cotizaciones === 0 && facturas === 0 && transferencias === 0)) return false;
      await deleteRow(client, 'productos', id);
      return true;
    }).catch(() => false);
    res.json({ ok });
  })
);

// ---------------------------------------------------------------------------
// Entradas / Salidas — movimiento de stock hecho en una sola transacción real
// (el código original hacía 3 llamadas HTTP secuenciales sin lock; aquí, al
// vivir las 3 queries en la misma transacción Postgres, quedan atómicas).
// ---------------------------------------------------------------------------

router.post(
  '/entradas',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { fecha, producto_id, cantidad, precio_compra_historico, observaciones } = req.body ?? {};
    const cantidadNumero = Number(cantidad);
    const costoNumero = Number(precio_compra_historico);
    if (!Number.isInteger(cantidadNumero) || cantidadNumero <= 0) {
      res.status(400).json({ error: { message: 'La cantidad debe ser mayor que cero.' } });
      return;
    }
    if (!Number.isFinite(costoNumero) || costoNumero < 0) {
      res.status(400).json({ error: { message: 'El costo unitario no puede ser negativo.' } });
      return;
    }
    try {
      const resultado = await withTx('authenticated', req.userId!, async (client) => {
        await exigirPermiso(client, 'entradas.crear', 'No tienes permiso para registrar entradas.');
        const { rows } = await client.query('select tipo, cantidad_disponible from productos where id = $1 for update', [producto_id]);
        if (!rows[0]) throw new Error('El producto no existe.');
        if (rows[0].tipo !== 'Producto') {
          return { error: 'Los servicios no admiten movimientos de inventario.' };
        }
        const actual = Number(rows[0].cantidad_disponible);
        const nueva = await insertRow(client, 'entradas', {
          fecha,
          producto_id,
          cantidad: cantidadNumero,
          precio_compra_historico: costoNumero,
          observaciones: observaciones ?? null,
        });
        await updateRow(client, 'productos', producto_id, {
          cantidad_disponible: actual + cantidadNumero,
          actualizado_en: new Date().toISOString(),
        });
        return { entrada: nueva };
      });
      if ('error' in resultado) {
        res.status(400).json({ error: { message: resultado.error } });
        return;
      }
      res.status(201).json(resultado);
    } catch {
      res.status(400).json({ error: { message: 'No se pudo registrar la entrada. Verifica los datos e inténtalo de nuevo.' } });
    }
  })
);

router.post(
  '/salidas',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { fecha, producto_id, cantidad, motivo, observaciones } = req.body ?? {};
    const cantidadNumero = Number(cantidad);
    if (!Number.isInteger(cantidadNumero) || cantidadNumero <= 0) {
      res.status(400).json({ error: { message: 'La cantidad debe ser mayor que cero.' } });
      return;
    }
    try {
      const resultado = await withTx('authenticated', req.userId!, async (client) => {
        await exigirPermiso(client, 'salidas.crear', 'No tienes permiso para registrar salidas.');
        const { rows } = await client.query('select nombre, tipo, cantidad_disponible from productos where id = $1 for update', [producto_id]);
        if (!rows[0]) throw new Error('El producto no existe.');
        if (rows[0].tipo !== 'Producto') {
          return { error: 'Los servicios no admiten movimientos de inventario.' };
        }
        const stockConsolidado = Number(rows[0].cantidad_disponible);
        const sucursalId = await sucursalActual(client);
        const { rows: inventarioRows } = await client.query('select cantidad from inventario_sucursal where sucursal_id=$1 and producto_id=$2 for update', [sucursalId, producto_id]);
        const stockActual = Number(inventarioRows[0]?.cantidad ?? 0);
        const transferenciaReservada = Number((await client.query(
          `select coalesce(sum(d.cantidad_aprobada),0)::int as n from solicitud_transferencia_detalles d
            join solicitudes_transferencia st on st.id=d.solicitud_id
           where d.producto_id=$1 and st.sucursal_origen_id=$2 and st.estado in ('Aprobada','Aprobada parcialmente')`,
          [producto_id, sucursalId]
        )).rows[0]?.n ?? 0);
        const reservado = transferenciaReservada;
        const disponible = Math.max(stockActual - reservado, 0);
        if (disponible < cantidadNumero) {
          return {
            error: `Inventario insuficiente. Stock disponible actual de ${rows[0].nombre}: ${disponible} unidades (${reservado} reservadas).`,
          };
        }
        const salida = await insertRow(client, 'salidas', {
          fecha,
          producto_id,
          cantidad: cantidadNumero,
          motivo,
          observaciones: observaciones ?? null,
        });
        await updateRow(client, 'productos', producto_id, {
          cantidad_disponible: stockConsolidado - cantidadNumero,
          actualizado_en: new Date().toISOString(),
        });
        return { salida };
      });
      if ('error' in resultado) {
        res.status(400).json({ error: { message: resultado.error } });
        return;
      }
      res.status(201).json(resultado);
    } catch {
      res.status(400).json({ error: { message: 'No se pudo registrar la salida. Verifica los datos e inténtalo de nuevo.' } });
    }
  })
);

// ---------------------------------------------------------------------------
// Cotizaciones — vía las mismas funciones SECURITY DEFINER de reservas.sql.
// El texto de error de estas funciones se reenvía TAL CUAL: src/data.ts hace
// pattern-matching sobre ese texto en español para decidir si mostrarlo.
// ---------------------------------------------------------------------------

router.post(
  '/cotizaciones/admin',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { clienteId, nombre, telefono, fecha, observaciones, items, fechaVencimiento, condicionesPago, aplicaItbis } = req.body ?? {};
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const empresaId = await empresaActualId(client);
      await validarDisponibilidadSucursal(client, items);
      const itemsConPrecio = await validarPreciosVenta(client, items, fecha);
      const resultado = await callRpc(client, 'crear_cotizacion_admin', {
        p_cliente_nombre: MARCADOR_CIFRADO,
        p_cliente_telefono: MARCADOR_CIFRADO,
        p_fecha: fecha,
        p_observaciones: observaciones ?? null,
        p_items: JSON.stringify(itemsConPrecio),
      });
      const numero = resultado[0]?.crear_cotizacion_admin ?? resultado[0];
      await aplicarPreciosDocumento(client, 'cotizacion', String(numero), fecha, itemsConPrecio);
      await actualizarItbisDocumento(client, 'cotizacion', String(numero), aplicaItbis);
      if (idPositivo(clienteId)) {
        await callRpc(client, 'usar_cliente_existente_cotizacion', { p_numero: numero, p_cliente_id: Number(clienteId) });
      } else {
        await cifrarClienteDocumento(client, 'cotizacion', String(numero), empresaId, nombre, telefono);
      }
      await actualizarCondicionesDocumento(client, 'cotizacion', String(numero), fechaVencimiento, condicionesPago);
      return resultado;
    });
    res.json({ numero: rows[0]?.crear_cotizacion_admin ?? rows[0] });
  })
);

router.post(
  '/cotizaciones/publica',
  publicWriteLimiter,
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { empresaId, nombre, telefono, fecha, observaciones, items } = req.body ?? {};
    const itemsValidados = itemsCotizacionPublica(items);
    const empresaIdValido = idPositivo(empresaId);
    if (!empresaIdValido) throw new HttpError(400, 'La empresa no es válida.');
    const contacto = validarDatosCliente({ nombre, telefono });
    const rows = await withTx('anon', null, async (client) => {
      const resultado = await callRpc(client, 'crear_cotizacion_publica', {
        p_empresa_id: empresaIdValido,
        p_cliente_nombre: MARCADOR_CIFRADO,
        p_cliente_telefono: MARCADOR_CIFRADO,
        p_fecha: fecha,
        p_observaciones: observaciones ?? null,
        p_items: JSON.stringify(itemsValidados),
      });
      const numero = resultado[0]?.crear_cotizacion_publica ?? resultado[0];
      await cifrarClienteDocumento(client, 'cotizacion', String(numero), empresaIdValido, contacto.nombre, contacto.telefono);
      return resultado;
    });
    res.json({ numero: rows[0]?.crear_cotizacion_publica ?? rows[0] });
  })
);

router.put(
  '/cotizaciones/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const id = idPositivo(req.params.id);
    if (!id) throw new HttpError(400, 'La cotización no es válida.');
    const { clienteId, fecha, observaciones, items, fechaVencimiento, condicionesPago, aplicaItbis } = req.body ?? {};
    if (!fecha || typeof fecha !== 'string') throw new HttpError(400, 'La fecha es obligatoria.');
    await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'cotizaciones.editar', 'No tienes permiso para editar cotizaciones.');
      const itemsConPrecio = await validarPreciosVenta(client, items, fecha);
      await callRpc(client, 'editar_cotizacion', {
        p_id: id,
        p_cliente_id: idPositivo(clienteId) ?? null,
        p_fecha: fecha,
        p_observaciones: observaciones ? String(observaciones).trim() || null : null,
        p_items: JSON.stringify(itemsConPrecio),
      });
      const numero = String((await client.query('select numero_cotizacion from cotizaciones where id=$1', [id])).rows[0]?.numero_cotizacion ?? '');
      await actualizarItbisDocumento(client, 'cotizacion', numero, aplicaItbis, true);
      await actualizarCondicionesDocumento(client, 'cotizacion', numero, fechaVencimiento, condicionesPago);
    });
    res.status(204).end();
  })
);

router.put(
  '/cotizaciones/:id/estado',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { estado } = req.body ?? {};
    await withTx('authenticated', req.userId!, async (client) => {
      const cotizacionId = Number(req.params.id);
      await callRpc(client, 'cambiar_estado_cotizacion', { p_id: cotizacionId, p_nuevo: estado });
    });
    res.status(204).end();
  })
);

router.put(
  '/cotizaciones/:id/reabrir',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { motivo } = req.body ?? {};
    await withTx('authenticated', req.userId!, (client) => callRpc(client, 'reabrir_cotizacion', {
      p_id: Number(req.params.id), p_motivo: motivo,
    }));
    res.status(204).end();
  })
);

router.delete(
  '/cotizaciones/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    await withTx('authenticated', req.userId!, async (client) => {
      await callRpc(client, 'eliminar_cotizacion_controlada', { p_id: Number(req.params.id) });
    });
    res.status(204).end();
  })
);

// ---------------------------------------------------------------------------
// Facturas
// ---------------------------------------------------------------------------

router.post(
  '/facturas/desde-cotizacion/:cotizacionId',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const cotizacionId = Number(req.params.cotizacionId);
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const result = await callRpc(client, 'crear_factura_desde_cotizacion', { p_cotizacion_id: cotizacionId });
      const numero = result[0]?.crear_factura_desde_cotizacion ?? result[0];
      const factura = (await client.query('select id from facturas where numero_factura=$1 and empresa_id=public.mi_empresa_id()', [numero])).rows[0];
      if (factura) {
        await callRpc(client, 'sincronizar_factura_desde_cotizacion', { p_numero: String(numero) });
        const cotizacion = (await client.query(
          'select aplica_itbis from cotizaciones where id=$1 and empresa_id=public.mi_empresa_id()',
          [cotizacionId]
        )).rows[0];
        await actualizarItbisDocumento(client, 'factura', String(numero), cotizacion?.aplica_itbis === true);
        await aplicarAnticiposCotizacion(client, Number(factura.id), cotizacionId);
      }
      return result;
    });
    res.json({ numero: rows[0]?.crear_factura_desde_cotizacion ?? rows[0] });
  })
);

router.post(
  '/facturas/pos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { clienteId, nombre, telefono, fecha, observaciones, items, fechaVencimiento, condicionesPago, aplicaItbis } = req.body ?? {};
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const empresaId = await empresaActualId(client);
      await validarDisponibilidadSucursal(client, items);
      const itemsConPrecio = await validarPreciosVenta(client, items, fecha);
      const resultado = await callRpc(client, 'crear_factura_pos', {
        p_cliente_nombre: nombre?.trim() ? MARCADOR_CIFRADO : null,
        p_cliente_telefono: nombre?.trim() ? MARCADOR_CIFRADO : null,
        p_fecha: fecha,
        p_observaciones: observaciones ?? null,
        p_items: JSON.stringify(itemsConPrecio),
      });
      const numero = resultado[0]?.crear_factura_pos ?? resultado[0];
      await aplicarPreciosDocumento(client, 'factura', String(numero), fecha, itemsConPrecio);
      await actualizarItbisDocumento(client, 'factura', String(numero), aplicaItbis);
      if (idPositivo(clienteId)) {
        await callRpc(client, 'usar_cliente_existente_factura', { p_numero: numero, p_cliente_id: Number(clienteId) });
      } else {
        await cifrarClienteDocumento(client, 'factura', String(numero), empresaId, nombre, telefono);
      }
      await actualizarCondicionesDocumento(client, 'factura', String(numero), fechaVencimiento, condicionesPago);
      return resultado;
    });
    res.json({ numero: rows[0]?.crear_factura_pos ?? rows[0] });
  })
);

router.put(
  '/facturas/:id/anular',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { motivo } = req.body ?? {};
    await withTx('authenticated', req.userId!, (client) => callRpc(client, 'anular_factura', {
      p_id: Number(req.params.id), p_motivo: motivo,
    }));
    res.status(204).end();
  })
);

router.put(
  '/facturas/:id/archivo',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { archivar, motivo } = req.body ?? {};
    if (typeof archivar !== 'boolean') throw new HttpError(400, 'La acción de archivo no es válida.');
    await withTx('authenticated', req.userId!, (client) => callRpc(client, 'archivar_factura', {
      p_id: Number(req.params.id), p_archivar: archivar, p_motivo: motivo,
    }));
    res.status(204).end();
  })
);

router.post(
  '/facturas/:id/pagos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const cobro = validarDatosCobro(req.body);
    const rows = await withTx('authenticated', req.userId!, (client) =>
      callRpc(client, 'registrar_pago_factura', {
        p_factura_id: Number(req.params.id),
        p_monto: cobro.monto,
        p_metodo_pago: cobro.metodoPago,
        p_fecha: cobro.fecha,
        p_observaciones: cobro.observaciones,
        p_referencia: cobro.referencia,
        p_descripcion_metodo: cobro.descripcionMetodo,
      })
    );
    res.status(201).json({ id: rows[0]?.registrar_pago_factura ?? rows[0] });
  })
);

router.put(
  '/facturas/pagos/:pagoId/anular',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    await withTx('authenticated', req.userId!, async (client) => {
      await callRpc(client, 'anular_pago_factura', {
        p_pago_id: Number(req.params.pagoId),
        p_motivo: String(req.body?.motivo ?? ''),
      });
      await registrarAuditoria(client, 'factura.pago_anulado', 'factura_pago', req.params.pagoId, { motivo: String(req.body?.motivo ?? '') });
    });
    res.status(204).end();
  })
);

const METODOS_COBRO = new Set(['Efectivo', 'Transferencia', 'Tarjeta', 'Otro']);

function validarDatosCobro(body: any) {
  const fecha = typeof body?.fecha === 'string' ? body.fecha : '';
  const monto = redondearMonto(Number(body?.monto));
  const metodoPago = String(body?.metodoPago ?? 'Efectivo');
  const referencia = String(body?.referencia ?? '').trim();
  const descripcionMetodo = String(body?.descripcionMetodo ?? '').trim();
  const observaciones = String(body?.observaciones ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new HttpError(400, 'La fecha del cobro no es válida.');
  if (!Number.isFinite(monto) || monto <= 0) throw new HttpError(400, 'El monto debe ser mayor que cero.');
  if (!METODOS_COBRO.has(metodoPago)) throw new HttpError(400, 'El método de pago no es válido.');
  if (['Transferencia', 'Tarjeta'].includes(metodoPago) && !referencia) throw new HttpError(400, 'La referencia del pago es obligatoria.');
  if (metodoPago === 'Otro' && !descripcionMetodo) throw new HttpError(400, 'Describe el método de pago utilizado.');
  if (observaciones.length > 1000) throw new HttpError(400, 'Las observaciones no pueden exceder 1000 caracteres.');
  return { fecha, monto, metodoPago, referencia: referencia || null, descripcionMetodo: descripcionMetodo || null, observaciones: observaciones || null };
}

function datosEmpresaValidos(body: any) {
  const requerido = (value: unknown, etiqueta: string, max: number) => {
    if (typeof value !== 'string') throw new HttpError(400, `${etiqueta} es obligatorio.`);
    const texto = value.trim();
    if (texto.length < 2 || texto.length > max) throw new HttpError(400, `${etiqueta} debe tener entre 2 y ${max} caracteres.`);
    return texto;
  };
  const opcional = (value: unknown, etiqueta: string, max: number, min = 0) => {
    if (value == null || value === '') return null;
    if (typeof value !== 'string') throw new HttpError(400, `${etiqueta} no es válido.`);
    const texto = value.trim();
    if (!texto) return null;
    if (texto.length < min || texto.length > max) throw new HttpError(400, `${etiqueta} debe tener entre ${min} y ${max} caracteres.`);
    return texto;
  };
  const telefono = (value: unknown, etiqueta: string) => {
    const texto = opcional(value, etiqueta, 40);
    if (!texto) return null;
    if (!/^\+?[0-9 ().-]+$/.test(texto)) throw new HttpError(400, `${etiqueta} no tiene un formato válido.`);
    const digitos = texto.replace(/\D/g, '');
    if (digitos.length < 7 || digitos.length > 15) throw new HttpError(400, `${etiqueta} debe contener entre 7 y 15 dígitos.`);
    return texto;
  };

  const nombre = requerido(body?.nombre, 'El nombre comercial', 160);
  const razonSocial = opcional(body?.razon_social, 'La razón social', 160, 2);
  const rncEntrada = opcional(body?.rnc, 'El RNC o cédula', 30);
  if (rncEntrada && !/^[0-9\s-]+$/.test(rncEntrada)) throw new HttpError(400, 'El RNC o cédula solo puede contener números y guiones.');
  const rnc = rncEntrada?.replace(/\D/g, '') || null;
  if (rnc && rnc.length !== 9 && rnc.length !== 11) throw new HttpError(400, 'El RNC o cédula debe contener 9 u 11 dígitos.');
  const correo = opcional(body?.correo, 'El correo', 254)?.toLowerCase() || null;
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) throw new HttpError(400, 'El correo no tiene un formato válido.');
  const sitioWeb = opcional(body?.sitio_web, 'El sitio web', 300);
  if (sitioWeb) {
    try {
      const url = new URL(sitioWeb);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch { throw new HttpError(400, 'El sitio web debe ser una URL HTTP o HTTPS válida.'); }
  }
  if (typeof body?.mostrar_direccion_documentos !== 'boolean') throw new HttpError(400, 'La opción de mostrar la dirección no es válida.');
  return {
    nombre, razon_social: razonSocial, rnc,
    direccion: opcional(body?.direccion, 'La dirección', 500),
    telefono: telefono(body?.telefono, 'El teléfono'),
    whatsapp: telefono(body?.whatsapp, 'El WhatsApp'),
    correo, sitio_web: sitioWeb,
    instagram: opcional(body?.instagram, 'Instagram', 200),
    facebook: opcional(body?.facebook, 'Facebook', 200),
    mensaje_documentos: opcional(body?.mensaje_documentos, 'El mensaje para documentos', 300),
    mostrar_direccion_documentos: body.mostrar_direccion_documentos,
  };
}

async function aplicarAnticiposCotizacion(client: PoolClient, facturaId: number, cotizacionId: number) {
  await callRpc(client, 'aplicar_anticipos_cotizacion', { p_factura_id: facturaId, p_cotizacion_id: cotizacionId });
}

router.get(
  '/anticipos', requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      await exigirPermiso(client, 'anticipos.ver', 'No tienes permiso para ver anticipos.');
      return (await client.query(
        `select a.*,coalesce(sum(aa.monto),0)::numeric monto_aplicado,
                greatest(a.monto-coalesce(sum(aa.monto),0),0)::numeric monto_disponible,
                coalesce(jsonb_agg(jsonb_build_object('factura_id',aa.factura_id,'monto',aa.monto,'creado_en',aa.creado_en)) filter(where aa.id is not null),'[]'::jsonb) aplicaciones
           from anticipos a left join anticipo_aplicaciones aa on aa.anticipo_id=a.id
          where a.sucursal_id=public.mi_sucursal_id() group by a.id order by a.fecha desc,a.id desc`
      )).rows;
    });
    res.json(rows);
  })
);

router.post(
  '/anticipos', requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const cobro = validarDatosCobro(req.body);
    const cotizacionId = idPositivo(req.body?.cotizacionId);
    const citaId = idPositivo(req.body?.citaId);
    if (!cotizacionId && !citaId) throw new HttpError(400, 'Selecciona una cotización o cita para el anticipo.');
    if (cotizacionId && citaId) throw new HttpError(400, 'El anticipo solo puede pertenecer a una cotización o a una cita.');
    const row = await withTx('authenticated', req.userId!, async (client) => {
      const rows = await callRpc(client, 'registrar_anticipo', {
        p_cotizacion_id: cotizacionId ?? null,
        p_cita_id: citaId ?? null,
        p_fecha: cobro.fecha,
        p_monto: cobro.monto,
        p_metodo_pago: cobro.metodoPago,
        p_referencia: cobro.referencia,
        p_descripcion_metodo: cobro.descripcionMetodo,
        p_observaciones: cobro.observaciones,
      });
      const id = Number(rows[0]?.registrar_anticipo ?? rows[0]);
      const inserted = (await client.query('select * from anticipos where id=$1', [id])).rows[0] ?? { id };
      await registrarAuditoria(client, 'anticipo.registrado', 'anticipo', id, { numero: inserted.numero_recibo, monto: cobro.monto, metodo: cobro.metodoPago });
      return inserted;
    });
    res.status(201).json(row);
  })
);

router.put(
  '/anticipos/:id/anular', requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const motivo = String(req.body?.motivo ?? '').trim();
    if (motivo.length < 3) throw new HttpError(400, 'Indica el motivo de la anulación.');
    await withTx('authenticated', req.userId!, async (client) => {
      const id = idPositivo(req.params.id);
      if (!id) throw new HttpError(400, 'El anticipo no es válido.');
      await callRpc(client, 'anular_anticipo', { p_anticipo_id: id, p_motivo: motivo });
      await registrarAuditoria(client, 'anticipo.anulado', 'anticipo', id, { motivo });
    });
    res.status(204).end();
  })
);

router.post(
  '/anticipos/:id/aplicar', requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const anticipoId = idPositivo(req.params.id);
    const facturaId = idPositivo(req.body?.facturaId);
    const solicitado = req.body?.monto == null ? null : redondearMonto(Number(req.body.monto));
    if (!anticipoId || !facturaId || (solicitado !== null && (!Number.isFinite(solicitado) || solicitado <= 0))) throw new HttpError(400, 'El anticipo, la factura o el monto no es válido.');
    const row = await withTx('authenticated', req.userId!, async (client) => {
      const rows = await callRpc(client, 'aplicar_anticipo_factura', {
        p_anticipo_id: anticipoId,
        p_factura_id: facturaId,
        p_monto: solicitado,
      });
      const id = Number(rows[0]?.aplicar_anticipo_factura ?? rows[0]);
      const inserted = (await client.query('select * from anticipo_aplicaciones where id=$1', [id])).rows[0] ?? { id };
      await registrarAuditoria(client, 'anticipo.aplicado', 'anticipo', anticipoId, { factura_id: facturaId, monto: inserted.monto ?? solicitado });
      return inserted;
    });
    res.status(201).json(row);
  })
);

router.delete(
  '/facturas/pagos/:pagoId',
  requireAuth,
  asyncHandler(async (_req: AuthedRequest, _res) => {
    throw new HttpError(405, 'Los pagos no se eliminan. Usa la anulación con motivo para conservar el historial.');
  })
);

// ---------------------------------------------------------------------------
// Super-admin — empresas / membresías
// ---------------------------------------------------------------------------

// auth.users no tiene ninguna política RLS (authenticated/anon no tienen
// ningún acceso a ese esquema) — toda ruta que lo toque debe verificar
// manualmente que el caller sea super-admin, con este mismo chequeo.
async function requireSuperAdmin(userId: string): Promise<boolean> {
  return withTx('authenticated', userId, async (client) => {
    const { rows } = await client.query('select public.es_super_administrador() as ok');
    return Boolean(rows[0]?.ok);
  });
}

// Crea el login (auth.users) directamente desde /super — reemplaza el paso
// manual de `npm run create-user`. Misma forma de INSERT que
// scripts/create-user.ts — ver la nota ahí sobre el esquema de esta imagen
// de Postgres.
router.post(
  '/usuarios',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { email, password } = req.body ?? {};
    if (!emailValido(email) || typeof password !== 'string') {
      res.status(400).json({ error: { message: 'Correo y contraseña son obligatorios.' } });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: { message: 'La contraseña debe tener entre 8 y 128 caracteres.' } });
      return;
    }
    if (!(await requireSuperAdmin(req.userId!))) {
      res.status(403).json({ error: { code: 'unauthorized', message: 'Solo un super-administrador puede crear usuarios.' } });
      return;
    }

    const emailNormalizado = String(email).trim().toLowerCase();
    try {
      const encrypted = await bcrypt.hash(password, 10);
      const usuario = await withAuthAdmin(async (client) => {
        const { rows } = await client.query(
          `insert into auth.users (
             instance_id, id, aud, role, email, encrypted_password,
             must_change_password,
             confirmed_at, raw_app_meta_data, raw_user_meta_data,
             created_at, updated_at, confirmation_token, recovery_token,
             email_change_token, email_change
           ) values (
             '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
             $1, $2, true, now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
             now(), now(), '', '', '', ''
           )
           returning id, email`,
          [emailNormalizado, encrypted]
        );
        return rows[0];
      });
      await withTx('authenticated', req.userId!, (client) =>
        registrarAuditoria(client, 'usuario.creado', 'usuario', usuario.id, { email: usuario.email })
      );
      res.status(201).json({ id: usuario.id, email: usuario.email });
    } catch (err: any) {
      if (err?.code === '23505') {
        res.status(409).json({ error: { message: 'Ya existe un usuario con ese correo.' } });
        return;
      }
      throw err;
    }
  })
);

// Directorio completo de logins de la plataforma (auth.users), con la
// empresa/rol de cada uno si tiene membresía — o null si quedó "huérfano"
// (creado con POST /usuarios pero nunca asignado a ninguna empresa, hasta
// ahora invisible en el panel). Dos queries en vez de un JOIN porque
// auth.users y empresa_miembros solo son alcanzables desde roles/pools
// distintos (app_auth_admin vs. authenticated con RLS) — se combinan
// en JS, mismo patrón que los merges de stock/pagos/miembrosActivos.
router.get(
  '/usuarios',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    if (!(await requireSuperAdmin(req.userId!))) {
      res.status(403).json({ error: { code: 'unauthorized', message: 'Solo un super-administrador puede ver los usuarios.' } });
      return;
    }

    const usuarios = await withAuthAdmin(async (client) => {
      const { rows } = await client.query('select id, email, created_at, must_change_password from auth.users order by created_at desc');
      return rows;
    });

    const membresias = await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query(
        `select m.usuario_id, m.rol, m.estado, e.id as empresa_id, e.nombre as empresa_nombre
         from empresa_miembros m join empresas e on e.id = m.empresa_id`
      );
      return rows;
    });
    const mapa = new Map(membresias.map((m) => [m.usuario_id, m]));

    res.json(
      usuarios.map((u) => {
        const m = mapa.get(u.id);
        return {
          id: u.id,
          email: u.email,
          creadoEn: u.created_at,
          empresaId: m ? Number(m.empresa_id) : null,
          empresaNombre: m ? m.empresa_nombre : null,
          rol: m ? m.rol : null,
          estadoMembresia: m ? m.estado : null,
          mustChangePassword: Boolean(u.must_change_password),
        };
      })
    );
  })
);

router.put(
  '/usuarios/:id/password',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { password } = req.body ?? {};
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      res.status(400).json({ error: { message: 'La contraseña debe tener entre 8 y 128 caracteres.' } });
      return;
    }
    if (!(await requireSuperAdmin(req.userId!))) {
      res.status(403).json({ error: { code: 'unauthorized', message: 'Solo un super-administrador puede restablecer contraseñas.' } });
      return;
    }
    const encrypted = await bcrypt.hash(password, 10);
    const updated = await withAuthAdmin((client) =>
      client.query(
        `update auth.users
         set encrypted_password = $1,
             must_change_password = true,
             session_version = session_version + 1,
             updated_at = now()
         where id = $2`,
        [encrypted, req.params.id]
      )
    );
    if (updated.rowCount === 0) {
      res.status(404).json({ error: { message: 'El usuario no existe.' } });
      return;
    }
    await withTx('authenticated', req.userId!, (client) =>
      registrarAuditoria(client, 'usuario.password_restaurado', 'usuario', req.params.id)
    );
    res.status(204).end();
  })
);

router.get(
  '/auditoria',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    if (!(await requireSuperAdmin(req.userId!))) {
      res.status(403).json({ error: { code: 'unauthorized', message: 'Solo un super-administrador puede ver la auditoría.' } });
      return;
    }
    const registros = await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query('select * from auditoria order by creado_en desc limit 500');
      return rows;
    });
    const actorIds = [...new Set(registros.map((registro) => registro.actor_usuario_id))];
    const actores = await withAuthAdmin(async (client) => {
      if (actorIds.length === 0) return [];
      const { rows } = await client.query('select id, email from auth.users where id = any($1::uuid[])', [actorIds]);
      return rows;
    });
    const emails = new Map(actores.map((actor) => [actor.id, actor.email]));
    res.json(registros.map((registro) => ({
      ...registro,
      actor_email: emails.get(registro.actor_usuario_id) ?? null,
    })));
  })
);

// ---------------------------------------------------------------------------
// Soporte auditado y solicitudes de privacidad
// ---------------------------------------------------------------------------

router.get(
  '/soporte/accesos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    if (!(await requireSuperAdmin(req.userId!))) throw new HttpError(403, 'Solo un super-administrador puede ver los accesos de soporte.');
    const empresaId = req.query.empresaId == null ? null : idPositivo(req.query.empresaId);
    if (req.query.empresaId != null && !empresaId) throw new HttpError(400, 'Empresa inválida.');
    const rows = await withTx('authenticated', req.userId!, async (client) => (await client.query(
      `select a.*, e.nombre as empresa_nombre
         from soporte_accesos a join empresas e on e.id=a.empresa_id
        where ($1::bigint is null or a.empresa_id=$1)
          and a.actor_usuario_id=$2::uuid
        order by a.creado_en desc limit 500`,
      [empresaId, req.userId!]
    )).rows);
    res.json(rows);
  })
);

router.post(
  '/soporte/accesos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    if (!(await requireSuperAdmin(req.userId!))) throw new HttpError(403, 'Solo un super-administrador puede abrir soporte.');
    const empresaId = idPositivo(req.body?.empresaId);
    const motivo = typeof req.body?.motivo === 'string' ? req.body.motivo.trim() : '';
    const duracionHoras = Number(req.body?.duracionHoras);
    if (!empresaId || motivo.length < 10 || motivo.length > 500 || !Number.isInteger(duracionHoras) || duracionHoras < 1 || duracionHoras > 72) {
      throw new HttpError(400, 'Indica una empresa, un motivo de 10 a 500 caracteres y una duración entre 1 y 72 horas.');
    }
    const acceso = await withTx('authenticated', req.userId!, async (client) => {
      if (!(await client.query('select 1 from empresas where id=$1', [empresaId])).rowCount) throw new HttpError(404, 'La empresa no existe.');
      const { rows } = await client.query(
        `insert into soporte_accesos(empresa_id,actor_usuario_id,motivo,duracion_horas,expira_en)
         values($1,$2,$3,$4,now()+make_interval(hours=>$4)) returning *`,
        [empresaId, req.userId!, motivo, duracionHoras]
      );
      await registrarAuditoria(client, 'soporte.abierto', 'empresa', empresaId, { acceso_id: rows[0].id, motivo, duracion_horas: duracionHoras });
      return rows[0];
    });
    res.status(201).json(acceso);
  })
);

router.put(
  '/soporte/accesos/:id/cerrar',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    if (!(await requireSuperAdmin(req.userId!))) throw new HttpError(403, 'Solo un super-administrador puede cerrar soporte.');
    const accesoId = idPositivo(req.params.id);
    if (!accesoId) throw new HttpError(400, 'Acceso inválido.');
    await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query(
        `update soporte_accesos set estado='Cerrado',cerrado_en=now(),actualizado_en=now()
          where id=$1 and estado='Activo' returning empresa_id`, [accesoId]
      );
      if (!rows[0]) throw new HttpError(404, 'El acceso no existe o ya está cerrado.');
      await registrarAuditoria(client, 'soporte.cerrado', 'empresa', rows[0].empresa_id, { acceso_id: accesoId });
    });
    res.status(204).end();
  })
);

router.get(
  '/solicitudes-datos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const empresaSolicitada = req.query.empresaId == null ? null : idPositivo(req.query.empresaId);
    if (req.query.empresaId != null && !empresaSolicitada) throw new HttpError(400, 'Empresa inválida.');
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const esSuper = Boolean((await client.query('select public.es_super_administrador() as ok')).rows[0]?.ok);
      const empresaId = esSuper ? empresaSolicitada : Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id) || null;
      if (!esSuper) {
        const esDueno = Boolean((await client.query("select exists(select 1 from empresa_miembros where empresa_id=$1 and usuario_id=auth.uid() and estado='Activo' and rol='dueño') as ok", [empresaId])).rows[0]?.ok);
        if (!empresaId || !esDueno) throw new HttpError(403, 'Solo el dueño o un super-administrador puede gestionar solicitudes de datos.');
      }
      return (await client.query(
        `select s.*, e.nombre as empresa_nombre, c.nombre as cliente_nombre, c.datos_cifrados as cliente_datos_cifrados
           from solicitudes_datos s join empresas e on e.id=s.empresa_id
           left join clientes c on c.id=s.cliente_id
          where ($1::bigint is null or s.empresa_id=$1) order by s.creado_en desc limit 500`,
        [empresaId]
      )).rows;
    });
    res.json(rows.map((row) => {
      const result = { ...row };
      if (result.cliente_datos_cifrados) result.cliente_nombre = decryptTenantJson(String(result.cliente_datos_cifrados)).nombre ?? result.cliente_nombre;
      delete result.cliente_datos_cifrados;
      return result;
    }));
  })
);

router.post(
  '/solicitudes-datos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const empresaIdBody = idPositivo(req.body?.empresaId);
    const clienteId = req.body?.clienteId == null || req.body.clienteId === '' ? null : idPositivo(req.body.clienteId);
    const tipo = String(req.body?.tipo ?? '');
    const nombre = typeof req.body?.solicitanteNombre === 'string' ? req.body.solicitanteNombre.trim() : '';
    const contacto = typeof req.body?.solicitanteContacto === 'string' ? req.body.solicitanteContacto.trim() : '';
    const detalle = typeof req.body?.detalle === 'string' ? req.body.detalle.trim() : '';
    if (!['Entrega','Corrección','Eliminación'].includes(tipo) || nombre.length < 2 || nombre.length > 160 || contacto.length < 3 || contacto.length > 254 || detalle.length < 10 || detalle.length > 1000 || (req.body?.clienteId != null && req.body.clienteId !== '' && !clienteId)) {
      throw new HttpError(400, 'Completa correctamente el tipo, solicitante, contacto y detalle de la solicitud.');
    }
    const solicitud = await withTx('authenticated', req.userId!, async (client) => {
      const esSuper = Boolean((await client.query('select public.es_super_administrador() as ok')).rows[0]?.ok);
      const empresaId = esSuper ? empresaIdBody : Number((await client.query('select public.mi_empresa_id() as id')).rows[0]?.id) || null;
      if (!empresaId) throw new HttpError(400, 'Empresa inválida.');
      if (!esSuper) {
        const esDueno = Boolean((await client.query("select exists(select 1 from empresa_miembros where empresa_id=$1 and usuario_id=auth.uid() and estado='Activo' and rol='dueño') as ok", [empresaId])).rows[0]?.ok);
        if (!esDueno) throw new HttpError(403, 'Solo el dueño o un super-administrador puede registrar solicitudes de datos.');
      }
      const { rows } = await client.query(
        `insert into solicitudes_datos(empresa_id,cliente_id,tipo,solicitante_nombre,solicitante_contacto,detalle,creada_por)
         values($1,$2,$3,$4,$5,$6,$7) returning *`,
        [empresaId, clienteId, tipo, nombre, contacto, detalle, req.userId!]
      );
      await registrarAuditoria(client, 'datos.solicitud_creada', 'solicitud_datos', rows[0].id, { empresa_id: empresaId, cliente_id: clienteId, tipo });
      return rows[0];
    });
    res.status(201).json(solicitud);
  })
);

router.put(
  '/solicitudes-datos/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const solicitudId = idPositivo(req.params.id);
    const estado = String(req.body?.estado ?? '');
    const resolucion = typeof req.body?.resolucion === 'string' ? req.body.resolucion.trim() : '';
    if (!solicitudId || !['Recibida','En revisión','Completada','Rechazada'].includes(estado) || (['Completada','Rechazada'].includes(estado) && resolucion.length < 10) || resolucion.length > 2000) {
      throw new HttpError(400, 'Estado o resolución inválida.');
    }
    await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query('select empresa_id from solicitudes_datos where id=$1', [solicitudId]);
      if (!rows[0]) throw new HttpError(404, 'La solicitud no existe.');
      const esSuper = Boolean((await client.query('select public.es_super_administrador() as ok')).rows[0]?.ok);
      const esDueno = Boolean((await client.query("select exists(select 1 from empresa_miembros where empresa_id=$1 and usuario_id=auth.uid() and estado='Activo' and rol='dueño') as ok", [rows[0].empresa_id])).rows[0]?.ok);
      if (!esSuper && !esDueno) throw new HttpError(403, 'No autorizado.');
      await client.query(
        `update solicitudes_datos set estado=$2,resolucion=nullif($3,''),
          resuelta_por=case when $2 in ('Completada','Rechazada') then $4::uuid else null::uuid end,
          resuelta_en=case when $2 in ('Completada','Rechazada') then now() else null end,
          actualizado_en=now() where id=$1`, [solicitudId, estado, resolucion, req.userId!]
      );
      await registrarAuditoria(client, 'datos.solicitud_actualizada', 'solicitud_datos', solicitudId, { empresa_id: rows[0].empresa_id, estado });
    });
    res.status(204).end();
  })
);

router.get(
  '/empresas/:id/exportacion',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const empresaId = idPositivo(req.params.id);
    const clienteId = req.query.clienteId == null ? null : idPositivo(req.query.clienteId);
    const accesoId = req.query.accesoId == null ? null : idPositivo(req.query.accesoId);
    if (!empresaId || (req.query.clienteId != null && !clienteId) || (req.query.accesoId != null && !accesoId)) throw new HttpError(400, 'Parámetros de exportación inválidos.');
    const datos = await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query(
        'select public.exportar_datos_empresa($1,$2,$3) as datos', [empresaId, clienteId, accesoId]
      );
      await registrarAuditoria(client, 'datos.exportados', clienteId ? 'cliente' : 'empresa', clienteId ?? empresaId, { empresa_id: empresaId, acceso_id: accesoId, alcance: clienteId ? 'cliente' : 'empresa_completa' });
      return rows[0].datos;
    });
    const archivo = crearExportacionExcel(hidratarContactos(datos));
    const fecha = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Disposition', `attachment; filename="pymex-${clienteId ? `cliente-${clienteId}` : `empresa-${empresaId}`}-${fecha}.xlsx"`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Length', archivo.length);
    res.send(archivo);
  })
);

router.get(
  '/usuarios/by-email',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const email = String(req.query.email ?? '');
    const rows = await withTx('authenticated', req.userId!, (client) =>
      callRpc(client, 'buscar_usuario_por_email', { p_email: email })
    );
    res.json({ id: rows[0]?.buscar_usuario_por_email ?? rows[0] ?? null });
  })
);

// Se suma miembrosActivos por empresa (RLS ya deja a un super-admin ver
// empresa_miembros de CUALQUIER empresa vía empresa_miembros_super_admin_todo
// — un dueño normal solo vería su propia fila, así que el conteo nunca fuga
// datos de otro tenant).
router.get(
  '/empresas',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const empresas = await listAll(client, 'empresas');
      const { rows: counts } = await client.query(
        `select empresa_id, count(*)::int as n from empresa_miembros where estado = 'Activo' group by empresa_id`
      );
      const mapa = new Map(counts.map((c) => [Number(c.empresa_id), Number(c.n)]));
      return empresas.map((e) => ({ ...e, miembrosActivos: mapa.get(Number(e.id)) ?? 0 }));
    });
    res.json(rows);
  })
);

router.post(
  '/empresas',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, slug, email } = req.body ?? {};
    if (typeof nombre !== 'string' || !nombre.trim() || nombre.trim().length > 120) {
      res.status(400).json({ error: { message: 'El nombre de la empresa es obligatorio y no puede exceder 120 caracteres.' } });
      return;
    }
    if (typeof slug !== 'string' || !/^[a-z0-9](-?[a-z0-9])*$/.test(slug) || slug.length > 80) {
      res.status(400).json({ error: { message: 'El identificador de la empresa no es válido.' } });
      return;
    }
    if (!emailValido(email)) {
      res.status(400).json({ error: { message: 'El correo del dueño no es válido.' } });
      return;
    }
    const empresa = await withTx('authenticated', req.userId!, async (client) => {
      const usuarioRows = await callRpc(client, 'buscar_usuario_por_email', { p_email: email });
      const usuarioId = usuarioRows[0]?.buscar_usuario_por_email ?? usuarioRows[0];
      if (!usuarioId) throw new HttpError(404, 'No se encontró ningún usuario con ese correo.');
      const nuevaEmpresa = await insertRow(client, 'empresas', { nombre: nombre.trim(), slug });
      await insertRow(client, 'empresa_miembros', {
        empresa_id: nuevaEmpresa.id,
        usuario_id: usuarioId,
        email,
        rol: 'dueño',
        permisos: [],
      });
      await registrarAuditoria(client, 'empresa.creada', 'empresa', nuevaEmpresa.id, {
        nombre: nuevaEmpresa.nombre,
        slug: nuevaEmpresa.slug,
        dueno_usuario_id: usuarioId,
      });
      return nuevaEmpresa;
    });
    res.status(201).json({ empresa });
  })
);

router.put(
  '/empresas/:id/estado',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const empresaId = idPositivo(req.params.id);
    const { estado } = req.body ?? {};
    if (!empresaId || (estado !== 'Activa' && estado !== 'Suspendida')) {
      res.status(400).json({ error: { message: 'Empresa o estado inválido.' } });
      return;
    }
    if (!(await requireSuperAdmin(req.userId!))) {
      res.status(403).json({ error: { code: 'unauthorized', message: 'Solo un super-administrador puede cambiar el estado de una empresa.' } });
      return;
    }
    const usuarios = await withTx('authenticated', req.userId!, async (client) => {
      const empresa = await updateRow(client, 'empresas', empresaId, { estado });
      const { rows } = await client.query(
        "select usuario_id from empresa_miembros where empresa_id = $1 and estado = 'Activo'",
        [empresaId]
      );
      await registrarAuditoria(client, estado === 'Suspendida' ? 'empresa.suspendida' : 'empresa.reactivada', 'empresa', empresa.id);
      return rows.map((row) => row.usuario_id as string);
    });
    if (usuarios.length > 0) {
      await withAuthAdmin((client) =>
        client.query('update auth.users set session_version = session_version + 1 where id = any($1::uuid[])', [usuarios])
      );
    }
    res.status(204).end();
  })
);

router.get(
  '/empresas/:id/miembros',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query(`select m.*,
        coalesce((select array_agg(ms.sucursal_id order by ms.sucursal_id) from miembro_sucursales ms where ms.miembro_id=m.id), '{}') as sucursal_ids,
        (select ms.sucursal_id from miembro_sucursales ms where ms.miembro_id=m.id and ms.es_predeterminada limit 1) as sucursal_predeterminada_id
        from empresa_miembros m where m.empresa_id = $1 order by m.id`, [
        Number(req.params.id),
      ]);
      return rows;
    });
    res.json(rows);
  })
);

router.post(
  '/empresas/:id/miembros/con-cuenta',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { email, password, permisos, rol = 'empleado', alcance_datos = 'empresa' } = req.body ?? {};
    const empresaId = idPositivo(req.params.id);
    if (!empresaId) throw new HttpError(400, 'La empresa indicada no es válida.');
    if (!emailValido(email)) throw new HttpError(400, 'El correo no es válido.');
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      throw new HttpError(400, 'La contraseña temporal debe tener entre 8 y 128 caracteres.');
    }
    if (!permisosValidos(permisos)) throw new HttpError(400, 'La lista de permisos no es válida.');
    if (rol !== 'empleado' && rol !== 'dueño') throw new HttpError(400, 'El rol no es válido.');
    if (alcance_datos !== 'empresa' && alcance_datos !== 'propio') throw new HttpError(400, 'El alcance de datos no es válido.');

    const esDueno = await withTx('authenticated', req.userId!, async (client) => {
      const { rows } = await client.query(
        `select exists(
           select 1 from empresa_miembros
           where empresa_id = $1 and usuario_id = auth.uid()
             and estado = 'Activo' and rol = 'dueño'
         ) as ok`,
        [empresaId]
      );
      return Boolean(rows[0]?.ok);
    });
    if (!esDueno) throw new HttpError(403, 'Solo el dueño de la empresa puede crear miembros del equipo.');

    const emailNormalizado = String(email).trim().toLowerCase();
    const encrypted = await bcrypt.hash(password, 10);
    let usuario: { id: string; email: string } | null = null;
    try {
      usuario = await withAuthAdmin(async (client) => {
        const existente = await client.query('select id from auth.users where lower(email) = $1 limit 1', [emailNormalizado]);
        if (existente.rows[0]) throw new HttpError(409, 'Ya existe una cuenta con ese correo.');
        const { rows } = await client.query(
          `insert into auth.users (
             instance_id, id, aud, role, email, encrypted_password,
             must_change_password, confirmed_at, raw_app_meta_data, raw_user_meta_data,
             created_at, updated_at, confirmation_token, recovery_token,
             email_change_token, email_change
           ) values (
             '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
             $1, $2, true, now(), '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
             now(), now(), '', '', '', ''
           ) returning id, email`,
          [emailNormalizado, encrypted]
        );
        return rows[0];
      });

      await withTx('authenticated', req.userId!, async (client) => {
        const miembro = await insertRow(client, 'empresa_miembros', {
          empresa_id: empresaId,
          usuario_id: usuario!.id,
          email: emailNormalizado,
          rol,
          permisos: rol === 'dueño' ? [] : permisos,
          alcance_datos: rol === 'dueño' ? 'empresa' : alcance_datos,
        });
        await registrarAuditoria(client, 'miembro.creado_por_dueno', 'membresia', miembro.id, {
          empresa_id: empresaId,
          usuario_id: usuario!.id,
          rol,
          permisos: miembro.permisos,
          alcance_datos: miembro.alcance_datos,
        });
      });
    } catch (err) {
      if (usuario?.id) {
        await withAuthAdmin((client) => client.query('delete from auth.users where id = $1', [usuario!.id])).catch(() => undefined);
      }
      throw err;
    }
    if (!usuario) throw new Error('No se pudo crear la cuenta del miembro.');
    res.status(201).json({ id: usuario.id, email: usuario.email });
  })
);

router.post(
  '/empresas/:id/miembros',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { email, rol, permisos } = req.body ?? {};
    const empresaId = idPositivo(req.params.id);
    if (!empresaId) {
      res.status(400).json({ error: { message: 'La empresa indicada no es válida.' } });
      return;
    }
    if (!emailValido(email)) {
      res.status(400).json({ error: { message: 'El correo no es válido.' } });
      return;
    }
    if ((rol !== 'dueño' && rol !== 'empleado') || !permisosValidos(permisos)) {
      res.status(400).json({ error: { message: 'El rol o la lista de permisos no son válidos.' } });
      return;
    }
    await withTx('authenticated', req.userId!, async (client) => {
      const usuarioRows = await callRpc(client, 'buscar_usuario_por_email', { p_email: email });
      const usuarioId = usuarioRows[0]?.buscar_usuario_por_email ?? usuarioRows[0];
      if (!usuarioId) throw new HttpError(404, 'No se encontró ningún usuario con ese correo.');
      const miembro = await insertRow(client, 'empresa_miembros', {
        empresa_id: empresaId,
        usuario_id: usuarioId,
        email,
        rol,
        permisos: rol === 'dueño' ? [] : permisos,
      });
      await registrarAuditoria(client, 'miembro.agregado', 'membresia', miembro.id, {
        empresa_id: empresaId,
        usuario_id: usuarioId,
        rol,
      });
    });
    res.status(201).end();
  })
);

router.put(
  '/miembros/:id/permisos',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { permisos } = req.body ?? {};
    if (!permisosValidos(permisos)) {
      res.status(400).json({ error: { message: 'La lista de permisos contiene valores inválidos.' } });
      return;
    }
    await withTx('authenticated', req.userId!, async (client) => {
      const miembro = await updateRow(client, 'empresa_miembros', Number(req.params.id), { permisos });
      await registrarAuditoria(client, 'miembro.permisos_actualizados', 'membresia', miembro.id, { permisos });
    });
    res.status(204).end();
  })
);

// Edición completa del ciclo de una membresía. RLS exige
// `miembros.gestionar`; el trigger de integridad reserva rol/empresa y las
// filas de dueños para otro dueño o super-admin, bloquea la autoedición de un
// empleado y evita que una empresa pierda su último dueño activo.
router.put(
  '/miembros/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { rol, permisos, estado, alcance_datos, rol_plantilla_id } = req.body ?? {};
    if (rol !== 'dueño' && rol !== 'empleado') {
      res.status(400).json({ error: { message: 'Rol de miembro inválido.' } });
      return;
    }
    if (estado !== 'Activo' && estado !== 'Inactivo') {
      res.status(400).json({ error: { message: 'Estado de miembro inválido.' } });
      return;
    }
    if (!permisosValidos(permisos)) {
      res.status(400).json({ error: { message: 'La lista de permisos contiene valores inválidos.' } });
      return;
    }
    if (alcance_datos !== undefined && alcance_datos !== 'empresa' && alcance_datos !== 'propio') {
      res.status(400).json({ error: { message: 'Alcance de datos inválido.' } });
      return;
    }
    if (rol_plantilla_id !== undefined && rol_plantilla_id !== null && !Number.isInteger(Number(rol_plantilla_id))) {
      res.status(400).json({ error: { message: 'Plantilla de rol inválida.' } });
      return;
    }
    await withTx('authenticated', req.userId!, async (client) => {
      if (rol_plantilla_id != null) {
        const { rows: rm } = await client.query('select empresa_id from empresa_miembros where id = $1', [Number(req.params.id)]);
        const { rows: rp } = await client.query('select empresa_id from roles_plantilla where id = $1', [rol_plantilla_id]);
        if (!rp[0] || String(rp[0].empresa_id) !== String(rm[0]?.empresa_id))
          throw new HttpError(400, 'La plantilla de rol no pertenece a esta empresa.');
      }
      const updateData: Record<string, unknown> = {
        rol,
        permisos: rol === 'dueño' ? [] : permisos,
        estado,
      };
      if (alcance_datos !== undefined) {
        updateData.alcance_datos = rol === 'dueño' ? 'empresa' : alcance_datos;
      }
      if (rol_plantilla_id !== undefined) {
        updateData.rol_plantilla_id = rol === 'dueño' ? null : (rol_plantilla_id ?? null);
      }
      const miembro = await updateRow(client, 'empresa_miembros', Number(req.params.id), updateData);
      await registrarAuditoria(client, 'miembro.actualizado', 'membresia', miembro.id, { rol, estado, permisos: miembro.permisos, alcance_datos: miembro.alcance_datos, rol_plantilla_id: miembro.rol_plantilla_id });
    });
    res.status(204).end();
  })
);

router.put(
  '/miembros/:id/desactivar',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    await withTx('authenticated', req.userId!, async (client) => {
      const miembro = await updateRow(client, 'empresa_miembros', Number(req.params.id), { estado: 'Inactivo' });
      await registrarAuditoria(client, 'miembro.desactivado', 'membresia', miembro.id, { empresa_id: miembro.empresa_id });
    });
    res.status(204).end();
  })
);

// ── Plantillas de roles ──────────────────────────────────────────────────────

router.get(
  '/roles-plantilla',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const rows = await withTx('authenticated', req.userId!, async (client) => {
      return (await client.query('select * from roles_plantilla order by nombre')).rows;
    });
    res.json(rows);
  })
);

router.post(
  '/roles-plantilla',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, permisos } = req.body ?? {};
    if (typeof nombre !== 'string' || nombre.trim().length === 0 || nombre.trim().length > 60) {
      res.status(400).json({ error: { message: 'Nombre de plantilla inválido (máximo 60 caracteres).' } });
      return;
    }
    if (!permisosValidos(permisos)) {
      res.status(400).json({ error: { message: 'La lista de permisos contiene valores inválidos.' } });
      return;
    }
    const row = await withTx('authenticated', req.userId!, async (client) => {
      return await insertRow(client, 'roles_plantilla', { nombre: nombre.trim(), permisos });
    });
    res.status(201).json(row);
  })
);

router.put(
  '/roles-plantilla/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { nombre, permisos } = req.body ?? {};
    if (typeof nombre !== 'string' || nombre.trim().length === 0 || nombre.trim().length > 60) {
      res.status(400).json({ error: { message: 'Nombre de plantilla inválido (máximo 60 caracteres).' } });
      return;
    }
    if (!permisosValidos(permisos)) {
      res.status(400).json({ error: { message: 'La lista de permisos contiene valores inválidos.' } });
      return;
    }
    await withTx('authenticated', req.userId!, async (client) => {
      await updateRow(client, 'roles_plantilla', Number(req.params.id), { nombre: nombre.trim(), permisos });
    });
    res.status(204).end();
  })
);

router.delete(
  '/roles-plantilla/:id',
  requireAuth,
  asyncHandler(async (req: AuthedRequest, res) => {
    await withTx('authenticated', req.userId!, async (client) => {
      await client.query('delete from roles_plantilla where id = $1', [Number(req.params.id)]);
    });
    res.status(204).end();
  })
);

export default router;
