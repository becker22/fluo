/* Los mundos de cada materia: un patrón de fondo y el objeto que lleva su Flúo.
   Los stickers halftone significan una sola cosa cada uno (memoria «Stickers con uso semántico»). */

/* cada patrón con su propio id: si dos SVG comparten id, todos toman el primero */
const P = (id, w, h, cuerpo) => `<svg class="patron" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><pattern id="pt-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${cuerpo}</pattern></defs><rect width="100%" height="100%" fill="url(#pt-${id})"/></svg>`;
const L = 'fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"';

export const ESTILOS = {
  eco:      { nombre: 'Naturaleza', dice: 'hojas', patron: P('eco', 70, 70, `<path d="M14 40c0-14 10-22 24-24-2 14-10 24-24 24z" ${L}/><path d="M14 40l14-14" ${L}/><circle cx="54" cy="58" r="3" fill="#fff"/>`) },
  contable: { nombre: 'Libro mayor', dice: 'columnas del debe y el haber', patron: P('contable', 80, 28, `<path d="M0 27h80M26 0v28M54 0v28" ${L} stroke-width="1.5"/>`) },
  curvas:   { nombre: 'Oferta y demanda', dice: 'curvas que se cruzan', patron: P('curvas', 96, 96, `<path d="M10 14q28 64 76 70M10 84q30-6 76-70" ${L}/><circle cx="48" cy="56" r="4" fill="#fff"/>`) },
  gauss:    { nombre: 'Campana', dice: 'distribución normal', patron: P('gauss', 110, 60, `<path d="M4 54c22 0 26-46 51-46s29 46 51 46" ${L}/><path d="M55 10v44" ${L} stroke-dasharray="3 5"/>`) },
  moneda:   { nombre: 'Interés compuesto', dice: 'monedas que crecen', patron: P('moneda', 72, 72, `<circle cx="20" cy="22" r="10" ${L}/><path d="M20 16v12" ${L}/><path d="M40 60l10-12 8 6 12-18" ${L}/>`) },
  casco:    { nombre: 'Obra', dice: 'plano de obra', patron: P('casco', 40, 40, `<path d="M0 .5h40M.5 0v40" fill="none" stroke="#fff" stroke-width="1"/><path d="M0 20h40M20 0v40" fill="none" stroke="#fff" stroke-width=".5"/>`) },
  escuadra: { nombre: 'Tablero', dice: 'escuadras y cotas', patron: P('escuadra', 90, 90, `<path d="M12 78V22l50 56z" ${L}/><path d="M8 86h74M8 82v8M82 82v8" ${L} stroke-width="1.4"/>`) },
  birrete:  { nombre: 'Clásico', dice: 'renglones de cuaderno', patron: P('birrete', 60, 30, `<path d="M0 29h60" ${L} stroke-width="1.2"/><path d="M14 0v30" stroke="#fff" stroke-width="1" opacity=".6"/>`) },
};
export const patron = estilo => (ESTILOS[estilo] || ESTILOS.birrete).patron;

/* colores que se distinguen de un vistazo de los cinco que ya hay */
export const PALETA = ['#0E9AA7', '#D9480F', '#C2255C', '#5F3DC4', '#2B8A3E', '#E67700', '#1864AB', '#A61E4D', '#495057', '#0B7285'];

export const STICKERS = {
  idea:     'dato clave',
  repaso:   'repaso',
  tiempo:   'falta poco para el examen',
  logro:    'terminaste algo',
  practica: 'práctica, ejercicios',
  ejemplo:  'ejemplo o demostración',
  aplauso:  'respuesta correcta',
  racha:    'días seguidos estudiando',
};
export const stk = (n, cls = '', px = 90) => `<img class="stk ${cls}" src="img/stk/${n}.webp" alt="" width="${px}" loading="lazy" decoding="async">`;
