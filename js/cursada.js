/* Cuentas de la cursada: próxima clase, clases de un día, exámenes que vienen */
import { estado } from './store.js';
import { deIso, iso, aMin, minAhora, hoyIso, diasHasta } from './util.js';

export const TIPOS_CLASE = ['Teoría', 'Práctica', 'Teórico-práctica', 'Consulta', 'Laboratorio', 'Taller'];
export const TIPOS_EVENTO = ['Parcial', 'Recuperatorio', 'Final', 'Entrega', 'Coloquio', 'Exposición', 'Otro'];
export const ES_EXAMEN = t => ['Parcial', 'Recuperatorio', 'Final', 'Coloquio'].includes(t);

const enCuatri = d => { const S = estado(), a = deIso(S.cuatrimestre.inicio), b = deIso(S.cuatrimestre.fin); return d >= a && d <= b; };

export function clasesDelDia(fecha, materia) {
  const d = typeof fecha === 'string' ? deIso(fecha) : fecha;
  if (!enCuatri(d)) return [];
  return estado().clases.filter(c => c.dia === d.getDay() && (!materia || c.materia === materia)).sort((a, b) => aMin(a.ini) - aMin(b.ini));
}

/* las próximas n clases desde ahora (incluye la que está en curso) */
export function proximas(n = 1, materia) {
  const res = [], hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  for (let k = 0; k < 21 && res.length < n; k++) {
    const d = new Date(hoy); d.setDate(d.getDate() + k);
    for (const c of clasesDelDia(d, materia)) {
      if (k === 0 && aMin(c.fin) <= minAhora()) continue;
      const enCurso = k === 0 && aMin(c.ini) <= minAhora();
      res.push({ ...c, fecha: iso(d), k, enCurso, faltaMin: k === 0 ? aMin(c.ini) - minAhora() : null });
      if (res.length >= n) break;
    }
  }
  return res;
}

export function eventosEntre(desde, hasta, materia) {
  return estado().eventos.filter(e => e.fecha >= desde && e.fecha <= hasta && (!materia || e.materia === materia))
    .sort((a, b) => (a.fecha + (a.hora || '')).localeCompare(b.fecha + (b.hora || '')));
}
export function examenesQueVienen(dias = 75, materia) {
  const h = new Date(); h.setDate(h.getDate() + dias);
  return eventosEntre(hoyIso(), iso(h), materia).filter(e => ES_EXAMEN(e.tipo) || e.tipo === 'Entrega' || e.tipo === 'Exposición')
    .map(e => ({ ...e, dias: diasHasta(e.fecha) }));
}

export function faltaTexto(min) {
  if (min < 60) return `en ${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return `en ${h} h${m ? ' ' + m + ' min' : ''}`;
}
