/** Generación del PDF corporativo compartido por cotizaciones y facturas. */

import type { jsPDF } from 'jspdf';
import type { TemaEmpresa } from '../types';
import { formatearMoneda } from './moneda';

type Rgb = [number, number, number];

const TXT: Rgb = [15, 23, 42];
const TXT_SECONDARY: Rgb = [100, 116, 139];
const GRAY_50: Rgb = [248, 250, 252];
const GRAY_200: Rgb = [226, 232, 240];
const WHITE: Rgb = [255, 255, 255];

export interface CotizacionPdfItem {
  codigo?: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  esServicio?: boolean;
  descripcion?: string | null;
}

export interface CotizacionPdfData {
  numero: string;
  fecha: string;
  clienteNombre: string;
  clienteTelefono: string;
  clienteRnc?: string | null;
  clienteContacto?: string | null;
  clienteCorreo?: string | null;
  clienteDireccion?: string | null;
  items: CotizacionPdfItem[];
  subtotal: number;
  aplicaItbis?: boolean;
  itbis?: number;
  total: number;
  pagado?: number;
  saldoPendiente?: number;
  observaciones?: string;
  fechaVencimiento?: string | null;
  condicionesPago?: string | null;
  empresaNombre: string;
  empresaRazonSocial?: string | null;
  empresaRnc?: string | null;
  empresaTelefono?: string | null;
  empresaCorreo?: string | null;
  empresaDireccion?: string | null;
  empresaMensaje?: string | null;
  empresaLogoUrl?: string | null;
  empresaTema?: TemaEmpresa | null;
  estadoDocumento?: string | null;
  tipoDocumento?: 'Cotización' | 'Factura';
}

const money = formatearMoneda;

function hexARgb(value: string | null | undefined, fallback: Rgb): Rgb {
  if (!value || !/^#[0-9A-Fa-f]{6}$/.test(value)) return fallback;
  return [Number.parseInt(value.slice(1, 3), 16), Number.parseInt(value.slice(3, 5), 16), Number.parseInt(value.slice(5, 7), 16)];
}

function mezclar(color: Rgb, destino: Rgb, proporcion: number): Rgb {
  return color.map((canal, i) => Math.round(canal * (1 - proporcion) + destino[i] * proporcion)) as Rgb;
}

function colorDocumento(color: Rgb): Rgb {
  const luminancia = (0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2]) / 255;
  return luminancia > 0.72 ? mezclar(color, [0, 0, 0], 0.42) : color;
}

function fechaLegible(value: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!match) return value || '—';
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).toLocaleDateString('es-DO', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function lineasLimitadas(doc: jsPDF, text: string, width: number, max: number): string[] {
  const completas = doc.splitTextToSize(text, width) as string[];
  if (completas.length <= max) return completas;
  const visibles = completas.slice(0, max);
  visibles[max - 1] = `${visibles[max - 1].slice(0, -1)}…`;
  return visibles;
}

const logoCache = new Map<string, Promise<string | null>>();
function getLogoDataUrl(url: string | null | undefined): Promise<string | null> {
  if (!url) return Promise.resolve(null);
  let cached = logoCache.get(url);
  if (!cached) {
    cached = fetch(url)
      .then(response => response.ok ? response.blob() : Promise.reject(new Error('logo')))
      .then(blob => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('logo'));
        reader.readAsDataURL(blob);
      }))
      .catch(() => null);
    logoCache.set(url, cached);
  }
  return cached;
}

export function nombreArchivoPdf(numero: string, tipoDocumento: 'Cotización' | 'Factura' = 'Cotización'): string {
  const limpio = (numero || tipoDocumento).replace(/[^a-zA-Z0-9_-]+/g, '-');
  return `${tipoDocumento === 'Factura' ? 'Factura' : 'Cotizacion'}-${limpio}.pdf`;
}

