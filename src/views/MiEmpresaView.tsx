import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Building2, Check, ImageIcon, LoaderCircle, Palette, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { Cliente, DatosEmpresa, PerfilUsuario, TemaEmpresa } from '../types';
import { StorageManager } from '../data';
import PrivacidadSoportePanel from '../components/PrivacidadSoportePanel';
import { comprimirImagen, uploadLogoEmpresa } from '../utils/storage';
import {
  normalizarTemaEmpresa,
  PALETAS_EMPRESA,
  TEMA_PREDETERMINADO,
  crearTemaDesdeLogo,
  temaEmpresaValido,
  temasIguales,
} from '../utils/theme';

interface MiEmpresaViewProps {
  id?: string;
  perfil: PerfilUsuario;
  clientes?: Cliente[];
  /** Refresca el perfil para aplicar la identidad visual guardada de inmediato. */
  onConfiguracionActualizada: () => void | Promise<void>;
  onTemaLocalActualizado?: (tema: TemaEmpresa | null) => void;
  onLogoLocalActualizado?: (logoUrl: string | null) => void;
}

type CampoTema = keyof TemaEmpresa;
type FormularioEmpresa = Omit<DatosEmpresa, 'mostrar_direccion_documentos'> & { mostrar_direccion_documentos: boolean };

const datosEmpresaIniciales = (perfil: PerfilUsuario): FormularioEmpresa => ({
  nombre: perfil.empresaDatos?.nombre || perfil.empresaNombre || '',
  razon_social: perfil.empresaDatos?.razon_social || '',
  rnc: perfil.empresaDatos?.rnc || '',
  direccion: perfil.empresaDatos?.direccion || '',
  telefono: perfil.empresaDatos?.telefono || '',
  whatsapp: perfil.empresaDatos?.whatsapp || '',
  correo: perfil.empresaDatos?.correo || '',
  sitio_web: perfil.empresaDatos?.sitio_web || '',
  instagram: perfil.empresaDatos?.instagram || '',
  facebook: perfil.empresaDatos?.facebook || '',
  mensaje_documentos: perfil.empresaDatos?.mensaje_documentos || '',
  mostrar_direccion_documentos: perfil.empresaDatos?.mostrar_direccion_documentos ?? false,
});

const CAMPOS_TEMA: Array<{ clave: CampoTema; etiqueta: string; ayuda: string }> = [
  { clave: 'primary', etiqueta: 'Color principal', ayuda: 'Botones, enlaces y elementos activos.' },
  { clave: 'secondary', etiqueta: 'Color secundario', ayuda: 'Detalles suaves, etiquetas y fondos de apoyo.' },
  { clave: 'background', etiqueta: 'Fondo de la aplicación', ayuda: 'Color base detrás de las tarjetas.' },
];

function leerBlobComoDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el logo seleccionado.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
}

