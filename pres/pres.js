/* ══════════ PRESENTACIÓN PRO · el motor ══════════
   Recibe los datos de una materia (los bloques de teoría que usa la app y las preguntas de los exámenes reales) y compone
   las escenas: portada, mapa del parcial, portada de cada módulo, conceptos, definiciones, comparaciones, procesos, datos,
   trampas de examen, demostraciones interactivas, preguntas, repaso con tarjetas y cierre. No escribe contenido: lo ordena.
   Modos: completa, repaso (lo mínimo), práctica (sólo preguntas) y vision board (el resumen rápido para video). */
import { fluo, CSS_FLUO } from '../js/mascota.js';
import { patron } from '../js/temas.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ico = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const REDUCIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STK = n => `<img class="stk stk-${n}" src="../../img/stk/${n}.webp" alt="" decoding="async">`;
const texto = h => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const CAJA = { azul: '#E3ECFF', verde: '#DDF4E8', amarilla: '#FFF6CC', rosa: '#FDE3EF' };
/* frases sólo en la portada de módulo y en los cierres (memoria «Frases por momento») */
const FRASE_PORTADA = ['Un módulo por vez.', 'Leelo una vez entero, después volvé a lo marcado.', 'Lo resaltado es lo que pregunta la cátedra.', 'Primero entender, después memorizar.', 'Último tramo: el que ordena todo lo anterior.'];
const EX = () => /-final$/.test(P.id) ? 'final' : 'parcial';   // qué se rinde con esta presentación
const FRASE_CIERRE = ['Uno menos.', 'Lo que entendiste hoy ya no se va.', 'Pausa corta y seguimos.', 'Bien ahí: anotá lo que te costó.', 'Listo el parcial entero. Ahora, a practicar.'];

const MOD = () => (P && P.textos && P.textos.modulo) || 'Módulo', DELMOD = () => (P && P.textos && P.textos.delModulo) || 'del módulo';
let P, escenas = [], todas = [], i = 0, modo = 'completa', auto = null, grabador = null, tl = null;

const fraseFinal = () => P.resueltos ? 'Todos los TP, resueltos. Ahora hacelos sin mirar.' : `Listo el ${EX()} entero. Ahora, a practicar.`;

/* ══════════ componer ══════════ */
function componer(datos) {
  const out = [];
  const deck = { color: datos.color };
  out.push({ tipo: 'portada', t: 'Portada', modos: ['completa', 'repaso', 'practica', 'vision'] });
  out.push({ tipo: 'mapa', t: P.resueltos ? 'El mapa de los TP' : `El mapa del ${EX()}`, modos: ['completa', 'repaso', 'vision'] });
  datos.modulos.forEach((m, k) => {
    const base = { mod: m, c: m.c };
    out.push({ ...base, tipo: 'modulo', t: `${MOD()} ${m.r} · ${m.t}`, frase: FRASE_PORTADA[k % FRASE_PORTADA.length], modos: ['completa', 'repaso', 'practica', 'vision'] });
    let tema = '', fuente = '', parrafos = [];
    const volcar = () => {
      if (!parrafos.length) return;
      let grupo = [], largo = 0, parte = 0;
      const cerrar = () => { if (grupo.length) out.push({ ...base, tipo: 'concepto', t: tema || m.t, ps: grupo, fuente, parte: parte++, modos: ['completa'] }); grupo = []; largo = 0; };
      for (const p of parrafos) { const l = texto(p).length; if (grupo.length && (grupo.length >= 2 || largo + l > 640)) cerrar(); grupo.push(p); largo += l; }
      cerrar(); parrafos = [];
    };
    for (const b of m.bloques) {
      const [k2] = b;
      if (k2 !== 'p') volcar();
      if (k2 === 't') { tema = b[1]; fuente = b[2] || ''; }
      else if (k2 === 'p') parrafos.push(b[1]);
      else if (k2 === 'caja') out.push({ ...base, tipo: 'definicion', t: b[2], def: b[3], color: b[1], rot: rotulo(b), tema, fuente, modos: esConcepto(b) ? ['completa', 'repaso', 'vision'] : ['completa'] });
      else if (k2 === 'tabla') out.push({ ...base, tipo: 'tabla', t: b[1].map(texto).filter(Boolean).join(' · '), cab: b[1], filas: b[2], nota: b[3] || '', tema, fuente, modos: ['completa', 'repaso'] });
      else if (k2 === 'pasos') out.push({ ...base, tipo: 'pasos', t: b[1], pasos: b[2], tema, fuente, modos: ['completa', 'repaso'] });
      else if (k2 === 'dato') out.push({ ...base, tipo: 'dato', t: 'Un dato', html: b[1], tema, fuente, modos: ['completa', 'vision'] });
      else if (k2 === 'ojo') out.push({ ...base, tipo: 'ojo', t: `Ojo en el ${EX()}`, html: b[1], tit: b[2] || '', tema, fuente, modos: ['completa', 'repaso'] });
      else if (k2 === 'ej') out.push({ ...base, tipo: 'ejercicio', t: b[1], enun: b[2], pasos: b[3], res: b[4] || '', fig: b[5] || '', ap: b[6] || '', tema, fuente, modos: ['completa', 'practica'] });
      else if (k2 === 'hoja') out.push({ ...base, tipo: 'hoja', t: b[1], html: b[2], tema, fuente, modos: ['completa', 'practica'] });
      else if (k2 === 'viz' && typeof VIZ !== 'undefined' && VIZ[b[1]]) out.push({ ...base, tipo: 'demo', t: 'Probalo', viz: b[1], tema, modos: ['completa'] });
    }
    volcar();
    // preguntas: cuatro en el recorrido (dos V/F y dos de opción), todas en práctica
    const qs = m.preguntas.map((q, j) => ({ ...q, j }));
    const elegidas = new Set([...qs.filter(q => 'vf' in q).slice(0, 2), ...qs.filter(q => q.ops).slice(0, 2)].map(q => q.j));
    qs.forEach(q => out.push({ ...base, tipo: 'quiz', t: `Pregunta ${(q.q.match(/^(\d+)\)/) || [])[1] || q.j + 1} · ${q.examen}`, q, modos: elegidas.has(q.j) ? ['completa', 'practica'] : ['practica'] }));
    if (!P.resueltos || definiciones(m).length + m.bloques.filter(b => b[0] === 'ojo').length) out.push({ ...base, tipo: 'repaso', t: `Repaso ${DELMOD()} ${m.r}`, modos: ['completa', 'repaso', 'vision'] });
    out.push({ ...base, tipo: 'cierre', t: `${MOD()} ${m.r}, ${(P.textos && P.textos.listo) || 'listo'}`, frase: k === datos.modulos.length - 1 ? fraseFinal() : FRASE_CIERRE[k % (FRASE_CIERRE.length - 1)], ultimo: k === datos.modulos.length - 1, modos: ['completa', 'repaso', 'practica'] });
  });
  if (!P.resueltos || datos.modulos.some(m => definiciones(m).length)) out.push({ tipo: 'vision', t: P.resueltos ? `Las claves de todos los ${MOD() === 'TP' ? 'TP' : MOD().toLowerCase() + 's'}` : `Todo el ${EX()} en una pantalla`, modos: ['completa', 'repaso', 'vision'] });
  return out.map(e => ({ ...e, c: e.c || deck.color }));
}

