/* ══════════ VISUALIZACIONES · DERECHO EMPRESARIO ══════════
   En Derecho lo que se evalúa es encuadrar: qué tipo, qué asamblea, qué contrato, qué defensa,
   qué plazo. Por eso casi todo son juegos de clasificar con el artículo atrás, y una calculadora
   de plazos del cheque con los números del caso PRINTER SA. */
const TINTA='#16150F', GRIS='#8C8778', OK='#3F8F4A', NO='#C0392B', AZU='#1D4ED8', AMA='#FFC200';

function clasificador(box, cfg){
  const hecho = {}; let sel = null;
  const pintar = () => {
    const ok = Object.entries(hecho).filter(([i,c]) => cfg.items[i].c === c).length, n = Object.keys(hecho).length;
    box.innerHTML = `
      <p class="ej" style="margin:0 0 8px">${cfg.consigna}</p>
      <div class="chips">${cfg.items.map((it,i) => {
        const c = hecho[i] === undefined ? '' : hecho[i] === it.c ? 'nom' : 'mon';
        return `<button class="chip ${c}" data-i="${i}" ${hecho[i]!==undefined?'disabled':''}
          style="${sel===i?'outline:2.5px solid '+TINTA+';outline-offset:1px':''}">${it.t}${
          hecho[i]!==undefined?`<span>${cfg.cats[hecho[i]]}</span>`:''}</button>`; }).join('')}</div>
      <div class="ops2" style="grid-template-columns:repeat(auto-fit,minmax(118px,1fr))">${cfg.cats.map((c,j) =>
        `<button data-c="${j}" ${sel===null?'disabled style="opacity:.45"':''}>${c}${cfg.sub?`<span>${cfg.sub[j]}</span>`:''}</button>`).join('')}</div>
      <div id="cfb">${cfg.ultimo || ''}</div>
      <div class="cifras" style="grid-template-columns:1fr 1fr">
        <div><b>${ok}/${n}</b><span>bien de las que hiciste</span></div><div><b>${cfg.items.length - n}</b><span>te faltan</span></div></div>
      ${n ? '<button class="btn ghost" id="cre" style="width:100%;margin-top:4px">Empezar de nuevo</button>' : ''}`;
    box.querySelectorAll('.chip').forEach(b => b.onclick = () => { sel = +b.dataset.i; cfg.ultimo = ''; pintar(); });
    box.querySelectorAll('.ops2 button').forEach(b => b.onclick = () => {
      if(sel === null) return;
      const it = cfg.items[sel], c = +b.dataset.c; hecho[sel] = c; const bien = it.c === c;
      cfg.ultimo = `<div class="fb on ${bien?'bien':'mal'}"><div><span class="t">${bien?'Bien.':'No: '+cfg.cats[it.c].toLowerCase()+'.'}</span><b>${it.t}</b> — ${it.p}</div></div>`;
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

 /* ── B1 · cómo responde cada socio ─────────────────────────────────────── */
 responsabilidad(box){
  clasificador(box, {
    consigna: 'Tocá el socio y después cómo responde por las deudas de la sociedad.',
    cats: ['Ilimitada, solidaria y subsidiaria', 'Limitada a su aporte o acciones', 'Limitada + garantía por la integración', 'Mancomunada y por partes iguales'],
    items: [
      {t:'Socio de una sociedad colectiva', c:0, p:'responde con todo su patrimonio, junto con los demás, pero después de la sociedad.'},
      {t:'Accionista de una SA', c:1, p:'limita su responsabilidad a la integración de las acciones que suscribió (art. 163).'},
      {t:'Socio de una SRL', c:2, p:'responde hasta sus cuotas, pero garantiza solidariamente que todos integren sus aportes (art. 150).'},
      {t:'Socio de una sociedad que nunca se inscribió', c:3, p:'Sección IV: mancomunada y por partes iguales, salvo pacto (art. 24).'},
      {t:'Comanditado de una comandita simple', c:0, p:'el socio comanditado responde como el de la colectiva.'},
      {t:'Comanditario de una comandita simple', c:1, p:'responde sólo con el capital que se obligó a aportar.'},
      {t:'Socio de una SAS', c:2, p:'limitada a sus acciones, con garantía solidaria por la integración de los aportes (Ley 27.349, art. 43).'},
      {t:'Socio de una sociedad atípica', c:3, p:'la atipicidad ya no es nulidad: va a la Sección IV (art. 17).'},
    ]});
 },

 /* ── B2 · ¿ordinaria o extraordinaria? ─────────────────────────────────── */
 asamblea(box){
  clasificador(box, {
    consigna: 'Cada decisión va a una asamblea. Tocá la decisión y después cuál.',
    cats: ['Ordinaria (art. 234)', 'Extraordinaria (art. 235)'],
    items: [
      {t:'Aprobar el balance del ejercicio', c:0, p:'es la gestión del año.'},
      {t:'Fusionarse con otra sociedad', c:1, p:'cambia la estructura: y da derecho de receso.'},
      {t:'Elegir a los directores', c:0, p:'designar y remover directores y síndicos es de la ordinaria.'},
      {t:'Reformar el estatuto', c:1, p:'toda reforma del estatuto es extraordinaria.'},
      {t:'Repartir dividendos', c:0, p:'la distribución de utilidades va con el balance.'},
      {t:'Disolver anticipadamente la sociedad', c:1, p:'disolución, liquidación y nombramiento de liquidadores son extraordinarios.'},
      {t:'Fijar los honorarios del directorio', c:0, p:'va con la designación y la responsabilidad de los directores.'},
      {t:'Transformarse en SRL', c:1, p:'la transformación es extraordinaria.'},
    ]});
 },

 /* ── B4 · agente, concesionario, distribuidor o franquiciado ──────────── */
 distribucion(box){
  clasificador(box, {
    consigna: '¿Qué contrato es? Tocá la situación y después el contrato.',
    cats: ['Agencia', 'Concesión', 'Distribución', 'Franquicia'],
    sub: ['art. 1479', 'art. 1502', 'art. 1511', 'art. 1512'],
    items: [
      {t:'Lucía consigue clientes para un laboratorio y cobra una comisión por cada venta; nunca compra los remedios', c:0, p:'promueve negocios por cuenta ajena, sin riesgo.'},
      {t:'Una agencia de autos compra los 0 km a la fábrica, los revende y tiene el taller oficial', c:1, p:'revende en nombre propio y presta servicios y repuestos.'},
      {t:'Un mayorista compra bebidas a la embotelladora y las revende a los almacenes de la zona', c:2, p:'compra y revende, sin la red de servicios de la concesión.'},
      {t:'Abrís una heladería con la marca, las recetas y el manual de una cadena, y le pagás un canon', c:3, p:'un sistema probado con marca y know-how.'},
      {t:'Un viajante visita comercios y les toma pedidos para una papelera, sin relación laboral', c:0, p:'agente: estable, independiente y por cuenta del empresario.'},
      {t:'La cadena le da a una empresa el derecho de abrir y subfranquiciar locales en toda la provincia', c:3, p:'franquicia mayorista (art. 1513).'},
    ]});
 },

 /* ── B5 · ¿la defensa se puede oponer al que cobra? ───────────────────── */
 defensas(box){
  clasificador(box, {
    consigna: 'Analía firmó un pagaré a Pedro por la obra; Pedro lo endosó a Juan y Juan a la agencia. ¿Contra quién puede Analía usar cada defensa?',
    cats: ['Contra cualquier portador', 'Sólo contra Pedro', 'Contra nadie'],
    items: [
      {t:'«Pedro no hizo la obra»', c:1, p:'es causal: sólo frente a quien contrató con ella. La agencia es tercera de buena fe (autonomía).'},
      {t:'«La firma del pagaré no es mía: la falsificaron»', c:0, p:'es una defensa real: falta su voluntad de obligarse.'},
      {t:'«El pagaré está vencido hace 4 años y nadie lo reclamó»', c:0, p:'la prescripción surge del título: la puede oponer a cualquiera.'},
      {t:'«Juan le debía plata a la agencia por un viaje»', c:2, p:'es un negocio ajeno a Analía: no le sirve de nada.'},
      {t:'«Pedro me hizo firmar con engaño sobre el precio»', c:1, p:'vicio del negocio causal: sólo contra Pedro, no contra un tercero de buena fe.'},
      {t:'«El monto escrito en letras dice otra cosa»', c:0, p:'literalidad: vale lo que dice el documento, frente a cualquiera.'},
    ]});
 },

 /* ── B5 · calculadora de plazos del cheque ─────────────────────────────── */
 cheque(box){
  let tipo='diferido', emi='2024-06-18', pago='2024-12-18', pres='2025-03-19';
  const D = s => { const [a,m,d] = s.split('-').map(Number); return new Date(Date.UTC(a,m-1,d)); };
  const f = d => d.toISOString().slice(0,10).split('-').reverse().join('/');
  const dias = (a,b) => Math.round((b - a) / 864e5);
  const mas = (d,n) => new Date(d.getTime() + n*864e5);
  const pintar = () => {
    const e = D(emi), p = tipo==='diferido' ? D(pago) : e, pr = D(pres);
    const largo = tipo==='diferido' ? dias(e,p) : 0, venceP = mas(p,30), base = tipo==='diferido' ? pr : venceP, prescr = new Date(Date.UTC(base.getUTCFullYear()+1, base.getUTCMonth(), base.getUTCDate()));
    const malo = tipo==='diferido' && largo > 360, antes = tipo==='diferido' && pr < p, tarde = pr > venceP;
    const W=560, X0=40, X1=520, t0=e.getTime(), t1=Math.max(prescr.getTime(), pr.getTime());
    const x = d => X0 + (d.getTime()-t0)/(t1-t0)*(X1-X0);
    const mk = (d,lab,col,y) => { const xx = x(d), an = xx < 150 ? 'start' : xx > 410 ? 'end' : 'middle';
      return `<line x1="${xx}" y1="70" x2="${xx}" y2="${y}" stroke="${col}" stroke-width="2"/>
      <circle cx="${xx}" cy="70" r="6" fill="${col}"/><text x="${xx + (an==='start'?-4:an==='end'?4:0)}" y="${y+(y<70?-5:13)}" text-anchor="${an}" font-size="11" font-weight="700" fill="${col}">${lab}</text>`; };
    box.innerHTML = `<svg viewBox="0 0 ${W} 146" style="width:100%">
      <line x1="${X0}" y1="70" x2="${X1}" y2="70" stroke="${TINTA}" stroke-width="2"/>
      <rect x="${x(p)}" y="62" width="${x(venceP)-x(p)}" height="16" fill="#D6F0E2"/>
      ${mk(e,'emisión '+f(e),GRIS,20)}${tipo==='diferido'?mk(p,'pago '+f(p),AZU,96):''}
      ${mk(venceP,'vence presentación '+f(venceP),OK,42)}${mk(pr,'presenta '+f(pr),tarde||antes?NO:OK,120)}
      ${mk(prescr,'prescribe '+f(prescr),'#7C3AED',20)}</svg>
      <div class="chips" style="margin:6px 0">${[['comun','cheque común'],['diferido','pago diferido']].map(([k,t]) =>
        `<button class="chip ${k===tipo?'nom':''}" data-t="${k}">${t}</button>`).join('')}</div>
      <label class="sl">fecha de emisión <input type="date" id="e" value="${emi}"></label>
      ${tipo==='diferido'?`<label class="sl">fecha de pago <input type="date" id="p" value="${pago}"></label>`:''}
      <label class="sl">fecha en que lo presenta <input type="date" id="r" value="${pres}"></label>
      <div class="fb on ${malo||tarde||antes?'mal':'bien'}"><div><span class="t">${malo?'Rechazado: más de 360 días':antes?'Todavía no se puede cobrar':tarde?'Presentado fuera de plazo':'En plazo'}</span>
        ${tipo==='diferido'?`Entre emisión y pago hay <b>${largo} días</b> (máximo 360). `:''}Hay que presentarlo dentro de los 30 días desde ${tipo==='diferido'?'la fecha de pago':'la emisión'}: hasta el <b>${f(venceP)}</b>.
        ${tarde?' Se presentó tarde: se perjudica la acción cambiaria (art. 38) y queda la causal.':''} La acción cambiaria prescribe al año ${tipo==='diferido'?'del rechazo (acá, el día en que lo presenta)':'de vencido el plazo de presentación'}: el <b>${f(prescr)}</b>.
        <br><span style="font-size:13px;color:${GRIS}">Arranca con el caso PRINTER SA de la cátedra. Probá con pago el 18/07/2025: son 395 días.</span></div></div>`;
    box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tipo=b.dataset.t; pintar(); });
    const on = (id, set) => { const el = box.querySelector('#'+id); if(el) el.onchange = ev => { if(ev.target.value){ set(ev.target.value); pintar(); } }; };
    on('e', v => emi=v); on('p', v => pago=v); on('r', v => pres=v);
  };
  pintar();
 },

 /* ── B6 · ¿omisión, defraudación o delito? ─────────────────────────────── */
 evasion(box){
  let m=150, ardid=true, inter=false;
  const pasos=[1,5,10,30,60,90,100,101,150,200,201,300,500,800,1000,1001,1200,1500];
  const ent = n => n.toLocaleString('es-AR');
  const pintar = () => {
    const agr = ardid && (m>1000 || (inter && m>200)), sim = ardid && !agr && m>100;
    const X = v => 40 + Math.log10(v)/Math.log10(2000)*480;
    const t = !ardid ? 'Omisión: infracción, sin cárcel' : agr ? 'Evasión agravada: 3 años y medio a 9 de prisión' : sim ? 'Evasión simple: 2 a 6 años de prisión' : 'Defraudación: multa, sin llegar a delito';
    const multa = ardid ? `multa de 2 a 6 veces: entre $${ent(2*m)} y $${ent(6*m)} millones (art. 46)` : `multa del 100%: $${ent(m)} millones, salvo error excusable (art. 45)`;
    box.innerHTML = `<svg viewBox="0 0 560 128" style="width:100%">
      <rect x="40" y="52" width="${X(100)-40}" height="18" fill="#D6F0E2"/><rect x="${X(100)}" y="52" width="${X(1000)-X(100)}" height="18" fill="#FFE8A3"/><rect x="${X(1000)}" y="52" width="${520-X(1000)}" height="18" fill="#FBD0D6"/>
      ${[[100,'$100 M'],[200,'$200 M'],[1000,'$1.000 M']].map(([v,s])=>`<line x1="${X(v)}" y1="48" x2="${X(v)}" y2="76" stroke="${TINTA}" stroke-width="1.5"/><text x="${X(v)}" y="${v===200?106:91}" text-anchor="middle" font-size="12" font-weight="700" fill="${TINTA}">${s}</text>`).join('')}
      <path d="M${X(m)} 50 l-8 -14 h16 z" fill="${ardid&&(sim||agr)?NO:AZU}"/><text x="${Math.max(70,Math.min(490,X(m)))}" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="${TINTA}">$${ent(m)} millones</text></svg>
      <label class="sl">impuesto no pagado, un tributo y un año<input type="range" id="m" min="0" max="${pasos.length-1}" step="1" value="${pasos.indexOf(m)}"></label>
      <div class="chips" style="margin:8px 0"><button class="chip ${ardid?'nom':''}" id="a">${ardid?'✓ ':''}hubo engaño</button><button class="chip ${inter?'nom':''}" id="i">${inter?'✓ ':''}usó una persona interpuesta</button></div>
      <div class="fb on ${sim||agr?'mal':'bien'}"><div><span class="t">${t}</span>Para el fisco: ${multa}.
        ${sim||agr?' Para el juez penal: prisión a quienes intervinieron. La multa espera a la sentencia penal (art. 20).':ardid?' No supera los $100 millones: no hay evasión simple.':' Sin ardid no hay evasión, por grande que sea el monto.'}
        <br><span style="font-size:13px;color:${GRIS}">Montos de la Ley 27.799, vigentes en 2026. La persona interpuesta baja el piso de la agravada a $200 millones.</span></div></div>`;
    box.querySelector('#m').oninput = ev => { m=pasos[+ev.target.value]; pintar(); };
    box.querySelector('#a').onclick = () => { ardid=!ardid; if(!ardid) inter=false; pintar(); };
    box.querySelector('#i').onclick = () => { inter=!inter; if(inter) ardid=true; pintar(); };
  };
  pintar();
 },
};
