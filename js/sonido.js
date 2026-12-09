/* El sonido de Foco. Todo se genera en el momento con Web Audio: nada grabado, nada con derechos, funciona sin internet.
   Cuatro canales que se mezclan: música (lofi, noche jazz, piano ambiente), pulsos binaurales, ruido de color y lluvia.
   Los binaurales se presentan como ambiente: no prometen nada sobre la concentración. */

let ctx, master, rev, canal = {};
const N = { lofi: 0, binaural: 0, ruido: 0, lluvia: 0 };
const PESO = { lofi: 0.95, binaural: 0.32, ruido: 0.55, lluvia: 0.9 };
const cfg = { estilo: 'lofi', onda: 'alfa', color: 'marron' };
let encendido = false;
const oyentes = new Set();
const avisar = () => oyentes.forEach(f => f());
export const alCambiarSonido = f => (oyentes.add(f), () => oyentes.delete(f));

export const ESTILOS_MUSICA = {
  lofi:  { nombre: 'Lofi', bpm: 76, swing: 0.16, corte: 3000, eco: 0.22 },
  jazz:  { nombre: 'Noche jazz', bpm: 64, swing: 0.3, corte: 2400, eco: 0.34 },
  piano: { nombre: 'Piano ambiente', bpm: 54, swing: 0.06, corte: 4200, eco: 0.55 },
};
export const ONDAS = {
  theta: { hz: 6, nombre: 'Theta', dice: '6 Hz · para bajar un cambio' },
  alfa:  { hz: 10, nombre: 'Alfa', dice: '10 Hz · lectura tranquila' },
  beta:  { hz: 16, nombre: 'Beta', dice: '16 Hz · ejercicios' },
  gamma: { hz: 40, nombre: 'Gamma', dice: '40 Hz · repaso a fondo' },
};
export const COLORES = { blanco: 'Blanco', rosa: 'Rosa', marron: 'Marrón' };

/* ── base ── */
function asegurar() {
  if (ctx) return ctx;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
  master = ctx.createGain(); master.gain.value = 0;
  master.connect(comp).connect(ctx.destination);
  rev = ctx.createConvolver(); rev.buffer = impulso(3.2, 2.4);
  const vuelta = ctx.createGain(); vuelta.gain.value = 0.9;
  rev.connect(vuelta).connect(master);
  for (const k of Object.keys(N)) { const g = ctx.createGain(); g.gain.value = 0; g.connect(master); canal[k] = g; }
  return ctx;
}
const ahora = () => ctx.currentTime;
const hz = m => 440 * 2 ** ((m - 69) / 12);

function impulso(seg, caida) {
  const n = Math.floor(ctx.sampleRate * seg), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** caida; }
  return b;
}
let _ruidos = {};
function bufferRuido(tipo, seg = 5) {
  if (_ruidos[tipo]) return _ruidos[tipo];
  const n = Math.floor(ctx.sampleRate * seg), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, ult = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (tipo === 'blanco') d[i] = w * 0.35;
      else if (tipo === 'rosa') {   // Paul Kellet
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.09; b6 = w * 0.115926;
      } else { ult = (ult + 0.02 * w) / 1.02; d[i] = ult * 3.2; }
    }
    // que el bucle no haga clic: fundido cruzado de las puntas
    const f = Math.floor(ctx.sampleRate * 0.05);
    for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k); }
  }
  return (_ruidos[tipo] = b);
}
function fuenteRuido(tipo) { const s = ctx.createBufferSource(); s.buffer = bufferRuido(tipo); s.loop = true; return s; }

/* ── música ── */
// acordes sin fundamental (la toca el bajo), voces cerradas en el registro medio
const PROG = {
  lofi: [ { v: [57, 60, 64, 67], b: 41 }, { v: [55, 59, 62, 66], b: 40 }, { v: [53, 57, 60, 64], b: 38 }, { v: [52, 55, 59, 62], b: 36 } ],
  jazz: [ { v: [53, 57, 60, 64], b: 38 }, { v: [53, 57, 59, 64], b: 43 }, { v: [52, 55, 59, 62], b: 36 }, { v: [55, 59, 60, 64], b: 45 } ],
  piano:[ { v: [57, 60, 64, 67], b: 41 }, { v: [55, 59, 60, 64], b: 45 }, { v: [52, 55, 59, 62], b: 36 }, { v: [55, 57, 60, 62], b: 43 } ],
};
const PENTA = [65, 67, 69, 72, 74, 77, 79, 81];
let bus, filtro, envio, seq = null, crujido = null;

