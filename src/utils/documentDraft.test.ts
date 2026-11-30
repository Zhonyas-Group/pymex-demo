import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import type { PerfilUsuario } from '../types';
import {
  commercialDocumentDraftKey,
  hasMeaningfulCommercialDraft,
  loadCommercialDocumentDraft,
  removeCommercialDocumentDraft,
  revalidateCommercialDraftLines,
  saveCommercialDocumentDraft,
  type CommercialDocumentDraftData,
} from './documentDraft';

const values = new Map<string, string>();
const sessionStorage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); },
  removeItem: (key: string) => { values.delete(key); },
};

Object.defineProperty(globalThis, 'window', {
  configurable: true,
  value: { sessionStorage },
});

const perfil = (email: string, empresaId: number, sucursalActivaId: number): PerfilUsuario => ({
  email,
  empresaId,
  empresaNombre: 'Empresa',
  empresaLogoUrl: null,
  empresaTema: null,
  rol: 'dueño',
  permisos: [],
  esSuperAdmin: false,
  sucursalActivaId,
});

const emptyDraft = (): CommercialDocumentDraftData => ({
  nombre: '',
  telefono: '',
  fecha: new Date().toLocaleDateString('en-CA'),
  observaciones: '',
  fechaVencimiento: '',
  condicionesPago: 'Contado',
  aplicaItbis: false,
  lineas: [],
});

beforeEach(() => values.clear());

describe('borradores de documentos comerciales', () => {
  test('aísla cada documento por usuario, empresa, sucursal y tipo', () => {
    const base = commercialDocumentDraftKey('cotizacion', perfil('uno@test.invalid', 1, 10));
    assert.ok(base);
    assert.notEqual(base, commercialDocumentDraftKey('factura', perfil('uno@test.invalid', 1, 10)));
    assert.notEqual(base, commercialDocumentDraftKey('cotizacion', perfil('dos@test.invalid', 1, 10)));
    assert.notEqual(base, commercialDocumentDraftKey('cotizacion', perfil('uno@test.invalid', 2, 10)));
    assert.notEqual(base, commercialDocumentDraftKey('cotizacion', perfil('uno@test.invalid', 1, 11)));
  });

  test('no guarda formularios vacíos y recupera los que tienen trabajo', () => {
    const key = commercialDocumentDraftKey('cotizacion', perfil('uno@test.invalid', 1, 10));
    const draft = emptyDraft();
    assert.equal(hasMeaningfulCommercialDraft(draft), false);
    saveCommercialDocumentDraft(key, draft);
    assert.equal(loadCommercialDocumentDraft(key), null);

    draft.nombre = 'Cliente pendiente';
    draft.lineas.push({ productoId: 7, cantidad: '2', precioUnitario: '125', descripcionLinea: 'Instalación' });
    saveCommercialDocumentDraft(key, draft);
    const recovered = loadCommercialDocumentDraft(key);
    assert.equal(recovered?.data.nombre, 'Cliente pendiente');
    assert.deepEqual(recovered?.data.lineas, draft.lineas);
  });

  test('descarta borradores explícitamente y elimina registros vencidos', () => {
    const key = commercialDocumentDraftKey('factura', perfil('uno@test.invalid', 1, 10));
    assert.ok(key);
    const draft = { ...emptyDraft(), observaciones: 'Pendiente de confirmar' };
    saveCommercialDocumentDraft(key, draft);
    removeCommercialDocumentDraft(key);
    assert.equal(loadCommercialDocumentDraft(key), null);

    sessionStorage.setItem(key, JSON.stringify({
      version: 1,
      savedAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
      data: draft,
    }));
    assert.equal(loadCommercialDocumentDraft(key), null);
    assert.equal(sessionStorage.getItem(key), null);
  });

  test('revalida líneas contra productos, stock, duplicados y precios actuales', () => {
    const product = {
      id: 7, codigo: 'P-0007', tipo: 'Producto' as const, nombre: 'Equipo', precio_venta: 200,
      costo_estimado: 0, costo_unitario: 100, cantidad_disponible: 3, stock_disponible: 3,
      stock_minimo: 0, estado: 'Activo' as const, empresa_id: 1, actualizado_en: new Date().toISOString(),
    };
    const inactive = { ...product, id: 8, codigo: 'P-0008', estado: 'Inactivo' as const };
    const result = revalidateCommercialDraftLines([
      { productoId: 7, cantidad: '8', precioUnitario: '50', descripcionLinea: 'A'.repeat(510) },
      { productoId: 7, cantidad: '1', precioUnitario: '150', descripcionLinea: 'Duplicado' },
      { productoId: 8, cantidad: '1', precioUnitario: '150', descripcionLinea: 'Inactivo' },
    ], [product, inactive], new Map([[7, 110]]));

    assert.equal(result.adjusted, 3);
    assert.deepEqual(result.lines.map(line => ({ ...line, descripcionLinea: line.descripcionLinea.length })), [{
      productoId: 7,
      cantidad: '3',
      precioUnitario: '110',
      descripcionLinea: 500,
    }]);
  });
});
