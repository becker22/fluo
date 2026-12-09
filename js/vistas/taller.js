/* Taller: herramientas para trabajar, no sólo para leer. Las propias corren acá (planos DXF, finanzas, escalas);
   las de afuera se abren en su sitio oficial. */
import { $, $$, ico, esc, bajar } from '../util.js';
import { fluo } from '../mascota.js';
import { avisar } from '../app.js';

const PROPIAS = [
  { id: 'planos', ic: 'compass-tool', t: 'Visor de planos', d: 'Abrí un DXF de AutoCAD: capas, zoom y medidas con enganche a los vértices.', tag: 'Ingeniería y arquitectura' },
  { id: 'finanzas', ic: 'calculator', t: 'Calculadora financiera', d: 'Interés compuesto, préstamo francés con su cuadro, VAN y TIR.', tag: 'Económicas' },
  { id: 'escalas', ic: 'ruler', t: 'Escalas y medidas', d: 'Del plano a la realidad y al revés, en 1:50, 1:100 o la que uses.', tag: 'Planos' },
];
const AFUERA = [
  ['AutoCAD Web', 'https://web.autocad.com', 'cube', 'Dibujar y editar DWG en el navegador, con tu cuenta de Autodesk (gratis para estudiantes).'],
  ['Autodesk Viewer', 'https://viewer.autodesk.com', 'eye', 'Ver DWG, RVT, IFC y 80 formatos más sin instalar nada.'],
  ['Onshape', 'https://www.onshape.com/en/education', 'cube', 'CAD 3D paramétrico en el navegador; plan educativo gratis.'],
  ['GeoGebra', 'https://www.geogebra.org/calculator', 'math-operations', 'Geometría, funciones y cálculo con gráficos que se mueven.'],
  ['Desmos', 'https://www.desmos.com/calculator', 'chart-line-up', 'Graficar funciones y ver cómo cambian con un deslizador.'],
  ['Wolfram Alpha', 'https://www.wolframalpha.com', 'math-operations', 'Resolver integrales, ecuaciones y estadística paso a paso.'],
  ['Hoja de cálculo nueva', 'https://sheets.new', 'table', 'Abre una planilla de Google en blanco, al toque.'],
  ['Excalidraw', 'https://excalidraw.com', 'pen-nib', 'Pizarra a mano alzada para esquemas y mapas conceptuales.'],
];

