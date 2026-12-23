// ---------- report card (PDF) for this tab; the PDF writer is shared from the LGBNET script (window.PDFKIT) ----------
async function makeReport1(opts = {}) {
  const full = opts.kind === 'full';  // full: list every record in view (with remarks) instead of the latest 15
  const { pdfDoc, logoJpeg } = window.PDFKIT;
  const D = pdfDoc(), M = 36, CW = D.PW - 2 * M;
  const INK = '#151311', MUTED = '#6b645c', LINE = '#e2ddd6', SOFT = '#f6f4f1', BRICK = '#c8371e';
  const rows = DATA.filter((r) => match(r));
  const dated = rows.filter((r) => r.Date).map((r) => r.Date).sort(), allDated = DATA.filter((r) => r.Date).map((r) => r.Date).sort();
  const last = allDated[allDated.length - 1] || '';
  const Y = last.slice(0, 4) || String(FIRST_YEAR);
  const dayOf = (d) => (Date.parse(d) - Date.parse(`${d.slice(0, 4)}-01-01`)) / 864e5 + 1;
  const partial = last && last.slice(5) !== '12-31', fct = partial ? dayOf(`${Y}-12-31`) / dayOf(last) : 1;
  const logo = await logoJpeg(); if (logo) D.setImage(logo.bytes, logo.w, logo.h);
  let y = 0;
  const newPage = () => { D.page(); y = M; };
  const need = (h) => { if (y + h > D.PH - 46) { newPage(); return true; } return false; };
  const h2 = (t, sub) => { need(40); D.text(M, y + 12, t, { size: 12.5, bold: true }); if (sub) D.text(M + D.width(t, 12.5, true) + 8, y + 12, sub, { size: 8, color: MUTED }); y += 20; };
  const today = new Date(), gen = `${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`;
  const nm = (v) => (v ? title(v) : '');
  const flt = Object.keys(F).filter((k) => F[k].size).map((k) => `${{ state: 'State', station: 'Station', cause: 'Cause', component: 'Component' }[k]}: ${[...F[k]].map((v) => (k === 'state' ? title(v) : v)).join(', ')}`).join('  ·  ');

  // ===== page 1 =====
  newPage();
  D.rect(0, 0, D.PW, 92, '#151311');
  let tx = M;
  if (logo) { const lh = 46, lw = Math.min(110, (logo.w / logo.h) * lh); D.rect(M, 23, lw + 10, lh, '#ffffff', { r: 6 }); D.image(M + 5, 25, lw, lh - 4); tx = M + lw + 24; }
  D.text(tx, 42, '33kV cable breakdown report', { size: 19, bold: true, color: '#ffffff' });
  D.text(tx, 60, 'Data Breakdown 33kV from MP 2026  ·  Report card', { size: 9.5, color: '#b5aca2' });
  D.text(D.PW - M, 40, Y, { size: 12, bold: true, color: '#ffffff', align: 'right' });
  D.text(D.PW - M, 56, `Generated ${gen}`, { size: 8.5, color: '#b5aca2', align: 'right' });
  if (last) D.text(D.PW - M, 69, `Latest record ${dateLong(last)}`, { size: 8.5, color: '#b5aca2', align: 'right' });
  y = 106;
  D.wrap(flt ? `Filters: ${flt}` : 'All records (no filters)', CW, 8.5, false, 2).forEach((l) => { D.text(M, y + 8, l, { size: 8.5, color: MUTED }); y += 11; });
  y += 8;

  const ext = rows.filter((r) => r.Cause === 'Vandalism' || r.Cause === '3rd Party').length;
  const st = counts(rows, 'State'), cs = counts(rows, 'Cause'), co = counts(rows, 'Component'), sn = counts(rows, 'Station');
  const pc = (n) => (rows.length ? Math.round((100 * n) / rows.length) : 0);

  // summary band
  D.rect(M, y, CW, 46, '#fae4df', { r: 8 }); D.rect(M, y, 6, 46, BRICK, { r: 3 });
  D.text(M + 18, y + 20, `${fmt.format(rows.length)} breakdowns`, { size: 15, bold: true, color: BRICK });
  D.text(M + 18, y + 35, `${flt ? `${fmt.format(rows.length)} of ${fmt.format(DATA.length)} records match the filters` : `All cable breakdowns logged in ${Y}`}${dated.length ? `, ${dateLong(dated[0])} to ${dateLong(dated[dated.length - 1])}` : ''}`, { size: 9 });
  if (partial) { D.text(M + CW - 14, y + 20, `~ ${fmt.format(Math.round(rows.length * fct))}`, { size: 15, bold: true, align: 'right' }); D.text(M + CW - 14, y + 35, `${Y} annualised (so far x ${dayOf(`${Y}-12-31`)}/${dayOf(last)} days)`, { size: 8, color: MUTED, align: 'right' }); }
  y += 58;

  // tiles
  const tiles = [
    ['Breakdowns', fmt.format(rows.length), partial ? `~ ${fmt.format(Math.round(rows.length * fct))} annualised` : `in ${Y}`],
    ['Most affected state', st.length ? title(st[0].v) : '-', st.length ? `${fmt.format(st[0].n)} breakdowns · ${st[0].pct}%` : ''],
    ['Stations affected', fmt.format(sn.length), `across ${st.length} states`],
    ['Vandalism & 3rd party', fmt.format(ext), `${pc(ext)}% of breakdowns`],
  ];
  const tw = (CW - 30) / 4;
  tiles.forEach(([lab, val, sub], i) => {
    const x = M + i * (tw + 10);
    D.rect(x, y, tw, 64, SOFT, { r: 8, stroke: LINE });
    D.text(x + 10, y + 15, lab.toUpperCase(), { size: 7, bold: true, color: MUTED });
    D.text(x + 10, y + 38, D.fit(val, tw - 18, 17, true), { size: 17, bold: true });
    D.text(x + 10, y + 54, D.fit(sub, tw - 16, 7.5), { size: 7.5, color: MUTED });
  });
  y += 78;

  // key findings
  const months = counts(rows.filter((r) => r.Month), 'Month');
  const finds = [];
  if (st.length) finds.push(['Most affected state', `${title(st[0].v)}: ${fmt.format(st[0].n)} (${st[0].pct}%)`]);
  if (cs.length) finds.push(['Leading cause', `${cs[0].v}: ${fmt.format(cs[0].n)} (${cs[0].pct}%)`]);
  if (co.length) finds.push(['Main component', `${co[0].v}: ${fmt.format(co[0].n)} (${co[0].pct}%)`]);
  if (sn.length) finds.push(['Busiest station', `${sn[0].v} (${title((rows.find((r) => r.Station === sn[0].v) || {}).State || '')}): ${fmt.format(sn[0].n)}`]);
  finds.push(['External damage', `${fmt.format(ext)} breakdowns from vandalism or 3rd parties (${pc(ext)}%)`]);
  if (months.length) finds.push(['Busiest month', `${monthLong(months[0].v)}: ${fmt.format(months[0].n)} breakdowns`]);
  const und = rows.filter((r) => !r.Date).length;
  if (und) finds.push(['Without a date', `${fmt.format(und)} records (not in the monthly chart)`]);
  h2('Key findings');
  const fh = finds.length * 17 + 10;
  D.rect(M, y, CW, fh, '#ffffff', { r: 8, stroke: LINE });
  finds.forEach(([k, v], i) => {
    const yy = y + 8 + i * 17;
    if (i) D.line(M + 10, yy - 1, M + CW - 10, yy - 1, '#efebe6');
    D.rect(M + 12, yy + 5, 4, 4, BRICK, { r: 2 });
    D.text(M + 24, yy + 11, k, { size: 8.5, bold: true, color: MUTED });
    D.text(M + 150, yy + 11, D.fit(v, CW - 160, 9), { size: 9 });
  });
  y += fh + 16;

  // state report card
  h2('State report card', 'breakdowns, share and what failed most in each state');
  const top1 = (list, col) => { const c = counts(list, col); return c.length ? `${c[0].v} (${c[0].n})` : '-'; };
  const cols = [['State', 22], ['Breakdowns', 190, 'r'], ...(partial ? [['Annualised', 250, 'r']] : []), ['Share', 290, 'r'], ['Stations', 330, 'r'], ['Main component', 342], ['Main cause', 420]];
  const head = () => { D.rect(M, y, CW, 18, SOFT, { r: 4 }); cols.forEach(([t, x, a]) => D.text(M + x, y + 12, t, { size: 7.5, bold: true, color: MUTED, align: a === 'r' ? 'right' : 'left' })); y += 20; };
  head();
  const mx = st.length ? st[0].n : 1;
  st.forEach((o) => {
    if (need(17)) head();
    const sr = rows.filter((r) => r.State === o.v);
    D.rect(M + 6, y + 4, 9, 9, `#${[200, 55, 30].map((c) => Math.round(255 - (255 - c) * (0.25 + 0.75 * o.n / mx)).toString(16).padStart(2, '0')).join('')}`, { r: 2 });
    D.text(M + 22, y + 12, D.fit(title(o.v), 110, 9), { size: 9 });
    D.text(M + 190, y + 12, fmt.format(o.n), { size: 9, bold: true, align: 'right' });
    if (partial) D.text(M + 250, y + 12, `~ ${fmt.format(Math.round(o.n * fct))}`, { size: 9, color: MUTED, align: 'right' });
    D.text(M + 290, y + 12, `${o.pct}%`, { size: 9, color: MUTED, align: 'right' });
    D.text(M + 330, y + 12, String(new Set(sr.map((r) => r.Station)).size), { size: 9, color: MUTED, align: 'right' });
    D.text(M + 342, y + 12, D.fit(top1(sr, 'Component'), 74, 8), { size: 8 });
    D.text(M + 420, y + 12, D.fit(top1(sr, 'Cause'), CW - 422, 8), { size: 8 });
    y += 17; D.line(M, y, M + CW, y, '#efebe6');
  });
  y += 16;

  // monthly chart
  if (months.length) {
    need(190);
    h2('Breakdowns by month', Y);
    const byM = new Map(rows.filter((r) => r.Month).map((r) => [r.Month, 0])); rows.forEach((r) => r.Month && byM.set(r.Month, byM.get(r.Month) + 1));
    const vals = MONTHS.map((_, i) => byM.get(`${Y}-${String(i + 1).padStart(2, '0')}`) || 0);
    const H = 120, x0 = M + 26, w = CW - 30, top = y + 6, maxV = Math.max(1, ...vals);
    const step = maxV <= 5 ? 1 : maxV <= 10 ? 2 : maxV <= 25 ? 5 : 10, yMax = Math.ceil(maxV / step) * step;
    for (let v = 0; v <= yMax; v += step) { const yy = top + H - (v / yMax) * H; D.line(x0, yy, x0 + w, yy, '#eeeae4'); D.text(x0 - 4, yy + 3, String(v), { size: 7, color: MUTED, align: 'right' }); }
    const gw = w / 12, bw = gw * 0.55;
    vals.forEach((v, i) => {
      const h = (v / yMax) * H, bx = x0 + i * gw + (gw - bw) / 2;
      if (v) { D.rect(bx, top + H - h, bw, h, v === maxV ? BRICK : '#9a9188', { r: 1.5 }); D.text(bx + bw / 2, top + H - h - 3, String(v), { size: 7, bold: true, align: 'center' }); }
      D.text(x0 + i * gw + gw / 2, top + H + 11, MONTHS[i], { size: 7.5, color: MUTED, align: 'center' });
    });
    y = top + H + 26;
  }

  // top lists, two per row
  const panel = (x, w, ttl, items, sub) => {
    let yy = y; D.text(x, yy + 10, ttl, { size: 10.5, bold: true }); yy += 18;
    const mx2 = items.length ? items[0].n : 1, nameW = w * 0.44, barX = x + nameW + 4, barW = w - nameW - 4 - 60;
    items.forEach((o) => {
      const lines = D.wrap(o.label || o.v, nameW, 8, false, 2), h = Math.max(15, lines.length * 9.5 + (sub ? 8 : 0) + 4);
      lines.forEach((l, i) => D.text(x, yy + 10 + i * 9.5, l, { size: 8 }));
      if (sub) D.text(x, yy + 10 + lines.length * 9.5, D.fit(sub(o.v) || '', nameW, 6.5), { size: 6.5, color: MUTED });
      D.rect(barX, yy + 5, barW, 6, '#efebe6', { r: 3 }); D.rect(barX, yy + 5, Math.max(2, (barW * o.n) / mx2), 6, INK, { r: 3 });
      D.text(x + w - 28, yy + 11, fmt.format(o.n), { size: 8, bold: true, align: 'right' });
      D.text(x + w, yy + 11, `${o.pct}%`, { size: 7.5, color: MUTED, align: 'right' });
      yy += h;
    });
    return yy;
  };
  const pair = (a, b) => { const gap = 24, w = (CW - gap) / 2; need(30 + Math.max(a[1].length, b ? b[1].length : 0) * 24); const y1 = panel(M, w, ...a), y2 = b ? panel(M + w + gap, w, ...b) : y; y = Math.max(y1, y2) + 16; };
  const stOf = new Map(rows.map((r) => [r.Station, title(r.State)]));
  pair(['By cause', cs.slice(0, 10)], ['By component', co.slice(0, 10)]);
  pair(['Top stations', sn.slice(0, 10), (v) => stOf.get(v)], ['By state', st.map((o) => ({ ...o, label: title(o.v) }))]);

  // latest records
  const newest = (a, b) => (a.Date < b.Date ? 1 : a.Date > b.Date ? -1 : b.No - a.No);
  const recs = full
    ? [...rows.filter((r) => r.Date).sort(newest), ...rows.filter((r) => !r.Date)]  // undated ones last
    : rows.filter((r) => r.Date).sort(newest).slice(0, 15);
  if (recs.length) {
    need(70);
    if (full) h2('All breakdowns', `${recs.length} record${recs.length === 1 ? '' : 's'} matching the filters, newest first, with remarks`);
    else h2('Latest breakdowns', `${recs.length} most recent`);
    const rc = [['Date', 0], ['State / station', 62], ['Section fault / remarks', 170], ['Component', 370], ['Cause', 440]];
    const rh = () => { D.rect(M, y, CW, 16, SOFT, { r: 4 }); rc.forEach(([t, x]) => D.text(M + x + 4, y + 11, t, { size: 7.5, bold: true, color: MUTED })); y += 18; };
    rh();
    recs.forEach((r) => {
      // section fault on the first lines; the remarks run underneath, across the component and cause columns
      const sec = D.wrap(r['Section Fault'] || r.Source || '-', 194, 7, false, 2);
      const remTxt = String(r.Remarks || "").replace(/^[\s\-–—,;:]+/, "");
      const rem = remTxt ? D.wrap(`Remarks: ${remTxt}`, CW - 178, 7, false, full ? 12 : 4) : [];
      const remY = 10 + sec.length * 8 + 2, h = Math.max(23, rem.length ? remY + rem.length * 8 + 4 : 23);
      if (need(h)) rh();
      D.text(M + 4, y + 10, r.Date ? dateLong(r.Date) : 'No date', { size: 7.5, color: r.Date ? INK : MUTED });
      D.text(M + 66, y + 10, D.fit(r.Station, 102, 7.5), { size: 7.5, bold: true });
      D.text(M + 66, y + 18, D.fit(nm(r.State), 102, 6.5), { size: 6.5, color: MUTED });
      sec.forEach((l, i) => D.text(M + 174, y + 10 + i * 8, l, { size: 7 }));
      rem.forEach((l, i) => D.text(M + 174, y + remY + i * 8, l, { size: 7, color: MUTED }));
      D.text(M + 374, y + 10, D.fit(r.Component, 64, 7.5), { size: 7.5 });
      D.text(M + 444, y + 10, D.fit(r.Cause, CW - 446, 7.5), { size: 7.5 });
      y += h; D.line(M, y - 2, M + CW, y - 2, '#efebe6');
    });
  }

  const np = D.pageCount();
  for (let i = 0; i < np; i++) {
    D.onPage(i);
    D.line(M, D.PH - 30, D.PW - M, D.PH - 30, LINE);
    D.text(M, D.PH - 18, `Source: Sheet1 of the breakdown Google Sheet (Data Breakdown 33kV from MP ${FIRST_YEAR}). Annualised figures are estimates.`, { size: 6.5, color: MUTED });
    D.text(D.PW - M, D.PH - 18, `Page ${i + 1} of ${np}`, { size: 7, color: MUTED, align: 'right' });
  }
  const name = `33kV breakdown report ${Y}${full ? ' full' : ''}${F.state.size ? ' ' + [...F.state].map(title).join(' ') : ''}${F.station.size === 1 ? ' ' + [...F.station][0] : ''}.pdf`.replace(/[\\/:*?"<>|]+/g, '-');
  return { bytes: D.bytes(), name };
}
$('report').addEventListener('click', async () => {
  const bt = $('report'), lab = bt.querySelector('span'), was = lab.textContent;
  bt.disabled = true; lab.textContent = 'Making report…';
  try {
    if (!window.PDFKIT) throw new Error('the report maker has not loaded yet');
    const { bytes, name } = await makeReport1({ kind: $('report-kind').value });
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { console.error(e); alert('The report could not be made: ' + e.message); }
  bt.disabled = false; lab.textContent = was;
});
window.sheet1Test = { makeReport1 };
