/* Agenda: la semana como grilla de horarios (clases, aulas, consultas), el mes con las fechas que importan y la lista de lo que viene.
   Todo se exporta a .ics para Google Calendar, Outlook o el calendario del celular. */
import { $, $$, ico, esc, uid, DIAS, DIAS_C, MESES, iso, deIso, hoyIso, aMin, deMin, minAhora, lunesDe, fechaLarga, bajar } from '../util.js';
import { estado, guardar, materias, materia, agregar, cambiar, quitar } from '../store.js';
import { fluo } from '../mascota.js';
import { TIPOS_CLASE, TIPOS_EVENTO, ES_EXAMEN, clasesDelDia, eventosEntre } from '../cursada.js';
import { avisar } from '../app.js';

let vistaAct = 'semana', ancla = new Date(), raiz = null;

/* ── diálogos (los usa también la página de cada materia) ── */
const opcionesMat = sel => materias().map(m => `<option value="${m.id}" ${m.id === sel ? 'selected' : ''}>${esc(m.nombre)}</option>`).join('');
const opciones = (lista, sel) => lista.map(t => `<option ${t === sel ? 'selected' : ''}>${t}</option>`).join('');

function dialogo(html, alListo) {
  const d = document.createElement('dialog'); d.className = 'hoja-d'; d.innerHTML = html; document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.querySelector('[data-cerrar]')?.addEventListener('click', () => d.close());
  alListo(d); d.showModal();
  d.querySelector('select,input')?.focus();
  return d;
}

export function editarClase(c = {}, alGuardar) {
  const nueva = !c.id;
  dialogo(`<form method="dialog">
    <header><h2>${nueva ? 'Nueva clase' : 'Editar clase'}</h2><button type="button" class="icono-btn" data-cerrar aria-label="Cerrar">${ico('x')}</button></header>
    <label class="campo">Materia<select name="materia" required>${opcionesMat(c.materia)}</select></label>
    <div class="grilla2"><label class="campo">Tipo<select name="tipo">${opciones(TIPOS_CLASE, c.tipo || 'Teoría')}</select></label>
      <label class="campo">Día<select name="dia">${[1, 2, 3, 4, 5, 6, 0].map(i => `<option value="${i}" ${i === (c.dia ?? 1) ? 'selected' : ''}>${DIAS[i][0].toUpperCase() + DIAS[i].slice(1)}</option>`).join('')}</select></label></div>
    <div class="grilla2"><label class="campo">Desde<input type="time" name="ini" value="${c.ini || '08:00'}" required step="300"></label>
      <label class="campo">Hasta<input type="time" name="fin" value="${c.fin || '10:00'}" required step="300"></label></div>
    ${nueva ? `<fieldset class="campo repite"><legend>También se cursa el</legend><div class="fila">${[1, 2, 3, 4, 5, 6].map(i => `<label class="chip-check"><input type="checkbox" name="mas" value="${i}"><span>${DIAS_C[i]}</span></label>`).join('')}</div></fieldset>` : ''}
    <div class="grilla2"><label class="campo">Aula<input name="aula" value="${esc(c.aula)}" placeholder="Aula 12, Altos del Palihue…" autocomplete="off"></label>
      <label class="campo">Docente<input name="docente" value="${esc(c.docente)}" placeholder="Opcional" autocomplete="off"></label></div>
    <label class="campo">Nota<input name="nota" value="${esc(c.nota)}" placeholder="Traer la calculadora, comisión 2…" autocomplete="off"></label>
    <footer>${nueva ? '<span></span>' : `<button type="button" class="btn fantasma" data-borrar>${ico('trash')}Borrar</button>`}<button class="btn" value="ok">${ico('check')}Guardar clase</button></footer>
  </form>`, d => {
    const f = d.querySelector('form');
    f.addEventListener('submit', e => {
      const x = Object.fromEntries(new FormData(f)); delete x.mas;
      x.dia = +x.dia;
      if (aMin(x.fin) <= aMin(x.ini)) { e.preventDefault(); avisar('La clase tiene que terminar después de empezar', 'ups'); return; }
      if (nueva) {
        agregar('clases', { ...x });
        $$('input[name=mas]:checked', f).forEach(ch => { if (+ch.value !== x.dia) agregar('clases', { ...x, id: uid(), dia: +ch.value }); });
        avisar('Clase guardada');
      } else { cambiar('clases', c.id, x); avisar('Clase actualizada'); }
      alGuardar?.();
    });
    d.querySelector('[data-borrar]')?.addEventListener('click', () => { quitar('clases', c.id); d.close(); avisar('Clase borrada', 'ups'); alGuardar?.(); });
  });
}

