{
// ===== LGBNET dashboard (second tab) =====
const SHEET_CSV = 'https://docs.google.com/spreadsheets/d/1wQREUZmY-9PaH9iTlQ8j991_eu8WbZ5bW2xe3vWK3X8/gviz/tq?tqx=out:csv&sheet=LGBNET&tq='
  + encodeURIComponent('select B,D,G,H,L,Y,Z,AD,AE,AI,AG,BW,N,O,P,S,T,AA,AB,AC,F');  // F = ReportNo (TCS number), used only to drop re-entered rows
const $ = (id) => document.getElementById(id);
const fmt = new Intl.NumberFormat('en');
const fmt1 = new Intl.NumberFormat('en', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const fmt2 = new Intl.NumberFormat('en', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const dLong = (d) => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;

// Sheet state names -> map shapes they cover (first one carries the label)
const STATE_SHAPES = {
  'Kedah / Perlis': ['KEDAH', 'PERLIS'], 'Selangor / PJCJ': ['SELANGOR', 'PUTRAJAYA'], 'WP Kuala Lumpur': ['KUALA LUMPUR'],
  'Pulau Pinang': ['PENANG'], Perak: ['PERAK'], Johor: ['JOHOR'], Pahang: ['PAHANG'], 'Negeri Sembilan': ['NEGERI SEMBILAN'],
  Melaka: ['MELAKA'], Kelantan: ['KELANTAN'], Terengganu: ['TERENGGANU'],
};
const SHORT = { 'Kedah / Perlis': 'Kedah/Perlis', 'Selangor / PJCJ': 'Selangor/PJCJ', 'WP Kuala Lumpur': 'KL', 'Pulau Pinang': 'Penang', 'Negeri Sembilan': 'N. Sembilan' };
const CALLOUT = { PENANG: [-34, -6], SELANGOR: [-46, -22], 'KUALA LUMPUR': [-50, 26], MELAKA: [-30, 18] };

let ROWS = [];          // one object per breakdown
let MAXD = '';          // latest date in the data (YYYY-MM-DD)
const G = { period: '', s: new Set(), i: new Set(), e: new Set(), c: new Set(), kv: new Set(), st: new Set() };  // empty set = all
const FILTERS = ['s', 'st', 'i', 'e', 'c', 'kv'];
const kvLabel = (v) => (v === 'Unknown' ? 'Unknown' : `${v} kV`);
const optLabel = (k, v) => (k === 'kv' ? kvLabel(v) : v);

// ---------- data ----------
function decode(packed) {
  const D = packed.dims;
  return packed.rows.map((r) => {
    const d = String(r[0]), t = String(r[1]).padStart(4, '0');
    return { d: `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`, t: `${t.slice(0, 2)}:${t.slice(2)}`, y: +d.slice(0, 4), m: +d.slice(4, 6),
      s: D.s[r[2]], st: D.st[r[3]], kv: D.kv[r[4]], i: D.i[r[5]], e: D.e[r[6]], co: D.co[r[7]], mo: D.mo[r[8]], c: D.c[r[9]],
      it: D.it[r[10]], ss: D.ss[r[11]], fd: D.fd[r[12]], so: D.so[r[13]], sf: D.sf[r[14]], sz: D.sz[r[15]], mf: D.mf[r[16]], ym: D.ym[r[17]],
      cu: r[18], du: r[19], sa: r[20] };
  });
}
function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
// Same cleaning as scripts/build_lgbnet.py
const NR = (v) => { v = String(v ?? '').trim(); return !v || v === '-' || v === 'NA' ? 'Not recorded' : v; };
const TX = (v) => { v = String(v ?? '').split(/\s+/).filter(Boolean).join(' '); return v === '-' || v === 'NA' || v === 'None' ? '' : v; };  // detail text, as tx() in build_lgbnet.py
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
function cleanG(raw) {
  const out = [];
  for (const x of raw) {
    const m = String(x.DateTimeStart ?? '').trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})/);
    if (!m) continue;
    out.push({ d: `${m[1]}-${m[2]}-${m[3]}`, t: `${m[4].padStart(2, '0')}:${m[5]}`, y: +m[1], m: +m[2],
      s: NR(x.State), st: NR(x.Station), kv: String(x.kV ?? '').trim() || 'Unknown', i: NR(x.Installation), e: NR(x.Equipment),
      co: NR(x.Component), mo: NR(x.FailureMode), c: NR(x.FailureCause), cu: num(x.CustInt), du: num(x.IntDur), sa: Math.round(num(x.SaidiTNB) * 1e6),
      it: TX(x.InsulationType), ss: TX(x.Substation), fd: TX(x.Feeder), so: TX(x.SupplySourceName), sf: TX(x.SupplyFeederName), sz: TX(x.Size), mf: TX(x.Manufacturer), ym: TX(x.YearManufacturer),
      tcs: String(x.ReportNo ?? '').trim() });
  }
  return dedupeG(out);
}
// A TCS number entered more than once is one breakdown re-entered until it was right: keep its last row in the sheet
// (rows without a TCS number are all kept). Same as dedupe() in scripts/build_lgbnet.py.
function dedupeG(rows) {
  const last = new Map();
  rows.forEach((r, i) => { if (r.tcs) last.set(r.tcs, i); });
  return rows.filter((r, i) => !r.tcs || last.get(r.tcs) === i);
}

// ---------- periods ----------
let PERIODS = [];  // worked out once per data load in setData(); periods() is called often
const periods = () => PERIODS;
function buildPeriods() {
  const years = [...new Set(ROWS.map((r) => r.y))].sort((a, b) => b - a);
  const maxY = +MAXD.slice(0, 4), md = MAXD.slice(5);
  const yearEndPartial = md !== '12-31';
  const list = years.map((y) => {
    const partial = y === maxY && yearEndPartial;
    const end = partial ? `${y}-${md}` : `${y}-12-31`;
    const hasPrev = years.includes(y - 1);
    return { id: String(y), label: partial ? `${y} (to ${dLong(MAXD).replace(/ \d{4}$/, '')})` : String(y), start: `${y}-01-01`, end,
      prev: hasPrev ? { start: `${y - 1}-01-01`, end: `${y - 1}-${end.slice(5)}`, label: partial ? `same period of ${y - 1}` : String(y - 1) } : null };
  });
  list.push({ id: 'all', label: 'All years', start: '0000-00-00', end: '9999-99-99', prev: null });
  return list;
}
const inP_s = () => { const P = curPeriod(); return ROWS.filter((r) => inRange(r, P) && match(r, 's')); };
const curPeriod = () => periods().find((p) => p.id === G.period) || periods()[0];

const match = (r, skip) => FILTERS.every((k) => k === skip || !G[k].size || G[k].has(r[k]));
const inRange = (r, p) => r.d >= p.start && r.d <= p.end;
function sums(rows) {
  let cu = 0, sa = 0;
  const du = [];
  for (const r of rows) { cu += r.cu; sa += r.sa; du.push(r.du); }
  du.sort((a, b) => a - b);
  const med = du.length ? (du.length % 2 ? du[(du.length - 1) / 2] : (du[du.length / 2 - 1] + du[du.length / 2]) / 2) : 0;
  return { n: rows.length, cu, sa: sa / 1e6, du: med };
}
function counts(rows, key, total = rows.length) {
  const m = new Map();
  for (const r of rows) m.set(r[key], (m.get(r[key]) || 0) + 1);
  return [...m].map(([v, n]) => ({ v, n, pct: total ? Math.round((100 * n) / total) : 0 })).sort((a, b) => b.n - a.n || (a.v < b.v ? -1 : 1));
}
const toggle = (k, v) => { if (G[k].has(v)) G[k].delete(v); else G[k].add(v); draw(); };

// change chip: more breakdowns / customers / SAIDI / longer interruptions are bad
function change(el, now, before, prevLabel) {
  el.replaceChildren();
  if (before == null) { el.textContent = 'No earlier year to compare'; return; }
  if (!before) { el.textContent = `None in ${prevLabel}`; return; }
  const pct = ((now - before) / before) * 100;
  const chip = mk('span', 'chg ' + (Math.abs(pct) < 0.5 ? 'flat' : pct > 0 ? 'up' : 'down'), `${pct > 0 ? '▲' : pct < 0 ? '▼' : '■'} ${Math.abs(pct).toFixed(1)}%`);
  el.append(chip, ` vs ${prevLabel}`);
}

// ---------- tooltip ----------
function tooltip(host) {
  const tip = mk('div', 'tip'); tip.hidden = true; host.append(tip);
  return {
    node: tip,
    show(ev, lines) {
      tip.replaceChildren(...lines.map((l, i) => (i ? mk('span', null, l) : document.createTextNode(l)))); tip.hidden = false;
      const box = host.getBoundingClientRect(), w = tip.offsetWidth;
      tip.style.left = Math.max(0, Math.min(box.width - w, ev.clientX - box.left - w / 2)) + 'px';
      tip.style.top = Math.max(0, ev.clientY - box.top - tip.offsetHeight - 14) + 'px';
    },
    hide() { tip.hidden = true; },
  };
}

