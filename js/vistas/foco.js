/* Foco: el reloj de estudio con su mezcla de sonido. Es la única vista oscura: se apaga la luz y se estudia. */
import { $, $$, ico, esc, hoyIso, iso, lunesDe } from '../util.js';
import { estado, guardar, materias, materia } from '../store.js';
import { fluo } from '../mascota.js';
import * as sonido from '../sonido.js';
import { MODOS, reloj, alTick, iniciar, pausar, reiniciar, saltar, cambiarModo, elegir, preparar, minutosDelDia, racha, frase, mmss } from '../reloj.js';
import { avisar } from '../app.js';

const PRESETS = {
  lectura:   { nombre: 'Lectura', ic: 'books', m: { lofi: 0.5, estilo: 'lofi', binaural: 0.3, onda: 'alfa', ruido: 0, lluvia: 0.2 } },
  ejercicios:{ nombre: 'Ejercicios', ic: 'calculator', m: { lofi: 0, binaural: 0.4, onda: 'beta', ruido: 0.45, color: 'marron', lluvia: 0 } },
  noche:     { nombre: 'Noche', ic: 'moon-stars', m: { lofi: 0.5, estilo: 'jazz', binaural: 0, ruido: 0, lluvia: 0.45 } },
  piano:     { nombre: 'Piano y lluvia', ic: 'piano-keys', m: { lofi: 0.55, estilo: 'piano', binaural: 0, ruido: 0, lluvia: 0.5 } },
  silencio:  { nombre: 'Ruido marrón', ic: 'waves', m: { lofi: 0, binaural: 0, ruido: 0.55, color: 'marron', lluvia: 0 } },
};
const FASE = { foco: 'foco', corta: 'pausa corta', larga: 'pausa larga' };
let quitarTick = null, quitarSon = null, teclas = null, lluviaAnim = null;

function canal(k, ic, titulo, extra, sub) {
  const v = estado().foco.mezcla[k] || 0;
  return `<div class="canal">${ico(ic)}<label for="v-${k}">${titulo}<small>${sub}</small></label>${extra || '<span></span>'}
    <input type="range" id="v-${k}" data-k="${k}" min="0" max="1" step="0.01" value="${v}" aria-label="Volumen de ${titulo}"></div>`;
}

function escena(color) {
  return `<div class="escena" aria-hidden="true">
    <div class="mancha m1" style="background:${color}"></div><div class="mancha m2"></div>
    <canvas class="lluvia-cv"></canvas></div>`;
}

