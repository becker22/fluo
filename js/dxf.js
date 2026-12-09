/* Un visor de planos DXF propio: lee el archivo en el navegador (nada se sube), dibuja por capas, mueve, acerca y mide.
   DXF es el formato de intercambio de AutoCAD; un DWG se pasa a DXF con «Guardar como» o se abre en el Autodesk Viewer. */

const ACI = ['#F1F0F8', '#FF5A5A', '#FFE14D', '#4CD69A', '#4DD8FF', '#6E94FF', '#FF6BDC', '#F1F0F8', '#8C8CA6', '#C4C4D6'];
const colorACI = i => { i = Math.abs(i | 0); if (i < ACI.length) return ACI[i]; if (i >= 250) return `hsl(0 0% ${30 + (i - 250) * 12}%)`; return `hsl(${((i - 10) / 240) * 360} 85% 62%)`; };
const UNIDADES = { 1: 'in', 2: 'ft', 4: 'mm', 5: 'cm', 6: 'm', 14: 'dm' };

/* ── lectura ── */
export function leerDXF(texto) {
  const l = texto.split(/\r?\n/), P = [];
  for (let i = 0; i + 1 < l.length; i += 2) { const c = parseInt(l[i], 10); if (!Number.isNaN(c)) P.push([c, l[i + 1].replace(/^\s+|\s+$/g, '')]); }
  const capas = {}, bloques = {}, crudas = [];
  let unidades = 0, i = 0;
  const leerEntidades = (hasta) => {   // agrupa pares en entidades hasta ENDSEC o ENDBLK
    const out = []; let act = null;
    while (i < P.length) {
      const [c, v] = P[i];
      if (c === 0) { if (v === hasta || v === 'ENDSEC') break; act = { tipo: v, g: [] }; out.push(act); }
      else if (act) act.g.push([c, v]);
      i++;
    }
    return out;
  };
  while (i < P.length) {
    if (P[i][0] === 0 && P[i][1] === 'SECTION') {
      const nombre = P[i + 1][1]; i += 2;
      if (nombre === 'HEADER') {
        while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) { if (P[i][0] === 9 && P[i][1] === '$INSUNITS') unidades = +P[i + 1][1]; i++; }
      } else if (nombre === 'TABLES') {
        while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) {
          if (P[i][0] === 0 && P[i][1] === 'LAYER') {
            let n = '', col = 7, j = i + 1;
            for (; j < P.length && P[j][0] !== 0; j++) { if (P[j][0] === 2) n = P[j][1]; if (P[j][0] === 62) col = +P[j][1]; }
            if (n) capas[n] = { color: colorACI(col), visible: col >= 0 };
            i = j; continue;
          }
          i++;
        }
      } else if (nombre === 'BLOCKS') {
        while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) {
          if (P[i][0] === 0 && P[i][1] === 'BLOCK') {
            let n = '', bx = 0, by = 0; i++;
            for (; i < P.length && P[i][0] !== 0; i++) { if (P[i][0] === 2) n = P[i][1]; if (P[i][0] === 10) bx = +P[i][1]; if (P[i][0] === 20) by = +P[i][1]; }
            bloques[n] = { bx, by, ents: leerEntidades('ENDBLK') };
            continue;
          }
          i++;
        }
      } else if (nombre === 'ENTITIES') { crudas.push(...leerEntidades('ENDSEC')); }
    }
    i++;
  }
  const prims = [];
  convertir(crudas, bloques, prims, x => x, 0, '0');
  for (const p of prims) if (!capas[p.capa]) capas[p.capa] = { color: '#F1F0F8', visible: true };
  return { capas, prims, unidades: UNIDADES[unidades] || '', vertices: vertices(prims) };
}

const num = (g, c, d = 0) => { const x = g.find(p => p[0] === c); return x ? +x[1] : d; };
const str = (g, c, d = '') => { const x = g.find(p => p[0] === c); return x ? x[1] : d; };
const todos = (g, c) => g.filter(p => p[0] === c).map(p => +p[1]);