// ---------- multi-choice dropdowns ----------
const menus = {};
function makeMenu(k) {
  const box = $('g-f-' + k);
  const btn = mk('button', 'ms-btn'); btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
  const panel = mk('div', 'ms-panel'); panel.hidden = true; panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', box.dataset.label);
  const acts = mk('div', 'ms-acts');
  const allB = mk('button', null, 'Select all'), noneB = mk('button', null, 'Clear');
  allB.type = noneB.type = 'button';
  const list = mk('div');
  allB.addEventListener('click', () => { list.querySelectorAll('label:not([hidden]) input').forEach((cb) => G[k].add(cb.value)); draw(); });
  noneB.addEventListener('click', () => { G[k].clear(); draw(); });
  acts.append(allB, noneB); panel.append(acts);
  if (k === 'st') {  // long list: add a search box
    const find = mk('input', 'ms-find'); find.type = 'search'; find.placeholder = 'Search stations'; find.setAttribute('aria-label', 'Search stations');
    find.addEventListener('input', () => { const q = find.value.trim().toLowerCase(); list.querySelectorAll('label').forEach((l) => { l.hidden = q && !l.textContent.toLowerCase().includes(q); }); });
    panel.append(find); menus.st_find = find;
  }
  panel.append(list);
  btn.addEventListener('click', () => {
    const open = panel.hidden;
    document.querySelectorAll('.ms-panel').forEach((p) => { p.hidden = true; });
    document.querySelectorAll('.ms-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    panel.hidden = !open; btn.setAttribute('aria-expanded', String(open));
  });
  box.replaceChildren(btn, panel);
  menus[k] = { box, btn, list };
}
function syncMenu(k, opts) {
  const { box, btn, list } = menus[k];
  const vals = [...G[k]];
  list.replaceChildren(...opts.map((o) => {
    const lab = mk('label', 'ms-opt'), cb = mk('input');
    cb.type = 'checkbox'; cb.value = o.v; cb.checked = G[k].has(o.v);
    cb.addEventListener('change', () => { if (cb.checked) G[k].add(o.v); else G[k].delete(o.v); draw(); });
    lab.append(cb, mk('span', null, optLabel(k, o.v)), mk('span', 'ms-n', fmt.format(o.n)));
    return lab;
  }));
  if (k === 'st' && menus.st_find) menus.st_find.dispatchEvent(new Event('input'));
  btn.replaceChildren(mk('small', null, box.dataset.label), mk('span', null, !vals.length ? 'All' : vals.length <= 1 ? optLabel(k, vals[0]) : `${vals.length} selected`));
  btn.setAttribute('aria-label', `${box.dataset.label}: ${vals.length ? vals.map((v) => optLabel(k, v)).join(', ') : 'All'}`);
  btn.classList.toggle('has', vals.length > 0);
}

// ---------- change vs last year and annualised part year, for the bar charts ----------
const dayOfY = (d) => (Date.parse(d) - Date.parse(`${d.slice(0, 4)}-01-01`)) / 864e5 + 1;
function yoyChip(now, before, label) {
  if (!before) return now ? Object.assign(mk('span', 'chg up', 'new'), { title: `None in ${label}` }) : null;
  const c = ((now - before) / before) * 100, flat = Math.abs(c) < 0.5;
  const e = mk('span', 'chg ' + (flat ? 'flat' : c > 0 ? 'up' : 'down'), `${flat ? '■' : c > 0 ? '▲' : '▼'} ${Math.abs(c).toFixed(c !== 0 && Math.abs(c) < 10 ? 1 : 0)}%`);
  e.title = `${fmt.format(now)} vs ${fmt.format(before)} in ${label}`;
  return e;
}
// Adds to each item: chip (change vs the same period of the year before) and, for a part year, ann (so far x days in year / days elapsed).
function withYoY(list, key, P, prevRows) {
  if (!P.prev && !(P.id !== 'all' && P.end.slice(5) !== '12-31')) return list;
  const partial = P.id !== 'all' && P.end.slice(5) !== '12-31';
  const y = P.id.slice(0, 4), f = partial ? dayOfY(`${y}-12-31`) / dayOfY(P.end) : 1;
  const pm = new Map(); for (const r of prevRows || []) pm.set(r[key], (pm.get(r[key]) || 0) + 1);
  const label = P.prev ? P.prev.label : '';
  const out = list.map((o) => ({ ...o, ...(partial ? { ann: Math.round(o.n * f) } : {}), ...(P.prev ? { chip: yoyChip(o.n, pm.get(o.v) || 0, label) } : {}) }));
  out.head = { n: partial ? `${y} so far` : y, ann: 'Annualised', chg: P.prev ? `vs ${label.replace(/^same period of /, '')}` : '' };
  return out;
}

// ---------- bars ----------
function bars(host, list, key, sub) {
  host.replaceChildren();
  if (!list.length) { host.append(mk('p', 'empty', 'No breakdowns match these filters.')); return; }
  const max = list[0].n, sel = key ? G[key] : new Set();
  const tip = tooltip(host);
  if (list.head) {  // column headings when the bars carry an annualised figure or a change
    const h = mk('div', 'bar bh' + (list[0].ann != null ? ' wa' : ' wc'));
    h.append(mk('span', 'bl'), mk('span', 'bn', list.head.n), mk('span', 'bp', '%'), ...(list[0].ann != null ? [mk('span', 'ba', list.head.ann)] : []), mk('span', 'bc', list.head.chg));
    host.insertBefore(h, tip.node);
  }
  for (const r of list) {
    const on = sel.has(r.v);
    const b = mk(key ? 'button' : 'div', 'bar' + (sel.size && !on ? ' dim' : '') + (on ? ' on' : ''));
    if (key) { b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => toggle(key, r.v)); }
    const l = mk('span', 'bl', r.label || r.v);
    if (sub) { l.append(mk('br'), mk('span', 'bs', sub(r.v))); }
    const t = mk('span', 'track'), f = mk('span', 'fill');
    f.style.width = (100 * r.n) / max + '%'; t.append(f);
    b.append(l, t, mk('span', 'bn', compact.format(r.n)), mk('span', 'bp', r.pct + '%'));
    if (r.ann != null) { b.classList.add('wa'); b.append(mk('span', 'ba', '≈ ' + compact.format(r.ann))); }
    if (r.chip !== undefined) { b.classList.add(r.ann != null ? 'wa' : 'wc'); b.append(r.chip || mk('span', 'bc')); }
    b.addEventListener('pointermove', (ev) => tip.show(ev, [r.label || r.v, `${fmt.format(r.n)} breakdowns · ${r.pct}%`]));
    b.addEventListener('pointerleave', () => tip.hide());
    host.insertBefore(b, tip.node);
  }
}

