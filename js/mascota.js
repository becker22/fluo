/* Flúo, la mascota: un resaltador. Cada materia tiene el suyo, del color de la materia, con un solo objeto propio.
   Los humores significan siempre lo mismo (memoria «Flúo, la mascota»):
     hola   bienvenida y al empezar      lee    estudiando (teoría, foco)
     bien   acierto                       ups    error
     fiesta terminaste algo               zzz    sonó el reloj / pausa
     foco   examen o cortar la sesión */

const TINTA = '#16150F';

// accesorio por estilo de materia: un rasgo, nunca dos
const ACCESORIOS = {
  eco: `<path d="M32 5c-1-6 3-9 8-9-1 5-4 8-8 9z" fill="#3DBE6A" stroke="${TINTA}" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M32 5c0-3 .5-5 2-7" stroke="${TINTA}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  contable: `<path d="M14 15q18-9 36 0l-3 5q-15-6-30 0z" fill="#12B886" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/>`,
  curvas: `<g transform="translate(46 30)"><rect x="0" y="0" width="17" height="15" rx="2" fill="#fff" stroke="${TINTA}" stroke-width="1.8"/>
        <path d="M3 3q5 9 11 9M3 12q5-9 11-9" stroke="#FF7A1A" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`,
  gauss: `<g fill="none" stroke="${TINTA}" stroke-width="2"><circle cx="26" cy="38" r="5.4"/><circle cx="38" cy="38" r="5.4"/><path d="M31.4 38h1.2"/></g>`,
  moneda: `<g transform="translate(48 50)"><circle r="7" fill="#FFC94A" stroke="${TINTA}" stroke-width="1.8"/><path d="M0-4v8M-2.5-2.2q2.5-1.6 5 0" stroke="${TINTA}" stroke-width="1.5" fill="none"/></g>`,
  casco: `<path d="M15 19q0-14 17-14t17 14z" fill="#FFB000" stroke="${TINTA}" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 19h40" stroke="${TINTA}" stroke-width="3" stroke-linecap="round"/>`,
  escuadra: `<g transform="translate(46 34)"><path d="M0 0v22h18z" fill="rgba(120,200,255,.55)" stroke="${TINTA}" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 9v9h8z" fill="none" stroke="${TINTA}" stroke-width="1.4"/></g>`,
  birrete: `<path d="M10 12l22-9 22 9-22 9z" fill="${TINTA}"/><path d="M50 13v9" stroke="#FFE14D" stroke-width="2" stroke-linecap="round"/>`,
  ninguno: '',
};

function aclarar(hex, k) {   // mezcla con blanco para el cuerpo
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = c => Math.round(c + (255 - c) * k).toString(16).padStart(2, '0');
  return '#' + m(r) + m(g) + m(b);
}

export function fluo(humor = 'hola', { px = 64, color = '#FFC200', accesorio = 'ninguno', clase = '' } = {}) {
  const m = humor;
  const cuerpo = color === '#FFC200' ? '#FFC200' : aclarar(color, .18);
  const tapa = color === '#FFC200' ? '#E0A100' : color;
  const ojos = {
    bien: `<path d="M22 37q4-5 8 0M34 37q4-5 8 0" class="fl-l"/>`,
    fiesta: `<path d="M22 37q4-5 8 0M34 37q4-5 8 0" class="fl-l"/>`,
    zzz: `<path d="M22 38h8M34 38h8" class="fl-l"/>`,
    ups: `<g class="fl-ojo"><circle cx="26" cy="38" r="3"/><circle cx="38" cy="38" r="3"/></g><path d="M21 31l8 2M43 31l-8 2" class="fl-l"/>`,
    foco: `<g class="fl-ojo"><circle cx="26" cy="38" r="3"/><circle cx="38" cy="38" r="3"/></g><path d="M21 32l8 3M43 32l-8 3" class="fl-l"/>`,
    lee: `<g class="fl-ojo"><circle cx="26" cy="40" r="2.8"/><circle cx="38" cy="40" r="2.8"/></g>`,
  }[m] || `<g class="fl-ojo"><circle cx="26" cy="38" r="3.2"/><circle cx="38" cy="38" r="3.2"/><circle cx="27.2" cy="36.8" r="1" fill="#fff"/><circle cx="39.2" cy="36.8" r="1" fill="#fff"/></g>`;
  const boca = {
    bien: `<path d="M25 45q7 8 14 0z" fill="${TINTA}"/><path d="M28.5 48.2q3.5 2 7 0" fill="#F472B6"/>`,
    fiesta: `<ellipse cx="32" cy="47" rx="5" ry="4.2" fill="${TINTA}"/><ellipse cx="32" cy="48.6" rx="3" ry="1.8" fill="#F472B6"/>`,
    ups: `<path d="M26 49q3-3 6 0t6 0" class="fl-l"/>`,
    zzz: `<ellipse cx="32" cy="47" rx="2.2" ry="1.6" fill="${TINTA}"/>`,
    foco: `<path d="M27 47h10" class="fl-l"/>`,
    lee: `<path d="M28 46q4 3 8 0" class="fl-l"/>`,
  }[m] || `<path d="M26 45q6 6 12 0" class="fl-l"/>`;
  const brazos = {
    hola: `<path d="M14 50q-6 2-7 8" class="fl-l"/><path d="M50 48q7-4 8-12" class="fl-l fl-saluda"/>`,
    fiesta: `<path d="M14 46q-7-4-8-12" class="fl-l fl-bi"/><path d="M50 46q7-4 8-12" class="fl-l fl-bd"/>`,
    lee: `<path d="M14 52q4 6 10 6M50 52q-4 6-10 6" class="fl-l"/><g><path d="M20 55h24v10H20z" fill="#FCFBF6" stroke="${TINTA}" stroke-width="2"/><path d="M32 55v10" stroke="${TINTA}" stroke-width="1.5"/></g>`,
    ups: `<path d="M14 50q-5 5-5 11M50 50q5 5 5 11" class="fl-l"/>`,
    zzz: `<path d="M14 52q-4 5-4 10M50 52q4 5 4 10" class="fl-l"/>`,
    foco: `<path d="M14 50q-6 0-8 6M50 50q6 0 8 6" class="fl-l"/>`,
  }[m] || `<path d="M14 50q-6 2-7 8M50 50q6 2 7 8" class="fl-l"/>`;
  const extra = {
    ups: `<path d="M47 27q3 4 0 6q-3-2 0-6z" fill="#60A5FA" class="fl-gota"/>`,
    zzz: `<text x="46" y="24" class="fl-z">z</text><text x="52" y="15" class="fl-z fl-z2">z</text>`,
    bien: `<path d="M8 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFE14D" stroke="${TINTA}" stroke-width="1.2" class="fl-brillo"/>`,
  }[m] || '';
  const acc = ACCESORIOS[accesorio] || '';
  const encima = ['curvas', 'moneda', 'escuadra'].includes(accesorio);   // objetos en la mano van adelante
  return `<svg class="fluo m-${m} ${clase}" viewBox="-6 -10 76 92" width="${px}" height="${px * 1.21}" aria-hidden="true">
    <ellipse cx="32" cy="78" rx="15" ry="2.6" fill="rgba(22,21,15,.14)"/>
    <g class="fl-cuerpo">
      ${brazos}
      <path d="M24 5h16l4 12H20z" fill="${tapa}" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="18" y="16" width="28" height="7" rx="2" fill="${TINTA}"/>
      <rect x="14" y="21" width="36" height="50" rx="12" fill="${cuerpo}" stroke="${TINTA}" stroke-width="2.6"/>
      <path d="M17 60h30" stroke="rgba(22,21,15,.16)" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="20.5" cy="45" rx="3" ry="2" fill="#F472B6" opacity=".55"/><ellipse cx="43.5" cy="45" rx="3" ry="2" fill="#F472B6" opacity=".55"/>
      ${ojos}${boca}
      <path d="M22 71v5M42 71v5" class="fl-l"/>
      ${encima ? '' : acc}
    </g>
    ${encima ? acc : ''}${extra}
  </svg>`;
}

