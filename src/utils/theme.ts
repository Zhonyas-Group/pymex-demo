import { TemaEmpresa } from '../types';

export const TEMA_PREDETERMINADO: TemaEmpresa = {
  primary: '#4F46E5',
  secondary: '#C7D2FE',
  background: '#F8FAFC',
};

export const PALETAS_EMPRESA: Array<{ nombre: string; tema: TemaEmpresa }> = [
  { nombre: 'Índigo', tema: TEMA_PREDETERMINADO },
  { nombre: 'Esmeralda', tema: { primary: '#059669', secondary: '#A7F3D0', background: '#F0FDF4' } },
  { nombre: 'Océano', tema: { primary: '#0284C7', secondary: '#BAE6FD', background: '#F0F9FF' } },
  { nombre: 'Naranja', tema: { primary: '#EA580C', secondary: '#FED7AA', background: '#FFF7ED' } },
];

const COLOR_HEX = /^#[0-9A-Fa-f]{6}$/;

export function temaEmpresaValido(tema: TemaEmpresa): boolean {
  return COLOR_HEX.test(tema.primary)
    && COLOR_HEX.test(tema.secondary)
    && COLOR_HEX.test(tema.background);
}

export function normalizarTemaEmpresa(tema?: TemaEmpresa | null): TemaEmpresa {
  if (!tema || !temaEmpresaValido(tema)) return { ...TEMA_PREDETERMINADO };
  return {
    primary: tema.primary.toUpperCase(),
    secondary: tema.secondary.toUpperCase(),
    background: tema.background.toUpperCase(),
  };
}

function oscurecer(color: string, porcentaje: number): string {
  const valor = color.replace('#', '');
  const factor = 1 - porcentaje;
  const canal = (inicio: number) => Math.round(parseInt(valor.slice(inicio, inicio + 2), 16) * factor)
    .toString(16)
    .padStart(2, '0');
  return `#${canal(0)}${canal(2)}${canal(4)}`.toUpperCase();
}

function rgbAHex(red: number, green: number, blue: number): string {
  return `#${[red, green, blue].map(canal => Math.max(0, Math.min(255, Math.round(canal))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function hexARgb(color: string): [number, number, number] {
  const valor = color.replace('#', '');
  return [0, 2, 4].map(inicio => parseInt(valor.slice(inicio, inicio + 2), 16)) as [number, number, number];
}

function mezclarConBlanco(color: string, cantidadBlanco: number): string {
  const [red, green, blue] = hexARgb(color);
  const mezcla = (canal: number) => canal * (1 - cantidadBlanco) + 255 * cantidadBlanco;
  return rgbAHex(mezcla(red), mezcla(green), mezcla(blue));
}

function prepararColorPrincipal(color: string): string {
  const [red, green, blue] = hexARgb(color);
  const maximo = Math.max(red, green, blue);
  const minimo = Math.min(red, green, blue);
  const luminosidad = (maximo + minimo) / 510;
  if (luminosidad <= 0.5) return color;
  const factor = 0.5 / luminosidad;
  return rgbAHex(red * factor, green * factor, blue * factor);
}

/** Extrae una paleta estable de los colores visibles de un logo. */
export async function crearTemaDesdeLogo(blob: Blob): Promise<TemaEmpresa> {
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 72;
    canvas.height = 72;
    const contexto = canvas.getContext('2d', { willReadFrequently: true });
    if (!contexto) throw new Error('No se pudo analizar el logo.');
    contexto.clearRect(0, 0, canvas.width, canvas.height);
    contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const pixeles = contexto.getImageData(0, 0, canvas.width, canvas.height).data;
    const grupos = new Map<string, { cantidad: number; saturacion: number; rgb: [number, number, number] }>();

    for (let indice = 0; indice < pixeles.length; indice += 4) {
      const alpha = pixeles[indice + 3];
      if (alpha < 100) continue;
      const red = pixeles[indice];
      const green = pixeles[indice + 1];
      const blue = pixeles[indice + 2];
      const maximo = Math.max(red, green, blue);
      const minimo = Math.min(red, green, blue);
      const luminosidad = (maximo + minimo) / 510;
      if (luminosidad > 0.94 || luminosidad < 0.06) continue;
      const saturacion = maximo === minimo ? 0 : (maximo - minimo) / (255 - Math.abs(maximo + minimo - 255));
      const cuantizar = (canal: number) => Math.min(255, Math.round(canal / 32) * 32);
      const rgb: [number, number, number] = [cuantizar(red), cuantizar(green), cuantizar(blue)];
      const clave = rgb.join('-');
      const actual = grupos.get(clave);
      if (actual) actual.cantidad += 1;
      else grupos.set(clave, { cantidad: 1, saturacion, rgb });
    }

    const candidatos = [...grupos.values()].sort((a, b) =>
      b.cantidad * (0.35 + b.saturacion) - a.cantidad * (0.35 + a.saturacion)
    );
    if (candidatos.length === 0) return { primary: '#475569', secondary: '#CBD5E1', background: '#F8FAFC' };

    const primero = candidatos[0].rgb;
    const distancia = (rgb: [number, number, number]) => Math.sqrt(rgb.reduce((total, canal, i) => total + (canal - primero[i]) ** 2, 0));
    const segundo = candidatos.find(candidato => distancia(candidato.rgb) > 85)?.rgb ?? primero;
    const primary = prepararColorPrincipal(rgbAHex(...primero));
    const secundarioBase = rgbAHex(...segundo);
    return {
      primary,
      secondary: mezclarConBlanco(secundarioBase, 0.68),
      background: mezclarConBlanco(primary, 0.94),
    };
  } finally {
    bitmap.close();
  }
}

/** Aplica la marca de la empresa a las variables que consumen las utilidades Tailwind. */
export function aplicarTemaEmpresa(tema?: TemaEmpresa | null): void {
  if (typeof document === 'undefined') return;
  const activo = normalizarTemaEmpresa(tema);
  const root = document.documentElement;
  root.style.setProperty('--color-primary', activo.primary);
  root.style.setProperty('--color-primary-dark', oscurecer(activo.primary, 0.24));
  root.style.setProperty('--color-secondary', activo.secondary);
  root.style.setProperty('--color-secondary-dark', oscurecer(activo.secondary, 0.48));
  root.style.setProperty('--color-bg-app', activo.background);
  // Compatibilidad con componentes históricos que todavía usan alias purple.
  root.style.setProperty('--color-purple-100', activo.secondary);
  root.style.setProperty('--color-purple-200', activo.secondary);
  root.style.setProperty('--color-purple-600', activo.primary);
  root.style.setProperty('--color-purple-800', oscurecer(activo.primary, 0.24));
}

export function temasIguales(a: TemaEmpresa, b: TemaEmpresa): boolean {
  return a.primary.toUpperCase() === b.primary.toUpperCase()
    && a.secondary.toUpperCase() === b.secondary.toUpperCase()
    && a.background.toUpperCase() === b.background.toUpperCase();
}
