import { Factura, FacturaPago } from '../types';
import { formatearMoneda } from './moneda';

export async function descargarReciboPago(params: {
  pago: FacturaPago;
  factura: Factura;
  cliente: string;
  empresa: { nombre: string; rnc?: string | null; telefono?: string | null };
  saldoAnterior: number;
  saldoLuego: number;
}) {
  const { jsPDF } = await import('jspdf');
  const { pago, factura } = params;
  const doc = new jsPDF({ unit: 'pt', format: 'a5' });
  const w = doc.internal.pageSize.getWidth();
  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('RECIBO DE PAGO', w / 2, 45, { align: 'center' });
  doc.setFontSize(11); doc.text(params.empresa.nombre || 'Empresa', w / 2, 65, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
  const contacto = [params.empresa.rnc ? `RNC/Cédula: ${params.empresa.rnc}` : '', params.empresa.telefono ? `Tel.: ${params.empresa.telefono}` : ''].filter(Boolean).join(' · ');
  if (contacto) doc.text(contacto, w / 2, 78, { align: 'center' });
  doc.setDrawColor(30, 95, 90); doc.line(35, contacto ? 90 : 80, w - 35, contacto ? 90 : 80);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  const filas = [
    ['Recibo', pago.numero_recibo || `PAGO-${pago.id}`],
    ['Factura', factura.numero_factura], ['Fecha', pago.fecha], ['Cliente', params.cliente],
    ['Método', pago.metodo_pago], ['Referencia', pago.referencia || '—'],
  ];
  let y = contacto ? 115 : 105;
  filas.forEach(([label, value]) => { doc.setFont('helvetica', 'bold'); doc.text(`${label}:`, 35, y); doc.setFont('helvetica', 'normal'); doc.text(String(value), 115, y); y += 20; });
  doc.setFillColor(238, 247, 246); doc.roundedRect(35, y + 5, w - 70, 82, 5, 5, 'F');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.text(`Saldo anterior: ${formatearMoneda(params.saldoAnterior)}`, 50, y + 26);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(`Monto recibido: ${formatearMoneda(pago.monto)}`, 50, y + 49);
  doc.setFontSize(10); doc.text(`Saldo restante: ${formatearMoneda(params.saldoLuego)}`, 50, y + 71);
  if (pago.observaciones) { doc.setFont('helvetica', 'normal'); doc.text(doc.splitTextToSize(`Observaciones: ${pago.observaciones}`, w - 70), 35, y + 95); }
  if (pago.estado === 'Anulado') { doc.setTextColor(190, 24, 52); doc.setFont('helvetica', 'bold'); doc.text(`ANULADO${pago.motivo_anulacion ? `: ${pago.motivo_anulacion}` : ''}`, 35, y + 125); }
  const limpio = (pago.numero_recibo || String(pago.id)).replace(/[^a-zA-Z0-9_-]/g, '-');
  doc.save(`Recibo-${limpio}.pdf`);
}