function armarBus() {
  if (bus) return;
  bus = ctx.createGain(); bus.gain.value = 1;
  filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.Q.value = 0.4;
  envio = ctx.createGain();
  bus.connect(filtro); filtro.connect(canal.lofi); filtro.connect(envio); envio.connect(rev);
}
const wow = t => 9 * Math.sin(t * 2 * Math.PI * 0.33) + 4 * Math.sin(t * 2 * Math.PI * 1.7);

function tecla(nota, t, dur, vel, piano = false) {   // rhodes: FM suave con trémolo de cinta
  const f = hz(nota);
  const o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = f; o.detune.value = wow(t) + (Math.random() - 0.5) * 6;
  m.type = 'sine'; m.frequency.value = f * (piano ? 2 : 1);
  mg.gain.setValueAtTime(f * (piano ? 0.6 : 1.4) * vel, t); mg.gain.exponentialRampToValueAtTime(f * 0.04 + 0.01, t + (piano ? 0.25 : 0.7));
  m.connect(mg).connect(o.frequency);
  const pico = vel * (piano ? 0.16 : 0.13);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + 0.008);
  g.gain.exponentialRampToValueAtTime(pico * 0.35, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + (piano ? 2.2 : 0.9));
  o.connect(g).connect(bus);
  const fin = t + dur + (piano ? 2.4 : 1.1);
  o.start(t); m.start(t); o.stop(fin); m.stop(fin);
}
function bajo(nota, t, dur, vel = 1) {
  const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = 'triangle'; o.frequency.value = hz(nota); lp.type = 'lowpass'; lp.frequency.value = 380;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34 * vel, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(lp).connect(g).connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
function bombo(t, vel = 1) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(118, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.13);
  g.gain.setValueAtTime(0.75 * vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
  o.connect(g).connect(bus); o.start(t); o.stop(t + 0.4);
}
function golpe(t, { f = 1800, q = 0.8, tipo = 'bandpass', dec = 0.16, vel = 0.3 } = {}) {
  const s = fuenteRuido('blanco'), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  bp.type = tipo; bp.frequency.value = f; bp.Q.value = q;
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
  s.connect(bp).connect(g).connect(bus); s.start(t, Math.random() * 3); s.stop(t + dec + 0.02);
}
const caja = (t, v = 1) => { golpe(t, { f: 1900, q: 0.7, dec: 0.17, vel: 0.26 * v }); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 185; g.gain.setValueAtTime(0.12 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(g).connect(bus); o.start(t); o.stop(t + 0.1); };
const escobilla = (t, v = 1) => golpe(t, { f: 3200, q: 0.4, tipo: 'highpass', dec: 0.26, vel: 0.09 * v });
const platillo = (t, v = 1, largo = false) => golpe(t, { f: 7200, q: 0.5, tipo: 'highpass', dec: largo ? 0.22 : 0.045, vel: (largo ? 0.05 : 0.07) * v });

function paso(p, t, semi) {
  const E = cfg.estilo, s = p % 16, compas = Math.floor(p / 16), prog = PROG[E], ac = prog[compas % prog.length];
  const sig = prog[(compas + 1) % prog.length];
  const compasSeg = semi * 16;
  if (E === 'lofi') {
    if ([0, 7, 10].includes(s)) bombo(t, s === 0 ? 1 : 0.8);
    if (s === 4 || s === 12) caja(t);
    if (s % 2 === 0) platillo(t, s % 4 === 0 ? 1 : 0.6);
    if (s === 15 && Math.random() < 0.4) platillo(t, 0.4);
    if (s === 0) ac.v.forEach((n, i) => tecla(n, t + i * 0.018, compasSeg * 0.9, 0.85));
    if (s === 10 && Math.random() < 0.45) ac.v.slice(1).forEach((n, i) => tecla(n, t + i * 0.015, semi * 4, 0.45));
    if (s === 0) bajo(ac.b, t, semi * 6);
    if (s === 10) bajo(ac.b + (Math.random() < 0.5 ? 7 : 12), t, semi * 3, 0.8);
    if (s === 14 && Math.random() < 0.5) bajo(sig.b - 1, t, semi * 1.6, 0.6);
  } else if (E === 'jazz') {
    if (s === 0 || s === 8) bombo(t, 0.45);
    if (s === 4 || s === 12) escobilla(t);
    if ([0, 4, 7, 8, 12, 15].includes(s)) platillo(t, s % 4 === 0 ? 0.9 : 0.55, true);
    if (s === 0 || (s === 6 && Math.random() < 0.6) || (s === 11 && Math.random() < 0.35))
      ac.v.forEach((n, i) => tecla(n, t + i * 0.012, semi * (s === 0 ? 5 : 3), s === 0 ? 0.7 : 0.45));
    if (s % 4 === 0) {   // bajo caminando: fundamental, nota del acorde, quinta, aproximación cromática
      const q = s / 4, b = ac.b;
      bajo([b, b + (ac.v[1] % 12 > 2 ? 4 : 3), b + 7, sig.b + (Math.random() < 0.5 ? -1 : 1)][q], t, semi * 3.6, 0.9);
    }
  } else {
    const arp = [...ac.v, ac.v[2] + 12, ac.v[1] + 12, ...ac.v.slice(1, 3)];
    if (s % 2 === 0) tecla(arp[(s / 2) % arp.length], t, semi * 6, 0.5 + Math.random() * 0.2, true);
    if (s === 0) bajo(ac.b + 12, t, compasSeg * 0.95, 0.55);
  }
  // melodía: pocas notas, no en cada compás
  if (E !== 'piano' && [2, 6, 9, 14].includes(s) && compas % 2 === 1 && Math.random() < 0.38)
    tecla(PENTA[Math.floor(Math.random() * PENTA.length)], t, semi * 3, 0.55);
  if (E === 'piano' && s === 8 && Math.random() < 0.3) tecla(PENTA[3 + Math.floor(Math.random() * 5)], t, semi * 8, 0.4, true);
}

function arrancarMusica() {
  armarBus();
  const E = ESTILOS_MUSICA[cfg.estilo];
  filtro.frequency.setTargetAtTime(E.corte, ahora(), 0.2); envio.gain.setTargetAtTime(E.eco, ahora(), 0.2);
  if (seq) return;
  seq = { p: 0, t: ahora() + 0.12 };
  seq.timer = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    const E2 = ESTILOS_MUSICA[cfg.estilo], semi = 60 / E2.bpm / 4;
    while (seq.t < ahora() + 0.15) {
      paso(seq.p, seq.t, semi);
      seq.t += semi * (seq.p % 2 === 0 ? 1 + E2.swing : 1 - E2.swing);
      seq.p++;
    }
  }, 30);
  // crujido de vinilo
  const n = ctx.sampleRate * 4, b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.9 : 0) + (Math.random() * 2 - 1) * 0.006; }
  crujido = ctx.createBufferSource(); crujido.buffer = b; crujido.loop = true;
  const hp = ctx.createBiquadFilter(), g = ctx.createGain(); hp.type = 'highpass'; hp.frequency.value = 1200; g.gain.value = 0.5;
  crujido.connect(hp).connect(g).connect(canal.lofi); crujido.start();
}
function pararMusica() {
  if (seq) { clearInterval(seq.timer); seq = null; }
  if (crujido) { try { crujido.stop(); } catch { } crujido = null; }
}

