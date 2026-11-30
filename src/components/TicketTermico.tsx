/**
 * Ticket térmico reutilizable para documentos comerciales.
 *
 * Es un componente exclusivamente presentacional: quien lo utilice debe
 * entregarle los importes históricos/finales y los textos ya preparados. No
 * consulta la API, no recalcula descuentos y no inicia la impresión.
 */

import React, { useState } from 'react';
import { formatearMoneda } from '../utils/moneda';

export interface TicketTermicoItem {
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  /** Importe del descuento aplicado a esta línea, si se conoce. */
  descuento?: number;
  /** Importe final histórico de la línea. */
  importe: number;
  esServicio?: boolean;
  descripcion?: string | null;
}

export interface TicketTermicoComercio {
  nombre: string;
  rnc?: string;
  telefono?: string;
  whatsapp?: string;
  direccion?: string;
  redesSociales?: string[];
  /** Logo de la empresa (Empresa.logo_url). Sin logo, el ticket solo muestra el nombre. */
  logoSrc?: string;
}

export interface TicketTermicoData {
  comercio: TicketTermicoComercio;
  /** Puede ser un número de factura o de cotización, según el documento. */
  numero: string;
  /** Fecha del documento, sin transformaciones ni cálculos del componente. */
  fecha: string;
  /** Hora opcional de registro, cuando el flujo dispone de ella. */
  hora?: string;
  cliente: {
    nombre: string;
    telefono?: string;
  };
  items: TicketTermicoItem[];
  /** Valores finales del documento; el componente no los vuelve a calcular. */
  subtotal: number;
  aplicaItbis?: boolean;
  itbis?: number;
  /**
   * Importe final del descuento, cuando el documento lo conserva. Las
   * cotizaciones históricas actuales no lo almacenan por separado.
   */
  descuentoTotal?: number;
  total: number;
  pagado?: number;
  saldoPendiente?: number;
  mensajeAgradecimiento?: string;
}

interface TicketTermicoProps {
  id?: string;
  data: TicketTermicoData;
  className?: string;
}

const money = formatearMoneda;

/**
 * Vista para papel térmico de 80 mm (área útil de 72 mm en impresión). El estilo de impresión
 * queda encapsulado bajo `.ticket-termico` para que pueda montarse también como
 * vista previa responsiva dentro del panel.
 */
