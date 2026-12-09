/* Nueva materia: cargás el programa y el material, elegís su mundo, y queda el pedido listo para que Claude la arme
   con los mismos motores que las otras (app, presentación, resumen, kit de parcial). El bloque de datos es el del
   MASTER PROMPT, así la Fase 0 arranca sin preguntar. */
import { $, $$, ico, esc, slugear, hoyIso, diasHasta, bajar } from '../util.js';
import { estado, guardar, materias, agregar } from '../store.js';
import { fluo } from '../mascota.js';
import { ESTILOS, PALETA, patron } from '../temas.js';
import { avisar } from '../app.js';

const GRUPOS = [
  ['programa', 'Programa o plan de la materia', 'El PDF con las unidades y la bibliografía. Es lo primero que se lee.', 'list-checks'],
  ['teoria', 'Teoría', 'Apuntes, libros, clases, diapositivas de la cátedra.', 'books'],
  ['practica', 'Práctica', 'Guías de ejercicios y TP, resueltos o no.', 'pencil-simple'],
  ['parciales', 'Parciales y finales viejos', 'Lo que más ayuda: muestra cómo pregunta la cátedra.', 'exam'],
];
const TIPOS = ['parcial escrito', 'final escrito', 'oral', 'multiple choice', 'práctico', 'mixto'];
const LLEVAR = ['calculadora', 'formulario', 'apunte', 'nada'];
const LLEGO = ['cursé y entendí', 'cursé a medias', 'recurso', 'nunca cursé'];

let D = null, paso = 0;
const nuevo = () => ({ nombre: '', corto: '', docente: '', cuatri: 2, fecha: '', tipo: 'parcial escrito', duracion: '', llevar: [], llego: 'cursé a medias',
  color: PALETA.find(c => !materias().some(m => m.color === c)) || PALETA[0], estilo: 'birrete', archivos: { programa: [], teoria: [], practica: [], parciales: [] } });

/* ── zip sin compresión, armado a mano (no hace falta ninguna librería) ── */
const TABLA = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TABLA[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function zip(entradas) {   // [{nombre, datos: Uint8Array}]
  const enc = new TextEncoder(), partes = [], central = []; let off = 0;
  const d = new Date(), hora = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dia = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const e of entradas) {
    const n = enc.encode(e.nombre), c = crc32(e.datos), L = new DataView(new ArrayBuffer(30));
    L.setUint32(0, 0x04034b50, true); L.setUint16(4, 20, true); L.setUint16(6, 0x0800, true); L.setUint16(8, 0, true);
    L.setUint16(10, hora, true); L.setUint16(12, dia, true); L.setUint32(14, c, true); L.setUint32(18, e.datos.length, true); L.setUint32(22, e.datos.length, true);
    L.setUint16(26, n.length, true); L.setUint16(28, 0, true);
    partes.push(new Uint8Array(L.buffer), n, e.datos);
    const C = new DataView(new ArrayBuffer(46));
    C.setUint32(0, 0x02014b50, true); C.setUint16(4, 20, true); C.setUint16(6, 20, true); C.setUint16(8, 0x0800, true); C.setUint16(10, 0, true);
    C.setUint16(12, hora, true); C.setUint16(14, dia, true); C.setUint32(16, c, true); C.setUint32(20, e.datos.length, true); C.setUint32(24, e.datos.length, true);
    C.setUint16(28, n.length, true); C.setUint32(42, off, true);
    central.push(new Uint8Array(C.buffer), n);
    off += 30 + n.length + e.datos.length;
  }
  const tam = central.reduce((a, x) => a + x.length, 0), F = new DataView(new ArrayBuffer(22));
  F.setUint32(0, 0x06054b50, true); F.setUint16(8, entradas.length, true); F.setUint16(10, entradas.length, true); F.setUint32(12, tam, true); F.setUint32(16, off, true);
  return new Blob([...partes, ...central, new Uint8Array(F.buffer)], { type: 'application/zip' });
}

