{
const $ = i => document.getElementById(i), R = Math.round, cl = (v, a, b) => Math.min(b, Math.max(a, v));
const VIEWS = { locate: 'Pinpoint', learn: 'Learn', videos: 'Videos', fault: 'Sheath fault', plan: 'Plan', frequencies: 'Frequencies', depth: 'Depth check', procedures: 'Procedures', reference: 'Look up' };
const KEY = 'rd8200-v1';
let S = { x: -0.9, d: 1, c: -40, s: 0.9, src: 'con', at: 'term', hz: 8192, km: .5, mi: 0, le: { part: 'method', step: 0, seen: {}, sit: -1, q: 0, tried: [], done: {} }, sheath: 'good', tx: 0, side: false, task: 'mark', mode: 'Peak+', arrows: 'null', lift: false,
  fx: 2, faults: [{ x: 63.4, i: 1 }], log: [], marks: [], show: false,
  cable: 'live', j: { goal: 'trace', access: 'clamp', run: 'short', busy: true, deep: false, tx: 'tx10' }, calc: {}, dc: {}, proc: 'pin', ticks: {}, q: '', cat: '' };
const load = o => { if (o && typeof o === 'object') S = { ...S, ...o, j: { ...S.j, ...o.j }, le: { ...S.le, ...o.le } }; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const press = (el, on) => el.setAttribute('aria-pressed', on);
const T = (x, y, t, a = '') => `<text x="${x}" y="${y}" fill="#fff" ${a}>${t}</text>`;

// ---------- views
document.querySelector('nav').innerHTML = Object.entries(VIEWS).map(([k, v]) => `<a href="#${k}">${v}</a>`).join('');
function route() { const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'locate';
  for (const k in VIEWS) $('v-' + k).hidden = k !== v;
  $('v-videos').dataset.c = S.cable; if (v !== 'videos') for (const q of document.querySelectorAll('video')) q.pause();
  document.querySelectorAll('nav a').forEach(a => { if (a.hash === '#' + v) { a.setAttribute('aria-current', 'page'); a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else a.removeAttribute('aria-current'); });
  drawLocate(); drawFault(); }

// ---------- pinpoint
const MODES = {
  'Peak': 'Most sensitive and accurate for position and depth. Mark where the bar graph is highest.',
  'Peak+': 'Peak bar graph plus arrows. Null arrows expose distortion; guidance arrows get you there faster. On the locator, hold the antenna key to swap.',
  'Guidance': 'Arrows shorten and the needle centres as you reach the cable. For fast tracing, not for the final mark.',
  'Broad Peak': 'One antenna, wider response. Finds deep or weak cables, with a less exact peak.',
  'Null': 'Minimum directly over the cable. Easily misled by interference, so use it only where no other cables are present.' };
$('modes').innerHTML = Object.keys(MODES).map(m => `<button data-m="${m}">${m}</button>`).join('');
// what the user is doing -> mode, arrows, what to look for
const TASKS = {
  trace: ['Following the cable route', 'Peak+', 'guide', 'Walk along the cable and keep the arrows balanced. Glance at the bar graph to check you are still near the peak.'],
  long: ['Walking a long route quickly', 'Guidance', '', 'Keep the needle centred and walk. Change to Peak+ each time you put down a mark.'],
  mark: ['Marking the exact spot', 'Peak+', 'null', 'Stop where the bar graph is highest and mark there. Then find where the arrows switch direction. Same spot: good mark. Different spot: stay with the peak.'],
  depth: ['Taking a depth reading', 'Peak+', 'null', 'Read depth at the peak, but only if the null is in the same place. If not, try another point along the cable.'],
  weak: ['Signal is weak or the cable is deep', 'Broad Peak', '', 'Use it to find the cable. Then change to Peak+ to mark it, because this peak is less exact.'],
  alone: ['Quick check, no other cable nearby', 'Null', '', 'Look for the lowest reading, near 0%. If there is any other cable around, use Peak+ instead.'],
  which: ['Making sure it is the right cable', '', '', 'Peak and null can agree perfectly over a neighbour. Use Current Direction, or a locator clamp where the cable is exposed.'] };
$('task').innerHTML = Object.entries(TASKS).map(([k, t]) => `<option value="${k}">${t[0]}</option>`).join('');
const useTask = () => { const [, m, w] = TASKS[S.task]; if (m) S.mode = m; if (w) S.arrows = w; drawLocate(); save(); };
$('task').onchange = e => { S.task = e.target.value; useTask(); };
$('advice').onclick = e => { if (e.target.id === 'usem') useTask(); if (e.target.id === 'whichp') { S.proc = S.cable === 'live' ? 'l-cd' : 'd-cd'; drawProc(); save(); location.hash = 'procedures'; } };
function advise() { if (!TASKS[S.task]) S.task = 'mark'; const [, m, w, t] = TASKS[S.task], ok = S.mode === m && (!w || S.arrows === w), nm = m + (w ? ` with ${w === 'null' ? 'null' : 'guidance'} arrows` : '');
  $('task').value = S.task;
  $('advice').innerHTML = !m ? `<b>No antenna mode can tell you</b>${t}<div style="margin-top:10px"><button id="whichp">Show me how</button></div>` : `<b>Use ${nm}</b>${t}` + (ok ? '' : `<div style="margin-top:10px"><button class="go" id="usem">Switch to ${m}</button></div>`); }
const src = () => S.cable === 'live' && S.src === 'ind' ? 'ind' : 'con';
const FQ = [[512, '512 Hz'], [8192, '8 kHz'], [32768, '33 kHz'], [65536, '65 kHz'], [131072, '131 kHz'], [200000, '200 kHz']];
const fq = () => src() === 'ind' && S.hz < 8000 ? 8192 : S.hz, fqn = () => FQ.find(f => f[0] === fq())[1];
const txI = () => src() === 'ind' ? 20 : 100; // assumed current at the transmitter, mA
const level = (a, km = S.km) => txI() * Math.exp(-a * km);
const mA = v => (v >= 10 ? R(v) : v >= 1 ? v.toFixed(1) : v >= .01 ? v.toFixed(2) : 'under 0.01') + ' mA';
const about = v => v < .01 ? 'Under 0.01 mA' : 'About ' + mA(v);
const lines = () => { const L = sources(src(), S.d, S.s, S.c, S.tx, S.side); if (src() !== 'ind') { const c = Math.abs(L[1].i); L[1].i = -(c + (1 - c) * stray(fq(), S.s)); } return L; }, pc = i => R(Math.abs(i) * 100) + '%';
const cm = v => { const n = R(Math.abs(v) * 100); return (v < 0 && n ? '−' : '') + n + ' cm'; };
let sc = 1;
function drawLocate() {
  if ($('v-locate').hidden) return;
  const L = lines(), lift = S.lift ? .05 : 0, r = respond(S.x, lift, L), v = survey(lift, L), ms = S.mode, now = level(fade(fq(), S.sheath).mid), q0 = now / usable(fq(), S.d), e = .22 / Math.max(q0, .02), nz = f => Math.hypot(f, e) / Math.hypot(1, e);
  const el = $('ls'), W = el.clientWidth || 700; sc = W / 5.2;
  const G = Math.max(190, sc * 1.35), H = G + sc * 2.15, X = m => W / 2 + m * sc, top = 26, ph = G - top - 26;
  el.setAttribute('height', H); el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const path = f => { let p = ''; for (let k = 0; k <= 200; k++) { const m = -2.6 + k * .026; p += (k ? 'L' : 'M') + X(m).toFixed(1) + ' ' + (G - 14 - f(respond(m, lift, L)) * ph).toFixed(1); } return p; };
  const wantP = ms !== 'Null' && ms !== 'Broad Peak', wantN = ms === 'Null' || (ms === 'Peak+' && S.arrows === 'null');
  let g = `<rect y="${G}" width="${W}" height="${H - G}" fill="var(--soil)"/><path d="M0 ${G + sc * 1.1}Q${W * .3} ${G + sc * .95} ${W * .6} ${G + sc * 1.15}T${W} ${G + sc}V${H}H0Z" fill="var(--soil2)"/><rect y="${G}" width="${W}" height="9" fill="#33383c"/>`;
  for (let m = .5; m <= 2; m += .5) g += `<path d="M0 ${G + m * sc}h10" stroke="#fff"/>` + T(14, G + m * sc + 5, m + ' m');
  if (wantP) g += `<path d="${path(q => nz(q.peak / v.m.peak))}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  if (ms === 'Broad Peak') g += `<path d="${path(q => nz(q.broad / v.m.broad))}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
  if (wantN) g += `<path d="${path(q => nz(q.nul / v.m.nul))}" fill="none" stroke="#ffb27d" stroke-width="2.5" stroke-dasharray="7 4"/>`;
  g += T(12, 20, ms === 'Null' ? '' : ms === 'Broad Peak' ? 'Broad peak response' : 'Peak response');
  if (wantN) g += `<text x="${ms === 'Null' ? 12 : 125}" y="20" fill="#ffc49b">Null response (dashed)</text>`;
  // lines
  const [a, b] = L, ay = G + a.d * sc, ry = Math.max(9, sc * .09);
  g += `<path d="M${X(0)} ${G + 9}V${ay}" stroke="#fff" stroke-dasharray="3 4"/><circle cx="${X(0)}" cy="${ay}" r="${ry}" fill="#1c1f22" stroke="#ff7a1f" stroke-width="3"/>` + [[0, -.42], [-.38, .25], [.38, .25]].map(([p, q]) => `<circle cx="${X(0) + p * ry}" cy="${ay + q * ry}" r="${ry * .3}" fill="#d99a5b"/>`).join('');
  g += T(X(0) - ry - 8, ay + 5, (S.cable === 'live' ? 'Live cable ' : 'Dead cable ') + pc(a.i), 'text-anchor="end"');
  g += `<circle cx="${X(b.x)}" cy="${G + b.d * sc}" r="${ry * .85}" fill="#8d979d" stroke="#e5eaec" stroke-width="2"/><circle cx="${X(b.x)}" cy="${G + b.d * sc}" r="${ry * .5}" fill="#4c555a"/>`;
  g += T(cl(X(b.x), 45, W - 45), G + b.d * sc + ry + 18, 'Neighbour ' + pc(b.i), 'text-anchor="middle"');
  if (src() === 'ind') { const tx = X(S.tx), q = S.side ? [22, 30] : [38, 22];
    g += `<g opacity=".9"><rect x="${tx - q[0] / 2}" y="${G - q[1]}" width="${q[0]}" height="${q[1]}" rx="5" fill="#8fb6da" stroke="#fff"/><path d="M${tx - q[0] / 2 + 4} ${G - 6}h${q[0] - 8}" stroke="#ff7a1f" stroke-width="4"/></g>` + (() => { const rt = tx > W - 115 ? false : tx < 115 ? true : S.x <= S.tx; return T(tx + (rt ? 25 : -25), G - 8, 'Transmitter', rt ? '' : 'text-anchor="end"'); })(); }
  // locator
  const lx = X(S.x), ty = G - lift * sc, u = Math.min(sc, 130) / 130;
  g += `<g transform="translate(${lx} ${ty}) scale(${u})"><path d="M-9 0L-13 -62L-16 -100H16L13 -62L9 0Z" fill="#dfe6ea"/><path d="M0 0L-0 -100H16L13 -62L9 0Z" fill="#b4c1c9"/><path d="M-8 -14L0 -7L8 -14V-24L0 -17L-8 -24ZM-9 -32L0 -25L9 -32V-42L0 -35L-9 -42Z" fill="#ff7a1f"/><path d="M-5 -100L6 -122H17L10 -100Z" fill="#dfe6ea"/><path d="M2 -118L40 -128L44 -116L8 -106Z" fill="#dfe6ea"/><path d="M12 -118L36 -124L38 -118L14 -111Z" fill="#c5cdb4"/></g>`;
  el.innerHTML = g;
  // LCD
  const near = r.tilt < .3 && r.peak > .85 * v.m.peak && r.depth > 0, show = near && ms !== 'Null' && q0 >= 2;
  const pct = R(100 * nz(ms === 'Null' ? r.nul / v.m.nul : ms === 'Broad Peak' ? r.broad / v.m.broad : r.peak / v.m.peak));
  const arrows = ms === 'Guidance' || ms === 'Null' || ms === 'Peak+', prop = ms === 'Guidance' || (ms === 'Peak+' && S.arrows === 'guide');
  const len = prop ? cl(Math.ceil(r.tilt * 3), 1, 3) : 1, on = arrows && r.tilt > .03 && q0 >= 1, right = r.side < 0;
  $('lcd').innerHTML = `<div class="bar"><i style="width:${pct}%"></i></div><div class="big"><span aria-label="${on && right ? 'move right' : ''}">${on && right ? '▶'.repeat(len) : ''}</span><span>${pct}%</span><span aria-label="${on && !right ? 'move left' : ''}">${on && !right ? '◀'.repeat(len) : ''}</span></div><dl><div><dt>Depth</dt><dd>${show ? r.depth.toFixed(2) + ' m' : '– –'}</dd></div><div><dt>Current</dt><dd>${show ? mA(r.cur * now) : '– –'}</dd></div><div><dt>Mode</dt><dd>${ms}</dd></div></dl>`;
  const off = R(Math.abs(S.x) * 100), pull = off >= 3 ? ` But you are ${off} cm from the real cable, because signal on the neighbour has shifted it.` : ' You are over the cable.', nm = ms === 'Null', goal = nm ? v.nx : v.px, away = R(Math.abs(S.x - goal) * 100);
  $('lhint').innerHTML = goal === null ? '<b>No null within reach</b>The two cables carry similar opposite signals, so Null mode cannot find either one. Use Peak.' : away <= 1 ? (nm ? '<b>You are on the null: a reading near 0% is correct</b>Null mode works backwards. The signal falls to zero over the cable and rises on both sides.' : '<b>You are on the peak: this is the maximum</b>') + pull : `<b>Move ${away} cm ${goal < S.x ? 'left' : 'right'}</b>` + (nm ? 'In Null mode you want the lowest reading, not the highest.' : 'You want the highest reading.');
  if (q0 < 1) $('lhint').innerHTML = `<b>The signal is lost here</b>${about(now)} is left at this distance, so the curve is flat noise. Move closer to the transmitter or choose a lower frequency.`;
  else if (q0 < 2) $('lhint').innerHTML += ' The signal is weak here, so the peak is blunt and depth is not shown.';
  advise(); drawFade(now, q0);
  $('mtxt').innerHTML = MODES[ms] + (ms === 'Peak+' ? ` <button id="sw" style="margin-top:8px">Use ${S.arrows === 'null' ? 'guidance' : 'null'} arrows</button>` : '');
  if ($('sw')) $('sw').onclick = () => { S.arrows = S.arrows === 'null' ? 'guide' : 'null'; drawLocate(); save(); };
  for (const b of $('modes').children) press(b, b.dataset.m === ms); press($('lift'), S.lift);
  $('x').value = S.x; $('d').value = S.d; $('c').value = Math.abs(S.c); $('tx').value = S.tx; $('s').value = S.s;
  $('xo').textContent = cm(S.x) + ' from cable'; $('do').textContent = S.d.toFixed(2) + ' m'; $('so').textContent = S.s.toFixed(2) + ' m';
  $('co').textContent = S.c ? Math.abs(S.c) + '%' : 'none';
  const ind = src() === 'ind', live = S.cable === 'live'; $('indw').hidden = !ind; $('atw').hidden = ind || !live; for (const q of $('atw').querySelectorAll('button')) press(q, q.dataset.at === S.at); $('cw').hidden = ind; press($('tside'), S.side);
  $('srcs').innerHTML = (live ? [['con', 'Clamp'], ['ind', 'Induction']] : [['con', 'Direct connection']]).map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === src()}">${t}</button>`).join('');
  $('to').textContent = Math.abs(S.tx) < .03 ? 'over your cable' : Math.abs(S.tx - S.s) < .03 ? 'over the neighbour' : cm(S.tx) + ' from cable';
  const A = Math.abs(a.i), B = Math.abs(b.i);
  $('stxt').innerHTML = !ind ? conText(live) : A < .03 ? '<b>Your cable is nulled out</b>On its side, the transmitter puts almost nothing on the cable directly below. Move it over the neighbour instead.' : B < .03 ? '<b>The neighbour is nulled out</b>Nearly all the signal is on your cable. This is the way to separate two close cables by induction.' : B > A ? `<b>The neighbour has more signal than your cable</b>${pc(b.i)} against ${pc(a.i)}. The peak will lead you to the wrong cable.` : `<b>The neighbour picks up ${R(B / A * 100)}% of your cable's signal</b>${B / A > .3 ? 'Close cables always share induced signal, even with the transmitter over yours.' : 'It is far enough away to matter less.'}`;
  $('stxt').innerHTML += `<div class="bars"><span>Your cable</span><i style="width:${Math.min(100, A * 66)}%"></i><b>${pc(a.i)}</b><span>Neighbour</span><i class="n" style="width:${Math.min(100, B * 66)}%"></i><b>${pc(b.i)}</b></div>`;
  const gap = Math.abs(v.nx - v.px), good = gap < .03, est = v.px - (v.nx - v.px) / 2, up = respond(v.px, lift, L), g0 = survey(0, L), l0 = respond(g0.px, 0, L), l5 = respond(g0.px, .05, L);
  drawSignal(a, b, ind); drawGap(v, est);
  const wrong = Math.abs(v.px - S.s) < Math.abs(v.px);
  $('lsay').innerHTML = good && wrong ? '<b>Peak and null agree, but over the neighbour</b>The signal is clean, so nothing on the locator warns you. This is why you confirm which cable it is before you mark it.' : v.nx === null ? '<b>There is no null to compare with the peak</b>The field is badly distorted. Do not rely on position or depth here.' : good ? `<b>Peak and null agree</b>They fall within ${R(gap * 100)} cm of each other, so the mark can be trusted and the spot suits a depth reading.` : `<b>Peak and null are ${R(gap * 100)} cm apart</b>The field is distorted. The manual's rule puts the cable ${R(gap * 50)} cm beyond the peak, on the side away from the null. Do not rely on depth here.`;
  $('ltruth').innerHTML = `<b>What is really there</b>Peak mark is off by ${R(Math.abs(v.px) * 100)} cm. ${v.nx === null ? '' : `The rule's estimate is off by ${R(Math.abs(est) * 100)} cm.`} Depth at the peak reads ${l0.depth.toFixed(2)} m against a true ${S.d.toFixed(2)} m (${(100 * (l0.depth / S.d - 1)).toFixed(0).replace('-0', '0').replace('-', '−')}%). Lifting 50 mm raises it by ${R((l5.depth - l0.depth) * 1000)} mm.`;
}
// clamp or direct lead: what to say
function conText(live) {
  if (!live) return '<b>Signal goes in at the near end</b>Red on the conductor at the switchgear termination, black on an earth stake well away. The signal runs to the far-end earth and comes back through the ground and any neighbour bonded to the same earths.';
  return S.at === 'pit' ? `<b>From a joint pit, you can trace both ways</b>The clamp sits part-way along, so the signal runs through the cable on both sides of the pit.<ul><li>Clamp the insulated cable beside the joint, not the joint itself.</li><li>Several cables in the pit? Clamp only yours, and check which one it is first.</li><li>Using Current Direction, the arrow points away on one side of the pit and back on the other. Reset CD on the side you are tracing.</li><li>If the screen is broken or cross-bonded at the joint, the signal may not carry past it.</li></ul>`
    : `<b>From the termination, you trace one way</b>The signal enters at the near end and runs to the far-end earth.<ul><li>Clamp the insulated cable below the switchgear termination, in the cable basement or trench. Keep your safe distance from the exposed live parts above.</li><li>Leave the screen earth lead outside the clamp. If it passes back through, it can cancel the signal.</li><li>The signal flows best with the screen earthed at both ends. If one end is open, expect a weaker signal (p. 46).</li></ul>`; }
// clamp or direct lead: side view along the route, not to scale
function drawSide(b) {
  const el = $('iv'), W = el.clientWidth || 360, G = 118, H = 262, live = S.cable === 'live', pit = live && S.at === 'pit', y = G + 58, ny = G + 104, far = W - 34, sh = 'stroke="#3b2a1b" stroke-width="3" paint-order="stroke"', sky = 'stroke="#1b5a98" stroke-width="4" paint-order="stroke"';
  el.setAttribute('height', H); el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.style.cursor = 'default';
  const earth = (x, y0) => `<path d="M${x} ${y0}v12m-11 0h22m-18 5h14m-10 5h6" stroke="#8fe09b" stroke-width="2.5" fill="none"/>`, m = W * .5, near = pit ? 34 : 92;
  let g = `<rect y="${G}" width="${W}" height="${H - G}" fill="var(--soil)"/><rect y="${G}" width="${W}" height="6" fill="#33383c"/>`;
  if (pit) g += `<path d="M${m - 82} ${G - 1}L${m - 70} ${y + 24}H${m + 70}L${m + 82} ${G - 1}Z" fill="#c9b79f"/><path d="M${m - 82} ${G}L${m - 70} ${y + 24}H${m + 70}L${m + 82} ${G}" fill="none" stroke="#33383c" stroke-width="3"/>`;
  // earths and neighbour with the return signal
  const w = Math.abs(b.i), top = pit ? y : 62, route = pit ? `M${near} ${y}H${far}` : `M${near} ${top}V${y - 18}Q${near} ${y} ${near + 18} ${y}H${far}`;
  g += earth(far, y) + (pit ? earth(near, y) : '') + `<path d="M${near + 24} ${ny}H${far - 24}" stroke="#1c1f22" stroke-width="10"/><path d="M${near + 24} ${ny}H${far - 24}" stroke="#a9b5bb" stroke-width="7"/>`;
  if (w > .02) g += `<path class="flow" d="M${far - 26} ${ny}H${near + 26}" stroke="#14456f" stroke-width="${(2 + w * 3).toFixed(1)}"/>`;
  g += T((near + far) / 2, ny + 24, w > .02 ? `Neighbour ${pc(b.i)}, coming back` : 'Neighbour, no return signal', 'text-anchor="middle" ' + sh);
  // your cable
  g += `<path d="${route}" fill="none" stroke="#1c1f22" stroke-width="13"/><path class="flow" d="${route}" stroke="#ff7a1f" stroke-width="5"/>`;
  if (pit) {
    g += `<path d="M${m - 6} ${y - 11}h44l10 5v12l-10 5h-44l-10 -5v-12Z" fill="#4c555a" stroke="#dfe6ea" stroke-width="2"/>` + T(m + 16, y + 21, 'Joint', 'font-size="13" text-anchor="middle" style="fill:#1c1f22"');
    const cx = m - 40; g += `<path d="M${cx} ${y - 16}V${G - 30}H${m - 92}" fill="none" stroke="#1c1f22" stroke-width="3"/><rect x="${cx - 7}" y="${y - 17}" width="14" height="34" rx="5" fill="#8fb6da" stroke="#fff" stroke-width="2"/><rect x="${m - 138}" y="${G - 36}" width="46" height="34" rx="6" fill="#8fb6da" stroke="#fff" stroke-width="2"/><path d="M${m - 132} ${G - 9}h34" stroke="#ff7a1f" stroke-width="4"/>`;
    g += T(m - 115, G - 46, 'Transmitter', 'text-anchor="middle" ' + sky) + T(m - 26, G - 26, 'Clamp beside the joint', sky);
    g += T(near + 2, y - 14, '◀ Trace', sh) + T(far - 2, y - 14, 'Trace ▶', 'text-anchor="end" ' + sh);
  } else {
    // indoor substation: switch room above, cable basement below
    const bw = near + 104;
    g += `<rect x="8" y="6" width="${bw}" height="${G - 6}" fill="#5d7381"/><rect x="8" y="78" width="${bw}" height="${G - 78}" fill="#43535c"/><rect x="2" y="2" width="${bw + 12}" height="7" rx="2" fill="#2b373e"/><path d="M8 78H${near - 28}M${near + 28} 78H${bw + 8}" stroke="#2b373e" stroke-width="6"/>` + [near - 80].map(q => `<rect x="${q}" y="16" width="38" height="60" rx="2" fill="#a9b8bf"/><rect x="${q + 5}" y="21" width="14" height="9" fill="#24343d"/><circle cx="${q + 29}" cy="25" r="3" fill="#e0503a"/><path d="M${q + 4} 36h30M${q + 4} 56h30" stroke="#7d8f98" stroke-width="2"/>`).join('') + `<rect x="${near - 38}" y="12" width="76" height="64" rx="2" fill="#a9b8bf"/><rect x="${near - 33}" y="17" width="66" height="59" fill="#26333a"/>` + [-20, 0, 20].map(q => `<path d="M${near + q} 17v10" stroke="#d9a05c" stroke-width="5"/><path d="M${near} 64L${near + q} 53V28" fill="none" stroke="#a5402d" stroke-width="6"/><path d="M${near + q - 5} 36h10m-10 7h10" stroke="#d0644e" stroke-width="3"/>`).join('') + `<path d="M${near} 62V${G + 7}" stroke="#1c1f22" stroke-width="13"/><path class="flow" d="M${near} 62V${G + 7}" stroke="#ff7a1f" stroke-width="5"/><path d="M${near - 8} 60h16v12h-16Z" fill="#6b7880"/>`;
    if (live) {
      g += `<path d="M${near - 6} 68H${near - 26}V${G + 10}" fill="none" stroke="#8fe09b" stroke-width="3"/>` + earth(near - 26, G + 10);
      const cy = 94; g += `<path d="M${near + 16} ${cy}H${near + 46}" stroke="#1c1f22" stroke-width="3"/><rect x="${near - 17}" y="${cy - 7}" width="34" height="14" rx="5" fill="#8fb6da" stroke="#fff" stroke-width="2"/><rect x="${near + 46}" y="${G - 36}" width="46" height="34" rx="6" fill="#8fb6da" stroke="#fff" stroke-width="2"/><path d="M${near + 52} ${G - 9}h34" stroke="#ff7a1f" stroke-width="4"/>`;
      g += T(near + 46, 34, 'Live parts: keep clear', sky) + T(near + 46, 64, 'Clamp in cable basement', sky);
    } else {
      const tx = near + 54; g += `<path d="M${tx} 58Q${near + 40} 62 ${near + 20} 28" fill="none" stroke="#ff5a45" stroke-width="3.5"/><path d="M${tx + 46} 62H${far - 20}V${G + 4}" fill="none" stroke="#111" stroke-width="3.5"/>` + earth(far - 20, G + 2) + `<rect x="${tx}" y="41" width="46" height="34" rx="6" fill="#8fb6da" stroke="#fff" stroke-width="2"/><path d="M${tx + 6} 68h34" stroke="#ff7a1f" stroke-width="4"/>`;
      g += T(near + 46, 28, 'Red on the dead conductor', sky) + T(far, 86, 'Black to earth stake', 'text-anchor="end" ' + sky); }
    g += T(far - 2, y - 14, 'Trace ▶', 'text-anchor="end" ' + sh) + T(near + 26, y - 14, 'Yours 100%', sh);
  }
  el.innerHTML = g;
  $('ivc').textContent = 'Side view along the route, not to scale. Moving dashes show which way the signal runs at one instant. Green marks are earths.';
}
// cross-section at the transmitter: field, and signal on each cable
let isc = 1;
function drawSignal(a, b, ind) {
  if (!ind) return drawSide(b);
  const el = $('iv'), W = el.clientWidth || 360; isc = W / 5.2; const k = isc, G = 78, H = G + k * 2.15, X = m => W / 2 + m * k;
  el.setAttribute('height', H); el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.style.cursor = ind ? 'ew-resize' : 'default';
  const ax = X(0), ay = G + a.d * k, bx = X(b.x), by = G + b.d * k, same = a.i * b.i >= 0, halo = i => 9 + Math.min(1.3, Math.abs(i)) * k * .3;
  let g = `<rect y="${G}" width="${W}" height="${H - G}" fill="var(--soil)"/><rect y="${G}" width="${W}" height="6" fill="#33383c"/>`;
  if (ind) { const tx = X(S.tx), ty = G - TXH * k; // dipole field lines, r = L sin²θ from the coil axis
    for (const L of [.55, .95, 1.5, 2.2, 3.1, 4.3]) for (const f of [1, -1]) { let p = ''; for (let n = 0; n <= 48; n++) { const t = n / 48 * Math.PI, r = L * Math.sin(t) ** 2 * k, u = r * Math.cos(t), w = f * r * Math.sin(t); p += (n ? 'L' : 'M') + (tx + (S.side ? w : u)).toFixed(1) + ' ' + (ty + (S.side ? u : w)).toFixed(1); }
      g += `<path d="${p}" fill="none" stroke="#ffe3bd" stroke-width="1.5" opacity="${(.85 - L * .13).toFixed(2)}"/>`; } }
  const cable = (x, y, i, c, flip) => { const on = Math.abs(i) > .03; return `<circle cx="${x}" cy="${y}" r="${halo(i)}" fill="${on ? c : 'none'}" opacity=".55"/><circle cx="${x}" cy="${y}" r="8" fill="#1c1f22" stroke="${c}" stroke-width="2.5"/>` + (!on ? '' : flip ? `<path d="M${x - 4} ${y - 4}l8 8m0 -8l-8 8" stroke="#fff" stroke-width="2"/>` : `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`); };
  g += cable(bx, by, b.i, '#c3ced4', !same) + cable(ax, ay, a.i, '#ff7a1f', false);
  const lab = 'stroke="#3b2a1b" stroke-width="3" paint-order="stroke"';
  g += T(ax - halo(a.i) - 6, ay + 5, 'Yours ' + pc(a.i), 'text-anchor="end" ' + lab) + T(cl(Math.max(bx, ax + 50), 60, W - 60), by + halo(b.i) + 17, 'Neighbour ' + pc(b.i), 'text-anchor="middle" ' + lab);
  if (ind) { const tx = X(S.tx), w = S.side ? 26 : 46, ht = S.side ? 36 : 24, left = tx > W / 2;
    g += `<rect x="${tx - w / 2}" y="${G - ht}" width="${w}" height="${ht}" rx="5" fill="#8fb6da" stroke="#fff" stroke-width="2"/><path d="M${tx - w / 2 + 5} ${G - 6}h${w - 10}" stroke="#ff7a1f" stroke-width="4"/>` + T(tx + (left ? -1 : 1) * (w / 2 + 8), G - 10, S.side ? 'On its side' : 'Transmitter', (left ? 'text-anchor="end" ' : '') + 'stroke="#1b5a98" stroke-width="4" paint-order="stroke"'); }
  el.innerHTML = g;
  $('ivc').textContent = 'The glow shows how much signal each cable carries. ' + (Math.abs(b.i) < .03 || Math.abs(a.i) < .03 ? '' : same ? 'Two dots: the signal runs the same way in both. ' : 'Dot and cross: the signal runs opposite ways. ') + 'Drag the transmitter.';
}
// peak, null and rule estimate against the real cable
function drawGap(v, est) {
  const el = $('gv'), W = el.clientWidth || 360, rows = [['Real cable', 0, '#ff7a1f'], ['Peak', v.px, 'var(--act)'], ...(v.nx === null ? [] : [['Null', v.nx, 'var(--ink)'], ['Rule estimate', est, 'var(--ok)']]), ['Neighbour', S.s, 'var(--soft)']];
  const xs = rows.map(r => r[1]), lo = Math.min(...xs) - .1, hi = Math.max(...xs) + .1, L = 104, Rr = W - 62, X = m => L + (m - lo) / (hi - lo) * (Rr - L), h = 32, H = rows.length * h + 6;
  let g = `<path d="M${X(0)} 4V${H - 4}" stroke="#ff7a1f" stroke-width="2" stroke-dasharray="4 4"/>`;
  rows.forEach(([n, x, c], i) => { const y = i * h + 19; g += `<path d="M${L} ${y}H${Rr}" stroke="var(--line)"/><text x="0" y="${y + 5}" fill="var(--ink)">${n}</text>` + (i ? `<path d="M${X(0)} ${y}H${X(x)}" stroke="${c}" stroke-width="4"/>` : '') + `<circle cx="${X(x)}" cy="${y}" r="7" fill="${c}" stroke="var(--bg)" stroke-width="2"/><text x="${W}" y="${y + 5}" text-anchor="end" fill="var(--ink)">${cm(x)}</text>`; });
  el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${rows.map(r => r[0] + ' ' + cm(r[1])).join(', ')}">${g}</svg>`;
}
// frequency: how far each one works, as a picture
const LX = 72, reach = (al, hz) => Math.max(0, Math.log(txI() / usable(hz, S.d)) / al); // km until too weak
// good and bad sides: manual p. 23, except 65 kHz, which is read as sitting between its neighbours. Meters are out of 5: far, stays on yours, induction, thin or short cable
const FC = {
  512: { t: 'the long-distance one', m: [5, 5, 0, 1], g: ['Long routes', 'Many cables close together', 'Checking which cable is yours, with Current Direction'], b: ['Induction: it is too low to jump onto a cable, so you must connect or use a CD clamp', 'Noisy places: it sits close to mains harmonics, so live cables can disturb it', 'Small cable (telephone, pilot) or short lengths'], w: 'A low frequency leaks and jumps very little. That keeps it on your cable for a long way, but it also makes it hard to put on.' },
  8192: { t: 'the everyday one', m: [4, 4, 2, 2], g: ['Most power cable jobs', 'Clamp or direct connection', 'Places with mains noise'], b: ['Small cable, such as telephone or pilot cable: the signal may be weak. Normal power cable is fine', 'Induction: possible, but 33 kHz goes on more easily'], w: 'It is the middle choice: high enough to avoid mains noise, low enough to stay mostly on your cable.' },
  32768: { t: 'the induction one', m: [3, 3, 4, 3], g: ['Induction, when you cannot clamp or connect', 'A first search of an area', 'Small cable, such as telephone or pilot cable'], b: ['Long routes', 'Many cables close together: neighbours pick it up'], w: 'It jumps onto a cable easily from the surface. It jumps onto the neighbours for the same reason.' },
  65536: { t: 'the step up from 33 kHz', m: [2, 2, 4, 4], g: ['When 33 kHz will not go on well', 'Small cable (telephone, pilot) and shorter lengths'], b: ['Long routes', 'Many cables close together'], w: 'It goes on more easily than 33 kHz, but fades sooner and spreads more.' },
  131072: { t: 'for difficult cable', m: [1, 1, 5, 5], g: ['Small cable (telephone, pilot) in dry, sandy soil', 'Short lengths of cable', 'Induction when lower frequencies fail'], b: ['Long routes', 'Many cables close together: confirm which one you are on'], w: 'It gets onto cable that lower frequencies cannot. The price is that it fades quickly and spreads to neighbours.' },
  200000: { t: 'the last resort for difficult cable', m: [1, 1, 5, 5], g: ['Small cable (telephone, pilot) in dry, sandy soil', 'Very short lengths of cable', 'Induction when nothing else will go on'], b: ['Long routes: move the transmitter along with you', 'Many cables close together: confirm which one you are on'], w: 'A high frequency jumps very easily. That puts signal on a difficult cable, but it also leaks away quickly and jumps to neighbours.' } };
const MT = ['Goes far', 'Stays on your cable', 'Easy to put on by induction', 'Works on small or short cable'];
const JOBS = [['Normal job', 8192], ['Long route', 512], ['Many cables together', 512], ['Nowhere to connect', 32768], ['Small or short cable', 131072]];
const TRY = [
  ['Tap 200 kHz. Then drag the person to 4 km.', () => fq() === 200000 && S.km >= 3.5, 'The signal is gone', 'High frequency fades quickly along the cable.'],
  ['Stay there. Now tap 8 kHz.', () => fq() === 8192 && S.km >= 3.5, 'The signal is back', 'Same cable, same place. Lower frequency travels further.'],
  ['Tap 33 kHz and look at its green bar. Then set the sheath to Old or damaged.', () => fq() === 32768 && S.sheath === 'leaky', 'The green bar got shorter', 'A damaged sheath leaks signal into the soil, so you cannot trace as far.'],
  ['Tap 512 Hz and look at Neighbour pickup. Then tap 200 kHz.', () => { if (fq() === 512) saw = true; return saw && fq() === 200000; }, 'The neighbour picks up more', 'High frequency jumps onto nearby cables. Low frequency stays on yours.'],
  ['So is 512 Hz always best? Tap 512 Hz, then 200 kHz, and compare Easy to put on by induction.', () => { if (fq() === 512) saw = true; return saw && fq() === 200000; }, 'This time 200 kHz wins', 'It jumps onto small, short or difficult cable that 512 Hz cannot reach by induction. Every frequency has its job.']];
let saw = false, won = false;
function drawTry() {
  const el = $('tryb'), i = S.mi || 0; el.hidden = src() === 'ind'; if (el.hidden) return;
  if (i >= TRY.length) el.innerHTML = '<b>Remember</b>No frequency is best for everything. Start with 8 kHz. Long route or many cables: go lower. Signal will not go on, or the cable is small (telephone, pilot) or short: go higher. <br><button data-t="0">Start again</button>';
  else { if (TRY[i][1]()) won = true; el.innerHTML = won ? `<b>✓ ${TRY[i][2]}</b>${TRY[i][3]}<br><button data-t="${i + 1}">${i + 1 < TRY.length ? 'Next' : 'Finish'}</button>` : `<b>Try this (${i + 1} of ${TRY.length})</b>${TRY[i][0]}`; }
}
function drawFade(now, q0) {
  const hz = fq(), ind = src() === 'ind', live = S.cable === 'live', A = fade(hz, S.sheath), el = $('qv'), W = el.clientWidth || 340, H = 150, X = k => LX + k / 5 * (W - LX - 10), gy = 104, cy = 130, x = X(S.km);
  const sure = reach(A.hi, hz), max = reach(A.lo, hz), zone = S.km <= sure ? 2 : S.km <= max ? 1 : 0, bars = zone === 0 ? 0 : cl(Math.ceil(Math.log(Math.max(q0, 1.01)) / Math.log(200) * 5), 1, zone === 1 ? 2 : 5);
  el.setAttribute('height', H); el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let g = `<rect width="${W}" height="${H}" fill="var(--sky, #1b5a98)"/><rect y="${gy}" width="${W}" height="${H - gy}" fill="var(--soil)"/><rect y="${gy}" width="${W}" height="4" fill="#33383c"/>`;
  g += `<path d="M34 ${gy - 6}V${cy - 8}Q34 ${cy} 42 ${cy}H${W}" fill="none" stroke="#14171a" stroke-width="11"/>`;
  for (let k = 0; k < 5; k += .1) { const v = level(A.mid, k) / usable(hz, S.d), o = k > max ? 0 : cl(Math.log(Math.max(v, 1)) / Math.log(200), .18, 1); if (o) g += `<path d="M${X(k)} ${cy}H${X(k + .1) + .5}" stroke="#ff7a1f" stroke-width="6" opacity="${o.toFixed(2)}"/>`; }
  g += `<path d="M34 ${gy - 4}V${cy - 8}Q34 ${cy} 42 ${cy}H${LX}" fill="none" stroke="#ff7a1f" stroke-width="6"/><rect x="10" y="${gy - 34}" width="48" height="33" rx="6" fill="#8fb6da" stroke="#fff" stroke-width="2"/><path d="M16 ${gy - 9}h36" stroke="#ff7a1f" stroke-width="4"/>` + T(8, gy - 74 + 30 * (x > 130), 'Transmitter');
  // person with locator
  const f = x < LX + 30 ? -1 : 1; g += `<g transform="translate(${x} ${gy}) scale(${f} 1)"><path d="M-20 -26L-24 -1M-18 -26L-13 -1" stroke="#22384c" stroke-width="6" stroke-linecap="round"/><rect x="-26" y="-51" width="15" height="28" rx="5" fill="#ff8a2b"/><path d="M-26 -36h15" stroke="#f4f7c8" stroke-width="3"/><circle cx="-18" cy="-58" r="6.5" fill="#c98c62"/><path d="M-27 -60a9 9 0 0 1 18 0h3z" fill="#fff"/><path d="M-17 -46L-3 -36" stroke="#ff8a2b" stroke-width="5" stroke-linecap="round"/><path d="M-4 -1L-6 -34H6L4 -1Z" fill="#e8eef2"/><path d="M-4 -10l4 4 4 -4v-5l-4 4 -4 -4z" fill="#ff7a1f"/></g>`;
  const bx = cl(x - 18 * f - 24, 62, W - 56); for (let n = 0; n < 5; n++) g += `<rect x="${bx + n * 10}" y="${30 - 4 - n * 4}" width="7" height="${6 + n * 4}" rx="1.5" fill="${n < bars ? '#fff' : 'none'}" stroke="#fff" stroke-width="1.2" opacity="${n < bars ? 1 : .6}"/>`;
  if (!bars) g += `<path d="M${bx + 14} 10l18 18m0 -18l-18 18" stroke="#ff9d8c" stroke-width="4" stroke-linecap="round"/>`;
  el.innerHTML = g;
  const pct = k => (cl(k / 5, 0, 1) * 100).toFixed(1) + '%';
  $('fqs').innerHTML = FQ.map(([v, n]) => { const B = fade(v, S.sheath), s = pct(reach(B.hi, v)), m = pct(reach(B.lo, v)), off = ind && v < 8000;
    return `<button data-f="${v}" aria-pressed="${v === hz}" ${off ? 'disabled' : ''}><span>${n}</span><em style="--p:${pct(S.km)};background:linear-gradient(90deg,#2f9e58 ${s},transparent ${s}),linear-gradient(90deg,transparent ${m},var(--bg) ${m}),repeating-linear-gradient(135deg,#f2b632 0 6px,#c98a12 6px 10px)"></em></button>`; }).join('');
  for (const q of $('shs').children) press(q, q.dataset.h === S.sheath);
  $('km').value = S.km;
  const at = S.km < 1 ? R(S.km * 1000) + ' m' : +S.km.toFixed(2) + ' km', st = stray(hz, S.s), lv = st < .1 ? 1 : st < .3 ? 2 : 3, best = FQ.filter(([v]) => !(ind && v < 8000) && v < hz && reach(fade(v, S.sheath).hi, v) >= S.km).pop();
  $('fsay2').innerHTML = `<b>${fqn()} at ${at}: ${['too weak here', 'depends on the cable', 'the signal reaches here'][zone]}</b>` + ['The signal faded before it got here.', 'It may work on a good cable. On a poor one the signal may already be gone.', 'Enough signal gets this far, even on a poor cable.'][zone] + (zone < 2 ? best ? ` <br><button class="go" data-f="${best[0]}" style="margin:8px 0 4px">Try ${best[1]} here</button>` : ' Move closer to the transmitter.' : '')
    + (zone < 2 && best ? '<p>Or stay on this frequency and move the transmitter closer.</p>' : '')
    + `<p style="margin-top:10px">${ind ? 'Induction puts signal on nearby cables too, at any frequency.' : `Neighbour pickup: <span class="dots" aria-hidden="true">${[1, 2, 3].map(n => `<i class="${n <= lv ? 'f' : ''}"></i>`).join('')}</span><strong>${['Low', 'Medium', 'High'][lv - 1]}</strong>`}</p>` + (hz === 512 && live ? '<p style="margin-top:6px">On a live cable, 512 Hz needs the CD clamp.</p>' : '');
  const C = FC[hz], li = q => q.map(v => `<li>${v}</li>`).join('');
  $('fcard').innerHTML = `<b>${fqn()}: ${C.t}</b><div class="mt">${MT.map((n, i) => `<span>${n}</span><span role="img" aria-label="${C.m[i]} out of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= C.m[i] ? 'f' : ''}"></i>`).join('')}</span>`).join('')}</div><strong>Good for</strong><ul class="gb">${li(C.g)}</ul><strong>Not so good for</strong><ul class="gb no">${li(C.b)}</ul><strong>Why?</strong> ${C.w}`;
  $('jobs').innerHTML = JOBS.map(([n, v]) => `<button data-f="${v}" ${ind && v < 8000 ? 'disabled' : ''}>${n}</button>`).join('');
  $('fnum').textContent = `${fqn()} at ${at}: ${about(now).replace(/^./, c => c.toLowerCase())} left of ${txI()} mA` + (level(A.lo) < .01 ? '.' : `, but anywhere from ${mA(level(A.hi))} to ${mA(level(A.lo))} on a real cable.`) + ` "Too weak" here means less than ${mA(usable(hz, S.d))}, which is an assumption.`;
  drawTry();
}
const jump = k => { const v = survey(S.lift ? .05 : 0, lines()); if (v[k] === null) return; S.x = cl(v[k], -2.4, 2.4); drawLocate(); save(); };
$('gp').onclick = () => jump('px'); $('gn').onclick = () => jump('nx');
$('atw').onclick = e => { if (e.target.dataset.at) { S.at = e.target.dataset.at; drawLocate(); save(); } };
$('srcs').onclick = e => { if (e.target.dataset.k) { S.src = e.target.dataset.k; drawLocate(); save(); } };
const put = f => () => { S.tx = f(); drawLocate(); save(); }; $('t0').onclick = put(() => 0); $('t1').onclick = put(() => S.s);
$('tside').onclick = () => { S.side = !S.side; drawLocate(); save(); };
$('lift').onclick = () => { S.lift = !S.lift; drawLocate(); save(); };
$('modes').onclick = e => { if (e.target.dataset.m) { S.mode = e.target.dataset.m; drawLocate(); save(); } };
for (const k of ['fqs', 'fsay2', 'jobs']) $(k).onclick = e => { const q = e.target.closest('[data-f]'); if (q && !q.disabled) { S.hz = +q.dataset.f; drawLocate(); save(); if (k === 'jobs') $('fcard').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); else $('fqs').querySelector(`[data-f="${S.hz}"]`)?.focus({ preventScroll: true }); } };
$('tryb').onclick = e => { if (e.target.dataset.t) { S.mi = +e.target.dataset.t; won = saw = false; if (!S.mi) { S.sheath = 'good'; S.km = .5; } drawLocate(); save(); } };
$('shs').onclick = e => { if (e.target.dataset.h) { S.sheath = e.target.dataset.h; drawLocate(); save(); } };
for (const k of ['x', 'd', 'c', 's', 'tx', 'km']) $(k).oninput = e => { S[k] = +e.target.value; drawLocate(); save(); };
function drag(el, fn) { let on = false; const go = e => fn(e.clientX - el.getBoundingClientRect().left, el.clientWidth);
  el.onpointerdown = e => { on = true; el.setPointerCapture(e.pointerId); go(e); }; el.onpointermove = e => on && go(e); el.onpointerup = el.onpointercancel = () => { if (on) { on = false; save(); } }; }
drag($('ls'), (p, w) => { S.x = cl(R((p - w / 2) / sc * 100) / 100, -2.4, 2.4); drawLocate(); });

drag($('iv'), (p, w) => { if (src() !== 'ind') return; S.tx = cl(R((p - w / 2) / isc * 20) / 20, -2.4, 2.4); drawLocate(); });

drag($('qv'), (p, w) => { S.km = cl(R((p - LX) / (w - LX - 10) * 100) / 20, 0, 5); drawLocate(); });

// ---------- learn: method steps and situations
const TAG = { live: 'Live cable', dead: 'Dead cable', both: 'Live or dead' };
const lpic = (k, d) => `<svg viewBox="0 0 360 220" aria-hidden="true">${LPIC[k](d)}</svg>`;
function drawLearn(focus) { const L = S.le, n = SITS.filter((_, i) => L.done[i]).length;
  $('lsw').innerHTML = `<button data-part="method" aria-pressed="${L.part === 'method'}">The method</button><button data-part="sits" aria-pressed="${L.part === 'sits'}">Situations (${n} of ${SITS.length} done)</button>`;
  if (L.part === 'method') { const k = L.step, l = LESSONS[k]; L.seen[k] = 1;
    $('lbody').innerHTML = `<div class="stp">${LESSONS.map((x, i) => `<button data-step="${i}" class="${L.seen[i] ? 'ok' : ''}" aria-pressed="${i === k}" aria-label="Step ${i + 1}: ${x.t}">${i + 1}</button>`).join('')}</div>
      <div class="les">${lpic(l.p)}<div><h3 tabindex="-1">${l.t}</h3><p>${l.s}</p><ul class="gb">${l.d.map(x => `<li>${x}</li>`).join('')}</ul><p class="watch"><strong>Common mistake:</strong> ${l.x}</p><p class="pg">${l.g}</p>
      <div class="row">${k ? `<button data-step="${k - 1}">Back</button>` : ''}${k < LESSONS.length - 1 ? `<button class="go" data-step="${k + 1}">Next step</button>` : '<button class="go" data-part="sits">Try the situations</button>'}<a class="lk" href="#${l.b[1]}" data-to="${l.b[2] || ''}" data-pr="${l.b[3] || ''}">${l.b[0]}</a></div></div></div>`;
  } else if (!SITS[L.sit]) {
    $('lbody').innerHTML = `${n === SITS.length ? '<div class="say" style="margin-bottom:16px"><b>All situations done</b>Do them again any time. Next, practise on a cable you already know, with someone experienced.</div>' : '<p style="margin:0 0 14px">Pick one. Wrong answers are fine: each one tells you why.</p>'}<div class="sits">${SITS.map((x, i) => `<button data-sit="${i}">${lpic(x.p, 0)}<span>${x.t}</span><small>${TAG[x.c]}${L.done[i] ? ' · ✓ Done' : ''}</small></button>`).join('')}</div>`;
  } else { const x = SITS[L.sit], [q, a] = x.q[L.q], ok = L.tried.some(i => a[i][1]), last = L.q === x.q.length - 1, f = a[L.tried[L.tried.length - 1]];
    const nx = SITS.findIndex((_, i) => i !== L.sit && !L.done[i]);
    $('lbody').innerHTML = `<div class="les">${lpic(x.p, L.q > 0 && (x.p !== 's4' && x.p !== 's8' && x.p !== 's2' || ok))}<div><p class="pg">${TAG[x.c]} · Question ${L.q + 1} of ${x.q.length}</p><h3 tabindex="-1">${x.t}</h3>${L.q ? '' : `<p>${x.i}</p>`}<p><strong>${q}</strong></p>
      <div class="pick">${a.map((o, i) => { const t = L.tried.includes(i); return `<button data-a="${i}" class="${t ? o[1] ? 'y' : 'n' : ''}" ${t || ok ? 'aria-disabled="true"' : ''}>${t ? o[1] ? '✓ ' : '✗ ' : ''}${o[0]}</button>`; }).join('')}</div>
      <div class="fb" aria-live="polite">${f ? `<div class="say"><b>${ok ? 'Correct' : 'Not this one'}</b>${f[2]}${ok ? '' : ' Try another answer.'}</div>` : ''}${ok && last ? `<p style="margin-top:12px"><strong>Remember:</strong> ${x.r}</p><p class="pg">${x.g}</p>` : ''}</div>
      <div class="row">${ok ? last ? nx >= 0 ? `<button class="go" data-sit="${nx}">Next situation</button>` : '' : '<button class="go" data-q="1">Next question</button>' : ''}<button data-sit="-1">All situations</button></div></div></div>`; }
  if (focus) { $('lbody').querySelector('h3')?.focus({ preventScroll: true }); $('lsw').scrollIntoView({ block: 'start' }); } }
$('v-learn').onclick = e => { const b = e.target.closest('button,a.lk'), L = S.le; if (!b) return; const d = b.dataset;
  if (b.tagName === 'A') { if (d.pr) { S.proc = S.cable === 'live' ? 'l-cd' : 'd-cd'; drawProc(); save(); } if (d.to) addEventListener('hashchange', () => setTimeout(() => document.querySelector(d.to).scrollIntoView(), 80), { once: true }); return; }
  if (b.getAttribute('aria-disabled')) return;
  if (d.a) { L.tried.push(+d.a); const x = SITS[L.sit], win = x.q[L.q][1][d.a][1]; if (win && L.q === x.q.length - 1) L.done[L.sit] = 1; drawLearn(); save(); ($('lbody').querySelector(win ? '.go' : `[data-a="${d.a}"]`) || $('lbody').querySelector('[data-sit]')).focus({ preventScroll: true }); $('lbody').querySelector('.fb').scrollIntoView({ block: 'nearest' }); return; }
  if (d.part) { L.part = d.part; L.sit = -1; } else if (d.step) L.step = +d.step; else if (d.q) { L.q++; L.tried = []; } else if (d.sit) { L.sit = +d.sit; L.q = 0; L.tried = []; const c = SITS[L.sit]?.c; if (c && c !== 'both') setCable(c); }
  drawLearn(true); save(); };

// ---------- videos: chapter buttons, one playing at a time
for (const box of document.querySelectorAll('.vid')) {
  const q = box.querySelector('video'), msg = box.querySelector('.vmsg'), url = q.getAttribute('src'); let whole = null, want = null;
  // fall back to downloading the whole file where the host cannot send parts of it
  const full = () => whole ??= (async () => { msg.textContent = 'Loading the video…'; const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw 0; q.src = URL.createObjectURL(new Blob([await r.blob()], { type: 'video/mp4' })); msg.textContent = ''; })().catch(() => { whole = null; msg.textContent = 'The video did not load. Check your connection and try again.'; });
  const seek = () => { if (want === null || !q.readyState) return; if (q.seekable.length && q.seekable.end(q.seekable.length - 1) >= want) { q.currentTime = want; want = null; q.play()?.catch(() => { }); } else if (!whole) { q.pause(); full(); } };
  q.onloadedmetadata = seek;
  q.onplay = () => { for (const o of document.querySelectorAll('video')) if (o !== q) o.pause(); };
  q.onerror = () => { if (!whole) full(); };
  box.querySelector('.row').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; want = +b.dataset.t; q.scrollIntoView({ block: 'nearest' }); if (q.readyState) seek(); else q.play()?.catch(() => { }); };
}

// ---------- sheath fault
$('steps').innerHTML = [-10, -1, -.1, .1, 1, 10].map(n => `<button data-s="${n}">${n > 0 ? '+' : '−'}${Math.abs(n)} m</button>`).join('');
const FX = (m, w) => 34 + m / 100 * (w - 54), word = d => d > 0 ? 'Forward' : d < 0 ? 'Back' : 'No lock';
const db = a => a.db < FLOOR ? 'low' : R(a.db);
function read() { const a = aframe(S.fx, S.faults); S.log = S.log.filter(l => Math.abs(l.x - S.fx) > .04).concat({ x: S.fx, db: a.db, dir: a.dir }).slice(-80); drawFault(); save(); }
function drawFault() {
  if ($('v-fault').hidden) return;
  const el = $('fs'), W = el.clientWidth || 700, G = 270, H = 400, a = aframe(S.fx, S.faults), Y = d => G - 66 - (d - 10) * 3; const X = m => FX(m, W);
  el.setAttribute('height', H); el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  let g = `<rect y="${G}" width="${W}" height="${H - G}" fill="var(--soil)"/><rect y="${G + 80}" width="${W}" height="${H - G - 80}" fill="var(--soil2)"/><rect y="${G}" width="${W}" height="8" fill="#5b8a3a"/>`;
  g += `<path d="M34 ${Y(60)}H${W}" stroke="#ffb27d" stroke-dasharray="6 5"/><text x="${W - 10}" y="${Y(60) - 8}" text-anchor="end" fill="#ffc49b">Reference at the earth stake, 60 dB</text><path d="M34 ${Y(20)}H${W}" stroke="#ffffff66"/>` + T(8, Y(60) + 5, '60') + T(8, Y(20) + 5, '20') + T(8, Y(40) + 5, '40');
  const s = [...S.log].sort((p, q) => p.x - q.x);
  g += `<path d="${s.map((l, i) => (i ? 'L' : 'M') + X(l.x) + ' ' + Y(l.db)).join('')}" fill="none" stroke="#ffffff88" stroke-width="1.5"/>`;
  g += s.map(l => { const x = X(l.x), y = Y(l.db); return l.dir ? `<path d="M${x - 5 * l.dir} ${y - 6}L${x + 7 * l.dir} ${y}L${x - 5 * l.dir} ${y + 6}Z" fill="#fff"/>` : `<circle cx="${x}" cy="${y}" r="4" fill="#1b5a98" stroke="#fff" stroke-width="2"/>`; }).join('');
  const cy = G + 62; g += `<path d="M22 ${G - 14}Q22 ${cy} 60 ${cy}H${W}" fill="none" stroke="#1c1f22" stroke-width="11"/><path d="M22 ${G - 14}Q22 ${cy} 60 ${cy}H${W}" fill="none" stroke="#d99a5b" stroke-width="3"/>`;
  g += `<rect x="4" y="${G - 32}" width="34" height="32" rx="5" fill="#dfe6ea"/><rect x="10" y="${G - 27}" width="22" height="10" fill="#c5cdb4"/><path d="M8 ${G - 9}h26" stroke="#ff7a1f" stroke-width="5"/>`;
  if (S.show) g += S.faults.map(f => `<path d="M${X(f.x) + 3} ${cy - 20}l-9 20h7l-4 18l12 -22h-7l6 -16z" fill="#ff7a1f" stroke="#fff"/>` + T(cl(X(f.x), 40, W - 40), cy + 42, f.x.toFixed(1) + ' m', 'text-anchor="middle"')).join('');
  g += S.marks.map(m => `<path d="M${X(m)} ${G + 4}v-24h15l-4 6l4 6h-15" fill="#ff7a1f" stroke="#fff"/>`).join('');
  const x = X(S.fx); g += `<path d="M${x - 15} ${G + 10}L${x - 8} ${G - 44}H${x + 8}L${x + 15} ${G + 10}M${x - 12} ${G - 14}H${x + 12}" fill="none" stroke="#fff" stroke-width="4"/><path d="M${x + 15} ${G + 10}l-2 -14" stroke="#7be08f" stroke-width="5"/>`;
  g += `<g fill="#fff">` + (a.dir ? `<path transform="translate(${x} ${G - 60}) scale(${a.dir} 1)" d="M-14 -4H2V-10L16 0L2 10V4H-14Z"/>` : `<text x="${x}" y="${G - 53}" text-anchor="middle">?</text>`) + '</g>';
  for (const m of [25, 50, 75, 100]) g += T(X(m), H - 10, m + ' m', `text-anchor="${m === 100 ? 'end' : 'middle'}"`);
  el.innerHTML = g; $('fx').value = S.fx; $('fxo').textContent = S.fx.toFixed(1) + ' m from transmitter'; press($('show'), S.show);
  $('flcd').innerHTML = `<div class="bar"><i style="width:${cl((a.db - 16) * 1.9, 0, 100)}%"></i></div><div class="big"><span>${a.dir < 0 ? '◀' : ''}</span><span>${a.db < FLOOR ? 'Low' : R(a.db) + ' dB'}</span><span>${a.dir > 0 ? '▶' : ''}</span></div><dl><div><dt>Arrow</dt><dd>${word(a.dir)}</dd></div><div><dt>Reference</dt><dd>60 dB</dd></div><div><dt>Mode</dt><dd>8KFF</dd></div></dl>`;
  const L = aframe(S.fx - 1, S.faults), Rr = aframe(S.fx + 1, S.faults), over = L.dir > 0 && Rr.dir < 0 && a.db < Math.min(L.db, Rr.db) - 3;
  $('fsay').innerHTML = over ? '<b>dB has dropped: you are over it</b>The arrow reverses here. On site, turn the frame 90° and repeat to fix the exact point.' : !a.dir ? '<b>Arrow will not lock</b>No fault close by. Move on by your survey interval. In this model the frame locks within about 20 m.' : a.dir > 0 ? (a.db > 50 ? '<b>Close, fault ahead</b>Shorten your steps to 1 m, then 0.1 m.' : '<b>Locked forward</b>There is a fault ahead. Keep going and watch the dB rise.') : a.db > 50 ? '<b>Just passed it</b>The arrow points back. Go back in small steps to where it reverses.' : '<b>Arrow points back</b>The fault is behind you, towards the transmitter.';
  $('flog').innerHTML = s.map(l => `<tr><td>${l.x.toFixed(1)} m</td><td>${word(l.dir)}</td><td>${db(l)}</td></tr>`).join('') || '<tr><td colspan="3">No readings yet. Use a step button or move the slider.</td></tr>';
  const left = S.faults.filter(f => !S.marks.some(m => Math.abs(m - f.x) <= .5)).length, last = S.marks.at(-1);
  $('fres').innerHTML = last === undefined ? '' : (() => { const e = Math.min(...S.faults.map(f => Math.abs(f.x - last))); const hit = e <= .5;
    const pk = Math.max(...S.faults.filter(f => Math.abs(f.x - last) <= .5).map(f => aframe(f.x - .85, S.faults).db));
    return hit ? `<b class="ok">Good mark, ${e < .05 ? 'right on it' : e.toFixed(1) + ' m out'}.</b> Highest reading in front was ${R(pk)} dB. ${pk < 58 ? 'That is below the reference, so signal is leaking elsewhere too.' : 'That matches the reference, so this is the only fault.'} ${left ? 'Keep surveying.' : S.faults.length > 1 ? 'You have found both.' : ''}` : `<b class="bad">Not a fault: nothing within 0.5 m of ${last.toFixed(1)} m.</b> Look for the point where the arrow reverses and dB dips.`; })();
}
$('steps').onclick = e => { const n = +e.target.dataset.s; if (n) { S.fx = cl(R((S.fx + n) * 10) / 10, 1, 100); read(); } };
$('fx').oninput = e => { S.fx = +e.target.value; drawFault(); }; $('fx').onchange = read;
drag($('fs'), (p, w) => { S.fx = cl(R((p - 34) / (w - 54) * 1000) / 10, 1, 100); drawFault(); }); $('fs').addEventListener('pointerup', read);
$('mark').onclick = () => { S.marks = S.marks.filter(m => m !== S.fx).concat(S.fx); read(); };
$('show').onclick = () => { S.show = !S.show; drawFault(); save(); };
const fresh = n => { const p = R(150 + Math.random() * (n > 1 ? 250 : 750)) / 10; S.faults = n > 1 ? [{ x: p, i: .55 }, { x: R((p + 25 + Math.random() * 25) * 10) / 10, i: .45 }] : [{ x: p, i: 1 }]; S.log = []; S.marks = []; S.show = false; S.fx = 2; read(); };
$('n1').onclick = () => fresh(1); $('n2').onclick = () => fresh(2);

// ---------- live or dead
const RULE = { live: 'Live: never use the direct connection lead. Use a clamp on insulated cable, Power mode or induction.', dead: 'Dead: use direct connection, only after the cable is proved dead under your safety rules.' };
function setCable(c) { S.cable = c; $('v-videos').dataset.c = c; for (const b of $('sw2').children) press(b, b.dataset.c === c);
  $('rule').textContent = RULE[c]; $('rule').dataset.c = c;
  $('fnote').textContent = c === 'live' ? 'A real sheath fault survey needs the cable dead: fault-find signals go on by direct connection only (p. 34). You can still practise here.' : ''; $('fnote').hidden = c !== 'live';
  $('plead').textContent = c === 'live' ? 'For a live power cable. Switch to Dead at the top for direct connection and sheath faults.' : 'For a dead power cable. Switch to Live at the top for clamp and Power mode.';
  planForm(); planOut(); drawFreq(); drawDC(); drawProc(); drawLocate(); }
$('sw2').onclick = e => { if (e.target.dataset.c) { setCable(e.target.dataset.c); save(); } };

// ---------- planner
const opts = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('');
const sel = (id, lab, o, v) => `<label class="f">${lab}<select id="${id}">${opts(o, v)}</select></label>`;
const txo = { tx5: 'Tx-5', tx10: 'Tx-10', tx10b: 'Tx-10B (iLOC)' };
const goal = () => S.cable === 'live' && S.j.goal === 'fault' ? 'trace' : S.j.goal;
function planForm() { const live = S.cable === 'live';
  $('pform').innerHTML = sel('p-goal', 'What do you need to do?', { trace: 'Trace the route', identify: 'Identify it among other cables', ...(live ? {} : { fault: 'Find a sheath fault' }) }, goal())
    + (live ? sel('p-access', 'Access to the cable', { clamp: 'Can get a clamp around it', lead: 'Licensed for live connection', none: 'No access' }, S.j.access) : '')
    + sel('p-run', 'Length to trace', { short: 'Local', long: 'Long distance' }, S.j.run) + sel('p-tx', 'Transmitter', txo, S.j.tx)
    + [['busy', 'Other cables close by or parallel'], ['deep', 'Deep cable or weak signal']].map(([k, t]) => `<label class="chk"><input type="checkbox" id="p-${k}"${S.j[k] ? ' checked' : ''}><span>${t}</span></label>`).join(''); }
function planOut() { const o = plan(S.cable, { ...S.j, goal: goal() }), tx = TX[S.j.tx];
  $('pout').innerHTML = `<div class="ans"><dl><div><dt>Connection</dt><dd>${o.method}</dd></div><div><dt>Start at</dt><dd>${o.freq}</dd></div><div><dt>Antenna mode</dt><dd>${o.ant}</dd></div></dl><p>${o.why}</p></div>` + o.warn.map(w => `<p class="warn">${w}</p>`).join('')
    + `<div><h3>Set up</h3><ul style="margin-top:6px">${o.set.map(n => `<li>${n}</li>`).join('')}</ul></div>`
    + (o.hz ? `<div><h3>Other frequencies this connection allows</h3><p style="margin-top:6px">${tx.f.filter(f => f.l.includes('82') && f.m.includes(o.code) && f.hz !== o.hz).map(f => f.n).join(', ')}.</p><p class="pg">${tx.n} with an RD8200, pp. ${tx.pg}</p></div>` : '')
    + `<div class="row"><button class="go" id="gopr">Open the procedure</button><span class="pg">Manual pp. ${o.pg}</span></div>`;
  $('gopr').onclick = () => { S.proc = o.proc; drawProc(); save(); location.hash = 'procedures'; }; }
$('pform').onchange = e => { const k = e.target.id.slice(2); S.j[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; planOut(); drawFreq(); save(); };

// ---------- frequencies
$('bands').innerHTML = [['512 Hz', .512, 'Goes furthest and strays least. Too low for induction, and sits among power harmonics.', 'Long routes, identification'], ['8 kHz', 8.192, 'Clears power interference, strays little, and works by direct connection, clamp or induction.', 'Start here for most cables'], ['33 kHz', 32.768, 'Easy to induce from the surface. Strays more and fades sooner.', 'Searching without access'], ['100 kHz and over', 131.072, 'Very easy to induce, strays badly and does not travel far.', 'Short cables in dry sandy soil']].map(([n, c, t, u]) => { let p = ''; const k = Math.max(60, c * 10 | 0); for (let i = 0; i <= k; i++) p += (i ? 'L' : 'M') + (i / k * 300).toFixed(2) + ' ' + (22 - 18 * Math.sin(i / k * c * 6.28318)).toFixed(1); return `<div><h3>${n}</h3><svg viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true"><path d="${p}" fill="none" stroke="var(--act)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg><p><b>${u}.</b> ${t}</p></div>`; }).join('');
const COL = { live: { C: 'Clamp', K: 'CD clamp', I: 'Induction', L: 'Live lead' }, dead: { D: 'Direct' } };
const USE = hz => hz < 1500 ? 'Long routes and crowded ground' : hz < 10000 ? 'General tracing' : hz < 70000 ? 'Shorter routes, strays more' : 'Short lengths only';
function drawFreq() { const tx = TX[S.j.tx], M = COL[S.cable], live = S.cable === 'live';
  $('ffil').innerHTML = `<label for="f-tx">Transmitter</label><select id="f-tx">${opts(txo, S.j.tx)}</select>`;
  const rows = tx.f.filter(f => f.l.includes('82') && Object.keys(M).some(m => f.m.includes(m)));
  $('fcount').textContent = `${rows.length} frequencies for a ${S.cable} cable with an RD8200, pp. ${tx.pg}. ${live ? 'Live lead means the live plug or live cable connector.' : 'All of them work by direct connection.'}`;
  $('ft').tHead.innerHTML = '<tr><th>Frequency</th>' + (live ? Object.values(M).map(m => `<th class="c">${m}</th>`).join('') : '<th>Best for</th>') + '</tr>';
  $('ft').tBodies[0].innerHTML = rows.map(f => `<tr><td><b>${f.n}</b></td>${live ? Object.keys(M).map(m => `<td class="c">${f.m.includes(m) ? '<i class="on"></i><span style="position:absolute;clip-path:inset(50%)">yes</span>' : ''}</td>`).join('') : `<td>${USE(f.hz)}</td>`}</tr>`).join('');
  const p = tx.p.filter(q => q[1].split(' ').includes('82') && !(live && q[0].includes('fault'))).map(q => q[0]);
  $('fph').textContent = live ? 'Current Direction pairs, by CD clamp' : 'Fault-find and Current Direction pairs';
  $('pairs').innerHTML = `<p>${p.length ? p.join(', ') + '.' : 'None: Current Direction needs a Tx-10 or Tx-10B.'}</p><p class="pg">${live ? 'Fault-find signals are left out because they need a direct connection to a dead cable.' : S.j.tx === 'tx5' ? 'Current Direction needs a Tx-10 or Tx-10B.' : 'Both units must be set to the same pair. Reset CD each time you select one.'}</p>`; }
$('ffil').onchange = e => { S.j.tx = e.target.value; drawFreq(); planForm(); planOut(); save(); };

// ---------- depth
const KI = [0, 1, 3]; // slot 2 was the sonde calculator
const CALC = [
 ['Lift check', '29', 'Read depth on the ground, lift the locator 50 mm, read again.', [['a', 'On the ground (m)', 1.02], ['b', 'Lifted 50 mm (m)', 1.07]], v => { const r = R((v.b - v.a) * 1000), ok = Math.abs(r - 50) <= 10; return [ok, `Rose ${r} mm for a 50 mm lift. ${ok ? 'A good sign the reading is right.' : 'The reading is suspect. Try another point on the cable.'}`, 'Allows ±10 mm, the last digit of a reading in cm. The manual sets no tolerance.']; }],
 ['Field accuracy check', '30', 'Transmitter on a non-metal stand at least 500 mm high, in induction. Point the locator at it from about 5 m, same frequency, sonde mode.', [['a', 'Locator depth (m)', 5.2], ['b', 'Tape measure (m)', 5]], v => { const e = (v.a / v.b - 1) * 100, ok = Math.abs(e) < 10; return [ok, `${Math.abs(e).toFixed(1)}% difference. ${ok ? 'Within the 10% limit.' : 'Outside the 10% limit. Repeat away from metal and buried lines, then have it serviced.'}`]; }],
 ['True position from peak and null', '26', 'Measure both marks from the same fixed point.', [['a', 'Peak mark (m)', 3.4], ['b', 'Null mark (m)', 3.2]], v => { const g = Math.abs(v.a - v.b); return g < .03 ? [true, 'Peak and null agree within 3 cm. The mark is good.'] : [false, `Cable is near ${(v.a - (v.b - v.a) / 2).toFixed(2)} m. The field is distorted, so do not trust depth here.`, 'Half the gap, on the other side of the peak from the null.']; }]];
$('calcs').innerHTML = CALC.map((c, i) => `<div><h3>${c[0]}</h3><p style="margin:6px 0 10px">${c[2]} <span class="pg">p. ${c[1]}</span></p><div class="row">${c[3].map(f => `<label class="f" style="flex:1 1 130px">${f[1]}<input type="number" inputmode="decimal" step="0.01" min="0" id="k${KI[i]}${f[0]}"></label>`).join('')}</div><p class="res" id="kr${i}" aria-live="polite"></p><p class="pg" id="kn${i}"></p></div>`).join('');
function calc() { CALC.forEach((c, i) => { const v = {}; let bad = false; for (const f of c[3]) { v[f[0]] = parseFloat($('k' + KI[i] + f[0]).value); if (!(v[f[0]] > 0)) bad = true; }
  const r = bad ? [false, 'Enter a value above 0 in each box.'] : c[4](v); $('kr' + i).textContent = r[1]; $('kr' + i).className = 'res ' + (r[0] ? 'ok' : 'bad'); $('kn' + i).textContent = r[2] || ''; }); }
$('calcs').oninput = e => { S.calc[e.target.id] = e.target.value; calc(); save(); };
const DC = [[0, 'Locator is directly over the cable, vertical, antennas at right angles to it'], [1, 'Compass reads North / South'], [2, 'Peak and null positions coincide'], [3, 'Cable runs straight for at least 2 m each side'], [4, 'At least 5 m from any bend or tee'], [5, 'No other cable or pipe carrying signal within 1 to 2 m'],
 ['6live', 'Signal is from a clamp, or from induction with the transmitter at least 15 m away. Power mode depth is less reliable', 'live'], ['6dead', 'Signal is by direct connection', 'dead'],
 [7, 'Sensitivity set so the bar graph is about 50%'], [8, 'Several readings slightly to each side; shallowest one used'], [9, 'Lift check passed']];
const dcs = () => DC.filter(d => !d[2] || d[2] === S.cable);
function drawDC() { $('dchk').innerHTML = dcs().map(([k, t]) => `<label class="chk"><input type="checkbox" id="dc${k}"${S.dc[k] ? ' checked' : ''}><span>${t}</span></label>`).join(''); dres(); }
function dres() { const l = dcs(), n = l.filter(d => S.dc[d[0]]).length; $('dres').textContent = n === l.length ? 'All confirmed. Record the depth to the centre of the cable.' : `${l.length - n} still to confirm before you record this depth.`; $('dres').className = 'res ' + (n === l.length ? 'ok' : 'bad'); }
$('dchk').onchange = e => { S.dc[e.target.id.slice(2)] = e.target.checked; dres(); save(); };

// ---------- procedures
function drawProc() { const list = PROCS.filter(q => q.m.includes(S.cable === 'live' ? 'L' : 'D')), p = list.find(q => q.id === S.proc) || list[0], t = S.ticks[p.id] || {}, n = p.s.filter((_, i) => t[i]).length;
  S.proc = p.id; $('plist').innerHTML = list.map(q => `<button data-p="${q.id}" aria-pressed="${q === p}">${q.t}</button>`).join('');
  $('proc').innerHTML = `<h3 style="font-size:26px">${p.t}</h3><p class="pg" style="margin:4px 0 12px"><span id="pn">${n}</span> of ${p.s.length} done. Manual pp. ${p.p}</p>` + p.w.map(w => `<p class="warn" style="margin-bottom:8px">${w}</p>`).join('') + p.s.map((s, i) => `<label class="chk"><input type="checkbox" id="t${i}"${t[i] ? ' checked' : ''}><span>${i + 1}. ${s}</span></label>`).join('') + `<div class="row" style="margin-top:14px"><button id="clr">Clear ticks</button><button id="cpy">Copy steps</button><span id="cm" class="pg" aria-live="polite"></span></div>`;
  $('clr').onclick = () => { delete S.ticks[p.id]; drawProc(); save(); };
  $('cpy').onclick = async () => { try { await navigator.clipboard.writeText([p.t, ...p.w.map(w => 'WARNING: ' + w), ...p.s.map((s, i) => `${i + 1}. ${s}`), `(RD8200 manual pp. ${p.p})`].join('\n')); $('cm').textContent = 'Copied'; } catch { $('cm').textContent = 'Copy was blocked. Select the text instead.'; } }; }
$('plist').onclick = e => { if (e.target.dataset.p) { S.proc = e.target.dataset.p; drawProc(); save(); } };
$('proc').onchange = e => { const t = S.ticks[S.proc] ||= {}; t[e.target.id.slice(1)] = e.target.checked; $('pn').textContent = Object.values(t).filter(Boolean).length; save(); };

// ---------- reference
const ALL = REF.concat(ACC);
$('cat').innerHTML = '<option value="">All types</option>' + [...new Set(ALL.map(r => r[0]))].map(c => `<option>${c}</option>`).join('');
function drawRef() { const w = S.q.toLowerCase().split(/\s+/).filter(Boolean), r = ALL.filter(x => (!S.cat || x[0] === S.cat) && w.every(k => x.join(' ').toLowerCase().includes(k)));
  const cut = !w.length && !S.cat ? r.filter(x => x[0] === 'Error code' || x[0] === 'Symptom') : r;
  $('rcount').textContent = cut.length === r.length ? `${r.length} ${r.length === 1 ? 'entry' : 'entries'}` : `Showing ${cut.length} codes and symptoms. Search or pick a type to reach all ${r.length} entries.`;
  $('reft').tBodies[0].innerHTML = cut.map(x => `<tr><td><b>${x[1]}</b></td><td>${x[2]}</td><td class="pg">${x[0]}</td><td class="pg">p. ${x[3]}</td></tr>`).join('') || '<tr><td colspan="4">Nothing matches. Try fewer words or all types.</td></tr>'; }
$('q').oninput = e => { S.q = e.target.value; drawRef(); save(); }; $('cat').onchange = e => { S.cat = e.target.value; drawRef(); save(); };
$('err').innerHTML = ERRATA.map(e => `<tr><td><b>${e[0]}</b><br>${e[1]} <b class="ok">${e[2]}</b></td></tr>`).join('');

// ---------- start
const mq = matchMedia('(max-width:860px)'), fit = () => document.body.style.setProperty('--pc', mq.matches ? 'minmax(0,1fr)' : '330px minmax(0,1fr)'); mq.onchange = fit;
function start(h) { try { load(JSON.parse(localStorage.getItem(KEY))); } catch { } load(h);
  fit();
  CALC.forEach((c, i) => c[3].forEach(f => { const k = 'k' + KI[i] + f[0]; $(k).value = S.calc[k] ?? f[2]; })); calc();
  setCable(S.cable === 'dead' ? 'dead' : 'live'); $('q').value = S.q; $('cat').value = S.cat; drawRef(); drawLearn();
  if (!S.log.length) for (const x of [2, 12, 22, 32, 42, 52]) { const a = aframe(x, S.faults); S.log.push({ x, db: a.db, dir: a.dir }); S.fx = x; }
  route(); const ro = new ResizeObserver(() => { drawLocate(); drawFault(); }); ro.observe(document.querySelector('main')); }
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });
window.claude?.hot?.snapshot?.(() => S);
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