/* ── planos ── */
async function planos(cuerpo) {
  const { visor, ejemploDXF } = await import('../dxf.js');
  cuerpo.innerHTML = `<div class="dxf-barra">
      <label class="btn chico">${ico('folder-open')}Abrir DXF<input type="file" accept=".dxf,.DXF" id="dxfArch" hidden></label>
      <button class="btn chico sec" id="dxfEj">${ico('frame-corners')}Plano de ejemplo</button>
      <button class="icono-btn" id="dxfFit" aria-label="Ver todo">${ico('arrows-in')}</button>
      <button class="icono-btn" id="dxfMas" aria-label="Acercar">${ico('magnifying-glass-plus')}</button>
      <button class="icono-btn" id="dxfMenos" aria-label="Alejar">${ico('magnifying-glass-minus')}</button>
      <button class="chip" id="dxfMed" aria-pressed="false">${ico('ruler')}Medir</button>
      <button class="btn chico fantasma" id="dxfPng">${ico('download-simple')}PNG</button>
      <span class="nota-dxf" id="dxfInfo">Arrastrá para mover, ruedita o pellizco para acercar, doble clic para ver todo.</span></div>
    <div class="capas" id="dxfCapas"></div>
    <div class="dxf-zona" id="dxfZona"><canvas id="dxfCv" aria-label="Plano"></canvas><div class="dxf-medida" id="dxfMedida" hidden></div>
      <div class="dxf-soltar" id="dxfSoltar">${ico('upload-simple')}<b>Soltá un DXF acá</b><span>o abrí el plano de ejemplo</span></div></div>
    <p class="nota-dxf">¿Tenés un DWG? En AutoCAD: <b>Guardar como → DXF</b>. O abrilo directo en el <a href="https://viewer.autodesk.com" target="_blank" rel="noopener">Autodesk Viewer</a>. El archivo no sale de tu computadora.</p>`;
  const V = visor($('#dxfCv', cuerpo), {
    alMedir: (d, dx, dy, u) => { const f = n => n.toLocaleString('es-AR', { maximumFractionDigits: 3 }); const m = $('#dxfMedida', cuerpo); m.hidden = false; m.textContent = `${f(d)} ${u}  ·  Δx ${f(Math.abs(dx))}  Δy ${f(Math.abs(dy))}`; },
  });
  const cargar = (texto, nombre) => {
    try {
      const doc = V.cargar(texto);
      $('#dxfSoltar', cuerpo).hidden = true;
      $('#dxfInfo', cuerpo).textContent = `${nombre} · ${doc.prims.length} elementos · ${Object.keys(doc.capas).length} capas${doc.unidades ? ' · en ' + doc.unidades : ''}`;
      $('#dxfCapas', cuerpo).innerHTML = Object.entries(doc.capas).map(([n, c]) => `<button class="chip" data-capa="${esc(n)}" aria-pressed="${c.visible}"><span class="pt" style="--c:${c.color}"></span>${esc(n)}</button>`).join('');
      $$('[data-capa]', cuerpo).forEach(b => b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); V.capa(b.dataset.capa, v); });
      if (!doc.prims.length) avisar('El archivo no tiene dibujo que yo sepa leer (¿es un DXF binario?)', 'ups');
    } catch (e) { avisar('No pude leer ese archivo como DXF', 'ups'); }
  };
  const leer = f => { if (!f) return; const r = new FileReader(); r.onload = () => cargar(r.result, f.name); r.readAsText(f); };
  $('#dxfArch', cuerpo).onchange = e => leer(e.target.files[0]);
  $('#dxfEj', cuerpo).onclick = () => cargar(ejemploDXF(), 'departamento-ejemplo.dxf');
  $('#dxfFit', cuerpo).onclick = () => V.encajar();
  $('#dxfMas', cuerpo).onclick = () => V.zoom(1.3);
  $('#dxfMenos', cuerpo).onclick = () => V.zoom(1 / 1.3);
  $('#dxfPng', cuerpo).onclick = () => { if (!V.doc) return avisar('Primero abrí un plano', 'ups'); const a = document.createElement('a'); a.href = V.png(); a.download = 'plano.png'; a.click(); };
  $('#dxfMed', cuerpo).onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); V.medir(v); if (!v) $('#dxfMedida', cuerpo).hidden = true; else avisar('Tocá dos puntos del plano: se pegan a los vértices', 'lee'); };
  const zona = $('#dxfZona', cuerpo);
  zona.addEventListener('dragover', e => { e.preventDefault(); zona.classList.add('encima'); });
  zona.addEventListener('dragleave', () => zona.classList.remove('encima'));
  zona.addEventListener('drop', e => { e.preventDefault(); zona.classList.remove('encima'); leer(e.dataTransfer.files[0]); });
}