// ---------- trend (one line per year) ----------
const MEASURE = {
  n: { label: 'Breakdowns', val: (rows) => rows.length, f: (v) => fmt.format(v) },
};
function yearColor(y, years) {
  const idx = years.length - 1 - years.indexOf(y);  // 0 = latest
  return idx === 0 ? 'var(--acc)' : idx === 1 ? 'var(--yr2)' : idx === 2 ? 'var(--muted)' : 'var(--line)';
}
function trend(base) {
  const host = $('g-trend');
  host.replaceChildren();
  const M = MEASURE.n;
  const years = [...new Set(ROWS.map((r) => r.y))].sort((a, b) => a - b);
  const maxY = +MAXD.slice(0, 4), maxM = +MAXD.slice(5, 7);
  const lastDay = new Date(Date.UTC(maxY, maxM, 0)).getUTCDate();
  const partialMonth = +MAXD.slice(8) < lastDay;
  const groups = new Map();
  for (const r of base) { const k = r.y * 100 + r.m; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  const series = years.map((y) => ({ y, pts: MONTHS.map((_, i) => (y === maxY && i + 1 > maxM ? null : M.val(groups.get(y * 100 + i + 1) || []))) }));
  const all = series.flatMap((s) => s.pts.filter((v) => v != null));
  const top = Math.max(1e-9, ...all);
  const W = Math.max(300, host.clientWidth || 700), H = 300, L = 46, R = 44, T = 16, B = 28;
  const x = (i) => L + ((W - L - R) * i) / 11;
  const niceStep = (() => { const raw = top / 4, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; })();
  const yMax = Math.ceil(top / niceStep) * niceStep;
  const y = (v) => H - B - ((H - T - B) * v) / yMax;
  const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `${M.label} per month for ${years.join(', ')}` });
  for (let v = 0; v <= yMax + 1e-9; v += niceStep) {
    svg.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: v ? 'var(--grid)' : 'var(--line)' }));
    svg.append(sv('text', { x: L - 8, y: y(v), dy: '0.32em', 'text-anchor': 'end' }, compact.format(v)));
  }
  const every = W < 520 ? 2 : 1;
  MONTHS.forEach((mo, i) => { if (i % every === 0) svg.append(sv('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, mo)); });
  const ends = [];
  for (const s of series) {
    const col = yearColor(s.y, years), latest = s.y === maxY;
    const idx = s.pts.map((v, i) => (v == null ? -1 : i)).filter((i) => i >= 0);
    if (!idx.length) continue;
    const dashLast = latest && partialMonth && idx.length > 1 && idx[idx.length - 1] + 1 === maxM;
    const solid = dashLast ? idx.slice(0, -1) : idx;
    const line = (ii) => ii.map((i, n) => (n ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(s.pts[i]).toFixed(1)).join('');
    svg.append(sv('path', { d: line(solid), fill: 'none', stroke: col, 'stroke-width': latest ? 3 : 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    if (dashLast) svg.append(sv('path', { d: line(idx.slice(-2)), fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
    s.pts.forEach((v, i) => {
      if (v == null) return;
      const hollow = latest && i + 1 === maxM && partialMonth;
      svg.append(sv('circle', { cx: x(i), cy: y(v), r: latest ? 4 : 3, fill: hollow ? 'var(--panel)' : col, stroke: col, 'stroke-width': 2 }));
    });
    const li = dashLast ? idx[idx.length - 2] : idx[idx.length - 1];
    ends.push({ x: x(li) + 8, y: y(s.pts[li]), col, t: s.y });
  }
  // year labels at line ends, nudged apart so they don't overlap
  ends.sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (Math.abs(ends[i].x - ends[i - 1].x) < 30 && ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
  for (const e of ends) svg.append(sv('text', { x: e.x, y: e.y, dy: '0.32em', class: 'yl', fill: e.col }, e.t));
  const guide = sv('line', { y1: T, y2: H - B, stroke: 'var(--muted)', 'stroke-dasharray': '3 3', visibility: 'hidden' });
  svg.append(guide);
  host.append(svg);
  const tip = tooltip(host);
  MONTHS.forEach((mo, i) => {
    const hit = sv('rect', { x: x(i) - (W - L - R) / 22, width: (W - L - R) / 11, y: T, height: H - T - B, fill: 'transparent' });
    hit.addEventListener('pointermove', (ev) => {
      guide.setAttribute('x1', x(i)); guide.setAttribute('x2', x(i)); guide.setAttribute('visibility', 'visible');
      tip.show(ev, [`${MONTHS_LONG[i]} · ${M.label}`, ...series.slice().reverse().filter((s) => s.pts[i] != null).map((s) => `${s.y}: ${M.f(s.pts[i])}${s.y === maxY && i + 1 === maxM && partialMonth ? ' (so far)' : ''}`)]);
    });
    hit.addEventListener('pointerleave', () => { tip.hide(); guide.setAttribute('visibility', 'hidden'); });
    svg.append(hit);
  });
  // legend with year totals
  const lg = $('g-ylegend'); lg.replaceChildren();
  for (const s of series.slice().reverse()) {
    const tot = M.val(base.filter((r) => r.y === s.y));
    const it = mk('span', 'yi'); const sw = mk('i'); sw.style.background = yearColor(s.y, years);
    it.append(sw, mk('b', null, String(s.y)), ` ${M.f(tot)}${s.y === maxY && MAXD.slice(5) !== '12-31' ? ' so far' : ''}`);
    lg.append(it);
  }
  $('g-partial').textContent = partialMonth ? `${MONTHS_LONG[maxM - 1]} ${maxY} is partial (data to ${dLong(MAXD)}), shown dashed with a hollow dot.` : '';
  insights(base, years, maxY, maxM, partialMonth);
}

// plain-language trend findings
function insights(base, years, maxY, maxM, partialMonth) {
  const box = $('g-insights'); box.replaceChildren();
  const prevY = maxY - 1;
  if (!years.includes(prevY)) return;
  const lastFull = partialMonth ? maxM - 1 : maxM;
  const add = (title, now, before, label) => {
    const card = mk('div', 'ins');
    card.append(mk('div', 'ins-t', title));
    const v = mk('div', 'ins-v', fmt.format(now));
    card.append(v);
    const s = mk('div', 'ins-s'); change(s, now, before, label); card.append(s);
    box.append(card);
  };
  const cnt = (y, m1, m2) => base.filter((r) => r.y === y && r.m >= m1 && r.m <= m2).length;
  if (lastFull >= 3) add(`Last 3 full months (${MONTHS[lastFull - 3]}–${MONTHS[lastFull - 1]} ${maxY})`, cnt(maxY, lastFull - 2, lastFull), cnt(prevY, lastFull - 2, lastFull), `same months of ${prevY}`);
  const md = MAXD.slice(5);
  const ytd = (y) => base.filter((r) => r.y === y && r.d.slice(5) <= md).length;
  add(`Year to date (to ${dLong(MAXD).replace(/ \d{4}$/, '')})`, ytd(maxY), ytd(prevY), `same period of ${prevY}`);
  const yearsFull = years.filter((y) => y < maxY);
  if (yearsFull.length >= 2) { const a = yearsFull[yearsFull.length - 1], b = yearsFull[yearsFull.length - 2]; add(`Full year ${a}`, cnt(a, 1, 12), cnt(b, 1, 12), String(b)); }
}

// ---------- map ----------
let mapMode = 'n';
// Trend colours (on the rounded %): green = no change or fewer than the comparison period, orange = up to 5% more, red = more than 5% more.
const trendColor = (pct) => { const r = Math.round(pct); return r <= 0 ? 'var(--good)' : r <= 5 ? 'var(--warn)' : 'var(--brick)'; };
const pctTxt = (pct) => `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct).toFixed(0)}%`;
function mapCompare() {
  // Compare the selected period with its previous one; "All years" falls back to the latest year vs the same period a year before.
  let P = curPeriod();
  if (!P.prev) P = periods().find((q) => q.prev) || P;
  if (!P.prev) return null;
  const base = ROWS.filter((r) => match(r, 's'));
  return { P, cur: counts(base.filter((r) => inRange(r, P)), 's'), prev: new Map(counts(base.filter((r) => inRange(r, P.prev)), 's').map((r) => [r.v, r.n])) };
}
let mapItem = '', mapUnit = 'n';  // Equipment / Failure cause views: '' = most common item in each state
const MAP_DIM = { e: 'Equipment', c: 'Failure cause' };
function mapItems(k) {  // the select's options, most frequent first, for the rows in view
  const sel = $('g-map-item'), list = counts(inP_s(), k);
  if (mapItem && !list.some((o) => o.v === mapItem)) mapItem = '';
  sel.replaceChildren(new Option('Most common in each state', ''), ...list.map((o) => new Option(`${o.v} (${fmt.format(o.n)})`, o.v)));
  sel.value = mapItem;
}
function drawMap(list) {
  const GEO = window.GEO_PATHS, host = $('g-map');
  host.replaceChildren();
  const trendMode = mapMode === 't', heatK = mapMode === 'e' || mapMode === 'c' ? mapMode : null, cmpd = trendMode ? mapCompare() : null;
  if (cmpd) list = cmpd.cur;
  $('g-leg-n').hidden = trendMode; $('g-leg-t').hidden = !trendMode;
  $('g-map-opts').hidden = !heatK; $('g-map-list').hidden = !(heatK && !mapItem);
  const pct = heatK && mapUnit === 'p';
  // value per state: { n, total, pct, item }
  const val = new Map();
  if (heatK) {
    $('g-map-item-l').textContent = MAP_DIM[heatK];
    mapItems(heatK);
    const per = new Map();
    for (const r of inP_s()) { if (!per.has(r.s)) per.set(r.s, new Map()); const m = per.get(r.s); m.set(r[heatK], (m.get(r[heatK]) || 0) + 1); }
    for (const [st, m] of per) {
      const total = [...m.values()].reduce((a, b) => a + b, 0);
      let item = mapItem, n = m.get(mapItem) || 0;
      if (!mapItem) [item, n] = [...m].sort((a, b) => b[1] - a[1])[0];
      val.set(st, { n, total, pct: total ? (100 * n) / total : 0, item });
    }
  } else for (const r of list) val.set(r.v, { n: r.n, total: r.n, pct: r.pct, item: '' });
  const metric = (o) => (o ? (pct ? o.pct : o.n) : 0);
  const what = heatK ? (mapItem || `most common ${MAP_DIM[heatK].toLowerCase()}`) : '';
  $('g-map-title').textContent = trendMode ? 'Breakdown trend by state' : heatK ? `${MAP_DIM[heatK]} by state` : 'Breakdowns by state';
  $('g-map-note').textContent = trendMode
    ? (cmpd ? `${cmpd.P.label} compared with ${cmpd.P.prev.label}. Click a state for its summary and to filter; click again to remove it.` : 'No earlier period to compare with.')
    : heatK ? (mapItem
      ? `Breakdowns from ${mapItem}${pct ? ', as a share of each state\'s breakdowns' : ''}, in the selected period. Darker = ${pct ? 'higher share' : 'more'}.`
      : `The ${MAP_DIM[heatK].toLowerCase()} with the most breakdowns in each state (listed under the map)${pct ? ', shaded by its share of that state\'s breakdowns' : ', shaded by its count'}.`)
    : 'In the selected period. Click a state for its summary and to filter; click again to remove it.';
  const by = new Map(list.map((r) => [r.v, r]));
  const chg = (st) => { if (!cmpd) return null; const a = (by.get(st) || {}).n || 0, b = cmpd.prev.get(st) || 0; return b ? ((a - b) / b) * 100 : null; };
  const shapeOf = new Map();
  for (const [st, keys] of Object.entries(STATE_SHAPES)) keys.forEach((k, i) => shapeOf.set(k, { st, main: i === 0 }));
  const max = Math.max(pct ? 1e-9 : 1, ...[...val.values()].map(metric));
  const pctF = (v) => (v > 0 && v < 10 ? v.toFixed(1) : v.toFixed(0)) + '%';
  const show = (o) => (pct ? pctF(o.pct) : compact.format(o.n));
  $('g-leg-h').textContent = heatK ? (pct ? `Share of state's breakdowns` : `Breakdowns (${heatK && mapItem ? 'this item' : 'top item'})`) : 'Breakdowns';
  $('g-leg-min').textContent = pct ? '0%' : 'Fewer';
  $('g-leg-max').textContent = pct ? pctF(max) : fmt.format(max);
  if (heatK && !mapItem) {
    const ls = $('g-map-list'); ls.replaceChildren();
    [...val].sort((a, b) => metric(b[1]) - metric(a[1])).forEach(([st, o]) => {
      const li = mk('li'); li.append(mk('b', null, st), mk('span', null, `${o.item} · ${fmt.format(o.n)} (${o.pct.toFixed(0)}%)`)); ls.append(li);
    });
  }
  const k = Math.max(1, Math.min(1.8, ((GEO.w + 58) / Math.max(1, host.clientWidth)) * 0.9));
  const aria = trendMode ? 'Map of Peninsular Malaysia shaded by change in breakdowns: ' + list.map((r) => `${r.v} ${chg(r.v) == null ? 'no comparison' : pctTxt(chg(r.v))}`).join(', ')
    : heatK ? `Map of Peninsular Malaysia shaded by ${what}: ` + [...val].map(([st, o]) => `${st} ${o.item ? o.item + ' ' : ''}${show(o)}`).join(', ')
    : 'Map of Peninsular Malaysia shaded by breakdowns: ' + list.map((r) => `${r.v} ${r.n}`).join(', ');
  const svg = sv('svg', { viewBox: `-54 -16 ${GEO.w + 62} ${GEO.h + 22}`, role: 'img', 'aria-label': aria });
  const tip = tooltip(host);
  const labels = sv('g', { style: `font-size:${(13 * k).toFixed(1)}px` });
  for (const s of GEO.states) {
    const g = shapeOf.get(s.key), r = g && by.get(g.st), n = r ? r.n : 0, o = g && val.get(g.st), m = metric(o);
    const sel = G.s;
    const p = sv('path', { d: s.d, class: 'st' + (n ? '' : ' zero') + (g && sel.size && !sel.has(g.st) ? ' dim' : '') + (g && sel.has(g.st) ? ' sel' : '') });
    const pc = g && trendMode ? chg(g.st) : null;
    p.style.fill = trendMode ? (pc == null ? 'var(--soft)' : `color-mix(in srgb, ${trendColor(pc)} 80%, var(--map0))`)
      : m ? `color-mix(in srgb, var(--acc) ${Math.round(14 + (86 * m) / max)}%, var(--map0))` : 'var(--soft)';
    const tipLines = trendMode && g && cmpd
      ? [g.st, pc == null ? `${fmt.format(n)} breakdowns · none in ${cmpd.P.prev.label}` : `${pctTxt(pc)} · ${fmt.format(n)} vs ${fmt.format(cmpd.prev.get(g.st))} (${cmpd.P.prev.label})`]
      : heatK && g && o ? [g.st, `${o.item}: ${fmt.format(o.n)} of ${fmt.format(o.total)} breakdowns · ${o.pct.toFixed(1)}%`]
      : [g ? g.st : s.name, n ? `${fmt.format(n)} breakdowns · ${r.pct}%` : 'No breakdowns in view'];
    p.addEventListener('pointermove', (ev) => tip.show(ev, tipLines));
    p.addEventListener('pointerleave', () => tip.hide());
    if (n) {
      p.setAttribute('tabindex', '0'); p.setAttribute('role', 'button');
      p.setAttribute('aria-label', `${g.st}: ${n} breakdowns. ${sel.has(g.st) ? 'Remove from' : 'Add to'} filter`);
      p.addEventListener('click', () => pickState(g.st));
      p.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pickState(g.st); } });
    }
    svg.append(p);
    if (n && g.main) {
      const off = CALLOUT[s.key];
      let x = s.lx, y = s.ly;
      if (off) { x += off[0]; y += off[1]; labels.append(sv('line', { class: 'lead', x1: s.lx, y1: s.ly, x2: x + 4, y2: y - 4 })); }
      const top = trendMode ? (pc == null ? '—' : pctTxt(pc)) : heatK ? (o ? show(o) : '—') : compact.format(n);
      labels.append(sv('text', { class: 'lab', x, y: y - 6 * k, 'text-anchor': off ? 'end' : 'middle' }, top));
      labels.append(sv('text', { class: 'lab sm', x, y: y + 8 * k, 'text-anchor': off ? 'end' : 'middle' }, SHORT[g.st] || g.st));
    }
  }
  svg.append(labels);
  host.prepend(svg);
}

// ---------- state summary (shown while states are picked) ----------
// Clicking a state adds or removes it from the filter; when one is added, bring its summary into view.
function pickState(st) {
  const adding = !G.s.has(st);
  toggle('s', st);
  if (adding) { const c = $('g-sum'); if (c && !c.hidden) c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); }
}
let SUMTEXT = '';
function stateSummary(rows, P) {
  const card = $('g-sum');
  card.hidden = !G.s.size;
  if (!G.s.size) return;
  const picked = [...G.s].sort(), name = picked.length <= 2 ? picked.join(' & ') : `${picked.length} states`;
  const all = ROWS.filter((r) => inRange(r, P) && match(r, 's'));  // every state, other filters applied
  const prev = P.prev ? ROWS.filter((r) => inRange(r, P.prev) && match(r)) : null;
  const pl = P.prev ? P.prev.label : '';
  const others = FILTERS.filter((k) => k !== 's' && G[k].size).map((k) => [...G[k]].map((v) => optLabel(k, v)).join(', '));
  $('g-sum-title').textContent = `${name}: summary`;
  $('g-sum-note').textContent = `${P.label}${picked.length > 2 ? ' · ' + picked.join(', ') : ''}${others.length ? ' · only ' + others.join('; ') : ''}`;
  const top = $('g-sum-top'); top.replaceChildren();
  const ids = ['c', 'e', 'st', 'mo'];
  if (!rows.length) {
    top.append(mk('p', 'empty', `No breakdowns in ${name} match these filters in ${P.label}.`));
    ids.forEach((k) => $('g-sum-' + k).replaceChildren());
    SUMTEXT = top.textContent; return;
  }
  const n = rows.length, sm = sums(rows), share = all.length ? (100 * n) / all.length : 0;
  const ranks = counts(all, 's'), rank = picked.length === 1 ? ranks.findIndex((o) => o.v === picked[0]) + 1 : 0;
  const known = (k) => counts(rows.filter((r) => r[k] !== 'Not recorded' && r[k] !== 'Unknown'), k, n);
  const cs = known('c'), eq = known('e'), kv = counts(rows, 'kv').sort((a, b) => b.n - a.n), ins = known('i'), mo = known('mo');
  const secs = new Map(); for (const r of rows) { const sc = sectionOf(r); if (sc) secs.set(sc.key, (secs.get(sc.key) || 0) + 1); }
  const rep = [...secs.values()].filter((x) => x >= 2), repN = rep.reduce((a, b) => a + b, 0);
  const pct = (x) => (x > 0 && x < 1 ? x.toFixed(1) : Math.round(x)) + '%';
  const prevN = prev ? prev.length : null, chgPct = prevN ? ((n - prevN) / prevN) * 100 : null;
  const box = (title, cls) => { const d = mk('div', 'sbox' + (cls ? ' ' + cls : '')); d.append(mk('h3', null, title)); top.append(d); return d; };
  const meter = (p, cls) => { const m = mk('div', 'meter' + (cls ? ' ' + cls : '')), i = mk('i'); i.style.width = Math.max(0, Math.min(100, p)) + '%'; m.append(i); return m; };
  const short = (y) => (y || '').replace(/^same period of /, '');
  // red ▲ = more than last year (worse), green ▼ = fewer; 'new' when there were none before
  const yr = short(pl);
  const chip = (now, before, worseUp = true) => {
    if (!prev) return null;
    if (!before) return now ? Object.assign(mk('span', 'chg up', 'new'), { title: `None in ${yr}` }) : null;
    const c = ((now - before) / before) * 100, flat = Math.abs(c) < 0.5;
    const e = mk('span', 'chg ' + (flat ? 'flat' : (c > 0) === worseUp ? 'up' : 'down'), `${flat ? '■' : c > 0 ? '▲' : '▼'} ${Math.abs(c).toFixed(c !== 0 && Math.abs(c) < 10 ? 1 : 0)}%`);
    e.title = `${fmt.format(Math.round(now * 10) / 10)} vs ${fmt.format(Math.round(before * 10) / 10)} in ${yr}`;
    return e;
  };
  const prevOf = (k) => { const m = new Map(); (prev || []).forEach((r) => m.set(r[k], (m.get(r[k]) || 0) + 1)); return m; };
  const withChg = (list, k) => { const pm = prevOf(k); return list.map((o) => ({ ...o, chip: chip(o.n, pm.get(o.v) || 0) || undefined })); };
  const psm = prev ? sums(prev) : null;
  const psecs = new Map(); (prev || []).forEach((r) => { const sc = sectionOf(r); if (sc) psecs.set(sc.key, (psecs.get(sc.key) || 0) + 1); });
  const prep = [...psecs.values()].filter((x) => x >= 2).length;

  // 1. total, with this period vs the last as two bars
  let d = box('Total breakdowns'), big = mk('div', 'sbig', fmt.format(n));
  if (chgPct != null) big.append(mk('span', 'chg ' + (Math.abs(chgPct) < 0.5 ? 'flat' : chgPct > 0 ? 'up' : 'down'), `${chgPct > 0 ? '▲' : chgPct < 0 ? '▼' : '■'} ${Math.abs(chgPct).toFixed(1)}%`));
  d.append(big);
  if (prevN != null) {
    const mx = Math.max(n, prevN, 1), c = mk('div', 'cmp');
    c.append(mk('span', null, short(pl)), meter((100 * prevN) / mx, 'old'), mk('b', null, fmt.format(prevN)),
      mk('span', null, P.id.slice(0, 4)), meter((100 * n) / mx), mk('b', null, fmt.format(n)));
    d.append(c);
  } else d.append(mk('div', 'ssub', 'No earlier period to compare'));

  // 2. share of the Peninsular total and rank
  d = box('Share of Peninsular total');
  d.append(mk('div', 'sbig', pct(share)), meter(share), mk('div', 'ssub', `${fmt.format(n)} of ${fmt.format(all.length)} breakdowns`));
  if (rank) {
    const dots = mk('div', 'dots');
    ranks.forEach((o, i) => { const e = mk('i', i + 1 === rank ? 'me' : null, i + 1 === rank ? String(rank) : ''); e.title = `${i + 1}. ${o.v} (${fmt.format(o.n)})`; dots.append(e); });
    d.append(dots, mk('div', 'ssub', `Rank ${rank} of ${ranks.length} states (1 = most breakdowns)`));
  }

  // 3. impact
  d = box('Impact');
  const facts = mk('div', 'facts');
  const fact = (v, t, c) => { const f = mk('div'), bb = mk('b', null, v); f.append(bb, t); if (c) f.append(' ', c); facts.append(f); };
  fact(compact.format(sm.cu), 'customers interrupted', psm && chip(sm.cu, psm.cu));
  fact(fmt.format(Math.round(sm.du)) + ' min', 'median interruption', psm && chip(sm.du, psm.du));
  fact(fmt1.format(sm.sa) + ' min', 'SAIDI contribution', psm && chip(sm.sa, psm.sa));
  fact(fmt.format(rep.length), `sections hit 2+ times (${fmt.format(repN)} breakdowns)`, prev && chip(rep.length, prep));
  d.append(facts);

  // 4-5. the main cause and equipment
  const main = (title, list, k, lab = (v) => v) => {
    const b = box(title);
    if (!list.length) { b.append(mk('div', 'sname', 'Not recorded')); return; }
    const pm = prevOf(k), c0 = chip(list[0].n, pm.get(list[0].v) || 0);
    const sub = mk('div', 'ssub', `${list[0].pct}% of breakdowns · ${fmt.format(list[0].n)}`);
    if (c0) sub.append(' ', c0, ` vs ${yr} (${fmt.format(pm.get(list[0].v) || 0)})`);
    b.append(mk('div', 'sname', lab(list[0].v)), meter(list[0].pct), sub);
    if (list[1]) b.append(mk('div', 'ssub', `Next: ${lab(list[1].v)} (${list[1].pct}%)`));
  };
  main('Main failure cause', cs, 'c');
  main('Main equipment', eq, 'e');

  // 6-7. voltage level and installation split as 100% bars
  const SHADES = [100, 62, 38, 22, 12];
  const split = (title, list, k, lab = (v) => v) => {
    const pm = prevOf(k);
    const b = box(title), st = mk('div', 'stack'), key = mk('div', 'skey');
    const shown = list.slice(0, 4), rest = list.slice(4).reduce((a, o) => a + o.n, 0);
    if (rest) shown.push({ v: 'Other', n: rest, pct: Math.round((100 * rest) / n) });
    shown.forEach((o, i) => {
      const col = `color-mix(in srgb, var(--acc) ${SHADES[i]}%, var(--muted))`;
      const seg = mk('span', null, (100 * o.n) / n >= 9 ? `${o.pct}%` : ''); seg.style.flex = String(o.n); seg.style.background = col; seg.title = `${lab(o.v)}: ${fmt.format(o.n)} (${o.pct}%)`;
      st.append(seg);
      const kk = mk('span'), sw = mk('i'); sw.style.background = col; kk.append(sw, lab(o.v), mk('b', null, `${o.pct}%`)); const c = o.v !== 'Other' && chip(o.n, pm.get(o.v) || 0); if (c) kk.append(c); key.append(kk);
    });
    b.append(st, key);
  };
  split('Voltage level', kv, 'kv', kvLabel);
  split('Installation', counts(rows, 'i'), 'i');

  // 8. month by month in the period
  const bym = new Map(); rows.forEach((r) => { const k = r.d.slice(0, 7); bym.set(k, (bym.get(k) || 0) + 1); });
  const months = [...bym].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (months.length) {
    const b = box('Breakdowns by month'), mx = Math.max(...months.map((m) => m[1])), cols = mk('div', 'mcols');
    const many = months.length > 14;
    months.forEach(([k, v], i) => {
      const c = mk('div', v === mx ? 'top' : null), bar = mk('i'); bar.style.height = (100 * v) / mx + '%';
      c.title = `${MONTHS[+k.slice(5) - 1]} ${k.slice(0, 4)}: ${fmt.format(v)} breakdowns`;
      c.append(bar, mk('small', null, many ? (k.slice(5) === '01' ? k.slice(2, 4) : '') : MONTHS[+k.slice(5) - 1][0]));
      cols.append(c);
    });
    const busy = months.find((m) => m[1] === mx);
    b.append(cols, mk('div', 'ssub', `Busiest: ${MONTHS[+busy[0].slice(5) - 1]} ${busy[0].slice(0, 4)} (${fmt.format(mx)})`));
  }

  const stateOf = new Map(rows.map((r) => [r.st, r.s]));
  bars($('g-sum-c'), withChg(cs.slice(0, 6), 'c'), null);
  bars($('g-sum-e'), withChg(eq.slice(0, 6), 'e'), null);
  bars($('g-sum-st'), withChg(counts(rows, 'st').slice(0, 6), 'st'), null, picked.length > 1 ? (v) => stateOf.get(v) : null);
  bars($('g-sum-mo'), withChg(mo.slice(0, 6), 'mo'), null);
  $('g-sum-vs').textContent = prev ? `▲ red = more than ${yr}, ▼ green = fewer` : '';

  // plain-text version for Copy summary
  const list = (t, l, f = (v) => v) => `${t}: ` + l.map((o) => `${f(o.v)} ${fmt.format(o.n)} (${o.pct}%${o.chip ? ', ' + o.chip.textContent.replace('▲ ', '+').replace('▼ ', '−').replace('■ ', '±') + ' vs ' + yr : ''})`).join('; ');
  SUMTEXT = [`${name}: summary (${$('g-sum-note').textContent})`, '',
    `Total breakdowns: ${fmt.format(n)}` + (chgPct == null ? '' : ` (${chgPct >= 0 ? '+' : '−'}${Math.abs(chgPct).toFixed(1)}% vs ${fmt.format(prevN)} in the ${pl})`),
    `Share of Peninsular total: ${pct(share)}` + (rank ? ` (rank ${rank} of ${ranks.length})` : ''),
    cs.length ? `Main failure cause: ${cs[0].v} (${cs[0].pct}%)` : '', kv.length ? `Main voltage level: ${kvLabel(kv[0].v)} (${kv[0].pct}%)` : '', eq.length ? `Main equipment: ${eq[0].v} (${eq[0].pct}%)` : '',
    `Customers interrupted: ${fmt.format(sm.cu)} · median interruption ${fmt.format(Math.round(sm.du))} min · SAIDI ${fmt1.format(sm.sa)} min`,
    `Sections with 2+ breakdowns: ${fmt.format(rep.length)} (${fmt.format(repN)} breakdowns)`, '',
    list('Failure cause', withChg(cs.slice(0, 6), 'c')), list('Equipment', withChg(eq.slice(0, 6), 'e')), list('Voltage level', withChg(kv, 'kv'), kvLabel), list('Installation', withChg(ins.slice(0, 6), 'i')), list('Top stations', withChg(counts(rows, 'st').slice(0, 6), 'st'))].filter((x, i, a) => x || a[i - 1]).join('\n');
}

// ---------- state trend table ----------
function stateTable(base) {
  // No state picked: one row per state. One or more states picked: one row per station in them.
  const drill = G.s.size > 0, key = drill ? 'st' : 's';
  if (drill) base = base.filter((r) => G.s.has(r.s));
  const years = [...new Set(ROWS.map((r) => r.y))].sort((a, b) => a - b);
  const maxY = +MAXD.slice(0, 4), md = MAXD.slice(5), partial = md !== '12-31';
  const prevY = maxY - 1, hasPrev = years.includes(prevY);
  const picked = [...G.s];
  $('g-st-title').textContent = drill ? `Trend by station: ${picked.length <= 2 ? picked.join(' & ') : picked.length + ' states'}` : 'Trend by state';
  $('g-st-back').hidden = !drill;
  $('g-st-wrap').classList.toggle('drill', drill);
  const head = $('g-st-head');
  // Annualise the part year: so-far count x (days in the year / days elapsed), e.g. to 17 Dec 2026 = x 365/351.
  const dayOf = (d) => (Date.parse(d) - Date.parse(`${d.slice(0, 4)}-01-01`)) / 864e5 + 1;
  const yearDays = dayOf(`${maxY}-12-31`), factor = partial ? yearDays / dayOf(MAXD) : 1;
  const ann = (n) => Math.round(n * factor);
  const thA = mk('th', 'r', `${maxY} annualised`); thA.title = `${maxY} so far x ${yearDays}/${dayOf(MAXD)} days`;
  head.replaceChildren(mk('th', null, drill ? 'Station' : 'State'), ...years.map((y) => mk('th', 'r', y === maxY && partial ? `${y} so far` : String(y))),
    ...(partial ? [thA] : []), mk('th', 'r', 'Change'), mk('th', null, 'Yearly trend'));
  const cmp = hasPrev ? ` Change compares ${maxY}${partial ? ` to ${dLong(MAXD).replace(/ \d{4}$/, '')}` : ''} with the same period of ${prevY}.` : '';
  $('g-st-note').textContent = drill
    ? `Breakdowns per year at each station.${cmp} Each small chart has its own scale, to show the shape of the trend.${partial ? ` The ${maxY} bar is the year so far.` : ''}`
    : `Breakdowns per year.${cmp} Each small chart has its own scale. Click a state to see its stations.`;
  if (partial) $('g-st-note').textContent += ` ${maxY} annualised = ${maxY} so far × ${yearDays}/${dayOf(MAXD)} days (data runs to ${dLong(MAXD)}); it is an estimate, shown as the lighter top of the ${maxY} bar.`;
  const by = new Map();
  for (const r of base) {
    const k = r[key];
    if (!by.has(k)) by.set(k, { k, s: r.s, y: {}, ytd: 0, prevYtd: 0 });
    const o = by.get(k);
    o.y[r.y] = (o.y[r.y] || 0) + 1;
    if (r.y === maxY) o.ytd++;
    if (r.y === prevY && r.d.slice(5) <= md) o.prevYtd++;
  }
  const list = [...by.values()].sort((a, b) => (b.y[maxY] || 0) - (a.y[maxY] || 0) || (a.k < b.k ? -1 : 1));
  const tb = $('g-st-rows'); tb.replaceChildren();
  if (!list.length) { const tr = mk('tr'), td = mk('td', 'empty', 'No breakdowns match these filters.'); td.colSpan = years.length + 4; tr.append(td); tb.append(tr); return; }
  // overall row first: every state (or every station of the picked states) added up
  const tot = { k: drill ? `All stations (${fmt.format(list.length)})` : 'All states', total: true, y: {}, ytd: 0, prevYtd: 0 };
  for (const o of list) { for (const y in o.y) tot.y[y] = (tot.y[y] || 0) + o.y[y]; tot.ytd += o.ytd; tot.prevYtd += o.prevYtd; }
  for (const o of [tot, ...list]) {
    const tr = mk('tr', o.total ? 'tot' : drill ? '' : 'clk');
    const name = mk('td', 'nm', o.k);
    if (o.total) {
      name.append(mk('span', 'bs', drill ? ' total' : ' overall'));
    } else if (drill) {
      if (G.s.size > 1) { name.append(mk('br'), mk('span', 'bs', o.s)); }
    } else {
      tr.tabIndex = 0; tr.setAttribute('role', 'button'); tr.setAttribute('aria-label', `Show stations in ${o.k}`);
      tr.addEventListener('click', () => toggle('s', o.k));
      tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle('s', o.k); } });
    }
    tr.append(name, ...years.map((y) => mk('td', 'r', fmt.format(o.y[y] || 0))));
    if (partial) { const a = mk('td', 'r est', '≈ ' + fmt.format(ann(o.y[maxY] || 0))); a.title = 'Estimate for the full year'; tr.append(a); }
    const ch = mk('td', 'r');
    if (hasPrev && o.prevYtd) { const pct = ((o.ytd - o.prevYtd) / o.prevYtd) * 100; ch.append(mk('span', 'chg ' + (Math.abs(pct) < 0.5 ? 'flat' : pct > 0 ? 'up' : 'down'), `${pct > 0 ? '▲' : pct < 0 ? '▼' : '■'} ${Math.abs(pct).toFixed(0)}%`)); }
    else ch.textContent = hasPrev && o.ytd ? 'New' : '—';
    const spc = mk('td', 'sp');
    const vals = years.map((y) => o.y[y] || 0);
    const annV = partial ? ann(vals[vals.length - 1]) : vals[vals.length - 1];
    const spMax = Math.max(1, ...vals, annV);
    const W = 86, H = 38, gap = 5, bw = (W - gap * (vals.length - 1)) / vals.length, base = H - 11;
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': `${o.k} breakdowns per year: ${years.map((y, i) => `${y}${y === maxY && partial ? ` so far ${vals[i]}, annualised about ${annV}` : ` ${vals[i]}`}`).join(', ')}` });
    vals.forEach((v, i) => {
      const x = i * (bw + gap), h = Math.max(v ? 1.5 : 0, ((base - 2) * v) / spMax), last = i === vals.length - 1;
      if (last && partial && annV > v) { const ha = ((base - 2) * annV) / spMax; svg.append(sv('rect', { x, y: base - ha, width: bw, height: ha, rx: 2, fill: 'var(--acc)', opacity: 0.3 })); }
      svg.append(sv('rect', { x, y: base - h, width: bw, height: h, rx: 2, fill: last ? 'var(--acc)' : 'var(--muted)', opacity: last ? 1 : 0.55 }));
      svg.append(sv('text', { x: x + bw / 2, y: H - 1, 'text-anchor': 'middle', 'font-size': 9, fill: 'var(--muted)' }, `'${String(years[i]).slice(2)}`));
    });
    svg.append(sv('line', { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, stroke: 'var(--line)' }));
    spc.append(svg);
    tr.append(ch, spc);
    tb.append(tr);
  }
}

// ---------- records ----------
function records(rows) {
  const q = $('g-q').value.trim().toLowerCase();
  const shown = q ? rows.filter((r) => [r.st, r.s, r.e, r.co, r.mo, r.c, r.i, r.it, r.ss, r.fd, r.so, r.sf, r.sz, r.mf, r.ym].some((v) => v.toLowerCase().includes(q))) : rows;
  const latest = shown.slice().sort((a, b) => (a.d + a.t < b.d + b.t ? 1 : -1)).slice(0, 200);
  $('g-count').textContent = `${fmt.format(shown.length)} records${q ? ' match the search' : ' in view'}${shown.length > 200 ? '; showing the latest 200 (the download includes all of them)' : ''}.`;
  GSHOWN = shown; GLATEST = latest;
  const tb = $('g-rows'); tb.replaceChildren();
  if (!latest.length) { const tr = mk('tr'), td = mk('td', 'empty', 'No records match.'); td.colSpan = 21; tr.append(td); tb.append(tr); gSyncPick(); return; }
  for (const r of latest) {
    const tr = mk('tr', GPICK.has(r.id) ? 'picked' : '');
    const ck = mk('td', 'ck'), cb = mk('input'); cb.type = 'checkbox'; cb.checked = GPICK.has(r.id); cb.setAttribute('aria-label', `Tick record ${dLong(r.d)} ${r.t} ${r.st}`);
    cb.addEventListener('change', () => { if (cb.checked) GPICK.add(r.id); else GPICK.delete(r.id); tr.classList.toggle('picked', cb.checked); gSyncPick(); });
    ck.append(cb); tr.append(ck);
    const dash = (v) => v || '—';
    tr.append(mk('td', 'nw', dLong(r.d)), mk('td', 'num', r.t), mk('td', 'nw', r.s), mk('td', null, r.st), mk('td', 'num', r.kv),
      mk('td', null, r.i), mk('td', null, dash(r.it)), mk('td', 'wide', dash(r.ss)), mk('td', 'wide', dash(r.fd)), mk('td', 'wide', dash(r.so)), mk('td', 'wide', dash(r.sf)),
      mk('td', null, r.e), mk('td', null, r.co), mk('td', null, dash(r.sz)), mk('td', null, dash(r.mf)), mk('td', 'num', dash(r.ym)), mk('td', null, r.mo), mk('td', null, r.c),
      mk('td', 'num r', fmt.format(r.cu)), mk('td', 'num r', fmt.format(r.du)));
    tb.append(tr);
  }
  gSyncPick();
}

// ---------- repeated breakdowns by section ----------
// A section is the stretch between a substation and a feeder. Use Substation + Feeder where both are recorded,
// else the supply source + supply feeder. Keyed with the station so names reused in two places stay apart.
function sectionOf(r) {
  if (r.ss && r.fd) return { from: r.ss, to: r.fd, key: `${r.st}|${r.ss}|${r.fd}` };
  const sf = r.sf.replace(/\s*-\s*$/, '');
  if (r.so && sf) return { from: r.so, to: sf, key: `${r.st}|${r.so}|${sf}` };
  return null;
}
const REP_LIMIT = 150;
let repOpen = '';
function repeated(rows, P) {
  const q = $('g-rep-q').value.trim().toLowerCase();
  const by = new Map(); let none = 0;
  for (const r of rows) {
    const sc = sectionOf(r);
    if (!sc) { none++; continue; }
    if (!by.has(sc.key)) by.set(sc.key, { ...sc, st: r.st, s: r.s, list: [] });
    by.get(sc.key).list.push(r);
  }
  const top = (list, k) => { const m = new Map(); for (const r of list) m.set(r[k], (m.get(r[k]) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1])[0]; };
  let reps = [...by.values()].filter((o) => o.list.length >= 2);
  const nRep = reps.length, nBd = reps.reduce((a, o) => a + o.list.length, 0);
  if (q) reps = reps.filter((o) => [o.from, o.to, o.st, o.s].some((v) => v.toLowerCase().includes(q)));
  for (const o of reps) o.list.sort((a, b) => (a.d + a.t < b.d + b.t ? 1 : -1));
  reps.sort((a, b) => b.list.length - a.list.length || (a.list[0].d + a.list[0].t < b.list[0].d + b.list[0].t ? 1 : -1));
  $('g-rep-note').textContent = `${fmt.format(nRep)} sections had 2 or more breakdowns in ${P.label === 'All years' ? 'all years' : P.label}, ${fmt.format(nBd)} breakdowns in all.`
    + ` A section is substation → feeder (or supply source → supply feeder where those are blank). Click a row to see its breakdowns.`
    + (none ? ` ${fmt.format(none)} breakdowns in view have neither recorded and are left out.` : '');
  const tb = $('g-rep-rows'); tb.replaceChildren();
  if (!reps.length) { const tr = mk('tr'), td = mk('td', 'empty', q ? 'No repeated section matches the search.' : 'No section had more than one breakdown with these filters.'); td.colSpan = 8; tr.append(td); tb.append(tr); $('g-rep-more').textContent = ''; return; }
  for (const o of reps.slice(0, REP_LIMIT)) {
    const L = o.list, open = repOpen === o.key;
    const gap = Math.round((Date.parse(L[0].d) - Date.parse(L[1].d)) / 864e5);
    const tr = mk('tr', 'sec'); tr.tabIndex = 0; tr.setAttribute('role', 'button'); tr.setAttribute('aria-expanded', String(open));
    const sec = mk('td', 'wide'); sec.append(mk('span', null, o.from + ' → ' + o.to));
    const stc = mk('td', 'nw', o.st); stc.append(mk('span', 'sub', o.s));
    const cnt = mk('td', 'r'); cnt.append(mk('span', 'cnt', fmt.format(L.length)));
    const tc = top(L, 'c'), tco = top(L, 'co');
    tr.append(mk('td', 'tg', open ? '▾' : '▸'), sec, stc, cnt, mk('td', 'nw', dLong(L[0].d)), mk('td', 'num r', gap === 0 ? 'Same day' : fmt.format(gap)),
      mk('td', null, `${tc[0]}${tc[1] < L.length ? ` (${tc[1]} of ${L.length})` : ''}`), mk('td', null, `${tco[0]}${tco[1] < L.length ? ` (${tco[1]} of ${L.length})` : ''}`));
    const flip = () => { repOpen = open ? '' : o.key; repeated(rows, P); };
    tr.addEventListener('click', flip);
    tr.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); flip(); } });
    tb.append(tr);
    if (open) L.forEach((r, i) => {
      const dt = mk('tr', 'det'), nx = L[i + 1];
      const gapR = nx ? Math.round((Date.parse(r.d) - Date.parse(nx.d)) / 864e5) : null;
      // columns line up with the headings: equipment · kV · — · date · days since the one before · cause · component
      const when = mk('td', 'nw'); when.append(mk('b', null, dLong(r.d)), mk('span', 'sub', r.t));
      dt.append(mk('td'), mk('td', null, `${r.e} · ${r.mo}`), mk('td', 'num', r.kv === 'Unknown' ? '' : `${r.kv} kV`), mk('td'),
        when, mk('td', 'num r', gapR == null ? '' : gapR === 0 ? 'Same day' : `${fmt.format(gapR)} after`), mk('td', null, r.c), mk('td', null, r.co + (r.sz ? ` (${r.sz})` : '')));
      tb.append(dt);
    });
  }
  $('g-rep-more').textContent = reps.length > REP_LIMIT ? `Showing the top ${REP_LIMIT} of ${fmt.format(reps.length)}. Use the filters or search to narrow it down.` : '';
}

