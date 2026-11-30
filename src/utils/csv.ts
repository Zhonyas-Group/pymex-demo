/**
 * Parser CSV mínimo (RFC4180): comillas, comas dentro de comillas, comillas
 * escapadas (""), saltos de línea \r\n o \n, y BOM inicial de Excel. Sin
 * librería externa — simétrico a como ReportesView.tsx::handleExportCSV ya
 * construye CSV a mano para exportar.
 */
export function parseCsv(texto: string): string[][] {
  const limpio = texto.charCodeAt(0) === 0xfeff ? texto.slice(1) : texto;
  const filas: string[][] = [];
  let fila: string[] = [];
  let celda = '';
  let entreComillas = false;

  for (let i = 0; i < limpio.length; i++) {
    const c = limpio[i];

    if (entreComillas) {
      if (c === '"') {
        if (limpio[i + 1] === '"') {
          celda += '"';
          i++;
        } else {
          entreComillas = false;
        }
      } else {
        celda += c;
      }
      continue;
    }

    if (c === '"') {
      entreComillas = true;
    } else if (c === ',') {
      fila.push(celda);
      celda = '';
    } else if (c === '\r') {
      // se ignora; \n (propio o el que sigue en \r\n) cierra la fila
    } else if (c === '\n') {
      fila.push(celda);
      filas.push(fila);
      fila = [];
      celda = '';
    } else {
      celda += c;
    }
  }

  // Última celda/fila sin salto de línea final.
  if (celda !== '' || fila.length > 0) {
    fila.push(celda);
    filas.push(fila);
  }

  return filas.filter((f) => !(f.length === 1 && f[0].trim() === ''));
}
