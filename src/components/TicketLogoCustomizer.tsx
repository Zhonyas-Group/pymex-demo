import React, { useId, useState } from 'react';
import { ImagePlus, RotateCcw, Trash2 } from 'lucide-react';

interface TicketLogoCustomizerProps {
  logoSrc?: string;
  logoEmpresaSrc?: string | null;
  disabled?: boolean;
  onLogoChange: (logoSrc?: string) => void;
}

const MAX_LOGO_SIZE = 5 * 1024 * 1024;

function leerComoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/** Personaliza el logo de una sola impresión, sin modificar el logo guardado de la empresa. */
export default function TicketLogoCustomizer({
  logoSrc,
  logoEmpresaSrc,
  disabled = false,
  onLogoChange,
}: TicketLogoCustomizerProps) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);
  const usaLogoPersonalizado = Boolean(logoSrc && logoSrc !== logoEmpresaSrc);

  const handleLogoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen válido.');
      return;
    }
    if (file.size > MAX_LOGO_SIZE) {
      setError('El logo debe pesar 5 MB o menos.');
      return;
    }

    try {
      onLogoChange(await leerComoDataUrl(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el logo.');
    }
  };

  return (
    <div className="space-y-2" aria-label="Personalización del logo del ticket">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto text-xs font-semibold text-txt-primary">
          Logo del ticket
          <span className="ml-1 font-normal text-txt-secondary">
            {logoSrc ? (usaLogoPersonalizado ? '(personalizado)' : '(de la empresa)') : '(sin logo)'}
          </span>
        </span>

        <label
          htmlFor={inputId}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/5 ${disabled ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
        >
          <ImagePlus className="h-3.5 w-3.5" />
          {logoSrc ? 'Cambiar' : 'Agregar logo'}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="sr-only"
          onChange={handleLogoChange}
          disabled={disabled}
        />

        {usaLogoPersonalizado && logoEmpresaSrc && (
          <button
            type="button"
            onClick={() => onLogoChange(logoEmpresaSrc)}
            disabled={disabled}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-txt-primary transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restaurar
          </button>
        )}

        {logoSrc && (
          <button
            type="button"
            onClick={() => onLogoChange(undefined)}
            disabled={disabled}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-danger transition-colors hover:bg-rose-50 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" /> Quitar
          </button>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-txt-secondary">
        Este cambio solo se aplica a este ticket. El logo guardado de la empresa no se modifica.
      </p>
      {error && <p className="text-[11px] font-medium text-danger" role="alert">{error}</p>}
    </div>
  );
}
