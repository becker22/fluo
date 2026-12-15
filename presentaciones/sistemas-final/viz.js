/* ══════════ VISUALIZACIONES · SISTEMAS ECONÓMICOS ══════════
   En macro el gráfico es la respuesta: lo que se evalúa es qué curva se mueve,
   hacia dónde y qué pasa con el equilibrio. Cada demostración usa los números
   de los TP de la cátedra (recalculados), así lo que ves coincide con el ejercicio. */
const TINTA='#16150F', GRIS='#8C8778', OK='#3F8F4A', NO='#C0392B',
      AZU='#1D4ED8', AMA='#FFC200', LINEA='#C9C3B6', ROSA='#BE185D', VERDE='#0E9AA7';
const dec = (n,d=2) => n.toLocaleString('es-AR',{minimumFractionDigits:d, maximumFractionDigits:d});
const ent = n => Math.round(n).toLocaleString('es-AR');
const W=560, H=300, ML=52, MB=34, MT=16, MR=18;

/* un sistema de ejes con escala: x en [x0,x1], y en [y0,y1] */
function plano(x0,x1,y0,y1){
  const X = v => ML + (v-x0)/(x1-x0)*(W-ML-MR), Y = v => (H-MB) - (v-y0)/(y1-y0)*(H-MB-MT);
  const ejes = (xl,yl) => `
    <line x1="${ML}" y1="${H-MB}" x2="${W-MR}" y2="${H-MB}" stroke="${TINTA}" stroke-width="1.5"/>
    <line x1="${ML}" y1="${MT}" x2="${ML}" y2="${H-MB}" stroke="${TINTA}" stroke-width="1.5"/>
    <text x="${W-MR}" y="${H-10}" text-anchor="end" font-size="12" fill="${GRIS}" font-weight="700">${xl}</text>
    <text x="${ML-8}" y="${MT+4}" text-anchor="end" font-size="12" fill="${GRIS}" font-weight="700">${yl}</text>`;
  const linea = (f, a, b, col, w=2.6, dash='') => { let d=''; const n=80;
    for(let k=0;k<=n;k++){ const x=a+(b-a)*k/n, y=f(x); if(y<y0-1e-9||y>y1+1e-9) continue; d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1); }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''}/>`; };
  const punto = (x,y,col,et,lx,ly) => `
    <line x1="${X(x)}" y1="${H-MB}" x2="${X(x)}" y2="${Y(y)}" stroke="${GRIS}" stroke-dasharray="3 3"/>
    <line x1="${ML}" y1="${Y(y)}" x2="${X(x)}" y2="${Y(y)}" stroke="${GRIS}" stroke-dasharray="3 3"/>
    <circle cx="${X(x)}" cy="${Y(y)}" r="6.5" fill="${col}"/>
    ${et?`<text x="${X(x)+9}" y="${Y(y)-9}" font-size="13" font-weight="800" fill="${col}">${et}</text>`:''}
    <text x="${X(x)}" y="${H-MB+15}" text-anchor="middle" font-size="11" font-weight="700" fill="${TINTA}">${lx}</text>
    <text x="${ML-5}" y="${Y(y)+4}" text-anchor="end" font-size="11" font-weight="700" fill="${TINTA}">${ly}</text>`;
  const rot = (x,y,t,col,anchor='start') => `<text x="${X(x)}" y="${Y(y)}" text-anchor="${anchor}" font-size="13" font-weight="800" fill="${col}">${t}</text>`;
  return {X,Y,ejes,linea,punto,rot};
}
const svg = inner => `<svg viewBox="0 0 ${W} ${H}" style="width:100%;touch-action:pan-y" role="img">${inner}</svg>`;
const slider = (id,et,min,max,step,v) => `<label class="sl">${et}<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"></label>`;
const fb = (t,html,bien=true) => `<div class="fb on ${bien?'bien':'mal'}"><div><span class="t">${t}</span>${html}</div></div>`;
const botones = (lista, activo) => `<div class="chips" style="margin-top:10px">${lista.map(([k,t]) =>
  `<button class="chip ${k===activo?'nom':''}" data-b="${k}">${t}</button>`).join('')}</div>`;

