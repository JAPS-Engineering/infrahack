/* Dibujo estático del grafo para los bocetos. En la app real esto es force-graph 1.43 en canvas;
   aquí se usa SVG con posiciones precalculadas (datos-grafo.js) para fijar la gramática visual. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function color(c) { return c.startsWith('var(') ? css(c.slice(4, -1)) : c; }

  window.dibujarGrafo = function (contenedor, o) {
    o = Object.assign({ enlaces: 93, nuevosEnlaces: [], nuevosDocs: [], agentes: [], destello: null, resaltado: null,
      atenuar: false, etiquetas: 'capitulos', vb: '20 60 760 780', ocultarSinEnlace: false, fantasma: false }, o || {});
    const G = window.GRAFO, D = window.DOC || {};
    const id = (k) => (D[k] ? D[k].id : k);
    const N = {}; G.nodes.forEach((n) => (N[n.id] = n));
    const svg = el('svg', { viewBox: o.vb, preserveAspectRatio: o.par || 'xMidYMid meet', role: 'img', 'aria-label': o.aria || 'Grafo de documentos del EIA' });
    contenedor.appendChild(svg);
    const tinta = css('--tinta'), tinta3 = css('--tinta-3'), linea = css('--linea'), lf = css('--linea-fuerte');
    const falt = css('--faltante'), hall = css('--hallazgo'), lienzo = css('--lienzo'), sup = css('--superficie');

    const capas = { aristas: el('g', {}, svg), lectura: el('g', {}, svg), nodos: el('g', {}, svg), etiquetas: el('g', {}, svg), agentes: el('g', {}, svg) };
    const resaltado = o.resaltado ? id(o.resaltado) : null;
    const vecinos = new Set();
    const links = G.links.slice(0, o.enlaces);
    if (resaltado) links.forEach((l) => { if (l.de === resaltado) vecinos.add(l.a); if (l.a === resaltado) vecinos.add(l.de); });
    const conEnlace = new Set(); links.forEach((l) => { conEnlace.add(l.de); conEnlace.add(l.a); });

    // aristas
    links.forEach((l, i) => {
      const a = N[l.de], b = N[l.a];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const x1 = a.x + dx / d * (a.r + 2), y1 = a.y + dy / d * (a.r + 2), x2 = b.x - dx / d * (b.r + 3), y2 = b.y - dy / d * (b.r + 3);
      const esNuevo = o.nuevosEnlaces.includes(i);
      const tocaRes = resaltado && (l.de === resaltado || l.a === resaltado);
      let op = o.atenuar && !tocaRes ? 0.18 : 1;
      if (o.fantasma) op = 0.35;
      if (o.aristasTenues && !esNuevo) op *= 0.5;
      const g = el('g', { opacity: op }, capas.aristas);
      if (l.verbo === 'parte_de') {
        el('line', { x1, y1, x2, y2, stroke: tinta3, 'stroke-width': 1.1 }, g);
      } else if (l.verbo === 'trata_tema') {
        const mx = (x1 + x2) / 2 - dy / d * 26, my = (y1 + y2) / 2 + dx / d * 26;
        el('path', { d: `M${x1},${y1} Q${mx},${my} ${x2},${y2}`, fill: 'none', stroke: lf, 'stroke-width': 1.2, 'stroke-dasharray': '1 4', 'stroke-linecap': 'round' }, g);
      } else if (l.verbo === 'pas') {
        el('line', { x1, y1, x2, y2, stroke: tinta, 'stroke-width': 3 }, g);
        el('line', { x1, y1, x2, y2, stroke: lienzo, 'stroke-width': 1 }, g);
      } else { // remite_a
        const aFalt = b.tipo === 'faltante';
        el('line', { x1, y1, x2, y2, stroke: aFalt ? falt : (tocaRes ? tinta : lf), 'stroke-width': tocaRes ? 1.6 : 1, 'stroke-dasharray': aFalt ? '4 3' : '', opacity: aFalt ? 0.5 : 0.55 }, g);
        el('circle', { cx: x2, cy: y2, r: 1.9, fill: aFalt ? falt : (tocaRes ? tinta : lf) }, g);
      }
      if (esNuevo) {
        el('line', { x1, y1, x2, y2, stroke: css('--tinta-2'), 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-dasharray': `${d * 0.62} ${d}` }, g);
        el('circle', { cx: x1 + (x2 - x1) * 0.62, cy: y1 + (y2 - y1) * 0.62, r: 3, fill: tinta }, g);
      }
    });

    // nodos
    G.nodes.forEach((n) => {
      if (o.ocultarSinEnlace && !conEnlace.has(n.id) && n.tipo !== 'capitulo') return;
      const esRes = n.id === resaltado, esVec = vecinos.has(n.id);
      let op = o.atenuar && !esRes && !esVec ? 0.28 : 1;
      if (o.fantasma) op = 0.4;
      const g = el('g', { transform: `translate(${n.x},${n.y})`, opacity: op }, capas.nodos);
      const r = n.r;
      if (n.tipo === 'capitulo') {
        el('circle', { r, fill: tinta }, g);
        const t = el('text', { 'text-anchor': 'middle', dy: '0.35em', fill: lienzo, 'font-size': Math.max(10, r * 0.72), 'font-weight': 700, 'font-family': 'Source Sans 3, sans-serif' }, g);
        t.textContent = n.cap;
      } else if (n.tipo === 'anexo') {
        el('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, rx: 2.5, fill: sup, stroke: tinta, 'stroke-width': 1.6 }, g);
        if (!n.label.startsWith('Portada')) el('line', { x1: -r * 0.5, x2: r * 0.5, y1: -r * 0.25, y2: -r * 0.25, stroke: tinta3, 'stroke-width': 1 }, g),
          el('line', { x1: -r * 0.5, x2: r * 0.3, y1: r * 0.2, y2: r * 0.2, stroke: tinta3, 'stroke-width': 1 }, g);
      } else if (n.tipo === 'apendice') {
        el('rect', { x: -r, y: -r, width: 2 * r, height: 2 * r, rx: 1.5, fill: tinta3 }, g);
      } else if (n.tipo === 'faltante') {
        el('circle', { r, fill: css('--faltante-suave'), stroke: falt, 'stroke-width': 1.5, 'stroke-dasharray': '3 2.4' }, g);
        const t = el('text', { 'text-anchor': 'middle', dy: '0.36em', fill: falt, 'font-size': 10, 'font-weight': 700, 'font-family': 'Source Sans 3, sans-serif' }, g);
        t.textContent = '?';
      } else { // documento suelto
        el('circle', { r, fill: sup, stroke: tinta, 'stroke-width': 1.4 }, g);
      }
      if (o.nuevosDocs.includes(n.id)) {
        el('circle', { r: r + 6, fill: 'none', stroke: tinta, 'stroke-width': 1.2, opacity: 0.55 }, g);
        el('circle', { r: r + 12, fill: 'none', stroke: tinta, 'stroke-width': 0.8, opacity: 0.22 }, g);
      }
      if (esRes) {
        el('circle', { r: r + 7, fill: 'none', stroke: tinta, 'stroke-width': 2.2 }, g);
      }
      // etiqueta
      const mostrar = o.etiquetas === 'todas' ? n.tipo !== 'documento' && !n.label.startsWith('Portada') && n.tipo !== 'apendice'
        : o.etiquetas === 'capitulos' ? n.tipo === 'capitulo' : false;
      const forzada = (o.etiquetasExtra || []).map(id).includes(n.id);
      if ((mostrar || forzada || esRes) && op > 0.5) {
        const txt = n.tipo === 'faltante' ? n.label + ' falta' : n.label;
        const izq = n.x > (o.flipX || 700);
        const lx = izq ? n.x - r - 6 : n.x + r + 6, ly = n.y + 4;
        const t = el('text', { x: lx, y: ly, 'text-anchor': izq ? 'end' : 'start', 'font-size': n.tipo === 'capitulo' ? 12.5 : 11, 'font-weight': n.tipo === 'capitulo' ? 600 : 500,
          fill: n.tipo === 'faltante' ? falt : css('--tinta-2'), 'font-family': 'Source Sans 3, sans-serif',
          'paint-order': 'stroke', stroke: lienzo, 'stroke-width': 4, 'stroke-linejoin': 'round' }, capas.etiquetas);
        t.textContent = txt;
      }
    });

    // destello en el documento donde se acaba de encontrar un problema
    if (o.destello) {
      const n = N[id(o.destello)];
      const g = el('g', { transform: `translate(${n.x},${n.y})` }, capas.agentes);
      el('circle', { r: n.r + 5, fill: 'none', stroke: hall, 'stroke-width': 3 }, g);
      el('circle', { r: n.r + 13, fill: 'none', stroke: hall, 'stroke-width': 1.6, opacity: 0.5 }, g);
      el('circle', { r: n.r + 22, fill: 'none', stroke: hall, 'stroke-width': 1, opacity: 0.22 }, g);
    }

    // burbujas de agentes y líneas de lectura
    const porDoc = {};
    o.agentes.forEach((a) => { const k = id(a.doc); (porDoc[k] = porDoc[k] || []).push(a); });
    const cx = 400, cy = 430;
    Object.keys(porDoc).forEach((k) => {
      const n = N[k]; const lista = porDoc[k];
      let base = Math.atan2(n.y - cy, n.x - cx);
      if (o.angulos && o.angulos[k] != null) base = o.angulos[k];
      else {
        // busca el ángulo con más aire alrededor de la burbuja
        let mejor = -1e9; const b0 = base;
        for (let s = 0; s < 24; s++) {
          const a = s / 24 * Math.PI * 2, d = n.r + 50;
          const bx = n.x + Math.cos(a) * d, by = n.y + Math.sin(a) * d;
          let m = 1e9; G.nodes.forEach((q) => { if (q.id !== k) m = Math.min(m, Math.hypot(q.x - bx, q.y - by) - q.r); });
          const pen = Math.min(m, 70) - Math.abs(Math.atan2(Math.sin(a - b0), Math.cos(a - b0))) * 4 - (by < 90 ? 60 : 0);
          if (pen > mejor) { mejor = pen; base = a; }
        }
      }
      lista.forEach((a, i) => {
        const ang = base + (i - (lista.length - 1) / 2) * 0.95;
        const dist = n.r + 50;
        const bx = n.x + Math.cos(ang) * dist, by = n.y + Math.sin(ang) * dist;
        const col = color(window.ORG[a.org].c);
        const dx = n.x - bx, dy = n.y - by, d = Math.hypot(dx, dy);
        const R = 19;
        const x1 = bx + dx / d * (R + 2), y1 = by + dy / d * (R + 2), x2 = n.x - dx / d * (n.r + 3), y2 = n.y - dy / d * (n.r + 3);
        el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 2, 'stroke-linecap': 'round' }, capas.lectura);
        // partículas: del documento hacia la burbuja
        [0.22, 0.5, 0.78].forEach((t, j) => el('circle', { cx: x2 + (x1 - x2) * t, cy: y2 + (y1 - y2) * t, r: 2.6 - j * 0.3, fill: col, stroke: lienzo, 'stroke-width': 1 }, capas.lectura));
        const g = el('g', { transform: `translate(${bx},${by})` }, capas.agentes);
        el('circle', { r: R + 5, fill: 'none', stroke: col, 'stroke-width': 1.3, 'stroke-dasharray': '5 4', opacity: 0.7 }, g);
        el('circle', { r: R, fill: col, stroke: css('--anillo-burbuja'), 'stroke-width': 2 }, g);
        const lab = window.ORG[a.org].b;
        const t = el('text', { 'text-anchor': 'middle', dy: '0.35em', fill: '#fff', 'font-size': lab.length > 4 ? 9.5 : 11.5, 'font-weight': 700, 'font-family': 'Source Sans 3, sans-serif' }, g);
        t.textContent = lab;
        if (a.pag) {
          const right = Math.cos(ang) >= -0.2;
          const tt = el('text', { x: right ? R + 9 : -(R + 9), y: 4, 'text-anchor': right ? 'start' : 'end', 'font-size': 11, 'font-weight': 600, fill: css('--tinta-2'),
            'font-family': 'Source Sans 3, sans-serif', 'paint-order': 'stroke', stroke: lienzo, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
          tt.textContent = 'pág. ' + a.pag;
        }
      });
    });

    if (o.etiquetaDestello && o.destello) {
      const n = N[id(o.destello)];
      const g = el('g', { transform: `translate(${n.x + (o.etiquetaDestello.dx || -60)},${n.y + (o.etiquetaDestello.dy || -48)})` }, capas.agentes);
      const w = o.etiquetaDestello.w || 116;
      el('rect', { x: 0, y: -14, width: w, height: 22, rx: 3, fill: hall }, g);
      const t = el('text', { x: 8, y: 1.5, fill: css('--sobre-hallazgo'), 'font-size': 11.5, 'font-weight': 700, 'font-family': 'Source Sans 3, sans-serif' }, g);
      t.textContent = o.etiquetaDestello.txt;
    }
    return svg;
  };

  /* lista de problemas: misma pieza en revisión, detalle y móvil */
  window.pintarProblemas = function (ul, opciones) {
    opciones = opciones || {};
    const D = window.DOC;
    window.HALLAZGOS.forEach((h, i) => {
      if (opciones.solo && !opciones.solo.includes(h.n)) return;
      const o = window.ORG[h.org];
      const li = document.createElement('li');
      li.className = 'prob' + (i === 0 && opciones.nuevo ? ' nuevo' : '') + (opciones.activo === h.n ? ' activo' : '');
      li.tabIndex = 0;
      const citas = h.citas.map((c) => {
        const doc = D[c.doc];
        const donde = c.ok
          ? `<a href="#">${doc.t}, pág. ${c.pag}</a><span class="sello ok">${iconoOk()}Cita verificada</span>`
          : `<span>${doc.t}</span><span class="sello no">${iconoNo()}Sin verificar: documento faltante</span>`;
        return `<div class="cita${c.ok ? '' : ' sin-verificar'}">${c.ok ? `<q>${c.txt}</q>` : `<p class="tenue" style="font-size:13px">${c.txt}</p>`}<div class="donde">${donde}</div></div>`;
      }).join('');
      li.innerHTML = `<div class="meta"><span class="grav ${h.grav}"><span class="barras"><b></b><b></b><b></b></span>${h.grav[0].toUpperCase() + h.grav.slice(1)}</span>
        <span class="sig"><i style="background:${o.c}"></i>${h.org}</span><span class="cap">${h.pas ? 'PAS ' + h.pas : h.cap}</span><span class="numero">N.º ${h.n}</span></div>
        <p class="obs">${h.obs}</p>${opciones.sinCitas ? '' : citas}${h.conf === 'media' ? '<p class="tenue" style="font-size:12px;margin-top:8px">Confianza media: una de sus dos citas no se pudo verificar.</p>' : ''}`;
      ul.appendChild(li);
    });
  };
  function iconoOk() { return '<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.8 8.3l2.2 2.1 4.2-4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function iconoNo() { return '<svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M8 4.5v4.2M8 11.2v.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'; }

  window.marcaSVG = '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><rect x="3" y="5" width="12" height="15" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 10h6M6 13.5h4" stroke="currentColor" stroke-width="1.4"/><circle cx="20" cy="8" r="4.2" fill="var(--hallazgo)"/><path d="M17.2 10.6L14 13" stroke="var(--hallazgo)" stroke-width="1.6" stroke-linecap="round"/></svg>';

  window.leyendaHTML = function (conAgentes) {
    const s = (inner) => `<svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true">${inner}</svg>`;
    return `<span>${s('<circle r="7" fill="var(--tinta)"/>')}Capítulo</span>
      <span>${s('<rect x="-6" y="-6" width="12" height="12" rx="2" fill="var(--superficie)" stroke="var(--tinta)" stroke-width="1.6"/>')}Anexo</span>
      <span>${s('<rect x="-4" y="-4" width="8" height="8" rx="1" fill="var(--tinta-3)"/>')}Apéndice</span>
      <span>${s('<circle r="4.5" fill="var(--superficie)" stroke="var(--tinta)" stroke-width="1.4"/>')}Documento suelto</span>
      <span>${s('<circle r="7" fill="var(--faltante-suave)" stroke="var(--faltante)" stroke-width="1.5" stroke-dasharray="3 2.4"/>')}Faltante: citado, no entregado</span>
      <span><svg width="26" height="10" aria-hidden="true"><line x1="0" y1="5" x2="26" y2="5" stroke="var(--tinta-3)" stroke-width="1.2"/></svg>Parte de</span>
      <span><svg width="26" height="10" aria-hidden="true"><line x1="0" y1="5" x2="22" y2="5" stroke="var(--linea-fuerte)"/><circle cx="23" cy="5" r="2" fill="var(--linea-fuerte)"/></svg>Remite a</span>
      <span><svg width="26" height="10" aria-hidden="true"><line x1="0" y1="5" x2="26" y2="5" stroke="var(--linea-fuerte)" stroke-width="1.3" stroke-dasharray="1 4" stroke-linecap="round"/></svg>Trata el tema</span>
      <span><svg width="26" height="10" aria-hidden="true"><line x1="0" y1="5" x2="26" y2="5" stroke="var(--tinta)" stroke-width="3"/><line x1="0" y1="5" x2="26" y2="5" stroke="var(--lienzo)" stroke-width="1"/></svg>PAS</span>
      ${conAgentes ? `<span><svg width="26" height="14" aria-hidden="true"><line x1="0" y1="7" x2="26" y2="7" stroke="var(--o-dga)" stroke-width="2"/><circle cx="9" cy="7" r="2.4" fill="var(--o-dga)"/><circle cx="18" cy="7" r="2.1" fill="var(--o-dga)"/></svg>Agente leyendo</span>` : ''}`;
  };

  window.cascara = function (paso, sub) {
    const pasos = ['Material', 'Entrelazado', 'Organismos', 'Revisión', 'ICSARA'];
    return `<a class="marca${sub === null ? ' solo' : ''}" href="#" aria-label="Marlos, inicio">${window.marcaSVG}<span class="palabra">Marlos</span></a>` +
      (sub !== null ? `<div class="proyecto"><b>Cierre Operacional Mina Cardenilla</b><span>${sub || 'Expediente 2149563100, a ciegas'}</span></div>` : '') +
      `<nav class="riel" aria-label="Pasos"><ol>${pasos.map((p, i) => `<li class="${i + 1 < paso ? 'hecho' : i + 1 === paso ? 'actual' : ''}"${i + 1 === paso ? ' aria-current="step"' : ''}><span class="n">${i + 1}</span>${p}</li>`).join('')}</ol></nav>`;
  };
  window.tabbar = function (activa, cuenta) {
    const t = [['grafo', 'Grafo'], ['problemas', 'Problemas'], ['icsara', 'ICSARA']];
    const ic = {
      grafo: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="3" fill="currentColor"/><rect x="15" y="4" width="6" height="6" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="14" cy="18" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 8.5l4 7M9 7h6" stroke="currentColor" stroke-width="1.4"/></svg>',
      problemas: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14M5 10h14M5 15h9M5 20h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      icsara: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="1.5"/></svg>'
    };
    return `<nav class="tabbar" role="tablist" aria-label="Vistas">${t.map(([k, n]) => `<button role="tab" aria-selected="${k === activa}">${ic[k]}${n}${k === 'problemas' && cuenta ? `<span class="globo">${cuenta}</span>` : ''}</button>`).join('')}</nav>`;
  };
})();
