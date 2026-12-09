/* Herramientas chicas que usan todas las vistas */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const ico = (n, cls = '') => `<svg class="ico ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
export const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const hoyIso = () => iso(new Date());
export const aMin = h => { const [a, b] = (h || '0:0').split(':').map(Number); return a * 60 + b; };
export const deMin = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const minAhora = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const diasHasta = s => Math.round((deIso(s) - deIso(hoyIso())) / 864e5);
export const lunesDe = d => { const x = new Date(d); const k = (x.getDay() + 6) % 7; x.setDate(x.getDate() - k); x.setHours(0, 0, 0, 0); return x; };
export const fechaLarga = d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;

export function cuandoFalta(dias) {
  if (dias === 0) return 'hoy';
  if (dias === 1) return 'mañana';
  if (dias < 0) return `hace ${-dias} día${dias === -1 ? '' : 's'}`;
  return `en ${dias} días`;
}

/* avisos chicos abajo, con Flúo en el gesto que corresponde */
export function avisar(html, humor = 'bien', fluo) {
  let caja = $('.avisos');
  if (!caja) { caja = document.createElement('div'); caja.className = 'avisos'; caja.setAttribute('role', 'status'); document.body.append(caja); }
  const a = document.createElement('div');
  a.className = 'aviso';
  a.innerHTML = (fluo ? fluo(humor, { px: 30 }) : '') + `<span>${html}</span>`;
  caja.append(a);
  setTimeout(() => { a.style.transition = 'opacity .4s'; a.style.opacity = '0'; }, 3200);
  setTimeout(() => a.remove(), 3700);
}

/* descarga de un archivo armado en el momento */
export function bajar(nombre, contenido, tipo = 'text/plain') {
  const b = contenido instanceof Blob ? contenido : new Blob([contenido], { type: tipo });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export const slugear = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