export function editarEvento(e = {}, alGuardar) {
  const nuevo = !e.id;
  dialogo(`<form method="dialog">
    <header><h2>${nuevo ? 'Nueva fecha' : 'Editar fecha'}</h2><button type="button" class="icono-btn" data-cerrar aria-label="Cerrar">${ico('x')}</button></header>
    <div class="grilla2"><label class="campo">Materia<select name="materia" required>${opcionesMat(e.materia)}</select></label>
      <label class="campo">Qué es<select name="tipo">${opciones(TIPOS_EVENTO, e.tipo || 'Parcial')}</select></label></div>
    <div class="grilla2"><label class="campo">Fecha<input type="date" name="fecha" value="${e.fecha || hoyIso()}" required></label>
      <label class="campo">Hora<input type="time" name="hora" value="${e.hora || ''}" step="300"></label></div>
    <label class="campo">Lugar<input name="aula" value="${esc(e.aula)}" placeholder="Aula, edificio o «Moodle»" autocomplete="off"></label>
    <label class="campo">Qué entra o qué llevar<textarea name="nota" rows="2" placeholder="Unidades 6 a 10, calculadora…">${esc(e.nota)}</textarea></label>
    <footer>${nuevo ? '<span></span>' : `<button type="button" class="btn fantasma" data-borrar>${ico('trash')}Borrar</button>`}<button class="btn" value="ok">${ico('check')}Guardar fecha</button></footer>
  </form>`, d => {
    const f = d.querySelector('form');
    f.addEventListener('submit', () => {
      const x = Object.fromEntries(new FormData(f));
      if (nuevo) agregar('eventos', x); else cambiar('eventos', e.id, x);
      avisar(nuevo ? 'Fecha guardada' : 'Fecha actualizada', ES_EXAMEN(x.tipo) ? 'foco' : 'bien'); alGuardar?.();
    });
    d.querySelector('[data-borrar]')?.addEventListener('click', () => { quitar('eventos', e.id); d.close(); avisar('Fecha borrada', 'ups'); alGuardar?.(); });
  });
}

