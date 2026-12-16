/* ══════════ VISUALIZACIONES · INTRODUCCIÓN AL DERECHO ══════════
   Encuadrar cada situación en su figura, con el artículo atrás, y cinco calculadoras: plazos, muerte presunta,
   deudores múltiples, fórmula de Hand y prescripción. El clasificador es el mismo de Derecho Empresario. */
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

/* fechas del CCCN: meses y años de fecha a fecha, y si el día no existe, el último del mes (art. 6) */
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const masMeses=(d,m)=>{ const y=d.getUTCFullYear(), mm=d.getUTCMonth()+m, ult=new Date(Date.UTC(y,mm+1,0)).getUTCDate();
  return new Date(Date.UTC(y,mm,Math.min(d.getUTCDate(),ult))); };
const masDias=(d,n)=>new Date(d.getTime()+n*864e5);
const fecha=d=>`${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
const dia=s=>{ const [y,m,d]=s.split('-').map(Number); return new Date(Date.UTC(y,m-1,d)); };
const plata=n=>'$'+Math.round(n).toLocaleString('es-AR');

const VIZ = {

 normas(box){
  clasificador(box, {consigna:'Tocá la situación y después qué clase de norma está en juego.',
    cats:['Jurídica','Moral','Las dos'],
    items:[
      {t:'Pagar el alquiler en término', c:0, p:'el dueño te lo puede exigir ante un juez: es bilateral y coercible.'},
      {t:'Visitar a un amigo enfermo', c:1, p:'nadie puede obligarte: es autónoma e incoercible.'},
      {t:'No matar', c:2, p:'la conciencia lo prohíbe y el Código Penal también.'},
      {t:'Circular por la derecha', c:0, p:'no hay nada moral en la derecha o la izquierda: es una regla para coordinar.'},
      {t:'Agradecer un favor', c:1, p:'si no lo hacés, sólo hay rechazo social.'},
      {t:'Dar alimentos a tus hijos', c:2, p:'es un deber moral que la ley también volvió exigible.'}]});
 },

 plazos(box){
  let ini='2027-01-31', n=1, u='meses';
  const pintar=()=>{
    const d=dia(ini), f=u==='días'?masDias(d,n):masMeses(d,u==='años'?n*12:n);
    const salto=u!=='días' && f.getUTCDate()!==d.getUTCDate();
    box.innerHTML=`<p class="ej" style="margin:0 0 8px">Elegí desde cuándo y cuánto. El día inicial no se cuenta (art. 6).</p>
      <div class="chips">${['2027-01-31','2027-02-28','2027-03-10','2028-02-29'].map(s=>`<button class="chip ${s===ini?'nom':''}" data-f="${s}">${fecha(dia(s))}</button>`).join('')}</div>
      <label class="sl">cantidad: ${n}<input type="range" id="n" min="1" max="60" value="${n}"></label>
      <div class="chips">${['días','meses','años'].map(x=>`<button class="chip ${x===u?'nom':''}" data-u="${x}">${x}</button>`).join('')}</div>
      <div class="fb on bien"><div><span class="t">Vence el ${fecha(f)}, a las 24.</span>${u==='días'
        ?`Se empieza a contar el ${fecha(masDias(d,1))} y corren todos los días, también los inhábiles, salvo que la ley o las partes digan otra cosa.`
        :`De fecha a fecha.${salto?' Ese día no existe en el mes de vencimiento: vence el último.':''}`}</div></div>`;
    box.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{ini=b.dataset.f;pintar();});
    box.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{u=b.dataset.u;pintar();});
    box.querySelector('#n').onchange=e=>{n=+e.target.value;pintar();};
  }; pintar();
 },

 capacidad(box){
  clasificador(box, {consigna:'Tocá el caso y después cómo se protege a esa persona.',
    cats:['Capacidad plena','Representantes','Apoyos','Curador'], sub:['decide sola','padres o tutor','ayudan a decidir','decide por ella'],
    items:[
      {t:'Adulto internado por una fractura', c:0, p:'la capacidad se presume, aun internado (art. 31).'},
      {t:'Bebé dueño de un departamento', c:1, p:'tiene capacidad de derecho, no de ejercicio: lo representan sus padres.'},
      {t:'Sentencia que sólo restringe vender inmuebles', c:2, p:'capacidad restringida: para el resto decide sola (arts. 32 y 43).'},
      {t:'Persona en coma irreversible', c:3, p:'no puede expresar su voluntad de ningún modo: incapacidad, por excepción (art. 32).'},
      {t:'Pródigo que expone a sus hijos menores', c:2, p:'inhabilitado: el apoyo lo asiste para disponer (arts. 48 y 49).'},
      {t:'Adolescente de 17 que decide un tratamiento', c:0, p:'desde los 16 es como un adulto para el cuidado de su propio cuerpo (art. 26). Para otros actos sigue siendo menor.'},
      {t:'Huérfano de 9 años', c:1, p:'el juez discierne la tutela (art. 104).'}]});
 },

 ausencia(box){
  let k=0; const CASOS=[['Salió de su casa y no volvió','última noticia'],['Estaba en un incendio','suceso'],['Viajaba en un avión perdido','última noticia del avión']];
  const d=dia('2022-03-10');
  const pintar=()=>{
    const pide=[masMeses(d,36),masMeses(d,24),masMeses(d,6)][k], pres=k===0?masMeses(d,18):d;
    box.innerHTML=`<p class="ej" style="margin:0 0 8px">Desaparece el <b>10 de marzo de 2022</b>. Elegí cómo.</p>
      <div class="chips">${CASOS.map((c,i)=>`<button class="chip ${i===k?'nom':''}" data-k="${i}">${c[0]}</button>`).join('')}</div>
      <div class="cifras" style="grid-template-columns:1fr 1fr"><div><b style="font-size:17px">${fecha(pide)}</b><span>se cumple el plazo para pedirla</span></div>
      <div><b style="font-size:17px">${fecha(pres)}</b><span>día presuntivo de la muerte</span></div></div>
      <div class="fb on bien"><div><span class="t">${['Caso ordinario: 3 años.','Extraordinario: 2 años.','Extraordinario: 6 meses.'][k]}</span>Se cuenta desde la ${CASOS[k][1]==='suceso'?'fecha del suceso':CASOS[k][1]}. ${
        k===0?'El día presuntivo es el último del primer año y medio (art. 90).':'El día presuntivo es el del '+(k===1?'suceso (art. 90).':'último día en que se tuvo noticia (art. 90).')}</div></div>`.replace('es el del último','es el último');
    box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{k=+b.dataset.k;pintar();});
  }; pintar();
 },

 personas(box){
  clasificador(box, {consigna:'Tocá la entidad y después qué clase de persona jurídica es.',
    cats:['Pública','Privada'],
    items:[
      {t:'Universidad Nacional del Sur', c:0, p:'es una entidad autárquica (art. 146 a).'},
      {t:'Iglesia Católica', c:0, p:'figura expresamente entre las públicas (art. 146 c).'},
      {t:'Una iglesia evangélica', c:1, p:'las demás confesiones son privadas (art. 148 e).'},
      {t:'Consorcio de un edificio', c:1, p:'el Código lo reconoce como persona jurídica privada (art. 148 h).'},
      {t:'SA con mayoría de acciones del Estado', c:1, p:'la participación del Estado no cambia su carácter (art. 149).'},
      {t:'Municipalidad de Bahía Blanca', c:0, p:'los municipios están en el art. 146 a.'},
      {t:'Cooperativa eléctrica', c:1, p:'las cooperativas son privadas (art. 148 g), aunque presten un servicio público.'}]});
 },

 bienes(box){
  clasificador(box, {consigna:'Ahora con ojos de economista: ¿rival? ¿excluible?',
    cats:['Bien privado','Recurso común','Bien club','Bien público'], sub:['rival, excluible','rival, no excluible','no rival, excluible','ni rival ni excluible'],
    items:[
      {t:'Un par de zapatillas', c:0, p:'si las uso yo no las usás vos, y sin pagar no te las dan.'},
      {t:'Peces en mar abierto', c:1, p:'el que saco yo no lo sacás vos, y es difícil dejar afuera a alguien.'},
      {t:'Streaming', c:2, p:'mirar no le quita nada a otro, pero sin cuenta no entrás.'},
      {t:'Defensa nacional', c:3, p:'protege a todos por igual, paguen o no.'},
      {t:'Autopista con peaje y poco tránsito', c:2, p:'sin congestión nadie molesta, y la barrera excluye.'},
      {t:'Calle céntrica en hora pico', c:1, p:'nadie queda afuera y cada auto estorba a los otros.'},
      {t:'Alumbrado de la cuadra', c:3, p:'ilumina al que paga y al que no, sin gastarse.'}]});
 },

 vivienda(box){
  clasificador(box, {consigna:'La vivienda está inscripta desde marzo. ¿Este acreedor puede ejecutarla?',
    cats:['Sí, puede','No puede'],
    items:[
      {t:'Banco, préstamo personal de enero', c:0, p:'la deuda es anterior a la inscripción: la afectación no le es oponible (art. 249).'},
      {t:'Tarjeta de crédito, deuda de julio', c:1, p:'es posterior y no está entre las excepciones.'},
      {t:'Consorcio, expensas de agosto', c:0, p:'las expensas están exceptuadas (art. 249 a).'},
      {t:'Constructor que amplió la casa en junio', c:0, p:'las mejoras en la vivienda están exceptuadas (art. 249 c).'},
      {t:'Proveedor del negocio, deuda de mayo', c:1, p:'posterior y sin excepción.'},
      {t:'Hijo menor, alimentos de octubre', c:0, p:'los alimentos de hijos menores están exceptuados (art. 249 d).'}]});
 },

 gananciales(box){
  clasificador(box, {consigna:'Casados en comunidad. ¿De qué masa es?',
    cats:['Propio','Ganancial'],
    items:[
      {t:'Auto comprado con el sueldo, a nombre de uno', c:1, p:'comprado durante la comunidad: no importa a nombre de quién (art. 465 a).'},
      {t:'Casa heredada estando casado', c:0, p:'la herencia es propia aunque llegue después del casamiento (art. 464 b).'},
      {t:'Alquiler de esa casa heredada', c:1, p:'los frutos de los bienes propios son gananciales (art. 465 c).'},
      {t:'Premio de la quiniela', c:1, p:'lo ganado por azar es ganancial (art. 465 b).'},
      {t:'Moto comprada de soltero', c:0, p:'ya era suya al empezar la comunidad (art. 464 a).'},
      {t:'Indemnización por daño moral de uno', c:0, p:'es propia; el lucro cesante del período, en cambio, es ganancial (art. 464 n).'},
      {t:'Depósito que nadie sabe de dónde salió', c:1, p:'en la duda se presume ganancial (art. 466).'}]});
 },

 hechos(box){
  clasificador(box, {consigna:'Tocá la situación y después el escalón que le corresponde.',
    cats:['Hecho sin efectos jurídicos','Hecho jurídico','Simple acto lícito','Acto jurídico'],
    items:[
      {t:'Llueve sobre la plaza', c:0, p:'no cambia ninguna relación jurídica.'},
      {t:'Granizo que rompe un auto asegurado', c:1, p:'no lo hizo nadie, pero hace nacer la obligación del seguro (art. 257).'},
      {t:'Pescás en un río permitido', c:2, p:'querías pescar; la ley te hace dueño aunque no lo pienses (art. 258).'},
      {t:'Firmás un alquiler', c:3, p:'lo hacés justamente para crear obligaciones (art. 259).'},
      {t:'Muere una persona', c:1, p:'abre la sucesión.'},
      {t:'Hacés un testamento', c:3, p:'es un acto jurídico unilateral.'}]});
 },

 vicios(box){
  clasificador(box, {consigna:'¿Qué falló en cada acto?',
    cats:['Error','Dolo','Violencia','Lesión','Simulación','Fraude'],
    items:[
      {t:'Pensó que le prestaban y era una donación, y el otro lo notó', c:0, p:'error esencial sobre la naturaleza del acto, y reconocible (arts. 266 y 267).'},
      {t:'Le bajaron el kilometraje al auto para vendérselo', c:1, p:'engaño grave y determinante (arts. 271 y 272).'},
      {t:'Firmó bajo amenaza de que quemaran su local', c:2, p:'amenaza de un mal grave e inminente (art. 276).'},
      {t:'Desesperado por una operación, vendió la casa a la cuarta parte', c:3, p:'explotaron su necesidad con una ventaja desproporcionada (art. 332).'},
      {t:'«Vende» el auto a un primo, pero lo sigue usando y no hubo plata', c:4, p:'el acto no es real (art. 333).'},
      {t:'Endeudado, le dona de verdad su terreno a un hermano', c:5, p:'el acto es real, pero perjudica a sus acreedores: inoponible a ellos (arts. 338 y 339).'}]});
 },

 obligaciones(box){
  clasificador(box, {consigna:'¿Qué clase de obligación es?',
    cats:['Dar cosa cierta','Género','Dinero','Hacer','No hacer'],
    items:[
      {t:'Entregar el Gol patente AB 123 CD', c:0, p:'ese auto y ningún otro (art. 746).'},
      {t:'Entregar 50 bolsas de trigo', c:1, p:'cualquier bolsa de calidad media; si se pierden antes de elegirlas, igual debe otras (arts. 762 y 763).'},
      {t:'Devolver US$ 1.000 prestados', c:2, p:'dinero, en la moneda pactada (art. 765).'},
      {t:'Pintar un mural, elegido por su estilo', c:3, p:'hacer, e intransferible: lo eligieron por sus cualidades (art. 776).'},
      {t:'No abrir otra panadería a menos de 500 metros', c:4, p:'abstenerse (art. 778).'},
      {t:'El inquilino devuelve el departamento', c:0, p:'dar cosa cierta para restituir a su dueño (art. 759).'}]});
 },

 deudores(box){
  let t=1, ins=false; const D=900000, N=['Ana','Beto','Caro'], c=D/3;
  const pintar=()=>{
    const txt=t===0
      ? (ins?`El acreedor cobra <b>${plata(2*c)}</b>: le pide ${plata(c)} a Ana y ${plata(c)} a Beto. La parte de Caro la pierde él.`:`El acreedor tiene que cobrarle a cada uno su parte: <b>${plata(c)}</b>.`)
      : (ins?`Le cobra los ${plata(D)} a Ana. Caro es insolvente: su parte se reparte entre los otros. Ana le pide a Beto <b>${plata(D/2)}</b> y se queda soportando ${plata(D/2)} (art. 842).`
            :`Le cobra los <b>${plata(D)}</b> a quien quiera, por ejemplo a Ana. Después, Ana les pide ${plata(c)} a Beto y ${plata(c)} a Caro (art. 840).`);
    box.innerHTML=`<p class="ej" style="margin:0 0 8px">Ana, Beto y Caro deben <b>${plata(D)}</b> por partes iguales.</p>
      <div class="chips">${['Simplemente mancomunada','Solidaria'].map((x,i)=>`<button class="chip ${i===t?'nom':''}" data-t="${i}">${x}</button>`).join('')}
      <button class="chip ${ins?'mon':''}" id="ins">${ins?'✓ ':''}Caro es insolvente</button></div>
      <div class="cifras" style="grid-template-columns:repeat(3,1fr)">${N.map((n,i)=>{ const v=ins?(i===2?0:(t?D/2:c)):c; return `<div><b style="font-size:17px">${plata(v)}</b><span>pone ${n} al final</span></div>`; }).join('')}</div>
      <div class="fb on ${ins&&t===0?'mal':'bien'}"><div><span class="t">${t?'El riesgo de insolvencia es de los deudores.':'El riesgo de insolvencia es del acreedor.'}</span>${txt}</div></div>`;
    box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{t=+b.dataset.t;pintar();});
    box.querySelector('#ins').onclick=()=>{ins=!ins;pintar();};
  }; pintar();
 },

 responsabilidad(box){
  clasificador(box, {consigna:'¿Con qué factor responde?',
    cats:['Subjetivo: hay que mirar la culpa','Objetivo: la culpa no importa'],
    items:[
      {t:'Un médico, por un tratamiento', c:0, p:'profesional liberal: obligación de medios (art. 1768).'},
      {t:'La dueña de un auto que atropelló a alguien', c:1, p:'cosa riesgosa (arts. 1757, 1758 y 1769).'},
      {t:'Una empresa, por lo que hizo su empleado trabajando', c:1, p:'hecho del dependiente (art. 1753).'},
      {t:'Un colegio, por la lesión de un alumno menor', c:1, p:'sólo se exime con el caso fortuito (art. 1767).'},
      {t:'Alguien que rompe un celular ajeno por descuido', c:0, p:'sin norma especial, el factor es la culpa (art. 1721).'},
      {t:'El dueño de un perro que mordió', c:1, p:'los animales se tratan como cosas riesgosas (art. 1759).'},
      {t:'Los padres, por el hijo menor que vive con ellos', c:1, p:'responsabilidad objetiva (arts. 1754 y 1755).'}]});
 },

 hand(box){
  let B=200000, p=5, L=10000000;
  const pintar=()=>{
    const e=p/100*L, neg=B<e;
    box.innerHTML=`<p class="ej" style="margin:0 0 8px">Mové los valores: ¿era negligente no poner la baranda?</p>
      <label class="sl">precaución (B): ${plata(B)}<input type="range" id="b" min="50000" max="1500000" step="50000" value="${B}"></label>
      <label class="sl">probabilidad (P): ${p}%<input type="range" id="p" min="1" max="20" value="${p}"></label>
      <label class="sl">daño (L): ${plata(L)}<input type="range" id="l" min="1000000" max="20000000" step="1000000" value="${L}"></label>
      <div class="cifras" style="grid-template-columns:1fr 1fr"><div><b style="font-size:19px">${plata(B)}</b><span>cuesta prevenir</span></div><div><b style="font-size:19px">${plata(e)}</b><span>daño esperado (P × L)</span></div></div>
      <div class="fb on ${neg?'mal':'bien'}"><div><span class="t">${neg?'Negligente.':'No hay negligencia, según la fórmula.'}</span>${neg?'Prevenir costaba menos que el daño esperado.':'Prevenir costaba lo mismo o más que el daño esperado.'} Es una herramienta económica: el juez argentino decide con los arts. 1724 y 1725.</div></div>`;
    box.querySelector('#b').onchange=e=>{B=+e.target.value;pintar();};
    box.querySelector('#p').onchange=e=>{p=+e.target.value;pintar();};
    box.querySelector('#l').onchange=e=>{L=+e.target.value;pintar();};
  }; pintar();
 },

 extincion(box){
  clasificador(box, {consigna:'¿Cómo se extinguió la deuda?',
    cats:['Compensación','Confusión','Novación','Dación en pago','Remisión','Imposibilidad'],
    items:[
      {t:'Nos debíamos $50.000 cada uno', c:0, p:'deudas recíprocas, hasta la menor (art. 921).'},
      {t:'Heredé a mi tía, a quien le debía', c:1, p:'acreedora y deudora quedaron en la misma persona (art. 931).'},
      {t:'Acordamos que, en lugar de pagarte, voy a pintar tu casa', c:2, p:'nace una obligación nueva que reemplaza a la vieja (art. 933).'},
      {t:'Me aceptaste la bicicleta como pago, y te la di', c:3, p:'se cumple en el acto con otra prestación (art. 942).'},
      {t:'Me devolviste el pagaré original, sin cobrar', c:4, p:'la ley presume la remisión (art. 950).'},
      {t:'Un rayo destruyó la escultura que debía entregar', c:5, p:'imposibilidad objetiva y absoluta por caso fortuito (art. 955).'}]});
 },

 prescripcion(box){
  let pl=5, ev=0; const d=dia('2022-03-10');
  const TT={5:'regla general',3:'responsabilidad civil',2:'alquileres y otros períodos',1:'documentos al portador'};
  const pintar=()=>{
    const base=masMeses(d,pl*12), mitad=masMeses(d,pl*6);
    const f=ev===0?base:ev===1?masMeses(base,6):masMeses(mitad,pl*12);
    box.innerHTML=`<p class="ej" style="margin:0 0 8px">La deuda es exigible el <b>10 de marzo de 2022</b>. Elegí el plazo y qué pasa a mitad de camino (${fecha(mitad)}).</p>
      <div class="chips">${[5,3,2,1].map(x=>`<button class="chip ${x===pl?'nom':''}" data-p="${x}">${x} ${x>1?'años':'año'}<span>${TT[x]}</span></button>`).join('')}</div>
      <div class="chips">${['No pasa nada','Carta documento','El deudor reconoce la deuda'].map((x,i)=>`<button class="chip ${i===ev?'nom':''}" data-e="${i}">${x}</button>`).join('')}</div>
      <div class="fb on ${ev?'bien':'mal'}"><div><span class="t">Prescribe el ${fecha(f)}.</span>${['El plazo corrió entero.','Se suspende por 6 meses, una sola vez: lo que ya corrió se conserva (art. 2541).','Se interrumpe: lo corrido se borra y el plazo empieza de cero (arts. 2544 y 2545).'][ev]}</div></div>`;
    box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pl=+b.dataset.p;pintar();});
    box.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ev=+b.dataset.e;pintar();});
  }; pintar();
 },

 consentimiento(box){
  clasificador(box, {consigna:'Son dos particulares que negocian por carta o por chat. ¿Ya hay contrato?',
    cats:['Hay contrato','Todavía no'],
    items:[
      {t:'Aceptó todo y el oferente recibió la respuesta en plazo', c:0, p:'entre ausentes se perfecciona con la recepción (art. 980).'},
      {t:'Mandó la aceptación, pero todavía no llegó', c:1, p:'no alcanza con enviarla: tiene que recibirse.'},
      {t:'«Acepto, pero pagando en cuotas»', c:1, p:'cambió la oferta: es una nueva oferta (art. 978).'},
      {t:'«Acepto en cuotas» y el otro contestó enseguida «dale»', c:0, p:'el oferente puede admitir la modificación si lo comunica de inmediato (art. 978).'},
      {t:'Publicó en un diario: «vendo mesa, consultar»', c:1, p:'invitación a ofertar, no oferta (art. 973).'},
      {t:'Los dos dijeron que sí en una videollamada', c:0, p:'medio instantáneo: vale como entre presentes (art. 980 a).'}]});
 },

 consumo(box){
  clasificador(box, {consigna:'¿Hay relación de consumo?',
    cats:['Sí','No'],
    items:[
      {t:'Comprás una heladera para tu casa', c:0, p:'destinataria final y proveedor profesional.'},
      {t:'Un kiosco compra gaseosas para vender', c:1, p:'no es destinatario final: las revende.'},
      {t:'Un vecino te vende su bici usada', c:1, p:'no actúa de manera profesional.'},
      {t:'Te regalan una pava eléctrica y explota', c:0, p:'sos consumidor equiparado: la usás sin haberla comprado (art. 1092).'},
      {t:'Un estudio contable lleva tus impuestos', c:1, p:'profesional liberal con matrícula: excluido, salvo su publicidad (Ley 24.240, art. 2).'},
      {t:'Un club compra un ventilador para su sala', c:0, p:'una persona jurídica también puede ser destinataria final.'}]});
 },

 proveedor(box){
  clasificador(box, {consigna:'¿Qué herramienta es?',
    cats:['Garantía legal','Daños (art. 40)','Daño punitivo','Sanción administrativa','Arrepentimiento'],
    items:[
      {t:'El lavarropas nuevo falla al cuarto mes', c:0, p:'6 meses para cosas muebles nuevas (art. 11).'},
      {t:'La batería explotó y te quemó la mesa', c:1, p:'daño por el riesgo de la cosa: responde toda la cadena.'},
      {t:'Multa civil, a pedido de la víctima y a su favor', c:2, p:'la fija el juez (art. 52 bis).'},
      {t:'Clausura del local por 30 días', c:3, p:'la aplica la autoridad de aplicación (art. 47).'},
      {t:'Devolvés, sin motivo, lo que compraste por internet hace 5 días', c:4, p:'10 días corridos (art. 34; CCCN, art. 1110).'}]});
 },
};