function pedido(slug) {
  const S = estado(), lista = g => D.archivos[g].map(f => `  - ${g}/${f.name}`).join('\n') || '  - (nada)';
  const dias = D.fecha ? diasHasta(D.fecha) : '';
  return `# Pedido de Flúo · ${D.nombre}

Cargado el ${hoyIso()} desde «Nueva materia». Las fuentes están en \`materias/${slug}/_fuentes/\`.

\`\`\`
MATERIA:            ${D.nombre}
CÁTEDRA / PROFESOR: ${D.docente || '—'}
FECHA DEL EXAMEN:   ${D.fecha || 'sin fecha'}
TIPO:               ${D.tipo}
DURACIÓN:           ${D.duracion || '—'}
QUÉ PUEDO LLEVAR:   ${D.llevar.join(' · ') || '—'}
FUENTES QUE TENGO:  ${GRUPOS.filter(([g]) => D.archivos[g].length).map(([g, t]) => `${t.toLowerCase()} (${D.archivos[g].length})`).join(', ') || 'ninguna todavía'}
DÓNDE ESTÁN:        materias/${slug}/_fuentes/
CÓMO LLEGO:         ${D.llego}
DÍAS QUE TENGO:     ${dias === '' ? '—' : dias}
\`\`\`

## Su mundo en Flúo
- id: \`${slug}\` · corto: ${D.corto} · carrera: ${S.perfil.carrera} · ${D.cuatri}º cuatrimestre
- color: \`${D.color}\` · estilo: \`${D.estilo}\` (${ESTILOS[D.estilo].nombre}: ${ESTILOS[D.estilo].dice}; Flúo lleva ese objeto)

## Archivos
${GRUPOS.map(([g, t]) => `- **${t}**\n${lista(g)}`).join('\n')}

## Qué armar
Arrancá por la Fase 0 y la Fase 1 del MASTER PROMPT (diagnóstico: PARÁ ahí). Después, con los motores de \`materias/_sistema/app/\`:
1. \`m_${slug.replace(/-/g, '_')}.py\` con sus unidades y tarjetas → la app con \`motor.py\`.
2. La Presentación Pro en \`fluo/presentaciones/${slug}-…/\` con el motor \`fluo/pres/\`.
3. Resumen manuscrito y kit de parcial si la materia lo pide.
4. Agregarla a \`MATS\` en \`fluo/armar.py\` y correrlo.

Reglas: nada inventado (cada dato con su fuente), recalcular cada número de las soluciones de cátedra, stickers con un solo significado.
`;
}

const tapaPrevia = () => `<div class="tapa-m previa" style="--c:${D.color}">${patron(D.estilo)}<div><div class="corto">${esc(D.corto || 'Corto')}</div></div>
  <h3>${esc(D.nombre || 'Nombre de la materia')}</h3><div class="pie">${fluo('hola', { color: D.color, accesorio: D.estilo })}</div></div>`;

