/* Ajustes: quién sos, el cuatrimestre, el tema, los avisos y la copia de seguridad */
import { $, ico, esc, bajar, hoyIso } from '../util.js';
import { estado, guardar, exportar, importar } from '../store.js';
import { fluo } from '../mascota.js';
import { aplicarTema, avisar } from '../app.js';

export default {
  titulo: 'Ajustes',
  render(el) {
    const S = estado(), p = S.perfil;
    const permiso = 'Notification' in window ? Notification.permission : 'no';
    el.innerHTML = `<div class="vista angosta">
      <div class="encab"><div><h1>Ajustes</h1><p class="bajada">Todo queda guardado en este dispositivo. Para pasarlo a otro, bajá la copia y cargala allá.</p></div></div>
      <section class="panel-hoy"><h2 class="h-chico">Vos</h2><div class="grilla2">
        <label class="campo">Nombre<input id="pNom" value="${esc(p.nombre)}" autocomplete="given-name"></label>
        <label class="campo">Universidad<input id="pUni" value="${esc(p.universidad)}"></label></div>
        <label class="campo" style="margin-top:12px">Carrera<input id="pCar" value="${esc(p.carrera)}"></label></section>
      <section class="panel-hoy"><h2 class="h-chico">Cuatrimestre</h2><p class="sub">Las clases se repiten cada semana entre estas fechas, también en el calendario exportado.</p>
        <div class="grilla2"><label class="campo">Empieza<input type="date" id="cIni" value="${S.cuatrimestre.inicio}"></label>
        <label class="campo">Termina<input type="date" id="cFin" value="${S.cuatrimestre.fin}"></label></div></section>
      <section class="panel-hoy"><h2 class="h-chico">Tema</h2><div class="fila" role="group" aria-label="Tema">
        ${[['auto', 'Como el sistema', 'sun'], ['claro', 'Claro', 'sun'], ['oscuro', 'Oscuro', 'moon']].map(([k, t, i]) => `<button class="chip" data-tema="${k}" aria-pressed="${p.tema === k}">${ico(i)}${t}</button>`).join('')}</div></section>
      <section class="panel-hoy"><h2 class="h-chico">Avisos</h2>
        <label class="check"><input type="checkbox" id="avCl" ${S.avisos.clases ? 'checked' : ''}> Avisarme antes de cada clase y examen</label>
        <label class="campo" style="max-width:220px;margin-top:10px">Minutos antes<input type="number" id="avMin" min="5" max="120" step="5" value="${S.avisos.minutos}"></label>
        <p class="sub" style="margin-top:8px">${permiso === 'granted' ? 'Los avisos del sistema están activados.' : permiso === 'denied' ? 'Bloqueaste los avisos en el navegador: los ves sólo dentro de Flúo.' : 'Sin permiso, los avisos aparecen sólo con Flúo abierto.'}</p>
        ${permiso === 'default' ? `<button class="btn chico sec" id="avPer" style="margin-top:8px">${ico('bell')}Permitir avisos</button>` : ''}
        <p class="sub" style="margin-top:8px">Para que suenen con Flúo cerrado, exportá la agenda a tu calendario (Agenda → Exportar).</p></section>
      <section class="panel-hoy" id="instalar" hidden><h2 class="h-chico">Instalar</h2><p class="sub">Flúo queda como app en el escritorio o en el celular y abre sin internet.</p>
        <button class="btn chico" id="inst">${ico('download-simple')}Instalar Flúo</button></section>
      <section class="panel-hoy"><h2 class="h-chico">Copia de seguridad</h2><p class="sub">Horarios, fechas, foco y avances: un archivo chico que podés guardar en Drive.</p>
        <div class="fila" style="margin-top:10px"><button class="btn chico" id="exp">${ico('download-simple')}Bajar copia</button>
        <label class="btn chico sec">${ico('upload-simple')}Cargar copia<input type="file" id="imp" accept=".json,application/json" hidden></label></div></section>
      <section class="panel-hoy peligro"><h2 class="h-chico">Empezar de cero</h2><p class="sub">Borra horarios, fechas y sesiones de este dispositivo. El material de las materias no se toca.</p>
        <button class="btn chico fantasma" id="borrar">${ico('trash')}Borrar mis datos</button></section>
      <div class="firma">${fluo('hola', { px: 44 })}<p>Flúo · hecho para estudiar con ganas. La música y los sonidos se generan en tu navegador.</p></div>
    </div>`;
    const set = (id, f) => $(id, el).addEventListener('change', e => { f(e.target); guardar(); avisar('Guardado'); });
    set('#pNom', t => p.nombre = t.value.trim() || 'vos'); set('#pUni', t => p.universidad = t.value.trim()); set('#pCar', t => p.carrera = t.value.trim());
    set('#cIni', t => S.cuatrimestre.inicio = t.value); set('#cFin', t => S.cuatrimestre.fin = t.value);
    set('#avCl', t => S.avisos.clases = t.checked); set('#avMin', t => S.avisos.minutos = Math.max(5, Math.min(120, +t.value || 15)));
    el.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => { p.tema = b.dataset.tema; guardar(); aplicarTema(); el.querySelectorAll('[data-tema]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#avPer', el)?.addEventListener('click', async () => { const r = await Notification.requestPermission(); avisar(r === 'granted' ? 'Avisos activados' : 'Sin permiso para avisos', r === 'granted' ? 'bien' : 'ups'); this.render(el); });
    $('#exp', el).onclick = () => bajar(`fluo-copia-${hoyIso()}.json`, exportar(), 'application/json');
    $('#imp', el).onchange = async e => { try { importar(await e.target.files[0].text()); aplicarTema(); avisar('Copia cargada', 'fiesta'); this.render(el); } catch (er) { avisar(esc(er.message), 'ups'); } };
    $('#borrar', el).onclick = () => { if (confirm('¿Borrar horarios, fechas y sesiones de foco de este dispositivo?')) { localStorage.removeItem('fluo_v1'); location.hash = '#/hoy'; location.reload(); } };
    const inst = () => { if (window.__instalar) $('#instalar', el).hidden = false; };
    inst(); document.addEventListener('fluo:instalable', inst, { once: true });
    $('#inst', el).onclick = async () => { const e = window.__instalar; if (!e) return; e.prompt(); const r = await e.userChoice; if (r.outcome === 'accepted') avisar('Flúo instalado', 'fiesta'); window.__instalar = null; $('#instalar', el).hidden = true; };
  },
};