// ---------- ticks & Excel download ----------
const GPICK = new Set();  // ticked record ids
let GSHOWN = [], GLATEST = [];
function gSyncPick() {
  const n = GPICK.size, inView = GLATEST.filter((r) => GPICK.has(r.id)).length, all = $('g-sel-all');
  all.checked = GLATEST.length > 0 && inView === GLATEST.length;
  all.indeterminate = inView > 0 && inView < GLATEST.length;
  $('g-sel-clear').hidden = !n;
  $('g-dl-l').textContent = n ? `Download ${fmt.format(n)} ticked` : `Download Excel (${fmt.format(GSHOWN.length)})`;
}
const redrawRecords = () => { const P = curPeriod(); records(ROWS.filter((r) => inRange(r, P) && match(r))); };
function gDownload() {
  const recs = (GPICK.size ? ROWS.filter((r) => GPICK.has(r.id)) : GSHOWN).slice().sort((a, b) => (a.d + a.t < b.d + b.t ? 1 : -1));
  if (!recs.length) return;
  const btn = $('g-dl'); btn.disabled = true; $('g-dl-l').textContent = 'Preparing…';
  setTimeout(() => {  // let the label paint before the work
    const head = ['Date', 'Time', 'State', 'Station', 'kV', 'Installation', 'Insulation type', 'Substation', 'Feeder', 'Supply source', 'Supply feeder', 'Equipment', 'Component', 'Size', 'Manufacturer', 'Year manufactured', 'Failure mode', 'Failure cause', 'Customers interrupted', 'Interruption (min)', 'SAIDI (min)', 'Section'];
    const body = recs.map((r) => { const sc = sectionOf(r); return [{ date: r.d }, r.t, r.s, r.st, r.kv === 'Unknown' ? 'Unknown' : +r.kv, r.i, r.it, r.ss, r.fd, r.so, r.sf, r.e, r.co, r.sz, r.mf, /^\d{4}$/.test(r.ym) ? +r.ym : r.ym, r.mo, r.c, r.cu, r.du, r.sa / 1e6, sc ? `${sc.from} → ${sc.to}` : '']; });
    window.saveXlsx(`lgbnet-${GPICK.size ? 'ticked' : 'records'}-${new Date().toISOString().slice(0, 10)}.xlsx`, 'LGBNET', head, body, [13, 7, 18, 20, 6, 13, 11, 30, 28, 30, 28, 20, 20, 22, 16, 10, 24, 28, 12, 12, 12, 50])
      .finally(() => { btn.disabled = false; gSyncPick(); });
  }, 30);
}