function pintar(el) {
  const pasos = ['La materia', 'Su mundo', 'El material', 'Listo'];
  let cuerpo = '';
  if (paso === 0) cuerpo = `<div class="grilla2">
      <label class="campo">Nombre<input id="nNom" value="${esc(D.nombre)}" required placeholder="Costos para la Gestión" autocomplete="off"></label>
      <label class="campo">Nombre corto<input id="nCor" value="${esc(D.corto)}" maxlength="14" placeholder="Costos" autocomplete="off"></label>
      <label class="campo">Cátedra o profesor<input id="nDoc" value="${esc(D.docente)}" autocomplete="off"></label>
      <label class="campo">Cuatrimestre<select id="nCua"><option value="1" ${D.cuatri == 1 ? 'selected' : ''}>Primero</option><option value="2" ${D.cuatri == 2 ? 'selected' : ''}>Segundo</option><option value="0" ${D.cuatri == 0 ? 'selected' : ''}>Anual</option></select></label>
      <label class="campo">Fecha del examen<input type="date" id="nFec" value="${D.fecha}"></label>
      <label class="campo">Tipo de examen<select id="nTip">${TIPOS.map(t => `<option ${t === D.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="campo">Duración<input id="nDur" value="${esc(D.duracion)}" placeholder="2 horas" autocomplete="off"></label>
      <label class="campo">Cómo llegás<select id="nLle">${LLEGO.map(t => `<option ${t === D.llego ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <fieldset class="campo" style="margin-top:12px"><legend>Qué podés llevar</legend><div class="fila">${LLEVAR.map(t => `<label class="chip-check"><input type="checkbox" value="${t}" ${D.llevar.includes(t) ? 'checked' : ''} name="llevar"><span>${t}</span></label>`).join('')}</div></fieldset>`;
  if (paso === 1) cuerpo = `<div class="nueva-mundo"><div>
      <h3 class="h-chico">Color</h3><div class="paleta-op">${PALETA.map(c => `<button style="--c:${c}" data-c="${c}" aria-pressed="${c === D.color}" aria-label="Color ${c}"></button>`).join('')}</div>
      <h3 class="h-chico" style="margin-top:18px">Estilo</h3><div class="estilos-op">${Object.entries(ESTILOS).map(([k, e]) => `<button data-e="${k}" aria-pressed="${k === D.estilo}"><div class="muestra" style="--c:${D.color}">${e.patron}</div><b>${e.nombre}</b><br><span class="sub">${e.dice}</span></button>`).join('')}</div>
    </div><div class="previa-col">${tapaPrevia()}</div></div>`;
  if (paso === 2) cuerpo = `<div class="zonas">${GRUPOS.map(([g, t, d, ic]) => `<div class="zona-archivos" data-g="${g}">
      <div class="fila"><span class="ic-z">${ico(ic)}</span><div><b>${t}</b><p class="sub">${d}</p></div>
      <label class="btn chico sec" style="margin-left:auto">${ico('upload-simple')}Elegir<input type="file" multiple hidden data-in="${g}"></label></div>
      ${D.archivos[g].length ? `<ul>${D.archivos[g].map((f, i) => `<li>${esc(f.name)} <span class="sub">${Math.ceil(f.size / 1024)} KB</span> <button class="quitar" data-q="${g}:${i}" aria-label="Quitar ${esc(f.name)}">${ico('x')}</button></li>`).join('')}</ul>` : '<p class="sub soltar">o soltá los archivos acá</p>'}</div>`).join('')}</div>`;
  if (paso === 3) {
    const n = Object.values(D.archivos).flat().length, slug = slugear(D.corto || D.nombre);
    cuerpo = `<div class="nueva-mundo"><div class="resumen-n">
      <p><b>${esc(D.nombre)}</b> · ${esc(D.docente || 'sin cátedra')}${D.fecha ? ` · examen el ${D.fecha} (${diasHasta(D.fecha)} días)` : ''}</p>
      <p>${n} archivo${n === 1 ? '' : 's'}: ${GRUPOS.map(([g, t]) => `${t.split(' ')[0].toLowerCase()} ${D.archivos[g].length}`).join(' · ')}</p>
      ${!D.archivos.programa.length ? `<p class="alerta">${ico('warning')} Sin el programa no se puede armar el plan de unidades. Si lo tenés, sumalo.</p>` : ''}
      ${!D.archivos.parciales.length ? `<p class="sub">${ico('lightbulb')} Sin parciales viejos el simulacro sale menos parecido al real.</p>` : ''}
      <div class="fila" style="margin-top:16px">
        ${'showDirectoryPicker' in window ? `<button class="btn" id="aCarpeta">${ico('folder-open')}Guardar en la carpeta de materias</button>` : ''}
        <button class="btn ${'showDirectoryPicker' in window ? 'sec' : ''}" id="aZip">${ico('download-simple')}Bajar el paquete (.zip)</button></div>
      <p class="sub" style="margin-top:10px">Con «Guardar» elegís la carpeta <b>uns/materias</b> y se crea <b>${esc(slug)}/</b> con <b>_fuentes/</b> y <b>pedido.md</b>. Después le decís a Claude: <span class="resaltado">«armá la materia ${esc(slug)} con el pedido de Flúo»</span>.</p>
    </div><div class="previa-col">${tapaPrevia()}</div></div>`;
  }
  el.innerHTML = `<div class="vista">
    <div class="encab"><div><h1>Nueva materia</h1><p class="bajada">Cargás el programa y el material; se arma su mundo con app, presentación y resúmenes, con la misma estética que las demás.</p></div></div>
    <div class="pasos" aria-hidden="true">${pasos.map((_, i) => `<i class="${i <= paso ? 'hecho' : ''}"></i>`).join('')}</div>
    <h2 class="paso-t">${paso + 1}. ${pasos[paso]}</h2>
    <div class="paso-c">${cuerpo}</div>
    <footer class="fila nav-pasos"><button class="btn fantasma" id="atras" ${paso === 0 ? 'disabled' : ''}>${ico('arrow-left')}Atrás</button>
      ${paso < 3 ? `<button class="btn" id="sigue">Seguir${ico('arrow-right')}</button>` : ''}</footer></div>`;
  enganchar(el);
}

function leerPaso0(el) {
  const v = id => $(id, el)?.value.trim() || '';
  Object.assign(D, { nombre: v('#nNom'), corto: v('#nCor'), docente: v('#nDoc'), cuatri: +v('#nCua'), fecha: v('#nFec'), tipo: v('#nTip'), duracion: v('#nDur'), llego: v('#nLle'),
    llevar: $$('input[name=llevar]:checked', el).map(i => i.value) });
  if (!D.corto) D.corto = D.nombre.split(/\s+/).filter(w => w.length > 3).slice(0, 2).map(w => w[0].toUpperCase() + w.slice(1, 6)).join(' ') || D.nombre.slice(0, 12);
}

function enganchar(el) {
  $('#atras', el).onclick = () => { if (paso === 0) return; if (paso === 0) leerPaso0(el); paso--; pintar(el); };
  $('#sigue', el)?.addEventListener('click', () => {
    if (paso === 0) { leerPaso0(el); if (!D.nombre) { avisar('Falta el nombre de la materia', 'ups'); $('#nNom', el).focus(); return; }
      if (materias().some(m => m.id === slugear(D.corto || D.nombre))) { avisar('Ya hay una materia con ese nombre corto', 'ups'); return; } }
    paso++; pintar(el);
  });
  $$('[data-c]', el).forEach(b => b.onclick = () => { D.color = b.dataset.c; pintar(el); });
  $$('[data-e]', el).forEach(b => b.onclick = () => { D.estilo = b.dataset.e; pintar(el); });
  $$('[data-in]', el).forEach(i => i.onchange = () => { D.archivos[i.dataset.in].push(...i.files); pintar(el); });
  $$('[data-q]', el).forEach(b => b.onclick = () => { const [g, k] = b.dataset.q.split(':'); D.archivos[g].splice(+k, 1); pintar(el); });
  $$('.zona-archivos', el).forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('encima'); });
    z.addEventListener('dragleave', () => z.classList.remove('encima'));
    z.addEventListener('drop', e => { e.preventDefault(); D.archivos[z.dataset.g].push(...e.dataTransfer.files); pintar(el); });
  });
  $('#aCarpeta', el)?.addEventListener('click', () => entregar(el, 'carpeta'));
  $('#aZip', el)?.addEventListener('click', () => entregar(el, 'zip'));
}