export async function construirCotizacionPdf(data: CotizacionPdfData): Promise<{ doc: jsPDF; blob: Blob; fileName: string }> {
  const { jsPDF } = await import('jspdf');
  const tipo = data.tipoDocumento ?? 'Cotización';
  const esFactura = tipo === 'Factura';
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setProperties({
    title: `${tipo} ${data.numero || ''}`.trim(),
    subject: `${tipo} emitida por ${data.empresaNombre || 'la empresa'}`,
    author: data.empresaNombre || 'Pymex',
    creator: 'Pymex',
  });

  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const M = 36;
  const rightX = pageW - M;
  const primary = colorDocumento(hexARgb(data.empresaTema?.primary, [79, 70, 229]));
  const primaryDark = mezclar(primary, [0, 0, 0], 0.28);
  const primarySoft = mezclar(primary, WHITE, 0.91);
  const contentBottom = pageH - 72;
  const estadoPago = data.estadoDocumento === 'Anulada'
    ? 'ANULADA'
    : esFactura
      ? (data.saldoPendiente ?? data.total) <= 0.005 ? 'PAGADA' : (data.pagado ?? 0) > 0 ? 'PAGO PARCIAL' : 'PENDIENTE'
      : (data.estadoDocumento || 'Pendiente').toUpperCase();
  const colorEstado: Rgb = estadoPago === 'PAGADA' || estadoPago === 'APROBADA'
    ? [5, 150, 105]
    : estadoPago === 'ANULADA' || estadoPago === 'RECHAZADA'
      ? [190, 24, 93]
      : [217, 119, 6];
  let y = M;

  const drawContinuationHeader = () => {
    doc.setFillColor(...primary);
    doc.rect(0, 0, pageW, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...primaryDark);
    doc.text(lineasLimitadas(doc, data.empresaNombre || 'Empresa', 280, 1)[0], M, 33);
    doc.setFontSize(9);
    doc.setTextColor(...TXT_SECONDARY);
    doc.text(`${tipo.toUpperCase()} · ${data.numero || '—'}`, rightX, 33, { align: 'right' });
    doc.setDrawColor(...GRAY_200);
    doc.line(M, 45, rightX, 45);
    y = 64;
  };

  const addPage = () => {
    doc.addPage();
    drawContinuationHeader();
  };

  const ensureSpace = (required: number) => {
    if (y + required > contentBottom) addPage();
  };

  // Encabezado principal.
  doc.setFillColor(...primary);
  doc.rect(0, 0, pageW, 10, 'F');
  const logo = await getLogoDataUrl(data.empresaLogoUrl);
  let brandX = M;
  if (logo) {
    try {
      const props = doc.getImageProperties(logo);
      const scale = Math.min(112 / props.width, 52 / props.height);
      const logoW = props.width * scale;
      const logoH = props.height * scale;
      doc.addImage(logo, 'PNG', M, 35, logoW, logoH);
      brandX = M + logoW + 14;
    } catch {
      brandX = M;
    }
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(...TXT);
  doc.text(lineasLimitadas(doc, data.empresaNombre || 'Empresa', 245 - (brandX - M), 2), brandX, 51);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TXT_SECONDARY);
  if (data.empresaRnc) doc.text(`RNC/Cédula ${data.empresaRnc}`, brandX, 84);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...primaryDark);
  doc.text(tipo.toUpperCase(), rightX, 48, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...TXT_SECONDARY);
  doc.text(data.numero || 'Sin número', rightX, 65, { align: 'right' });
  doc.text(fechaLegible(data.fecha), rightX, 80, { align: 'right' });
  const badgeW = Math.max(62, doc.getTextWidth(estadoPago) + 18);
  doc.setFillColor(...mezclar(colorEstado, WHITE, 0.88));
  doc.roundedRect(rightX - badgeW, 88, badgeW, 18, 8, 8, 'F');
  doc.setTextColor(...colorEstado);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(estadoPago, rightX - badgeW / 2, 100, { align: 'center' });
  y = 126;

  const empresaLineas = [
    data.empresaRazonSocial && data.empresaRazonSocial !== data.empresaNombre ? data.empresaRazonSocial : '',
    data.empresaTelefono ? `Tel. ${data.empresaTelefono}` : '',
    data.empresaCorreo || '',
    data.empresaDireccion || '',
  ].filter(Boolean);
  const clienteLineas = [
    data.clienteNombre || 'Consumidor final',
    data.clienteRnc ? `RNC/Cédula ${data.clienteRnc}` : '',
    data.clienteContacto ? `Contacto: ${data.clienteContacto}` : '',
    data.clienteTelefono ? `Tel. ${data.clienteTelefono}` : '',
    data.clienteCorreo || '',
    data.clienteDireccion || '',
  ].filter(Boolean);
  const cardGap = 12;
  const cardW = (rightX - M - cardGap) / 2;
  const prepararLineas = (values: string[]) => {
    const lines = values.flatMap(value => doc.splitTextToSize(value, cardW - 24) as string[]);
    if (lines.length <= 7) return lines;
    const visible = lines.slice(0, 7);
    visible[6] = `${visible[6].slice(0, -1)}…`;
    return visible;
  };
  const lineasEmpresa = prepararLineas(empresaLineas);
  const lineasCliente = prepararLineas(clienteLineas);
  const cardH = Math.max(86, 39 + Math.max(lineasEmpresa.length, lineasCliente.length) * 11);
  const drawCard = (x: number, title: string, lines: string[]) => {
    doc.setFillColor(...GRAY_50);
    doc.setDrawColor(...GRAY_200);
    doc.roundedRect(x, y, cardW, cardH, 7, 7, 'FD');
    doc.setFillColor(...primary);
    doc.roundedRect(x, y, 4, cardH, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...primaryDark);
    doc.text(title.toUpperCase(), x + 14, y + 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(...TXT);
    if (lines.length) doc.text(lines, x + 14, y + 38, { lineHeightFactor: 1.25 });
  };
  drawCard(M, 'Emisor', lineasEmpresa);
  drawCard(M + cardW + cardGap, 'Cliente', lineasCliente);
  y += cardH + 20;

  const colCode = M + 9;
  const colName = M + 72;
  const colQty = 367;
  const colPrice = 457;
  const colAmount = rightX - 8;
  const nameWidth = colQty - colName - 30;
  const drawTableHeader = () => {
    doc.setFillColor(...primaryDark);
    doc.roundedRect(M, y, rightX - M, 25, 4, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...WHITE);
    doc.text('CÓDIGO', colCode, y + 16);
    doc.text('CONCEPTO', colName, y + 16);
    doc.text('CANT./TIPO', colQty, y + 16, { align: 'right' });
    doc.text('PRECIO', colPrice, y + 16, { align: 'right' });
    doc.text('IMPORTE', colAmount, y + 16, { align: 'right' });
    y += 25;
  };
  drawTableHeader();

  data.items.forEach((item, index) => {
    const concepto = [item.nombre || 'Producto', item.descripcion || ''].filter(Boolean).join(' — ');
    const nameLines = lineasLimitadas(doc, concepto, nameWidth, 3);
    const rowH = nameLines.length > 2 ? 43 : nameLines.length > 1 ? 34 : 25;
    if (y + rowH > contentBottom) {
      addPage();
      drawTableHeader();
    }
    if (index % 2 === 0) {
      doc.setFillColor(...GRAY_50);
      doc.rect(M, y, rightX - M, rowH, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...TXT_SECONDARY);
    doc.text(item.codigo || '—', colCode, y + 16, { maxWidth: 55 });
    doc.setTextColor(...TXT);
    doc.text(nameLines, colName, y + 16, { lineHeightFactor: 1.15 });
    doc.text(String(item.cantidad), colQty, y + 16, { align: 'right' });
    doc.text(money(item.precioUnitario), colPrice, y + 16, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryDark);
    doc.text(money(item.subtotal), colAmount, y + 16, { align: 'right' });
    y += rowH;
  });
  doc.setDrawColor(...GRAY_200);
  doc.line(M, y, rightX, y);
  y += 18;

  const tieneItbis = data.aplicaItbis === true;
  const desplazamientoItbis = tieneItbis ? 20 : 0;
  const totalsH = (esFactura ? 105 : 67) + desplazamientoItbis;
  ensureSpace(totalsH + 8);
  const totalsW = 220;
  const totalsX = rightX - totalsW;
  doc.setFillColor(...primarySoft);
  doc.roundedRect(totalsX, y, totalsW, totalsH, 7, 7, 'F');
  const totalRow = (label: string, value: number, offset: number, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 12 : 9);
    doc.setTextColor(...(bold ? primaryDark : TXT_SECONDARY));
    doc.text(label, totalsX + 14, y + offset);
    doc.text(money(value), rightX - 14, y + offset, { align: 'right' });
  };
  totalRow('Subtotal', data.subtotal, 20);
  if (tieneItbis) totalRow('ITBIS (18%)', data.itbis ?? 0, 40);
  doc.setDrawColor(...mezclar(primary, WHITE, 0.72));
  doc.line(totalsX + 12, y + 30 + desplazamientoItbis, rightX - 12, y + 30 + desplazamientoItbis);
  totalRow('TOTAL', data.total, 50 + desplazamientoItbis, true);
  if (esFactura) {
    totalRow('Pagado', data.pagado ?? 0, 73 + desplazamientoItbis);
    totalRow('Saldo pendiente', data.saldoPendiente ?? data.total, 94 + desplazamientoItbis, true);
  }
  y += totalsH + 16;

  const drawTextPanel = (title: string, text: string) => {
    const lines = doc.splitTextToSize(text, rightX - M - 24) as string[];
    const panelH = 36 + Math.max(1, lines.length) * 10;
    ensureSpace(panelH + 10);
    doc.setFillColor(...GRAY_50);
    doc.setDrawColor(...GRAY_200);
    doc.roundedRect(M, y, rightX - M, panelH, 7, 7, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...primaryDark);
    doc.text(title.toUpperCase(), M + 12, y + 18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(...TXT);
    doc.text(lines, M + 12, y + 34, { lineHeightFactor: 1.2 });
    y += panelH + 10;
  };
  const condiciones = [data.fechaVencimiento ? `Válida hasta: ${fechaLegible(data.fechaVencimiento)}` : '', data.condicionesPago || ''].filter(Boolean).join(' · ');
  if (condiciones) drawTextPanel(esFactura ? 'Condiciones de pago' : 'Vigencia y condiciones', condiciones);
  if (data.observaciones) drawTextPanel('Observaciones', data.observaciones);

  // Firmas para la copia impresa. El bloque forma parte del PDF y se mantiene
  // fuera del ticket térmico, que usa su propio componente de impresión.
  const signatureGap = 42;
  const signatureW = (rightX - M - signatureGap) / 2;
  const signatureSecondX = M + signatureW + signatureGap;
  const signatureH = 64;
  ensureSpace(signatureH);
  const signatureLineY = y + 24;
  doc.setDrawColor(...TXT_SECONDARY);
  doc.setLineWidth(0.7);
  doc.line(M, signatureLineY, M + signatureW, signatureLineY);
  doc.line(signatureSecondX, signatureLineY, rightX, signatureLineY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...primaryDark);
  doc.text(esFactura ? 'ENTREGADO POR LA EMPRESA' : 'AUTORIZADO POR LA EMPRESA', M, signatureLineY + 15);
  doc.text(esFactura ? 'RECIBIDO CONFORME' : 'ACEPTADO POR EL CLIENTE', signatureSecondX, signatureLineY + 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...TXT_SECONDARY);
  doc.text('Firma del representante', M, signatureLineY + 29);
  doc.text('Firma del cliente', signatureSecondX, signatureLineY + 29);
  y += signatureH;

  // Pie, numeración y marca de anulación en todas las páginas.
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    if (data.estadoDocumento === 'Anulada') {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(54);
      doc.setTextColor(238, 224, 230);
      doc.text('ANULADA', pageW / 2, pageH / 2, { align: 'center', angle: 35 });
    }
    const footY = pageH - 47;
    doc.setDrawColor(...mezclar(primary, WHITE, 0.68));
    doc.line(M, footY, rightX, footY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...TXT_SECONDARY);
    const messageLines = lineasLimitadas(doc, data.empresaMensaje || 'Gracias por preferirnos.', rightX - M - 90, 2);
    doc.text(messageLines, M, footY + 14, { lineHeightFactor: 1.15 });
    doc.text(`Página ${page} de ${pages}`, rightX, footY + 14, { align: 'right' });
  }

  const blob = doc.output('blob');
  return { doc, blob, fileName: nombreArchivoPdf(data.numero, tipo) };
}

/** Mensaje breve para acompañar el PDF descargado antes de abrir WhatsApp. */
export function textoWhatsApp(data: CotizacionPdfData): string {
  const esFactura = data.tipoDocumento === 'Factura';
  const cliente = data.clienteNombre.trim();
  return [
    cliente ? `Hola ${cliente},` : 'Hola,',
    '',
    `Te compartimos ${esFactura ? 'la factura' : 'la cotización'} *${data.numero || ''}* de *${data.empresaNombre || 'nuestra empresa'}*.`,
    ...(data.aplicaItbis === true
      ? [`Subtotal: ${money(data.subtotal)}`, `ITBIS (18%): ${money(data.itbis ?? 0)}`]
      : []),
    `Total: *${money(data.total)}*`,
    ...(esFactura
      ? [`Pagado: ${money(data.pagado ?? 0)}`, `Saldo pendiente: *${money(data.saldoPendiente ?? data.total)}*`]
      : data.fechaVencimiento ? [`Válida hasta: ${fechaLegible(data.fechaVencimiento)}`] : []),
    '',
    'El PDF con el detalle completo se descargó para que puedas adjuntarlo a este chat.',
    data.empresaMensaje || 'Gracias por preferirnos.',
  ].join('\n');
}
