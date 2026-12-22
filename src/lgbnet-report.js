// ---------- report card (PDF) ----------
// Builds an A4 PDF in the browser with no library: Helvetica (a PDF base font, so nothing is embedded) and WinAnsi text.
// Glyph widths (1/1000 em) for codes 32-255 of Helvetica and Helvetica-Bold, from the standard font metrics.
const PDFW = {"r":[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,278,222,556,333,1000,556,556,333,1000,667,333,1000,278,611,278,278,222,222,333,333,350,556,1000,333,1000,500,333,944,278,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],"b":[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,278,278,556,500,1000,556,556,333,1000,667,333,1000,278,611,278,278,278,278,500,500,350,556,1000,333,1000,556,333,944,278,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556]};
const WIN_HI = { '€': 0x80, '‚': 0x82, 'ƒ': 0x83, '„': 0x84, '…': 0x85, '†': 0x86, '‡': 0x87, 'ˆ': 0x88, '‰': 0x89, 'Š': 0x8a, '‹': 0x8b, 'Œ': 0x8c, 'Ž': 0x8e,
  '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97, '˜': 0x98, '™': 0x99, 'š': 0x9a, '›': 0x9b, 'œ': 0x9c, 'ž': 0x9e, 'Ÿ': 0x9f };
const WIN_SUB = { '→': '>', '≈': '~', '−': '-', '▲': '+', '▼': '-', '■': '=', '✓': 'v', '×': '\xd7' };
const winCodes = (s) => [...String(s)].map((ch) => {
  const c = ch.codePointAt(0);
  if (WIN_HI[ch]) return WIN_HI[ch];
  if (c >= 32 && c < 256 && !(c >= 0x80 && c < 0xa0)) return c;
  const sub = WIN_SUB[ch]; return sub ? sub.charCodeAt(0) : 63;
});
function pdfDoc() {
  const PW = 595.28, PH = 841.89, pages = [];
  let ops = null, image = null;
  const hex = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' '); };
  const n2 = (v) => (Math.round(v * 100) / 100).toString();
  const width = (s, size, bold) => winCodes(s).reduce((a, c) => a + (PDFW[bold ? 'b' : 'r'][c - 32] || 556), 0) * size / 1000;
  const esc = (s) => winCodes(s).map((c) => (c === 40 || c === 41 || c === 92 ? '\\' + String.fromCharCode(c) : c < 32 || c > 126 ? '\\' + c.toString(8).padStart(3, '0') : String.fromCharCode(c))).join('');
  const D = {
    PW, PH, width,
    page() { ops = []; pages.push(ops); },
    text(x, y, s, o = {}) {
      const size = o.size || 9, w = width(s, size, o.bold);
      const ax = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
      ops.push(`BT ${hex(o.color || '#151311')} rg /${o.bold ? 'F2' : 'F1'} ${size} Tf ${n2(ax)} ${n2(PH - y)} Td (${esc(s)}) Tj ET`);
      return w;
    },
    fit(s, maxW, size, bold) {  // cut to width with an ellipsis
      s = String(s); if (width(s, size, bold) <= maxW) return s;
      while (s.length > 1 && width(s + '…', size, bold) > maxW) s = s.slice(0, -1);
      return s.trimEnd() + '…';
    },
    wrap(s, maxW, size, bold, maxLines = 99) {
      const words = String(s).split(/\s+/), lines = []; let cur = '';
      for (const w of words) { const t = cur ? cur + ' ' + w : w; if (width(t, size, bold) <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }
      if (cur) lines.push(cur);
      if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = D.fit(lines[maxLines - 1] + ' …', maxW, size, bold); }
      return lines.map((l) => D.fit(l, maxW, size, bold));
    },
    rect(x, y, w, h, fill, o = {}) {
      const r = Math.min(o.r || 0, h / 2, w / 2), Y = PH - y - h, k = 0.5523 * r;
      const path = !r ? `${n2(x)} ${n2(Y)} ${n2(w)} ${n2(h)} re`
        : `${n2(x + r)} ${n2(Y)} m ${n2(x + w - r)} ${n2(Y)} l ${n2(x + w - r + k)} ${n2(Y)} ${n2(x + w)} ${n2(Y + r - k)} ${n2(x + w)} ${n2(Y + r)} c `
        + `${n2(x + w)} ${n2(Y + h - r)} l ${n2(x + w)} ${n2(Y + h - r + k)} ${n2(x + w - r + k)} ${n2(Y + h)} ${n2(x + w - r)} ${n2(Y + h)} c `
        + `${n2(x + r)} ${n2(Y + h)} l ${n2(x + r - k)} ${n2(Y + h)} ${n2(x)} ${n2(Y + h - r + k)} ${n2(x)} ${n2(Y + h - r)} c `
        + `${n2(x)} ${n2(Y + r)} l ${n2(x)} ${n2(Y + r - k)} ${n2(x + r - k)} ${n2(Y)} ${n2(x + r)} ${n2(Y)} c h`;
      const st = o.stroke ? `${hex(o.stroke)} RG ${o.lw || 0.6} w ` : '';
      ops.push(`${fill ? hex(fill) + ' rg ' : ''}${st}${path} ${fill && o.stroke ? 'B' : fill ? 'f' : 'S'}`);
    },
    line(x1, y1, x2, y2, color = '#dfd9d1', lw = 0.6) { ops.push(`${hex(color)} RG ${lw} w ${n2(x1)} ${n2(PH - y1)} m ${n2(x2)} ${n2(PH - y2)} l S`); },
    tri(x, y, s, up, color) {  // small filled triangle, (x, y) = top-left of its box
      const p = up ? [[x, y + s], [x + s, y + s], [x + s / 2, y]] : [[x, y], [x + s, y], [x + s / 2, y + s]];
      ops.push(`${hex(color)} rg ${p.map(([a, b], i) => `${n2(a)} ${n2(PH - b)} ${i ? 'l' : 'm'}`).join(' ')} h f`);
    },
    setImage(bytes, w, h) { image = { bytes, w, h }; },
    image(x, y, w, h) { if (image) ops.push(`q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(PH - y - h)} cm /Im1 Do Q`); },
    bytes() {
      const enc = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
      const parts = [], offs = []; let len = 0;
      const put = (x) => { const b = typeof x === 'string' ? enc(x) : x; parts.push(b); len += b.length; };
      const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); (Array.isArray(body) ? body : [body]).forEach(put); put('\nendobj\n'); };
      put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
      const np = pages.length, first = 5 + (image ? 1 : 0);
      obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
      obj(2, `<< /Type /Pages /Count ${np} /Kids [${pages.map((_, i) => `${first + 2 * i} 0 R`).join(' ')}] >>`);
      obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
      obj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
      if (image) obj(5, [`<< /Type /XObject /Subtype /Image /Width ${image.w} /Height ${image.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.bytes.length} >>\nstream\n`, image.bytes, '\nendstream']);
      pages.forEach((p, i) => {
        const s = p.join('\n');
        obj(first + 2 * i, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${image ? ' /XObject << /Im1 5 0 R >>' : ''} >> /Contents ${first + 2 * i + 1} 0 R >>`);
        obj(first + 2 * i + 1, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
      });
      const total = first + 2 * np, xref = len;
      put(`xref\n0 ${total}\n0000000000 65535 f \n` + Array.from({ length: total - 1 }, (_, i) => String(offs[i + 1]).padStart(10, '0') + ' 00000 n \n').join(''));
      put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
      const out = new Uint8Array(len); let o = 0; parts.forEach((b) => { out.set(b, o); o += b.length; });
      return out;
    },
    pageCount: () => pages.length,
    onPage(i) { ops = pages[i]; },
  };
  return D;
}

// The header logo as a JPEG on white, for the PDF (none if it can't be drawn).
async function logoJpeg() {
  const img = document.querySelector('.brand img');
  if (!img) return null;
  try {
    if (!img.complete) await new Promise((r) => { img.onload = r; img.onerror = r; });
    const h = 160, w = Math.round((img.naturalWidth / img.naturalHeight) * h) || h;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
    const b64 = c.toDataURL('image/jpeg', 0.92).split(',')[1], bin = atob(b64);
    return { bytes: Uint8Array.from(bin, (ch) => ch.charCodeAt(0)), w, h };
  } catch (e) { return null; }
}

async function makeReport() {
  const P = curPeriod(), D = pdfDoc(), M = 36, CW = D.PW - 2 * M;
  const INK = '#151311', MUTED = '#6b645c', LINE = '#e2ddd6', SOFT = '#f6f4f1', BRICK = '#c8371e', GOOD = '#1f7a4d', WARN = '#c9771f';
  const inP = ROWS.filter((r) => inRange(r, P)), rows = inP.filter((r) => match(r));
  const prev = P.prev ? ROWS.filter((r) => inRange(r, P.prev) && match(r)) : null;
  const pl = P.prev ? P.prev.label : '', yr = pl.replace(/^same period of /, '');
  const partial = P.id !== 'all' && P.end.slice(5) !== '12-31';
  const Y4 = P.id.slice(0, 4), fct = partial ? dayOfY(`${Y4}-12-31`) / dayOfY(P.end) : 1;
  const now = sums(rows), bef = prev ? sums(prev) : null;
  const pctOf = (a, b) => (b ? ((a - b) / b) * 100 : null);
  const pct1 = (c) => `${c > 0 ? '+' : c < 0 ? '-' : ''}${Math.abs(c).toFixed(Math.abs(c) < 10 && c !== 0 ? 1 : 0)}%`;
  const logo = await logoJpeg();
  if (logo) D.setImage(logo.bytes, logo.w, logo.h);
  let y = 0;
  const newPage = () => { D.page(); y = M; };
  const need = (h) => { if (y + h > D.PH - 46) { newPage(); return true; } return false; };
  // change pill: red = more (worse), green = fewer; returns its width
  const chip = (x, yy, c, o = {}) => {
    const size = o.size || 7.5;
    if (c == null) { const t = o.none || 'new'; const w = D.width(t, size, true) + 10; D.rect(x - (o.right ? w : 0), yy, w, size + 5, '#f1eeea', { r: (size + 5) / 2 }); D.text(x - (o.right ? w : 0) + 5, yy + size + 1.2, t, { size, bold: true, color: MUTED }); return w; }
    const flat = Math.abs(c) < 0.5, up = c > 0, worse = o.goodUp ? !up : up;
    const col = flat ? MUTED : worse ? BRICK : GOOD, bg = flat ? '#f1eeea' : worse ? '#f9e1dc' : '#dcefe4';
    const t = `${Math.abs(c).toFixed(Math.abs(c) < 10 && c !== 0 ? 1 : 0)}%`, w = D.width(t, size, true) + size + 12;
    const x0 = x - (o.right ? w : 0);
    D.rect(x0, yy, w, size + 5, bg, { r: (size + 5) / 2 });
    if (flat) D.rect(x0 + 5, yy + 3.5, size - 2, size - 2, col); else D.tri(x0 + 5, yy + 3, size - 1.5, up, col);
    D.text(x0 + size + 7, yy + size + 1.2, t, { size, bold: true, color: col });
    return w;
  };
  const h2 = (t, sub) => { need(40); D.text(M, y + 12, t, { size: 12.5, bold: true }); if (sub) D.text(M + D.width(t, 12.5, true) + 8, y + 12, sub, { size: 8, color: MUTED }); y += 20; };
  const filterText = FILTERS.filter((k) => G[k].size).map((k) => `${{ s: 'State', st: 'Station', i: 'Installation', e: 'Equipment', c: 'Failure cause', kv: 'Voltage' }[k]}: ${[...G[k]].map((v) => optLabel(k, v)).join(', ')}`).join('  ·  ');
  const today = new Date(), gen = `${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`;

  // ===== page 1 =====
  newPage();
  D.rect(0, 0, D.PW, 92, '#151311');
  let tx = M;
  if (logo) { const lh = 46, lw = Math.min(110, (logo.w / logo.h) * lh); D.rect(M, 23, lw + 10, lh, '#ffffff', { r: 6 }); D.image(M + 5, 25, lw, lh - 4); tx = M + lw + 24; }
  D.text(tx, 42, 'Medium-voltage breakdown report', { size: 19, bold: true, color: '#ffffff' });
  D.text(tx, 60, 'LGBNET  ·  Peninsular Malaysia  ·  Report card', { size: 9.5, color: '#b5aca2' });
  D.text(D.PW - M, 40, P.id === 'all' ? 'All years' : P.label, { size: 12, bold: true, color: '#ffffff', align: 'right' });
  D.text(D.PW - M, 56, `Generated ${gen}`, { size: 8.5, color: '#b5aca2', align: 'right' });
  D.text(D.PW - M, 69, `Data to ${dLong(MAXD)}`, { size: 8.5, color: '#b5aca2', align: 'right' });
  y = 106;
  D.wrap(filterText ? `Filters: ${filterText}` : 'All records (no filters)', CW, 8.5, false, 2).forEach((l) => { D.text(M, y + 8, l, { size: 8.5, color: MUTED }); y += 11; });
  y += 8;

  // verdict band
  const cN = bef ? pctOf(now.n, bef.n) : null;
  const vCol = cN == null ? MUTED : Math.round(cN) <= 0 ? GOOD : Math.round(cN) <= 5 ? WARN : BRICK;
  const vBg = cN == null ? SOFT : Math.round(cN) <= 0 ? '#e3f2ea' : Math.round(cN) <= 5 ? '#fbeedd' : '#fae4df';
  D.rect(M, y, CW, 46, vBg, { r: 8 });
  D.rect(M, y, 6, 46, vCol, { r: 3 });
  const verdict = cN == null ? 'No earlier period to compare' : Math.round(cN) <= 0 ? 'Improving' : Math.round(cN) <= 5 ? 'Slight increase' : 'Worsening';
  D.text(M + 18, y + 20, verdict, { size: 15, bold: true, color: vCol });
  D.text(M + 18, y + 35, cN == null ? `${fmt.format(now.n)} breakdowns in ${P.label}` : `${fmt.format(now.n)} breakdowns, ${pct1(cN)} vs ${fmt.format(bef.n)} in the ${pl}`, { size: 9, color: INK });
  if (partial) D.text(M + CW - 14, y + 20, `~ ${fmt.format(Math.round(now.n * fct))}`, { size: 15, bold: true, align: 'right' }),
    D.text(M + CW - 14, y + 35, `${Y4} annualised (so far x ${dayOfY(`${Y4}-12-31`)}/${dayOfY(P.end)} days)`, { size: 8, color: MUTED, align: 'right' });
  y += 58;

  // headline tiles
  const tiles = [
    ['Breakdowns', fmt.format(now.n), bef && pctOf(now.n, bef.n), bef && `vs ${fmt.format(bef.n)}`, partial ? `~ ${fmt.format(Math.round(now.n * fct))} annualised` : ''],
    ['Customers interrupted', compact.format(now.cu), bef && pctOf(now.cu, bef.cu), bef && `vs ${compact.format(bef.cu)}`, partial ? `~ ${compact.format(now.cu * fct)} annualised` : ''],
    ['SAIDI contribution', `${fmt1.format(now.sa)} min`, bef && pctOf(now.sa, bef.sa), bef && `vs ${fmt1.format(bef.sa)} min`, partial ? `~ ${fmt1.format(now.sa * fct)} min annualised` : ''],
    ['Median interruption', `${fmt.format(Math.round(now.du))} min`, bef && pctOf(now.du, bef.du), bef && `vs ${fmt.format(Math.round(bef.du))} min`, 'half of interruptions were shorter'],
  ];
  const tw = (CW - 3 * 10) / 4;
  tiles.forEach(([lab, val, c, vs, extra], i) => {
    const x = M + i * (tw + 10);
    D.rect(x, y, tw, 74, SOFT, { r: 8, stroke: LINE });
    D.text(x + 10, y + 15, lab.toUpperCase(), { size: 7, bold: true, color: MUTED });
    D.text(x + 10, y + 38, val, { size: 18, bold: true });
    if (bef) { const w = chip(x + 10, y + 45, c); D.text(x + 14 + w, y + 53, D.fit(vs, tw - w - 20, 7.5), { size: 7.5, color: MUTED }); }
    if (extra) D.text(x + 10, y + 67, D.fit(extra, tw - 16, 7), { size: 7, color: MUTED });
  });
  y += 88;

  // key findings
  const stAll = ROWS.filter((r) => match(r, 's'));
  const stNow = counts(stAll.filter((r) => inRange(r, P)), 's'), stPrev = P.prev ? new Map(counts(stAll.filter((r) => inRange(r, P.prev)), 's').map((o) => [o.v, o.n])) : null;
  const stCh = stPrev ? stNow.filter((o) => stPrev.get(o.v)).map((o) => ({ ...o, c: pctOf(o.n, stPrev.get(o.v)) })) : [];
  const known = (k) => counts(rows.filter((r) => r[k] !== 'Not recorded' && r[k] !== 'Unknown'), k, rows.length);
  const cs = known('c'), eq = known('e'), kvs = counts(rows, 'kv'), sts = counts(rows, 'st');
  const secs = new Map(); rows.forEach((r) => { const sc = sectionOf(r); if (sc) { if (!secs.has(sc.key)) secs.set(sc.key, { ...sc, st: r.st, s: r.s, list: [] }); secs.get(sc.key).list.push(r); } });
  const reps = [...secs.values()].filter((o) => o.list.length >= 2).sort((a, b) => b.list.length - a.list.length);
  const prevCount = (k) => { const m = new Map(); (prev || []).forEach((r) => m.set(r[k], (m.get(r[k]) || 0) + 1)); return m; };
  const pc = prevCount('c'), pe = prevCount('e');
  const finds = [];
  if (stCh.length > 1 && !G.s.size) {
    const up = [...stCh].sort((a, b) => b.c - a.c)[0], dn = [...stCh].sort((a, b) => a.c - b.c)[0];
    finds.push(['Largest increase', `${up.v}: ${pct1(up.c)} (${fmt.format(stPrev.get(up.v))} to ${fmt.format(up.n)})`, up.c]);
    finds.push([dn.c < 0 ? 'Largest decrease' : 'Smallest increase', `${dn.v}: ${pct1(dn.c)} (${fmt.format(stPrev.get(dn.v))} to ${fmt.format(dn.n)})`, dn.c]);
  }
  if (stNow.length && !G.s.size) finds.push(['Most breakdowns', `${stNow[0].v}: ${fmt.format(stNow[0].n)} (${stNow[0].pct}% of all)`, null]);
  if (cs.length) finds.push(['Leading failure cause', `${cs[0].v}: ${cs[0].pct}% (${fmt.format(cs[0].n)})`, prev ? pctOf(cs[0].n, pc.get(cs[0].v)) : null]);
  if (eq.length) finds.push(['Most failed equipment', `${eq[0].v}: ${eq[0].pct}% (${fmt.format(eq[0].n)})`, prev ? pctOf(eq[0].n, pe.get(eq[0].v)) : null]);
  if (kvs.length) finds.push(['Main voltage level', `${kvLabel(kvs[0].v)}: ${kvs[0].pct}% of breakdowns`, null]);
  if (sts.length) finds.push(['Busiest station', `${sts[0].v}: ${fmt.format(sts[0].n)} breakdowns`, null]);
  finds.push(['Repeated sections', reps.length ? `${fmt.format(reps.length)} sections broke down 2+ times (${fmt.format(reps.reduce((a, o) => a + o.list.length, 0))} breakdowns)` : 'No section broke down twice', null]);
  h2('Key findings');
  const fh = finds.length * 17 + 10;
  D.rect(M, y, CW, fh, '#ffffff', { r: 8, stroke: LINE });
  finds.forEach(([k, v, c], i) => {
    const yy = y + 8 + i * 17;
    if (i) D.line(M + 10, yy - 1, M + CW - 10, yy - 1, '#efebe6');
    D.rect(M + 12, yy + 5, 4, 4, BRICK, { r: 2 });
    D.text(M + 24, yy + 11, k, { size: 8.5, bold: true, color: MUTED });
    D.text(M + 150, yy + 11, D.fit(v, CW - 150 - 70, 9), { size: 9 });
    if (c != null && prev) chip(M + CW - 10, yy + 2, c, { right: true });
  });
  y += fh + 16;

  // state (or station) report card
  const drill = G.s.size > 0, key = drill ? 'st' : 's';
  const base = ROWS.filter((r) => match(r, drill ? null : 's'));
  const cur = counts(base.filter((r) => inRange(r, P)), key), pm = P.prev ? new Map(counts(base.filter((r) => inRange(r, P.prev)), key).map((o) => [o.v, o.n])) : null;
  const totCur = cur.reduce((a, o) => a + o.n, 0);
  let list = drill ? cur.slice(0, 20) : cur;
  h2(drill ? 'Station report card' : 'State report card', drill ? `${list.length < cur.length ? `top ${list.length} of ${cur.length}` : `all ${cur.length}`} stations in ${[...G.s].join(', ')}` : 'green = no change or fewer, orange = up to 5% more, red = over 5% more');
  const cols = [['', 0], [drill ? 'Station' : 'State', 22], [partial ? `${Y4} so far` : Y4 === 'all' ? 'Breakdowns' : P.label, 232, 'r'], ...(pm ? [[yr, 290, 'r'], ['Change', 352, 'r']] : []), ...(partial ? [['Annualised', 414, 'r']] : []), ['Share', 452, 'r'], ['Status', CW - 4, 'r']];
  const rowH = 17;
  const head = () => { D.rect(M, y, CW, 18, SOFT, { r: 4 }); cols.forEach(([t, x, a]) => t && D.text(M + x, y + 12, t, { size: 7.5, bold: true, color: MUTED, align: a === 'r' ? 'right' : 'left' })); y += 20; };
  head();
  const allRow = { v: drill ? `Total, ${G.s.size === 1 ? [...G.s][0] : G.s.size + ' states'}` : 'Peninsular total', n: totCur, tot: true };
  [allRow, ...list].forEach((o, i) => {
    if (need(rowH)) head();
    const before = pm ? (o.tot ? [...pm.values()].reduce((a, b) => a + b, 0) : pm.get(o.v) || 0) : null;
    const c = pm && before ? pctOf(o.n, before) : null;
    const col = c == null ? '#cfc8bf' : Math.round(c) <= 0 ? GOOD : Math.round(c) <= 5 ? WARN : BRICK;
    if (o.tot) D.rect(M, y, CW, rowH, '#fbfaf8');
    D.rect(M + 6, y + 4, 9, 9, col, { r: 2 });
    D.text(M + 22, y + 12, D.fit(o.v, 160, 9, !!o.tot), { size: 9, bold: !!o.tot });
    D.text(M + 232, y + 12, fmt.format(o.n), { size: 9, bold: true, align: 'right' });
    if (pm) { D.text(M + 290, y + 12, fmt.format(before), { size: 9, color: MUTED, align: 'right' }); chip(M + 352, y + 3, c, { right: true, none: before ? '' : 'new' }); }
    if (partial) D.text(M + 414, y + 12, `~ ${fmt.format(Math.round(o.n * fct))}`, { size: 9, color: MUTED, align: 'right' });
    D.text(M + 452, y + 12, totCur ? `${Math.round((100 * o.n) / totCur)}%` : '', { size: 9, color: MUTED, align: 'right' });
    const st = c == null ? (pm ? 'New' : '-') : Math.round(c) <= 0 ? 'Improved' : Math.round(c) <= 5 ? 'Watch' : 'Worse';
    D.text(M + CW - 4, y + 12, st, { size: 8.5, bold: true, color: col, align: 'right' });
    y += rowH; D.line(M, y, M + CW, y, '#efebe6');
  });
  y += 16;

  // ===== monthly chart =====
  need(190);
  h2('Breakdowns by month', P.prev ? `${Y4} compared with ${yr}` : '');
  {
    const yrs = P.id === 'all' ? null : [+Y4 - 1, +Y4];
    const byYM = new Map(); ROWS.filter((r) => match(r)).forEach((r) => { const k = r.y + '-' + r.m; byYM.set(k, (byYM.get(k) || 0) + 1); });
        const H = 130, x0 = M + 26, w = CW - 30, top = y + 6;
    const series = yrs ? yrs.map((yy) => MONTHS.map((_, i) => byYM.get(yy + '-' + (i + 1)) || 0)) : [MONTHS.map((_, i) => rows.filter((r) => r.m === i + 1).length)];
    const maxV = Math.max(1, ...series.flat());
    const step = Math.pow(10, Math.floor(Math.log10(maxV))) * (maxV / Math.pow(10, Math.floor(Math.log10(maxV))) > 5 ? 2 : maxV / Math.pow(10, Math.floor(Math.log10(maxV))) > 2 ? 1 : 0.5);
    const yMax = Math.ceil(maxV / step) * step;
    for (let v = 0; v <= yMax + 1e-9; v += step) { const yy = top + H - (v / yMax) * H; D.line(x0, yy, x0 + w, yy, '#eeeae4'); D.text(x0 - 4, yy + 3, compact.format(v), { size: 7, color: MUTED, align: 'right' }); }
    const gw = w / 12, bw = yrs ? gw * 0.34 : gw * 0.6, lastM = partial ? +P.end.slice(5, 7) : 12;
    MONTHS.forEach((m, i) => {
      series.forEach((s, j) => {
        if (yrs && j === 1 && i + 1 > lastM) return;
        const v = s[i], h = (v / yMax) * H, bx = x0 + i * gw + (gw - (yrs ? 2 * bw + 2 : bw)) / 2 + j * (bw + 2);
        D.rect(bx, top + H - h, bw, h, yrs && j === 0 ? '#c9c2b9' : BRICK, { r: 1.5 });
        if (yrs && j === 1 && v) D.text(bx + bw / 2, top + H - h - 3, fmt.format(v), { size: 6, bold: true, align: 'center' });
      });
      D.text(x0 + i * gw + gw / 2, top + H + 11, m, { size: 7.5, color: MUTED, align: 'center' });
    });
    if (yrs) { D.rect(x0, top + H + 18, 8, 8, '#c9c2b9', { r: 2 }); D.text(x0 + 12, top + H + 25, String(yrs[0]), { size: 8, color: MUTED }); D.rect(x0 + 50, top + H + 18, 8, 8, BRICK, { r: 2 }); D.text(x0 + 62, top + H + 25, String(yrs[1]) + (partial ? ` (to ${dLong(P.end).replace(/ \d{4}$/, '')})` : ''), { size: 8, color: MUTED }); }
    y = top + H + 40;
  }

  // ===== top lists, two per row =====
  const panel = (x, w, title, items, k, lab = (v) => v, sub) => {
    const pm2 = prevCount(k);
    let yy = y;
    D.text(x, yy + 10, title, { size: 10.5, bold: true }); yy += 18;
    if (prev || partial) { D.text(x + w - 90, yy + 6, 'No.', { size: 6.5, bold: true, color: MUTED, align: 'right' }); if (partial) D.text(x + w - 52, yy + 6, 'Annual.', { size: 6.5, bold: true, color: MUTED, align: 'right' }); if (prev) D.text(x + w, yy + 6, `vs ${yr}`, { size: 6.5, bold: true, color: MUTED, align: 'right' }); yy += 9; }
    const mx = items.length ? items[0].n : 1, nameW = w * 0.40, barX = x + nameW + 4, barW = w - nameW - 4 - 124;
    items.forEach((o) => {
      const lines = D.wrap(lab(o.v), nameW, 8, false, 2), h = Math.max(15, lines.length * 9.5 + (sub ? 8 : 0) + 4);
      lines.forEach((l, i) => D.text(x, yy + 10 + i * 9.5, l, { size: 8 }));
      if (sub) D.text(x, yy + 10 + lines.length * 9.5, D.fit(sub(o.v) || '', nameW, 6.5), { size: 6.5, color: MUTED });
      D.rect(barX, yy + 5, barW, 6, '#efebe6', { r: 3 }); D.rect(barX, yy + 5, Math.max(2, (barW * o.n) / mx), 6, INK, { r: 3 });
      D.text(x + w - 90, yy + 11, compact.format(o.n), { size: 8, bold: true, align: 'right' });
      if (partial) D.text(x + w - 52, yy + 11, '~' + compact.format(Math.round(o.n * fct)), { size: 7.5, color: MUTED, align: 'right' });
      if (prev) chip(x + w, yy + 3, pctOf(o.n, pm2.get(o.v) || 0), { right: true, size: 6.5 });
      yy += h;
    });
    return yy;
  };
  const pair = (a, b) => {
    const gap = 24, w = (CW - gap) / 2;
    const est = (it) => 30 + it[2].length * 21 + (it[5] ? it[2].length * 8 : 0);
    need(Math.max(est(a), b ? est(b) : 0));
    const y1 = panel(M, w, ...a), y2 = b ? panel(M + w + gap, w, ...b) : y;
    y = Math.max(y1, y2) + 16;
  };
  const stOf = new Map(rows.map((r) => [r.st, r.s]));
  pair(['Top failure causes', cs.slice(0, 8), 'c'], ['Top equipment', eq.slice(0, 8), 'e']);
  pair(['Voltage level', kvs, 'kv', kvLabel], ['Installation', counts(rows, 'i'), 'i']);
  pair(['Top stations', sts.slice(0, 10), 'st', (v) => v, (v) => stOf.get(v)], ['Top failure modes', known('mo').slice(0, 8), 'mo']);

  // ===== repeated sections =====
  if (reps.length) {
    need(80);
    h2('Most repeated sections', 'substation > feeder with 2 or more breakdowns');
    const rc = [['Section', 0], ['Station', 262], ['No.', 362, 'r'], ['Latest', 420, 'r'], ['Main component', 430]];
    const rh = () => { D.rect(M, y, CW, 16, SOFT, { r: 4 }); rc.forEach(([t, x, a]) => D.text(M + x + (x ? 0 : 6), y + 11, t, { size: 7.5, bold: true, color: MUTED, align: a === 'r' ? 'right' : 'left' })); y += 18; };
    rh();
    reps.slice(0, 12).forEach((o) => {
      if (need(16)) rh();
      o.list.sort((a, b) => (a.d < b.d ? 1 : -1));
      const top = (k) => { const m = new Map(); o.list.forEach((r) => m.set(r[k], (m.get(r[k]) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1])[0][0]; };
      D.text(M + 6, y + 11, D.fit(`${o.from} > ${o.to}`, 250, 7.5), { size: 7.5 });
      D.text(M + 262, y + 11, D.fit(o.st, 75, 7.5), { size: 7.5, color: MUTED });
      D.text(M + 362, y + 11, String(o.list.length), { size: 8.5, bold: true, color: BRICK, align: 'right' });
      D.text(M + 420, y + 11, dLong(o.list[0].d), { size: 7.5, align: 'right' });
      D.text(M + 430, y + 11, D.fit(top('co'), CW - 432, 7), { size: 7, color: MUTED });
      y += 16; D.line(M, y, M + CW, y, '#efebe6');
    });
  }

  // footers
  const np = D.pageCount();
  for (let i = 0; i < np; i++) {
    D.onPage(i);
    D.line(M, D.PH - 30, D.PW - M, D.PH - 30, LINE);
    D.text(M, D.PH - 18, `Source: LGBNET tab of the breakdown Google Sheet, data to ${dLong(MAXD)}. Each TCS number counted once. Annualised figures are estimates.`, { size: 6.5, color: MUTED });
    D.text(D.PW - M, D.PH - 18, `Page ${i + 1} of ${np}`, { size: 7, color: MUTED, align: 'right' });
  }
  const name = `LGBNET report ${P.id === 'all' ? 'all years' : P.label.replace(/[()]/g, '')}${G.s.size ? ' ' + [...G.s].join(' ') : ''}.pdf`.replace(/[\\/:*?"<>|]+/g, '-');
  return { bytes: D.bytes(), name };
}
async function downloadReport() {
  const bt = $('g-report'), lab = bt.querySelector('span'), was = lab.textContent;
  bt.disabled = true; lab.textContent = 'Making report…';
  try {
    const { bytes, name } = await makeReport();
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { console.error(e); alert('The report could not be made: ' + e.message); }
  bt.disabled = false; lab.textContent = was;
}
// shared with the 33kV tab's report
window.PDFKIT = { pdfDoc, logoJpeg };
