/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useModalDialog } from '../hooks/useModalDialog';
import { Plus, Users, UserPlus, Phone, Mail, MapPin, AlertTriangle } from 'lucide-react';
import { Cliente, Cotizacion, Factura } from '../types';
import { StorageManager } from '../data';
import { useConfirm } from '../components/ConfirmDialog';
import DataTable, { ColumnDef } from '../components/DataTable';

interface ClientesViewProps {
  id?: string;
  clientes: Cliente[];
  cotizaciones: Cotizacion[];
  facturas: Factura[];
  onRefreshData: () => void;
  puede: (permiso: string) => boolean;
}

export default function ClientesView({
  id,
  clientes,
  cotizaciones,
  facturas,
  onRefreshData,
  puede
}: ClientesViewProps) {
  // Diálogo de confirmación propio (reemplaza window.confirm).
  const { confirm, confirmDialog } = useConfirm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Cliente | null>(null);
  const { dialogRef } = useModalDialog(() => setIsModalOpen(false), isModalOpen);

  // Form State
  const [formNombre, setFormNombre] = useState('');
  const [formRnc, setFormRnc] = useState('');
  const [formPersonaContacto, setFormPersonaContacto] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formCorreo, setFormCorreo] = useState('');
  const [formDireccion, setFormDireccion] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteAviso, setDeleteAviso] = useState<string | null>(null);

  const handleOpenCreate = () => {
    setEditingClient(null);
    setFormNombre('');
    setFormRnc('');
    setFormPersonaContacto('');
    setFormTelefono('');
    setFormCorreo('');
    setFormDireccion('');
    setFormError(null);
    setFormErrors({});
    setDeleteError(null); setDeleteAviso(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (client: Cliente) => {
    setEditingClient(client);
    setFormNombre(client.nombre);
    setFormRnc(client.rnc || '');
    setFormPersonaContacto(client.persona_contacto || '');
    setFormTelefono(client.telefono);
    setFormCorreo(client.correo || '');
    setFormDireccion(client.direccion || '');
    setFormError(null);
    setFormErrors({});
    setDeleteError(null); setDeleteAviso(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const errores: Record<string, string> = {};
    const nombre = formNombre.trim();
    const telefono = formTelefono.trim();
    const digitosTelefono = telefono.replace(/[^0-9]/g, '');
    const rnc = formRnc.replace(/[^0-9]/g, '');
    if (nombre.length < 2 || nombre.length > 160) errores.nombre = 'Escribe un nombre o razón social de 2 a 160 caracteres.';
    if (!/^\+?[0-9\-().\s]+$/.test(telefono) || digitosTelefono.length < 7 || digitosTelefono.length > 15) errores.telefono = 'Usa entre 7 y 15 dígitos; el signo + solo puede aparecer al inicio.';
    if (formRnc.trim() && (!/^[0-9\s-]+$/.test(formRnc) || (rnc.length !== 9 && rnc.length !== 11))) errores.rnc = 'El RNC debe contener 9 u 11 dígitos.';
    if (formPersonaContacto.trim() && (formPersonaContacto.trim().length < 2 || formPersonaContacto.trim().length > 160)) errores.contacto = 'Escribe un nombre de contacto de 2 a 160 caracteres.';
    if (formDireccion.trim().length > 500) errores.direccion = 'La dirección no puede superar 500 caracteres.';
    if (Object.keys(errores).length > 0) {
      setFormErrors(errores);
      return;
    }

    // Email RFC 5322 validation if entered
    if (formCorreo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formCorreo.trim())) {
      setFormErrors({ correo: 'El formato del correo electrónico no es válido.' });
      return;
    }
    setFormErrors({});

    const clientData = {
      nombre,
      rnc: rnc || undefined,
      persona_contacto: formPersonaContacto.trim() || undefined,
      telefono,
      correo: formCorreo.trim() || undefined,
      direccion: formDireccion.trim() || undefined
    };

    try {
      if (editingClient) {
        await StorageManager.updateClient({
          ...editingClient,
          ...clientData
        });
      } else {
        await StorageManager.saveClient(clientData);
      }
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : 'No se pudo guardar el cliente. Revisa tu conexión e inténtalo de nuevo.';
      if (/RNC/i.test(mensaje)) setFormErrors({ rnc: mensaje });
      else if (/teléfono/i.test(mensaje)) setFormErrors({ telefono: mensaje });
      else if (/contacto/i.test(mensaje)) setFormErrors({ contacto: mensaje });
      else if (/razón social|nombre/i.test(mensaje)) setFormErrors({ nombre: mensaje });
      else setFormError(mensaje);
      return;
    }

    setIsModalOpen(false);
    onRefreshData();
  };

  const handleDelete = async (client: Cliente) => {
    setDeleteError(null); setDeleteAviso(null);

    // Business rule checks before prompting confirmation
    const hasQuotes = cotizaciones.some(q => q.cliente_id === client.id);
    if (hasQuotes) {
      setDeleteError(`No es posible eliminar a "${client.nombre}". Este cliente tiene cotizaciones asociadas. Elimínelas primero antes de continuar.`);
      return;
    }
    const hasInvoices = facturas.some(f => f.cliente_id === client.id);
    if (hasInvoices) {
      setDeleteError(`No es posible eliminar a "${client.nombre}". Este cliente tiene facturas registradas. Anúlelas primero antes de continuar.`);
      return;
    }

    const ok = await confirm({
      title: 'Eliminar cliente',
      message: (
        <>¿Seguro que deseas eliminar al cliente <strong className="text-txt-primary">"{client.nombre}"</strong> del directorio? Esta acción no se puede deshacer.</>
      ),
      confirmLabel: 'Eliminar',
      tone: 'danger',
    });
    if (!ok) return;

    let result: { ok: boolean; error?: string; aviso?: string } = { ok: false };
    try {
      result = await StorageManager.deleteClient(client.id);
    } catch {
      result = { ok: false };
    }
    if (result.ok) {
      if (result.aviso) setDeleteAviso(result.aviso);
      onRefreshData();
    } else {
      setDeleteError(result.error ?? 'Ocurrió un error al intentar borrar el registro del cliente.');
    }
  };

  // Columns definition
  const columns: ColumnDef<Cliente>[] = [
    {
      key: 'id',
      label: 'ID',
      render: (row) => <span className="font-mono text-xs text-txt-secondary">#CL-{row.id}</span>,
      sortable: true
    },
    {
      key: 'nombre',
      label: 'Nombre o razón social',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
            {row.nombre.charAt(0).toUpperCase()}
          </div>
          <span className="font-bold text-txt-primary">{row.nombre}</span>
        </div>
      ),
      sortable: true
    },
    {
      key: 'rnc',
      label: 'RNC',
      render: (row) => <span className="font-mono text-xs text-txt-primary">{row.rnc || '—'}</span>,
      sortable: true
    },
    {
      key: 'persona_contacto',
      label: 'Persona de contacto',
      render: (row) => <span className="text-xs text-txt-primary">{row.persona_contacto || '—'}</span>,
      sortable: true
    },
    {
      key: 'telefono',
      label: 'Teléfono Contacto',
      render: (row) => (
        <span className="text-xs text-txt-primary font-mono flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5 text-txt-secondary" />
          {row.telefono}
        </span>
      ),
      sortable: true
    },
    {
      key: 'correo',
      label: 'Correo Electrónico',
      render: (row) => (
        <span className="text-xs text-txt-primary flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-txt-secondary" />
          {row.correo || <span className="text-txt-secondary font-sans italic">No registrado</span>}
        </span>
      ),
      sortable: true
    },
    {
      key: 'direccion',
      label: 'Dirección Comercial/Residencial',
      render: (row) => (
        <span className="text-xs text-txt-secondary flex items-center gap-1.5 max-w-xs truncate" title={row.direccion}>
          <MapPin className="w-3.5 h-3.5 text-txt-secondary" />
          {row.direccion || <span className="italic">No registrada</span>}
        </span>
      ),
      sortable: false
    }
  ];

  return (
    <div id={id || 'clientes-view'} className="space-y-6">
      {confirmDialog}
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Clientes</h1>
          <p className="text-xs text-txt-secondary">
            Guarda los datos de tus clientes para reutilizarlos en cotizaciones, facturas y citas.
          </p>
        </div>
        {puede('clientes.crear') && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors shrink-0"
          >
            <UserPlus className="w-4 h-4" /> Nuevo cliente
          </button>
        )}
      </div>

      {deleteError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3" role="alert">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{deleteError}</p>
        </div>
      )}
      {deleteAviso && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-xs flex gap-3" role="status">
          <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
          <p className="font-medium leading-relaxed">{deleteAviso}</p>
        </div>
      )}

      {/* Main Table */}
      <DataTable
        columnas={columns}
        filas={clientes.filter(c => c.nombre !== 'Cliente sin especificar')}
        paginacionConfig={{ pageSize: 8 }}
        onEdit={puede('clientes.editar') ? handleOpenEdit : undefined}
        onDelete={puede('clientes.eliminar') ? handleDelete : undefined}
        emptyMessage="No hay clientes registrados en la base de datos."
        cardGridClassName="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50/40"
        renderCard={(row) => (
          <div>
            <div className="mb-2 flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {row.nombre.charAt(0).toUpperCase()}
              </div>
              <span className="truncate font-bold text-txt-primary">{row.nombre}</span>
            </div>
            <div className="space-y-1">
              {row.rnc && <span className="block font-mono text-xs text-txt-secondary">RNC: {row.rnc}</span>}
              {row.persona_contacto && <span className="block truncate text-xs text-txt-secondary">Contacto: {row.persona_contacto}</span>}
              <span className="flex items-center gap-1.5 font-mono text-xs text-txt-secondary">
                <Phone className="h-3 w-3 shrink-0" />{row.telefono}
              </span>
              {row.correo && (
                <span className="flex items-center gap-1.5 truncate text-xs text-txt-secondary">
                  <Mail className="h-3 w-3 shrink-0" />{row.correo}
                </span>
              )}
              {row.direccion && (
                <span className="flex items-center gap-1.5 truncate text-xs text-txt-secondary">
                  <MapPin className="h-3 w-3 shrink-0" />{row.direccion}
                </span>
              )}
            </div>
          </div>
        )}
      />

      {/* Form Modal */}
      {isModalOpen && (
        <div ref={dialogRef} className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-label={editingClient ? 'Editar cliente' : 'Nuevo cliente'}>
          <div className="my-3 bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col max-h-[calc(100dvh-1.5rem)] sm:my-0 sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="shrink-0 px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 className="text-base font-bold text-txt-primary">
                {editingClient ? `Editar cliente: ${editingClient.nombre}` : 'Nuevo cliente'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-txt-secondary hover:text-txt-primary font-semibold text-lg"
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} className="min-h-0 p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="cliente-nombre" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Nombre o razón social *</label>
                <input type="text" id="cliente-nombre" autoFocus required maxLength={160} aria-invalid={Boolean(formErrors.nombre)} aria-describedby={formErrors.nombre ? 'cliente-nombre-error' : undefined} className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ej: Comercial Pérez SRL" value={formNombre} onChange={(e) => setFormNombre(e.target.value)} />
                {formErrors.nombre && <p id="cliente-nombre-error" className="text-xs text-danger">{formErrors.nombre}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="cliente-rnc" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">RNC (opcional)</label>
                <input type="text" id="cliente-rnc" inputMode="numeric" maxLength={15} aria-invalid={Boolean(formErrors.rnc)} aria-describedby={formErrors.rnc ? 'cliente-rnc-error' : undefined} className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white font-mono text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ej: 1-01-12345-6" value={formRnc} onChange={(e) => setFormRnc(e.target.value)} />
                {formErrors.rnc && <p id="cliente-rnc-error" className="text-xs text-danger">{formErrors.rnc}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="cliente-contacto" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">Persona de contacto (opcional)</label>
                <input type="text" id="cliente-contacto" maxLength={160} aria-invalid={Boolean(formErrors.contacto)} aria-describedby={formErrors.contacto ? 'cliente-contacto-error' : undefined} className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ej: María Pérez" value={formPersonaContacto} onChange={(e) => setFormPersonaContacto(e.target.value)} />
                {formErrors.contacto && <p id="cliente-contacto-error" className="text-xs text-danger">{formErrors.contacto}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="cliente-telefono" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Teléfono de contacto *
                </label>
                <input
                  type="tel"
                  id="cliente-telefono"
                  required
                  maxLength={40}
                  aria-invalid={Boolean(formErrors.telefono)}
                  aria-describedby={formErrors.telefono ? 'cliente-telefono-error' : undefined}
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                  placeholder="Ej: 809 555 1234"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                />
                {formErrors.telefono && <p id="cliente-telefono-error" className="text-xs text-danger">{formErrors.telefono}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="cliente-correo" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Correo electrónico (opcional)
                </label>
                <input
                  type="email"
                  id="cliente-correo"
                  maxLength={254}
                  aria-invalid={Boolean(formErrors.correo)}
                  aria-describedby={formErrors.correo ? 'cliente-correo-error' : undefined}
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: mperez@gmail.com"
                  value={formCorreo}
                  onChange={(e) => setFormCorreo(e.target.value)}
                />
                {formErrors.correo && <p id="cliente-correo-error" className="text-xs text-danger">{formErrors.correo}</p>}
              </div>

              <div className="space-y-1">
                <label htmlFor="cliente-direccion" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Dirección (opcional)
                </label>
                <input
                  type="text"
                  id="cliente-direccion"
                  maxLength={500}
                  aria-invalid={Boolean(formErrors.direccion)}
                  aria-describedby={formErrors.direccion ? 'cliente-direccion-error' : undefined}
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: Av. Winston Churchill 90, Santo Domingo"
                  value={formDireccion}
                  onChange={(e) => setFormDireccion(e.target.value)}
                />
                {formErrors.direccion && <p id="cliente-direccion-error" className="text-xs text-danger">{formErrors.direccion}</p>}
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-txt-secondary hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors"
                >
                  {editingClient ? 'Guardar cambios' : 'Guardar cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