/* ══════════ pintar cada tipo ══════════ */
const kicker = e => e.mod ? `<div class="kicker a"><i></i>${MOD()} ${e.mod.r} · ${e.tema || e.mod.t}</div>` : '';
const fuente = e => e.mod ? `<p class="fuente">${P.corto} · ${MOD() === "TP" ? "TP" : MOD().toLowerCase()} ${e.mod.r} · ${(P.textos && P.textos.fuenteTeoria) || 'teoría de las fichas y clases de la cátedra'}</p>` : '';
/* las cajas de la teoría no son todas definiciones: el título dice qué son */
function rotulo(caja) {
  const [, color, tit] = caja, x = tit.toLowerCase();
  if (x.startsWith('caso')) return 'Caso';
  if (x.startsWith('ejemplo') || x.startsWith('el ejemplo')) return 'Ejemplo';
  if (x.includes('video')) return 'Del video';
  if (x.startsWith('¿')) return 'Para pensar';
  return color === 'azul' ? 'Concepto' : 'Clave';
}
const esConcepto = b => ['Concepto', 'Clave'].includes(rotulo(b));
const definiciones = m => m.bloques.filter(b => b[0] === 'caja' && esConcepto(b));
const cuenta = m => P.resueltos ? m.bloques.filter(b => b[0] === 'ej' || b[0] === 'hoja').length + m.preguntas.length : m.preguntas.length;
const enunciado = q => q.q.replace(/^\d+\)\s*/, '');

