/* Materias: el estante, y el mundo de cada una con su color, su Flúo, su material y su plan de unidades. */
import { $, $$, ico, esc, DIAS, deIso, fechaLarga, hoyIso } from '../util.js';
import { estado, guardar, materias, materia, quitar } from '../store.js';
import { fluo } from '../mascota.js';
import { patron, stk, ESTILOS } from '../temas.js';
import { proximas, examenesQueVienen, eventosEntre } from '../cursada.js';
import { tapa, avanceUnidades } from './hoy.js';
import { editarClase, editarEvento } from './agenda.js';
import { avisar } from '../app.js';
import { CATALOGO } from '../catalogo.js';
import { tarjeta, vivo, progreso, siguiente, titular, pedidosNLM } from '../campus.js';

const GRUPOS = [
  ['estudiar', 'Para estudiar', 'Lo que se abre primero'],
  ['2p', 'Segundo parcial', 'Resúmenes, práctica y simulacros'],
  ['1p', 'Primer parcial', 'Lo que ya usaste, para repasar'],
  ['llevar', 'Para llevar', 'Planillas y archivos editables'],
];
const ICONO = { app: 'notebook', presentacion: 'presentation-chart', pro: 'sparkle', pdf: 'file-pdf', excel: 'table', pptx: 'presentation-chart' };
const ESTADOS = ['Sin empezar', 'Leída', 'Practicada', 'Lista'];
const kb = n => n > 1024 ? `${(n / 1024).toFixed(1).replace('.', ',')} MB` : `${n} KB`;

function recurso(r, m) {
  const ext = r.tipo === 'pdf' ? 'PDF' : r.tipo === 'excel' ? 'Excel' : r.tipo === 'pptx' ? 'PowerPoint' : '';
  const pagina = /\.html$|\/$/.test(r.url);
  return `<a class="rec ${r.tipo === 'pro' ? 'destacado' : ''}" href="${r.url}"${pagina ? '' : ' target="_blank" rel="noopener"'}>
    <span class="ic">${ico(ICONO[r.tipo] || 'file-pdf')}</span>
    <div><b>${esc(r.titulo)}</b><span>${esc(r.nota || '')}${ext ? `${r.nota ? ' · ' : ''}${ext}${r.kb ? ' · ' + kb(r.kb) : ''}` : ''}</span></div></a>`;
}

function lista(el) {
  const ms = materias(), cat = ms.filter(m => m.ilus), libres = ms.filter(m => m.libre), propias = ms.filter(m => !m.ilus && !m.libre);
  const cuatris = [...new Set(cat.map(m => m.cuatri))].sort((a, b) => b - a);
  el.innerHTML = `<div class="vista">
    <div class="encab"><div><h1>Tus materias</h1><p class="bajada">El anillo es cuánto del cuestionario de la app ya hiciste en este navegador. Abajo de cada una, lo que te toca.</p></div>
      <a class="btn" href="#/nueva">${ico('plus')}Nueva materia</a></div>
    ${cuatris.map(c => `<h2 class="cm-cuatri">${c === 2 ? 'Segundo cuatrimestre · en curso' : c === 1 ? 'Primer cuatrimestre' : c + 'º cuatrimestre'}</h2>
      <div class="cm-grilla">${cat.filter(m => m.cuatri === c).map(tarjeta).join('')}</div>`).join('')}
    ${libres.length ? `<h2 class="cm-cuatri">Para rendir libre · febrero 2027</h2><div class="estante">${libres.map(tapa).join('')}</div>` : ''}
    ${propias.length ? `<h2 class="cm-cuatri">Las que agregaste</h2><div class="estante">${propias.map(tapa).join('')}</div>` : ''}
    <p class="pie-cat">Material actualizado el ${esc(CATALOGO.generado)}</p></div>`;
  vivo(el);
}