/* ── finanzas ── */
const $$p = n => n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });
const pct = n => (n * 100).toLocaleString('es-AR', { maximumFractionDigits: 4 }) + ' %';
const nume = v => +String(v).replace(/\./g, '').replace(',', '.') || 0;
function tir(flujos) {   // bisección: segura aunque los flujos sean raros
  const van = r => flujos.reduce((a, f, t) => a + f / (1 + r) ** t, 0);
  let a = -0.99, b = 10, fa = van(a), fb = van(b);
  if (fa * fb > 0) return null;
  for (let k = 0; k < 200; k++) { const m = (a + b) / 2, fm = van(m); if (Math.abs(fm) < 1e-9) return m; if (fa * fm < 0) { b = m; fb = fm; } else { a = m; fa = fm; } }
  return (a + b) / 2;
}
function finanzas(cuerpo) {
  cuerpo.innerHTML = `<div class="fila" role="group" aria-label="Cálculo"><button class="chip" data-f="comp" aria-pressed="true">Interés compuesto</button><button class="chip" data-f="frances">Préstamo francés</button><button class="chip" data-f="van">VAN y TIR</button></div>
    <div id="fCalc" style="margin-top:16px"></div>
    <p class="nota-dxf">Las cuentas siguen las fórmulas de Herramientas Financieras. Revisá las tasas: TNA dividida por 12 no es la TEM equivalente a una TEA.</p>`;
  const vistas = {
    comp: () => ({ html: `<div class="grilla3"><label class="campo">Capital inicial<input id="c" inputmode="decimal" value="100000"></label><label class="campo">Tasa por período (%)<input id="i" inputmode="decimal" value="5"></label><label class="campo">Períodos<input id="n" inputmode="numeric" value="12"></label></div><div class="calc-res" id="r"></div>`,
      calc: q => { const C = nume(q('#c')), i = nume(q('#i')) / 100, n = nume(q('#n')), M = C * (1 + i) ** n; return `${$$p(M)}<small>Monto al final · intereses ${$$p(M - C)} · M = C·(1+i)ⁿ</small>`; } }),
    frances: () => ({ html: `<div class="grilla3"><label class="campo">Préstamo<input id="p" inputmode="decimal" value="1000000"></label><label class="campo">Tasa por período (%)<input id="i" inputmode="decimal" value="4"></label><label class="campo">Cuotas<input id="n" inputmode="numeric" value="12"></label></div><div class="calc-res" id="r"></div><div id="tabla"></div>`,
      calc: (q, c) => {
        const P = nume(q('#p')), i = nume(q('#i')) / 100, n = Math.min(600, Math.round(nume(q('#n'))));
        if (!n) return '';
        const cuota = i ? P * i / (1 - (1 + i) ** -n) : P / n; let saldo = P, filas = '';
        for (let k = 1; k <= n; k++) { const int = saldo * i, am = cuota - int; saldo -= am; if (k <= 12 || k > n - 2) filas += `<tr><td>${k}</td><td>${$$p(cuota)}</td><td>${$$p(int)}</td><td>${$$p(am)}</td><td>${$$p(Math.max(0, saldo))}</td></tr>`; else if (k === 13) filas += `<tr><td colspan="5">…</td></tr>`; }
        c.querySelector('#tabla').innerHTML = `<div class="tabla-scroll"><table class="tabla"><thead><tr><th>Cuota</th><th>Valor</th><th>Interés</th><th>Amortización</th><th>Saldo</th></tr></thead><tbody>${filas}</tbody></table></div>`;
        return `${$$p(cuota)}<small>Cuota fija · intereses totales ${$$p(cuota * n - P)} · c = P·i / (1 − (1+i)⁻ⁿ)</small>`;
      } }),
    van: () => ({ html: `<label class="campo">Flujos de fondos, del período 0 en adelante (separados por punto y coma)<input id="f" value="-100000; 30000; 40000; 50000; 20000"></label><label class="campo" style="max-width:240px;margin-top:10px">Tasa de corte (%)<input id="k" inputmode="decimal" value="10"></label><div class="calc-res" id="r"></div>`,
      calc: q => {
        const F = q('#f').split(';').map(nume), k = nume(q('#k')) / 100, van = F.reduce((a, f, t) => a + f / (1 + k) ** t, 0), r = tir(F);
        return `VAN ${$$p(van)}<small>${van >= 0 ? 'Conviene a esa tasa' : 'No conviene a esa tasa'} · TIR ${r == null ? 'no hay (los flujos no cambian de signo)' : pct(r)}</small>`;
      } }),
  };
  const mostrar = k => {
    const v = vistas[k](), c = $('#fCalc', cuerpo); c.innerHTML = `<div class="panel-calc">${v.html}</div>`;
    const q = s => c.querySelector(s).value, upd = () => { try { c.querySelector('#r').innerHTML = v.calc(q, c); } catch { } };
    $$('input', c).forEach(i => i.addEventListener('input', upd)); upd();
    $$('[data-f]', cuerpo).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === k));
  };
  $$('[data-f]', cuerpo).forEach(b => b.onclick = () => mostrar(b.dataset.f));
  mostrar('comp');
}

