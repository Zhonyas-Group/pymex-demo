// Interfaz propia del demo (DOM puro, antes de que cargue React y sus estilos).

const FUENTE = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const PRIMARIO = '#4f46e5';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, estilo: Partial<CSSStyleDeclaration>, texto?: string): HTMLElementTagNameMap[K] {
  const nodo = document.createElement(tag);
  Object.assign(nodo.style, estilo);
  if (texto != null) nodo.textContent = texto;
  return nodo;
}

function boton(texto: string, primario: boolean): HTMLButtonElement {
  const b = el('button', {
    font: `600 13px ${FUENTE}`, padding: '8px 14px', borderRadius: '999px', cursor: 'pointer',
    border: primario ? 'none' : '1px solid #d1d5db', background: primario ? PRIMARIO : '#fff', color: primario ? '#fff' : '#111827',
  }, texto);
  b.type = 'button';
  return b;
}

function pantallaCompleta(): HTMLDivElement {
  return el('div', {
    position: 'fixed', inset: '0', zIndex: '2147483646', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#f8fafc', font: `14px ${FUENTE}`, color: '#111827', padding: '24px',
  });
}

export function mostrarCarga() {
  const capa = pantallaCompleta();
  capa.setAttribute('role', 'status');
  capa.setAttribute('aria-live', 'polite');
  const caja = el('div', { maxWidth: '420px', textAlign: 'center' });
  const marca = el('div', { font: `800 28px ${FUENTE}`, letterSpacing: '-0.02em' }, 'Pymex');
  const etiqueta = el('div', {
    display: 'inline-block', margin: '8px 0 20px', padding: '3px 10px', borderRadius: '999px',
    background: '#eef2ff', color: PRIMARIO, font: `700 11px ${FUENTE}`, letterSpacing: '0.08em',
  }, 'DEMO');
  const barra = el('div', { height: '4px', borderRadius: '4px', background: '#e5e7eb', overflow: 'hidden', margin: '0 auto 14px', width: '220px' });
  const progreso = el('div', { height: '100%', width: '35%', background: PRIMARIO, borderRadius: '4px', animation: 'pymexDemoCarga 1.2s ease-in-out infinite' });
  const estilo = document.createElement('style');
  estilo.textContent = '@keyframes pymexDemoCarga{0%{transform:translateX(-100%)}100%{transform:translateX(320%)}}';
  barra.append(progreso);
  const texto = el('p', { margin: '0', color: '#4b5563' }, 'Preparando el entorno de demostración…');
  const nota = el('p', { margin: '14px 0 0', color: '#9ca3af', fontSize: '12px' },
    'La primera visita descarga PostgreSQL para ejecutarlo en tu navegador (≈ 15 MB). Las siguientes abren al instante.');
  caja.append(marca, etiqueta, barra, texto, nota);
  capa.append(estilo, caja);
  document.body.append(capa);
  return {
    paso(mensaje: string) { texto.textContent = mensaje; },
    cerrar() { capa.remove(); },
  };
}

export function mostrarErrorFatal(mensaje: string, restablecer: () => Promise<void>): void {
  document.querySelectorAll('[data-pymex-demo-capa]').forEach((n) => n.remove());
  const capa = pantallaCompleta();
  capa.dataset.pymexDemoCapa = '1';
  const caja = el('div', { maxWidth: '460px', textAlign: 'center' });
  caja.append(
    el('h1', { font: `700 20px ${FUENTE}`, margin: '0 0 8px' }, 'No se pudo iniciar el demo'),
    el('p', { margin: '0 0 6px', color: '#4b5563' }, 'Prueba recargando la página. Si el problema continúa, restablece los datos locales.'),
    el('p', { margin: '0 0 18px', color: '#9ca3af', fontSize: '12px', wordBreak: 'break-word' }, mensaje),
  );
  const acciones = el('div', { display: 'flex', gap: '8px', justifyContent: 'center' });
  const recargar = boton('Recargar', true);
  recargar.onclick = () => location.reload();
  const reset = boton('Restablecer datos', false);
  reset.onclick = () => { void restablecer(); };
  acciones.append(recargar, reset);
  caja.append(acciones);
  capa.append(caja);
  document.body.append(capa);
}

