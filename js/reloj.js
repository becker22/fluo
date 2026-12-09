/* El reloj de Foco: vive fuera de la vista, así sigue corriendo si cambiás de pestaña dentro de Flúo.
   Cuenta contra la hora real (no contra los ticks), así no se atrasa si el celular duerme la página. */
import { estado, guardar } from './store.js';
import { hoyIso, deMin, minAhora } from './util.js';
import * as sonido from './sonido.js';

export const MODOS = {
  pomo:     { nombre: 'Pomodoro', foco: 25, corta: 5, larga: 15, ciclos: 4, dice: '25 de foco, 5 de pausa' },
  profundo: { nombre: 'Profundo', foco: 50, corta: 10, larga: 20, ciclos: 3, dice: '50 de foco, 10 de pausa' },
  arranque: { nombre: 'Arranque', foco: 15, corta: 3, larga: 10, ciclos: 4, dice: 'para cuando cuesta empezar' },
  libre:    { nombre: 'A medida', dice: 'vos elegís los minutos' },
};

/* frases: sólo en el reloj antes de empezar, la pausa y el cierre (memoria «Frases por momento») */
export const FRASES = {
  antes: ['Un bloque. Nada más que uno.', 'El celular boca abajo y arrancamos.', 'Empezar es la mitad del trabajo.',
          'Veinticinco minutos de verdad valen más que tres horas mirando.', 'Agua cerca, pestañas cerradas, vamos.'],
  pausa: ['Levantate, estirá, tomá agua.', 'Mirá algo lejos un minuto: los ojos también estudian.', 'Pausa de verdad: lejos de la pantalla.',
          'Caminá hasta la ventana y volvé.', 'Respirá hondo tres veces.'],
  cierre: ['Hoy sumaste. Mañana, otro bloque.', 'Lo que estudiaste hoy ya no se lo lleva nadie.', 'Cerrá con lo que te falta anotado para mañana.'],
};
export const frase = (tipo, semilla = new Date().getDate()) => FRASES[tipo][semilla % FRASES[tipo].length];

const R = { fase: 'foco', total: 0, restante: 0, corriendo: false, fin: 0, hechos: 0, materia: '', tarea: '', estudiado: 0 };
const oyentes = new Set();
export const alTick = f => (oyentes.add(f), () => oyentes.delete(f));
const emitir = () => oyentes.forEach(f => f(R));
export const reloj = () => R;

export function minutosDe(fase) {
  const a = estado().foco.ajustes;
  return fase === 'foco' ? a.foco : fase === 'corta' ? a.corta : a.larga;
}
export function preparar(fase = R.fase) {
  R.fase = fase; R.total = R.restante = minutosDe(fase) * 60; R.corriendo = false; R.estudiado = 0; persistir(); emitir();
}

/* el reloj sobrevive a una recarga o a cerrar la pestaña: se guarda en cada cambio de estado */
const GUARDA = 'fluo_reloj';
function persistir() {
  try { localStorage.setItem(GUARDA, JSON.stringify({ fase: R.fase, total: R.total, restante: R.restante, corriendo: R.corriendo, fin: R.fin, hechos: R.hechos, materia: R.materia, tarea: R.tarea, dia: hoyIso() })); } catch { }
}

let tic = null, cerrojo = null;
async function despierto(si) {
  try {
    if (si && 'wakeLock' in navigator && !cerrojo) { cerrojo = await navigator.wakeLock.request('screen'); cerrojo.addEventListener('release', () => (cerrojo = null)); }
    if (!si && cerrojo) { await cerrojo.release(); cerrojo = null; }
  } catch { /* el navegador no deja: sigue igual */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && R.corriendo) despierto(true); });