function arco(cx, cy, r, a1, a2, paso = 6) {   // grados, antihorario
  let d = a2 - a1; while (d <= 0) d += 360;
  const n = Math.max(4, Math.ceil(d / paso)), pts = [];
  for (let k = 0; k <= n; k++) { const a = (a1 + d * k / n) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return pts;
}
function conBulge(vs, cerrada) {   // vértices [x,y,bulge] a puntos, con los arcos dibujados
  const out = []; const n = vs.length;
  for (let k = 0; k < n; k++) {
    const [x1, y1, b] = vs[k]; out.push([x1, y1]);
    if (!b || (k === n - 1 && !cerrada)) continue;
    const [x2, y2] = vs[(k + 1) % n], th = 4 * Math.atan(b), ch = Math.hypot(x2 - x1, y2 - y1);
    if (!ch) continue;
    const r = ch / (2 * Math.sin(th / 2)), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, h = r * Math.cos(th / 2);
    const ux = -(y2 - y1) / ch, uy = (x2 - x1) / ch, cx = mx + ux * h, cy = my + uy * h;
    const a1 = Math.atan2(y1 - cy, x1 - cx), seg = Math.max(4, Math.ceil(Math.abs(th) * 180 / Math.PI / 6));
    for (let s = 1; s < seg; s++) { const a = a1 + th * s / seg; out.push([cx + Math.abs(r) * Math.cos(a), cy + Math.abs(r) * Math.sin(a)]); }
  }
  if (cerrada && n) out.push([vs[0][0], vs[0][1]]);
  return out;
}
const mtexto = s => s.replace(/\\P/g, '\n').replace(/\\[A-Za-z][^;\\]*;/g, '').replace(/[{}]/g, '').replace(/\\~/g, ' ');

function convertir(crudas, bloques, out, T, prof, capaPadre) {
  for (let k = 0; k < crudas.length; k++) {
    const e = crudas[k], g = e.g; let capa = str(g, 8, capaPadre); if (capa === '0' && capaPadre !== '0') capa = capaPadre;
    const col = num(g, 62, 256), color = col === 256 || col === 0 ? null : colorACI(col);
    const linea = pts => out.push({ t: 'p', capa, color, pts: pts.map(T) });
    switch (e.tipo) {
      case 'LINE': linea([[num(g, 10), num(g, 20)], [num(g, 11), num(g, 21)]]); break;
      case 'LWPOLYLINE': {
        const vs = []; let v = null;
        for (const [c, val] of g) { if (c === 10) { v = [+val, 0, 0]; vs.push(v); } else if (c === 20 && v) v[1] = +val; else if (c === 42 && v) v[2] = +val; }
        linea(conBulge(vs, num(g, 70) & 1)); break;
      }
      case 'POLYLINE': {
        const vs = []; let j = k + 1;
        for (; j < crudas.length && crudas[j].tipo !== 'SEQEND'; j++) if (crudas[j].tipo === 'VERTEX') vs.push([num(crudas[j].g, 10), num(crudas[j].g, 20), num(crudas[j].g, 42)]);
        linea(conBulge(vs, num(g, 70) & 1)); k = j; break;
      }
      case 'CIRCLE': linea(arco(num(g, 10), num(g, 20), num(g, 40), 0, 360)); break;
      case 'ARC': linea(arco(num(g, 10), num(g, 20), num(g, 40), num(g, 50), num(g, 51))); break;
      case 'ELLIPSE': {
        const cx = num(g, 10), cy = num(g, 20), mx = num(g, 11), my = num(g, 21), ra = num(g, 40, 1);
        let t1 = num(g, 41, 0), t2 = num(g, 42, Math.PI * 2); if (t2 <= t1) t2 += Math.PI * 2;
        const a = Math.hypot(mx, my), rot = Math.atan2(my, mx), b = a * ra, pts = [];
        for (let s = 0; s <= 72; s++) { const t = t1 + (t2 - t1) * s / 72, x = a * Math.cos(t), y = b * Math.sin(t); pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); }
        linea(pts); break;
      }
      case 'SPLINE': {
        const fx = todos(g, 11), fy = todos(g, 21), cx = todos(g, 10), cy = todos(g, 20);
        const xs = fx.length > 1 ? fx : cx, ys = fx.length > 1 ? fy : cy, pts = [];
        if (xs.length < 2) break;
        pts.push([xs[0], ys[0]]);   // suavizado por puntos medios: alcanza para ver la forma
        for (let s = 1; s < xs.length - 1; s++) for (let q = 0; q <= 6; q++) {
          const t = q / 6, ax = (xs[s - 1] + xs[s]) / 2, ay = (ys[s - 1] + ys[s]) / 2, bx = (xs[s] + xs[s + 1]) / 2, by = (ys[s] + ys[s + 1]) / 2;
          pts.push([(1 - t) ** 2 * ax + 2 * (1 - t) * t * xs[s] + t * t * bx, (1 - t) ** 2 * ay + 2 * (1 - t) * t * ys[s] + t * t * by]);
        }
        pts.push([xs.at(-1), ys.at(-1)]); linea(pts); break;
      }
      case 'SOLID': case '3DFACE': case 'TRACE': {
        const p = [[num(g, 10), num(g, 20)], [num(g, 11), num(g, 21)], [num(g, 13, num(g, 12)), num(g, 23, num(g, 22))], [num(g, 12), num(g, 22)]];
        linea([...p, p[0]]); break;
      }
      case 'POINT': { const x = num(g, 10), y = num(g, 20), d = 0.05; linea([[x - d, y], [x + d, y]]); linea([[x, y - d], [x, y + d]]); break; }
      case 'TEXT': case 'MTEXT': case 'ATTRIB': {
        let txt = e.tipo === 'MTEXT' ? mtexto(g.filter(p => p[0] === 3).map(p => p[1]).join('') + str(g, 1)) : str(g, 1);
        if (!txt) break;
        const [x, y] = T([num(g, 10), num(g, 20)]), [x2, y2] = T([num(g, 10), num(g, 20) + num(g, 40, 1)]);
        out.push({ t: 't', capa, color, x, y, h: Math.hypot(x2 - x, y2 - y), rot: num(g, 50) * Math.PI / 180, txt });
        break;
      }
      case 'INSERT': case 'DIMENSION': {
        const b = bloques[str(g, 2)]; if (!b || prof > 5) break;
        if (e.tipo === 'DIMENSION') { convertir(b.ents, bloques, out, T, prof + 1, capa); break; }
        const ix = num(g, 10), iy = num(g, 20), sx = num(g, 41, 1), sy = num(g, 42, 1), r = num(g, 50) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
        const filas = num(g, 71, 1), cols = num(g, 70, 1), df = num(g, 45), dc = num(g, 44);
        for (let fi = 0; fi < Math.min(filas, 50); fi++) for (let co = 0; co < Math.min(cols, 50); co++) {
          const T2 = ([x, y]) => { const lx = (x - b.bx) * sx + co * dc, ly = (y - b.by) * sy + fi * df; return T([ix + lx * c - ly * s, iy + lx * s + ly * c]); };
          convertir(b.ents, bloques, out, T2, prof + 1, capa);
        }
        break;
      }
    }
  }
}
function vertices(prims) { const v = []; for (const p of prims) if (p.t === 'p') for (const q of p.pts) v.push(q); return v.length > 60000 ? v.filter((_, i) => i % Math.ceil(v.length / 60000) === 0) : v; }

