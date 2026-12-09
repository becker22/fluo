/* Hoy: la portada. La próxima clase como un boleto, lo que viene, el foco de la semana y el estante de materias. */
import { ico, esc, DIAS, DIAS_C, fechaLarga, hoyIso, iso, deIso, lunesDe, cuandoFalta } from '../util.js';
import { estado, guardar, materias, materia, progresoApp } from '../store.js';
import { fluo } from '../mascota.js';
import { patron, stk } from '../temas.js';
import { proximas, clasesDelDia, examenesQueVienen, eventosEntre, faltaTexto } from '../cursada.js';
import { minutosDelDia, racha, elegir } from '../reloj.js';
import { aplicarTema, esOscuro } from '../app.js';
import { avance, titular, frase, otraFrase } from '../campus.js';

/* la portada lleva frase (memoria «Frases por momento»): sobre el proceso, nunca sobre la materia; rota por día */
const PORTADA = ['Un día ordenado vale por tres.', 'Primero lo difícil, después lo demás.', 'Elegí un solo bloque y empezá por ahí.',
  'Hoy alcanza con avanzar un poco.', 'Lo que está anotado no se olvida.', 'Mirá lo que viene y repartilo en días.', 'Constancia le gana a intensidad.'];

const saludo = () => { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches'; };
const hm = min => min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ' ' + (min % 60) + ' min' : ''}` : `${min} min`;

/* la tapa del estante. Las materias con app llevan la ilustración del campus y el progreso real de la app;
   las nuevas, su patrón y su Flúo con el objeto de su mundo */
export function tapa(m) {
  const p = avance(m), r = 21, L = 2 * Math.PI * r;
  const aro = `<div class="anillo" title="${m.ilus ? 'Lo que hiciste de la app' : 'Unidades marcadas'}"><svg viewBox="0 0 52 52"><circle class="pista" cx="26" cy="26" r="${r}"/><circle class="valor" cx="26" cy="26" r="${r}" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p)}"/></svg><b>${Math.round(p * 100)}%</b></div>`;
  if (m.ilus) return `<a class="tapa-m con-ilus" href="#/materia/${m.id}" style="--c:${m.color};--co:${m.oscuro || m.color}">
    <div class="fila-t"><div class="corto">${esc(m.corto)}</div>${aro}</div>
    <div class="arte">${m.ilus}</div>
    <h3>${titular(m)}</h3></a>`;
  return `<a class="tapa-m" href="#/materia/${m.id}" style="--c:${m.color}">
    ${patron(m.estilo)}
    <div><div class="corto">${esc(m.corto)}${m.propia && m.estado === 'en-armado' ? ' · en armado' : ''}</div></div>
    <h3>${esc(m.nombre)}</h3>
    <div class="pie">${fluo('lee', { color: m.color, accesorio: m.estilo, clase: 'quieto' })}${aro}</div></a>`;
}
export function avanceUnidades(m) {
  const u = m.unidades || [], est = (estado().materias.find(x => x.id === m.id) || {}).unidades || {};
  if (!u.length) return 0;
  return u.reduce((a, x) => a + (est[x.n] || 0), 0) / (u.length * 3);
}

function boleto() {
  const [c] = proximas(1);
  if (!c) return `<div class="vacio">${fluo('hola', { px: 58 })}<div><b>Cargá tus horarios</b><p>Con tus clases cargadas, acá ves la próxima: materia, aula y cuánto falta.</p>
    <a class="btn chico" href="#/agenda/nueva" style="margin-top:10px">${ico('plus')}Cargar horarios</a></div></div>`;
  const m = materia(c.materia) || { corto: 'Clase', nombre: 'Clase', color: '#5B57D1' };
  const d = deIso(c.fecha);
  const cuando = c.enCurso ? `Ahora · hasta las ${c.fin}` : c.k === 0 ? 'Hoy' : c.k === 1 ? 'Mañana' : `El ${DIAS[d.getDay()]} ${d.getDate()}`;
  const falta = c.enCurso ? 'en curso' : c.k === 0 ? faltaTexto(c.faltaMin) : cuandoFalta(c.k);
  return `<article class="boleto" style="--mat:${m.color}" aria-label="Próxima clase">
    <div class="izq">
      <div class="cuando">${cuando} · ${esc(c.tipo || 'Clase')}</div>
      <div class="materia"><span>${esc(m.nombre)}</span></div>
      <div class="datos">
        ${c.aula ? `<div>${ico('map-pin')}${esc(c.aula)}</div>` : ''}
        ${c.docente ? `<div>${ico('chalkboard-teacher')}${esc(c.docente)}</div>` : ''}
        <div>${ico('clock')}${c.ini} a ${c.fin}</div>
      </div>
    </div>
    <div class="der"><span class="hora">${c.ini}</span><span class="falta">${falta}</span></div>
  </article>`;
}