/* ── binaurales: una portadora por oído, la diferencia es el pulso ── */
let bina = null;
function arrancarBinaural() {
  if (bina) return;
  const L = ctx.createOscillator(), R = ctx.createOscillator(), mg = ctx.createChannelMerger(2);
  const base = 196;
  L.frequency.value = base; R.frequency.value = base + ONDAS[cfg.onda].hz;
  L.connect(mg, 0, 0); R.connect(mg, 0, 1); mg.connect(canal.binaural);
  L.start(); R.start(); bina = { L, R, base };
}
function pararBinaural() { if (bina) { bina.L.stop(); bina.R.stop(); bina = null; } }

/* ── ruido de color ── */
let ruido = null;
function arrancarRuido() {
  if (ruido) return;
  const s = fuenteRuido(cfg.color), g = ctx.createGain(); g.gain.value = 1;
  s.connect(g).connect(canal.ruido); s.start(); ruido = { s, g };
}
function pararRuido() { if (ruido) { ruido.s.stop(); ruido = null; } }

/* ── lluvia: una cama de ruido filtrado con ráfagas, y gotas sueltas ── */
let lluvia = null;
function arrancarLluvia() {
  if (lluvia) return;
  const s = fuenteRuido('rosa'), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
  hp.type = 'highpass'; hp.frequency.value = 450; lp.type = 'lowpass'; lp.frequency.value = 6500; g.gain.value = 0.9;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 0.25; lfo.connect(lg).connect(g.gain); lfo.start();
  s.connect(hp).connect(lp).connect(g).connect(canal.lluvia); s.start();
  const fondo = fuenteRuido('marron'), lp2 = ctx.createBiquadFilter(), g2 = ctx.createGain();
  lp2.type = 'lowpass'; lp2.frequency.value = 260; g2.gain.value = 0.5; fondo.connect(lp2).connect(g2).connect(canal.lluvia); fondo.start();
  const gotas = setInterval(() => {
    if (!ctx || ctx.state !== 'running') return;
    const k = Math.random() < 0.7 ? 1 : 2;
    for (let i = 0; i < k; i++) {
      const t = ahora() + Math.random() * 0.06, d = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), gg = ctx.createGain(), pan = ctx.createStereoPanner();
      d.buffer = bufferRuido('blanco'); bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 4200; bp.Q.value = 6;
      gg.gain.setValueAtTime(0.05 + Math.random() * 0.12, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.04);
      pan.pan.value = Math.random() * 2 - 1;
      d.connect(bp).connect(gg).connect(pan).connect(canal.lluvia); d.start(t, Math.random() * 4); d.stop(t + 0.1);
    }
  }, 70);
  lluvia = { s, fondo, lfo, gotas };
}
function pararLluvia() { if (lluvia) { lluvia.s.stop(); lluvia.fondo.stop(); lluvia.lfo.stop(); clearInterval(lluvia.gotas); lluvia = null; } }

