/* ══════════ VISUALIZACIONES · EMPRESA Y RESPONSABILIDAD SOCIAL ══════════
   En esta materia casi todo es clasificar: qué tipología, qué atributo, qué
   nivel, qué etapa. Por eso las visualizaciones son juegos de clasificar con
   la respuesta de la cátedra atrás, y un par de esquemas que se mueven para
   que la idea entre por los ojos (Toro, la economía circular). */
const TINTA='#16150F', GRIS='#8C8778', OK='#3F8F4A', NO='#C0392B',
      AZU='#1D4ED8', AMA='#FFC200', LIMA='#CDF13B', ROSA='#BE185D', LINEA='#D9D3C5';
const SEM = { v:'#2E8B57', a:'#F5A623', r:'#B03A2E' };   // los colores del semáforo de CEPAL

/* un clasificador genérico: fichas, categorías y la respuesta atrás.
   Tocás una ficha, tocás la categoría; acierta o te dice por qué no. */
function clasificador(box, cfg){
  const hecho = {};            // id → categoría elegida
  let sel = null;
  const pintar = () => {
    const ok = Object.entries(hecho).filter(([i,c]) => cfg.items[i].c === c).length;
    const n = Object.keys(hecho).length;
    box.innerHTML = `
      <p class="ej" style="margin:0 0 8px">${cfg.consigna}</p>
      <div class="chips">${cfg.items.map((it,i) => {
        const c = hecho[i] === undefined ? '' : hecho[i] === it.c ? 'nom' : 'mon';
        return `<button class="chip ${c} ${sel===i?'sel':''}" data-i="${i}" ${hecho[i]!==undefined?'disabled':''}
          style="${sel===i?'outline:2.5px solid '+TINTA+';outline-offset:1px':''}">${it.t}${
          hecho[i]!==undefined?`<span>${cfg.cats[hecho[i]]}</span>`:''}</button>`;
      }).join('')}</div>
      <div class="ops2" style="grid-template-columns:${cfg.cols ? 'repeat(auto-fit,minmax(118px,1fr))' : 'repeat('+cfg.cats.length+',minmax(0,1fr))'}${
        sel!==null ? ';position:sticky;bottom:96px;z-index:3;background:#F4F1E8;padding:8px;border:1.5px solid '+TINTA+';border-radius:10px' : ''}">${cfg.cats.map((c,j) =>
        `<button data-c="${j}" ${sel===null?'disabled style="opacity:.45"':''}>${c}${cfg.sub?`<span>${cfg.sub[j]}</span>`:''}</button>`).join('')}</div>
      <div id="cfb">${cfg.ultimo || ''}</div>
      <div class="cifras" style="grid-template-columns:1fr 1fr">
        <div><b>${ok}/${n}</b><span>bien de las que hiciste</span></div>
        <div><b>${cfg.items.length - n}</b><span>te faltan</span></div></div>
      ${n ? '<button class="btn ghost" id="cre" style="width:100%;margin-top:4px">Empezar de nuevo</button>' : ''}`;
    box.querySelectorAll('.chip').forEach(b => b.onclick = () => { sel = +b.dataset.i; cfg.ultimo = ''; pintar(); });
    box.querySelectorAll('.ops2 button').forEach(b => b.onclick = () => {
      if(sel === null) return;
      const it = cfg.items[sel], c = +b.dataset.c; hecho[sel] = c;
      const bien = it.c === c;
      cfg.ultimo = `<div class="fb on ${bien?'bien':'mal'}"><div><span class="t">${bien?'Bien.':'No: es '+cfg.cats[it.c].toLowerCase()+'.'}</span>
        <b>${it.t}</b> — ${it.p}</div></div>`;
      sel = null; pintar();
      if(bien && typeof fxConfeti === 'function' && Object.keys(hecho).length === cfg.items.length
         && Object.entries(hecho).every(([i,cc]) => cfg.items[i].c === cc)) fxConfeti(box.querySelector('.cifras'), 30);
    });
    const re = box.querySelector('#cre');
    if(re) re.onclick = () => { for(const k in hecho) delete hecho[k]; sel = null; cfg.ultimo = ''; pintar(); };
  };
  pintar();
}

