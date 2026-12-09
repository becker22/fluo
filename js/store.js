/* El estado de Flúo: un solo objeto en localStorage, con copia de seguridad exportable.
   Las apps de cada materia guardan su progreso aparte (<slug>_S); Flúo lo lee, no lo escribe. */
import { uid } from './util.js';
import { CATALOGO } from './catalogo.js';

const CLAVE = 'fluo_v1';

const inicial = () => ({
  version: 1,
  perfil: { nombre: 'Franco', carrera: 'Licenciatura en Administración', universidad: 'UNS', tema: 'auto' },
  cuatrimestre: { inicio: '2026-08-10', fin: '2026-12-12' },
  materias: CATALOGO.materias.map(m => ({ id: m.id, estado: 'cursando', unidades: {} })),
  extras: [],            // materias cargadas desde «Nueva materia»
  clases: [],            // {id, materia, tipo, dia (0-6), ini 'HH:MM', fin, aula, docente, nota}
  eventos: [],           // {id, materia, tipo, fecha 'AAAA-MM-DD', hora, aula, nota}
  foco: { sesiones: [], ajustes: { modo: 'pomo', foco: 25, corta: 5, larga: 15, ciclos: 4, auto: true },
          mezcla: { lofi: 0.55, estilo: 'lofi', binaural: 0, onda: 'alfa', ruido: 0, color: 'marron', lluvia: 0 } },
  avisos: { clases: true, minutos: 15 },
});

let S;
try { S = Object.assign(inicial(), JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch { S = inicial(); }
// materias del catálogo que aparecieron después de la primera vez
for (const m of CATALOGO.materias) if (!S.materias.find(x => x.id === m.id)) S.materias.push({ id: m.id, estado: 'cursando', unidades: {} });

const oyentes = new Set();
export const estado = () => S;
export function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* sin espacio o modo privado: sigue en memoria */ }
  oyentes.forEach(f => f(S));
}
export const alCambiar = f => (oyentes.add(f), () => oyentes.delete(f));

/* todas las materias, del catálogo y las propias, con su estado */
export function materias() {
  const propias = S.extras.map(e => ({ ...e, propia: true }));
  // del estado sólo se toma «estado»: «unidades» del catálogo es la lista; las marcas de cada unidad se leen de S.materias
  return [...CATALOGO.materias, ...propias].map(m => ({ ...m, estado: (S.materias.find(x => x.id === m.id) || {}).estado || m.estado || 'cursando' }));
}
export const materia = id => materias().find(m => m.id === id);
export const colorDe = id => (materia(id) || {}).color || '#6B6890';

/* progreso de la app de la materia: lo que contestó sobre el total de tarjetas */
export function progresoApp(m) {
  if (!m.app || !m.tarjetas) return null;
  try {
    const s = JSON.parse(localStorage.getItem(m.slugApp + '_S') || 'null');
    if (!s || !s.hechas) return 0;
    return Math.min(1, Object.keys(s.hechas).length / m.tarjetas);
  } catch { return null; }
}

export function agregar(lista, item) { item.id = item.id || uid(); S[lista].push(item); guardar(); return item; }
export function cambiar(lista, id, datos) { const x = S[lista].find(i => i.id === id); if (x) Object.assign(x, datos); guardar(); return x; }
export function quitar(lista, id) { S[lista] = S[lista].filter(i => i.id !== id); guardar(); }

export function exportar() { return JSON.stringify(S, null, 2); }
export function importar(texto) {
  const d = JSON.parse(texto);
  if (!d || d.version !== 1) throw new Error('No es una copia de Flúo');
  S = Object.assign(inicial(), d); guardar();
}