export function mostrarAvisoPestana(): void {
  if (document.querySelector('[data-pymex-demo-pestana]')) return;
  const capa = pantallaCompleta();
  capa.dataset.pymexDemoPestana = '1';
  capa.style.background = 'rgba(15, 23, 42, 0.72)';
  const caja = el('div', { maxWidth: '420px', background: '#fff', borderRadius: '16px', padding: '24px', textAlign: 'center', boxShadow: '0 20px 50px rgba(0,0,0,.25)' });
  caja.setAttribute('role', 'alertdialog');
  caja.setAttribute('aria-label', 'El demo se abrió en otra pestaña');
  caja.append(
    el('h2', { font: `700 18px ${FUENTE}`, margin: '0 0 8px' }, 'El demo se abrió en otra pestaña'),
    el('p', { margin: '0 0 18px', color: '#4b5563' }, 'Los datos del demo viven en este navegador y solo una pestaña puede usarlos a la vez.'),
  );
  const usar = boton('Usar el demo aquí', true);
  usar.onclick = () => location.reload();
  caja.append(usar);
  capa.append(caja);
  document.body.append(capa);
}

export function mostrarBarraDemo(restablecer: () => Promise<void>): void {
  const contenedor = el('div', {
    position: 'fixed', top: '0', left: '50%', transform: 'translateX(-50%)', zIndex: '2147483000',
    font: `12px ${FUENTE}`, color: '#111827',
  });
  contenedor.dataset.pymexDemoBarra = '1';
  const pestana = el('button', {
    font: `700 11px ${FUENTE}`, letterSpacing: '0.06em', color: '#fff', background: PRIMARIO, border: 'none',
    borderRadius: '0 0 10px 10px', padding: '4px 12px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(79,70,229,.35)',
  }, 'DEMO ▾');
  pestana.type = 'button';
  pestana.setAttribute('aria-expanded', 'false');
  pestana.setAttribute('aria-controls', 'pymex-demo-panel');

  const panel = el('div', {
    display: 'none', width: 'min(340px, calc(100vw - 24px))', marginTop: '6px', background: '#fff', borderRadius: '14px',
    padding: '16px', boxShadow: '0 18px 40px rgba(15,23,42,.22)', border: '1px solid #e5e7eb',
  });
  panel.id = 'pymex-demo-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Entorno de demostración');
  panel.append(
    el('strong', { display: 'block', font: `700 14px ${FUENTE}`, marginBottom: '6px' }, 'Entorno de demostración'),
    el('p', { margin: '0 0 8px', color: '#4b5563', lineHeight: '1.45' },
      'Pymex corre completo dentro de tu navegador, con su propia base de datos PostgreSQL. Puedes crear, editar y borrar con libertad: nada sale de este equipo ni afecta a clientes reales.'),
    el('p', { margin: '0 0 12px', color: '#4b5563', lineHeight: '1.45' },
      'Cuentas de prueba: admin@test.com, dueno@test.com, ventas@test.com, inventario@test.com, caribe@test.com y empleado@test.com. Contraseña: 12345678.'),
  );
  const acciones = el('div', { display: 'flex', gap: '8px', flexWrap: 'wrap' });
  const reset = boton('Restablecer datos de ejemplo', false);
  const confirmar = el('div', { display: 'none', marginTop: '10px', padding: '10px', borderRadius: '10px', background: '#fef2f2', color: '#991b1b' });
  confirmar.append(el('p', { margin: '0 0 8px' }, 'Se borrarán todos los cambios hechos en este navegador y se volverán a cargar los datos iniciales.'));
  const si = boton('Sí, restablecer', true);
  si.style.background = '#dc2626';
  const no = boton('Cancelar', false);
  const filaConfirmar = el('div', { display: 'flex', gap: '8px' });
  filaConfirmar.append(si, no);
  confirmar.append(filaConfirmar);
  reset.onclick = () => { confirmar.style.display = 'block'; si.focus(); };
  no.onclick = () => { confirmar.style.display = 'none'; reset.focus(); };
  si.onclick = () => {
    si.disabled = true;
    no.disabled = true;
    si.textContent = 'Restableciendo…';
    void restablecer();
  };
  acciones.append(reset);
  panel.append(acciones, confirmar);

  const alternar = (abrir: boolean) => {
    panel.style.display = abrir ? 'block' : 'none';
    pestana.textContent = abrir ? 'DEMO ▴' : 'DEMO ▾';
    pestana.setAttribute('aria-expanded', String(abrir));
    if (!abrir) confirmar.style.display = 'none';
  };
  pestana.onclick = () => alternar(panel.style.display === 'none');
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panel.style.display !== 'none' && contenedor.contains(document.activeElement)) {
      alternar(false);
      pestana.focus();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (panel.style.display !== 'none' && !contenedor.contains(e.target as Node)) alternar(false);
  });

  const columna = el('div', { display: 'flex', flexDirection: 'column', alignItems: 'center' });
  columna.append(pestana, panel);
  contenedor.append(columna);
  document.body.append(contenedor);
}