const VIZ = {

 /* ── M1 · Toro: qué pasa según quién se articula con quién ─────────────── */
 toro(box){
  const on = { E:true, M:true, S:true };
  const P = { E:[280,42], M:[110,200], S:[450,200] };
  const NOM = { E:'Estado', M:'Empresa', S:'Sociedad civil' };
  const RES = {
    '':    ['Caos', 'Los tres sectores aislados, sin relación entre sí.', NO],
    'E':   ['Caos', 'Un solo sector no se articula con nadie: los tres quedan aislados.', NO],
    'M':   ['Caos', 'Un solo sector no se articula con nadie: los tres quedan aislados.', NO],
    'S':   ['Caos', 'Un solo sector no se articula con nadie: los tres quedan aislados.', NO],
    'EM':  ['Corporativismo', 'Se articulan <b>Estado y empresa</b>; la sociedad civil queda afuera.', '#B45309'],
    'ES':  ['Populismo', 'Se articulan <b>Estado y sociedad</b>; la empresa queda aislada.', '#B45309'],
    'MS':  ['Deslegitimación', 'Se articulan <b>empresa y sociedad</b>, desconociendo al Estado.', '#B45309'],
    'EMS': ['Gobernabilidad', 'Los tres articulados. Es lo único que permite <b>hacer posible la dignidad humana</b>: los derechos humanos para todos.', OK],
  };
  const pintar = () => {
    const k = ['E','M','S'].filter(x=>on[x]).join('');
    const [t, d, col] = RES[k];
    const lin = [['E','M'],['E','S'],['M','S']].filter(([a,b]) => on[a] && on[b]).map(([a,b]) =>
      `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${col}" stroke-width="4"
        stroke-dasharray="8 7" class="flujo"/>`).join('');
    box.innerHTML = `<svg viewBox="0 0 560 250" style="width:100%">
      <style>.flujo{animation:fluye 1.2s linear infinite}@keyframes fluye{to{stroke-dashoffset:-30}}
        @media(prefers-reduced-motion:reduce){.flujo{animation:none}}</style>
      ${lin}
      ${Object.entries(P).map(([k2,[x,y]]) => `<g data-k="${k2}" style="cursor:pointer">
        <circle cx="${x}" cy="${y}" r="38" fill="${on[k2]?AMA:'#FCFBF6'}" stroke="${TINTA}" stroke-width="2.5"
          style="transition:fill .25s"/>
        <text x="${x}" y="${y+4}" text-anchor="middle" font-size="12.5" font-weight="800" fill="${TINTA}">${NOM[k2]}</text>
        <text x="${x}" y="${y+56}" text-anchor="middle" font-size="11" fill="${GRIS}">${on[k2]?'articulado':'aislado'}</text></g>`).join('')}
      <text x="280" y="150" text-anchor="middle" font-size="22" font-weight="800" fill="${col}">${t}</text>
    </svg>
    <div class="fb on ${k==='EMS'?'bien':'mal'}"><div><span class="t">${t}</span>${d}<br>
      <span style="font-size:13px;color:${GRIS}">Tocá los círculos para prender o apagar cada sector.
      Recordá la diferencia de Toro: el <b>Estado sólo puede hacer lo que está legislado</b>; empresas y
      tercer sector, <b>todo lo que no está prohibido</b>.</span></div></div>`;
    box.querySelectorAll('g[data-k]').forEach(g => g.onclick = () => { on[g.dataset.k] = !on[g.dataset.k]; pintar(); });
  };
  pintar();
 },

 /* ── M1 · Kliksberg: dónde está la RSE respecto del negocio ─────────────── */
 evolucion(box){
  let e = 0;
  const E = [
    ['Narcisista', '«La única responsabilidad de la empresa es generar beneficios para sus dueños» — Friedman (1962). No hay RSE: sólo ganancias hacia los accionistas.'],
    ['Filantrópica', 'Donaciones, fundaciones, patrocinio de arte y universidades. La RSE existe, pero <b>afuera</b> del negocio: se reparte lo que sobra.'],
    ['Con alta RSE', '<b>Ruptura de paradigma</b>: la responsabilidad social se integra a la estrategia y a la forma misma de gestionar. Ya no está afuera.'],
  ];
  const suave = 'transition:transform .75s cubic-bezier(.3,1.35,.5,1),opacity .45s';
  box.innerHTML = `<div class="seg" style="margin-bottom:8px">${E.map((x,i)=>
      `<button data-e="${i}">${i+1} · ${x[0]}</button>`).join('')}</div>
    <svg viewBox="0 0 560 210" style="width:100%">
      <defs><marker id="flE" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0L10 5L0 10z" fill="${NO}"/></marker></defs>
      <circle cx="220" cy="105" r="82" fill="#FCFBF6" stroke="${TINTA}" stroke-width="2.5"/>
      <text x="220" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="${TINTA}">el negocio</text>
      <g id="evF" style="${suave}">
        <path d="M305 105 H 362" stroke="${NO}" stroke-width="3" marker-end="url(#flE)"/>
        <text x="370" y="100" font-size="12" font-weight="700" fill="${NO}">ganancias</text>
        <text x="370" y="115" font-size="12" font-weight="700" fill="${NO}">→ sólo dueños</text></g>
      <g id="evD" style="${suave}">
        <path d="M285 150 Q 340 190 392 168" fill="none" stroke="${AZU}" stroke-width="2.2" stroke-dasharray="5 5"/>
        <text x="330" y="202" text-anchor="middle" font-size="11.5" fill="${AZU}" font-weight="700">donación desde afuera</text></g>
      <g id="evR" style="${suave}">
        <circle r="40" fill="${LIMA}" stroke="${TINTA}" stroke-width="2.2"/>
        <text y="5" text-anchor="middle" font-size="13" font-weight="800" fill="${TINTA}">RSE</text></g>
    </svg>
    <div id="evB"></div>`;
  const R = box.querySelector('#evR'), F = box.querySelector('#evF'), Dn = box.querySelector('#evD');
  const upd = () => {
    box.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', +b.dataset.e === e));
    R.style.transform = ['translate(470px,150px) scale(.15)', 'translate(430px,150px) scale(.8)', 'translate(220px,122px) scale(1)'][e];
    R.style.opacity = e ? 1 : 0;
    F.style.opacity = e === 0 ? 1 : .15;
    Dn.style.opacity = e === 1 ? 1 : 0;
    box.querySelector('#evB').innerHTML = `<div class="fb on ${e===2?'bien':'mal'}"><div><span class="t">${E[e][0]}</span>${E[e][1]}</div></div>`;
  };
  box.querySelectorAll('.seg button').forEach(b => b.onclick = () => { e = +b.dataset.e; upd(); });
  upd();
 },

 /* ── M1 · Bruni-Calvo: los cuatro casos de la clase ────────────────────── */
 tipologias(box){
  clasificador(box, {
    consigna: 'Los cuatro casos de la diapositiva de clase. Tocá un caso y después su tipología.',
    cats: ['Por obligación', 'Por conveniencia', 'Por vocación'],
    sub: ['presión o costo', 'marketing', 'motivación intrínseca'],
    items: [
      { t:'A · Tratamiento de efluentes tras tres multas', c:0,
        p:'La adopta recién por la presión del municipio: la ve como un costo para seguir operando. Actitud reactiva.' },
      { t:'B · Colección «eco» sin cambiar el proceso', c:1,
        p:'Es comunicación: asocia un mensaje ambiental a la venta sin cambiar nada real. Uso de marketing.' },
      { t:'C · Sueldos sobre convenio y donaciones, sin que nadie lo pida', c:2,
        p:'Nace de los valores de los dueños, sin presión ni cálculo: motivación intrínseca, actitud proactiva.' },
      { t:'D · Dejó de testear en animales hace 10 años; hoy lo publicita', c:2,
        p:'La decisión nació antes de ser tendencia, por convicción. Comunicarla después no la vuelve conveniencia. <i>La clase lo deja para discutir: es el caso borde.</i>' },
    ]});
 },

 /* ── M2 · Mitchell, Agle y Wood: prendé atributos ──────────────────────── */
 mitchell(box){
  const on = { P:false, L:true, U:true };
  const C = { P:[230,95,'Poder',AZU], L:[330,95,'Legitimidad',OK], U:[280,170,'Urgencia',ROSA] };
  const EJ = [
    ['Autoridad ambiental', {P:1,L:1,U:1}], ['Comunidad local', {P:0,L:1,U:1}],
    ['Accionistas', {P:1,L:1,U:0}], ['ONG ambiental', {P:0,L:1,U:0}]];
  const pintar = () => {
    const n = ['P','L','U'].filter(k=>on[k]).length;
    const tipo = ['No stakeholder','Latente','Expectante','Definitivo'][n];
    const d = ['No tiene ningún atributo: no se lo considera grupo de interés.',
      'Un atributo: baja importancia, pero puede sumar otro y activarse.',
      'Dos atributos: importancia media, tiende a permanecer activo frente a la empresa.',
      'Los tres atributos: predominancia indiscutible. Hay que atenderlo ya.'][n];
    box.innerHTML = `<svg viewBox="0 0 560 250" style="width:100%">
      ${Object.entries(C).map(([k,[x,y,t,col]]) => `<g data-k="${k}" style="cursor:pointer">
        <circle cx="${x}" cy="${y}" r="72" fill="${on[k]?col:'#FCFBF6'}" fill-opacity="${on[k]?.28:1}"
          stroke="${col}" stroke-width="${on[k]?3:1.8}" style="transition:fill-opacity .3s"/>
        <text x="${x + (k==='P'?-30:k==='L'?30:0)}" y="${y + (k==='U'?40:-30)}" text-anchor="middle"
          font-size="13" font-weight="800" fill="${col}">${t}</text></g>`).join('')}
      <text x="280" y="126" text-anchor="middle" font-size="15" font-weight="800" fill="${TINTA}">${tipo}</text>
    </svg>
    <div class="chips">${EJ.map(([t,a],i) => `<button class="chip" data-ej="${i}">${t}<span>minera · ejemplo de clase</span></button>`).join('')}</div>
    <div class="fb on ${n===3?'bien':'mal'}"><div><span class="t">${tipo} · ${n} ${n===1?'atributo':'atributos'}</span>${d}
      <br><span style="font-size:13px;color:${GRIS}">Tocá los círculos, o un ejemplo de la minera de la clase.</span></div></div>`;
    box.querySelectorAll('g[data-k]').forEach(g => g.onclick = () => { on[g.dataset.k] = !on[g.dataset.k]; pintar(); });
    box.querySelectorAll('[data-ej]').forEach(b => b.onclick = () => {
      const a = EJ[+b.dataset.ej][1]; on.P = !!a.P; on.L = !!a.L; on.U = !!a.U; pintar(); });
  };
  pintar();
 },

 /* ── M2 · Ricart: tres anillos ─────────────────────────────────────────── */
 ricart(box){
  clasificador(box, {
    consigna: 'Ubicá cada grupo en su nivel de relación según Ricart.',
    cats: ['Consustancial', 'Contractual', 'Contextual'],
    sub: ['sin ellos no existe', 'vínculo con el negocio', 'credibilidad social'],
    items: [
      { t:'Personal', c:0, p:'La empresa no existe sin su gente.' },
      { t:'Accionistas o inversores', c:0, p:'Aportan el capital: son consustanciales.' },
      { t:'Socios estratégicos', c:0, p:'Ricart los pone en el núcleo, junto a personal e inversores.' },
      { t:'Clientes', c:1, p:'Se vinculan por el negocio, mediante una relación comercial.' },
      { t:'Proveedores (también los financieros)', c:1, p:'Relación contractual con el negocio; Ricart incluye a los financieros.' },
      { t:'Competidores', c:1, p:'Comparten el mercado: nivel contractual.' },
      { t:'Comunidad local', c:2, p:'Da aceptación social: nivel contextual.' },
      { t:'Administración pública', c:2, p:'Contextual: aporta legitimidad y reglas de juego.' },
      { t:'Formadores de opinión y de conocimiento', c:2, p:'Medios, académicos: generan credibilidad.' },
    ]});
 },

 /* ── M2 · Mendelow: poder e interés ─────────────────────────────────────── */
 mendelow(box){
  let p = 70, i = 80;
  const Q = {
    A:['Esfuerzo mínimo','Poder bajo, interés bajo. Se los monitorea con poco esfuerzo.', 70, 120],
    B:['Mantener informados','Poder bajo, interés alto. Les importa lo que pasa: hay que informarles.', 290, 120],
    C:['Mantener satisfechos','Poder alto, interés bajo. Pueden activarse: hay que tenerlos conformes.', 70, 25],
    D:['Jugadores clave','Poder alto, interés alto. Son la prioridad: diálogo profundo y continuo.', 290, 25],
  };
  box.innerHTML = `<svg viewBox="0 0 560 250" style="width:100%">
      ${Object.entries(Q).map(([k,[t,,x,y]]) => `<rect id="mq${k}" x="${x}" y="${y}" width="220" height="95" rx="6" fill="${AMA}"
        fill-opacity="0" stroke="${LINEA}" stroke-width="1.5" style="transition:fill-opacity .3s"/>
        <text x="${x+110}" y="${y+52}" text-anchor="middle" font-size="13" font-weight="800" fill="${TINTA}">${k} · ${t}</text>`).join('')}
      <text x="290" y="244" text-anchor="middle" font-size="11.5" font-weight="700" fill="${GRIS}">grado de interés →</text>
      <text x="22" y="120" text-anchor="middle" font-size="11.5" font-weight="700" fill="${GRIS}" transform="rotate(-90 22 120)">poder →</text>
      <circle id="mdot" r="11" fill="${ROSA}" stroke="${TINTA}" stroke-width="2"/>
    </svg>
    <label class="sl">poder · <b id="vp"></b><input type="range" id="mp" min="0" max="100" value="${p}"></label>
    <label class="sl">interés · <b id="vi"></b><input type="range" id="mi" min="0" max="100" value="${i}"></label>
    <div id="mfb"></div>`;
  const upd = () => {
    const q = p < 50 ? (i < 50 ? 'A' : 'B') : (i < 50 ? 'C' : 'D');
    Object.keys(Q).forEach(k => box.querySelector('#mq'+k).setAttribute('fill-opacity', k===q ? .5 : 0));
    const d = box.querySelector('#mdot');
    d.setAttribute('cx', 70 + i/100*440); d.setAttribute('cy', 215 - p/100*190);
    box.querySelector('#vp').textContent = p; box.querySelector('#vi').textContent = i;
    box.querySelector('#mfb').innerHTML = `<div class="fb on bien"><div><span class="t">${q} · ${Q[q][0]}</span>${Q[q][1]}
      <br><span style="font-size:13px;color:${GRIS}">La ficha de Ortiz: a los grupos menos relevantes, herramientas
      <b>unidireccionales</b>; a los más importantes, <b>bidireccionales</b> o <b>integradoras</b>.</span></div></div>`;
  };
  box.querySelector('#mp').oninput = ev => { p = +ev.target.value; upd(); };
  box.querySelector('#mi').oninput = ev => { i = +ev.target.value; upd(); };
  upd();
 },

 /* ── M3 · CEPAL 2025: el semáforo, ODS por ODS (cuadro II.1) ────────────── */
 semaforo(box){
  // [ODS, nombre, metas total, verde, amarillo, rojo, indicadores total, v, a, r]
  const D = [
    [1,'Fin de la pobreza',6,0,4,2,10,2,4,4],[2,'Hambre cero',7,0,2,5,14,1,4,9],
    [3,'Salud y bienestar',12,3,5,4,24,5,11,8],[4,'Educación de calidad',8,1,5,2,10,2,4,4],
    [5,'Igualdad de género',6,1,4,1,7,1,5,1],[6,'Agua y saneamiento',8,1,3,4,11,2,3,6],
    [7,'Energía asequible',5,4,1,0,6,5,1,0],[8,'Trabajo decente',11,2,7,2,14,3,8,3],
    [9,'Industria e innovación',6,1,3,2,8,2,2,4],[10,'Reducción de desigualdades',8,0,4,4,10,0,4,6],
    [11,'Ciudades sostenibles',4,1,2,1,4,1,2,1],[12,'Producción y consumo',9,3,0,6,10,3,0,7],
    [13,'Acción por el clima',3,0,1,2,5,1,1,3],[14,'Vida submarina',6,3,2,1,6,3,2,1],
    [15,'Ecosistemas terrestres',9,3,3,3,12,4,4,4],[16,'Paz y justicia',9,0,5,4,10,0,6,4],
    [17,'Alianzas',15,7,3,5,22,9,7,6]];
  let modo = 'm', orden = 'ods', foco = 7;
  const veredicto = r => {
    const [o,,t,v,a,rj] = r;
    if(v/t >= .5) return ['mejores perspectivas', 'cumpliría el 50% o más de sus metas', OK];
    if(rj/t > .5) return ['más riesgo de fracaso', 'más de la mitad de sus metas se alejan', NO];
    if([3,15].includes(o)) return ['sin tendencia clara', 'ningún escenario supera el 50%', GRIS];
    return ['va bien pero lento', 'la mayoría avanza por el camino correcto', '#B45309'];
  };
  const pintar = () => {
    const off = modo === 'm' ? 2 : 6;
    const filas = [...D].sort((x,y) => orden === 'ods' ? x[0]-y[0] : (y[off+3]/y[off]) - (x[off+3]/x[off]));
    const f = D.find(r => r[0] === foco), [vt, vc, vcol] = veredicto(f);
    box.innerHTML = `<div class="ctl" style="margin:0 0 10px">
      <div class="seg"><button data-m="m" class="${modo==='m'?'on':''}">metas</button><button data-m="i" class="${modo==='i'?'on':''}">indicadores</button></div>
      <div class="seg"><button data-o="ods" class="${orden==='ods'?'on':''}">por número</button><button data-o="rojo" class="${orden==='rojo'?'on':''}">más rojo primero</button></div></div>
    <div style="display:grid;gap:3px">${filas.map(r => {
      const t = r[off], v = r[off+1], a = r[off+2], rj = r[off+3];
      return `<button data-f="${r[0]}" style="display:grid;grid-template-columns:30px 1fr 150px;gap:8px;align-items:center;
        border:0;background:${r[0]===foco?'rgba(255,194,0,.22)':'none'};padding:3px 4px;border-radius:5px;cursor:pointer;font:inherit;text-align:left">
        <b style="font-size:12px;font-family:ui-monospace,monospace">${r[0]}</b>
        <span style="font-size:12.5px;color:${TINTA};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${r[1]}</span>
        <span style="display:flex;height:13px;border-radius:3px;overflow:hidden;border:1px solid ${LINEA}">
          <i style="width:${v/t*100}%;background:${SEM.v}"></i><i style="width:${a/t*100}%;background:${SEM.a}"></i><i style="width:${rj/t*100}%;background:${SEM.r}"></i></span>
      </button>`; }).join('')}</div>
    <div class="cifras">
      <div><b style="color:${SEM.v}">${f[off+1]}</b><span>en verde</span></div>
      <div><b style="color:#B7791F">${f[off+2]}</b><span>en amarillo</span></div>
      <div><b style="color:${SEM.r}">${f[off+3]}</b><span>en rojo</span></div></div>
    <div class="fb on ${vcol===OK?'bien':'mal'}"><div><span class="t">ODS ${f[0]} · ${f[1]}</span>
      ${f[off]} ${modo==='m'?'metas evaluadas':'indicadores'}. Para CEPAL: <b style="color:${vcol}">${vt}</b> — ${vc}.
      <br><span style="font-size:13px;color:${GRIS}">Total región: metas 23% · 41% · 36% — indicadores 24% · 37% · 39%. Fuente: CEPAL (2025), cuadro II.1.</span></div></div>`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { modo = b.dataset.m; pintar(); });
    box.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { orden = b.dataset.o; pintar(); });
    box.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { foco = +b.dataset.f; pintar(); });
  };
  pintar();
 },

 /* ── M4 · Causa, contribuye o vinculada ────────────────────────────────── */
 involucra(box){
  clasificador(box, {
    consigna: 'Casos armados para practicar los tres niveles de involucramiento de la clase.',
    cats: ['Causa', 'Contribuye', 'Vinculada'],
    sub: ['directamente', 'junto a otro actor', 'por relación comercial'],
    items: [
      { t:'Su planta propia vierte efluentes sin tratar en un arroyo', c:0,
        p:'Lo provoca su propia actividad, sin intermediarios.' },
      { t:'Despide a una empleada por estar embarazada', c:0,
        p:'Discriminación hecha por la propia empresa: la causa directamente.' },
      { t:'Exige a un taller entregas en 48 h a un precio que sólo sale con horas extra forzadas', c:1,
        p:'El proveedor explota, pero sus prácticas de compra empujan el abuso: contribuye junto a otro actor. Es el argumento sobre la moda ultrarrápida (caso Shein).' },
      { t:'Un franquiciado de la marca emplea menores; la marca no es la empleadora', c:2,
        p:'El impacto se liga a su marca por una relación comercial (la franquicia). Igual debe prevenir y mitigar: caso McDonald’s.' },
      { t:'Vende tomates de un productor, proveedor de su proveedor, que usa trabajo infantil', c:2,
        p:'No lo causa ni lo empuja, pero está vinculada por su cadena. Los Principios Rectores le piden actuar «aun cuando no haya contribuido».' },
    ]});
 },

 /* ── M5 · acciones ambientales: ¿etapa inicial o superior? ─────────────── */
 etapas(box){
  clasificador(box, {
    consigna: 'Según la ficha de Gzain: ¿es una acción de etapa inicial o de etapa superior?',
    cats: ['Etapa inicial', 'Etapa superior'],
    items: [
      { t:'Identificar los aspectos ambientales', c:0, p:'Es lo primero: saber qué recursos entran y qué residuos salen.' },
      { t:'Separar papel y latas en la oficina', c:0, p:'Práctica con el público interno.' },
      { t:'Redactar una declaración de principios ambientales', c:0, p:'Compromiso escrito y difundido: acción inicial.' },
      { t:'Pasar a luminarias LED', c:0, p:'Ahorro de energía: acción inicial.' },
      { t:'Reutilizar agua residual para riego', c:0, p:'Ahorro de agua: acción inicial.' },
      { t:'Certificar ISO 14001', c:1, p:'Voluntaria y con auditoría externa: etapa superior.' },
      { t:'Adherir a un Acuerdo de Producción Limpia', c:1, p:'Voluntario, con el Estado, por sector: etapa superior.' },
      { t:'Usar eco-etiquetado', c:1, p:'Etapa superior.' },
      { t:'Plan de Gestión Ambiental con metas y plazos', c:1, p:'Diagnóstico, objetivos, plazos y medición: etapa superior.' },
      { t:'Publicar un reporte de sustentabilidad', c:1, p:'Informar resultados a los grupos de interés: etapa superior.' },
    ]});
 },

 /* ── M5 · lineal contra circular ───────────────────────────────────────── */
 circular(box){
  let modo = 'c', est = 0;
  const E = [
    ['Aumentar la vida útil', 'durabilidad, fidelización, reparabilidad', 'uso'],
    ['Reutilización', 'reparar lo fallado y venderlo de segunda mano', 'uso'],
    ['Recuperación y nueva inserción', 'renovar, reacondicionar, remanufacturar', 'produccion'],
    ['Recuperación parcial', 'desmontaje, piezas estandarizadas y reutilizadas', 'produccion'],
    ['Reciclaje de materias primas', 'cuando ya no se repara: vuelve como insumo', 'diseno'],
  ];
  const pintar = () => {
    let svg;
    if(modo === 'l'){
      svg = `<svg viewBox="0 0 560 170" style="width:100%">
        <style>.fl2{animation:fluye 1.3s linear infinite}@keyframes fluye{to{stroke-dashoffset:-30}}
          @media(prefers-reduced-motion:reduce){.fl2{animation:none}}</style>
        ${['Extraer','Producir','Consumir','Desechar'].map((t,i) => `
          <rect x="${14+i*138}" y="55" width="112" height="52" rx="8" fill="${i===3?'#F7E3E0':'#FCFBF6'}" stroke="${i===3?NO:TINTA}" stroke-width="2"/>
          <text x="${70+i*138}" y="86" text-anchor="middle" font-size="14" font-weight="800" fill="${i===3?NO:TINTA}">${t}</text>
          ${i<3?`<path d="M${128+i*138} 81 H ${150+i*138}" stroke="${GRIS}" stroke-width="3" stroke-dasharray="6 5" class="fl2"/>`:''}`).join('')}
        <text x="280" y="140" text-anchor="middle" font-size="13" fill="${NO}" font-weight="700">de la cuna a la tumba · «economía del vaquero» (Boulding)</text></svg>`;
    } else {
      const P = { diseno:[280,28], produccion:[470,105], uso:[280,182], fin:[90,105] };
      const nom = { diseno:'Diseño', produccion:'Producción', uso:'Uso', fin:'Recuperación' };
      const des = E[est][2];
      svg = `<svg viewBox="0 0 560 215" style="width:100%">
        <style>.gira{animation:fluye 1.6s linear infinite}@keyframes fluye{to{stroke-dashoffset:-34}}
          @media(prefers-reduced-motion:reduce){.gira{animation:none}}</style>
        <ellipse cx="280" cy="105" rx="190" ry="77" fill="none" stroke="${OK}" stroke-width="3.5" stroke-dasharray="10 7" class="gira"/>
        <path d="M 110 105 Q 200 ${des==='uso'?150:des==='produccion'?70:40} ${P[des][0]-(des==='produccion'?60:0)} ${P[des][1]+(des==='diseno'?22:des==='uso'?-18:0)}"
          fill="none" stroke="${ROSA}" stroke-width="3" stroke-dasharray="5 5" class="gira"/>
        ${Object.entries(P).map(([k,[x,y]]) => `<rect x="${x-58}" y="${y-17}" width="116" height="34" rx="17"
          fill="${k===des||k==='fin'?AMA:'#FCFBF6'}" stroke="${TINTA}" stroke-width="2"/>
          <text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="800" fill="${TINTA}">${nom[k]}</text>`).join('')}
        <text x="280" y="110" text-anchor="middle" font-size="12.5" font-weight="700" fill="${OK}">de la cuna a la cuna</text></svg>`;
    }
    box.innerHTML = `<div class="seg" style="margin-bottom:8px">
        <button data-m="l" class="${modo==='l'?'on':''}">lineal</button><button data-m="c" class="${modo==='c'?'on':''}">circular</button></div>
      ${svg}
      ${modo==='c' ? `<div class="listaops">${E.map((x,i) => `<button class="opx ${i===est?'cual':''}" data-e="${i}"
        style="flex-direction:column;align-items:flex-start;gap:1px">
        <span style="font-weight:700">${i+1} · ${x[0]}</span>
        <b style="white-space:normal;text-transform:none;letter-spacing:0;font:400 12.5px/1.4 inherit">${x[1]}</b></button>`).join('')}</div>
        <div class="fb on bien"><div><span class="t">${E[est][0]}</span>Vuelve a la etapa de <b>${({uso:'uso',produccion:'producción',diseno:'diseño'})[E[est][2]]}</b> en vez de ir a la basura.
        Las cuatro primeras son de <b>ecodiseño</b>. <span style="color:${GRIS};font-size:13px">(González Ordaz y Vargas-Hernández, 2017)</span></div></div>`
      : `<div class="fb on mal"><div><span class="t">Economía lineal</span>Convierte recursos naturales en residuos: <b>quita</b> capital natural
        (extracción insostenible) y lo <b>degrada</b> con contaminación. Tocá «circular» para ver la otra.</div></div>`}`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { modo = b.dataset.m; pintar(); });
    box.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { est = +b.dataset.e; pintar(); });
  };
  pintar();
 },

 /* ══════════ SEGUNDO PARCIAL · MÓDULOS VI A X ══════════ */

 /* ── M6 · acciones en la cadena: ¿proveedor o consumidor? ¿inicial o superior? ── */
 cadena6(box){
  clasificador(box, {
    consigna: 'Según la ficha de Della Valentina: ¿a quién apunta la acción y en qué etapa de la RS está?',
    cats: ['Proveedores · inicial', 'Proveedores · superior', 'Consumidores · inicial', 'Consumidores · superior'],
    cols: 2,
    items: [
      { t:'Armar un registro completo de los proveedores', c:0, p:'Es lo primero que pide la ficha para proveedores.' },
      { t:'Exigir que no usen trabajo infantil ni forzoso y cumplan la ley laboral', c:0, p:'Exigencias mínimas de selección: etapa inicial.' },
      { t:'Privilegiar proveedores cercanos a la planta', c:0, p:'Fortalecer lo local es inicial; definir una política de proveedores locales es superior.' },
      { t:'Participar de un programa como VALOR', c:1, p:'Participar en un Programa de Desarrollo de Proveedores es de etapa superior.' },
      { t:'Formar redes con OSC y el Estado para el desarrollo económico local', c:1, p:'Etapa superior.' },
      { t:'Capacitar a los proveedores en RSE', c:1, p:'Transferir conocimientos y capacitar: etapa superior.' },
      { t:'Capacitar a los vendedores en atención al consumidor', c:2, p:'Etapa inicial con consumidores.' },
      { t:'Cumplir la Ley 24.240 de defensa del consumidor', c:2, p:'Cumplir la legislación es el piso: inicial.' },
      { t:'Informar en la etiqueta el origen de las materias primas y cómo reciclar el envase', c:3, p:'Informar más de lo que exige la ley: etapa superior.' },
      { t:'Certificar ISO 9001', c:3, p:'Es la última acción superior de la lista de la ficha.' },
      { t:'Crear un sistema de atención y diálogo que recoja reclamos y sugerencias', c:3, p:'Etapa superior (como el Círculo de Consumidores de la Cooperativa Obrera).' },
    ]});
 },

 /* ── M7 · los tres modelos de voluntariado ─────────────────────────────── */
 voluntariado(box){
  clasificador(box, {
    consigna: 'Casos para practicar los modelos puros de la ficha de Gzain.',
    cats: ['Jornada', 'Concurso de proyectos', 'Participación activa'],
    sub: ['etapa inicial', 'etapa superior', 'etapa superior'],
    items: [
      { t:'Un sábado, 200 empleados pintan una escuela del barrio', c:0, p:'Puntual, un día, masivo, una causa concreta: jornada.' },
      { t:'Los empleados presentan con una OSC un proyecto y un jurado elige cuáles financiar', c:1, p:'Concurso: participan desde el diseño y hay un comité evaluador (como Dow).' },
      { t:'La empresa ofrece un «menú» de actividades en OSC con las que tiene alianzas permanentes', c:2, p:'Participación activa: alianza permanente y más de un año (como General Motors).' },
      { t:'Una primera experiencia para medir la predisposición del personal', c:0, p:'La jornada sirve como prueba piloto.' },
      { t:'Tutorías a los trabajadores para formular los proyectos', c:1, p:'Es uno de los requisitos del concurso.' },
      { t:'Un responsable de voluntarios en la empresa y otro en la organización social', c:2, p:'La participación activa requiere los dos responsables.' },
      { t:'Juntar juguetes para el Día del Niño y llevarlos una tarde', c:0, p:'Acción acotada en el tiempo (como Mimo & Co.).' },
    ]});
 },

 /* ── M8 · ¿qué grupo de principios del Pacto? ─────────────────────────── */
 pacto10(box){
  clasificador(box, {
    consigna: 'Una empresa adherida al Pacto Global hace esto. ¿A qué grupo de principios le da cumplimiento? (atrás, el número exacto)',
    cats: ['Derechos humanos', 'Normas laborales', 'Medio ambiente', 'Anticorrupción'],
    sub: ['1 y 2', '3 a 6', '7 a 9', '10'], cols: 2,
    items: [
      { t:'Adapta sus instalaciones a su personal con capacidades diferentes', c:1, p:'<b>Principio 6</b>: no discriminación (adaptar el entorno físico). Pregunta 22 del 2do parcial.' },
      { t:'Implementa una política de transparencia informativa', c:3, p:'<b>Principio 10</b>: la transparencia es una herramienta contra la corrupción. Pregunta 29 del 2do parcial.' },
      { t:'Audita a sus proveedores para controlar que no cometan abusos de DDHH', c:0, p:'<b>Principio 2</b>: no ser cómplice. Pregunta 22 del recuperatorio.' },
      { t:'Adopta medidas para prevenir impactos ambientales potenciales', c:2, p:'<b>Principio 7</b>: enfoque preventivo. Pregunta 23 del recuperatorio.' },
      { t:'Reconoce al sindicato para la negociación colectiva', c:1, p:'<b>Principio 3</b>.' },
      { t:'Verifica la edad de los trabajadores con documentación', c:1, p:'<b>Principio 5</b>: erradicar el trabajo infantil (en Argentina, 16 años por la Ley 26.390).' },
      { t:'No retiene los documentos de identidad de sus empleados', c:1, p:'<b>Principio 4</b>: retener documentos es una práctica cercana al trabajo forzoso.' },
      { t:'Reemplaza pinturas con solvente por pinturas al agua', c:2, p:'<b>Principio 9</b>: tecnologías respetuosas (variación de producto).' },
      { t:'Aprueba un código de ética y entrena a todo el personal', c:3, p:'<b>Principio 10</b>.' },
      { t:'Firma una declaración política de respeto a los DDHH aprobada por el directorio', c:0, p:'<b>Principio 1</b>.' },
    ]});
 },

 /* ── M8 · el procedimiento ante el PNCA ───────────────────────────────── */
 pnca(box){
  let paso = 0, acepta = true;
  const P = () => [
    ['Presentación', 'por escrito', 'Cualquier persona humana o jurídica presenta el reclamo con las formalidades del art. 5: identidad y domicilio, conducta, afectación, normas incumplidas, qué espera, gestiones previas y procesos paralelos.'],
    ['Evaluación inicial', '90 días', '¿Es de buena fe y se relaciona con las Directrices? Mira: interés del afectado, si es significativa, conexión con la empresa, legislación, otros procesos y si aporta a la eficacia de las Directrices (art. 9).'],
    ['Admisión o desestimación', 'se notifica en 30 días', 'Si no merece mayor consideración, se explican los motivos. Si merece (total o parcialmente), el PNCA ofrece sus buenos oficios (art. 10).'],
    acepta
      ? ['Buenos oficios', 'la empresa responde en 60 días', 'La empresa <b>acepta</b>: reuniones, descargo por escrito, intercambio de información (salvo la confidencial). El PNCA facilita; no obliga (arts. 13-16).']
      : ['La empresa no acepta', '60 días sin respuesta', 'Pasados 60 días sin aceptar los buenos oficios, el PNCA <b>da por concluida</b> la instancia y redacta un <b>informe final</b> para la OCDE (art. 19).'],
    ['Declaración final', 'el proceso: hasta 12 meses', acepta
      ? '<b>Con acuerdo</b>: cuestiones, medidas del PNCA y cuándo se acordó; el contenido del acuerdo, sólo si las partes quieren. <b>Sin acuerdo</b>: también posiciones, recomendaciones y hasta si la empresa respetó las Directrices (art. 23).'
      : 'Sin buenos oficios la declaración es <b>sin acuerdo</b>: describe las cuestiones, las posiciones, lo que hizo el PNCA y puede recomendar (art. 23).'],
    ['Informe a la OCDE', 'en 60 días', 'Comunicado o informe rubricado, enviado al órgano de la OCDE e incluido en el informe anual al <b>Comité de Inversiones</b> (art. 24).'],
    ['Publicación', 'web del PNCA y de la OCDE', 'El resultado es público. Así termina el proceso: no con un fallo, con una <b>declaración publicada</b>.'],
  ];
  const pintar = () => {
    const L = P(), n = L.length, x = i => 30 + i*(500/(n-1));
    box.innerHTML = `
      <div class="seg" style="margin-bottom:8px"><button data-a="1" class="${acepta?'on':''}">la empresa acepta</button><button data-a="0" class="${acepta?'':'on'}">la empresa no acepta</button></div>
      <svg viewBox="0 0 560 96" style="width:100%">
        <line x1="30" y1="40" x2="530" y2="40" stroke="${LINEA}" stroke-width="5" stroke-linecap="round"/>
        <line x1="30" y1="40" x2="${x(paso)}" y2="40" stroke="${acepta||paso<3?OK:NO}" stroke-width="5" stroke-linecap="round" style="transition:all .5s"/>
        ${L.map((s,i) => `<g data-p="${i}" style="cursor:pointer">
          <circle cx="${x(i)}" cy="40" r="${i===paso?15:11}" fill="${i<=paso?(i===3&&!acepta?NO:AMA):'#FCFBF6'}" stroke="${TINTA}" stroke-width="2.2" style="transition:all .3s"/>
          <text x="${x(i)}" y="45" text-anchor="middle" font-size="12" font-weight="800" fill="${TINTA}">${i+1}</text>
          ${i===paso ? `<text x="${x(i)}" y="82" text-anchor="${i===0?'start':i===n-1?'end':'middle'}" font-size="15" fill="${TINTA}" font-weight="800">${s[0]}</text>` : ''}</g>`).join('')}
      </svg>
      <div class="fb on ${acepta||paso!==3?'bien':'mal'}"><div><span class="t">${paso+1} · ${L[paso][0]} <span style="font-weight:400;color:${GRIS}">· ${L[paso][1]}</span></span>${L[paso][2]}</div></div>
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn ghost" id="pa" style="flex:1" ${paso===0?'disabled':''}>← anterior</button>
        <button class="btn" id="ps" style="flex:1" ${paso===n-1?'disabled':''}>siguiente →</button></div>
      <p class="ej" style="margin:8px 0 0;font-size:13px">Tríptico del PNCA y Manual de Procedimientos (vigente desde el 11/3/2021).</p>`;
    box.querySelectorAll('[data-p]').forEach(g => g.onclick = () => { paso = +g.dataset.p; pintar(); });
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { acepta = b.dataset.a === '1'; pintar(); });
    box.querySelector('#pa').onclick = () => { if(paso) { paso--; pintar(); } };
    box.querySelector('#ps').onclick = () => { if(paso < n-1) { paso++; pintar(); } };
  };
  pintar();
 },

 /* ── M9 · los ocho principios GRI ─────────────────────────────────────── */
 gri8(box){
  clasificador(box, {
    consigna: 'Fragmentos de memorias (armados, y los del 2do parcial adaptados). ¿Qué principio de GRI 1 (2021) aplican?',
    cats: ['Precisión', 'Equilibrio', 'Claridad', 'Comparabilidad', 'Exhaustividad', 'Contexto de sostenibilidad', 'Puntualidad', 'Verificabilidad'],
    cols: 4,
    items: [
      { t:'«Señalamos como deficiencias la falta de metas más rigurosas de reducción de emisiones…»', c:1, p:'Mostrar lo negativo sin sesgo: equilibrio. Pregunta 42 del 2do parcial.' },
      { t:'«Redujimos 68% las impresiones desde 2012/13 y 55% respecto del período anterior»', c:3, p:'Compara en el tiempo: comparabilidad. Pregunta 43.' },
      { t:'«Desde que adherimos al Pacto Global y a la Agenda 2030, damos cuenta de nuestra contribución a las metas globales»', c:5, p:'Impactos en relación con el desarrollo sostenible: contexto de sostenibilidad. Pregunta 41.' },
      { t:'«La memoria cubre del 1/5/2018 al 30/4/2019; se elabora cada año y es el 13.º ciclo»', c:6, p:'Periodicidad y a tiempo: puntualidad. Pregunta 45.' },
      { t:'«Organizamos controles internos y la documentación para que un tercero pueda revisar los datos»', c:7, p:'Verificabilidad.' },
      { t:'«Los datos de agua salen de medidores calibrados; detallamos el método de cálculo»', c:0, p:'Correcta y detallada, con método: precisión.' },
      { t:'«Usamos gráficos, tablas consolidadas, un índice y enlaces»', c:2, p:'Accesible y comprensible: claridad.' },
      { t:'«Informamos todas las actividades e impactos del período, en el período en que ocurrieron»', c:4, p:'Información suficiente para evaluar el período: exhaustividad (versión 2021).' },
      { t:'«Presentamos 2022, 2021 y 2020, con las metas fijadas»', c:3, p:'El actual y al menos dos anteriores: comparabilidad.' },
    ]});
 },

 /* ── M9 · el campo de cada indicador en el Balance Social ANDI-OIT ─────── */
 andi(box){
  clasificador(box, {
    consigna: 'TP del módulo y pregunta 20 del 2do parcial: ¿en qué campo del modelo ANDI-OIT va cada indicador? (atrás, la variable)',
    cats: ['Socio-laborales', 'Servicios sociales', 'Integración y desarrollo', 'Relaciones primarias', 'Relaciones con la comunidad', 'Otras instituciones'],
    sub: ['interna', 'interna', 'interna', 'externa', 'externa', 'externa'], cols: 3,
    items: [
      { t:'Índice de rotación', c:0, p:'Variable <b>rotación del personal</b>.' },
      { t:'Trabajo desde el domicilio', c:0, p:'Variable <b>jornada laboral</b>.' },
      { t:'% de trabajadores que residen en la localidad', c:0, p:'Variable <b>demografía</b> (procedencia geográfica).' },
      { t:'% de mujeres empleadas', c:0, p:'Variable <b>demografía</b> (indicador de género).' },
      { t:'Servicio de restaurante para el personal', c:1, p:'Variable <b>alimentación</b>.' },
      { t:'Ascensos o promociones', c:2, p:'Variable <b>desarrollo del personal</b>.' },
      { t:'Trabajadores con evaluación de desempeño', c:2, p:'Variable <b>desarrollo del personal</b>.' },
      { t:'Información al consumidor más allá de la ley', c:3, p:'Variable <b>consumidor final</b>.' },
      { t:'Servicio de garantía por producto defectuoso', c:3, p:'Variable <b>consumidor final</b> (servicios).' },
      { t:'Convenios de cooperación con empresas de productos sustitutos', c:3, p:'Variable <b>competencia</b>.' },
      { t:'Programas a la comunidad', c:4, p:'Variable <b>comunidad local</b>.' },
      { t:'Nuevos productos desarrollados', c:4, p:'Variable <b>sociedad</b> (desarrollo de productos).' },
      { t:'Kg de papel destinados a reciclaje', c:4, p:'Variable <b>medio ambiente</b>, que el manual 2001 pone en relaciones con la comunidad.' },
      { t:'Práctica de estudiantes universitarios', c:5, p:'Variable <b>universidades e instituciones de investigación</b>.' },
    ]});
 },

 /* ── M9 · el cuadro de balance social, calculado ───────────────────────── */
 balance(box){
  const F = [ // [indicador, FP, M, VO, negativo, área] · tabla de la actividad 2 del Módulo IX
    ['Personal con capacidades diferentes', 4, 10, 8, 0, 'Interna · empleados'],
    ['Ausentismo (%)', 5, 6, 6.5, 1, 'Interna · empleados'],
    ['Capacitación (horas)', 5, 2500, 2682, 0, 'Interna · empleados'],
    ['Horas improductivas', 4, 600, 613, 1, 'Interna · empleados'],
    ['Capacitación clientes', 4, 500, 420, 0, 'Externa · relaciones primarias'],
    ['Índice satisfacción clientes (%)', 5, 80, 93, 0, 'Externa · relaciones primarias'],
    ['Cantidad de proveedores', 4, 300, 273, 0, 'Externa · relaciones primarias'],
    ['Uso de recursos no renovables', 5, 140000, 160000, 1, 'Externa · medio ambiente'],
    ['Reciclaje de insumos', 4, 950, 890, 0, 'Externa · medio ambiente'],
    ['Capacitación cuidado del hábitat', 4, 380, 280, 0, 'Externa · medio ambiente'],
  ];
  const PRE = { p30:['Horas improductivas (2do parcial, pregunta 30)', 4, 400, 350, 1],
                r20:['Rotación % (recuperatorio, pregunta 20)', 4, 4, 3, 1],
                cap:['Capacitación en horas (actividad del módulo)', 5, 2500, 2682, 0] };
  let cur = PRE.cap.slice(), vista = 'uno';
  const calc = ([, fp, m, vo, neg]) => {
    const dif = (neg ? m - vo : vo - m) / m * 100, rp = fp * 100, ro = dif * fp;
    return { dif, rp, ro, rf: rp + ro };
  };
  const r2 = x => Math.round(x * 100) / 100;
  const f2 = x => r2(x).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = x => x.toLocaleString('es-AR');
  const res = () => {
    if(!box.querySelector('#res')) return;
    const r = calc(cur), [, fp, m, vo, neg] = cur;
    const w = Math.max(0, Math.min(100, r.rf / (r.rp * 1.5) * 100)), w0 = 100 / 1.5;
    box.querySelector('#lfp').textContent = fp; box.querySelector('#lm').textContent = num(m); box.querySelector('#lvo').textContent = num(vo);
    box.querySelector('#res').innerHTML = `
      <div class="cifras" style="grid-template-columns:repeat(4,1fr)">
        <div><b>${f2(r.rp)}</b><span>posible = FP×100</span></div>
        <div><b style="color:${r.dif>=0?OK:NO}">${r.dif>0?'+':''}${f2(r.dif)}%</b><span>${neg?'(M−VO)/M':'(VO−M)/M'}</span></div>
        <div><b style="color:${r.ro>=0?OK:NO}">${r.ro>0?'+':''}${f2(r.ro)}</b><span>obtenido = %×FP</span></div>
        <div><b>${f2(r.rf)}</b><span>final</span></div></div>
      <svg viewBox="0 0 560 50" style="width:100%">
        <rect x="0" y="12" width="560" height="22" rx="11" fill="#FCFBF6" stroke="${LINEA}" stroke-width="1.5"/>
        <rect x="0" y="12" width="${w*5.6}" height="22" rx="11" fill="${r.rf>=r.rp?OK:NO}" style="transition:width .35s"/>
        <line x1="${w0*5.6}" y1="4" x2="${w0*5.6}" y2="44" stroke="${TINTA}" stroke-width="2.5" stroke-dasharray="4 3"/>
        <text x="${w0*5.6+6}" y="47" font-size="11" fill="${TINTA}">resultado posible</text></svg>
      <div class="fb on ${r.rf>=r.rp?'bien':'mal'}"><div><span class="t">${r.ro===0?'Justo en la meta':r.rf>r.rp?'Superó la meta':'No alcanzó la meta'}</span>
        ${neg ? 'Indicador <b>negativo</b>: bajar es bueno, por eso la diferencia se invierte.' : 'Indicador <b>positivo</b>: subir es bueno.'}
        ${r.ro===0 ? ' Con VO = M, el resultado final es igual al posible.' : ''}</div></div>`;
  };
  const pintar = () => {
    let html = `<div class="seg" style="margin-bottom:10px"><button data-v="uno" class="${vista==='uno'?'on':''}">un indicador</button><button data-v="tabla" class="${vista==='tabla'?'on':''}">el cuadro de la cátedra</button></div>`;
    if(vista === 'uno'){
      const [nom, fp, m, vo, neg] = cur, st = m < 20 ? 0.5 : Math.max(1, Math.round(m / 100));
      html += `
      <div class="chips" style="margin-bottom:6px">${Object.entries(PRE).map(([k,p]) => `<button class="chip" data-pre="${k}">${p[0]}</button>`).join('')}</div>
      <p class="ej" style="margin:6px 0 0"><b>${nom}</b></p>
      <label class="sl">factor de ponderación · <span id="lfp"></span><input type="range" id="fp" min="1" max="5" step="1" value="${fp}"></label>
      <label class="sl">meta · <span id="lm"></span><input type="range" id="m" min="${st}" max="${r2(m*2)}" step="${st}" value="${m}"></label>
      <label class="sl">valor obtenido · <span id="lvo"></span><input type="range" id="vo" min="0" max="${r2(m*2)}" step="${st}" value="${vo}"></label>
      <div class="seg" style="margin:10px 0 4px"><button data-n="0" class="${neg?'':'on'}">más es mejor</button><button data-n="1" class="${neg?'on':''}">menos es mejor</button></div>
      <div id="res"></div>`;
    } else {
      let tot = { rp:0, rf:0 }, area = '', sub = { rp:0, rf:0 };
      const filas = [];
      const cierre = () => filas.push(`<tr style="background:#F4F1E8"><th colspan="5">Subtotal</th><td>${f2(sub.rp)}</td><td><b>${f2(sub.rf)}</b></td></tr>`);
      F.forEach((f, i) => {
        if(f[5] !== area){ if(area) cierre(); area = f[5]; sub = { rp:0, rf:0 };
          filas.push(`<tr><th colspan="7" style="color:${AZU}">${area}</th></tr>`); }
        const r = calc(f), rf = r2(r.rf); sub.rp += r.rp; sub.rf += rf; tot.rp += r.rp; tot.rf += rf;
        filas.push(`<tr data-f="${i}" style="cursor:pointer"><th>${f[0]}${f[4]?' <span style="color:'+NO+'">↓</span>':''}</th><td>${f[1]}</td><td>${num(f[2])}</td><td>${num(f[3])}</td>
          <td style="color:${r.dif>=0?OK:NO}">${f2(r.dif)}%</td><td>${f2(r.rp)}</td><td><b>${f2(rf)}</b></td></tr>`);
      });
      cierre();
      const def = tot.rp - tot.rf;
      html += `<div class="tabla-scroll"><table class="chu"><thead><tr><th>Indicador</th><th>FP</th><th>Meta</th><th>VO</th><th>% dif.</th><th>RP</th><th>RF</th></tr></thead>
        <tbody>${filas.join('')}<tr><th colspan="5">TOTAL</th><td><b>${f2(tot.rp)}</b></td><td><b>${f2(tot.rf)}</b></td></tr></tbody></table></div>
        <div class="fb on mal"><div><span class="t">Déficit final: ${f2(def)} · ${f2(def/tot.rp*100)}%</span>
        ↓ marca los indicadores negativos. Tocá un renglón para abrirlo en la calculadora.
        <span style="color:${GRIS};font-size:13px">La tabla de la cátedra da 458,35 en ausentismo (redondeó el % a −8,33 antes de multiplicar)
        y por eso cierra en 4.085,38 y un déficit de 314,62 (7,15%). Sin ese redondeo da 458,33.</span></div></div>`;
    }
    box.innerHTML = html;
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { vista = b.dataset.v; pintar(); });
    box.querySelectorAll('[data-f]').forEach(t => t.onclick = () => { cur = F[+t.dataset.f].slice(0,5); vista = 'uno'; pintar(); });
    box.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { cur = PRE[b.dataset.pre].slice(); pintar(); });
    box.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { cur[4] = +b.dataset.n;
      box.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', x === b)); res(); });
    ['fp','m','vo'].forEach((id, k) => { const el = box.querySelector('#'+id); if(el) el.oninput = () => { cur[k+1] = +el.value; res(); }; });
    if(vista === 'uno') res();
  };
  pintar();
 },

 /* ── M10 · Vincular: cada etapa en su fase del ciclo ───────────────────── */
 vincular(box){
  clasificador(box, {
    consigna: 'Modelo de Gestión de RSE de Vincular: ¿en qué fase del ciclo de mejora continua va cada etapa o contenido?',
    cats: ['Planificar', 'Ejecutar', 'Comprobar', 'Ajustar'], cols: 4,
    items: [
      { t:'Preparación', c:0, p:'Etapa 1: presentación, compromiso, responsabilidades.' },
      { t:'Diagnóstico', c:0, p:'Etapa 2: análisis interno, externo y FODA.' },
      { t:'Planificación estratégica y operativa', c:0, p:'Etapa 3.' },
      { t:'Implantación', c:1, p:'Etapa 4: formación, control documental, registros.' },
      { t:'Comunicación', c:1, p:'Etapa 5: plan de comunicación y reportes de sustentabilidad.' },
      { t:'Seguimiento y medición', c:2, p:'Etapa 6: indicadores, no conformidades, auditoría interna.' },
      { t:'Revisión y mejora', c:3, p:'Etapa 7: revisión por la dirección, ajuste y mejora.' },
      { t:'Benchmarking sectorial', c:0, p:'Análisis externo del diagnóstico.' },
      { t:'Reporte de sustentabilidad', c:1, p:'Parte de la comunicación.' },
      { t:'Auditoría interna', c:2, p:'Seguimiento y medición.' },
      { t:'Revisión por la dirección', c:3, p:'Revisión y mejora.' },
      { t:'Formación y adaptación al cambio', c:1, p:'Implantación.' },
    ]});
 },

 /* ── M10 · filantropía, inversión o integración ────────────────────────── */
 estrategias(box){
  clasificador(box, {
    consigna: 'Según la pregunta que responde cada acción (Ortiz). Casos de los parciales y de la ficha.',
    cats: ['Filantropía', 'Inversión social', 'Integración social'],
    sub: ['¿cuánto damos?', '¿compromiso e impacto?', '¿cómo crecer juntos?'],
    items: [
      { t:'Donar colchones y agua a los evacuados de una inundación', c:0, p:'Dar sin esperar nada ante una emergencia: filantropía como estrategia coyuntural, que la ficha considera adecuada.' },
      { t:'Donar todos los años lo mismo a la misma ONG, sin saber qué se logró', c:0, p:'Filantropía estructural: «mientras más se da, menos se resuelve».' },
      { t:'Una caravana de educación vial para chicos, midiendo cuántos la vivieron', c:1, p:'Busca un impacto concreto en los beneficiarios: inversión social (así lo resolvió el alumno en la pregunta 14 del 2do parcial).' },
      { t:'Formar jóvenes del barrio en un oficio y seguir cuántos consiguen trabajo', c:1, p:'Compromiso con los beneficiarios e impacto medido: inversión social.' },
      { t:'Personas carenciadas convierten residuos orgánicos en compost que la empresa les compra como proveedores', c:2, p:'Los de menores ingresos pasan a ser proveedores: integración social (pregunta 18 del 2do parcial).' },
      { t:'Un proyecto de prevención cardiovascular con una fundación, el municipio, la UNS y los analistas clínicos', c:2, p:'Corresponsabilidad y participación de la comunidad: integración social (DEMOCAB, pregunta 15).' },
      { t:'La Marchigiana y El Arca se asocian para producir salsas gourmet', c:2, p:'Crecer juntos: los productores son socios.' },
    ]});
 },

 /* ── M10 · la modalidad de cada instrumento ────────────────────────────── */
 modalidades(box){
  clasificador(box, {
    consigna: 'Ortiz: ¿en qué modalidad está cada acción? (atrás, el instrumento). Muchos son casos del recuperatorio.',
    cats: ['Acción social directa', 'Con intermediación', 'Compartida', 'Desarrollo propio', 'Mercadeo y comunicación'],
    cols: 3,
    items: [
      { t:'La Cooperativa Obrera cede su salón para que se reúnan grupos vulnerables', c:0, p:'Instrumento <b>uso de instalaciones</b> (recuperatorio, 12).' },
      { t:'Becas para estudiar', c:0, p:'Instrumento <b>becas</b>.' },
      { t:'Toyota dona seis pick-ups adaptadas como ambulancias', c:0, p:'<b>Donación de productos</b>.' },
      { t:'Profertil patrocina el Ciclo Cultural de Bahía Blanca', c:1, p:'<b>Patrocinio</b> (ejemplo de la ficha).' },
      { t:'Una empresa aporta $5.000 por mes a una ONG de chicos con cardiopatías', c:1, p:'Entrega periódica de dinero: <b>padrinazgo</b> (recuperatorio, 18).' },
      { t:'Licencia por maternidad dos meses más larga que la ley', c:1, p:'<b>Conciliación</b> de la vida personal, familiar y profesional (recuperatorio, 16).' },
      { t:'Construir y equipar un centro de salud', c:1, p:'<b>Construcción de infraestructura</b> para servicios sociales.' },
      { t:'Impulsa RSE: empresas de la UIBB financian proyectos juntas', c:2, p:'<b>Asociaciones empresariales</b> de membresía (recuperatorio, 14).' },
      { t:'Un acuerdo con un ministerio para un proyecto prioritario', c:2, p:'<b>Alianza con el sector público</b>.' },
      { t:'Fundación Arcor', c:3, p:'<b>Fundación corporativa</b> (recuperatorio, 13).' },
      { t:'Red de voluntariado corporativo de Fundación Telefónica', c:3, p:'<b>Voluntariado corporativo</b> (2do parcial, 19).' },
      { t:'La marca Conciencia dona el 50% de cada venta a ONG', c:4, p:'<b>Mercadeo con causa social</b> (recuperatorio, 15).' },
      { t:'El INTA crea un canal directo y equitativo para pequeños productores', c:4, p:'<b>Comercio justo</b> (recuperatorio, 17).' },
      { t:'Campaña #NoTiresComida de Carrefour y Unilever', c:4, p:'<b>Mercadeo social</b>: una campaña de ideas para cambiar hábitos (Forbes).' },
    ]});
 },

 /* ── M10 · las cuatro brechas ──────────────────────────────────────────── */
 brechas(box){
  let b = 0;
  const N = ['lo que se planifica', 'lo que se logra', 'lo que se divulga', 'lo que perciben los GI', 'lo que esperan los GI'];
  const B = [
    ['a', 'Planificado vs. logrado', 'Es la brecha de <b>gestión</b>: se planearon 2.500 horas de capacitación y se dieron 2.100. El cuadro de balance social la mide.'],
    ['b', 'Logrado vs. divulgado', 'Es la brecha de <b>comunicación</b>: contar más de lo que se hizo (o no contar lo que se hizo). En Argentina, Fleitas habló del «paradigma comunicacional» (Módulo III).'],
    ['c', 'Divulgado vs. percibido', 'El reporte existe pero los grupos de interés no lo leen, no lo entienden o no le creen.'],
    ['d', 'Percibido vs. esperado', 'La comunidad valora el programa cultural, pero lo que esperaba era que la planta dejara de contaminar.'],
  ];
  const pintar = () => {
    box.innerHTML = `<svg viewBox="0 0 560 150" style="width:100%">
      <style>.brf{animation:fluye 1.2s linear infinite}@keyframes fluye{to{stroke-dashoffset:-24}}@media(prefers-reduced-motion:reduce){.brf{animation:none}}</style>
      ${N.map((t,i) => { const x = 20 + i*110; return `
        <rect x="${x}" y="46" width="90" height="54" rx="10" fill="${i===b||i===b+1?AMA:'#FCFBF6'}" stroke="${TINTA}" stroke-width="2" style="transition:fill .3s"/>
        ${t.split(' ').reduce((a,w) => { const l = a[a.length-1]; (l && (l+' '+w).length<14) ? a[a.length-1] = l+' '+w : a.push(w); return a; }, [])
          .map((l,j,arr) => `<text x="${x+45}" y="${75+(j-(arr.length-1)/2)*13}" text-anchor="middle" font-size="11" font-weight="700" fill="${TINTA}">${l}</text>`).join('')}`; }).join('')}
      ${B.map((g,i) => { const x = 110 + i*110; return `<g data-b="${i}" style="cursor:pointer">
        <line x1="${x}" y1="73" x2="${x+20}" y2="73" stroke="${i===b?NO:GRIS}" stroke-width="${i===b?4:2.5}" stroke-dasharray="4 4" class="${i===b?'brf':''}"/>
        <circle cx="${x+10}" cy="28" r="15" fill="${i===b?NO:'#FCFBF6'}" stroke="${i===b?NO:TINTA}" stroke-width="2"/>
        <text x="${x+10}" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="${i===b?'#fff':TINTA}">${g[0]}</text></g>`; }).join('')}
      <text x="280" y="135" text-anchor="middle" font-size="12" fill="${GRIS}">tocá cada brecha</text></svg>
      <div class="fb on mal"><div><span class="t">Brecha ${B[b][0]} · ${B[b][1]}</span>${B[b][2]}
      <br><span style="font-size:13px;color:${GRIS}">Las cuatro brechas son de la ficha de Ortiz; los ejemplos están armados para practicar. Funciona como un <b>tablero de alarma</b> de riesgos.</span></div></div>`;
    box.querySelectorAll('[data-b]').forEach(g => g.onclick = () => { b = +g.dataset.b; pintar(); });
  };
  pintar();
 },
};
