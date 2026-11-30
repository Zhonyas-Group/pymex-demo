/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Plus,
  CalendarClock,
  User,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Anticipo, Cita, EstadoCita, Cliente, Factura, Producto } from '../types';
import { StorageManager } from '../data';
import { useConfirm } from '../components/ConfirmDialog';
import BadgeEstado from '../components/BadgeEstado';
import SearchSelect from '../components/SearchSelect';
import AnticipoPanel from '../components/AnticipoPanel';
import { useModalDialog } from '../hooks/useModalDialog';

interface CitasViewProps {
  id?: string;
  citas: Cita[];
  clientes: Cliente[];
  productos: Producto[];
  facturas: Factura[];
  anticipos: Anticipo[];
  onRefreshData: () => void;
  puede: (permiso: string) => boolean;
}

const ESTADOS_CITA: EstadoCita[] = ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'];

const COLORES_ESTADO_CITA: Record<string, { bg: string; text: string }> = {
  Pendiente: { bg: 'bg-secondary/25 text-primary-dark border-secondary/50', text: 'text-primary-dark' },
  Confirmada: { bg: 'bg-blue-100 text-blue-800 border-blue-200', text: 'text-blue-800' },
  Completada: { bg: 'bg-success/15 text-success border-success/20', text: 'text-success' },
  Cancelada: { bg: 'bg-rose-100 text-rose-800 border-rose-200', text: 'text-rose-800' }
};

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const;

const DIAS_SEMANA = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'] as const;

const BORDE_ESTADO_CITA: Record<EstadoCita, string> = {
  Pendiente: 'border-l-amber-400',
  Confirmada: 'border-l-blue-500',
  Completada: 'border-l-emerald-500',
  Cancelada: 'border-l-rose-400',
};

const PUNTO_ESTADO_CITA: Record<EstadoCita, string> = {
  Pendiente: 'bg-amber-400',
  Confirmada: 'bg-blue-500',
  Completada: 'bg-emerald-500',
  Cancelada: 'bg-rose-400',
};

function fechaAClave(fecha: Date): string {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function claveAFecha(clave: string): Date {
  const [year, month, day] = clave.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function inicioDelMes(fecha: Date): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), 1);
}

function sumarMeses(fecha: Date, cantidad: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth() + cantidad, 1);
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function horaCorta(hora: string): string {
  return hora.slice(0, 5);
}

/**
 * Agenda de citas para servicios: registro de horario, sin efecto sobre stock
 * ni facturación (ver supabase/citas.sql). CRUD directo vía RLS, mismo patrón
 * que ClientesView — no hay documento que generar ni RPC de negocio.
 */
