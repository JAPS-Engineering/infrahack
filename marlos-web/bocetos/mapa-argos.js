/* Argos, bocetos: mapa del expediente con la geometría real de la demo de origen (datos-argos.js).
   Fija la gramática del mapa (capas, trazos, cifras, selección); la app lo dibuja igual en SVG.
   dibujarMapa(contenedor, { ver: 0 | 1 | 2, sel: 'c10' | null, caja: 'amplia' | 'camino10', etiquetas: true, rotulos: true }) */
(function () {
  const D = window.DATA, L = D.L, R = D.R, HW = R.hw;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const P = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const PP = poly => poly.map(r => P(r) + 'Z').join('');
  const fmt = n => String(n).replace('.', ',');
  const bbox = (pts, pad) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad; return [x0, y0, Math.max(...xs) + pad - x0, Math.max(...ys) + pad - y0]; };

  // tramo movido: puntos del eje que cambian entre axis0 y axis_best (índices 187 a 228, 247 m)
  const mov = L.axis0.map((p, i) => Math.hypot(p[0] - L.axis_best[i][0], p[1] - L.axis_best[i][1]));
  const i0 = Math.max(0, mov.findIndex(v => v > .5) - 2), i1 = Math.min(mov.length - 1, mov.length - [...mov].reverse().findIndex(v => v > .5) + 1);
  const tramo0 = L.axis0.slice(i0, i1 + 1), tramo1 = L.axis_best.slice(i0, i1 + 1);

  // punto más cercano del eje propuesto al bosque (B* = EIA unión Adenda), para dibujar la cota de 31,1 m
  const verts = [...L.bnp_eia, ...L.bnp_ad].flatMap(poly => poly.flat());
  let best = { d: 1e9 };
  tramo1.forEach(a => verts.forEach(v => { const d = Math.hypot(a[0] - v[0], a[1] - v[1]); if (d < best.d) best = { d, a, v }; }));
  const ux = (best.v[0] - best.a[0]) / best.d, uy = (best.v[1] - best.a[1]) / best.d;
  const cotaProp = [[best.a[0] + ux * HW, best.a[1] + uy * HW], best.v];

  window.CAJAS = {
    amplia: (() => { const [bx, by, bw, bh] = D.bounds; return [bx - 40, by - 140, bw + 80, bh + 180]; })(),
    camino10: bbox(L.axis0.slice(100, 310).concat(L.axis_best.slice(100, 310), L.ad_eia_pt), 95),
    tramo: bbox(tramo0.concat(tramo1, cotaProp, L.ad_eia_pt), 75),
    caminosEIA: bbox(L.fates.map(f => f.p).concat([L.eia_min_pt[0]], [[560, -560], [720, -380]]), 110)
  };

  window.dibujarMapa = function (cont, o) {
    o = Object.assign({ ver: 1, sel: null, caja: 'camino10', etiquetas: true }, o);
    const v = o.ver;
    cont.innerHTML = '';
    const svg = el('svg', { role: 'img', 'aria-label': o.aria || 'Mapa del proyecto', preserveAspectRatio: o.par || 'xMidYMid meet' }, cont);
    let vb = (typeof o.caja === 'string' ? window.CAJAS[o.caja] : o.caja).slice();
    // ajustar la caja a la proporción del contenedor
    const cw = cont.clientWidth || 800, ch = cont.clientHeight || 600, r = cw / ch;
    if (vb[2] / vb[3] < r) { const nw = vb[3] * r; vb[0] -= (nw - vb[2]) / 2; vb[2] = nw; } else { const nh = vb[2] / r; vb[1] -= (nh - vb[3]) / 2; vb[3] = nh; }
    if (o.desplazar) { vb[0] += vb[2] * o.desplazar[0]; vb[1] += vb[3] * o.desplazar[1]; }
    svg.setAttribute('viewBox', vb.join(' '));
    const k = cw / vb[2];               // px por metro
    const px = n => n / k;              // tamaño en pantalla a metros

    // patrones: puntos del bosque, rayado neutro de la franja
    const defs = el('defs', {}, svg);
    const pd = el('pattern', { id: 'p-bosque', width: px(7), height: px(7), patternUnits: 'userSpaceOnUse' }, defs);
    el('rect', { width: px(7), height: px(7), fill: 'var(--m-bosque-fondo)' }, pd);
    el('circle', { cx: px(3.5), cy: px(3.5), r: px(1.35), fill: 'var(--m-bosque)' }, pd);
    const pr = el('pattern', { id: 'p-franja', width: px(7), height: px(7), patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
    el('rect', { width: px(7), height: px(7), fill: 'var(--m-franja-fondo)' }, pr);
    el('line', { x1: 0, y1: 0, x2: 0, y2: px(7), stroke: 'var(--m-franja)', 'stroke-width': px(1.1) }, pr);

    el('rect', { x: vb[0] - 2000, y: vb[1] - 2000, width: vb[2] + 4000, height: vb[3] + 4000, fill: 'var(--m-fondo)' }, svg);
    const atenuar = !!o.sel;
    const g = n => el('g', { class: 'capa-' + n }, svg);
    const base = el('g', { opacity: atenuar ? .55 : 1 }, svg);
    const gb = n => el('g', { class: 'capa-' + n }, base);
    const ze = gb('zonas'), fr = gb('franja'), be = gb('bosque-eia'), ba = gb('bosque-adenda'), ca = gb('cauces'), ce = gb('caminos-eia'), cd = gb('caminos-adenda');
    const sel = g('seleccion'), med = g('medidas'), lab = g('rotulos');

    // zonas de extracción
    L.ze_eia.forEach(z => el('path', { d: PP(z), fill: 'var(--m-zona)', stroke: 'var(--linea-fuerte)', 'stroke-width': px(1), 'stroke-dasharray': `${px(5)} ${px(3)}` }, ze));
    // franja de 30 m: trazo de 60 m centrado en el borde del bosque (30 m hacia afuera); el bosque tapa la mitad interior
    const bstar = v === 0 ? L.bnp_eia : [...L.bnp_eia, ...L.bnp_ad];
    bstar.forEach(p => el('path', { d: PP(p), fill: 'url(#p-franja)', stroke: 'url(#p-franja)', 'stroke-width': 60, 'stroke-linejoin': 'round' }, fr));
    // bosque nativo de preservación
    if (v === 0) L.bnp_eia.forEach(p => el('path', { d: PP(p), fill: 'url(#p-bosque)', stroke: 'var(--m-bosque)', 'stroke-width': px(1.3) }, ba));
    else {
      L.bnp_eia.forEach(p => el('path', { d: PP(p), fill: 'var(--m-bosque-eia)', stroke: 'var(--m-bosque)', 'stroke-width': px(1.3), 'stroke-dasharray': `${px(4)} ${px(3)}` }, be));
      L.bnp_ad.forEach(p => el('path', { d: PP(p), fill: 'url(#p-bosque)', stroke: 'var(--m-bosque)', 'stroke-width': px(1.3) }, ba));
    }
    // cauces (red hídrica)
    L.streams.forEach(s => el('path', { d: P(s.pts), fill: 'none', stroke: 'var(--m-cauce)', 'stroke-width': px(1.6), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .9 }, ca));
    // caminos
    if (v === 0) {
      L.roads_eia.forEach((rd, i) => { const malo = L.roads_eia_bad.includes(L.roads_eia_ids[i]); el('path', { d: PP(rd), fill: malo ? 'var(--hallazgo)' : 'var(--m-camino)' }, malo ? sel : ce); });
    } else {
      L.fates.forEach(f => el('path', { d: PP(f.eia), fill: 'none', stroke: 'var(--tinta-3)', 'stroke-width': px(1.2), 'stroke-dasharray': `${px(5)} ${px(4)}` }, ce));
      L.axes_ad.forEach(a => a.length > 2 && el('path', { d: P(a), fill: 'none', stroke: 'var(--m-camino)', 'stroke-width': 2 * HW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, cd));
      const destino = o.sel === 'c10' ? sel : cd;
      if (o.sel === 'c10') el('path', { d: P(v === 2 ? L.axis_best : L.axis0), fill: 'none', stroke: 'var(--superficie)', 'stroke-width': 2 * HW + px(7), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, destino);
      if (v === 1) el('path', { d: P(L.axis0), fill: 'none', stroke: 'var(--m-camino)', 'stroke-width': 2 * HW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, destino);
      if (v === 2) {
        // camino 10 con el tramo propuesto: el resto del eje sólido; el tramo en contorno (obra proyectada)
        el('path', { d: P(L.axis_best.slice(0, i0 + 1)), fill: 'none', stroke: 'var(--m-camino)', 'stroke-width': 2 * HW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, destino);
        el('path', { d: P(L.axis_best.slice(i1)), fill: 'none', stroke: 'var(--m-camino)', 'stroke-width': 2 * HW, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, destino);
        el('path', { d: P(tramo0), fill: 'none', stroke: 'var(--tinta-3)', 'stroke-width': px(1.4), 'stroke-dasharray': `${px(6)} ${px(4)}` }, destino);
        el('path', { d: P(tramo1), fill: 'none', stroke: 'var(--m-propuesta)', 'stroke-width': 2 * HW, 'stroke-linejoin': 'round' }, destino);
        el('path', { d: P(tramo1), fill: 'none', stroke: 'var(--m-propuesta-interior)', 'stroke-width': 2 * HW - px(5), 'stroke-linejoin': 'round' }, destino);
        el('path', { d: P(tramo1), fill: 'none', stroke: 'var(--m-propuesta)', 'stroke-width': px(1.2), 'stroke-dasharray': `${px(2)} ${px(4)}`, 'stroke-linecap': 'round' }, destino);
        // vértices de control movidos
        [1, 2].forEach(j => { const a = L.ctrl_pts[j], b = L.ctrl_best[j];
          el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'var(--tinta-2)', 'stroke-width': px(1.3) }, med);
          el('circle', { cx: a[0], cy: a[1], r: px(3.2), fill: 'var(--m-fondo)', stroke: 'var(--tinta-2)', 'stroke-width': px(1.3) }, med);
          el('circle', { cx: b[0], cy: b[1], r: px(3.6), fill: 'var(--m-propuesta)' }, med); });
      }
    }

    // cotas
    const texto = (x, y, t, o2) => { o2 = Object.assign({ tam: 12, peso: 600, color: 'var(--tinta)', ancla: 'start' }, o2);
      const e = el('text', { x, y, 'font-size': px(o2.tam), 'font-weight': o2.peso, fill: o2.color, 'text-anchor': o2.ancla, stroke: 'var(--m-fondo)', 'stroke-width': px(4), 'stroke-linejoin': 'round', 'paint-order': 'stroke', 'font-family': 'Source Sans 3, system-ui, sans-serif' }, lab);
      e.textContent = t; return e; };
    const cota = (a, b, color, grosor) => { el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: color, 'stroke-width': px(grosor || 2) }, med);
      [a, b].forEach(p => el('circle', { cx: p[0], cy: p[1], r: px(3.2), fill: color }, med)); };

    if (!o.etiquetas) return { svg, k, vb };
    if (v === 0) {
      const q = L.eia_min_pt[0];
      el('circle', { cx: q[0], cy: q[1], r: px(5), fill: 'none', stroke: 'var(--hallazgo)', 'stroke-width': px(2.2) }, med);
      texto(q[0] + px(10), q[1] - px(8), '0,1 m', { tam: 15, peso: 700, color: 'var(--hallazgo)' });
      texto(q[0] + px(10), q[1] + px(8), 'caminos B, C y D a C290', { tam: 12, peso: 500, color: 'var(--tinta-2)' });
      L.fates.forEach(f => texto(f.lab[0] + px(8), f.lab[1] - px(8), 'Camino ' + f.letter, { tam: 12.5, peso: 700, color: 'var(--tinta)' }));
      const a = L.fates[0]; texto(a.lab[0] + px(8), a.lab[1] + px(8), '15,9 m a C290', { tam: 12.5, peso: 700, color: 'var(--hallazgo)' });
    }
    if (v === 1) {
      const [a, b] = L.ad_eia_pt;
      cota(a, b, 'var(--hallazgo)', 2.2);
      texto(b[0] + px(12), b[1] - px(2), '14,1 m', { tam: o.compacto ? 15 : 17, peso: 700, color: 'var(--hallazgo)' });
      texto(b[0] + px(12), b[1] + px(14), 'al rodal C159 del EIA; exige 30 m', { tam: 12, peso: 600, color: 'var(--tinta-2)' });
      const c = L.axis0[o.compacto ? 160 : 150]; texto(c[0] - px(14), c[1] - px(20), 'Camino 10, Adenda 1', { tam: 12.5, peso: 700, ancla: 'end' });
      if (!o.compacto) {
        texto(b[0] + px(44), b[1] + px(76), 'C159: 4,42 ha en el EIA', { tam: 12, peso: 600, color: 'var(--m-bosque)' });
        texto(b[0] + px(44), b[1] + px(92), 'redibujado a 3,62 ha (C156)', { tam: 12, peso: 600, color: 'var(--m-bosque)' });
      }
    }
    if (v === 2) {
      cota(cotaProp[0], cotaProp[1], 'var(--verificada)', 2.2);
      const b = cotaProp[1];
      texto(b[0] + px(12), b[1] - px(2), '31,1 m', { tam: o.compacto ? 15 : 17, peso: 700, color: 'var(--verificada)' });
      texto(b[0] + px(12), b[1] + px(14), 'cumple 30 m contra B*', { tam: 12, peso: 600, color: 'var(--tinta-2)' });
      const m = L.ctrl_best[1]; texto(m[0] - px(26), m[1] - px(22), 'mueve 17,4 m', { tam: 12.5, peso: 700, color: 'var(--tinta)', ancla: 'end' });
      if (!o.minimo) { const t = tramo1[Math.floor(tramo1.length * .85)]; texto(t[0] + px(24), t[1] + px(14), 'tramo de 247 m', { tam: 12, peso: 600, color: 'var(--tinta-2)' }); }
    }
    return { svg, k, vb };
  };
})();