function mundo(el, id) {
  const m = materia(id);
  if (!m) { el.innerHTML = `<div class="vista"><div class="vacio">${fluo('ups', { px: 58 })}<div><b>No encuentro esa materia</b><p><a href="#/materias">Volver al estante</a></p></div></div></div>`; return; }
  const S = estado(), est = S.materias.find(x => x.id === id) || (S.materias.push({ id, estado: 'cursando', unidades: {} }), S.materias.at(-1));
  el.style.setProperty('--mat', m.color);
  const pU = avanceUnidades(m), P = m.ilus ? progreso(m) : null;
  const app = (m.recursos || []).find(r => r.url === m.app), pro = (m.recursos || []).find(r => r.tipo === 'pro');
  const [prox] = proximas(1, id), ex = examenesQueVienen(120, id);
  const grupos = (m.grupos || GRUPOS).map(([g, t, sub]) => { const rs = (m.recursos || []).filter(r => r.grupo === g); return rs.length ? `<section><div class="tit-seccion"><h2>${t}</h2><span class="nota">${sub}</span></div><div class="recursos">${rs.map(r => recurso(r, m)).join('')}</div></section>` : ''; }).join('');
  const clases = S.clases.filter(c => c.materia === id).sort((a, b) => ((a.dia + 6) % 7) - ((b.dia + 6) % 7) || a.ini.localeCompare(b.ini));
  const armado = m.propia && m.estado === 'en-armado';

  el.innerHTML = `<div class="vista">
    <a class="volver" href="#/materias">${ico('caret-left')}Materias</a>
    <header class="mundo-hero${m.ilus ? ' con-ilus' : ''}" style="--co:${m.oscuro || m.color}">${m.ilus ? '' : patron(m.estilo)}
      <div><p class="corto-h">${esc(m.corto)}${m.cuatri ? ` · ${m.cuatri}º cuatrimestre` : ''}</p><h1>${titular(m)}</h1>
        <p class="bajada">${m.unidades?.length ? `${m.unidades.length} ${m.unoms || 'unidades'}` : ''}${m.tarjetas ? ` · ${m.tarjetas} tarjetas en la app` : ''}${prox ? ` · próxima clase ${prox.k === 0 ? 'hoy' : prox.k === 1 ? 'mañana' : 'el ' + DIAS[deIso(prox.fecha).getDay()]} a las ${prox.ini}` : ''}</p>
        <div class="fila acciones-h">
          ${app ? `<a class="btn" href="${app.url}">${ico('play')}Estudiar</a>` : ''}
          ${pro ? `<a class="btn sec" href="${pro.url}">${ico('sparkle')}Presentación Pro</a>` : m.pres ? `<a class="btn sec" href="${m.pres}">${ico('presentation-chart')}Presentación</a>` : ''}
          ${m.notebook ? `<a class="btn sec" href="${m.notebook}" target="_blank" rel="noopener">${ico('brain')}NotebookLM</a>` : ''}
          <button class="btn sec" id="focoM">${ico('timer')}Un bloque de foco</button>
        </div>
        ${P ? `<p class="cm-sig">${ico('arrow-right')}<span>${P.empezo ? 'Te toca' : 'Para arrancar'}: ${siguiente(m, P)}</span></p>` : ''}</div>
      ${m.ilus ? `<div class="hero-arte">${m.ilus}${fluo('hola', { px: 92, color: m.color, accesorio: m.estilo })}</div>`
        : fluo(armado ? 'zzz' : 'hola', { px: 120, color: m.color, accesorio: m.estilo })}
    </header>

    ${armado ? `<div class="vacio armado">${fluo('lee', { px: 58, color: m.color, accesorio: m.estilo })}<div><b>En armado</b>
      <p>Cargaste el material el ${esc(m.creada || '')}. Para que se arme la app, la presentación y los resúmenes, pedile a Claude: <span class="resaltado">«armá la materia ${esc(m.id)} con el pedido de Flúo»</span>.</p>
      <div class="fila" style="margin-top:10px"><button class="btn chico sec" id="copiar">${ico('copy')}Copiar el pedido</button><button class="btn chico fantasma" id="borrarM">${ico('trash')}Quitar materia</button></div></div></div>` : ''}

    <div class="mundo-grid">
      <div>
        ${grupos || (armado ? '' : `<p class="nota-dia">Todavía no hay material para esta materia.</p>`)}
      </div>
      <aside class="mundo-lado">
        <section class="panel-hoy"><h2 class="h-chico">Avance</h2>
          ${P ? `<div class="cm-kpis"><div><b>${Math.round(P.pct * 100)}<small>%</small></b><span>${P.h} de ${P.t} tarjetas</span></div>
            <div><b>${P.leidas}</b><span>teorías leídas de ${P.conTeo}</span></div><div><b>${P.min}</b><span>minutos con reloj</span></div>
            <div><b>${P.sims.length}</b><span>exámenes rendidos de ${(m.examenes || []).length}</span></div></div>` : ''}
          <div class="barra-av"><i style="width:${Math.round(pU * 100)}%"></i></div><p class="sub">${Math.round(pU * 100)}% de las unidades marcadas en tu plan</p>
          <label class="campo" style="margin-top:12px">Estado de la materia<select id="estadoM">${['cursando', 'regular', 'final', 'aprobada'].map(e => `<option value="${e}" ${est.estado === e ? 'selected' : ''}>${{ cursando: 'Cursando', regular: 'Regular, debo el final', final: 'Preparando el final', aprobada: 'Aprobada' }[e]}</option>`).join('')}</select></label>
          ${est.estado === 'aprobada' ? `<div class="logro">${stk('logro', '', 64)}<b>Aprobada</b></div>` : ''}
        </section>
        <section class="panel-hoy"><div class="fila" style="justify-content:space-between"><h2 class="h-chico">Cursada</h2><button class="btn chico sec" id="addCl">${ico('plus')}Horario</button></div>
          ${clases.length ? `<div class="linea-dia">${clases.map(c => `<button class="clase-mini" data-cl="${c.id}" style="--c:${m.color}"><span class="h">${DIAS[c.dia].slice(0, 3)}</span><span class="b"></span><div><b>${c.ini} a ${c.fin} · ${esc(c.tipo || '')}</b><span>${esc(c.aula || 'sin aula')}${c.docente ? ' · ' + esc(c.docente) : ''}</span></div></button>`).join('')}</div>`
            : `<p class="sub">Cargá teoría, práctica y consultas con su aula.</p>`}
        </section>
        <section class="panel-hoy"><div class="fila" style="justify-content:space-between"><h2 class="h-chico">Fechas</h2><button class="btn chico sec" id="addEv">${ico('plus')}Fecha</button></div>
          ${ex.length ? `<div class="cuenta">${ex.map(e => `<button class="examen-c" data-ev="${e.id}" style="--c:${m.color}"><div class="dias">${e.dias === 0 ? 'Hoy' : e.dias}${e.dias ? `<small>${e.dias === 1 ? 'día' : 'días'}</small>` : ''}</div><div><b>${esc(e.tipo)}</b><span>${fechaLarga(deIso(e.fecha))}${e.hora ? ' · ' + e.hora : ''}${e.nota ? ' · ' + esc(e.nota) : ''}</span></div></button>`).join('')}</div>`
            : `<p class="sub">Sin parciales ni entregas cargados.</p>`}
        </section>
        ${P && (m.examenes || []).length ? `<section class="panel-hoy"><h2 class="h-chico">Exámenes de la app</h2><div class="exs">${m.examenes.map(e => { const s = P.sims.find(x => x.id === e.id);
          return `<a class="ex" href="${m.app}"><div>${esc(e.t)}<small>${esc(e.fecha)}</small></div>${s ? `<span class="nota ${s.pts >= e.ap ? 'ok' : 'no'}">${s.pts} pts</span>` : '<span class="nota">sin rendir</span>'}</a>`; }).join('')}</div></section>` : ''}
        ${pedidosNLM(m)}
      </aside>
    </div>

    ${m.unidades?.length ? `<div class="tit-seccion"><h2>Plan de unidades</h2><span class="nota">tocá el estado para avanzarlo</span></div>
      <div class="plan-u">${m.unidades.map((u, k) => { const e = est.unidades[u.n] || 0, p = P && P.per[k], pc = p && p.t ? Math.round(p.h / p.t * 100) : 0;
        return `<div class="unidad${p ? ' con-app' : ''}"><span class="n">${u.n}</span><div><b>${esc(u.t)}</b>${u.sub ? `<small>${esc(u.sub)}</small>` : ''}
          ${p ? `<div class="ubar"><i style="width:${pc}%"></i></div><div class="umeta">${u.secs ? (p.leida ? `<span class="ok">${ico('check')}teoría leída</span>` : '<span>teoría sin leer</span>') : ''}<span>${p.h} de ${p.t} tarjetas</span>${p.aT ? `<span>${p.aH} de ${p.aT} ${esc(m.actsNom)}</span>` : ''}</div>` : ''}</div>
          <div class="u-acc">${m.pres ? `<a class="icono-btn" href="${m.pres}#u${u.n}" aria-label="La unidad ${u.n} en la presentación" title="Verla en la presentación">${ico('play')}</a>` : ''}
          <button class="estado-u" data-u="${u.n}" data-e="${e}" aria-label="Estado de la unidad ${u.n}: ${ESTADOS[e]}">${ESTADOS[e]}</button></div></div>`; }).join('')}</div>` : ''}
  </div>`;

  const repintar = () => mundo(el, id);
  $('#focoM', el).onclick = async () => { (await import('../reloj.js')).elegir(id, ''); sessionStorage.setItem('fluo_auto', '1'); location.hash = '#/foco'; };
  $('#estadoM', el).onchange = e => { est.estado = e.target.value; guardar(); if (est.estado === 'aprobada') avisar(`¡${esc(m.corto)} aprobada!`, 'fiesta'); repintar(); };
  $('#addCl', el).onclick = () => editarClase({ materia: id }, repintar);
  $('#addEv', el).onclick = () => editarEvento({ materia: id }, repintar);
  $$('[data-cl]', el).forEach(b => b.onclick = () => editarClase(S.clases.find(c => c.id === b.dataset.cl), repintar));
  $$('[data-ev]', el).forEach(b => b.onclick = () => editarEvento(S.eventos.find(e => e.id === b.dataset.ev), repintar));
  $$('.estado-u', el).forEach(b => b.onclick = () => {
    const n = b.dataset.u, e = ((est.unidades[n] || 0) + 1) % 4;
    est.unidades[n] = e; guardar();
    b.dataset.e = e; b.textContent = ESTADOS[e]; b.setAttribute('aria-label', `Estado de la unidad ${n}: ${ESTADOS[e]}`);
    const pu = avanceUnidades(m); $('.barra-av i', el).style.width = Math.round(pu * 100) + '%';
    if (e === 3 && m.unidades.every(u => (est.unidades[u.n] || 0) === 3)) avisar('Todas las unidades listas', 'fiesta');
    else if (e === 3) avisar(`Unidad ${n} lista`, 'bien');
  });
  $$('[data-copiar]', el).forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(m.prompts[+b.dataset.copiar]); b.innerHTML = ico('check'); avisar('Pedido copiado'); }
    catch { avisar('No se pudo copiar: seleccionalo a mano', 'ups'); }
    setTimeout(() => { b.innerHTML = ico('copy'); }, 1800);
  });
  $('#copiar', el)?.addEventListener('click', () => { navigator.clipboard?.writeText(`Armá la materia ${m.id} con el pedido de Flúo (materias/${m.id}/pedido.md).`); avisar('Pedido copiado'); });
  $('#borrarM', el)?.addEventListener('click', () => {
    if (!confirm(`¿Quitar ${m.nombre} de Flúo? Los archivos que guardaste en la carpeta quedan donde están.`)) return;
    quitar('extras', id); S.materias = S.materias.filter(x => x.id !== id); guardar(); location.hash = '#/materias';
  });
}

export default {
  titulo: args => args.length ? (materia(args[0]) || {}).nombre || 'Materia' : 'Materias',
  render(el, args) {
    if (location.hash.startsWith('#/materia/')) mundo(el, args[0]); else lista(el);
  },
};