/* ── semana ── */
function semana() {
  const S = estado(), lun = lunesDe(ancla), dom = S.clases.some(c => c.dia === 0);
  const dias = []; for (let i = 0; i < (dom ? 7 : 6); i++) { const d = new Date(lun); d.setDate(d.getDate() + i); dias.push(d); }
  const h0 = Math.min(8, ...S.clases.map(c => Math.floor(aMin(c.ini) / 60))), h1 = Math.max(21, ...S.clases.map(c => Math.ceil(aMin(c.fin) / 60)));
  const hh = matchMedia('(max-width:760px)').matches ? 46 : 52, px = m => (m - h0 * 60) * hh / 60;
  const fin = new Date(dias.at(-1)), titulo = lun.getMonth() === fin.getMonth() ? `${lun.getDate()} al ${fin.getDate()} de ${MESES[lun.getMonth()]}` : `${lun.getDate()} de ${MESES[lun.getMonth()]} al ${fin.getDate()} de ${MESES[fin.getMonth()]}`;
  let html = `<div class="agenda-barra"><button class="icono-btn" data-nav="-7" aria-label="Semana anterior">${ico('caret-left')}</button>
    <button class="icono-btn" data-nav="7" aria-label="Semana siguiente">${ico('caret-right')}</button><button class="btn chico sec" data-nav="0">Hoy</button>
    <span class="titulo-sem">${titulo}</span></div>`;
  if (!S.clases.length) html += `<div class="vacio" style="margin-bottom:14px">${fluo('hola', { px: 54 })}<div><b>Tu semana está vacía</b><p>Tocá un hueco de la grilla o «Clase» para cargar cuándo cursás, en qué aula y los horarios de consulta.</p></div></div>`;
  html += `<div class="semana" style="--dias:${dias.length};--hh:${hh}px"><div class="cab"></div>`;
  for (const d of dias) {
    const k = iso(d), evs = eventosEntre(k, k);
    html += `<div class="cab ${k === hoyIso() ? 'hoy' : ''}">${DIAS_C[d.getDay()]}<b>${d.getDate()}</b>${evs.length ? `<div class="evs">${evs.map(e => `<span class="ev" data-ev="${e.id}" style="--c:${(materia(e.materia) || {}).color}" title="${esc(e.tipo)}">${esc(e.tipo)}</span>`).join('')}</div>` : ''}</div>`;
  }
  html += `<div class="horas">${Array.from({ length: h1 - h0 }, (_, i) => `<div>${h0 + i}:00</div>`).join('')}</div>`;
  for (const d of dias) {
    const k = iso(d), cl = clasesDelDia(d);
    html += `<div class="col ${k === hoyIso() ? 'hoy' : ''}" data-dia="${d.getDay()}" style="height:${(h1 - h0) * hh}px" aria-label="${DIAS[d.getDay()]}">`;
    for (const c of cl) {
      const m = materia(c.materia) || { corto: '?', color: '#6B6890' }, top = px(aMin(c.ini)), alto = px(aMin(c.fin)) - top;
      html += `<button class="bloque ${c.tipo === 'Consulta' ? 'consulta' : ''}" data-cl="${c.id}" style="--c:${m.color};top:${top}px;height:${alto - 3}px">
        <b>${esc(m.corto)}</b><span class="t">${esc(c.tipo || '')}${c.aula ? ' · ' + esc(c.aula) : ''}</span><span class="t">${c.ini}–${c.fin}</span></button>`;
    }
    if (k === hoyIso() && minAhora() > h0 * 60 && minAhora() < h1 * 60) html += `<div class="ahora-linea" style="top:${px(minAhora())}px"></div>`;
    html += '</div>';
  }
  html += '</div>';
  return { html, alPintar(el) {
    $$('.col', el).forEach(col => col.addEventListener('click', ev => {
      if (ev.target.closest('.bloque')) return;
      const y = ev.clientY - col.getBoundingClientRect().top, min = Math.floor((h0 * 60 + y / hh * 60) / 30) * 30;
      editarClase({ dia: +col.dataset.dia, ini: deMin(min), fin: deMin(Math.min(min + 120, 23 * 60 + 55)) }, pintar);
    }));
    $$('.bloque', el).forEach(b => b.addEventListener('click', () => editarClase(S.clases.find(c => c.id === b.dataset.cl), pintar)));
    $$('[data-ev]', el).forEach(b => b.addEventListener('click', () => editarEvento(S.eventos.find(e => e.id === b.dataset.ev), pintar)));
    $$('[data-nav]', el).forEach(b => b.addEventListener('click', () => { const n = +b.dataset.nav; if (!n) ancla = new Date(); else ancla.setDate(ancla.getDate() + n); pintar(); }));
  } };
}