/* ── escalas ── */
function escalas(cuerpo) {
  cuerpo.innerHTML = `<div class="panel-calc"><div class="fila" role="group" aria-label="Escala">${[20, 50, 75, 100, 200, 500, 1000].map(e => `<button class="chip" data-e="${e}" aria-pressed="${e === 100}">1:${e}</button>`).join('')}
      <label class="campo fila" style="gap:6px">1:<input id="eOtra" inputmode="numeric" style="width:90px" placeholder="otra"></label></div>
    <div class="grilla2" style="margin-top:16px"><label class="campo">En el plano (cm)<input id="ePl" inputmode="decimal" value="5"></label><label class="campo">En la realidad (m)<input id="eRe" inputmode="decimal" value="5"></label></div>
    <p class="calc-res" id="eRes"></p></div>`;
  let N = 100;
  const pl = $('#ePl', cuerpo), re = $('#eRe', cuerpo), res = $('#eRes', cuerpo);
  const f = n => n.toLocaleString('es-AR', { maximumFractionDigits: 3 });
  const desdePlano = () => { re.value = f(nume(pl.value) * N / 100); res.innerHTML = `1 cm en el plano son ${f(N / 100)} m<small>1 m real son ${f(100 / N)} cm en el plano</small>`; };
  const desdeReal = () => { pl.value = f(nume(re.value) * 100 / N); res.innerHTML = `1 cm en el plano son ${f(N / 100)} m<small>1 m real son ${f(100 / N)} cm en el plano</small>`; };
  pl.oninput = desdePlano; re.oninput = desdeReal;
  $$('[data-e]', cuerpo).forEach(b => b.onclick = () => { N = +b.dataset.e; $$('[data-e]', cuerpo).forEach(x => x.setAttribute('aria-pressed', x === b)); desdePlano(); });
  $('#eOtra', cuerpo).oninput = e => { const v = nume(e.target.value); if (v > 0) { N = v; $$('[data-e]', cuerpo).forEach(x => x.setAttribute('aria-pressed', false)); desdePlano(); } };
  desdePlano();
}

export default {
  titulo: args => ({ planos: 'Visor de planos', finanzas: 'Calculadora financiera', escalas: 'Escalas' })[args[0]] || 'Taller',
  async render(el, args) {
    const h = PROPIAS.find(p => p.id === args[0]);
    if (h) {
      el.innerHTML = `<div class="vista"><a class="volver" href="#/taller">${ico('caret-left')}Taller</a>
        <div class="encab"><div><h1>${h.t}</h1><p class="bajada">${h.d}</p></div></div><div id="herr" class="panel-herr"></div></div>`;
      const c = $('#herr', el);
      if (h.id === 'planos') await planos(c); else if (h.id === 'finanzas') finanzas(c); else escalas(c);
      return;
    }
    el.innerHTML = `<div class="vista">
      <div class="encab"><div><h1>Taller</h1><p class="bajada">Herramientas para hacer, no sólo para leer: planos, cuentas y escalas acá adentro, y los programas de cada carrera a un toque.</p></div></div>
      <div class="tit-seccion"><h2>En Flúo</h2><span class="nota">funcionan sin internet</span></div>
      <div class="herramientas">${PROPIAS.map(p => `<a class="herr" href="#/taller/${p.id}"><span class="ic">${ico(p.ic)}</span><b>${p.t}</b><span>${p.d}</span><span class="tag">${p.tag}</span></a>`).join('')}</div>
      <div class="tit-seccion"><h2>Afuera</h2><span class="nota">se abren en su sitio oficial</span></div>
      <div class="herramientas afuera">${AFUERA.map(([t, u, i, d]) => `<a class="herr" href="${u}" target="_blank" rel="noopener"><span class="ic">${ico(i)}</span><b>${t} ${ico('arrow-square-out', 'ext')}</b><span>${d}</span></a>`).join('')}</div>
      <div class="vacio" style="margin-top:26px">${fluo('lee', { px: 54, accesorio: 'casco', color: '#FFB000' })}<div><b>¿Y AutoCAD de escritorio?</b>
        <p>Una página web no puede manejar el programa instalado. Lo que sí: exportás el plano a DXF y acá lo medís, lo mostrás por capas o lo bajás en PNG para tu presentación.</p></div></div>
    </div>`;
  },
};