const PINTA = {
  portada: () => `<section class="escena e-portada">${patron(P.estilo)}
    <p class="materia a"><span>${P.corto}</span>${P.materia}</p>
    <h1 class="split">${P.titulo.replace(/(\S+)$/, '<em>$1</em>')}</h1>
    <p class="bajada a">${P.bajada}</p>
    <div class="pestanas a">${P.modulos.map(m => `<span style="--c:${m.c}">${m.r} · ${m.t.split(/[:,]/)[0]}</span>`).join('')}</div>
    <p class="catedra a">${P.catedra}</p>
    ${fluo('hola', { color: P.color, accesorio: P.estilo })}</section>`,

  mapa: () => {
    const tot = P.modulos.reduce((a, m) => a + cuenta(m), 0), T = textos();
    return `<section class="escena e-mapa"><div><div class="kicker a"><i></i>Antes de empezar</div>
      <h2 class="titulo split">${T.mapaTitulo}</h2>
      <p class="a" style="margin-top:2cqmin;max-width:40ch">${T.mapaTexto.replace('{n}', tot)}</p>
      <svg class="grafico a" id="grafico" viewBox="0 0 600 340" role="img" aria-label="${T.mapaAria}"></svg></div>
      <div class="postits${P.modulos.length > 9 ? ' muchos' : ''}">${P.modulos.map(m => `<div class="postit a" style="--c:${m.c}"><b>${m.r}</b>${m.t}</div>`).join('')}</div>
      <p class="fuente">${P.fuente}</p></section>`;
  },

  modulo: e => `<section class="escena e-modulo" style="--m:${e.mod.c}">${patron(P.estilo)}<span class="numero" aria-hidden="true">${e.mod.r}</span>
    <div class="kicker a"><i></i>${MOD()} ${e.mod.r}</div><h2 class="split">${e.mod.t}</h2><p class="sub a">${e.mod.sub}</p>
    <p class="frase a">${e.frase}</p>${fluo('hola', { color: P.color, accesorio: P.estilo })}</section>`,

  concepto: e => { const L = e.ps.reduce((a, p) => a + texto(p).length, 0); return `<section class="escena e-concepto ${L > 520 ? 'largo' : L < 330 ? 'corto' : ''}">${kicker({ ...e, tema: e.parte ? e.t : e.mod.t })}
    <h2 class="titulo split">${e.t}</h2>${e.fuente && !e.parte ? `<p class="nota-t a">${e.fuente}</p>` : ''}<div class="cuerpo">${e.ps.map(p => `<p class="a">${p}</p>`).join('')}</div>${fuente(e)}</section>`; },

  definicion: e => `<section class="escena e-definicion" style="--caja:${CAJA[e.color] || '#fff'}">${kicker(e)}<p class="rotulo a">${e.rot}</p>
    <div class="termino"><svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path class="trazo" d="M1 6 C 30 3, 70 3, 99 5"/></svg><span class="split">${e.t[0].toUpperCase() + e.t.slice(1)}</span></div>
    <p class="def a">${e.def}</p>${['Caso', 'Ejemplo', 'Del video'].includes(e.rot) ? STK('ejemplo') : ''}${fuente(e)}</section>`,

  tabla: e => {
    const n = e.cab.length, denso = e.filas.reduce((a, f) => a + f.map(texto).join('').length, 0) > 700;
    return `<section class="escena e-tabla ${denso ? 'denso' : ''}">${kicker(e)}
      <div class="tabla-p" style="--cols:${n}"><div class="fila-t">${e.cab.map(c => `<div class="cab a">${c}</div>`).join('')}</div>
      ${e.filas.map(f => `<div class="fila-t">${f.map((c, j) => `<div class="celda a" data-cab="${texto(e.cab[j])}">${c}</div>`).join('')}</div>`).join('')}
      ${e.nota ? `<p class="nota a">${e.nota}</p>` : ''}</div>${fuente(e)}</section>`;
  },

  pasos: e => `<section class="escena e-pasos">${kicker(e)}<h2 class="titulo split">${e.t[0].toUpperCase() + e.t.slice(1)}</h2>
    <div class="pasos-p" style="--n:${Math.min(e.pasos.length, 5)}"><svg class="linea" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><path class="trazo" d="M0 2 H100"/></svg>
    ${e.pasos.map((p, j) => `<div class="paso a"><span class="n">${j + 1}</span><div>${p}</div></div>`).join('')}</div>${fuente(e)}</section>`,

  dato: e => {
    const m = texto(e.html).match(/(\d+(?:[.,]\d+)?)\s?%/) || texto(e.html).match(/\b(\d{2,}(?:[.,]\d+)?)\b/);
    return `<section class="escena e-dato">${kicker(e)}<div class="cifra a" data-pct="${m && /%/.test(m[0]) ? parseFloat(m[1].replace(',', '.')) : ''}"><svg id="dona" viewBox="0 0 200 200" aria-hidden="true"></svg>
      <strong>${m ? m[0].replace(/\s/g, '') : ico('lightbulb')}</strong></div><p class="texto a">${e.html}</p>${STK('idea')}${fuente(e)}</section>`;
  },

  /* una práctica resuelta: el enunciado queda fijo y los pasos salen de a uno (→ destapa el siguiente; recién después pasa de escena) */
  ejercicio: e => `<section class="escena e-ejercicio">${kicker(e)}<h2 class="titulo a">${e.t[0].toUpperCase() + e.t.slice(1)}</h2>
    <div class="ej-cols"><div class="ej-izq a"><p class="ej-rot">Lo que pide</p><div class="ej-enun">${e.enun}</div>${e.ap ? `<p class="ej-ap">${e.ap}</p>` : ''}${e.fig ? `<div class="ej-fig" hidden>${e.fig}</div>` : ''}</div>
    <div class="ej-der a"><p class="ej-invita">Hacelo primero en tu hoja. Después destapá de a un paso y compará.</p>
    <ol class="ej-pasos">${e.pasos.map(p => `<li hidden>${p}</li>`).join('')}</ol>${e.res ? `<div class="ej-res" hidden><span>Resultado</span>${e.res}</div>` : ''}</div></div>
    <div class="acciones-q ej-acc a"><button class="btn-p" data-paso>${ico('eye')}<span>Ver el primer paso</span></button><button class="btn-p sec" data-todo>Ver todo</button><span class="ej-cont" aria-live="polite"></span></div></section>`,

  hoja: e => `<section class="escena e-hoja">${kicker(e)}<h2 class="titulo a">${e.t}</h2><div class="hoja-p a" tabindex="0">${e.html}</div>${fuente(e)}</section>`,

  ojo: e => `<section class="escena e-ojo"><div>${kicker(e)}<h2 class="split">${e.tit ? e.tit[0].toUpperCase() + e.tit.slice(1) : P.resueltos ? 'Ojo con esto' : `Ojo en el ${EX()}`}</h2><p class="texto a">${e.html}</p></div>
    ${fluo('foco', { color: P.color, accesorio: P.estilo })}${fuente(e)}</section>`,

  demo: e => `<section class="escena e-demo">${kicker(e)}<h2 class="titulo split" style="font-size:max(24px,5cqmin)">Probalo vos</h2>
    <div class="caja-demo demo a" id="demo"></div>${STK('ejemplo')}</section>`,

  quiz: e => {
    const q = e.q, vf = 'vf' in q, abierta = !vf && !q.ops;
    const txt = enunciado(q).replace(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g, (_, a) => `<span class="trampa-x">${a}</span>`);
    const multi = Array.isArray(q.ok);
    return `<section class="escena e-quiz">${kicker({ ...e, tema: `pregunta ${(q.q.match(/^(\d+)\)/) || [])[1] || ''} del ${/^TP/.test(q.examen) ? q.examen : q.examen.toLowerCase()}` })}
      <p class="enunciado a">${txt}</p>
      ${vf ? `<div class="opciones vf a"><button class="op" data-v="1"><span class="l">V</span>Verdadero</button><button class="op" data-v="0"><span class="l">F</span>Falso</button></div>` : ''}
      ${q.ops ? `<div class="opciones a" data-multi="${multi}">${q.ops.map((o, j) => `<button class="op" data-o="${j}"><span class="l">${'abcdefg'[j]}</span>${o.replace(/^[a-g]\.\s*/, '')}</button>`).join('')}</div>` : ''}
      ${abierta ? `<p class="tip a">${q.tip || 'Pensalo antes de destapar.'}</p>` : ''}
      <div class="acciones-q a">${multi || abierta ? `<button class="btn-p" data-ver>${ico(abierta ? 'eye' : 'check')}${abierta ? 'Ver la respuesta' : 'Corregir'}</button>` : ''}${multi ? '<span class="tip" style="font-size:max(14px,2.3cqmin)">Puede haber más de una.</span>' : ''}</div>
      <div class="sol" role="status"></div></section>`;
  },

  repaso: e => {
    const defs = definiciones(e.mod), ojos = []; let tt = e.mod.t;
    for (const b of e.mod.bloques) { if (b[0] === 't') tt = b[1]; if (b[0] === 'ojo') ojos.push([tt, b[1]]); }
    const carta = (frente, sub, dorso) => `<button class="tarjeta a" aria-label="${texto(frente)}"><span class="in"><span class="cara frente">${frente}<small>${sub}</small></span><span class="cara dorso">${dorso}</span></span></button>`;
    return `<section class="escena e-repaso">${kicker({ ...e, tema: 'repaso' })}<h2 class="titulo split" style="font-size:max(24px,5.4cqmin)">Lo que te llevás ${DELMOD()} ${e.mod.r}</h2>
      <p class="a" style="color:var(--tinta-2)">Tocá cada tarjeta: adelante lo que tenés que poder explicar, atrás la respuesta.</p>
      <div class="tarjetas">${defs.map(d => carta(d[2][0].toUpperCase() + d[2].slice(1), '¿qué era?', d[3])).join('')}
      ${ojos.map(([tt2, h]) => carta(tt2, 'la trampa de examen', h)).join('')}</div>
      ${STK('repaso')}</section>`;
  },

  cierre: e => `<section class="escena e-cierre">${kicker({ ...e, tema: 'cierre' })}<h2 class="split">${e.t}</h2>
    <p class="frase a">${e.frase}</p><p class="marcador a" id="marcador"></p>
    <div class="fila-c a" style="display:flex;gap:2cqmin;flex-wrap:wrap">${e.ultimo ? '' : `<button class="btn-p" data-sig>${ico('arrow-right')}Seguir</button>`}<button class="btn-p sec" data-repaso>${ico('cards')}Volver al repaso</button></div>
    ${STK('logro')}${fluo('fiesta', { color: P.color, accesorio: P.estilo })}</section>`,

  vision: () => {
    const juntar = n => P.modulos.flatMap(m => definiciones(m).slice(0, n).map(d => ({ m, d })));
    const dos = juntar(2), notas = P.modulos.length > 8 || dos.length > 14 ? juntar(1) : dos;   // más de 14 no entran en la pantalla
    const linea = h => { const s = texto(h).split(/(?<!\barts?|\binc)\. /)[0]; return s.length > 96 ? s.slice(0, 94).replace(/\s\S*$/, '') + '…' : s.replace(/\.$/, '') + '.'; };
    return `<section class="escena e-vision"><div class="kicker a"><i></i>${P.corto} · ${P.titulo}</div>
      <h2 class="split">${P.resueltos ? `Las claves de todos los ${MOD() === 'TP' ? 'TP' : MOD().toLowerCase() + 's'}` : `Todo el ${EX()} en una pantalla`}</h2>
      <div class="collage">${notas.map(({ m, d }) => `<div class="postit a" style="--c:${m.c}"><b style="font-size:max(14px,2.4cqmin)">${m.r} · ${d[2]}</b>${linea(d[3])}</div>`).join('')}</div>
      <p class="frase a">${fraseFinal()}</p></section>`;
  },
};