const VIZ = {

 /* ── U1 · frontera de posibilidades de producción ──────────────────────── */
 fpp(box){
  let x=50, modo='frontera';                    // x = bienes de consumo
  const a=100, b=80;                            // cuarto de elipse: (x/a)² + (y/b)² = 1
  const P = plano(0,130,0,110);
  const fy = (x,k=1) => (k*b)*Math.sqrt(Math.max(0,1-(x/(k*a))**2));
  const pintar = () => {
    const y = modo==='interior' ? fy(x)*0.7 : fy(x), y2 = fy(Math.min(a,x+10));
    const costo = fy(x) - y2;
    box.innerHTML = svg(`${P.ejes('bienes de consumo','bienes de capital')}
      ${P.linea(v=>fy(v),0,a,AZU)}
      ${modo==='crece'?P.linea(v=>fy(v,1.2),0,a*1.2,OK,2.6,'7 5')+P.rot(a*1.2-6,8,'FPP nueva',OK,'end'):''}
      ${P.rot(a-4,fy(a-4)+6,'FPP',AZU)}
      ${P.punto(x,y,modo==='interior'?NO:ROSA,modo==='interior'?'punto interior':'A',ent(x),ent(y))}`)
    + slider('x',`bienes de consumo · ${ent(x)}`,0,95,5,x)
    + botones([['frontera','sobre la frontera'],['interior','recursos ociosos'],['crece','crecimiento']],modo)
    + (modo==='interior' ? fb('Ineficiencia','Hay recursos desocupados o mal usados: se podría producir más de los dos bienes a la vez. Pasar a la frontera es <b>usar la capacidad que ya hay</b> (corto plazo).',false)
      : modo==='crece' ? fb('Crecimiento','Más recursos o mejor tecnología <b>corren la frontera hacia afuera</b>: ahora se puede producir más de los dos. Eso es crecimiento económico (largo plazo).')
      : fb('Costo de oportunidad',`Para producir 10 unidades más de consumo hay que resignar <b>${dec(costo,1)}</b> de capital. Mové el punto: cuanto más consumo ya producís, <b>más caro</b> sale el siguiente (la frontera es cóncava porque los recursos no sirven igual para todo).`));
    box.querySelector('#x').oninput = e => { x=+e.target.value; pintar(); };
    box.querySelectorAll('[data-b]').forEach(bt => bt.onclick = () => { modo=bt.dataset.b; pintar(); });
  };
  pintar();
 },

 /* ── U2 · flujo circular del ingreso ───────────────────────────────────── */
 flujo(box){
  let ver='real';
  const pintar = () => {
    const real = ver!=='monetario', mon = ver!=='real';
    const fl = (d,col,on) => on ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="10 8" class="flujo" marker-end="url(#pf${col.slice(1)})"/>` : '';
    const mk = col => `<marker id="pf${col.slice(1)}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="${col}"/></marker>`;
    box.innerHTML = `<svg viewBox="0 0 560 330" style="width:100%"><defs>${mk(AZU)}${mk(OK)}</defs>
      <style>.flujo{animation:fl 1.1s linear infinite}@keyframes fl{to{stroke-dashoffset:-36}}@media(prefers-reduced-motion:reduce){.flujo{animation:none}}</style>
      <rect x="185" y="10" width="190" height="52" rx="12" fill="#FFF6CC" stroke="${TINTA}" stroke-width="2"/>
      <text x="280" y="33" text-anchor="middle" font-size="14" font-weight="800">Mercado de bienes</text><text x="280" y="51" text-anchor="middle" font-size="11" fill="${GRIS}">acá se forman los precios de los bienes</text>
      <rect x="185" y="268" width="190" height="52" rx="12" fill="#FFF6CC" stroke="${TINTA}" stroke-width="2"/>
      <text x="280" y="291" text-anchor="middle" font-size="14" font-weight="800">Mercado de factores</text><text x="280" y="309" text-anchor="middle" font-size="11" fill="${GRIS}">salarios, intereses y rentas</text>
      <rect x="10" y="135" width="130" height="60" rx="12" fill="#E3ECFF" stroke="${TINTA}" stroke-width="2"/><text x="75" y="170" text-anchor="middle" font-size="15" font-weight="800">Familias</text>
      <rect x="420" y="135" width="130" height="60" rx="12" fill="#DDF4E8" stroke="${TINTA}" stroke-width="2"/><text x="485" y="170" text-anchor="middle" font-size="15" font-weight="800">Empresas</text>
      ${fl('M485 130 C485 60 420 36 382 36',AZU,real)}${fl('M185 36 C120 36 75 70 75 128',AZU,real)}
      ${fl('M75 200 C75 270 120 294 180 294',AZU,real)}${fl('M378 294 C440 294 485 260 485 202',AZU,real)}
      ${fl('M95 128 C100 80 140 62 185 58',OK,mon)}${fl('M375 58 C430 62 465 90 465 128',OK,mon)}
      ${fl('M465 202 C460 250 430 268 378 272',OK,mon)}${fl('M185 272 C140 268 100 250 95 202',OK,mon)}
      ${real?`<text x="440" y="76" font-size="11" fill="${AZU}" font-weight="700">bienes y servicios</text><text x="64" y="252" font-size="11" fill="${AZU}" font-weight="700" text-anchor="end">trabajo, capital, tierra</text>`:''}
      ${mon?`<text x="120" y="98" font-size="11" fill="${OK}" font-weight="700">gasto de consumo</text><text x="400" y="238" font-size="11" fill="${OK}" font-weight="700" text-anchor="end">salarios, intereses, rentas</text>`:''}
    </svg>` + botones([['real','flujo real'],['monetario','flujo monetario'],['ambos','los dos']],ver)
    + fb(ver==='real'?'Flujo real':ver==='monetario'?'Flujo monetario':'Los dos a la vez',
      ver==='real'?'Las familias ofrecen <b>factores</b> (trabajo, capital, tierra) y reciben <b>bienes y servicios</b>. Es lo que se produce de verdad.'
      :ver==='monetario'?'El dinero va en sentido contrario: las empresas pagan <b>salarios, intereses y rentas</b> (el ingreso de las familias) y las familias lo gastan en <b>consumo</b> (el ingreso de las empresas).'
      :'Por eso el PBI se puede medir de tres maneras que dan lo mismo: por lo que <b>se produce</b>, por lo que <b>se gasta</b> y por lo que <b>se gana</b>. En una economía mixta se suman el Estado (impuestos, gasto, transferencias) y el sector externo.');
    box.querySelectorAll('[data-b]').forEach(bt => bt.onclick = () => { ver=bt.dataset.b; pintar(); });
  };
  pintar();
 },

 /* ── U3 · oferta, demanda y equilibrio (el pan del TP 3) ─────────────── */
 mercado(box){
  let dD=0, dS=0, p=0;                          // desplazamientos en unidades a cada precio; p=0: sin precio fijado
  const P = plano(0,140000,0,10);
  const qd = v => 90000 - 12000*v + dD, qs = v => -12000 + 6000*v + dS;
  const pd = q => (90000+dD-q)/12000, ps = q => (q+12000-dS)/6000;
  const ESC = {harina:[0,24000,'Baja la harina: la <b>oferta</b> aumenta (se corre a la derecha). Baja el precio y sube la cantidad.'],
               galle:[-24000,0,'Bajan las galletitas, un sustituto: la <b>demanda</b> de pan cae. Bajan precio y cantidad.'],
               ingreso:[24000,0,'Sube el ingreso y el pan es normal: la <b>demanda</b> aumenta. Suben precio y cantidad.'],
               salario:[0,-24000,'Sube el salario de los panaderos: la <b>oferta</b> cae. Sube el precio, baja la cantidad.']};
  const pintar = (txt='') => {
    const pe = (102000+dD-dS)/18000, qe = qd(pe);
    let extra='', msg='';
    if(p){ const a=qd(p), b=qs(p); extra=`<line x1="${P.X(0)}" y1="${P.Y(p)}" x2="${P.X(140000)}" y2="${P.Y(p)}" stroke="${NO}" stroke-width="2"/>`
      + P.rot(138000,p+0.25,'precio fijado',NO,'end');
      msg = a>b ? fb('Faltante',`A $${dec(p)} se demandan ${ent(a)} y se ofrecen ${ent(b)}: faltan <b>${ent(a-b)}</b> unidades. Los compradores pujan y el precio tiende a subir.`,false)
                : fb('Sobrante',`A $${dec(p)} se ofrecen ${ent(b)} y se demandan ${ent(a)}: sobran <b>${ent(b-a)}</b>. Los vendedores bajan el precio.`,false); }
    box.innerHTML = svg(`${P.ejes('cantidad de pan','precio')}
      ${(dD||dS)?P.linea(q=>(90000-q)/12000,0,140000,LINEA,2,'5 5')+P.linea(q=>(q+12000)/6000,0,140000,LINEA,2,'5 5'):''}
      ${P.linea(pd,0,140000,AZU)}${P.linea(ps,0,140000,OK)}
      ${P.rot(Math.min(132000,90000+dD-12000*1.3)+2500,1.3,'D',AZU)}${P.rot(Math.min(130000,-12000+dS+9.4*6000),9.4,'S',OK)}
      ${extra}${P.punto(qe,pe,ROSA,'E',ent(qe),'$'+dec(pe))}`)
    + slider('d',`demanda · ${dD>0?'+':''}${ent(dD)}`,-36000,36000,6000,dD)
    + slider('s',`oferta · ${dS>0?'+':''}${ent(dS)}`,-36000,36000,6000,dS)
    + slider('p',`precio fijado · ${p?'$'+dec(p,1):'ninguno'}`,0,9,0.5,p)
    + botones([['harina','baja la harina'],['galle','bajan las galletitas'],['ingreso','sube el ingreso'],['salario','sube el salario'],['cero','volver']],'')
    + (msg || fb('Equilibrio',`${txt || 'Demanda de mercado = 3.000 consumidores × (30 − 4p); oferta = 200 fabricantes × (−60 + 30p).'} Equilibrio: <b>p = $${dec(pe)}</b> y <b>Q = ${ent(qe)}</b>.`));
    box.querySelector('#d').oninput = e => { dD=+e.target.value; pintar(); };
    box.querySelector('#s').oninput = e => { dS=+e.target.value; pintar(); };
    box.querySelector('#p').oninput = e => { p=+e.target.value; pintar(); };
    box.querySelectorAll('[data-b]').forEach(bt => bt.onclick = () => { const k=bt.dataset.b;
      if(k==='cero'){dD=0;dS=0;p=0;pintar();return;} [dD,dS]=ESC[k]; p=0; pintar(ESC[k][2]); });
  };
  pintar();
 },

 /* ── U5 · la cruz keynesiana y el multiplicador (TP 5, punto 3) ──────── */
 keynes(box){
  let c=0.8, G=300, t=0;
  const c0=200, T=300, TR=100, I=450;
  const P = plano(0,12000,0,12000);
  const pintar = () => {
    const A = c0 - c*T + c*TR + I + G, m = 1/(1-c*(1-t)), Y = A*m;
    const A0 = c0 - c*T + c*TR + I + 300, Y0 = A0*m;
    box.innerHTML = svg(`${P.ejes('ingreso Y','demanda Z')}
      ${P.linea(y=>y,0,12000,GRIS,1.6,'6 4')}${P.rot(11000,11500,'45°',GRIS,'end')}
      ${P.linea(y=>A+c*(1-t)*y,0,12000,AZU)}${P.rot(600,A+c*(1-t)*600+500,'Z = C + I + G',AZU)}
      ${P.punto(Y,Y,ROSA,'E',ent(Y),ent(Y))}`)
    + slider('c',`propensión marginal a consumir c · ${dec(c)}`,0.5,0.9,0.05,c)
    + slider('g',`gasto público G · ${ent(G)}`,100,600,50,G)
    + slider('t',`impuesto proporcional t · ${dec(t)}`,0,0.3,0.05,t)
    + fb('Equilibrio: Y = Z',`Gasto autónomo = c₀ − cT + cTR + I + G = <b>${ent(A)}</b>. Multiplicador = 1 / (1 − c(1 − t)) = <b>${dec(m)}</b>. Y = <b>${ent(Y)}</b>.
      ${G!==300?`<br>G cambió en ${G>300?'+':''}${G-300} respecto del TP (G = 300): el ingreso cambió en <b>${ent(Y-Y0)}</b> = ${G-300} × ${dec(m)}.`:''}
      <br><span style="font-size:13px;color:${GRIS}">Con c = 0,8 y G = 300 da 3.950 (TP 5, punto 3); con c = 0,9, 7.700; con G = 400, 4.450. Un impuesto proporcional achica el multiplicador.</span>`);
    box.querySelector('#c').oninput = e => { c=+e.target.value; pintar(); };
    box.querySelector('#g').oninput = e => { G=+e.target.value; pintar(); };
    box.querySelector('#t').oninput = e => { t=+e.target.value; pintar(); };
  };
  pintar();
 },

 /* ── U6 · creación de dinero: el multiplicador bancario ─────────────── */
 bancos(box){
  let r=0.25, c=0;
  const pintar = () => {
    const k = 1/(c + r*(1-c)), rondas=[]; let dep=1000*(1-c);
    for(let j=0;j<10;j++){ rondas.push(dep); dep = dep*(1-r)*(1-c); }
    const mx = 1000;
    box.innerHTML = `<svg viewBox="0 0 560 220" style="width:100%">
      ${rondas.map((d,j)=>`<rect x="${20+j*53}" y="${190-d/mx*160}" width="40" height="${d/mx*160}" rx="4" fill="${j?VERDE:AZU}" opacity="${1-j*0.06}"/>
        <text x="${40+j*53}" y="${185-d/mx*160}" text-anchor="middle" font-size="10.5" font-weight="700">${ent(d)}</text>
        <text x="${40+j*53}" y="208" text-anchor="middle" font-size="10" fill="${GRIS}">${j?'ronda '+(j+1):'depósito'}</text>`).join('')}
    </svg>`
    + slider('r',`encaje r · ${dec(r)}`,0.05,1,0.05,r) + slider('cc',`efectivo que retiene el público c · ${dec(c)}`,0,0.9,0.1,c)
    + fb('Multiplicador',`Cada banco guarda el encaje y presta el resto, que vuelve a depositarse en otro banco. k = 1 / (c + r(1 − c)) = <b>${dec(k)}</b>: por cada $1.000 de base monetaria, la oferta monetaria llega a <b>$${ent(1000*k)}</b>.
      ${r===1?'<br>Con r = 1 no hay expansión secundaria: todo queda en reserva.':''}<br><span style="font-size:13px;color:${GRIS}">TP 6: r = 0,2 → 5; r = 0,35 → 2,86; r = 0,5 → 2. Con c = 0,5 y r = 0,05 → 1,90.</span>`);
    box.querySelector('#r').oninput = e => { r=+e.target.value; pintar(); };
    box.querySelector('#cc').oninput = e => { c=+e.target.value; pintar(); };
  };
  pintar();
 },

 /* ── U6 · mercado de dinero: la tasa sale de oferta = demanda ────────── */
 dinero(box){
  let M=500, Y=1000;                          // ejemplo: L = Y − 100i
  const P = plano(0,1400,0,12);
  const pintar = () => {
    const i = Math.max(0,(Y - M)/100);
    box.innerHTML = svg(`${P.ejes('saldos reales M/P','tasa i (%)')}
      ${P.linea(q=>(Y-q)/100,0,1400,AZU)}${P.rot(Math.max(30,Y-1150),11.3,'demanda L = Y − 100i',AZU)}
      <line x1="${P.X(M)}" y1="${P.Y(0)}" x2="${P.X(M)}" y2="${P.Y(12)}" stroke="${OK}" stroke-width="2.6"/>${P.rot(M+12,11.3,'oferta M/P',OK)}
      ${P.punto(M,i,ROSA,'E',ent(M),dec(i,1)+'%')}`)
    + slider('m',`oferta real M/P · ${ent(M)}`,200,1100,50,M) + slider('y',`ingreso Y · ${ent(Y)}`,600,1400,50,Y)
    + fb('Equilibrio del mercado de dinero',`La gente quiere tener dinero para transacciones (sube con Y) y menos si la tasa es alta (costo de oportunidad). i = (Y − M/P)/100 = <b>${dec(i,1)}%</b>.
      <br>Más <b>M/P</b> → baja la tasa (sobra liquidez, se compran bonos, sube su precio, cae el rendimiento). Más <b>Y</b> → la demanda se corre a la derecha y sube la tasa. Así nace la LM.`);
    box.querySelector('#m').oninput = e => { M=+e.target.value; pintar(); };
    box.querySelector('#y').oninput = e => { Y=+e.target.value; pintar(); };
  };
  pintar();
 },

 /* ── U7 · IS-LM (TP 7, punto 3) ──────────────────────────────────────── */
 islm(box){
  let G=50, MP=150;
  const c=0.8, t=0.1, c0=110, T0=100, I0=160, b=600, k=0.2, h=400;
  const P = plano(600,1100,0,0.12);
  const eq = (G,MP) => { const s=1-c*(1-t), a=(c0-c*T0+I0+G)/s, bi=b/s, l0=MP/k, li=h/k;
    const i=(a-l0)/(bi+li); return {a,bi,l0,li,i,Y:l0+li*i}; };
  const pintar = () => {
    const e = eq(G,MP), e0 = eq(50,150);
    box.innerHTML = svg(`${P.ejes('ingreso Y','tasa i')}
      ${(G!==50)?P.linea(Y=>(e0.a-Y)/e0.bi,600,1100,LINEA,2,'5 5'):''}${(MP!==150)?P.linea(Y=>(Y-e0.l0)/e0.li,600,1100,LINEA,2,'5 5'):''}
      ${P.linea(Y=>(e.a-Y)/e.bi,600,1100,AZU)}${P.linea(Y=>(Y-e.l0)/e.li,600,1100,OK)}
      ${P.rot(Math.min(1080,e.a-0.115*e.bi),0.113,'IS',AZU)}${P.rot(Math.min(1080,e.l0+0.105*e.li),0.105,'LM',OK)}
      ${P.punto(e.Y,e.i,ROSA,'E',dec(e.Y),dec(e.i,4))}`)
    + slider('g',`gasto público G · ${G}`,10,130,10,G) + slider('m',`oferta real M/P · ${MP}`,90,250,10,MP)
    + fb('Equilibrio de bienes y dinero a la vez',`IS: Y = ${dec(e.a)} − ${dec(e.bi)}i · LM: Y = ${dec(e.l0)} + ${dec(e.li)}i<br>
      Y = <b>${dec(e.Y)}</b>, i = <b>${dec(e.i,4)}</b>${(G!==50||MP!==150)?` (antes: Y = ${dec(e0.Y)}, i = ${dec(e0.i,4)})`:''}.
      <br><span style="font-size:13px;color:${GRIS}">Política <b>fiscal</b> expansiva: la IS va a la derecha, suben Y <b>y la tasa</b> (desplaza inversión). Política <b>monetaria</b> expansiva: la LM va a la derecha, sube Y y <b>baja</b> la tasa. En el TP, +20 de G lleva Y a 836,21; +20 de M/P, a 853,45: acá la monetaria es más efectiva.</span>`);
    box.querySelector('#g').oninput = ev => { G=+ev.target.value; pintar(); };
    box.querySelector('#m').oninput = ev => { MP=+ev.target.value; pintar(); };
  };
  pintar();
 },

 /* ── U9 · tipo de cambio real (TP 9, punto 4) ────────────────────────── */
 tcreal(box){
  let e=73, Pf=100, Pl=3500;
  const R0 = 73*100/3500;
  const pintar = () => {
    const R = e*Pf/Pl, dep = R > R0 + 1e-9, apr = R < R0 - 1e-9;
    const ang = Math.max(-80, Math.min(80, (R/R0-1)*160));
    box.innerHTML = `<svg viewBox="0 0 560 200" style="width:100%">
      <path d="M130 170 A150 150 0 0 1 430 170" fill="none" stroke="${LINEA}" stroke-width="18"/>
      <path d="M130 170 A150 150 0 0 1 280 20" fill="none" stroke="#FBE0E6" stroke-width="18"/>
      <path d="M280 20 A150 150 0 0 1 430 170" fill="none" stroke="#D6F0E2" stroke-width="18"/>
      <line x1="280" y1="170" x2="${280+130*Math.sin(ang*Math.PI/180)}" y2="${170-130*Math.cos(ang*Math.PI/180)}" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="280" cy="170" r="8" fill="${TINTA}"/>
      <text x="120" y="195" font-size="12" font-weight="700" fill="${NO}">apreciación real</text>
      <text x="440" y="195" text-anchor="end" font-size="12" font-weight="700" fill="${OK}">depreciación real</text>
      <text x="280" y="125" text-anchor="middle" font-size="26" font-weight="800">R = ${dec(R)}</text>
    </svg>`
    + slider('e',`tipo de cambio nominal e · $${dec(e,1)} por dólar`,50,120,0.5,e)
    + slider('pf',`precio afuera P* · U$S ${Pf}`,60,160,5,Pf)
    + slider('pl',`precio local P · $${ent(Pl)}`,2500,5000,100,Pl)
    + fb(dep?'Depreciación real':apr?'Apreciación real':'El caso del TP',`R = e · P* / P = ${dec(e,1)} × ${Pf} / ${ent(Pl)} = <b>${dec(R,4)}</b>. El bien de afuera, pasado a pesos, cuesta $${ent(e*Pf)} contra $${ent(Pl)} el nuestro.
      ${dep?'<br>Lo nuestro quedó <b>relativamente más barato</b>: ganamos competitividad, suben las exportaciones netas.':apr?'<br>Lo nuestro quedó <b>relativamente más caro</b>: perdemos competitividad.':''}
      <br><span style="font-size:13px;color:${GRIS}">TP 9: R = 2,0857 (la resolución trunca a 2,08); con devaluación del 10%, 2,29; con el precio local a $4.100, 1,78.</span>`, !apr);
    box.querySelector('#e').oninput = ev => { e=+ev.target.value; pintar(); };
    box.querySelector('#pf').oninput = ev => { Pf=+ev.target.value; pintar(); };
    box.querySelector('#pl').oninput = ev => { Pl=+ev.target.value; pintar(); };
  };
  pintar();
 },

 /* ── U10 · fases del ciclo económico ─────────────────────────────────── */
 ciclo(box){
  let f='auge';
  const F = { auge:[0.25,'Auge','Producción e ingreso en su punto más alto, a veces más allá del potencial: cuellos de botella, demanda agregada al máximo, presión sobre los precios.'],
              recesion:[0.5,'Recesión','Los recursos se encarecen, aparecen burbujas y la tasa de crecimiento empieza a caer: baja la inversión.'],
              depresion:[0.75,'Depresión','Caída generalizada de producción, inversión e ingreso; los problemas pasan de un sector a otros, las expectativas son negativas.'],
              recuperacion:[1.0,'Recuperación','Se frena la caída de precios, inversión e ingreso; vuelven la inversión y el empleo hasta que los recursos vuelven a escasear.'] };
  const P = plano(0,1.25,0,10);
  const y = x => 4 + 3*x + 2.2*Math.sin(2*Math.PI*x);
  const pintar = () => {
    const [x,t,d] = F[f];
    box.innerHTML = svg(`${P.ejes('tiempo','PBI real')}${P.linea(v=>4+3*v,0,1.25,GRIS,1.6,'6 4')}${P.rot(1.2,4+3*1.2-0.5,'tendencia',GRIS,'end')}
      ${P.linea(y,0,1.25,AZU)}<circle cx="${P.X(x)}" cy="${P.Y(y(x))}" r="9" fill="${ROSA}"/>${P.rot(x,y(x)+0.9,t,ROSA,'middle')}`)
    + botones(Object.entries(F).map(([k,v])=>[k,v[1]]),f) + fb(t,d+'<br><span style="font-size:13px;color:'+GRIS+'">Un ciclo completo va de un valle al siguiente pasando por una cima. Los de Juglar duran unos 7 años en promedio.</span>');
    box.querySelectorAll('[data-b]').forEach(bt => bt.onclick = () => { f=bt.dataset.b; pintar(); });
  };
  pintar();
 },

 /* ── U8 · curva de Phillips con expectativas (ejemplo armado) ────────── */
 phillips(box){
  let pe=5, u=4; const un=6, b=1.5;
  const P = plano(2,12,-4,20), f = (e,x) => e - b*(x-un);
  const pintar = () => {
    const p = f(pe,u), q = Math.abs(u-un)<1e-9;
    box.innerHTML = svg(`${P.ejes('desempleo u (%)','π (%)')}
      <line x1="${P.X(2)}" y1="${P.Y(0)}" x2="${P.X(12)}" y2="${P.Y(0)}" stroke="${LINEA}"/>
      <line x1="${P.X(un)}" y1="${P.Y(-4)}" x2="${P.X(un)}" y2="${P.Y(20)}" stroke="${VERDE}" stroke-width="2.6"/>
      ${P.rot(un+0.15,18.6,'largo plazo',VERDE)}${pe!==5?P.linea(x=>f(5,x),2,12,GRIS,1.6,'6 4'):''}${P.linea(x=>f(pe,x),2,12,AZU)}
      ${P.rot(8.6,f(pe,8.6)+1.3,'corto plazo',AZU)}${P.punto(u,p,ROSA,'',dec(u,1),dec(p,1))}`)
    + slider('u',`desempleo u · ${dec(u,1)}%`,3,9,0.5,u) + slider('pe',`inflación esperada πᵉ · ${dec(pe,1)}%`,2,12,0.5,pe)
    + `<div class="chips" style="margin-top:10px"><button class="chip" id="aj">la gente ajusta: espera ${dec(Math.min(12,Math.max(2,p)),1)}%</button><button class="chip" id="re">empezar de nuevo</button></div>`
    + fb(q?'En la tasa natural':u<un?'Desempleo debajo del natural':'Desempleo arriba del natural',`π = ${dec(pe,1)} − 1,5 × (${dec(u,1)} − 6) = <b>${dec(p,1)}%</b>.
      ${q?'La inflación es la que todos esperaban: puede quedarse ahí.':u<un?'La inflación supera a la esperada. Tocá «la gente ajusta» varias veces: para no mover el desempleo, la inflación sube cada vez más.':'La inflación es menor que la esperada: así se desinfla, con el costo de más desempleo.'}
      <br><span style="font-size:13px;color:${GRIS}">Números de ejemplo: tasa natural 6%, β = 1,5.</span>`, u>=un);
    box.querySelector('#u').oninput = ev => { u=+ev.target.value; pintar(); };
    box.querySelector('#pe').oninput = ev => { pe=+ev.target.value; pintar(); };
    box.querySelector('#aj').onclick = () => { pe=Math.min(12,Math.max(2,p)); pintar(); };
    box.querySelector('#re').onclick = () => { pe=5; u=4; pintar(); };
  };
  pintar();
 },
};