export default function TicketTermico({ id, data, className = '' }: TicketTermicoProps) {
  const logoSrc = data.comercio.logoSrc;
  const [logoConError, setLogoConError] = useState<string | null>(null);
  const redes = (data.comercio.redesSociales ?? []).filter(Boolean);

  return (
    <section
      id={id || 'ticket-termico'}
      className={`ticket-termico mx-auto box-border w-full max-w-[80mm] bg-white p-[2mm] font-sans text-[11px] leading-[1.35] text-black sm:p-[3mm] ${className}`}
      aria-label={`Ticket ${data.numero}`}
    >
      {/*
        Los encabezados/pies automáticos (URL, título, fecha y número de página)
        pertenecen al navegador. Chrome y Edge deben tener desactivada la opción
        "Encabezados y pies de página" en su cuadro de impresión.
      */}
      <style>{`
        @media print {
          @page { size: 80mm auto; margin: 0; }
          .ticket-termico {
            box-sizing: border-box !important;
            width: 74mm !important;
            min-width: 0 !important;
            max-width: 74mm !important;
            margin: 0 auto !important;
            padding: 1mm !important;
            color: #000 !important;
            background: #fff !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            font-size: 10pt !important;
            line-height: 1.32 !important;
            overflow: visible !important;
          }
          .ticket-termico *, .ticket-termico *::before, .ticket-termico *::after {
            box-sizing: border-box !important;
            max-width: 100% !important;
            min-width: 0 !important;
            color: #000 !important;
          }
          .ticket-termico [data-ticket-block],
          .ticket-termico [data-ticket-line],
          .ticket-termico [data-ticket-totals],
          .ticket-termico footer {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .ticket-termico [data-ticket-line],
          .ticket-termico [data-ticket-totals] > p,
          .ticket-termico .ticket-termico__meta-row,
          .ticket-termico .ticket-termico__table-header {
            grid-template-columns: minmax(0, 1fr) auto !important;
            gap: 2mm !important;
            max-width: 100% !important;
            min-width: 0 !important;
          }
          .ticket-termico .ticket-termico__meta-row {
            display: grid !important;
            align-items: start !important;
          }
          .ticket-termico .ticket-termico__meta-value,
          .ticket-termico .ticket-termico__amount,
          .ticket-termico .ticket-termico__table-header > :last-child {
            white-space: nowrap !important;
          }
          .ticket-termico .ticket-termico__amount {
            font-variant-numeric: tabular-nums !important;
          }
          .ticket-termico .ticket-termico__product-name,
          .ticket-termico .ticket-termico__long-text {
            overflow-wrap: anywhere !important;
            word-break: normal !important;
          }
          .ticket-termico img {
            width: 28mm !important;
            height: 12mm !important;
            max-width: 28mm !important;
            object-fit: contain !important;
            filter: grayscale(1) contrast(1.15);
          }
        }
      `}</style>

      <header data-ticket-block className="text-center">
        {logoSrc && logoConError !== logoSrc && (
          <img
            src={logoSrc}
            alt={`Logotipo de ${data.comercio.nombre}`}
            onError={() => setLogoConError(logoSrc)}
            className="mx-auto mb-1 h-11 w-24 object-contain"
          />
        )}
        <h2 className="break-words text-sm font-bold uppercase tracking-wide">{data.comercio.nombre}</h2>
        <div className="mt-1 space-y-0.5 text-[11px] leading-snug">
          {data.comercio.rnc && <p>RNC/Cédula: {data.comercio.rnc}</p>}
          {data.comercio.telefono && <p>Tel.: {data.comercio.telefono}</p>}
          {data.comercio.whatsapp && <p>WhatsApp: {data.comercio.whatsapp}</p>}
          {data.comercio.direccion && <p className="break-words">{data.comercio.direccion}</p>}
          {redes.length > 0 && <p className="break-words">{redes.join(' · ')}</p>}
        </div>
      </header>

      <div className="my-3 border-t border-dashed border-black" />

      <div data-ticket-block className="space-y-0.5 text-[11px]">
        <p className="ticket-termico__meta-row flex items-start justify-between gap-3">
          <span className="font-semibold">Documento</span>
          <span className="ticket-termico__meta-value break-all text-right font-mono">{data.numero}</span>
        </p>
        <p className="ticket-termico__meta-row flex items-start justify-between gap-3">
          <span className="font-semibold">Fecha</span>
          <span className="ticket-termico__meta-value text-right">{data.fecha}</span>
        </p>
        {data.hora && (
          <p className="ticket-termico__meta-row flex items-start justify-between gap-3">
            <span className="font-semibold">Hora</span>
            <span className="ticket-termico__meta-value text-right">{data.hora}</span>
          </p>
        )}
      </div>

      <div className="my-3 border-t border-dashed border-black" />

      <div data-ticket-block className="space-y-0.5 text-[11px]">
        <p className="font-semibold">Cliente</p>
        <p className="ticket-termico__long-text break-words">{data.cliente.nombre}</p>
        {data.cliente.telefono && <p>Tel.: {data.cliente.telefono}</p>}
      </div>

      <div className="my-3 border-t border-dashed border-black" />

      <div className="space-y-2">
        <div className="ticket-termico__table-header grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-black pb-1 text-[9px] font-bold uppercase">
          <span>Producto</span>
          <span>Importe</span>
        </div>
        {data.items.map((item, index) => (
          <div key={`${item.nombre}-${index}`} data-ticket-line className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <div className="min-w-0">
              <p className="ticket-termico__product-name break-words font-semibold">{item.nombre}</p>
              {item.descripcion && <p className="ticket-termico__long-text mt-0.5 whitespace-pre-wrap text-[10px]">{item.descripcion}</p>}
              <p className="mt-0.5 text-[11px]">
                {`${item.cantidad} × ${money(item.precioUnitario)}`}
              </p>
              {typeof item.descuento === 'number' && item.descuento > 0 && (
                <p className="text-[11px]">Desc.: −{money(item.descuento)}</p>
              )}
            </div>
            <p className="ticket-termico__amount shrink-0 self-start text-right font-mono text-[11px] font-semibold">{money(item.importe)}</p>
          </div>
        ))}
      </div>

      <div className="my-3 border-t border-dashed border-black" />

      <div data-ticket-totals className="space-y-1 text-[11px]">
        <p className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
          <span>Subtotal</span>
          <span className="ticket-termico__amount shrink-0 font-mono">{money(data.subtotal)}</span>
        </p>
        {typeof data.descuentoTotal === 'number' && (
          <p className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <span>Descuento</span>
            <span className="ticket-termico__amount shrink-0 font-mono">−{money(data.descuentoTotal)}</span>
          </p>
        )}
        {data.aplicaItbis === true && (
          <p className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <span>ITBIS (18%)</span>
            <span className="ticket-termico__amount shrink-0 font-mono">{money(data.itbis)}</span>
          </p>
        )}
        <p className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-t-2 border-black pt-1 text-[13px] font-bold">
          <span>TOTAL</span>
          <span className="ticket-termico__amount shrink-0 font-mono">{money(data.total)}</span>
        </p>
        {typeof data.pagado === 'number' && (
          <p className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
            <span>Pagado</span>
            <span className="ticket-termico__amount shrink-0 font-mono">{money(data.pagado)}</span>
          </p>
        )}
        {typeof data.saldoPendiente === 'number' && (
          <p className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 font-bold">
            <span>Saldo pendiente</span>
            <span className="ticket-termico__amount shrink-0 font-mono">{money(data.saldoPendiente)}</span>
          </p>
        )}
      </div>

      <footer className="mt-4 border-t border-dashed border-black pt-3 text-center text-[11px]">
        <p>{data.mensajeAgradecimiento || 'Gracias por preferirnos.'}</p>
      </footer>
    </section>
  );
}
