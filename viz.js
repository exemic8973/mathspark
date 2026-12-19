'use strict';
/* ================= Visualization builders (return SVG/HTML strings) ================= */
const V = (() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const wrap = (inner, h) =>
    `<svg viewBox="0 0 640 ${h}" style="width:100%;height:auto;display:block" role="img">${inner}</svg>`;

  /* Number line with marks, pointer and distance arrows */
  function numLine({ min, max, marks = [], pointer = null, pointerLabel = '', title = '', distances = [] }) {
    const W = 640, H = 185, x0 = 55, x1 = 585, y = 95;
    const span = (max - min) || 1;
    const X = (v) => x0 + ((v - min) / span) * (x1 - x0);
    let s = '';
    if (title) s += `<text x="${W / 2}" y="26" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">${esc(title)}</text>`;
    s += `<line x1="${x0 - 20}" y1="${y}" x2="${x1 + 20}" y2="${y}" stroke="#94a3b8" stroke-width="3"/>`;
    s += `<path d="M ${x0 - 20} ${y} l 13 -6 v 12 z" fill="#94a3b8"/><path d="M ${x1 + 20} ${y} l -13 -6 v 12 z" fill="#94a3b8"/>`;
    for (const m of marks) {
      const x = X(m);
      s += `<line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}" stroke="#243044" stroke-width="2.5"/>`;
      s += `<text x="${x}" y="${y + 30}" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">${esc(m)}</text>`;
    }
    if (pointer != null) {
      const x = X(pointer);
      s += `<line x1="${x}" y1="${y - 36}" x2="${x}" y2="${y - 9}" stroke="#f4745c" stroke-width="2" stroke-dasharray="4 4"/>`;
      s += `<circle cx="${x}" cy="${y}" r="7" fill="#f4745c" stroke="#fff" stroke-width="2"/>`;
      s += `<text x="${x}" y="${y - 44}" text-anchor="middle" font-size="15" font-weight="800" fill="#f4745c">${esc(pointerLabel || String(pointer))}</text>`;
    }
    distances.forEach((d, i) => {
      const xa = X(d.from), xb = X(d.to);
      const yy = y + 52 + i * 22;
      s += `<line x1="${xa}" y1="${yy}" x2="${xb}" y2="${yy}" stroke="#0e9e9e" stroke-width="2.5"/>`;
      s += `<text x="${(xa + xb) / 2}" y="${yy + 15}" text-anchor="middle" font-size="13" font-weight="700" fill="#0e9e9e">${esc(d.label)}</text>`;
    });
    return wrap(s, H);
  }

  /* Area model: aParts × bParts grid with partial products */
  function areaModel(aParts, bParts, title = '') {
    const sumA = aParts.reduce((s, p) => s + p, 0);
    const sumB = bParts.reduce((s, p) => s + p, 0);
    const W = 640, H = 310, x0 = 120, y0 = 70, gw = 430, gh = 195;
    let s = '';
    if (title) s += `<text x="${W / 2}" y="28" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">${esc(title)}</text>`;
    const colX = [x0]; let cx = x0;
    for (const p of aParts) { const w = gw * p / sumA; colX.push(cx + w); cx += w; }
    const rowY = [y0]; let cy = y0;
    for (const p of bParts) { const h = gh * p / sumB; rowY.push(cy + h); cy += h; }
    const colors = ['#fde3d7', '#dff3e8', '#e3ecfd', '#f3e3fd', '#fff3d6', '#ffddeF'];
    let k = 0;
    for (let i = 0; i < aParts.length; i++) {
      for (let j = 0; j < bParts.length; j++) {
        const x = colX[i], y = rowY[j], w = colX[i + 1] - colX[i], h = rowY[j + 1] - rowY[j];
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${colors[k % 6]}" stroke="#243044" stroke-width="1.5"/>`;
        s += `<text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#243044">${aParts[i] * bParts[j]}</text>`;
        k++;
      }
    }
    for (let i = 0; i < aParts.length; i++) {
      const x = (colX[i] + colX[i + 1]) / 2;
      s += `<text x="${x}" y="${y0 - 14}" text-anchor="middle" font-size="16" font-weight="800" fill="#0e9e9e">${esc(aParts[i])}</text>`;
    }
    for (let j = 0; j < bParts.length; j++) {
      const y = (rowY[j] + rowY[j + 1]) / 2 + 5;
      s += `<text x="${x0 - 16}" y="${y}" text-anchor="end" font-size="16" font-weight="800" fill="#f4745c">${esc(bParts[j])}</text>`;
    }
    s += `<rect x="${x0}" y="${y0}" width="${gw}" height="${gh}" fill="none" stroke="#243044" stroke-width="2.5"/>`;
    return wrap(s, H);
  }

  /* Fraction × fraction area model with shaded overlap */
  function fracMulViz(a, b, c, d) {
    const W = 640, H = 300, x0 = 110, y0 = 55, gw = 440, gh = 205;
    let s = '';
    s += `<text x="${W / 2}" y="26" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">${esc(a)}/${esc(b)} of ${esc(c)}/${esc(d)} — the dark part is the answer</text>`;
    // columns: b equal parts, shade first a
    for (let i = 0; i < b; i++) {
      const x = x0 + (gw / b) * i;
      s += `<rect x="${x}" y="${y0}" width="${gw / b}" height="${gh}" fill="${i < a ? '#bfe9e9' : '#ffffff'}" stroke="#94a3b8" stroke-width="1"/>`;
    }
    // rows: d equal parts, shade first c
    for (let j = 0; j < d; j++) {
      const y = y0 + (gh / d) * j;
      s += `<rect x="${x0}" y="${y}" width="${gw}" height="${gh / d}" fill="${j < c ? '#f4745c55' : 'transparent'}" stroke="#94a3b8" stroke-width="1"/>`;
    }
    // overlap
    s += `<rect x="${x0}" y="${y0}" width="${gw * a / b}" height="${gh * c / d}" fill="#0e9e9e" opacity="0.55" stroke="#243044" stroke-width="2"/>`;
    s += `<text x="${x0 + gw * a / (2 * b)}" y="${y0 + gh * c / (2 * d) + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#123">${a * c}/${b * d}</text>`;
    s += `<rect x="${x0}" y="${y0}" width="${gw}" height="${gh}" fill="none" stroke="#243044" stroke-width="2.5"/>`;
    s += `<text x="${x0 + gw / 2}" y="${y0 + gh + 26}" text-anchor="middle" font-size="14" fill="#67758c">Columns show ${esc(b)} equal parts (${esc(a)} shaded) · rows show ${esc(d)} equal parts (${esc(c)} shaded)</text>`;
    return wrap(s, H);
  }

  /* Stacked fraction bars for comparing / common denominator */
  function fracBarsCompare(rows) {
    const rowH = 74, W = 640, H = rows.length * rowH + 16;
    let s = '';
    rows.forEach((row, ri) => {
      const y = 10 + ri * rowH;
      if (row.label) s += `<text x="8" y="${y + 26}" font-size="13" font-weight="700" fill="#67758c">${esc(row.label)}</text>`;
      const bx = 150, bw = 300, bh = 42;
      row.bars.forEach((bar, bi) => {
        const by = y + (row.bars.length > 1 ? bi * (bh + 8) : 0);
        const cw = bw / bar.d;
        s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#fff" stroke="#243044" stroke-width="1.5" rx="6"/>`;
        for (let i = 0; i < bar.n; i++) {
          s += `<rect x="${bx + i * cw}" y="${by}" width="${cw}" height="${bh}" fill="${bar.color || '#3aa0ff'}" opacity="0.85"/>`;
        }
        for (let i = 1; i < bar.d; i++) {
          s += `<line x1="${bx + i * cw}" y1="${by}" x2="${bx + i * cw}" y2="${by + bh}" stroke="#243044" stroke-width="1"/>`;
        }
        s += `<text x="${bx + bw + 14}" y="${by + bh / 2 + 5}" font-size="15" font-weight="800" fill="#243044">${esc(bar.n)}/${esc(bar.d)}</text>`;
      });
      if (row.caption) s += `<text x="${bx}" y="${y + rowH - 12}" font-size="12" fill="#67758c">${esc(row.caption)}</text>`;
    });
    return wrap(s, H);
  }

  /* Balance scale for equations */
  function balance(lhs, rhs, note = '') {
    const W = 640, H = note ? 250 : 225;
    let s = '';
    s += `<path d="M 320 195 L 292 243 L 348 243 Z" fill="#7a68f0"/>`;
    s += `<line x1="120" y1="70" x2="520" y2="70" stroke="#243044" stroke-width="5" stroke-linecap="round"/>`;
    s += `<circle cx="320" cy="70" r="7" fill="#243044"/>`;
    [[165, lhs], [475, rhs]].forEach(([px, txt]) => {
      s += `<line x1="${px}" y1="72" x2="${px}" y2="128" stroke="#94a3b8" stroke-width="2"/>`;
      s += `<path d="M ${px - 62} 128 Q ${px} 176 ${px + 62} 128 Z" fill="#dff3e8" stroke="#31b06d" stroke-width="2"/>`;
      s += `<text x="${px}" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#243044">${esc(txt)}</text>`;
    });
    if (note) s += `<text x="320" y="${H - 12}" text-anchor="middle" font-size="13" fill="#67758c">${esc(note)}</text>`;
    return wrap(s, H);
  }

  /* 100-grid for percents */
  function hundredGrid(pct) {
    const cell = 26, W = 640, H = 330;
    const shaded = Math.max(0, Math.min(100, Math.round(pct)));
    let s = '';
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), c = i % 10;
      const x = 190 + c * cell, y = 24 + r * cell;
      s += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${i < shaded ? '#0e9e9e' : '#ffffff'}" stroke="#94a3b8" stroke-width="1" opacity="${i < shaded ? 0.85 : 1}"/>`;
    }
    s += `<text x="${W / 2}" y="${H - 16}" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">${shaded} out of 100 squares shaded = ${esc(pct)}%</text>`;
    return wrap(s, H);
  }

  /* Tape diagram: equal segments */
  function tapeDiagram(segLabels, totalLabel = '') {
    const W = 640, n = segLabels.length;
    const segW = Math.min(130, 520 / n), x0 = (W - segW * n) / 2, y = 95, h = 56;
    const H = totalLabel ? 190 : 165;
    let s = '';
    if (totalLabel) s += `<text x="${W / 2}" y="${y - 18}" text-anchor="middle" font-size="15" font-weight="800" fill="#243044">${esc(totalLabel)}</text>`;
    segLabels.forEach((t, i) => {
      const x = x0 + i * segW;
      s += `<rect x="${x}" y="${y}" width="${segW}" height="${h}" fill="${i % 2 ? '#ffe9c7' : '#c6efee'}" stroke="#243044" stroke-width="1.5"/>`;
      s += `<text x="${x + segW / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#243044">${esc(t)}</text>`;
    });
    s += `<line x1="${x0}" y1="${y + h + 16}" x2="${x0 + segW * n}" y2="${y + h + 16}" stroke="#0e9e9e" stroke-width="2"/>`;
    return wrap(s, H);
  }

  /* Grid rectangle with diagonal — triangle is half */
  function triangleGrid(b, h) {
    const cell = Math.min(40, Math.floor(420 / Math.max(b, h)));
    const W = 640, H = h * cell + 130, x0 = 90, y0 = 55;
    let s = '';
    s += `<text x="${W / 2}" y="28" text-anchor="middle" font-size="15" font-weight="700" fill="#243044">A triangle is HALF of its rectangle: base ${esc(b)} × height ${esc(h)}</text>`;
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < b; c++) {
        s += `<rect x="${x0 + c * cell}" y="${y0 + r * cell}" width="${cell}" height="${cell}" fill="#ffffff" stroke="#94a3b8" stroke-width="1"/>`;
      }
    }
    s += `<polygon points="${x0},${y0} ${x0 + b * cell},${y0} ${x0},${y0 + h * cell}" fill="#f5a623" opacity="0.5"/>`;
    s += `<line x1="${x0 + b * cell}" y1="${y0}" x2="${x0}" y2="${y0 + h * cell}" stroke="#f4745c" stroke-width="3"/>`;
    s += `<text x="${x0 + b * cell / 2}" y="${y0 + h * cell + 24}" text-anchor="middle" font-size="14" font-weight="700" fill="#243044">base = ${esc(b)}</text>`;
    s += `<text x="${x0 - 14}" y="${y0 + h * cell / 2}" text-anchor="end" font-size="14" font-weight="700" fill="#243044">height = ${esc(h)}</text>`;
    s += `<text x="${W / 2}" y="${H - 14}" text-anchor="middle" font-size="15" font-weight="800" fill="#0e9e9e">Area = (${esc(b)} × ${esc(h)}) ÷ 2 = ${esc(b * h / 2)}</text>`;
    return wrap(s, H);
  }

  /* Decimal alignment (HTML, not SVG) */
  function decimalAlign(a, b, op = '+') {
    const decA = (String(a).split('.')[1] || '').length;
    const decB = (String(b).split('.')[1] || '').length;
    const dec = Math.max(decA, decB);
    const fa = Number(a).toFixed(dec), fb = Number(b).toFixed(dec);
    const pad = Math.max(fa.length, fb.length);
    const rowA = fa.padStart(pad, ' ');
    const rowB = fb.padStart(pad, ' ');
    const opRow = (' ' + op).padStart(pad, ' ');
    return `<pre class="align-pre">${rowA}\n${opRow}\n${'─'.repeat(pad)}\n${rowB}</pre>`;
  }

  /* Long division layout (HTML) */
  function longDivisionHTML(n, d, quotient) {
    const qs = String(quotient);
    const ns = String(n);
    const qPad = ' '.repeat(ns.length - qs.length);
    return `<pre class="lt-pre">${qPad}${qs}\n${' '.repeat(ns.length)}${'─'.repeat(qs.length)}\n${d}) ${ns}</pre>`;
  }

  return { numLine, areaModel, fracMulViz, fracBarsCompare, balance, hundredGrid, tapeDiagram, triangleGrid, decimalAlign, longDivisionHTML };
})();