/* ── el visor ── */
export function visor(lienzo, { alMedir } = {}) {
  const ctx = lienzo.getContext('2d');
  let doc = null, vista = { cx: 0, cy: 0, s: 1 }, midiendo = false, medida = [], cursor = null;
  const dpr = () => devicePixelRatio || 1;
  const medir = () => { lienzo.width = lienzo.clientWidth * dpr(); lienzo.height = lienzo.clientHeight * dpr(); dibujar(); };
  const aPant = ([x, y]) => [(x - vista.cx) * vista.s + lienzo.width / 2, lienzo.height / 2 - (y - vista.cy) * vista.s];
  const aMundo = (px, py) => [(px - lienzo.width / 2) / vista.s + vista.cx, (lienzo.height / 2 - py) / vista.s + vista.cy];

  function encajar() {
    if (!doc || !doc.vertices.length) return;
    const xs = doc.vertices.map(v => v[0]).sort((a, b) => a - b), ys = doc.vertices.map(v => v[1]).sort((a, b) => a - b);
    const q = a => [a[Math.floor(a.length * 0.002)], a[Math.ceil(a.length * 0.998) - 1]];   // sin puntos perdidos lejos
    const [x0, x1] = q(xs), [y0, y1] = q(ys);
    vista.cx = (x0 + x1) / 2; vista.cy = (y0 + y1) / 2;
    vista.s = Math.min(lienzo.width / ((x1 - x0) || 1), lienzo.height / ((y1 - y0) || 1)) * 0.9;
    dibujar();
  }
  function dibujar() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0E1B33'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    // grilla de fondo, como el papel de un tablero
    ctx.strokeStyle = 'rgba(120,160,255,.08)'; ctx.lineWidth = 1;
    const paso = 40 * dpr(); ctx.beginPath();
    for (let x = 0; x < lienzo.width; x += paso) { ctx.moveTo(x, 0); ctx.lineTo(x, lienzo.height); }
    for (let y = 0; y < lienzo.height; y += paso) { ctx.moveTo(0, y); ctx.lineTo(lienzo.width, y); }
    ctx.stroke();
    if (!doc) return;
    ctx.lineWidth = 1.2 * dpr(); ctx.lineJoin = 'round';
    for (const p of doc.prims) {
      const capa = doc.capas[p.capa]; if (!capa.visible) continue;
      const col = p.color || capa.color;
      if (p.t === 'p') {
        ctx.strokeStyle = col; ctx.beginPath();
        p.pts.forEach((q, i) => { const [x, y] = aPant(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
      } else {
        const tam = p.h * vista.s; if (tam < 3) continue;
        const [x, y] = aPant([p.x, p.y]); ctx.save(); ctx.translate(x, y); ctx.rotate(-p.rot);
        ctx.fillStyle = col; ctx.font = `${tam}px Figtree, system-ui, sans-serif`;
        p.txt.split('\n').forEach((ln, i) => ctx.fillText(ln, 0, i * tam * 1.25)); ctx.restore();
      }
    }
    if (medida.length) {
      const a = aPant(medida[0]), b = medida[1] ? aPant(medida[1]) : cursor;
      ctx.strokeStyle = '#FFE14D'; ctx.lineWidth = 2 * dpr(); ctx.setLineDash([6 * dpr(), 4 * dpr()]);
      if (b) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
      ctx.setLineDash([]); ctx.fillStyle = '#FFE14D';
      [a, b].filter(Boolean).forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 4 * dpr(), 0, 7); ctx.fill(); });
    }
  }
  function enganchar(px, py) {   // se pega al vértice más cercano si está a menos de 12 px
    const [mx, my] = aMundo(px, py); let mejor = null, d = 12 * dpr() / vista.s;
    for (const v of doc?.vertices || []) { const dd = Math.hypot(v[0] - mx, v[1] - my); if (dd < d) { d = dd; mejor = v; } }
    return mejor || [mx, my];
  }

  // arrastrar, ruedita y pellizco
  const punteros = new Map(); let ultimo = null, dist0 = 0, movio = false;
  const xy = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left) * dpr(), (e.clientY - r.top) * dpr()]; };
  lienzo.addEventListener('pointerdown', e => { lienzo.setPointerCapture(e.pointerId); punteros.set(e.pointerId, xy(e)); ultimo = xy(e); movio = false;
    if (punteros.size === 2) { const [a, b] = [...punteros.values()]; dist0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  lienzo.addEventListener('pointermove', e => {
    const p = xy(e);
    if (midiendo && medida.length === 1) { cursor = aPant(enganchar(...p)); dibujar(); }
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, p);
    if (punteros.size === 2) {
      const [a, b] = [...punteros.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (dist0) zoom(d / dist0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); dist0 = d; movio = true; return;
    }
    const dx = p[0] - ultimo[0], dy = p[1] - ultimo[1];
    if (Math.abs(dx) + Math.abs(dy) > 2) movio = true;
    vista.cx -= dx / vista.s; vista.cy += dy / vista.s; ultimo = p; dibujar();
  });
  const soltar = e => {
    punteros.delete(e.pointerId); dist0 = 0;
    if (!movio && midiendo && doc) {
      const p = enganchar(...xy(e));
      medida = medida.length >= 2 || !medida.length ? [p] : [medida[0], p];
      if (medida.length === 2) alMedir?.(Math.hypot(medida[1][0] - medida[0][0], medida[1][1] - medida[0][1]), medida[1][0] - medida[0][0], medida[1][1] - medida[0][1], doc.unidades);
      dibujar();
    }
  };
  lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
  function zoom(f, px, py) { const [mx, my] = aMundo(px, py); vista.s *= f; const [nx, ny] = aMundo(px, py); vista.cx += mx - nx; vista.cy += my - ny; dibujar(); }
  lienzo.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, ...xy(e)); }, { passive: false });
  lienzo.addEventListener('dblclick', encajar);
  new ResizeObserver(medir).observe(lienzo);

  return {
    cargar(texto) { doc = leerDXF(texto); medida = []; medir(); encajar(); return doc; },
    encajar, dibujar, zoom: f => zoom(f, lienzo.width / 2, lienzo.height / 2),
    medir(si) { midiendo = si; medida = []; cursor = null; lienzo.classList.toggle('midiendo', si); dibujar(); },
    capa(n, vis) { if (doc?.capas[n]) { doc.capas[n].visible = vis; dibujar(); } },
    png() { return lienzo.toDataURL('image/png'); },
    get doc() { return doc; },
  };
}

