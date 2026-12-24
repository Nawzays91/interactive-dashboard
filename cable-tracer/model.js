// Simplified field models. Not taken from the manual.
const SEP = 0.4; // assumed antenna spacing, m
function field(x, h, L) { let H = 0, V = 0; for (const l of L) { const D = l.d + h, u = x - l.x, q = D * D + u * u; H += l.i * D / q; V += l.i * u / q; } return [H, V]; }
function respond(x, lift, L) {
  const [hb, vb] = field(x, lift, L), [ht] = field(x, lift + SEP, L);
  const ratio = hb / ht, depth = ratio > 1 ? SEP / (ratio - 1) : NaN;
  return { peak: Math.abs(hb - ht), broad: Math.abs(hb), nul: Math.abs(vb), side: Math.sign(vb * hb), depth, cur: Math.abs(hb * depth), tilt: Math.abs(vb / hb) };
}
function survey(lift, L) {
  let px = 0, m = { peak: 0, broad: 0, nul: 0 }; const z = []; let prev = null;
  for (let k = -600; k <= 600; k++) { const x = k / 200, r = respond(x, lift, L);
    if (r.peak > m.peak) { m.peak = r.peak; px = x; } m.broad = Math.max(m.broad, r.broad); m.nul = Math.max(m.nul, r.nul);
    const v = field(x, lift, L)[1]; if (prev !== null && prev * v <= 0) z.push(x); prev = v; }
  const nx = z.length ? z.reduce((a, b) => Math.abs(b - px) < Math.abs(a - px) ? b : a) : null;
  return { px, nx, m };
}
// Induction coupling onto a long cable, from a transmitter u metres to one side. Upright: strongest directly over the cable. On its side: zero directly over it.
const TXH = 0.2; // assumed height of the transmitter coil, m
const couple = (depth, u, side) => { const D = depth + TXH; return (side ? u : D) / (D * D + u * u); };
function sources(src, d, s, c, tx, side) { const dn = Math.max(.4, d - .15);
  if (src !== 'ind') return [{ x: 0, d, i: 1 }, { x: s, d: dn, i: -Math.abs(c) / 100 }];
  const k = d + TXH; return [{ x: 0, d, i: couple(d, -tx, side) * k }, { x: s, d: dn, i: couple(dn, s - tx, side) * k }]; }