export default function MiEmpresaView({
  id,
  perfil,
  clientes = [],
  onConfiguracionActualizada,
  onTemaLocalActualizado,
  onLogoLocalActualizado,
}: MiEmpresaViewProps) {
  const temaGuardado = useMemo(
    () => normalizarTemaEmpresa(perfil.empresaTema),
    [perfil.empresaTema?.primary, perfil.empresaTema?.secondary, perfil.empresaTema?.background]
  );
  const [tema, setTema] = useState<TemaEmpresa>(temaGuardado);
  const [datosEmpresa, setDatosEmpresa] = useState<FormularioEmpresa>(() => datosEmpresaIniciales(perfil));
  const [guardandoDatos, setGuardandoDatos] = useState(false);
  const [subiendoLogo, setSubiendoLogo] = useState(false);
  const [guardandoTema, setGuardandoTema] = useState(false);
  const [temaDesdeLogo, setTemaDesdeLogo] = useState<TemaEmpresa | null>(null);
  const [analizandoLogo, setAnalizandoLogo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [logoConError, setLogoConError] = useState<string | null>(null);

  useEffect(() => {
    setTema(temaGuardado);
  }, [temaGuardado.primary, temaGuardado.secondary, temaGuardado.background]);

  useEffect(() => {
    setDatosEmpresa(datosEmpresaIniciales(perfil));
  }, [perfil.empresaDatos, perfil.empresaNombre]);

  useEffect(() => {
    if (!perfil.empresaLogoUrl) {
      setTemaDesdeLogo(null);
      return;
    }
    let activo = true;
    setAnalizandoLogo(true);
    fetch(perfil.empresaLogoUrl)
      .then(respuesta => {
        if (!respuesta.ok) throw new Error('Logo no disponible');
        return respuesta.blob();
      })
      .then(crearTemaDesdeLogo)
      .then(sugerencia => {
        if (activo) setTemaDesdeLogo(sugerencia);
      })
      .catch(() => {
        if (activo) setTemaDesdeLogo(null);
      })
      .finally(() => {
        if (activo) setAnalizandoLogo(false);
      });
    return () => {
      activo = false;
    };
  }, [perfil.empresaLogoUrl]);

  const temaValido = temaEmpresaValido(tema);
  const tieneCambios = temaValido && !temasIguales(tema, temaGuardado);

  const handleLogoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || (!perfil.empresaId && !onLogoLocalActualizado)) return;

    setError(null);
    setMensaje(null);
    setSubiendoLogo(true);
    try {
      const blob = await comprimirImagen(file, { preservarTransparencia: true });
      const sugerencia = await crearTemaDesdeLogo(blob).catch(() => null);
      setTemaDesdeLogo(sugerencia);
      if (sugerencia) setTema(sugerencia);
      if (perfil.empresaId) {
        const url = await uploadLogoEmpresa(blob, perfil.empresaId);
        await StorageManager.actualizarLogoEmpresa(perfil.empresaId, url);
        await onConfiguracionActualizada();
      } else {
        onLogoLocalActualizado?.(await leerBlobComoDataUrl(blob));
      }
      setMensaje(sugerencia
        ? 'Logo actualizado. También preparamos una paleta basada en sus colores; puedes guardarla abajo.'
        : 'Logo actualizado correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el logo.');
    } finally {
      setSubiendoLogo(false);
    }
  };

  const handleQuitarLogo = async () => {
    if (!perfil.empresaLogoUrl || (!perfil.empresaId && !onLogoLocalActualizado)) return;
    setError(null);
    setMensaje(null);
    setSubiendoLogo(true);
    try {
      if (perfil.empresaId) {
        await StorageManager.actualizarLogoEmpresa(perfil.empresaId, null);
        await onConfiguracionActualizada();
      } else {
        onLogoLocalActualizado?.(null);
      }
      setTemaDesdeLogo(null);
      setMensaje('Logo eliminado de la identidad de la empresa.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo quitar el logo.');
    } finally {
      setSubiendoLogo(false);
    }
  };

  const actualizarColor = (campo: CampoTema, valor: string) => {
    setError(null);
    setMensaje(null);
    setTema(actual => ({ ...actual, [campo]: valor.toUpperCase() }));
  };

  const handleGuardarTema = async () => {
    if ((!perfil.empresaId && !onTemaLocalActualizado) || !temaValido || !tieneCambios) return;
    setError(null);
    setMensaje(null);
    setGuardandoTema(true);
    try {
      const normalizado = normalizarTemaEmpresa(tema);
      const temaParaGuardar = temasIguales(normalizado, TEMA_PREDETERMINADO) ? null : normalizado;
      if (perfil.empresaId) {
        await StorageManager.actualizarTemaEmpresa(perfil.empresaId, temaParaGuardar);
        await onConfiguracionActualizada();
      } else {
        onTemaLocalActualizado?.(temaParaGuardar);
      }
      setMensaje('Paleta guardada y aplicada a toda la empresa.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la paleta.');
    } finally {
      setGuardandoTema(false);
    }
  };

  const handleGuardarDatos = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!perfil.empresaId) return;
    setError(null);
    setMensaje(null);
    setGuardandoDatos(true);
    try {
      await StorageManager.actualizarDatosEmpresa(perfil.empresaId, datosEmpresa);
      await onConfiguracionActualizada();
      setMensaje('Datos de la empresa actualizados correctamente.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron guardar los datos de la empresa.');
    } finally {
      setGuardandoDatos(false);
    }
  };

  const actualizarDato = (campo: keyof FormularioEmpresa, valor: string | boolean) => {
    setDatosEmpresa(actual => ({ ...actual, [campo]: valor }));
    setError(null);
    setMensaje(null);
  };

  return (
    <div id={id || 'mi-empresa-view'} className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Palette className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-txt-primary">Configuración</h1>
          <p className="text-sm text-txt-secondary">Personaliza la identidad visual de {perfil.empresaNombre || 'tu empresa'}.</p>
        </div>
      </div>

      {error && (
        <div className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <span>{error}</span>
        </div>
      )}
      {mensaje && (
        <div className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800" role="status">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
          <span>{mensaje}</span>
        </div>
      )}
      {!perfil.empresaId && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs leading-relaxed text-blue-800">
          Estás usando el modo administrativo local. Puedes probar el logo y los colores durante esta sesión; una empresa real los guardará para todos sus usuarios.
        </div>
      )}

      {perfil.empresaId && (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="config-company-title">
          <div className="mb-5">
            <h2 id="config-company-title" className="text-base font-bold text-txt-primary">Datos de la empresa</h2>
            <p className="mt-1 text-xs text-txt-secondary">Completa la identidad fiscal y los medios de contacto que usarán tus documentos y catálogo.</p>
          </div>
          <form onSubmit={handleGuardarDatos} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-txt-primary">
                Nombre comercial <span className="text-danger">*</span>
                <input required minLength={2} maxLength={160} value={datosEmpresa.nombre} onChange={e => actualizarDato('nombre', e.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                Razón social
                <input minLength={2} maxLength={160} value={datosEmpresa.razon_social || ''} onChange={e => actualizarDato('razon_social', e.target.value)} placeholder="Nombre legal registrado" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                RNC o cédula
                <input inputMode="numeric" maxLength={30} value={datosEmpresa.rnc || ''} onChange={e => actualizarDato('rnc', e.target.value)} placeholder="9 u 11 dígitos" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                Correo
                <input type="email" maxLength={254} value={datosEmpresa.correo || ''} onChange={e => actualizarDato('correo', e.target.value)} placeholder="ventas@empresa.com" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                Teléfono
                <input type="tel" maxLength={40} value={datosEmpresa.telefono || ''} onChange={e => actualizarDato('telefono', e.target.value)} placeholder="809-555-0100" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                WhatsApp
                <input type="tel" maxLength={40} value={datosEmpresa.whatsapp || ''} onChange={e => actualizarDato('whatsapp', e.target.value)} placeholder="809-555-0100" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary sm:col-span-2">
                Dirección
                <textarea maxLength={500} rows={2} value={datosEmpresa.direccion || ''} onChange={e => actualizarDato('direccion', e.target.value)} className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                Sitio web
                <input type="url" maxLength={300} value={datosEmpresa.sitio_web || ''} onChange={e => actualizarDato('sitio_web', e.target.value)} placeholder="https://empresa.com" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                Instagram
                <input maxLength={200} value={datosEmpresa.instagram || ''} onChange={e => actualizarDato('instagram', e.target.value)} placeholder="@tuempresa" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary">
                Facebook
                <input maxLength={200} value={datosEmpresa.facebook || ''} onChange={e => actualizarDato('facebook', e.target.value)} placeholder="Tu empresa" className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
              <label className="text-xs font-semibold text-txt-primary sm:col-span-2">
                Mensaje para documentos
                <textarea maxLength={300} rows={2} value={datosEmpresa.mensaje_documentos || ''} onChange={e => actualizarDato('mensaje_documentos', e.target.value)} placeholder="Gracias por preferirnos." className="mt-1.5 w-full resize-y rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" />
              </label>
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 text-xs text-txt-secondary">
              <input type="checkbox" checked={datosEmpresa.mostrar_direccion_documentos} onChange={e => actualizarDato('mostrar_direccion_documentos', e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
              <span><strong className="block text-txt-primary">Mostrar dirección en documentos</strong>Incluye la dirección en facturas, cotizaciones y tickets. El catálogo público la muestra siempre que esté registrada.</span>
            </label>
            <div className="flex justify-end border-t border-gray-100 pt-4">
              <button type="submit" disabled={guardandoDatos} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-60 sm:w-auto">
                <Save className="h-4 w-4" /> {guardandoDatos ? 'Guardando…' : 'Guardar datos'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="config-logo-title">
        <div className="mb-5">
          <h2 id="config-logo-title" className="text-base font-bold text-txt-primary">Logo de la empresa</h2>
          <p className="mt-1 text-xs text-txt-secondary">Aparece en la navegación, cotizaciones, facturas y tickets.</p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[1.4rem] border border-gray-200 bg-white p-2 shadow-sm ring-1 ring-black/5">
            {perfil.empresaLogoUrl && perfil.empresaLogoUrl !== logoConError ? (
              <img
                src={perfil.empresaLogoUrl}
                alt={`Logo de ${perfil.empresaNombre ?? 'la empresa'}`}
                onError={() => setLogoConError(perfil.empresaLogoUrl!)}
                className="h-full w-full rounded-2xl object-contain"
              />
            ) : (
              <Building2 className="h-9 w-9 text-txt-secondary" />
            )}
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <label className={`inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark ${subiendoLogo ? 'pointer-events-none opacity-60' : 'cursor-pointer'}`}>
                <Upload className="h-4 w-4" />
                {subiendoLogo ? 'Procesando…' : perfil.empresaLogoUrl ? 'Cambiar logo' : 'Subir logo'}
                <input type="file" accept="image/*" className="sr-only" onChange={handleLogoChange} disabled={subiendoLogo} />
              </label>
              {perfil.empresaLogoUrl && (
                <button
                  type="button"
                  onClick={handleQuitarLogo}
                  disabled={subiendoLogo}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-xs font-semibold text-danger transition-colors hover:bg-rose-50 disabled:opacity-60"
                >
                  <Trash2 className="h-4 w-4" /> Quitar
                </button>
              )}
            </div>
            <p className="text-[11px] leading-relaxed text-txt-secondary">Usa una imagen cuadrada o horizontal, preferiblemente PNG o JPG con buena resolución.</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="config-theme-title">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="config-theme-title" className="text-base font-bold text-txt-primary">Paleta de colores</h2>
            <p className="mt-1 text-xs text-txt-secondary">Elige una combinación rápida o crea una que coincida con tu marca.</p>
          </div>
          <button
            type="button"
            onClick={() => setTema({ ...TEMA_PREDETERMINADO })}
            disabled={guardandoTema}
            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-txt-secondary transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restaurar predeterminada
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <button
            type="button"
            onClick={() => temaDesdeLogo && setTema({ ...temaDesdeLogo })}
            disabled={!temaDesdeLogo || analizandoLogo}
            className={`rounded-xl border p-2.5 text-left transition-all ${temaDesdeLogo && temasIguales(tema, temaDesdeLogo) ? 'border-primary ring-2 ring-primary/15' : 'border-gray-200 hover:border-gray-300'} disabled:cursor-not-allowed disabled:opacity-60`}
            aria-pressed={Boolean(temaDesdeLogo && temasIguales(tema, temaDesdeLogo))}
          >
            {temaDesdeLogo ? (
              <span className="mb-2 flex h-8 overflow-hidden rounded-lg border border-black/5">
                <span className="flex-1" style={{ backgroundColor: temaDesdeLogo.primary }} />
                <span className="flex-1" style={{ backgroundColor: temaDesdeLogo.secondary }} />
                <span className="flex-1" style={{ backgroundColor: temaDesdeLogo.background }} />
              </span>
            ) : (
              <span className="mb-2 flex h-8 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-txt-secondary">
                {analizandoLogo ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
              </span>
            )}
            <span className="flex items-center justify-between text-[11px] font-semibold text-txt-primary">
              {analizandoLogo ? 'Analizando…' : 'Desde tu logo'}
              {temaDesdeLogo && temasIguales(tema, temaDesdeLogo) && <Check className="h-3.5 w-3.5 text-primary" />}
            </span>
          </button>

          {PALETAS_EMPRESA.map(paleta => {
            const seleccionada = temasIguales(tema, paleta.tema);
            return (
              <button
                key={paleta.nombre}
                type="button"
                onClick={() => setTema({ ...paleta.tema })}
                className={`rounded-xl border p-2.5 text-left transition-all ${seleccionada ? 'border-primary ring-2 ring-primary/15' : 'border-gray-200 hover:border-gray-300'}`}
                aria-pressed={seleccionada}
              >
                <span className="mb-2 flex h-8 overflow-hidden rounded-lg border border-black/5">
                  <span className="flex-1" style={{ backgroundColor: paleta.tema.primary }} />
                  <span className="flex-1" style={{ backgroundColor: paleta.tema.secondary }} />
                  <span className="flex-1" style={{ backgroundColor: paleta.tema.background }} />
                </span>
                <span className="flex items-center justify-between text-[11px] font-semibold text-txt-primary">
                  {paleta.nombre}
                  {seleccionada && <Check className="h-3.5 w-3.5 text-primary" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
          <div className="space-y-3">
            {CAMPOS_TEMA.map(campo => (
              <div key={campo.clave} className="rounded-xl border border-gray-100 bg-gray-50/70 p-3">
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={/^#[0-9A-Fa-f]{6}$/.test(tema[campo.clave]) ? tema[campo.clave] : '#000000'}
                    onChange={event => actualizarColor(campo.clave, event.target.value)}
                    className="h-10 w-12 cursor-pointer rounded-lg border border-gray-200 bg-white p-1"
                    aria-label={`Seleccionar ${campo.etiqueta.toLowerCase()}`}
                  />
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`tema-${campo.clave}`} className="block text-xs font-semibold text-txt-primary">{campo.etiqueta}</label>
                    <p className="text-[11px] text-txt-secondary">{campo.ayuda}</p>
                  </div>
                  <input
                    id={`tema-${campo.clave}`}
                    type="text"
                    value={tema[campo.clave]}
                    onChange={event => actualizarColor(campo.clave, event.target.value)}
                    maxLength={7}
                    className="w-24 rounded-lg border border-gray-200 bg-white px-2.5 py-2 font-mono text-xs uppercase text-txt-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                    aria-invalid={!/^#[0-9A-Fa-f]{6}$/.test(tema[campo.clave])}
                  />
                </div>
              </div>
            ))}
            {!temaValido && <p className="text-xs font-medium text-danger">Cada color debe usar el formato hexadecimal #RRGGBB.</p>}
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200" style={{ backgroundColor: tema.background }}>
            <div className="flex items-center gap-2 px-4 py-3 text-white" style={{ backgroundColor: tema.primary }}>
              <span className="h-7 w-7 rounded-lg bg-white/20" />
              <span className="text-sm font-bold">Vista previa</span>
            </div>
            <div className="space-y-3 p-4">
              <div className="rounded-xl bg-white p-4 shadow-sm">
                <span className="inline-flex rounded-full px-2 py-1 text-[11px] font-semibold" style={{ backgroundColor: tema.secondary, color: tema.primary }}>Tu empresa</span>
                <p className="mt-3 text-sm font-bold text-slate-800">Panel personalizado</p>
                <p className="mt-1 text-[11px] text-slate-500">Así se combinarán los colores principales dentro del sistema.</p>
                <button type="button" tabIndex={-1} className="mt-4 rounded-lg px-3 py-2 text-xs font-semibold text-white" style={{ backgroundColor: tema.primary }}>Botón principal</button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-end">
          <p className="mr-auto text-[11px] text-txt-secondary">Los colores se aplicarán a todos los usuarios de esta empresa.</p>
          <button
            type="button"
            onClick={handleGuardarTema}
            disabled={!tieneCambios || guardandoTema}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save className="h-4 w-4" /> {guardandoTema ? 'Guardando…' : 'Guardar paleta'}
          </button>
        </div>
      </section>
      {perfil.empresaId && (
        <PrivacidadSoportePanel empresaId={perfil.empresaId} empresaNombre={perfil.empresaNombre || 'tu empresa'} clientes={clientes} esDueno={perfil.rol === 'dueño'} />
      )}
    </div>
  );
}