// ---------- draw ----------
function draw() {
  const P = curPeriod();
  const sel = $('g-period');
  if (sel.options.length !== periods().length) sel.replaceChildren(...periods().map((p) => new Option(p.label, p.id)));
  sel.value = P.id;
  const inP = ROWS.filter((r) => inRange(r, P));
  const rows = inP.filter((r) => match(r));
  const any = FILTERS.some((k) => G[k].size);
  $('g-reset').hidden = !any;
  $('g-showing').replaceChildren(mk('b', null, fmt.format(rows.length)), ` of ${fmt.format(inP.length)} breakdowns`);
  for (const k of FILTERS) syncMenu(k, counts(inP.filter((r) => match(r, k)), k).sort(k === 'kv' ? (a, b) => (+a.v || 1e9) - (+b.v || 1e9) : (a, b) => (a.v < b.v ? -1 : 1)));
  filterChips($('g-reset').closest('.fbar'));

  // headline figures
  const now = sums(rows);
  const prevRows = P.prev ? ROWS.filter((r) => inRange(r, P.prev) && match(r)) : null;
  const before = prevRows ? sums(prevRows) : null;
  $('g-k-n').textContent = fmt.format(now.n);
  $('g-k-cu').textContent = compact.format(now.cu);
  $('g-k-sa').textContent = fmt1.format(now.sa) + ' min';
  $('g-k-du').textContent = fmt.format(Math.round(now.du)) + ' min';
  const pl = P.prev ? P.prev.label : '';
  change($('g-k-n-s'), now.n, before && before.n, pl);
  change($('g-k-cu-s'), now.cu, before && before.cu, pl);
  change($('g-k-sa-s'), now.sa, before && before.sa, pl);
  change($('g-k-du-s'), now.du, before && before.du, pl);

  // summary sentence
  // verdict band: improving / slight increase / worsening, as on the PDF report
  const lede = $('g-lede');
  if (!rows.length) { lede.className = 'verdict'; lede.replaceChildren(mk('div', 'v-word', 'No breakdowns match these filters')); }
  else {
    const st = counts(rows, 's'), cs = counts(rows, 'c').filter((x) => x.v !== 'Not recorded');
    const cN = before && before.n ? ((now.n - before.n) / before.n) * 100 : null, rN = cN == null ? null : Math.round(cN);
    const partial = P.id !== 'all' && P.end.slice(5) !== '12-31', y4 = P.id.slice(0, 4);
    lede.className = 'verdict ' + (rN == null ? 'v-none' : rN <= 0 ? 'v-good' : rN <= 5 ? 'v-warn' : 'v-bad');
    const main = mk('div', 'v-main');
    main.append(mk('div', 'v-word', rN == null ? (P.id === 'all' ? 'All years' : P.label) : rN <= 0 ? 'Improving' : rN <= 5 ? 'Slight increase' : 'Worsening'));
    const line = mk('div', 'v-line');
    if (cN == null) line.append(`${fmt.format(now.n)} breakdowns${P.prev ? '' : ', no earlier period to compare'}`);
    else line.append(`Breakdowns ${cN >= 0 ? 'up' : 'down'} `, mk('b', null, `${Math.abs(cN).toFixed(1)}%`), ` on the ${pl}: ${fmt.format(now.n)} against ${fmt.format(before.n)}`);
    main.append(line);
    lede.replaceChildren(main);
    if (partial) { const a = mk('div', 'v-ann'); a.append(mk('b', null, '≈ ' + fmt.format(Math.round(now.n * dayOfY(`${y4}-12-31`) / dayOfY(P.end)))), mk('span', null, `${y4} annualised`)); lede.append(a); }
    const facts = mk('ul', 'v-facts');
    const fact = (k, v, n) => { const li = mk('li'); li.append(mk('small', null, k), mk('b', null, v), mk('span', null, n)); facts.append(li); };
    if (!G.s.size || G.s.size > 1) fact('Most breakdowns', st[0].v, fmt.format(st[0].n));
    else { const sn = counts(rows, 'st'); if (sn.length) fact('Busiest station', sn[0].v, fmt.format(sn[0].n)); }
    if (cs.length) fact('Leading cause', cs[0].v, `${cs[0].pct}%`);
    const eq = counts(rows, 'e').filter((x) => x.v !== 'Not recorded'); if (eq.length) fact('Most failed equipment', eq[0].v, `${eq[0].pct}%`);
    lede.append(facts);
  }

  // charts
  trend(ROWS.filter((r) => match(r)));
  const stateList = counts(inP.filter((r) => match(r, 's')), 's');
  drawMap(stateList);
  stateTable(ROWS.filter((r) => match(r, 's')));
  const inPrev = P.prev ? ROWS.filter((r) => inRange(r, P.prev)) : null;
  const yoy = (k, list) => withYoY(list, k, P, inPrev && inPrev.filter((r) => match(r, k)));
  bars($('g-c-e'), yoy('e', counts(inP.filter((r) => match(r, 'e')), 'e').slice(0, 10)), 'e');
  bars($('g-c-c'), yoy('c', counts(inP.filter((r) => match(r, 'c')), 'c').slice(0, 10)), 'c');
  bars($('g-c-i'), yoy('i', counts(inP.filter((r) => match(r, 'i')), 'i')), 'i');
  bars($('g-c-kv'), yoy('kv', counts(inP.filter((r) => match(r, 'kv')), 'kv').map((r) => ({ ...r, label: kvLabel(r.v) }))), 'kv');
  const stateOf = new Map(ROWS.map((r) => [r.st, r.s]));
  bars($('g-c-st'), yoy('st', counts(inP.filter((r) => match(r, 'st')), 'st').slice(0, 10)), 'st', (v) => stateOf.get(v));
  const pt = P.id !== 'all' && P.end.slice(5) !== '12-31';
  [$('g-key')].forEach((e) => { e.textContent = !P.prev && !pt ? '' : `${P.prev ? `▲ red = more than the ${P.prev.label}, ▼ green = fewer.` : ''}${pt ? ` ≈ annualised = so far × ${dayOfY(P.id + '-12-31')}/${dayOfY(P.end)} days (an estimate).` : ''}`; });
  stateSummary(rows, P);
  repeated(rows, P);
  records(rows);
}

