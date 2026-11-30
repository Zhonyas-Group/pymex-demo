/** Devuelve YYYY-MM-DD usando la zona horaria local del navegador. */
export function fechaLocalISO(fecha = new Date()): string {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Convierte una fecha comercial sin hora a medianoche local. */
export function parsearFechaLocal(valor: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
  if (!match) return new Date(valor);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}