/* ── mes ── */
function mes() {
  const S = estado(), a = new Date(ancla.getFullYear(), ancla.getMonth(), 1), ini = lunesDe(a);
  let html = `<div class="agenda-barra"><button class="icono-btn" data-mes="-1" aria-label="Mes anterior">${ico('caret-left')}</button>
    <button class="icono-btn" data-mes="1" aria-label="Mes siguiente">${ico('caret-right')}</button><button class="btn chico sec" data-mes="0">Hoy</button>
    <span class="titulo-sem">${MESES[a.getMonth()][0].toUpperCase() + MESES[a.getMonth()].slice(1)} ${a.getFullYear()}</span></div><div class="mes">`;
  html += [1, 2, 3, 4, 5, 6, 0].map(i => `<div class="dn">${DIAS_C[i]}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = new Date(ini); d.setDate(d.getDate() + i); const k = iso(d);
    if (i >= 28 && i % 7 === 0 && d.getMonth() !== a.getMonth()) break;   // semanas completas
    const evs = eventosEntre(k, k), cl = clasesDelDia(d);
    html += `<button class="d ${d.getMonth() !== a.getMonth() ? 'fuera' : ''} ${k === hoyIso() ? 'hoy' : ''}" data-f="${k}" aria-label="${fechaLarga(d)}">
      <span class="n">${d.getDate()}</span>${evs.map(e => `<span class="ev" data-ev="${e.id}" style="--c:${(materia(e.materia) || {}).color}">${esc(e.tipo)} ${esc((materia(e.materia) || {}).corto || '')}</span>`).join('')}
      ${cl.length ? `<span class="puntos">${cl.map(c => `<i style="--c:${(materia(c.materia) || {}).color}"></i>`).join('')}</span>` : ''}</button>`;
  }
  html += '</div>';
  return { html, alPintar(el) {
    $$('[data-mes]', el).forEach(b => b.addEventListener('click', () => { const n = +b.dataset.mes; if (!n) ancla = new Date(); else ancla = new Date(ancla.getFullYear(), ancla.getMonth() + n, 1); pintar(); }));
    $$('.mes .d', el).forEach(b => b.addEventListener('click', ev => {
      const e = ev.target.closest('[data-ev]');
      if (e) editarEvento(S.eventos.find(x => x.id === e.dataset.ev), pintar); else editarEvento({ fecha: b.dataset.f }, pintar);
    }));
  } };
}

/* ── lista ── */
function lista() {
  const S = estado(), hoy = hoyIso();
  const prox = S.eventos.filter(e => e.fecha >= hoy).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  const pas = S.eventos.filter(e => e.fecha < hoy).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
  const fila = e => { const m = materia(e.materia) || { nombre: '', color: '#6B6890' }, d = deIso(e.fecha);
    return `<button class="ev-fila" data-ev="${e.id}" style="--c:${m.color}"><div class="f">${d.getDate()}<small>${MESES[d.getMonth()].slice(0, 3)}</small></div>
      <div><b>${esc(e.tipo)} · ${esc(m.nombre)}</b><span>${DIAS[d.getDay()]}${e.hora ? ' · ' + e.hora : ''}${e.aula ? ' · ' + esc(e.aula) : ''}${e.nota ? ' · ' + esc(e.nota) : ''}</span></div>
      <span class="tipo-ev">${e.fecha === hoy ? 'hoy' : Math.round((d - deIso(hoy)) / 864e5) + ' días'}</span></button>`; };
  const html = `${prox.length ? `<div class="lista-ev">${prox.map(fila).join('')}</div>` : `<div class="vacio">${fluo('hola', { px: 54 })}<div><b>No hay fechas por delante</b><p>Cargá parciales, entregas y finales para verlos acá con la cuenta regresiva.</p></div></div>`}
    ${pas.length ? `<div class="tit-seccion"><h2>Ya pasaron</h2></div><div class="lista-ev pasadas">${pas.map(fila).join('')}</div>` : ''}`;
  return { html, alPintar(el) { $$('[data-ev]', el).forEach(b => b.addEventListener('click', () => editarEvento(S.eventos.find(x => x.id === b.dataset.ev), pintar))); } };
}

/* ── exportar a calendario ── */
const ics = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const plegar = l => { const out = []; let x = l; while (x.length > 74) { out.push(x.slice(0, 74)); x = ' ' + x.slice(74); } out.push(x); return out.join('\r\n'); };
const fh = (fecha, hora) => fecha.replace(/-/g, '') + 'T' + (hora || '00:00').replace(':', '') + '00';
export function exportarICS() {
  const S = estado(), sello = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', tz = 'America/Argentina/Buenos_Aires';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fluo//Cursada//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Flúo · Cursada', `X-WR-TIMEZONE:${tz}`,
    'BEGIN:VTIMEZONE', `TZID:${tz}`, 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'TZNAME:-03', 'END:STANDARD', 'END:VTIMEZONE'];
  const ini = deIso(S.cuatrimestre.inicio), hasta = S.cuatrimestre.fin.replace(/-/g, '') + 'T235959';
  for (const c of S.clases) {
    const d = new Date(ini); while (d.getDay() !== c.dia) d.setDate(d.getDate() + 1);
    const m = materia(c.materia) || { nombre: 'Clase' };
    L.push('BEGIN:VEVENT', `UID:${c.id}@fluo`, `DTSTAMP:${sello}`, `DTSTART;TZID=${tz}:${fh(iso(d), c.ini)}`, `DTEND;TZID=${tz}:${fh(iso(d), c.fin)}`,
      `RRULE:FREQ=WEEKLY;UNTIL=${hasta}`, `SUMMARY:${ics(m.nombre + ' · ' + (c.tipo || 'Clase'))}`);
    if (c.aula) L.push(`LOCATION:${ics(c.aula)}`);
    if (c.docente || c.nota) L.push(`DESCRIPTION:${ics([c.docente, c.nota].filter(Boolean).join(' — '))}`);
    if (S.avisos.clases) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ics(m.nombre)}`, `TRIGGER:-PT${S.avisos.minutos}M`, 'END:VALARM');
    L.push('END:VEVENT');
  }
  for (const e of S.eventos) {
    const m = materia(e.materia) || { nombre: '' };
    L.push('BEGIN:VEVENT', `UID:${e.id}@fluo`, `DTSTAMP:${sello}`);
    if (e.hora) { const fin = deMin(Math.min(aMin(e.hora) + 120, 23 * 60 + 59)); L.push(`DTSTART;TZID=${tz}:${fh(e.fecha, e.hora)}`, `DTEND;TZID=${tz}:${fh(e.fecha, fin)}`); }
    else { const d = deIso(e.fecha); d.setDate(d.getDate() + 1); L.push(`DTSTART;VALUE=DATE:${e.fecha.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${iso(d).replace(/-/g, '')}`); }
    L.push(`SUMMARY:${ics(e.tipo + ' · ' + m.nombre)}`);
    if (e.aula) L.push(`LOCATION:${ics(e.aula)}`);
    if (e.nota) L.push(`DESCRIPTION:${ics(e.nota)}`);
    if (ES_EXAMEN(e.tipo) || e.tipo === 'Entrega') L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ics(e.tipo)}`, 'TRIGGER:-P1D', 'END:VALARM');
    L.push('END:VEVENT');
  }
  L.push('END:VCALENDAR');
  bajar('fluo-cursada.ics', L.map(plegar).join('\r\n') + '\r\n', 'text/calendar');
  avisar('Calendario descargado: abrilo con Google Calendar o tu calendario');
}

function pintar() {
  if (!raiz) return;
  const v = { semana, mes, lista }[vistaAct]();
  $('#agCuerpo', raiz).innerHTML = v.html; v.alPintar($('#agCuerpo', raiz));
  $$('[data-vista]', raiz).forEach(b => b.setAttribute('aria-pressed', b.dataset.vista === vistaAct));
}

export default {
  titulo: 'Agenda',
  render(el, args) {
    raiz = el;
    el.innerHTML = `<div class="vista">
      <div class="encab"><div><h1>Agenda</h1><p class="bajada">Cuándo cursás cada materia, en qué aula, los horarios de consulta y las fechas que importan.</p></div>
        <div class="fila"><button class="btn chico" id="nClase">${ico('plus')}Clase</button><button class="btn chico sec" id="nEv">${ico('calendar-plus')}Fecha</button>
        <button class="btn chico fantasma" id="ics" title="Bajar un .ics para Google Calendar o el celular">${ico('export')}Exportar</button></div></div>
      <div class="fila vistas-ag" role="group" aria-label="Vista">
        <button class="chip" data-vista="semana">${ico('table')}Semana</button><button class="chip" data-vista="mes">${ico('calendar-blank')}Mes</button><button class="chip" data-vista="lista">${ico('list-checks')}Fechas</button></div>
      <div id="agCuerpo"></div></div>`;
    $$('[data-vista]', el).forEach(b => b.addEventListener('click', () => { vistaAct = b.dataset.vista; pintar(); }));
    $('#nClase', el).onclick = () => editarClase({}, pintar);
    $('#nEv', el).onclick = () => editarEvento({}, pintar);
    $('#ics', el).onclick = exportarICS;
    pintar();
    if (args[0] === 'nueva') editarClase({}, pintar);
    if (args[0] === 'examen') editarEvento({}, pintar);
  },
  salir() { raiz = null; },
};