// ---------- start & live refresh ----------
function setData(rows) {
  ROWS = rows;
  rows.forEach((r, i) => { r.id = i; });
  if (typeof GPICK !== 'undefined') GPICK.clear();  // new data: old ticks no longer point at the same records
  MAXD = rows.reduce((m, r) => (r.d > m ? r.d : m), '');
  PERIODS = buildPeriods();
  const ids = periods().map((p) => p.id);
  if (!ids.includes(G.period)) G.period = ids[0];
  for (const k of FILTERS) { const vals = new Set(rows.map((r) => r[k])); for (const v of [...G[k]]) if (!vals.has(v)) G[k].delete(v); }
}
async function loadLive() {
  const st = $('g-status'), live = $('g-live'), btn = $('refresh');
  btn.disabled = true; st.textContent = 'Loading latest LGBNET data (about 6 MB)…';
  try {
    const res = await fetch(SHEET_CSV + '&t=' + Date.now(), { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const rows = cleanG(parseCSV(await res.text()));
    if (rows.length < 10) throw new Error('unexpected sheet layout');
    setData(rows); draw();
    live.className = 'live on';
    st.textContent = `Live from Google Sheet (LGBNET) · ${fmt.format(rows.length)} records · updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  } catch (e) {
    live.className = 'live off';
    st.textContent = 'Sheet unreachable · showing saved copy (__UPDATED__)';
  }
  btn.disabled = false;
}

let started = false;
// __REPORT_JS__

window.startLgbnet = () => {
  if (started) return;
  started = true;
  setData(decode(JSON.parse($('lgbnet-data').textContent)));
  FILTERS.forEach(makeMenu);
  $('g-period').addEventListener('change', (e) => { G.period = e.target.value; draw(); });
  $('g-reset').addEventListener('click', () => { FILTERS.forEach((k) => G[k].clear()); draw(); });
  $('g-report').addEventListener('click', downloadReport);
  $('g-st-back').addEventListener('click', () => { G.s.clear(); draw(); });
  $('g-sum-close').addEventListener('click', () => { G.s.clear(); draw(); });
  $('g-sum-copy').addEventListener('click', () => {
    const bt = $('g-sum-copy'), done = (t) => { bt.textContent = t; setTimeout(() => { bt.textContent = 'Copy summary'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(SUMTEXT).then(() => done('Copied ✓'), () => done('Copy failed'));
    else done('Copy failed');
  });
  document.querySelectorAll('#g-map-mode button').forEach((bt) => bt.addEventListener('click', () => {
    if (mapMode !== bt.dataset.v) mapItem = '';
    mapMode = bt.dataset.v;
    document.querySelectorAll('#g-map-mode button').forEach((x) => x.setAttribute('aria-pressed', String(x === bt)));
    drawMap(counts(inP_s(), 's'));
  }));
  $('g-map-item').addEventListener('change', (e) => { mapItem = e.target.value; drawMap(counts(inP_s(), 's')); });
  document.querySelectorAll('#g-map-unit button').forEach((bt) => bt.addEventListener('click', () => {
    mapUnit = bt.dataset.v;
    document.querySelectorAll('#g-map-unit button').forEach((x) => x.setAttribute('aria-pressed', String(x === bt)));
    drawMap(counts(inP_s(), 's'));
  }));
  $('g-sel-all').addEventListener('change', (e) => { GLATEST.forEach((r) => (e.target.checked ? GPICK.add(r.id) : GPICK.delete(r.id))); redrawRecords(); });
  $('g-sel-clear').addEventListener('click', () => { GPICK.clear(); redrawRecords(); });
  $('g-dl').addEventListener('click', gDownload);
  $('g-rep-q').addEventListener('input', () => { const P = curPeriod(); repeated(ROWS.filter((r) => inRange(r, P) && match(r)), P); });
  $('g-q').addEventListener('input', () => records(((P) => ROWS.filter((r) => inRange(r, P) && match(r)))(curPeriod())));
  let lastW = 0;
  new ResizeObserver(() => {
    const w = $('g-trend').clientWidth;
    if (w && w !== lastW) { lastW = w; trend(ROWS.filter((r) => match(r))); drawMap(counts(inP_s(), 's')); }
  }).observe($('g-trend'));
  draw();
  loadLive();
};
window.refreshLgbnet = loadLive;
window.lgbnetTest = { decode, cleanG, parseCSV, makeReport };
}

// ===== tabs =====
{
  const tabs = { log: 'tab-log', lgbnet: 'tab-lgbnet', training: 'tab-training', tools: 'tab-tools', tracer: 'tab-tracer', ccf: 'tab-ccf' };
  // The training centre is its own page (training/index.html), shown in a frame that loads
  // the first time the tab is opened and grows to fit its content.
  const startTraining = () => {
    const f = document.getElementById('trainframe');
    if (f.src) return;
    const fit = () => {
      try {
        const d = f.contentDocument;
        if (d && d.documentElement) f.style.height = d.documentElement.scrollHeight + 'px';
      } catch (e) { /* not same-origin (e.g. opened from file://): keep the minimum height */ }
    };
    f.addEventListener('load', () => {
      fit();
      try { new ResizeObserver(fit).observe(f.contentDocument.documentElement); } catch (e) {}
    });
    f.src = f.dataset.src;
  };
  // Cable Tools, Cable Tracer and the cross-country fault guide are their own pages too (cable-tools/index.html,
  // cable-tracer/index.html, cross-country-fault/index.html). Their views are short or long, so the frame
  // follows the height of the page's content, and switching tool scrolls back to the top of the frame.
  const startTools = (frame = 'toolframe') => {
    const f = document.getElementById(frame);
    if (f.src) return;
    const fit = () => {
      try {
        const b = f.contentDocument && f.contentDocument.body;
        if (b) f.style.height = b.scrollHeight + 'px';
      } catch (e) { /* not same-origin (e.g. opened from file://): keep the minimum height */ }
    };
    f.addEventListener('load', () => {
      fit();
      try {
        new ResizeObserver(fit).observe(f.contentDocument.body);
        f.contentWindow.addEventListener('hashchange', () => {
          const top = f.getBoundingClientRect().top, nav = document.querySelector('.top').offsetHeight;
          if (top < nav) window.scrollBy({ top: top - nav - 10 });
        });
      } catch (e) {}
    });
    f.src = f.dataset.src + '?t=' + Math.floor(Date.now() / 6e4);  // new address each minute, so an updated tool is never hidden by an old saved copy
  };
  const show = () => {
    const id = location.hash.slice(1) in tabs ? location.hash.slice(1) : 'log';
    const data = id === 'log' || id === 'lgbnet';  // both breakdown sources live under the one "Breakdown Data" tab
    for (const [k, panel] of Object.entries(tabs)) document.getElementById(panel).hidden = k !== id;
    for (const k of ['data', 'training', 'tools', 'tracer', 'ccf']) document.getElementById('tabbtn-' + k).setAttribute('aria-selected', String(data ? k === 'data' : k === id));
    document.getElementById('subtabs').hidden = !data;
    for (const k of ['log', 'lgbnet']) { const b = document.getElementById('subbtn-' + k); if (k === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
    if (id === 'lgbnet') window.startLgbnet();
    if (id === 'training') startTraining();
    if (id === 'tools') startTools();
    if (id === 'tracer') startTools('tracerframe');
    else { try { document.getElementById('tracerframe').contentDocument.querySelectorAll('video').forEach(v => v.pause()); } catch (e) { /* not loaded yet */ } }
    if (id === 'ccf') startTools('ccfframe');
    else { try { document.getElementById('ccfframe').contentDocument.getElementById('vid').pause(); } catch (e) { /* not loaded yet */ } }
    document.body.classList.toggle('on-training', id === 'training');
    document.body.classList.toggle('on-tools', id === 'tools' || id === 'tracer' || id === 'ccf');
    window.dispatchEvent(new Event('resize'));
  };
  window.addEventListener('hashchange', () => { show(); window.scrollTo({ top: 0 }); });
  document.getElementById('refresh').addEventListener('click', () => (location.hash === '#lgbnet' ? window.refreshLgbnet() : window.refreshLog()));
  show();
}
