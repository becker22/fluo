/* El campus dentro de Flúo: las tarjetas de materia con su ilustración animada, el progreso real de cada app,
   «te toca» y la frase que manda. Los datos los pone armar.py desde materias/_sistema/app/campus.py, así que la
   lógica es la misma del campus: si cambia allá, se copia acá. Flúo lee el progreso de las apps (<slug>_S); no lo toca. */
import { ico, esc, REDUCIDO } from './util.js';
import { CATALOGO } from './catalogo.js';
import { avanceUnidades } from './vistas/hoy.js';

const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const DEL = m => (/(dad|ción|a)$/.test(m.unom || '') ? 'de la ' : 'del ') + (m.unom || 'unidad');

/* lo que guardó la app de la materia en este navegador */
export function progreso(m) {
  let S = {};
  try { S = JSON.parse(localStorage.getItem(m.slugApp + '_S')) || {}; } catch { }
  const H = S.hechas || {}, L = S.leidas || {}, A = S.acts || {}, SIM = S.sim || {};
  const U = (m.unidades || []).filter(u => u.cards != null);
  const per = U.map(u => {
    let h = 0; for (let i = 0; i < u.cards; i++) if (H[u.n + ':' + i]) h++;
    return { h, t: u.cards, leida: !!L[u.n], aT: (u.acts || []).length,
             aH: (u.acts || []).filter(([id, np]) => Object.keys(A[id] || {}).length >= np).length };
  });
  const h = per.reduce((s, p) => s + p.h, 0), t = per.reduce((s, p) => s + p.t, 0);
  const sims = (m.examenes || []).filter(e => SIM[e.id]).map(e => ({ ...e, pts: SIM[e.id].pts }));
  return { per, h, t, pct: t ? h / t : 0, xp: S.xp || 0, min: S.minutos || 0, sims,
           leidas: per.filter((p, i) => p.leida && U[i].secs).length, conTeo: U.filter(u => u.secs).length,
           empezo: h > 0 || Object.keys(L).length > 0 || sims.length > 0 };
}

/* la ruta: teoría → cuestionario de cada unidad, en orden; cuando no queda nada, los exámenes */
export function siguiente(m, P) {
  const k = P.per.findIndex(p => p.h < p.t);
  if (k >= 0) {
    const u = m.unidades[k], p = P.per[k];
    if (u.secs && !p.leida) return `<b>la teoría ${DEL(m)} ${u.n}</b> · ${esc(u.t)}`;
    return `<b>el cuestionario ${DEL(m)} ${u.n}</b> · ${p.h} de ${p.t} tarjetas`;
  }
  const ex = (m.examenes || []).find(e => !P.sims.some(s => s.id === e.id));
  return ex ? `<b>un examen</b> · ${esc(ex.t)}` : '<b>repasar las falladas</b> · ya hiciste todo';
}

/* avance que muestra el anillo: el de la app si la hay; si no, las marcas del plan de unidades */
export const avance = m => m.ilus ? progreso(m).pct : avanceUnidades(m);

export const titular = m => m.marca && m.nombre.includes(m.marca)
  ? esc(m.nombre).replace(esc(m.marca), `<span class="cm-marca">${esc(m.marca)}</span>`) : esc(m.nombre);

const anillo = (pct, tit) => `<div class="cm-anillo" title="${tit}"><svg viewBox="0 0 44 44" aria-hidden="true">
  <circle class="pista" cx="22" cy="22" r="19"/><circle class="valor${pct ? '' : ' cero'}" cx="22" cy="22" r="19" pathLength="100" data-p="${pct}"/></svg>
  <b>${pct}<small>%</small></b></div>`;