export const CSS_FLUO = `
.fluo{display:block;overflow:visible;height:auto}
.fluo .fl-l{fill:none;stroke:${TINTA};stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.fluo .fl-ojo circle{fill:${TINTA}}.fluo .fl-ojo circle[fill="#fff"]{fill:#fff}
.fluo .fl-ojo{transform-origin:32px 38px;animation:fl-parpadeo 4.2s infinite}
@keyframes fl-parpadeo{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.1)}}
.fluo .fl-cuerpo{transform-origin:32px 74px}
.m-hola .fl-cuerpo,.m-lee .fl-cuerpo{animation:fl-respira 3.4s ease-in-out infinite}
@keyframes fl-respira{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.m-hola .fl-saluda{transform-origin:50px 48px;animation:fl-saluda 2.4s ease-in-out 2}
@keyframes fl-saluda{0%,55%,100%{transform:rotate(0)}65%{transform:rotate(-18deg)}75%{transform:rotate(8deg)}85%{transform:rotate(-12deg)}}
.m-bien .fl-cuerpo{animation:fl-salto .6s cubic-bezier(.3,1.6,.5,1) 1}
@keyframes fl-salto{30%{transform:scale(1.08,.9)}62%{transform:translateY(-10px) scale(.95,1.06)}}
.m-ups .fl-cuerpo{animation:fl-uff .55s ease-out 1}
@keyframes fl-uff{30%{transform:rotate(-7deg)}60%{transform:rotate(4deg)}}
.m-ups .fl-gota{animation:fl-gota 1.5s ease-in infinite}
@keyframes fl-gota{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(9px);opacity:0}}
.m-fiesta .fl-cuerpo{animation:fl-baila .6s ease-in-out 6 alternate}
@keyframes fl-baila{from{transform:rotate(-5deg)}to{transform:rotate(5deg) translateY(-4px)}}
.m-zzz .fl-cuerpo{animation:fl-cabecea 3.6s ease-in-out infinite}
@keyframes fl-cabecea{50%{transform:rotate(-4deg) translateY(1px)}}
.fluo .fl-z{font:600 13px Caveat,cursive;fill:${TINTA};animation:fl-zeta 2.6s ease-in-out infinite}
.fluo .fl-z2{animation-delay:1.3s;font-size:10px}
@keyframes fl-zeta{0%{opacity:0;transform:translate(0,5px)}40%{opacity:1}100%{opacity:0;transform:translate(5px,-7px)}}
:root[data-tema="oscuro"] .fluo .fl-l,:root[data-tema="oscuro"] .foco .fluo .fl-l{stroke:${TINTA}}
@media (prefers-reduced-motion:reduce){.fluo *{animation:none!important}}`;

/* el isotipo: el resaltador visto de punta, con su trazo */
export const LOGO = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="13" fill="#1A1833"/>
  <path d="M10 33c8-3 20-4 28-3" stroke="#FFE14D" stroke-width="7" stroke-linecap="round" fill="none"/>
  <g transform="rotate(-38 26 20)"><rect x="19" y="9" width="12" height="20" rx="3.5" fill="#FFE14D" stroke="#1A1833" stroke-width="2"/>
  <path d="M21 29h8l-1.5 5h-5z" fill="#F5CF1F" stroke="#1A1833" stroke-width="2" stroke-linejoin="round"/></g></svg>`;
