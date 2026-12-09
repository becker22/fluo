/* Flúo: arranque, pestañas, tema, recordatorios y el reloj flotante */
import { $, $$, avisar as avisarBase, DIAS, aMin, minAhora, hoyIso } from './util.js';
import { estado, guardar, materia } from './store.js';
import { fluo, CSS_FLUO, LOGO } from './mascota.js';
import { alTick, reloj, mmss, notificar } from './reloj.js';

const VISTAS = {
  hoy: () => import('./vistas/hoy.js'),
  agenda: () => import('./vistas/agenda.js'),
  foco: () => import('./vistas/foco.js'),
  materias: () => import('./vistas/materias.js'),
  materia: () => import('./vistas/materias.js'),
  taller: () => import('./vistas/taller.js'),
  nueva: () => import('./vistas/nueva.js'),
  ajustes: () => import('./vistas/ajustes.js'),
};
export const avisar = (html, humor = 'bien') => avisarBase(html, humor, fluo);

/* tema: auto sigue al sistema; claro/oscuro lo fija */
export function aplicarTema() {
  const t = estado().perfil.tema;
  if (t === 'claro' || t === 'oscuro') document.documentElement.dataset.tema = t;
  else delete document.documentElement.dataset.tema;
  try { if (t === 'claro' || t === 'oscuro') localStorage.setItem('campus_tema', t === 'oscuro' ? 'dark' : 'light'); else localStorage.removeItem('campus_tema'); } catch { }
}
export const esOscuro = () => document.documentElement.dataset.tema === 'oscuro' ||
  (!document.documentElement.dataset.tema && matchMedia('(prefers-color-scheme: dark)').matches);

let actual = null;
async function ir() {
  const [ruta, ...args] = (location.hash.replace(/^#\/?/, '') || 'hoy').split('/');
  const clave = VISTAS[ruta] ? ruta : 'hoy';
  const pag = $('#pagina');
  if (actual?.salir) try { actual.salir(); } catch { }
  const mod = (await VISTAS[clave]()).default;
  actual = mod;
  pag.className = 'pagina' + (mod.clase ? ' ' + mod.clase : '');
  pag.style.removeProperty('--mat'); pag.style.removeProperty('--mat-claro');
  const pest = clave === 'materia' ? 'materias' : clave;
  $$('.pest').forEach(p => { p.toggleAttribute('aria-current', p.dataset.r === pest); if (p.dataset.r === pest) p.setAttribute('aria-current', 'page'); p.style.removeProperty('--tab'); });
  if (clave === 'materia') { const m = materia(args[0]); if (m) $('.pest[data-r="materias"]').style.setProperty('--tab', m.color); }
  pag.innerHTML = '';
  await mod.render(pag, args);
  document.title = (mod.titulo ? (typeof mod.titulo === 'function' ? mod.titulo(args) : mod.titulo) + ' · ' : '') + 'Flúo';
  if (!ir.primera) pag.focus({ preventScroll: true });
  ir.primera = false;
  window.scrollTo(0, 0);
  try { sessionStorage.setItem('campus', location.href); } catch { }
  relojFlotante(reloj());
}
ir.primera = true;

/* el reloj flotante: se ve cuando Foco corre y estás en otra pestaña */
function relojFlotante(R) {
  const el = $('#relojFlot'); if (!el) return;
  const enFoco = location.hash.startsWith('#/foco');
  const ver = !enFoco && (R.corriendo || (R.restante < R.total && R.restante > 0));
  el.hidden = !ver;
  if (ver) el.innerHTML = `<svg class="ico"><use href="#i-${R.fase === 'foco' ? 'timer' : 'coffee'}"/></svg><b>${mmss(R.restante)}</b><span>${R.fase === 'foco' ? 'foco' : 'pausa'}${R.corriendo ? '' : ' · en pausa'}</span>`;
  if (R.corriendo) document.title = `${mmss(R.restante)} · ${R.fase === 'foco' ? 'Foco' : 'Pausa'} — Flúo`;
}

/* recordatorios de clases y exámenes, mientras Flúo está abierto */
function revisarAvisos() {
  const S = estado(); if (!S.avisos.clases) return;
  const hoy = new Date(), dia = hoy.getDay(), ahora = minAhora(), k = hoyIso();
  S._avisados = S._avisados || {};
  const dentro = (ini) => { const f = aMin(ini) - ahora; return f > 0 && f <= S.avisos.minutos; };
  for (const c of S.clases) {
    if (c.dia !== dia || !dentro(c.ini)) continue;
    const id = `${k}-${c.id}`; if (S._avisados[id]) continue;
    S._avisados[id] = 1;
    const m = materia(c.materia), nombre = m ? m.corto : 'Clase';
    const txt = `${nombre} a las ${c.ini}${c.aula ? ' · ' + c.aula : ''}`;
    notificar(`En ${aMin(c.ini) - ahora} min: ${nombre}`, `${c.tipo || 'Clase'}${c.aula ? ' en ' + c.aula : ''}`).then(ok => { if (!ok) avisar(txt, 'hola'); });
  }
  for (const e of S.eventos) {
    if (e.fecha !== k || !e.hora || !dentro(e.hora)) continue;
    const id = `${k}-${e.id}`; if (S._avisados[id]) continue;
    S._avisados[id] = 1;
    const m = materia(e.materia);
    notificar(`${e.tipo} de ${m ? m.corto : ''} a las ${e.hora}`, e.aula || '').then(ok => { if (!ok) avisar(`${e.tipo} a las ${e.hora}`, 'foco'); });
  }
  // limpiar lo de otros días
  for (const id of Object.keys(S._avisados)) if (!id.startsWith(k)) delete S._avisados[id];
}

async function arrancar() {
  const st = document.createElement('style'); st.textContent = CSS_FLUO; document.head.append(st);
  try {
    const svg = await (await fetch('icons/fluo-icons.svg')).text();
    document.body.insertAdjacentHTML('afterbegin', svg);
  } catch { }
  $('#logo').outerHTML = LOGO;
  aplicarTema();
  addEventListener('hashchange', ir);
  alTick(relojFlotante);
  setInterval(revisarAvisos, 30000); revisarAvisos();
  await ir();
  // en la compu de desarrollo el service worker estorba (sirve copias viejas): se prueba con ?sw
  const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw');
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !local) navigator.serviceWorker.register('sw.js').catch(() => { });
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__instalar = e; document.dispatchEvent(new Event('fluo:instalable')); });
arrancar();