const FRAME = 0.7, FD = 1.2, REFDB = 60, FLOOR = 20; // assumed A-frame width, cable depth, scale
const refV = 1 / (2 - FRAME / 2) - 1 / (2 + FRAME / 2);
function aframe(x, faults) {
  const V = p => faults.reduce((s, f) => s + f.i / Math.hypot(p - f.x, FD), 0);
  const dv = V(x + FRAME / 2) - V(x - FRAME / 2), db = REFDB + 20 * Math.log10(Math.abs(dv) / refV + 1e-9);
  return { db: Math.max(db, FLOOR - 4), dir: db < FLOOR ? 0 : Math.sign(dv) };
}
// Planner: power cable only. Dead = direct connection. Live = clamp, live lead, or no contact.
const has = (tx, hz, c) => TX[tx].f.some(f => f.hz === hz && f.m.includes(c) && f.l.includes('82'));
function plan(cable, a) {
  const o = { warn: [], set: [] }, cd = a.tx !== 'tx5';
  if (cable === 'dead') {
    o.code = 'D'; o.method = 'Direct connection'; o.proc = 'd-direct'; o.pg = '22–23, 32–33';
    o.warn.push('Prove the cable dead first. Transmitter off before you connect or disconnect.');
    o.set.push('Red to the cable, black to an earth stake far away at 90° to the route', 'Do not earth to anything other buried lines are bonded to');
    if (a.goal === 'fault') { o.hz = 0; o.freq = '8KFF'; o.ant = 'A-frame, fault-find mode'; o.proc = 'd-sheath'; o.pg = '34–35'; o.why = 'The 8 kHz fault-find signal suits sheath faults on cables. It leaks to earth where the sheath is damaged, and the A-frame points to it.';
      o.set.push('Remove earth bonds from the cable for the survey, then put them back', 'Take a reference dB reading 2 m from the earth stake'); if (a.run === 'long') o.set.push(cd ? 'Use BOOST on a long or high-resistance cable' : 'A Tx-10 with BOOST gives more output on a long cable');
      o.warn.push('8KFF can output high voltage. Guard exposed conductors and tell anyone working on the cable.'); return o; }
    if (a.goal === 'identify' && cd) { o.hz = 512; o.freq = '256 / 512 Hz CD'; o.proc = 'd-cd'; o.pg = '36–37'; o.why = 'Current Direction shows which way the signal flows. Forward is your cable; reversed is a neighbour carrying the return.'; o.set.push('Reset CD near the transmitter each time you select it'); }
    else if (a.goal === 'identify' || a.busy || a.run === 'long') { o.hz = 512; o.freq = '512 Hz'; o.why = 'Low frequency travels furthest and strays least onto neighbouring cables.'; }
    else { o.hz = 8192; o.freq = '8 kHz'; o.why = 'The best general-purpose choice: clear of power harmonics, with limited stray coupling.'; }
    if (a.busy || a.goal === 'identify') o.set.push('If you can reach both ends, use a double-ended connection to remove the ground return');
    o.set.push('If the signal is weak, improve the earth first, then set MAX V to HIGH (90 V)');
  } else {
    if (a.goal === 'identify' && cd && a.access === 'clamp') { o.code = 'K'; o.method = 'CD clamp'; o.hz = 512; o.freq = '256 / 512 Hz CD'; o.proc = 'l-cd'; o.pg = '36–37, 46'; o.why = 'Current Direction shows which way the signal flows. Forward is your cable; reversed is a neighbour carrying the return.'; o.set.push('Use the transmitter CD clamp, not a standard clamp', 'Reset CD near the transmitter each time you select it'); }
    else if (a.access === 'clamp') { o.code = 'C'; o.method = 'Transmitter clamp'; o.hz = 8192; o.freq = '8 kHz'; o.proc = 'l-clamp2'; o.pg = '23, 45–46'; o.why = 'The clamp puts signal on an insulated live cable without a direct connection or an outage.'; o.set.push('Jaws fully closed', 'Cable earthed both sides of the clamp, or buried either side'); }
    else if (a.access === 'lead') { o.code = 'L'; o.method = 'Live plug or live cable connector'; o.hz = 8192; o.freq = '8 kHz'; o.proc = 'pin'; o.pg = '22, 33, 46, 60'; o.why = 'These accessories are made for connecting to energised lines. The standard direct connection lead is not.'; o.set.push('Follow the instructions supplied with the connector');
      o.warn.push('Only for people licensed to work on live cables. The manual gives no voltage rating for these connectors, so check it before use. Do not assume they suit high voltage.'); }
    else { o.code = 'I'; o.method = 'Power mode, then induction'; o.hz = 32768; o.freq = '50 / 60 Hz, then 33 kHz'; o.proc = 'l-power'; o.pg = '22–23, 26–27'; o.why = 'A loaded cable may radiate enough to find without a transmitter. If not, 33 kHz is easy to induce from the surface.'; o.set.push('Use Power Filters to separate cables that run together', 'For induction, put the transmitter directly over your cable and in line with it. To keep signal off a neighbour, lay it on its side directly over that neighbour (p. 32)', 'For induction, keep the transmitter at least 10 m from the locator, 15 m for depth');
      o.warn.push('Some live cables give no signal in Power mode. No signal does not mean no cable.', 'Induction couples to every nearby conductor. Confirm the cable some other way before you mark it.'); }
    if (o.code === 'C' || o.code === 'K') o.warn.push('Never clamp around uninsulated live conductors. Connect the clamp to the transmitter before it goes on the cable.');
    o.warn.push('Do not use the standard direct connection lead on a live cable.');
    if (a.goal === 'identify' && !cd) o.set.push('Tx-5 has no Current Direction. Confirm with a locator clamp or stethoscope where the cable is exposed');
    else if (a.goal === 'identify' && o.code !== 'K') o.set.push('For positive identification, find a point where a CD clamp fits');
    if (a.run === 'long' && o.code === 'C') o.set.push('Signal fades with distance. Move the clamp along if you can, or use a CD clamp at a lower frequency');
  }
  const busy = a.busy || a.goal === 'identify';
  o.ant = busy ? 'Peak+ with null arrows' : a.deep ? 'Broad Peak, then Peak' : 'Guidance to trace, Peak to mark';
  if (busy) o.set.push('Compare current readings. Your cable has the highest current, not always the strongest signal');
  if (a.deep) o.set.push('Broad Peak finds weak, deep signals. Go back to Peak to pinpoint');
  return o;
}
// Frequency: cable treated as one conductor with earth return (transmission line with simplified Carson earth return), per km.
// Reflections from the far end are ignored, so this is the average fade, not the local ripple.
const MU = 4e-7 * Math.PI;
function line1(hz, { rho, C, R, G }) {
  const w = 2 * Math.PI * hz, r = .04, De = 659 * Math.sqrt(rho / hz), Zr = R + w * MU / 8 * 1000, Zi = w * MU / (2 * Math.PI) * Math.log(Math.max(De / r, 3)) * 1000;
  // jacket (G + jwC) in series with the soil around it
  const m = G * G + (w * C) ** 2, pr = G / m + rho / (2 * Math.PI) * 5 / 1000, pi = -w * C / m, q = pr * pr + pi * pi, Yr = pr / q, Yi = -pi / q;
  const a = Zr * Yr - Zi * Yi, b = Zr * Yi + Zi * Yr; return Math.sqrt((Math.hypot(a, b) + a) / 2); // nepers per km
}
const SHEATH = { good: { mid: .0003, lo: 0, hi: .003 }, leaky: { mid: .02, lo: .005, hi: .05 } }; // S per km, assumed
function fade(hz, sheath) {
  const g = SHEATH[sheath], mid = line1(hz, { rho: 100, C: 1e-6, R: .5, G: g.mid }); let lo = mid, hi = mid;
  for (const rho of [30, 1000]) for (const C of [.5e-6, 1.6e-6]) for (const R of [.1, 1]) for (const G of [g.lo, g.hi]) { const a = line1(hz, { rho, C, R, G }); lo = Math.min(lo, a); hi = Math.max(hi, a); }
  return { mid, lo, hi };
}
// Stray signal on a neighbour with no shared earths: 300 m alongside, loop closed only through its jacket capacitance.
function stray(hz, s) {
  const w = 2 * Math.PI * hz, De = 659 * Math.sqrt(100 / hz), k = .3, ln = r => Math.log(Math.max(De / r, 1.5)) * MU / (2 * Math.PI) * 1000 * k;
  return w * ln(s) / Math.hypot(10, w * ln(.04) + 8 / (w * 1e-6 * k));
}
const usable = (hz, d) => .5 * Math.sqrt(8192 / hz) * d; // assumed smallest current that still gives a clean reading, mA
