/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Truck, UserPlus, Phone, Mail, MapPin, AlertTriangle, Building } from 'lucide-react';
import { Proveedor, Entrada } from '../types';
import { StorageManager } from '../data';
import { useConfirm } from '../components/ConfirmDialog';
import DataTable, { ColumnDef } from '../components/DataTable';
import { useModalDialog } from '../hooks/useModalDialog';

interface ProveedoresViewProps {
  id?: string;
  proveedores: Proveedor[];
  entradas: Entrada[];
  onRefreshData: () => void;
  puede: (permiso: string) => boolean;
}

export default function ProveedoresView({
  id,
  proveedores,
  entradas,
  onRefreshData,
  puede
}: ProveedoresViewProps) {
  // Diálogo de confirmación propio (reemplaza window.confirm).
  const { confirm, confirmDialog } = useConfirm();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Proveedor | null>(null);

  // Form State
  const [formNombre, setFormNombre] = useState('');
  const [formEmpresa, setFormEmpresa] = useState('');
  const [formTelefono, setFormTelefono] = useState('');
  const [formCorreo, setFormCorreo] = useState('');
  const [formDireccion, setFormDireccion] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const closeModal = () => { if (!saving) setIsModalOpen(false); };
  const { dialogRef } = useModalDialog(closeModal, isModalOpen, !saving);

  const handleOpenCreate = () => {
    setEditingProvider(null);
    setFormNombre('');
    setFormEmpresa('');
    setFormTelefono('');
    setFormCorreo('');
    setFormDireccion('');
    setFormError(null);
    setDeleteError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prov: Proveedor) => {
    setEditingProvider(prov);
    setFormNombre(prov.nombre);
    setFormEmpresa(prov.empresa);
    setFormTelefono(prov.telefono);
    setFormCorreo(prov.correo || '');
    setFormDireccion(prov.direccion || '');
    setFormError(null);
    setDeleteError(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formNombre.trim() || !formEmpresa.trim() || !formTelefono.trim()) {
      setFormError('El nombre, la empresa y el teléfono de contacto son obligatorios.');
      return;
    }

    // Email RFC 5322 validation if entered
    if (formCorreo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formCorreo.trim())) {
      setFormError('El formato de correo electrónico ingresado no es válido.');
      return;
    }

    const providerData = {
      nombre: formNombre.trim(),
      empresa: formEmpresa.trim(),
      telefono: formTelefono.trim(),
      correo: formCorreo.trim() || undefined,
      direccion: formDireccion.trim() || undefined
    };

    setSaving(true);
    try {
      if (editingProvider) {
        await StorageManager.updateProvider({
          ...editingProvider,
          ...providerData
        });
      } else {
        await StorageManager.saveProvider(providerData);
      }
    } catch (err) {
      setFormError('No se pudo guardar el proveedor. Revisa tu conexión e inténtalo de nuevo.');
      setSaving(false);
      return;
    }

    setSaving(false);
    setIsModalOpen(false);
    onRefreshData();
  };

  const handleDelete = async (prov: Proveedor) => {
    setDeleteError(null);

    // Business rule check: Supplier linked to any entries
    const hasEntries = entradas.some(e => e.proveedor_id === prov.id);
    if (hasEntries) {
      setDeleteError(`No es posible eliminar a "${prov.empresa}". Este proveedor registra transacciones de entrada física en el historial de reabastecimiento.`);
      return;
    }

    const ok = await confirm({
      title: 'Eliminar proveedor',
      message: (
        <>¿Seguro que deseas eliminar al proveedor <strong className="text-txt-primary">"{prov.empresa}"</strong> del directorio logístico? Esta acción no se puede deshacer.</>
      ),
      confirmLabel: 'Eliminar',
      tone: 'danger',
    });
    if (!ok) return;

    let success = false;
    try {
      success = await StorageManager.deleteProvider(prov.id);
    } catch (err) {
      success = false;
    }
    if (success) {
      onRefreshData();
    } else {
      setDeleteError('Ocurrió un error al intentar borrar el registro del proveedor.');
    }
  };

  // Columns definition
  const columns: ColumnDef<Proveedor>[] = [
    {
      key: 'id',
      label: 'ID',
      render: (row) => <span className="font-mono text-xs text-txt-secondary">#PV-{row.id}</span>,
      sortable: true
    },
    {
      key: 'empresa',
      label: 'Empresa',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-secondary/10 text-secondary-dark rounded-lg">
            <Building className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-txt-primary block">{row.empresa}</span>
            <span className="text-xs text-txt-secondary">{row.nombre}</span>
          </div>
        </div>
      ),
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
      label: 'Sede / Dirección Física',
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
    <div id={id || 'proveedores-view'} className="space-y-6">
      {confirmDialog}
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Proveedores</h1>
          <p className="text-xs text-txt-secondary">
            Registro logístico de fuentes de abastecimiento asociadas a los costes de entrada.
          </p>
        </div>
        {puede('proveedores.crear') && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-md transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" /> Registrar proveedor
          </button>
        )}
      </div>

      {deleteError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex gap-3 animate-shake">
          <AlertTriangle className="w-5 h-5 shrink-0 text-danger" />
          <p className="font-medium leading-relaxed">{deleteError}</p>
        </div>
      )}

      {/* Main Table */}
      <DataTable
        columnas={columns}
        filas={proveedores}
        paginacionConfig={{ pageSize: 8 }}
        onEdit={puede('proveedores.editar') ? handleOpenEdit : undefined}
        onDelete={puede('proveedores.eliminar') ? handleDelete : undefined}
        emptyMessage="No hay proveedores logísticos registrados en el sistema."
        cardGridClassName="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-gray-50/40"
        renderCard={(row) => (
          <div>
            <div className="mb-2 flex items-center gap-2.5">
              <div className="shrink-0 rounded-lg bg-secondary/10 p-1.5 text-secondary-dark">
                <Building className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <span className="block truncate font-bold text-txt-primary">{row.empresa}</span>
                <span className="block truncate text-xs text-txt-secondary">{row.nombre}</span>
              </div>
            </div>
            <div className="space-y-1">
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-start sm:items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="provider-dialog-title" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <div ref={dialogRef} className="my-3 bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-100 flex flex-col max-h-[calc(100dvh-1.5rem)] sm:my-0 sm:max-h-[calc(100dvh-2rem)] overflow-hidden">
            <div className="shrink-0 px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-2xl">
              <h2 id="provider-dialog-title" className="text-base font-bold text-txt-primary">
                {editingProvider ? `Editar proveedor: ${editingProvider.empresa}` : 'Nuevo proveedor'}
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

            <form onSubmit={handleSave} className="min-h-0 p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
              {formError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-lg text-xs flex gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-danger" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="proveedor-empresa" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Empresa *
                </label>
                <input
                  type="text"
                  id="proveedor-empresa"
                  autoFocus
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: Distribuidora Central SRL"
                  value={formEmpresa}
                  onChange={(e) => setFormEmpresa(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="proveedor-contacto" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Persona de contacto *
                </label>
                <input
                  type="text"
                  id="proveedor-contacto"
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: Carlos Mendoza"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="proveedor-telefono" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Teléfono de contacto *
                </label>
                <input
                  type="tel"
                  id="proveedor-telefono"
                  required
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono"
                  placeholder="Ej: 809 555 6789"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="proveedor-correo" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Correo electrónico (opcional)
                </label>
                <input
                  type="email"
                  id="proveedor-correo"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: contacto@distribuidoracentral.com"
                  value={formCorreo}
                  onChange={(e) => setFormCorreo(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="proveedor-direccion" className="text-xs font-semibold text-txt-secondary uppercase tracking-wider block">
                  Dirección (opcional)
                </label>
                <input
                  type="text"
                  id="proveedor-direccion"
                  className="block w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-txt-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Ej: Zona Industrial de Herrera, Santo Domingo Oeste"
                  value={formDireccion}
                  onChange={(e) => setFormDireccion(e.target.value)}
                />
              </div>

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
                  className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg text-sm font-semibold shadow transition-colors disabled:opacity-60"
                >
                  {saving ? 'Guardando…' : editingProvider ? 'Guardar cambios' : 'Guardar proveedor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