async function entregar(el, modo) {
  const slug = slugear(D.corto || D.nombre), md = pedido(slug);
  try {
    if (modo === 'carpeta') {
      const raiz = await showDirectoryPicker({ id: 'fluo-materias', mode: 'readwrite' });
      const dir = await raiz.getDirectoryHandle(slug, { create: true }), fu = await dir.getDirectoryHandle('_fuentes', { create: true });
      for (const [g] of GRUPOS) {
        if (!D.archivos[g].length) continue;
        const sub = await fu.getDirectoryHandle(g, { create: true });
        for (const f of D.archivos[g]) { const w = await (await sub.getFileHandle(f.name, { create: true })).createWritable(); await w.write(f); await w.close(); }
      }
      const w = await (await dir.getFileHandle('pedido.md', { create: true })).createWritable(); await w.write(md); await w.close();
      avisar(`Guardado en ${esc(raiz.name)}/${esc(slug)}`, 'fiesta');
    } else {
      const ent = [{ nombre: `${slug}/pedido.md`, datos: new TextEncoder().encode(md) }];
      for (const [g] of GRUPOS) for (const f of D.archivos[g]) ent.push({ nombre: `${slug}/_fuentes/${g}/${f.name}`, datos: new Uint8Array(await f.arrayBuffer()) });
      bajar(`${slug}.zip`, await zip(ent));
      avisar('Paquete descargado: descomprimilo en uns/materias', 'fiesta');
    }
  } catch (e) { if (e.name !== 'AbortError') avisar('No se pudo guardar: ' + esc(e.message), 'ups'); return; }
  agregar('extras', { id: slug, nombre: D.nombre, corto: D.corto, color: D.color, estilo: D.estilo, cuatri: D.cuatri, estado: 'en-armado', creada: hoyIso(),
    unidades: [], recursos: [], tarjetas: 0, propia: true });
  const S = estado(); if (!S.materias.find(x => x.id === slug)) S.materias.push({ id: slug, estado: 'en-armado', unidades: {} });
  if (D.fecha) agregar('eventos', { materia: slug, tipo: D.tipo.startsWith('final') ? 'Final' : 'Parcial', fecha: D.fecha, hora: '', aula: '', nota: '' });
  guardar();
  D = null; paso = 0; location.hash = `#/materia/${slug}`;
}

export default {
  titulo: 'Nueva materia',
  render(el) { if (!D) D = nuevo(); pintar(el); },
};