function tuDia() {
  const h = hoyIso(), cl = clasesDelDia(h), ev = eventosEntre(h, h), ahora = new Date().getHours() * 60 + new Date().getMinutes();
  if (!cl.length && !ev.length) return `<p class="nota-dia">${ico('sun')} Hoy no tenés clases cargadas.</p>`;
  const filas = [
    ...cl.map(c => ({ h: c.ini, fin: c.fin, m: materia(c.materia), t: c.tipo || 'Clase', d: c.aula, pasada: (+c.fin.slice(0, 2) * 60 + +c.fin.slice(3)) < ahora })),
    ...ev.map(e => ({ h: e.hora || '—', m: materia(e.materia), t: e.tipo, d: e.aula || e.nota, ev: true })),
  ].sort((a, b) => a.h.localeCompare(b.h));
  return `<div class="linea-dia">${filas.map(f => `<div class="clase-mini${f.pasada ? ' pasada' : ''}" style="--c:${f.m ? f.m.color : '#6B6890'}">
    <span class="h">${f.h}</span><span class="b"></span>
    <div><b>${esc(f.m ? f.m.nombre : 'Sin materia')}</b><span>${esc(f.t)}${f.d ? ' · ' + esc(f.d) : ''}${f.fin ? ' · hasta ' + f.fin : ''}</span></div></div>`).join('')}</div>`;
}

function loQueViene() {
  const ex = examenesQueVienen(75).slice(0, 4);
  if (!ex.length) return `<div class="vacio chico">${ico('calendar-plus')}<div><b>Sin fechas cargadas</b><p>Agregá parciales y entregas: acá ves cuántos días faltan.</p>
    <a class="btn chico sec" href="#/agenda/examen" style="margin-top:8px">${ico('plus')}Agregar fecha</a></div></div>`;
  return `<div class="cuenta">${ex.map(e => { const m = materia(e.materia) || { nombre: '', color: '#6B6890' };
    return `<a class="examen-c" href="#/materia/${e.materia}" style="--c:${m.color}"><div class="dias">${e.dias === 0 ? 'Hoy' : e.dias}${e.dias ? `<small>${e.dias === 1 ? 'día' : 'días'}</small>` : ''}</div>
      <div><b>${esc(e.tipo)} · ${esc(m.corto || m.nombre)}</b><span>${fechaLarga(deIso(e.fecha))}${e.hora ? ' · ' + e.hora : ''}${e.aula ? ' · ' + esc(e.aula) : ''}</span></div></a>`; }).join('')}</div>`;
}

function semana() {
  const lun = lunesDe(new Date()), dias = [];
  for (let i = 0; i < 7; i++) { const d = new Date(lun); d.setDate(d.getDate() + i); dias.push({ k: iso(d), n: DIAS_C[d.getDay()], min: minutosDelDia(iso(d)) }); }
  const max = Math.max(60, ...dias.map(d => d.min)), total = dias.reduce((a, d) => a + d.min, 0), r = racha();
  return `<div class="tarjeta-sem">
    <div class="fila" style="justify-content:space-between"><div><b class="num">${hm(total)}</b><span class="sub">de foco esta semana</span></div>
    ${r >= 3 ? `<div class="racha">${stk('racha', '', 64)}<span><b>${r}</b> días seguidos</span></div>` : r ? `<span class="sub">${r} ${r === 1 ? 'día' : 'días'} seguidos</span>` : ''}</div>
    <div class="semana-barras" aria-label="Minutos de foco por día">${dias.map(d => `<div class="${d.k === hoyIso() ? 'hoy' : ''}" title="${d.min} min"><i style="height:${Math.round(d.min / max * 100)}%"></i>${d.n}</div>`).join('')}</div></div>`;
}