/* la tarjeta del campus. Las de materias nuevas no tienen ilustración: van con su patrón (la tapa del estante) */
export function tarjeta(m, k = 0) {
  const P = progreso(m), pct = Math.round(P.pct * 100), pro = (m.recursos || []).find(r => r.tipo === 'pro');
  const n = m.n || {};
  return `<article class="cmat" style="--c:${m.color};--co:${m.oscuro || m.color};--d:${(k % 3) * .09}s">
    <div class="cm-top"><span class="cm-chip">${esc(m.corto)} · ${(m.unidades || []).length} ${esc(m.unoms || 'unidades')}</span>${anillo(pct, `${P.h} de ${P.t} tarjetas hechas en la app`)}</div>
    <a class="cm-arte" href="#/materia/${m.id}" tabindex="-1" aria-hidden="true">${m.ilus}</a>
    <h3><a href="#/materia/${m.id}">${titular(m)}</a></h3>
    <p class="cm-meta">${n.secciones} secciones de teoría · ${n.tarjetas} tarjetas · ${n.examenes} exámenes${n.acts ? ` · ${n.acts} ${esc(m.actsNom)}` : ''}</p>
    <p class="cm-sig">${ico('arrow-right')}<span>${P.empezo ? 'Te toca' : 'Para arrancar'}: ${siguiente(m, P)}</span></p>
    <div class="cm-acc">
      ${m.app ? `<a class="cm-btn" href="${m.app}">${ico('play')}Estudiar</a>` : ''}
      ${pro ? `<a class="cm-btn-v" href="${pro.url}">${ico('sparkle')}Presentación Pro</a>` : m.pres ? `<a class="cm-btn-v" href="${m.pres}">${ico('presentation-chart')}Presentación</a>` : ''}
      <a class="cm-btn-v" href="#/materia/${m.id}">${ico('list-checks')}${cap(m.unoms || 'unidades')}</a>
      ${m.notebook ? `<a class="cm-btn-v" href="${m.notebook}" target="_blank" rel="noopener">${ico('brain')}NotebookLM</a>` : ''}
    </div></article>`;
}

/* la tarjeta se inclina hacia el puntero y el anillo se llena cuando se ve */
export function vivo(raiz) {
  const tarjetas = [...raiz.querySelectorAll('.cmat, .cm-vivo')];
  if (!REDUCIDO && matchMedia('(hover: hover)').matches) tarjetas.filter(a => a.classList.contains('cmat')).forEach(a => {
    a.addEventListener('pointermove', e => {
      const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      a.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); a.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      a.style.setProperty('--ry', ((x - .5) * 7).toFixed(2) + 'deg'); a.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg');
    });
    a.addEventListener('pointerleave', () => { a.style.setProperty('--rx', '0deg'); a.style.setProperty('--ry', '0deg'); });
  });
  const llenar = el => { el.classList.add('visto'); el.querySelectorAll('.valor[data-p]').forEach(c => { c.style.strokeDashoffset = 100 - +c.dataset.p; }); };
  if (REDUCIDO || !('IntersectionObserver' in window)) { tarjetas.forEach(llenar); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { llenar(e.target); io.unobserve(e.target); } }),
    { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  tarjetas.forEach(t => io.observe(t));
}

/* la frase que manda: una clave de cualquier materia, distinta cada día; «Otra» sortea */
const FR = CATALOGO.frases || [];
let fi = FR.length ? Math.floor(Date.now() / 864e5) % FR.length : 0;
export function frase(materia, anim = false) {
  if (!FR.length) return '';
  const [id, n, t, html] = FR[fi], m = materia(id);
  if (!m) return '';
  return `<section class="cm-frase" style="--c:${m.color};--co:${m.oscuro || m.color}">
    <div class="${anim ? 'cambia' : ''}"><span class="cm-chip">La frase que manda · ${esc(m.corto)} · ${cap(m.unom)} ${n}</span>
      <blockquote>${html}</blockquote><p class="de">${esc(t)}</p></div>
    <div class="cm-acc"><button class="cm-btn" data-otra>${ico('arrow-counter-clockwise')}Otra</button>
      ${m.pres ? `<a class="cm-btn-v" href="${m.pres}#u${n}">${ico('presentation-chart')}Verla en la presentación</a>` : ''}
      <a class="cm-btn-v" href="#/materia/${m.id}">${ico('books')}Ir a ${esc(m.corto)}</a></div></section>`;
}
export function otraFrase() { if (FR.length > 1) { let j = fi; while (j === fi) j = Math.floor(Math.random() * FR.length); fi = j; } }

/* para el panel de la materia: los pedidos a NotebookLM, con botón de copiar */
export function pedidosNLM(m) {
  if (!(m.prompts || []).length) return '';
  return `<section class="panel-hoy"><h2 class="h-chico">Pedile esto a NotebookLM</h2>
    <p class="sub">${m.fuentesNlm ? `Tu cuaderno tiene ${m.fuentesNlm} fuentes. ` : ''}Que siempre cite de qué archivo sale.</p>
    <div class="pedidos">${m.prompts.map((p, k) => `<div class="pedido"><span>${esc(p)}</span>
      <button class="icono-btn" data-copiar="${k}" aria-label="Copiar el pedido">${ico('copy')}</button></div>`).join('')}</div></section>`;
}