export function iniciar() {
  if (R.corriendo) return;
  R.corriendo = true; R.fin = Date.now() + R.restante * 1000;
  clearInterval(tic); tic = setInterval(latir, 250);
  despierto(true); persistir(); emitir();
}
export function pausar() {
  if (!R.corriendo) return;
  latir(); R.corriendo = false; clearInterval(tic); despierto(false); persistir(); emitir();
}
export function reiniciar() { pausar(); guardarParcial(); preparar(R.fase); }
export function saltar() { pausar(); guardarParcial(); siguiente(false); }
export function cambiarModo(modo) {
  const a = estado().foco.ajustes; a.modo = modo;
  if (MODOS[modo].foco) Object.assign(a, { foco: MODOS[modo].foco, corta: MODOS[modo].corta, larga: MODOS[modo].larga, ciclos: MODOS[modo].ciclos });
  guardar(); if (!R.corriendo) preparar(R.fase);
}
export function elegir(materia, tarea) { R.materia = materia; R.tarea = tarea; persistir(); }

function latir() {
  const resta = Math.max(0, Math.round((R.fin - Date.now()) / 1000));
  if (R.fase === 'foco') R.estudiado = R.total - resta;
  R.restante = resta;
  if (resta <= 0) { R.corriendo = false; clearInterval(tic); terminar(); }
  emitir();
}

function registrar(seg) {
  if (seg < 60) return;
  const s = estado().foco.sesiones;
  s.push({ fecha: hoyIso(), fin: deMin(minAhora()), min: Math.round(seg / 60), materia: R.materia || '', tarea: R.tarea || '' });
  if (s.length > 2000) s.splice(0, s.length - 2000);
  guardar();
}
function guardarParcial() { if (R.fase === 'foco' && R.estudiado >= 5 * 60) registrar(R.estudiado); R.estudiado = 0; }

function terminar() {
  const eraFoco = R.fase === 'foco';
  if (eraFoco) { registrar(R.total); R.hechos++; }
  sonido.campana(eraFoco ? 'fin' : 'pausa');
  const a = estado().foco.ajustes;
  const prox = eraFoco ? (R.hechos % a.ciclos === 0 ? 'larga' : 'corta') : 'foco';
  notificar(eraFoco ? 'Terminó el bloque de foco' : 'Se terminó la pausa',
    eraFoco ? `${minutosDe(prox)} minutos de pausa. ${frase('pausa', R.hechos)}` : 'Volvemos: un bloque más.');
  despierto(false);
  siguiente(a.auto);
}
function siguiente(auto) {
  const a = estado().foco.ajustes;
  const prox = R.fase === 'foco' ? (R.hechos > 0 && R.hechos % a.ciclos === 0 ? 'larga' : 'corta') : 'foco';
  preparar(prox);
  if (auto) iniciar();
}

export async function notificar(titulo, cuerpo) {
  if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) await reg.showNotification(titulo, { body: cuerpo, icon: 'icons/icono-192.png', badge: 'icons/icono-192.png', tag: 'fluo' });
    else new Notification(titulo, { body: cuerpo, icon: 'icons/icono-192.png' });
    return true;
  } catch { return false; }
}

/* cuentas para Hoy y para el panel de Foco */
export function minutosDelDia(iso) { return estado().foco.sesiones.filter(s => s.fecha === iso).reduce((a, s) => a + s.min, 0); }
export function racha() {
  const dias = new Set(estado().foco.sesiones.map(s => s.fecha));
  let n = 0; const d = new Date();
  if (!dias.has(hoyIso())) d.setDate(d.getDate() - 1);   // hoy todavía no cuenta en contra
  while (true) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!dias.has(k)) break; n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* al abrir Flúo: retomar el bloque que quedó corriendo hoy */
(function retomar() {
  let g = null;
  try { g = JSON.parse(localStorage.getItem(GUARDA) || 'null'); } catch { }
  if (!g || g.dia !== hoyIso()) { preparar('foco'); return; }
  Object.assign(R, { fase: g.fase, total: g.total, restante: g.restante, hechos: g.hechos || 0, materia: g.materia || '', tarea: g.tarea || '', corriendo: false });
  if (!g.corriendo) { emitir(); return; }
  if (g.fin > Date.now()) { R.restante = Math.round((g.fin - Date.now()) / 1000); iniciar(); return; }
  // terminó con Flúo cerrado: cuenta el bloque y queda listo lo que sigue, sin arrancarlo solo
  if (R.fase === 'foco') { registrar(R.total); R.hechos++; }
  siguiente(false);
})();