/* ══════════ lo que se mueve: un momento por escena ══════════ */
function entrar(el, e, dir) {
  if (tl) tl.kill();
  el.classList.remove('marcada');
  if (REDUCIDO || !window.gsap) { el.classList.add('marcada'); return null; }
  tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
  tl.from(el, { opacity: 0, x: 40 * dir, duration: 0.45 });
  $$('.split', el).forEach(s => {
    if (!window.SplitText) return;
    const sp = new SplitText(s, { type: 'lines,words', linesClass: 'split-l' });
    tl.from(sp.words, { yPercent: 110, opacity: 0, duration: 0.6, stagger: 0.035 }, 0.15);
  });
  const ord = $$('.a', el);
  if (ord.length) tl.from(ord, { y: 26, opacity: 0, duration: 0.6, stagger: Math.min(0.09, 1.2 / ord.length) }, 0.3);
  $$('.trazo', el).forEach(p => { if (window.DrawSVGPlugin) tl.from(p, { drawSVG: 0, duration: 0.9, ease: 'power3.inOut' }, 0.7); });
  $$('.stk', el).forEach(s => tl.from(s, { scale: 0.6, rotate: -14, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 0.8));
  const bs = $$('b', el).filter(b => !b.closest('.demo,.dorso,.postit'));
  if (bs.length) tl.to(bs, { backgroundSize: '100% .5em', duration: 0.45, stagger: 0.16, ease: 'power1.inOut' }, '>-0.2');
  return tl;
}

/* gráficos a mano alzada (rough.js): el peso de cada módulo y la dona de un porcentaje */
function graficos(el, e) {
  if (!window.rough) return;
  const g = $('#grafico', el);
  if (g) {
    const rc = rough.svg(g), ms = P.modulos, max = Math.max(...ms.map(cuenta)), w = 600 / ms.length, pad = Math.min(18, w * 0.2);
    ms.forEach((m, k) => {
      const h = (cuenta(m) / max) * 250, x = k * w + pad, y = 290 - h;
      const r = rc.rectangle(x, y, w - 2 * pad, h, { fill: m.c, fillStyle: 'hachure', hachureGap: 7, stroke: '#1A1833', strokeWidth: 2, roughness: 1.4, seed: k + 3 });
      r.classList.add('barra-r'); g.append(r);
      g.insertAdjacentHTML('beforeend', `<text x="${x + (w - 2 * pad) / 2}" y="${y - 10}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="700" font-size="24" fill="#1A1833">${cuenta(m)}</text>
        <text x="${x + (w - 2 * pad) / 2}" y="320" text-anchor="middle" font-family="Caveat" font-weight="600" font-size="24" fill="#46445F">${m.r}</text>`);
    });
    g.append(rc.line(4, 291, 596, 291, { stroke: '#1A1833', strokeWidth: 2, roughness: 1.2 }));
    if (!REDUCIDO && window.gsap) gsap.from($$('.barra-r', g), { scaleY: 0, transformOrigin: '50% 100%', duration: 0.8, stagger: 0.1, ease: 'back.out(1.4)', delay: 0.6 });
  }
  const d = $('#dona', el), pct = parseFloat($('.cifra', el)?.dataset.pct);
  if (d && !isNaN(pct)) {
    const rc = rough.svg(d);
    d.append(rc.circle(100, 100, 176, { stroke: 'rgba(26,24,51,.18)', strokeWidth: 10, roughness: 0.8 }));
    const a1 = -Math.PI / 2, a2 = a1 + Math.PI * 2 * Math.min(pct, 100) / 100;
    const arco = rc.arc(100, 100, 176, 176, a1, a2, true, { fill: e.c, fillStyle: 'zigzag', hachureGap: 9, stroke: '#1A1833', strokeWidth: 2.2, roughness: 1.2 });
    d.append(arco);
    if (!REDUCIDO && window.gsap) gsap.from(arco, { opacity: 0, rotate: -40, transformOrigin: '50% 50%', duration: 1, delay: 0.5, ease: 'power3.out' });
  }
}

/* ══════════ los ejercicios: un paso por vez ══════════ */
const hechos = {};   // escena → cuántos pasos destapados, para no perderlos al volver
function destapar(todo = false) {
  const el = $('.e-ejercicio'); if (!el) return false;
  const ocultos = $$('.ej-pasos > li[hidden], .ej-res[hidden]', el); if (!ocultos.length) return false;
  const van = todo ? ocultos : [ocultos[0]];
  van.forEach(x => (x.hidden = false));
  hechos[modo + i] = $$('.ej-pasos > li, .ej-res', el).length - ocultos.length + van.length;
  pieEjercicio(el);
  if (!REDUCIDO && window.gsap) { gsap.from(van, { x: 24, opacity: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' }); van.forEach(v => gsap.to($$('b', v), { backgroundSize: '100% .5em', duration: 0.45, stagger: 0.12, delay: 0.25 })); }
  if (!todo) van[0].scrollIntoView({ block: 'nearest', behavior: REDUCIDO ? 'auto' : 'smooth' });
  return true;
}
function pieEjercicio(el) {
  const tot = $$('.ej-pasos > li', el).length, v = tot - $$('.ej-pasos > li[hidden]', el).length, falta = $$('.ej-pasos > li[hidden], .ej-res[hidden]', el).length;
  $('.ej-invita', el).hidden = v > 0;
  $('.ej-cont', el).textContent = v ? `Paso ${v} de ${tot}` : `${tot} ${tot === 1 ? 'paso' : 'pasos'}`;
  $('[data-paso] span', el).textContent = !falta ? 'Seguir' : !v ? 'Ver el primer paso' : v < tot ? 'Siguiente paso' : 'Ver el resultado';
  $('[data-todo]', el).hidden = !falta;
  const fig = $('.ej-fig', el); if (fig) fig.hidden = falta > 0;   // el gráfico es parte de la respuesta
}
function ejercicio(el) {
  const L = $$('.ej-pasos > li, .ej-res', el); L.slice(0, hechos[modo + i] || 0).forEach(x => (x.hidden = false));
  pieEjercicio(el);
  $('[data-paso]', el).onclick = () => { if (!destapar()) ir(i + 1); };
  $('[data-todo]', el).onclick = () => destapar(true);
}

/* ══════════ las preguntas ══════════ */
const puntaje = {};   // por módulo: {ok, n}
function preguntas(el, e) {
  const q = e.q; if (!q) return;
  const sol = $('.sol', el), mod = e.mod.n;
  const resolver = (bien, nota = '') => {
    puntaje[mod] = puntaje[mod] || { ok: 0, n: 0, vistas: new Set() };
    if (!puntaje[mod].vistas.has(q.q)) { puntaje[mod].vistas.add(q.q); puntaje[mod].n++; if (bien) puntaje[mod].ok++; }
    const humor = bien === null ? 'lee' : bien ? 'bien' : 'ups';
    sol.className = 'sol on ' + (bien === null ? '' : bien ? 'bien' : 'mal');
    sol.innerHTML = `${fluo(humor, { color: P.color, accesorio: P.estilo })}<div><span class="veredicto">${bien === null ? 'La respuesta' : bien ? '¡Bien!' : 'No era'}</span>${nota}${q.sol}</div>`;
    if (bien && !$('.stk-aplauso', el)) { el.insertAdjacentHTML('beforeend', STK('aplauso')); if (!REDUCIDO && window.gsap) gsap.from($('.stk-aplauso', el), { scale: 0.5, rotate: 20, opacity: 0, duration: 0.6, ease: 'back.out(2)' }); }
    // en V/F se ve la palabra que da vuelta la frase
    if ('vf' in q) {
      const enu = $('.enunciado', el);
      let k = 0; const partes = [...q.q.matchAll(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g)];
      $$('.trampa-x', enu).forEach(s => { const p = partes[k++]; s.outerHTML = p && p[2] ? `<del>${p[1]}</del> <ins>${p[2]}</ins>` : `<span class="trampa">${s.textContent}</span>`; });
    }
    $$('.op', el).forEach(b => b.disabled = true);
    if (!REDUCIDO && window.gsap) gsap.from(sol, { y: 16, opacity: 0, duration: 0.45, ease: 'power2.out' });
  };
  $$('[data-v]', el).forEach(b => b.onclick = () => {
    const r = b.dataset.v === '1', bien = r === q.vf;
    b.classList.add(bien ? 'ok' : 'no'); if (!bien) $(`[data-v="${q.vf ? 1 : 0}"]`, el).classList.add('ok');
    resolver(bien, `Es <b>${q.vf ? 'verdadera' : 'falsa'}</b>. `);
  });
  const multi = Array.isArray(q.ok);
  $$('[data-o]', el).forEach(b => b.onclick = () => {
    if (multi) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); return; }
    const j = +b.dataset.o, bien = j === q.ok;
    b.classList.add(bien ? 'ok' : 'no'); $(`[data-o="${q.ok}"]`, el).classList.add('ok');
    resolver(bien);
  });
  $('[data-ver]', el)?.addEventListener('click', ev => {
    ev.currentTarget.disabled = true;
    if (!multi) return resolver(null);
    const marc = $$('[data-o][aria-pressed="true"]', el).map(b => +b.dataset.o), ok = q.ok;
    $$('[data-o]', el).forEach(b => { const j = +b.dataset.o; if (ok.includes(j)) b.classList.add('ok'); else if (marc.includes(j)) b.classList.add('no'); });
    resolver(marc.length === ok.length && marc.every(j => ok.includes(j)), `Eran: <b>${ok.map(j => 'abcdefg'[j]).join(', ')}</b>. `);
  });
}

/* textos que dependen de dónde salen las preguntas: los trae datos.js (P.textos); si no, los de los exámenes reales */
function textos() {
  return { mapaTitulo: 'Dónde pregunta la cátedra',
    mapaTexto: 'Preguntas de cada módulo en los dos exámenes reales: {n} en total. El que más pesa merece más tiempo.',
    mapaAria: 'Preguntas por módulo en los exámenes reales', practica: 'Sólo preguntas de los exámenes reales', ...(P.textos || {}) };
}

/* ══════════ navegar ══════════ */
function filtrar() { escenas = todas.filter(e => e.modos.includes(modo)); }
function ir(n, dir = 1) {
  i = Math.max(0, Math.min(escenas.length - 1, n));
  const e = escenas[i], esc = $('#escenario');
  esc.innerHTML = PINTA[e.tipo](e);
  const el = esc.firstElementChild;
  el.style.setProperty('--m', e.mod ? e.mod.c : P.color);
  if (e.tipo === 'demo') try { VIZ[e.viz]($('#demo', el)); } catch (er) { $('#demo', el).textContent = 'Esta demostración no se pudo abrir.'; }
  preguntas(el, e);
  if (e.tipo === 'ejercicio') ejercicio(el);
  $$('.tarjeta', el).forEach(t => t.onclick = () => t.classList.toggle('vuelta'));
  $('[data-sig]', el)?.addEventListener('click', () => ir(i + 1));
  $('[data-repaso]', el)?.addEventListener('click', () => ir(escenas.findIndex(x => x.tipo === 'repaso' && x.mod === e.mod)));
  if (e.tipo === 'cierre') { const p = puntaje[e.mod.n]; if (p && p.n) $('#marcador', el).textContent = `Preguntas: ${p.ok} de ${p.n} bien.`; }
  entrar(el, e, dir);
  graficos(el, e);
  barra();
  history.replaceState(null, '', `#${modo}/${i + 1}`);
  try { localStorage.setItem(`pres_${P.id}`, JSON.stringify({ modo, i })); } catch { }
  document.title = `${e.t.replace(/<[^>]+>/g, '')} · ${P.corto} Pro`;
}
const sig = () => { if (destapar()) return; if (i < escenas.length - 1) ir(i + 1, 1); else if (auto) parar(); };
const ant = () => ir(i - 1, -1);

/* ── la barra y el índice ── */
function barra() {
  const b = $('.barra'); if (!b) return;
  $('.num', b).textContent = `${i + 1} / ${escenas.length}`;
  const grupos = [];   // un tramo por módulo
  escenas.forEach((e, k) => { const key = e.mod ? e.mod.n : (k === 0 || e.tipo === 'mapa' ? 'ini' : 'fin'); const g = grupos.at(-1); if (g && g.key === key) g.n++; else grupos.push({ key, n: 1, c: e.mod ? e.mod.c : '#FFE14D', desde: k }); });
  $('.progreso', b).innerHTML = grupos.map(g => { const lleno = Math.max(0, Math.min(1, (i - g.desde + 1) / g.n)); return `<div style="--n:${g.n};--c:${g.c}" data-k="${g.desde}" title="${g.key}"><i style="width:${lleno * 100}%"></i></div>`; }).join('');
  $$('.progreso div', b).forEach(d => d.onclick = () => ir(+d.dataset.k));
  $('[data-auto]', b).setAttribute('aria-pressed', !!auto);
}
function indice() {
  const x = $('.indice');
  const porMod = [{ t: 'Comienzo', c: '#FFE14D', es: [] }, ...P.modulos.map(m => ({ t: `${m.r} · ${m.t}`, c: m.c, n: m.n, es: [] })), { t: 'Final', c: '#FFE14D', es: [] }];
  escenas.forEach((e, k) => (e.mod ? porMod.find(g => g.n === e.mod.n) : k < 3 ? porMod[0] : porMod.at(-1)).es.push({ e, k }));
  x.innerHTML = `<div class="panel" role="dialog" aria-label="Índice"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Índice</h2><button class="bt-c" data-cerrar aria-label="Cerrar" style="border:0;background:none;cursor:pointer;font-size:22px">${ico('x')}</button></div>
    <div class="modos">${[['completa', 'Completa'], ['repaso', 'Repaso rápido'], ['practica', (P.textos && P.textos.modoPractica) || 'Sólo preguntas'], ['vision', 'Vision board']].map(([k, t]) => `<button data-modo="${k}" aria-pressed="${modo === k}">${t}</button>`).join('')}</div>
    ${porMod.filter(g => g.es.length).map(g => `<details ${g.es.some(x2 => x2.k === i) ? 'open' : ''}><summary><i style="--c:${g.c}"></i>${g.t}</summary><ol>${g.es.map(({ e, k }) => `<li><button data-ir="${k}" aria-current="${k === i}">${e.t}</button></li>`).join('')}</ol></details>`).join('')}
    <div class="acc"><button data-grabar>${ico('record')} Grabar este módulo en video</button><button data-grabar-vision>${ico('video-camera')} Video con ${P.resueltos ? 'todas las claves' : `el vision board del ${EX()}`}</button>
    <p>El video se graba desde esta pestaña con música lofi generada en el momento; elegí «esta pestaña» cuando el navegador pregunte. Se baja como .webm.</p></div></div>`;
  x.hidden = false;
  $('[data-cerrar]', x).onclick = () => (x.hidden = true);
  x.onclick = ev => { if (ev.target === x) x.hidden = true; };
  $$('[data-ir]', x).forEach(b => b.onclick = () => { x.hidden = true; ir(+b.dataset.ir); });
  $$('[data-modo]', x).forEach(b => b.onclick = () => { cambiarModo(b.dataset.modo); indice(); });
  $('[data-grabar]', x).onclick = () => { x.hidden = true; grabar(false); };
  $('[data-grabar-vision]', x).onclick = () => { x.hidden = true; grabar(true); };
}
function cambiarModo(m) {
  const T = textos();
  const actual = escenas[i]; modo = m; filtrar();
  const k = escenas.indexOf(actual); ir(k >= 0 ? k : 0);
  avisar({ completa: 'Presentación completa', repaso: 'Repaso rápido: definiciones, cuadros y trampas', practica: T.practica, vision: 'Vision board: lo esencial, para mirar o grabar' }[m]);
}
function avisar(t) {
  const a = document.createElement('div'); a.className = 'aviso-p'; a.textContent = t; document.body.append(a);
  setTimeout(() => a.remove(), 2600);
}

/* ── modo automático: cada escena dura lo que lleva leerla ── */
function duracion(e) {
  const el = $('#escenario .escena'), chars = el ? texto(el.innerHTML).length : 200;
  const base = modo === 'vision' ? 2.2 : 3.2, ritmo = modo === 'vision' ? 26 : 17;
  if (e.tipo === 'quiz') return 9000;
  if (e.tipo === 'demo') return 6000;
  if (e.tipo === 'ejercicio') return e.pasos.reduce((a, p) => a + pausa(p), 5000) + 4000;
  return Math.min(22000, (base + chars / ritmo) * 1000);
}
const pausa = p => Math.min(14000, 1800 + texto(p).length * 45);   // lo que lleva leer un paso
let hastaAuto = null;
function reproducir(hasta) {
  if (auto) return parar();
  hastaAuto = typeof hasta === 'number' ? hasta : null;
  const paso = () => {
    const e = escenas[i];
    if (e.tipo === 'quiz') setTimeout(() => {
      if (!auto) return;
      const v = $('[data-ver]');
      if (v) v.click();
      else { const q = e.q; const bt = 'vf' in q ? $(`[data-v="${q.vf ? 1 : 0}"]`) : $(`[data-o="${q.ok}"]`); bt?.click(); }
    }, 5000);
    if (e.tipo === 'ejercicio') {
      let t = 5000;
      [...e.pasos, e.res].forEach(p => { setTimeout(() => auto && escenas[i] === e && destapar(), t); t += pausa(p || ''); });
    }
    if (e.tipo === 'repaso' && !REDUCIDO) $$('.tarjeta').forEach((tj, k) => setTimeout(() => auto && tj.classList.add('vuelta'), 1400 + k * 700));
    auto = setTimeout(() => {
      if (i >= escenas.length - 1 || (hastaAuto != null && i >= hastaAuto)) { parar(); return; }
      ir(i + 1, 1); paso();
    }, duracion(e));
  };
  paso(); barra();
  if (!grabador) avisar('Reproducción automática: tocá cualquier tecla para frenar');
}
function parar() {
  clearTimeout(auto); auto = null; barra();
  if (grabador && grabador.state === 'recording') grabador.stop();
}

/* ── grabar en video: la pestaña + la música lofi del motor de Foco ── */
async function grabar(vision) {
  if (!navigator.mediaDevices?.getDisplayMedia || !window.MediaRecorder) { avisar('Este navegador no graba la pantalla: probá con Chrome en la compu'); return; }
  let pantalla;
  try { pantalla = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }); }
  catch { avisar('Grabación cancelada'); return; }
  const pistas = [...pantalla.getVideoTracks()];
  try {
    const sonido = await import('../js/sonido.js');
    sonido.aplicar({ lofi: 0.6, estilo: vision ? 'lofi' : 'piano', binaural: 0, ruido: 0, lluvia: vision ? 0 : 0.15 });
    await sonido.encender();
    pistas.push(...sonido.pistaParaGrabar().getAudioTracks());
    grabar.sonido = sonido;
  } catch { /* sin música */ }
  const tipo = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
  grabador = new MediaRecorder(new MediaStream(pistas), { mimeType: tipo, videoBitsPerSecond: 6e6 });
  const trozos = []; grabador.ondataavailable = ev => ev.data.size && trozos.push(ev.data);
  const mod = escenas[i].mod;
  grabador.onstop = () => {
    pantalla.getTracks().forEach(t => t.stop()); grabar.sonido?.apagar();
    document.body.classList.remove('grabando');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(trozos, { type: 'video/webm' }));
    a.download = vision ? `${P.id}-vision-board.webm` : `${P.id}-modulo-${mod ? mod.r : 'inicio'}.webm`; a.click();
    avisar('Video listo: se descargó'); grabador = null;
  };
  pantalla.getVideoTracks()[0].addEventListener('ended', () => parar());
  document.body.classList.add('grabando');
  if (vision) { modo = 'vision'; filtrar(); ir(0); }
  else {
    const desde = escenas.findIndex(e => e.mod === mod && e.tipo === 'modulo');
    const hasta = escenas.map((e, k) => e.mod === mod ? k : -1).filter(k => k >= 0).at(-1);
    ir(desde >= 0 ? desde : i); grabar.hasta = hasta ?? escenas.length - 1;
  }
  await new Promise(r => setTimeout(r, 600));
  grabador.start(1000); reproducir(vision ? escenas.length - 1 : grabar.hasta);
}