/* un plano de ejemplo: un departamento de dos ambientes, en metros */
export function ejemploDXF() {
  const E = [];
  const ln = (x1, y1, x2, y2, c) => E.push(`0\nLINE\n8\n${c}\n10\n${x1}\n20\n${y1}\n11\n${x2}\n21\n${y2}`);
  const pl = (pts, c, cerrada = 1) => E.push(`0\nLWPOLYLINE\n8\n${c}\n90\n${pts.length}\n70\n${cerrada}\n` + pts.map(([x, y, b]) => `10\n${x}\n20\n${y}` + (b ? `\n42\n${b}` : '')).join('\n'));
  const ar = (x, y, r, a1, a2, c) => E.push(`0\nARC\n8\n${c}\n10\n${x}\n20\n${y}\n40\n${r}\n50\n${a1}\n51\n${a2}`);
  const ci = (x, y, r, c) => E.push(`0\nCIRCLE\n8\n${c}\n10\n${x}\n20\n${y}\n40\n${r}`);
  const tx = (x, y, h, t, c) => E.push(`0\nTEXT\n8\n${c}\n10\n${x}\n20\n${y}\n40\n${h}\n1\n${t}`);
  // muros exteriores de 20 cm
  pl([[0, 0], [10, 0], [10, 7], [0, 7]], 'MUROS'); pl([[0.2, 0.2], [9.8, 0.2], [9.8, 6.8], [0.2, 6.8]], 'MUROS');
  // tabique entre living y dormitorio, con vano de puerta
  ln(6, 0.2, 6, 3.2, 'MUROS'); ln(6.15, 0.2, 6.15, 3.2, 'MUROS'); ln(6, 4.1, 6, 6.8, 'MUROS'); ln(6.15, 4.1, 6.15, 6.8, 'MUROS');
  ln(6, 3.2, 6.15, 3.2, 'MUROS'); ln(6, 4.1, 6.15, 4.1, 'MUROS');
  // baño
  pl([[6.15, 4.6], [8.2, 4.6], [8.2, 6.8]], 'MUROS', 0); pl([[6.15, 4.75], [8.05, 4.75], [8.05, 6.8]], 'MUROS', 0);
  // puertas: hoja y barrido
  ln(6.15, 3.2, 7.0, 3.2, 'ABERTURAS'); ar(6.15, 3.2, 0.85, 0, 90, 'ABERTURAS');
  ln(3.0, 0.2, 3.0, 1.05, 'ABERTURAS'); ar(3.0, 0.2, 0.85, 0, 90, 'ABERTURAS');
  ln(8.05, 5.1, 7.4, 5.1, 'ABERTURAS'); ar(8.05, 5.1, 0.65, 90, 180, 'ABERTURAS');
  // ventanas: doble línea en el muro
  for (const [x1, x2] of [[1, 2.6], [7, 8.8]]) { ln(x1, 6.85, x2, 6.85, 'ABERTURAS'); ln(x1, 6.95, x2, 6.95, 'ABERTURAS'); }
  ln(9.85, 1, 9.85, 2.6, 'ABERTURAS'); ln(9.95, 1, 9.95, 2.6, 'ABERTURAS');
  // mobiliario
  pl([[7, 0.6], [8.6, 0.6], [8.6, 2.6], [7, 2.6]], 'MOBILIARIO'); pl([[7, 2.2], [8.6, 2.2]], 'MOBILIARIO', 0);
  ci(2.2, 4.4, 0.6, 'MOBILIARIO'); for (const [x, y] of [[2.2, 5.3], [2.2, 3.5], [1.3, 4.4], [3.1, 4.4]]) ci(x, y, 0.2, 'MOBILIARIO');
  pl([[0.4, 0.5], [2.4, 0.5], [2.4, 1.4], [0.4, 1.4]], 'MOBILIARIO'); pl([[4.2, 6.2], [5.8, 6.2], [5.8, 6.7], [4.2, 6.7]], 'MOBILIARIO');
  ci(7.2, 6.2, 0.25, 'MOBILIARIO'); pl([[8.5, 6.1], [9.6, 6.1], [9.6, 6.6], [8.5, 6.6]], 'MOBILIARIO');
  // cotas
  ln(0, -0.6, 10, -0.6, 'COTAS'); ln(0, -0.4, 0, -0.8, 'COTAS'); ln(10, -0.4, 10, -0.8, 'COTAS'); tx(4.6, -0.5, 0.22, '10,00', 'COTAS');
  ln(10.6, 0, 10.6, 7, 'COTAS'); ln(10.4, 0, 10.8, 0, 'COTAS'); ln(10.4, 7, 10.8, 7, 'COTAS'); tx(10.7, 3.3, 0.22, '7,00', 'COTAS');
  // nombres
  tx(1.6, 2.6, 0.32, 'LIVING COMEDOR', 'TEXTO'); tx(7.0, 3.6, 0.28, 'DORMITORIO', 'TEXTO'); tx(8.4, 5.4, 0.24, 'BAÑO', 'TEXTO'); tx(3.6, 5.6, 0.26, 'COCINA', 'TEXTO');
  const capas = [['MUROS', 7], ['ABERTURAS', 4], ['MOBILIARIO', 8], ['COTAS', 3], ['TEXTO', 2]];
  return `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n6\n0\nENDSEC\n0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n` +
    capas.map(([n, c]) => `0\nLAYER\n2\n${n}\n70\n0\n62\n${c}\n6\nCONTINUOUS`).join('\n') +
    `\n0\nENDTAB\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${E.join('\n')}\n0\nENDSEC\n0\nEOF\n`;
}