const ARRANCA = { lofi: arrancarMusica, binaural: arrancarBinaural, ruido: arrancarRuido, lluvia: arrancarLluvia };
const PARA = { lofi: pararMusica, binaural: pararBinaural, ruido: pararRuido, lluvia: pararLluvia };

function sincronizar(k) {
  if (!ctx) return;
  const v = encendido ? N[k] : 0;
  canal[k].gain.setTargetAtTime(v * v * PESO[k], ahora(), 0.25);
  if (v > 0) ARRANCA[k]();
  else setTimeout(() => { if (!(encendido && N[k] > 0)) PARA[k](); }, 1500);
}

/* ── lo que usa la vista ── */
export function aplicar(mezcla) {
  Object.assign(cfg, { estilo: mezcla.estilo || cfg.estilo, onda: mezcla.onda || cfg.onda, color: mezcla.color || cfg.color });
  for (const k of Object.keys(N)) N[k] = +mezcla[k] || 0;
  if (ctx) Object.keys(N).forEach(sincronizar);
}
export async function encender() {
  asegurar(); if (ctx.state !== 'running') await ctx.resume();
  encendido = true; master.gain.setTargetAtTime(0.9, ahora(), 0.3);
  Object.keys(N).forEach(sincronizar);
  if ('mediaSession' in navigator) {
    try { navigator.mediaSession.metadata = new MediaMetadata({ title: ESTILOS_MUSICA[cfg.estilo].nombre, artist: 'Flúo · Foco' }); } catch { }
    navigator.mediaSession.setActionHandler?.('pause', () => apagar());
    navigator.mediaSession.setActionHandler?.('play', () => encender());
  }
  avisar();
}
export function apagar() {
  if (!ctx) return;
  encendido = false; master.gain.setTargetAtTime(0, ahora(), 0.25);
  Object.keys(N).forEach(sincronizar); avisar();
}
export const sonando = () => encendido;
export function nivel(k, v) { N[k] = v; if (encendido) sincronizar(k); }
export function elegirEstilo(e) { cfg.estilo = e; if (seq) { filtro.frequency.setTargetAtTime(ESTILOS_MUSICA[e].corte, ahora(), 0.3); envio.gain.setTargetAtTime(ESTILOS_MUSICA[e].eco, ahora(), 0.3); } }
export function elegirOnda(o) { cfg.onda = o; if (bina) bina.R.frequency.setTargetAtTime(bina.base + ONDAS[o].hz, ahora(), 0.4); }
export function elegirColor(c) { cfg.color = c; if (ruido) { pararRuido(); if (encendido && N.ruido > 0) arrancarRuido(); } }

/* para grabar un video con la música: una salida más del mismo master */
let _salida = null;
export function pistaParaGrabar() {
  asegurar();
  if (!_salida) { _salida = ctx.createMediaStreamDestination(); master.connect(_salida); }
  return _salida.stream;
}

/* la campana: suena aunque la mezcla esté apagada */
export async function campana(tipo = 'fin') {
  try {
    asegurar(); if (ctx.state !== 'running') await ctx.resume();
    if (!encendido) master.gain.setTargetAtTime(0.9, ahora(), 0.01);
    const notas = tipo === 'pausa' ? [76, 72] : [72, 76, 79];
    notas.forEach((n, i) => {
      const t = ahora() + 0.05 + i * 0.32, f = hz(n);
      [[1, 0.22, 2.4], [2.76, 0.06, 1.2], [5.4, 0.025, 0.6]].forEach(([r, a, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f * r; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(master); o.start(t); o.stop(t + d + 0.05);
      });
    });
    if (!encendido) setTimeout(() => { if (!encendido) master.gain.setTargetAtTime(0, ahora(), 0.3); }, 3200);
  } catch { /* sin audio: no pasa nada */ }
}