/* ══════════ montar ══════════ */
export async function montar(datos) {
  P = datos;
  document.documentElement.style.setProperty('--deck', P.color);
  const st = document.createElement('style'); st.textContent = CSS_FLUO; document.head.append(st);
  try { document.body.insertAdjacentHTML('afterbegin', await (await fetch('../../icons/fluo-icons.svg')).text()); } catch { }
  if (REDUCIDO) document.body.classList.add('reducido');
  if (window.gsap) { if (window.SplitText) gsap.registerPlugin(SplitText); if (window.DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin); }
  todas = componer(P);
  document.body.insertAdjacentHTML('beforeend', `<nav class="barra" aria-label="Controles">
    <button class="bt" data-ant aria-label="Anterior">${ico('caret-left')}</button><button class="bt" data-sig aria-label="Siguiente">${ico('caret-right')}</button>
    <span class="num"></span><div class="progreso" aria-hidden="true"></div>
    <button class="bt" data-auto aria-label="Reproducir solo">${ico('play')}</button>
    <button class="bt ocultable" data-full aria-label="Pantalla completa">${ico('arrows-out')}</button>
    <button class="bt" data-indice aria-label="Índice y modos">${ico('list-checks')}</button>
    <a class="bt ocultable" href="../../#/materia/${P.id.split('-')[0]}" aria-label="Volver a Flúo">${ico('house')}</a></nav><div class="indice" hidden></div>`);
  const b = $('.barra');
  $('[data-ant]', b).onclick = ant; $('[data-sig]', b).onclick = sig;
  $('[data-auto]', b).onclick = reproducir;
  $('[data-full]', b).onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  $('[data-indice]', b).onclick = indice;
  // teclado, toques y deslizar
  addEventListener('keydown', ev => {
    if (ev.target.closest('input,textarea,select')) return;
    if (auto && !grabador) { parar(); return; }
    const k = ev.key;
    if (['ArrowRight', 'PageDown', ' '].includes(k)) { ev.preventDefault(); sig(); }
    else if (['ArrowLeft', 'PageUp'].includes(k)) { ev.preventDefault(); ant(); }
    else if (k === 'Home') ir(0); else if (k === 'End') ir(escenas.length - 1);
    else if (k === 'i' || k === 'I') indice(); else if (k === 'f' || k === 'F') $('[data-full]', b).click();
    else if (k === 'p' || k === 'P') reproducir(); else if (k === 'Escape') $('.indice').hidden = true;
  });
  let x0 = null, y0 = null;
  $('#escenario').addEventListener('pointerdown', ev => { x0 = ev.clientX; y0 = ev.clientY; });
  $('#escenario').addEventListener('pointerup', ev => {
    if (x0 == null) return; const dx = ev.clientX - x0, dy = ev.clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && ev.pointerType !== 'mouse') { dx < 0 ? sig() : ant(); return; }
    if (ev.pointerType === 'mouse' && Math.abs(dx) < 5 && !ev.target.closest('button,a,input,select,label,.demo,.tarjeta,.op')) ev.clientX > innerWidth * 0.35 ? sig() : ant();
  });
  // la barra se esconde sola cuando no se usa
  let quieto; const mostrar = () => { b.classList.remove('oculta'); clearTimeout(quieto); quieto = setTimeout(() => !$('.indice').hidden || b.classList.add('oculta'), 3200); };
  addEventListener('pointermove', mostrar); addEventListener('keydown', mostrar); mostrar();
  document.addEventListener('pres:confeti', () => avisar('¡Todo bien clasificado!'));
  // dónde arrancar: el link, o donde lo dejaste
  const [, mh, nh] = location.hash.match(/^#(\w+)\/(\d+)/) || [];
  let guardado = {}; try { guardado = JSON.parse(localStorage.getItem(`pres_${P.id}`) || '{}'); } catch { }
  modo = ['completa', 'repaso', 'practica', 'vision'].includes(mh) ? mh : guardado.modo || 'completa';
  filtrar();
  ir(nh ? +nh - 1 : guardado.i || 0);
  window.__pres = { ir: n => ir(n), tipos: () => escenas.map(e => e.tipo) };   // para revisar desde la consola
}