function focoRapido() {
  const ex = examenesQueVienen(30)[0], ms = materias().filter(m => m.estado !== 'aprobada');
  const sug = ex ? ex.materia : (ms[0] || {}).id;
  return `<div class="foco-rapido">${fluo('lee', { px: 54, clase: 'quieto' })}<div><b>Un bloque de ${estado().foco.ajustes.foco} minutos</b>
    <select id="focoMat" aria-label="Materia">${ms.map(m => `<option value="${m.id}" ${m.id === sug ? 'selected' : ''}>${esc(m.corto)}</option>`).join('')}</select></div>
    <button class="btn" id="focoYa">${ico('play')}Empezar</button></div>`;
}

export default {
  titulo: 'Hoy',
  render(el) {
    const S = estado(), ex = examenesQueVienen(4)[0];
    const globo = ex ? `${ex.dias === 0 ? 'Hoy' : ex.dias === 1 ? 'Mañana' : `En ${ex.dias} días`} tenés ${ex.tipo.toLowerCase()} de ${esc((materia(ex.materia) || {}).corto || '')}.` : PORTADA[new Date().getDate() % PORTADA.length];
    el.innerHTML = `<div class="vista">
      <div class="encab"><p class="hoy-fecha">${fechaLarga(new Date())}</p>
        <div class="fila"><button class="icono-btn" id="tema" aria-label="Cambiar tema">${ico(esOscuro() ? 'sun' : 'moon')}</button>
        <a class="icono-btn" href="#/ajustes" aria-label="Ajustes">${ico('gear-six')}</a></div></div>
      <section class="saludo">${fluo(ex ? 'foco' : 'hola', { px: 74 })}<div><p class="globo-h">${globo}</p><h1>${saludo()}, ${esc(S.perfil.nombre)}</h1></div></section>
      <div class="hoy-grid">
        <div>${boleto()}<div class="tit-seccion"><h2>Tu día</h2><a class="btn fantasma chico" href="#/agenda">${ico('calendar-blank')}Semana</a></div>${tuDia()}</div>
        <div class="col-der">
          <section class="panel-hoy">${ex && ex.dias <= 7 ? stk('tiempo', 'stk-esquina', 54) : ''}<h2 class="h-chico">Lo que viene</h2>${loQueViene()}</section>
          ${focoRapido()}
          <section class="panel-hoy">${semana()}</section>
        </div>
      </div>
      <div id="frase"></div>
      <div class="tit-seccion"><h2>Tus materias</h2><span class="nota">${materias().length} en el estante</span></div>
      <div class="estante">${materias().map(tapa).join('')}
        <a class="tapa-m nueva" href="#/nueva">${ico('plus')}<b>Nueva materia</b><span>Cargás el programa y el material, y se arma su mundo</span></a></div>
    </div>`;
    const pintarFrase = anim => {
      const caja = el.querySelector('#frase'); caja.innerHTML = frase(materia, anim);
      caja.querySelector('[data-otra]')?.addEventListener('click', () => { otraFrase(); pintarFrase(true); });
    };
    pintarFrase(false);
    el.querySelector('#tema').onclick = () => {
      S.perfil.tema = esOscuro() ? 'claro' : 'oscuro'; guardar(); aplicarTema();
      el.querySelector('#tema').innerHTML = ico(esOscuro() ? 'sun' : 'moon');
    };
    el.querySelector('#focoYa').onclick = () => {
      elegir(el.querySelector('#focoMat').value, '');
      sessionStorage.setItem('fluo_auto', '1'); location.hash = '#/foco';
    };
  },
};