export default function CitasView({
  id,
  citas,
  clientes,
  productos,
  facturas,
  anticipos,
  onRefreshData,
  puede
}: CitasViewProps) {
  const { confirm, confirmDialog } = useConfirm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCita, setEditingCita] = useState<Cita | null>(null);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(() => fechaAClave(new Date()));
  const [mesVisible, setMesVisible] = useState(() => inicioDelMes(new Date()));

  const [formTitulo, setFormTitulo] = useState('');
  const [formClienteId, setFormClienteId] = useState('');
  const [formProductoId, setFormProductoId] = useState('');
  const [formFecha, setFormFecha] = useState('');
  const [formHoraInicio, setFormHoraInicio] = useState('');
  const [formHoraFin, setFormHoraFin] = useState('');
  const [formResponsable, setFormResponsable] = useState('Agenda general');
  const [formRecordatorio, setFormRecordatorio] = useState('60');
  const [formEstado, setFormEstado] = useState<EstadoCita>('Pendiente');
  const [formObservaciones, setFormObservaciones] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusBusyId, setStatusBusyId] = useState<number | null>(null);
  const closeModal = () => { if (!saving) setIsModalOpen(false); };
  const { dialogRef } = useModalDialog(closeModal, isModalOpen, !saving);

  const servicios = useMemo(() => productos.filter(p => p.tipo === 'Servicio'), [productos]);

  const citasOrdenadas = useMemo(() => {
    return [...citas].sort((a, b) => {
      if (a.fecha !== b.fecha) return a.fecha < b.fecha ? -1 : 1;
      if (a.hora_inicio !== b.hora_inicio) return a.hora_inicio < b.hora_inicio ? -1 : 1;
      return a.id - b.id;
    });
  }, [citas]);

  const clientesPorId = useMemo(
    () => new Map(clientes.map(cliente => [cliente.id, cliente])),
    [clientes],
  );

  const productosPorId = useMemo(
    () => new Map(productos.map(producto => [producto.id, producto])),
    [productos],
  );

  const citasPorFecha = useMemo(() => {
    const agrupadas = new Map<string, Cita[]>();
    citasOrdenadas.forEach((cita) => {
      const grupo = agrupadas.get(cita.fecha) ?? [];
      grupo.push(cita);
      agrupadas.set(cita.fecha, grupo);
    });
    return agrupadas;
  }, [citasOrdenadas]);

  const diasDelCalendario = useMemo(() => {
    const inicio = new Date(
      mesVisible.getFullYear(),
      mesVisible.getMonth(),
      1 - mesVisible.getDay(),
    );
    return Array.from({ length: 42 }, (_, indice) => new Date(
      inicio.getFullYear(),
      inicio.getMonth(),
      inicio.getDate() + indice,
    ));
  }, [mesVisible]);

  const citasDelDia = citasPorFecha.get(fechaSeleccionada) ?? [];
  const hoyClave = fechaAClave(new Date());
  const citasDelMes = useMemo(() => {
    const prefijo = `${mesVisible.getFullYear()}-${String(mesVisible.getMonth() + 1).padStart(2, '0')}-`;
    return citasOrdenadas.filter(cita => cita.fecha.startsWith(prefijo)).length;
  }, [citasOrdenadas, mesVisible]);

  const seleccionarFecha = (fecha: Date) => {
    setFechaSeleccionada(fechaAClave(fecha));
    if (
      fecha.getMonth() !== mesVisible.getMonth()
      || fecha.getFullYear() !== mesVisible.getFullYear()
    ) {
      setMesVisible(inicioDelMes(fecha));
    }
  };

  const irAHoy = () => {
    const hoy = new Date();
    setFechaSeleccionada(fechaAClave(hoy));
    setMesVisible(inicioDelMes(hoy));
  };

  const handleOpenCreate = (fechaInicial = fechaSeleccionada) => {
    setEditingCita(null);
    setFormTitulo('');
    setFormClienteId('');
    setFormProductoId('');
    setFormFecha(fechaInicial);
    setFormHoraInicio('');
    setFormHoraFin('');
    setFormResponsable('Agenda general');
    setFormRecordatorio('60');
    setFormEstado('Pendiente');
    setFormObservaciones('');
    setFormError(null);
    setDeleteError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cita: Cita) => {
    setEditingCita(cita);
    setFormTitulo(cita.titulo);
    setFormClienteId(cita.cliente_id != null ? String(cita.cliente_id) : '');
    setFormProductoId(cita.producto_id != null ? String(cita.producto_id) : '');
    setFormFecha(cita.fecha);
    setFormHoraInicio(cita.hora_inicio);
    setFormHoraFin(cita.hora_fin);
    setFormResponsable(cita.responsable || 'Agenda general');
    setFormRecordatorio(String(cita.recordatorio_minutos ?? 60));
    setFormEstado(cita.estado);
    setFormObservaciones(cita.observaciones || '');
    setFormError(null);
    setDeleteError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formTitulo.trim() || !formFecha || !formHoraInicio || !formHoraFin) {
      setFormError('Título, fecha y horario son campos obligatorios.');
      return;
    }
    if (formHoraFin <= formHoraInicio) {
      setFormError('La hora de fin debe ser posterior a la hora de inicio.');
      return;
    }

    const citaData = {
      titulo: formTitulo.trim(),
      cliente_id: formClienteId ? Number(formClienteId) : null,
      producto_id: formProductoId ? Number(formProductoId) : null,
      fecha: formFecha,
      hora_inicio: formHoraInicio,
      hora_fin: formHoraFin,
      responsable: formResponsable.trim() || 'Agenda general',
      recordatorio_minutos: Number(formRecordatorio),
      estado: editingCita ? formEstado : ('Pendiente' as EstadoCita),
      observaciones: formObservaciones.trim() || undefined
    };

    setSaving(true);
    try {
      if (editingCita) {
        await StorageManager.updateCita({ ...editingCita, ...citaData });
      } else {
        await StorageManager.saveCita(citaData);
      }
    } catch (err: any) {
      setFormError(err?.message || 'No se pudo guardar la cita. Revisa tu conexión e inténtalo de nuevo.');
      setSaving(false);
      return;
    }
    setSaving(false);

    const fechaGuardada = claveAFecha(formFecha);
    setFechaSeleccionada(formFecha);
    setMesVisible(inicioDelMes(fechaGuardada));
    setIsModalOpen(false);
    onRefreshData();
  };

  const handleDelete = async (cita: Cita) => {
    setDeleteError(null);
    const ok = await confirm({
      title: 'Eliminar cita',
      message: (
        <>¿Seguro que deseas eliminar la cita <strong className="text-txt-primary">"{cita.titulo}"</strong> del {cita.fecha}? Esta acción no se puede deshacer.</>
      ),
      confirmLabel: 'Eliminar',
      tone: 'danger'
    });
    if (!ok) return;

    let success = false;
    try {
      success = await StorageManager.deleteCita(cita.id);
    } catch (err) {
      success = false;
    }
    if (success) {
      onRefreshData();
    } else {
      setDeleteError('Ocurrió un error al intentar borrar la cita.');
    }
  };

  const handleQuickStatus = async (cita: Cita, estado: EstadoCita) => {
    setStatusError(null);
    if (estado === 'Cancelada') {
      const ok = await confirm({
        title: 'Cancelar cita',
        message: <>¿Marcar la cita <strong className="text-txt-primary">"{cita.titulo}"</strong> como cancelada?</>,
        confirmLabel: 'Sí, cancelar',
        tone: 'danger'
      });
      if (!ok) return;
    }
    setStatusBusyId(cita.id);
    try {
      await StorageManager.updateEstadoCita(cita.id, estado);
      onRefreshData();
    } catch (err: any) {
      setStatusError(err?.message || 'No se pudo actualizar el estado de la cita. Inténtalo de nuevo.');
    } finally {
      setStatusBusyId(null);
    }
  };

  return (
    <div id={id || 'citas-view'} className="flex flex-col gap-4 lg:h-full lg:min-h-0 lg:overflow-hidden">
      {confirmDialog}
      <div className="flex shrink-0 flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Agenda de citas</h1>
          <p className="text-xs text-txt-secondary">
            Registro de horarios para la prestación de servicios. No genera venta ni descuenta stock.
          </p>
        </div>
        {puede('citas.crear') && (
          <button
            type="button"
            onClick={() => handleOpenCreate()}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" /> Nueva cita
          </button>
        )}
      </div>

      {(deleteError || statusError) && (
        <div className="flex shrink-0 gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 animate-shake">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{deleteError || statusError}</p>
        </div>
      )}

      <section
        data-testid="citas-calendar"
        className="grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(330px,0.82fr)_minmax(0,1.55fr)] xl:gap-5"
      >
        <aside data-testid="selected-day-panel" className="flex min-h-[420px] flex-col overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)] lg:h-full lg:min-h-0">
          <div className="flex shrink-0 items-center justify-between gap-3 bg-gradient-to-r from-primary to-primary-dark px-5 py-4 text-white sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
                <CalendarClock className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold">Citas del día</h2>
                <p className="mt-0.5 text-[11px] text-white/70">
                  {citasDelDia.length === 1 ? '1 cita programada' : `${citasDelDia.length} citas programadas`}
                </p>
              </div>
            </div>
            {puede('citas.crear') && (
              <button
                type="button"
                onClick={() => handleOpenCreate(fechaSeleccionada)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/15 px-3 py-2 text-[11px] font-bold text-white shadow-sm transition-colors hover:bg-white/25"
              >
                <Plus className="h-3.5 w-3.5" /> Agregar
              </button>
            )}
          </div>

          <div className="flex min-h-0 flex-1 flex-col bg-gray-50/70 p-4 sm:p-5 lg:p-4 xl:p-5">

            {citasDelDia.length === 0 ? (
              <div className="flex min-h-[180px] flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <CalendarClock className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm font-bold text-txt-primary">No hay citas para este día</p>
                <p className="mt-1 max-w-[240px] text-[11px] leading-5 text-txt-secondary">
                  Selecciona otra fecha o agrega una cita manualmente para este día.
                </p>
                {puede('citas.crear') && (
                  <button
                    type="button"
                    onClick={() => handleOpenCreate(fechaSeleccionada)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agendar cita
                  </button>
                )}
              </div>
            ) : (
              <div data-testid="selected-day-appointments" className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                {citasDelDia.map((cita) => {
                  const cliente = cita.cliente_id != null ? clientesPorId.get(cita.cliente_id) : undefined;
                  const servicio = cita.producto_id != null ? productosPorId.get(cita.producto_id) : undefined;
                  return (
                    <article
                      key={cita.id}
                      data-testid="appointment-card"
                      className={`rounded-2xl border border-gray-200 border-l-4 bg-white p-4 shadow-sm ${BORDE_ESTADO_CITA[cita.estado]} ${cita.estado === 'Cancelada' ? 'opacity-70' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-txt-primary">
                              <Clock className="h-3 w-3 text-primary" />
                              {horaCorta(cita.hora_inicio)}–{horaCorta(cita.hora_fin)}
                            </span>
                            <BadgeEstado estadoValor={cita.estado} mapeoColores={COLORES_ESTADO_CITA} />
                          </div>
                          <h3 className="mt-2 break-words text-sm font-extrabold leading-5 text-txt-primary" title={cita.titulo}>
                            {cita.titulo}
                          </h3>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          {puede('citas.editar') && (
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(cita)}
                              className="rounded-lg p-2 text-primary transition-colors hover:bg-primary/10"
                              aria-label={`Editar cita ${cita.titulo}`}
                              title="Editar"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {puede('citas.eliminar') && (
                            <button
                              type="button"
                              onClick={() => handleDelete(cita)}
                              className="rounded-lg p-2 text-danger transition-colors hover:bg-rose-50"
                              aria-label={`Eliminar cita ${cita.titulo}`}
                              title="Eliminar"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 grid gap-1.5 text-[11px] text-txt-secondary">
                        <p className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{cliente?.nombre || 'Sin cliente asignado'}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{servicio?.nombre || 'Sin servicio específico'}</span>
                        </p>
                        <p className="truncate pl-5">Responsable: {cita.responsable || 'Agenda general'}</p>
                      </div>

                      {puede('citas.editar') && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-gray-100 pt-3">
                          {cita.estado === 'Pendiente' && (
                            <button type="button" disabled={statusBusyId === cita.id} onClick={() => handleQuickStatus(cita, 'Confirmada')} className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100 disabled:opacity-50">
                              <CheckCircle2 className="h-3 w-3" /> Confirmar
                            </button>
                          )}
                          {cita.estado === 'Confirmada' && (
                            <button type="button" disabled={statusBusyId === cita.id} onClick={() => handleQuickStatus(cita, 'Completada')} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50">
                              <CheckCircle2 className="h-3 w-3" /> Completar
                            </button>
                          )}
                          {!['Completada', 'Cancelada'].includes(cita.estado) && (
                            <button type="button" disabled={statusBusyId === cita.id} onClick={() => handleQuickStatus(cita, 'Cancelada')} className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50">
                              <XCircle className="h-3 w-3" /> Cancelar
                            </button>
                          )}
                          {['Completada', 'Cancelada'].includes(cita.estado) && (
                            <button type="button" disabled={statusBusyId === cita.id} onClick={() => handleQuickStatus(cita, 'Pendiente')} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-50">
                              <RotateCcw className="h-3 w-3" /> Reabrir
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        <div className="flex min-h-[560px] flex-col overflow-hidden rounded-[2rem] border border-gray-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)] lg:h-full lg:min-h-0">
          <div className="flex shrink-0 flex-col gap-3 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <p className="text-sm font-extrabold text-txt-primary">Calendario mensual</p>
              <p className="mt-0.5 text-[11px] text-txt-secondary">
                {citasDelMes === 1 ? '1 cita en este mes' : `${citasDelMes} citas en este mes`}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={irAHoy}
                className="h-10 rounded-xl border border-primary/15 bg-primary/5 px-3 text-[11px] font-bold text-primary transition-colors hover:bg-primary/10"
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setMesVisible(mes => sumarMeses(mes, -1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-txt-secondary transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="min-w-[130px] text-center sm:min-w-[150px]" aria-live="polite">
                <p className="text-base font-extrabold capitalize text-txt-primary">
                  {MESES[mesVisible.getMonth()]}
                </p>
                <p className="text-[11px] font-bold tracking-[0.2em] text-txt-secondary">
                  {mesVisible.getFullYear()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMesVisible(mes => sumarMeses(mes, 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-txt-secondary transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-7 border-b border-gray-100 bg-gray-50/80 px-3 py-2.5 sm:px-5">
            {DIAS_SEMANA.map(dia => (
              <div key={dia} className="text-center text-[9px] font-extrabold tracking-[0.16em] text-txt-secondary sm:text-[11px]">
                {dia}
              </div>
            ))}
          </div>

          <div className="grid min-h-[360px] flex-1 grid-cols-7 grid-rows-6 gap-1.5 p-3 sm:min-h-[390px] sm:gap-2 sm:p-4 lg:min-h-0 lg:p-3 xl:p-4">
            {diasDelCalendario.map((dia) => {
              const clave = fechaAClave(dia);
              const citasDeFecha = citasPorFecha.get(clave) ?? [];
              const esSeleccionado = clave === fechaSeleccionada;
              const esHoy = clave === hoyClave;
              const esDelMes = dia.getMonth() === mesVisible.getMonth()
                && dia.getFullYear() === mesVisible.getFullYear();
              const nombreAccesible = capitalizar(dia.toLocaleDateString('es-DO', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }));

              return (
                <button
                  key={clave}
                  data-date={clave}
                  type="button"
                  onClick={() => seleccionarFecha(dia)}
                  aria-label={`${nombreAccesible}. ${citasDeFecha.length === 1 ? '1 cita' : `${citasDeFecha.length} citas`}`}
                  aria-pressed={esSeleccionado}
                  aria-current={esHoy ? 'date' : undefined}
                  className={`group relative flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center transition-all sm:min-h-[60px] sm:rounded-2xl sm:py-2 lg:min-h-0 ${
                    esSeleccionado
                      ? 'z-10 border-primary bg-primary text-white shadow-lg shadow-primary/25 ring-2 ring-primary/15'
                      : esHoy
                        ? 'border-primary/30 bg-secondary/35 text-primary-dark ring-1 ring-primary/15 hover:bg-secondary/55'
                        : esDelMes
                          ? 'border-transparent bg-white text-txt-primary hover:border-primary/20 hover:bg-primary/5 hover:text-primary'
                          : 'border-transparent bg-gray-50/60 text-gray-300 hover:bg-gray-100 hover:text-gray-500'
                  }`}
                >
                  <span className="text-sm font-bold leading-none sm:text-base">{dia.getDate()}</span>
                  {citasDeFecha.length > 0 && (
                    <div className="mt-1.5 flex min-h-2 items-center justify-center gap-1" aria-hidden="true">
                      {citasDeFecha.slice(0, 3).map(cita => (
                        <span
                          key={cita.id}
                          className={`h-1.5 w-1.5 rounded-full ${esSeleccionado ? 'bg-white' : PUNTO_ESTADO_CITA[cita.estado]}`}
                        />
                      ))}
                      {citasDeFecha.length > 3 && (
                        <span className={`text-[8px] font-extrabold ${esSeleccionado ? 'text-white/90' : 'text-txt-secondary'}`}>
                          +{citasDeFecha.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                  {esHoy && !esSeleccionado && (
                    <span className="absolute bottom-1 text-[7px] font-extrabold uppercase tracking-wide text-primary sm:bottom-1.5">Hoy</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-gray-100 bg-gray-50/60 px-4 py-2 text-[11px] font-medium text-txt-secondary sm:px-5">
            <span className="font-bold text-txt-primary">Estados:</span>
            {ESTADOS_CITA.map(estado => (
              <span key={estado} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${PUNTO_ESTADO_CITA[estado]}`} /> {estado}
              </span>
            ))}
          </div>
        </div>
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="appointment-dialog-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <div ref={dialogRef} className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col my-3 sm:my-0 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 id="appointment-dialog-title" className="text-base font-bold text-txt-primary">
                {editingCita ? `Editar cita: ${editingCita.titulo}` : 'Nueva cita'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="text-txt-secondary hover:text-txt-primary font-semibold text-lg"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Título *
                </label>
                <input
                  type="text"
                  aria-label="Título de la cita"
                  autoFocus
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: Corte de cabello — María Pérez"
                  value={formTitulo}
                  onChange={(e) => setFormTitulo(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Cliente
                  </label>
                  <SearchSelect
                    ariaLabel="Cliente de la cita"
                    value={formClienteId}
                    onChange={setFormClienteId}
                    emptyLabel="Sin cliente asignado"
                    placeholder="Buscar cliente por nombre o teléfono…"
                    options={clientes.map(c => ({
                      value: String(c.id),
                      label: c.nombre,
                      description: c.telefono || c.correo || 'Sin datos de contacto',
                      searchText: `${c.nombre} ${c.telefono} ${c.correo}`,
                    }))}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Servicio
                  </label>
                  <SearchSelect
                    ariaLabel="Servicio de la cita"
                    value={formProductoId}
                    onChange={setFormProductoId}
                    emptyLabel="Sin servicio específico"
                    placeholder="Buscar servicio por código, nombre o categoría…"
                    options={servicios.map(s => ({
                      value: String(s.id),
                      label: `${s.codigo} · ${s.nombre}`,
                      description: s.categoria || 'Sin categoría',
                      searchText: `${s.codigo} ${s.nombre} ${s.categoria}`,
                    }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_150px]">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Responsable o recurso *</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    aria-label="Responsable o recurso de la cita"
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Ej: Ana, Consultorio 1"
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Recordatorio</label>
                  <select
                    aria-label="Anticipación del recordatorio"
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={formRecordatorio}
                    onChange={(e) => setFormRecordatorio(e.target.value)}
                  >
                    <option value="0">Sin aviso</option>
                    <option value="15">15 minutos</option>
                    <option value="30">30 minutos</option>
                    <option value="60">1 hora</option>
                    <option value="120">2 horas</option>
                    <option value="1440">1 día</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Fecha *
                </label>
                <input
                  type="date"
                  aria-label="Fecha de la cita"
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  value={formFecha}
                  onChange={(e) => setFormFecha(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Hora inicio *
                  </label>
                  <input
                    type="time"
                    aria-label="Hora de inicio"
                    required
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={formHoraInicio}
                    onChange={(e) => setFormHoraInicio(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Hora fin *
                  </label>
                  <input
                    type="time"
                    aria-label="Hora de finalización"
                    required
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={formHoraFin}
                    onChange={(e) => setFormHoraFin(e.target.value)}
                  />
                </div>
              </div>

              {editingCita && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                    Estado
                  </label>
                  <select
                    aria-label="Estado de la cita"
                    className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    value={formEstado}
                    onChange={(e) => setFormEstado(e.target.value as EstadoCita)}
                  >
                    {ESTADOS_CITA.map(estado => <option key={estado} value={estado}>{estado}</option>)}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Observaciones (Opcional)
                </label>
                <textarea
                  aria-label="Observaciones de la cita"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  rows={2}
                  placeholder="Notas sobre la cita"
                  value={formObservaciones}
                  onChange={(e) => setFormObservaciones(e.target.value)}
                />
              </div>

              {editingCita && (
                <AnticipoPanel
                  anticipos={anticipos}
                  clienteId={editingCita.cliente_id}
                  citaId={editingCita.id}
                  facturas={facturas}
                  puede={puede}
                  onRefreshData={onRefreshData}
                />
              )}

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60 disabled:pointer-events-none"
                >
                  {saving ? 'Guardando…' : editingCita ? 'Actualizar cita' : 'Guardar cita'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