/* la lluvia se ve sólo si suena */
function animarLluvia(cv) {
  const ctx = cv.getContext('2d'); let gotas = [], raf;
  const medir = () => { cv.width = cv.offsetWidth * devicePixelRatio; cv.height = cv.offsetHeight * devicePixelRatio; };
  medir(); addEventListener('resize', medir);
  for (let i = 0; i < 140; i++) gotas.push({ x: Math.random(), y: Math.random(), v: 0.5 + Math.random(), l: 8 + Math.random() * 14 });
  const cuadro = () => {
    const nv = estado().foco.mezcla.lluvia * (sonido.sonando() ? 1 : 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (nv > 0) {
      ctx.strokeStyle = `rgba(190,200,255,${0.12 + nv * 0.25})`; ctx.lineWidth = devicePixelRatio;
      ctx.beginPath();
      for (const g of gotas.slice(0, 40 + nv * 100)) {
        g.y += g.v * 0.012; if (g.y > 1.05) { g.y = -0.05; g.x = Math.random(); }
        const x = g.x * cv.width, y = g.y * cv.height; ctx.moveTo(x, y); ctx.lineTo(x - 2, y + g.l * devicePixelRatio);
      }
      ctx.stroke();
    }
    raf = requestAnimationFrame(cuadro);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) cuadro();
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', medir); };
}

export default {
  titulo: 'Foco',
  clase: 'oscura',
  render(el) {
    const S = estado(), a = S.foco.ajustes, M = S.foco.mezcla, R = reloj();
    const ms = materias().filter(m => m.estado !== 'aprobada');
    if (!R.materia && ms[0]) elegir(ms[0].id, '');
    const mat = materia(R.materia) || { color: '#7C4DFF', estilo: 'ninguno' };
    const lun = lunesDe(new Date()); let semana = 0; for (let i = 0; i < 7; i++) { const d = new Date(lun); d.setDate(d.getDate() + i); semana += minutosDelDia(iso(d)); }
    const r = 46, L = 2 * Math.PI * r;
    el.innerHTML = `<section class="foco">${escena(mat.color)}
      <div class="contenido">
        <div class="reloj-zona">
          <div class="modos" role="group" aria-label="Modo">${Object.entries(MODOS).map(([k, m]) => `<button class="chip" data-modo="${k}" aria-pressed="${a.modo === k}" title="${m.dice}">${m.nombre}</button>`).join('')}</div>
          <div class="que-estudio">
            <select id="fMat" aria-label="Materia">${ms.map(m => `<option value="${m.id}" ${m.id === R.materia ? 'selected' : ''}>${esc(m.corto)}</option>`).join('')}<option value="" ${!R.materia ? 'selected' : ''}>Otra cosa</option></select>
            <input id="fTarea" placeholder="¿Qué vas a hacer en este bloque?" value="${esc(R.tarea)}" autocomplete="off" maxlength="80">
          </div>
          <div class="reloj" id="reloj">
            <svg viewBox="0 0 100 100" aria-hidden="true"><circle class="pista" cx="50" cy="50" r="${r}"/><circle class="trazo" id="trazo" cx="50" cy="50" r="${r}" stroke-dasharray="${L}" stroke-dashoffset="0"/></svg>
            <div class="centro"><span class="estado" id="fase"></span><span class="tiempo" id="tiempo" role="timer" aria-live="off"></span>
              <span class="ciclos" id="ciclos"></span></div>
            <div class="compa" id="compa"></div>
          </div>
          <div class="controles">
            <button class="icono-btn osc" id="bReset" aria-label="Volver a empezar este bloque">${ico('arrow-counter-clockwise')}</button>
            <button class="btn" id="bPlay"></button>
            <button class="icono-btn osc" id="bSaltar" aria-label="Saltar a lo que sigue">${ico('skip-forward')}</button>
            <button class="icono-btn osc" id="bFull" aria-label="Pantalla completa">${ico('arrows-out')}</button>
          </div>
          <p class="frase-reloj mano" id="frase"></p>
          <div class="foco-stats"><span><b>${minutosDelDia(hoyIso())}</b> min hoy</span><span><b>${Math.floor(semana / 60)} h ${semana % 60}</b> esta semana</span><span><b>${racha()}</b> días seguidos</span></div>
        </div>

        <aside class="mezclador" aria-label="Sonido">
          <div class="fila" style="justify-content:space-between"><h3>${ico('headphones')}Sonido</h3><button class="btn chico" id="bSon"></button></div>
          <div class="presets">${Object.entries(PRESETS).map(([k, p]) => `<button class="chip" data-pre="${k}">${ico(p.ic)}${p.nombre}</button>`).join('')}</div>
          ${canal('lofi', 'music-notes', 'Música', `<select id="sEstilo" aria-label="Estilo">${Object.entries(sonido.ESTILOS_MUSICA).map(([k, e]) => `<option value="${k}" ${M.estilo === k ? 'selected' : ''}>${e.nombre}</option>`).join('')}</select>`, 'se compone en el momento, nunca se repite')}
          ${canal('binaural', 'wave-sine', 'Binaural', `<select id="sOnda" aria-label="Frecuencia">${Object.entries(sonido.ONDAS).map(([k, o]) => `<option value="${k}" ${M.onda === k ? 'selected' : ''}>${o.nombre}</option>`).join('')}</select>`, sonido.ONDAS[M.onda].dice + ' · con auriculares')}
          ${canal('ruido', 'waves', 'Ruido', `<select id="sColor" aria-label="Color del ruido">${Object.entries(sonido.COLORES).map(([k, c]) => `<option value="${k}" ${M.color === k ? 'selected' : ''}>${c}</option>`).join('')}</select>`, 'tapa las voces de alrededor')}
          ${canal('lluvia', 'cloud-rain', 'Lluvia', '', 'cama de lluvia con gotas sueltas')}
          <p class="nota">Todo se genera en tu navegador: no usa datos y funciona sin internet. Los binaurales son ambiente: con auriculares se escucha un pulso lento.</p>
          <details class="aj-reloj"><summary>${ico('sliders-horizontal')}Ajustes del reloj</summary>
            <div class="grilla3">
              <label class="campo">Foco<input type="number" id="aFoco" min="1" max="180" value="${a.foco}"></label>
              <label class="campo">Pausa<input type="number" id="aCorta" min="1" max="60" value="${a.corta}"></label>
              <label class="campo">Larga<input type="number" id="aLarga" min="1" max="90" value="${a.larga}"></label></div>
            <label class="campo">Bloques hasta la pausa larga<input type="number" id="aCiclos" min="1" max="10" value="${a.ciclos}"></label>
            <label class="check"><input type="checkbox" id="aAuto" ${a.auto ? 'checked' : ''}> Seguir solo con lo que viene</label>
            <button class="btn chico sec" id="aNotif">${ico('bell')}Avisarme aunque esté en otra app</button>
          </details>
        </aside>
      </div></section>`;

    const $t = $('#tiempo', el), $tr = $('#trazo', el), $fa = $('#fase', el), $ci = $('#ciclos', el), $pl = $('#bPlay', el), $rl = $('#reloj', el), $co = $('#compa', el), $fr = $('#frase', el);
    let humor = '';
    const pintar = R => {
      $t.textContent = mmss(R.restante);
      $tr.style.strokeDashoffset = L * (1 - R.restante / (R.total || 1));
      $fa.textContent = FASE[R.fase];
      $rl.classList.toggle('pausa', R.fase !== 'foco');
      $ci.innerHTML = Array.from({ length: S.foco.ajustes.ciclos }, (_, i) => `<i class="${i < R.hechos % S.foco.ajustes.ciclos ? 'hecho' : ''}"></i>`).join('');
      $pl.innerHTML = R.corriendo ? `${ico('pause')}Pausar` : `${ico('play')}${R.restante < R.total ? 'Seguir' : 'Empezar'}`;
      const h = R.fase !== 'foco' ? 'zzz' : R.corriendo ? 'lee' : 'hola';
      if (h !== humor) { humor = h; $co.innerHTML = fluo(h, { px: 86, color: (materia(R.materia) || {}).color || '#FFC200', accesorio: (materia(R.materia) || {}).estilo || 'ninguno' }); }
      $fr.textContent = R.fase !== 'foco' ? frase('pausa', R.hechos) : !R.corriendo && R.restante === R.total ? frase('antes') : '';
    };
    pintar(R); quitarTick = alTick(pintar);

    const sonBtn = () => { $('#bSon', el).innerHTML = sonido.sonando() ? `${ico('pause')}Apagar` : `${ico('speaker-high')}Encender`; };
    sonBtn(); quitarSon = sonido.alCambiarSonido(sonBtn);
    sonido.aplicar(M);
    const hayMezcla = () => ['lofi', 'binaural', 'ruido', 'lluvia'].some(k => M[k] > 0);
    const arrancar = () => { iniciar(); if (hayMezcla() && !sonido.sonando()) sonido.encender(); };

    $pl.onclick = () => reloj().corriendo ? pausar() : arrancar();
    $('#bReset', el).onclick = reiniciar;
    $('#bSaltar', el).onclick = saltar;
    $('#bFull', el).onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.querySelector('.foco').requestFullscreen?.();
    $('#bSon', el).onclick = () => sonido.sonando() ? sonido.apagar() : sonido.encender();
    $$('[data-modo]', el).forEach(b => b.onclick = () => {
      if (reloj().corriendo) { avisar('Pausá el reloj para cambiar de modo', 'ups'); return; }
      cambiarModo(b.dataset.modo); $$('[data-modo]', el).forEach(x => x.setAttribute('aria-pressed', x === b));
      ['foco', 'corta', 'larga', 'ciclos'].forEach(k => { const i = $('#a' + k[0].toUpperCase() + k.slice(1), el); if (i) i.value = S.foco.ajustes[k]; });
    });
    $('#fMat', el).onchange = e => { elegir(e.target.value, $('#fTarea', el).value); const m = materia(e.target.value); if (m) $('.mancha.m1', el).style.background = m.color; humor = ''; pintar(reloj()); };
    $('#fTarea', el).oninput = e => elegir($('#fMat', el).value, e.target.value);

    let espera;
    const guardarMezcla = () => { clearTimeout(espera); espera = setTimeout(guardar, 400); };
    $$('.canal input[type=range]', el).forEach(i => i.oninput = () => {
      M[i.dataset.k] = +i.value; sonido.nivel(i.dataset.k, +i.value); guardarMezcla();
      if (+i.value > 0 && !sonido.sonando()) sonido.encender();
    });
    $('#sEstilo', el).onchange = e => { M.estilo = e.target.value; sonido.elegirEstilo(M.estilo); guardarMezcla(); };
    $('#sOnda', el).onchange = e => { M.onda = e.target.value; sonido.elegirOnda(M.onda); e.target.closest('.canal').querySelector('small').textContent = sonido.ONDAS[M.onda].dice + ' · con auriculares'; guardarMezcla(); };
    $('#sColor', el).onchange = e => { M.color = e.target.value; sonido.elegirColor(M.color); guardarMezcla(); };
    $$('[data-pre]', el).forEach(b => b.onclick = () => {
      const p = PRESETS[b.dataset.pre].m;
      Object.assign(M, { lofi: 0, binaural: 0, ruido: 0, lluvia: 0 }, p); guardar();
      sonido.aplicar(M); sonido.elegirEstilo(M.estilo); sonido.elegirOnda(M.onda); sonido.elegirColor(M.color);
      $$('.canal input[type=range]', el).forEach(i => i.value = M[i.dataset.k] || 0);
      $('#sEstilo', el).value = M.estilo; $('#sOnda', el).value = M.onda; $('#sColor', el).value = M.color;
      if (!sonido.sonando()) sonido.encender();
      $$('[data-pre]', el).forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    const num = (id, k, min, max) => $(id, el).onchange = e => { S.foco.ajustes[k] = Math.max(min, Math.min(max, Math.round(+e.target.value || min))); e.target.value = S.foco.ajustes[k];
      S.foco.ajustes.modo = 'libre'; $$('[data-modo]', el).forEach(x => x.setAttribute('aria-pressed', x.dataset.modo === 'libre')); guardar(); if (!reloj().corriendo) preparar(); };
    num('#aFoco', 'foco', 1, 180); num('#aCorta', 'corta', 1, 60); num('#aLarga', 'larga', 1, 90); num('#aCiclos', 'ciclos', 1, 10);
    $('#aAuto', el).onchange = e => { S.foco.ajustes.auto = e.target.checked; guardar(); };
    $('#aNotif', el).onclick = async () => {
      if (!('Notification' in window)) return avisar('Este navegador no tiene avisos', 'ups');
      const p = await Notification.requestPermission();
      avisar(p === 'granted' ? 'Listo: te aviso cuando termine cada bloque' : 'Sin permiso no puedo avisarte fuera de Flúo', p === 'granted' ? 'bien' : 'ups');
    };
    teclas = e => { if (e.code === 'Space' && !e.target.closest('input,select,textarea,button')) { e.preventDefault(); $pl.click(); } };
    addEventListener('keydown', teclas);
    lluviaAnim = animarLluvia($('.lluvia-cv', el));

    if (sessionStorage.getItem('fluo_auto')) { sessionStorage.removeItem('fluo_auto'); arrancar(); }
  },
  salir() { quitarTick?.(); quitarSon?.(); lluviaAnim?.(); removeEventListener('keydown', teclas); },
};
