/* mod.js - reads an Amiga module (.mod), a FastTracker 2 module (.xm) or, with rmt.js, an RMT song (.rmt) and makes a song for the tracker out of it. Experimental: an arrangement, not a copy.
   readModule(bytes) -> module; guess(module) -> a role for every sample; fromMod(module, roles, options) -> { song, notes } */
const ROLES = { kick: 'Kick', snare: 'Snare', bass: 'Bass', lead: 'Melody', chord: 'Chords (background)', hat: 'Closed hat', ohat: 'Open hat', clap: 'Clap', tom: 'Tom', off: 'Leave out' };
const AMIGA = 7093789.2 / 2, C2 = 428, DIGI = { kick: 1, snare: 1 }, DRUM3 = { hat: 1, ohat: 1, clap: 1, tom: 1 }, TUNE = { lead: 1, chord: 1 };

function readMod(b) {
  const text = (a, n) => { let s = ''; for (let i = a; i < a + n && b[i]; i++) s += b[i] >= 32 && b[i] < 127 ? String.fromCharCode(b[i]) : ' '; return s.trim(); }, w = a => b[a] << 8 | b[a + 1];
  if (b.length < 1084) throw Error('The file is too short for a MOD.');
  const tag = text(1080, 4), many = /^(\d)CHN$/.exec(tag) || /^(\d\d)C[HN]$/.exec(tag), chans = ['M.K.', 'M!K!', 'FLT4', 'M&K!', 'N.T.'].includes(tag) ? 4 : tag === 'OCTA' || tag === 'CD81' ? 8 : many ? +many[1] : 0;
  if (!chans || chans > 32) throw Error('This is not a MOD with 31 samples. Other formats (S3M, IT, old MODs with 15 samples, packed files) cannot be read.');
  const len = b[950], order = [...b.subarray(952, 952 + len)], pats = Math.max(...b.subarray(952, 1080)) + 1; if (!len || len > 128) throw Error('The song list of this MOD is damaged.');
  let at = 1084 + pats * chans * 256; if (b.length < at) throw Error('This MOD is not complete: notes are missing at the end.'); const samples = [null];
  for (let i = 0; i < 31; i++) {
    const a = 20 + i * 30, n = w(a + 22) * 2, f = b[a + 24] & 15, data = new Int8Array(n); for (let j = 0; j < n && at + j < b.length; j++) data[j] = b[at + j] << 24 >> 24; at += n;
    const from = w(a + 26) * 2, size = w(a + 28) * 2; samples.push({ no: i + 1, name: text(a, 22), data, fine: f > 7 ? f - 16 : f, vol: Math.min(64, b[a + 25]), loop: size > 2 && from < n ? [from, Math.min(size, n - from)] : null });
  }
  const cells = (pos, row) => Array.from({ length: chans }, (_, c) => { const q = 1084 + ((order[pos] * 64 + row) * chans + c) * 4, smp = b[q] & 0xF0 | b[q + 2] >> 4; return { smp: smp > 31 ? 0 : smp, period: (b[q] & 15) << 8 | b[q + 1], fx: b[q + 2] & 15, p: b[q + 3] }; });
  return { title: text(0, 20), chans, samples, ...play(len, () => 64, cells, 0, 6, 125) };
}

/* the rows in the order in which they are played, with jumps (B), breaks (D) and speeds (F) */
function play(len, height, get, restart, speed, bpm) {
  const rows = [], seen = new Map(); let pos = 0, row = 0, loop = 0;
  while (rows.length < 16384) {
    if (pos >= len) { loop = seen.get(restart * 256) || 0; break; } if (row >= height(pos)) row = 0; const key = pos * 256 + row; if (seen.has(key)) { loop = seen.get(key); break; } seen.set(key, rows.length);
    const cells = get(pos, row); let jump = null, brk = null;
    for (const x of cells) { if (x.fx === 15 && x.p) x.p < 32 ? speed = x.p : bpm = x.p; if (x.fx === 11) jump = x.p; if (x.fx === 13) brk = (x.p >> 4) * 10 + (x.p & 15); }
    rows.push({ cells, speed, frames: speed * 125 / bpm });
    if (jump !== null || brk !== null) { pos = jump !== null ? jump : pos + 1; row = brk !== null ? brk : 0; } else if (++row >= height(pos)) { row = 0; pos++; }
  }
  return { rows, loop };
}

/* FastTracker 2 modules (.xm) become the same thing that readMod gives. Every sample of an instrument gets its own number */
function readXM(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), text = (a, n) => { let s = ''; for (let i = a; i < a + n && b[i]; i++) s += b[i] >= 32 && b[i] < 127 ? String.fromCharCode(b[i]) : ' '; return s.trim(); }, cut = () => Error('This XM is not complete.');
  if (b.length < 336) throw cut(); if (v.getUint16(58, true) < 0x104) throw Error('This XM was saved with a very old version of the format and cannot be read.');
  const w = a => { if (a < 0 || a + 2 > b.length) throw cut(); return v.getUint16(a, true); }, d = a => { if (a < 0 || a + 4 > b.length) throw cut(); return v.getUint32(a, true); };
  const len = Math.min(256, w(64)), restart = w(66), chans = w(68), np = w(70), ni = w(72), order = [...b.subarray(80, 80 + len)]; if (!len || !chans || chans > 128 || np > 256 || ni > 128) throw Error('The header of this XM is damaged.');
  let at = 60 + d(60), sum = 0; const pats = [], samples = [null], inst = [null], none = Array.from({ length: chans }, () => [0, 0, 0, 0, 0]);   // none: one empty row for all, so that a small file cannot fill the memory
  for (let p = 0; p < np; p++) {
    const head = d(at), rows = w(at + 5), size = w(at + 7), out = []; let q = at + head; at = q + size; if (rows > 256 || at > b.length) throw cut();
    for (let r = 0; r < rows; r++) { if (!size || q >= at) { out.push(none); continue; } const line = []; for (let c = 0; c < chans; c++) { const x = [0, 0, 0, 0, 0]; if (size && q < at) { const f = b[q]; if (f & 128) { q++; for (let i = 0; i < 5; i++) if (f >> i & 1) x[i] = b[q++]; } else for (let i = 0; i < 5; i++) x[i] = b[q++]; } line.push(x); } out.push(line); }
    pats.push(out);
  }
  for (let i = 0; i < ni; i++) {
    if (at + 29 > b.length) { inst.push(null); continue; } const size = d(at), n = w(at + 27), name = text(at + 4, 22), me = { keys: [], nos: [] }; inst.push(me); if (!n) { at += Math.max(size, 29); continue; } if (n > 128) throw Error('The header of this XM is damaged.');
    const hs = d(at + 29) || 40; me.keys = [...b.subarray(at + 33, at + 129)]; const points = Math.min(12, b[at + 225]), type = b[at + 233], env = Array.from({ length: points }, (_, k) => [w(at + 129 + k * 4), w(at + 131 + k * 4)]), hold = type & 2 ? b[at + 227] : type & 4 ? b[at + 229] : -1;
    /* volume envelope: how many frames until the sound is nearly gone, if it does not stay */
    let frames = 0; if (type & 1 && points > 1) { const top = Math.max(...env.map(q => q[1]), 1), stay = hold >= 0 && hold < points && env[hold][1] > top * .3; if (!stay && env[points - 1][1] <= top * .3) { let k = points - 1; while (k && env[k - 1][1] <= top * .3) k--; const [t0, v0] = env[Math.max(0, k - 1)], [t1, v1] = env[k]; frames = Math.max(1, Math.round(v0 > v1 ? t0 + (t1 - t0) * (v0 - top * .3) / (v0 - v1) : t1)); } }
    at += size; const heads = []; for (let k = 0; k < n; k++, at += hs) heads.push({ len: d(at), from: d(at + 4), size: d(at + 8), vol: Math.min(64, b[at + 12]), fine: v.getInt8(at + 13), type: b[at + 14], rel: v.getInt8(at + 16), name: text(at + 18, 22) });
    for (const q of heads) {
      if (q.len > b.length || (sum += q.len) > b.length * 2 + 1e6) throw cut(); const wide = q.type & 16, n0 = wide ? q.len >> 1 : q.len, a = new Int8Array(n0); if (at + q.len > b.length + 64 && at >= b.length) q.type = 0; let o = 0; for (let j = 0; j < n0; j++) { if (wide) { const p = at + j * 2; o = o + (p + 1 < b.length ? b[p] | b[p + 1] << 8 : 0) & 65535; a[j] = o >> 8 << 24 >> 24; } else { o = o + (at + j < b.length ? b[at + j] : 0) & 255; a[j] = o << 24 >> 24; } } at += q.len;
      let from = wide ? q.from >> 1 : q.from, size = wide ? q.size >> 1 : q.size, data = a, rel = q.rel; const loop = (q.type & 3) && size > 2 && from < n0; if (loop) size = Math.min(size, n0 - from);
      if (loop && (q.type & 3) === 2) { data = new Int8Array(from + size * 2); data.set(a.subarray(0, from + size)); for (let j = 0; j < size; j++) data[from + size + j] = a[from + size - 1 - j]; size *= 2; }   // to and fro = a loop of twice the length
      /* samples with a high rate: halve them until the rate is like on the Amiga */
      while (rel >= 9 && data.length > 512 && !(loop && (from & 1 || size & 1 || size < 64))) { const z = new Int8Array(data.length >> 1); for (let j = 0; j < z.length; j++) z[j] = data[j * 2] + data[j * 2 + 1] >> 1; data = z; rel -= 12; if (loop) { from >>= 1; size >>= 1; } }
      me.nos.push(samples.length); samples.push({ no: samples.length, name: q.name || name, data, fine: q.fine / 16, vol: q.vol, rel, loop: loop ? [from, size] : null, frames });
    }
  }
  const last = Array.from({ length: chans }, () => ({ inst: 0, smp: 0, slide: 0 })), cell = (x, c) => {
    const l = last[c], [note, ins, vol, fx, p] = x, o = { smp: 0, period: 0, fx, p }; if (ins) l.inst = ins; const me = inst[l.inst];
    if (note > 0 && note < 97 && me && me.nos.length) { l.smp = me.nos[me.keys[note - 1]] || me.nos[0]; const n = note - 1 + samples[l.smp].rel; o.period = C2 / 2 ** ((n - 48) / 12); o.smp = ins ? l.smp : 0; if (!ins) o.now = l.smp; } else if (ins && l.smp && me && me.nos.includes(l.smp)) o.smp = l.smp;
    if (note === 97 || fx === 20 && !p) o.end = true; if (fx === 10 || fx === 5 || fx === 6) { if (p) l.slide = p; else o.p = l.slide; }
    if (vol >= 0x10 && vol <= 0x50) o.vol = vol - 0x10; else if (vol >> 4 === 6) o.slide = -(vol & 15); else if (vol >> 4 === 7) o.slide = vol & 15; else if (vol >> 4 === 15) o.porta = true; return o;
  };
  const empty = Array.from({ length: 64 }, () => Array.from({ length: chans }, () => [0, 0, 0, 0, 0])), pat = pos => pats[order[pos]] && pats[order[pos]].length ? pats[order[pos]] : empty;
  return { title: text(17, 20), chans, samples, ...play(len, pos => pat(pos).length, (pos, row) => pat(pos)[row].map(cell), restart, w(76) || 6, w(78) || 125) };
}
const readModule = b => b[0] === 255 && b[1] === 255 || b[0] === 82 && b[1] === 77 && b[2] === 84 ? readRMT(b) : String.fromCharCode(...b.subarray(0, 15)) === 'Extended Module' ? readXM(b) : readMod(b);

/* what a sample sounds like at C-2: basic pitch (null = none), brightness, seconds */
function listen(s) {
  if (s.info) return s.info; const d = s.data, R = AMIGA / C2, out = { midi: null, sure: 0, zero: 0, sec: d.length / R, fade: 0 }; if (d.length < 16) return s.info = out;
  let z = 0; const zn = Math.min(d.length, 4000); for (let i = 1; i < zn; i++) if ((d[i] >= 0) !== (d[i - 1] >= 0)) z++; out.zero = z / 2 / (zn / R);
  const win = Math.max(8, Math.floor(d.length / 64)), rms = []; for (let i = 0; i + win <= d.length; i += win) { let e = 0; for (let j = 0; j < win; j++) e += d[i + j] ** 2; rms.push(Math.sqrt(e / win)); }
  const top = Math.max(...rms, 1), k = rms.indexOf(top); let e = k; while (e < rms.length && rms[e] > top * .3) e++; out.fade = e * win / R; out.attack = k * win / R;
  /* pitch: how well does the wave fit itself, shifted by t values */
  let a; if (s.loop && s.loop[1] < 2048) { a = new Float32Array(2048); for (let i = 0; i < 2048; i++) a[i] = d[s.loop[0] + i % s.loop[1]]; } else { const from = Math.min(Math.floor(d.length * .12), Math.max(0, d.length - 2048)); a = Float32Array.from(d.subarray(from, from + 2048)); }
  let m = 0; for (const v of a) m += v; m /= a.length; for (let i = 0; i < a.length; i++) a[i] -= m;
  const N = a.length, most = Math.min(260, N >> 1), r = [0, 0, 0]; let best = 0;
  for (let t = 3; t <= most; t++) { let x = 0, y = 0, q = 0; for (let i = 0; i + t < N; i++) { x += a[i] * a[i + t]; y += a[i] ** 2; q += a[i + t] ** 2; } r[t] = y && q ? x / Math.sqrt(y * q) : 0; }
  let t0 = 3; while (t0 < most && r[t0] > .5 * r[3]) t0++; for (let t = t0; t < most; t++) best = Math.max(best, r[t]);
  for (let t = Math.max(4, t0); t < most; t++) if (r[t] > best * .92 && r[t] >= r[t - 1] && r[t] >= r[t + 1]) { const u = r[t - 1], v = r[t], x = r[t + 1], o = u - 2 * v + x ? (u - x) / 2 / (u - 2 * v + x) : 0; out.midi = 69 + 12 * Math.log2(R / (t + o) / 440); break; }
  out.sure = best; return s.info = out;
}

const NAMES = [[/snare|snr|\bsd\b|\brim/i, 'snare'], [/clap/i, 'clap'], [/kick|\bbd\b|bass ?-?drum|bassdr/i, 'kick'], [/open.?h|\bohh?\b|crash|cymb|ride/i, 'ohat'], [/hi.?hat|\bhat|\bhh\b|\bchh\b|shaker|tamb/i, 'hat'], [/\btom|conga|bongo/i, 'tom'], [/bass/i, 'bass'], [/chord|\bmin(or)?\b|\bmaj(or)?\b|strings?\b|\bpad\b/i, 'chord'], [/lead|flute|synth|piano|guitar|bell|sax/i, 'lead']];
function guess(mod) {
  if (mod.rmt) return mod.roles.map(r => ({ ...r }));
  const use = mod.samples.map(() => ({ n: 0, per: 0, all: [], vol: 0, notes: new Set(), arp: 0, arps: {}, ch: new Set() })), last = new Array(mod.chans).fill(0);
  for (const r of mod.rows) r.cells.forEach((c, i) => { if (c.smp || c.now) last[i] = c.smp || c.now; if (!c.period || !last[i]) return; const u = use[last[i]]; u.n++; u.per += Math.log2(c.period); u.all.push(c.period); u.notes.add(c.period); u.ch.add(i); if (!c.fx && c.p) { u.arp++; pick(u.arps, c.p); } u.vol += c.fx === 12 ? c.p : mod.samples[last[i]].vol; });
  return mod.samples.map((s, i) => {
    if (!s || !use[i].n || s.data.length < 16) return { role: 'off', n: s ? use[i].n : 0, oct: 0 }; const u = use[i], q = listen(s), per = 2 ** (u.per / u.n), f = C2 / per, few = u.notes.size <= Math.max(2, u.n / 24) && u.notes.size <= 5, tuned = q.sure > .72 && q.midi !== null, m = (tuned ? q.midi : 60) + 12 * Math.log2(f), sec = Math.min(s.frames ? s.frames / 50 : 99, s.loop ? 9 : Math.min(q.sec, q.fade * 1.5) / f), zero = q.zero * f;
    let role = (NAMES.find(x => x[0].test(s.name)) || [])[1];
    if (role && !DIGI[role] && !DRUM3[role] && !s.loop && sec < .25 && few && !tuned) role = null;
    if (!role) { if (!s.loop && (few && (sec < .9 && q.sure < .93 || !tuned) || !tuned && sec < .3)) role = zero < 330 ? 'kick' : zero < 1900 ? 'snare' : sec < .18 ? 'hat' : 'ohat'; else if (s.loop && q.sec > .5 && u.notes.size === 1 && q.sure < .7) role = 'off'; else role = m < 50 ? 'bass' : u.arp > u.n / 3 ? 'chord' : 'lead'; }
    return { role, n: u.n, oct: 0, period: u.all.sort((a, b) => b - a)[u.n >> 1], arp: u.arp > u.n / 3 ? +Object.entries(u.arps).sort((a, b) => b[1] - a[1])[0][0] : 0 };   // period: the middle note, used by the Listen buttons
  });
}

const pick = (o, k) => o[k] = (o[k] || 0) + 1, fold = (m, a, b) => { while (m < a) m += 12; while (m > b) m -= 12; return m; };
function fromMod(mod, roles, opt = {}) {
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), notes = [], base = mod.samples.map(s => { if (!s) return 60; const q = listen(s); return Math.round((q.midi !== null && q.sure > .6 ? q.midi : 60) + s.fine / 8); });
  /* rows that are shorter than 2 frames: several become one, the first note of a channel counts */
  const fast = Math.ceil(1.6 / (mod.rows.reduce((a, r) => a + r.frames, 0) / mod.rows.length)); if (fast > 1) {
    const rows = []; for (let i = 0; i < mod.rows.length; i += fast) { const g = mod.rows.slice(i, i + fast); rows.push({ speed: g[0].speed, frames: g.reduce((a, r) => a + r.frames, 0), cells: g[0].cells.map((_, c) => { const l = g.map(r => r.cells[c]); return l.find(x => x.period) || l.find(x => x.end || x.smp || x.fx || x.p || x.vol !== undefined) || l[0]; }) }); }
    mod = { ...mod, rows, loop: Math.floor(mod.loop / fast) }; notes.push(`The rows are too fast for the tracker: ${fast} rows of the module are one step.`);
  }
  /* speed: the mean over the song; a swing (F05, F06, F05...) becomes even */
  const mean = mod.rows.reduce((a, r) => a + r.frames, 0) / mod.rows.length, step = lim(Math.round(mean), 2, 12), low = Math.min(...mod.rows.map(r => r.frames)), high = Math.max(...mod.rows.map(r => r.frames));
  if (Math.abs(step - mean) / mean > .04) notes.push(`The module needs ${mean.toFixed(1)} frames for a step, the tracker takes ${step}.`); if (high / low > 1.35) notes.push('The module changes its speed; the song has one speed.');
  /* what every channel does in every row */
  const st = Array.from({ length: mod.chans }, () => ({ smp: 0, midi: 0, vol: 0, left: 0, on: false })), grid = mod.rows.map((r, ri) => r.cells.map((c, i) => {
    const s = st[i], was = s.on; let hit = false, glide = false; if (c.smp) { s.smp = c.smp; s.vol = mod.samples[c.smp].vol; } else if (c.now) s.smp = c.now; if (c.vol !== undefined) s.vol = c.vol;
    const smp = mod.samples[s.smp], R = roles[s.smp];
    if (c.period && smp && !(c.fx === 14 && c.p >> 4 === 13 && (c.p & 15) >= r.speed)) { glide = (c.fx === 3 || c.fx === 5 || !!c.porta) && was; s.midi = Math.round(base[s.smp] + 12 * Math.log2(C2 / c.period)) + 12 * R.oct; hit = true; if (!glide) { s.on = true; s.left = Math.min(smp.frames ? smp.frames * 1.6 : 1e9, smp.loop ? 1e9 : listen(smp).fade * 1.6 * (c.period / C2) * 50); } }
    if (c.fx === 12) s.vol = Math.min(64, c.p); const slide = c.fx === 10 || c.fx === 5 || c.fx === 6 ? (c.p >> 4 || -(c.p & 15)) * (r.speed - 1) : c.fx === 14 && c.p >> 4 === 11 ? -(c.p & 15) : c.fx === 14 && c.p >> 4 === 10 ? c.p & 15 : c.slide ? c.slide * (r.speed - 1) : 0; if (c.end) s.on = false;
    const loud = s.vol; s.vol = lim(s.vol + slide, 0, 64); s.left -= r.frames; if (s.on && (s.vol < 4 && loud < 4 || s.left <= 0 && !hit)) s.on = false; if (hit && loud < 4 && slide <= 0) hit = false;
    const nx = mod.rows[ri + 1], n = nx && nx.cells[i], arp = !c.fx && c.p ? c.p : n && !n.period && !n.fx && n.p ? n.p : 0;
    return { hit, glide, on: s.on, off: was && !s.on, smp: s.smp, midi: s.midi, vol: Math.max(loud, s.vol), role: R ? R.role : 'off', arp };
  }));
  /* a bass sample moves by whole octaves, all its notes together, so that the line keeps its shape */
  const low3 = {}; for (const r of grid) for (const x of r) if (x.hit && x.role === 'bass') (low3[x.smp] = low3[x.smp] || []).push(x.midi); for (const k in low3) { const m = low3[k].sort((a, b) => a - b)[low3[k].length >> 1]; low3[k] = fold(m - 12 * roles[k].oct, 36, 47) - m; }
  let bars = Math.ceil(grid.length / 16), lost = 0; const all = bars;
  const build = lv => {
    /* kick and bass */
    const bassUse = {}, clean = x => fold(x.midi + low3[x.smp] + 12 * roles[x.smp].oct, 26, 64), drumF = { kick: step < 5 ? 6 : 7, snare: 6 }, rest = Math.max(1, Math.ceil(6 / step)), B = [], L = [], D = []; let held = null, wait = 0, lead = null, main = -1, second = -1, sec = null;
    const inst = [], ikey = new Map(), instr = (x, quiet, glide, arp) => {
      if (lv > 1) quiet = false; const s = mod.samples[x.smp], chord = x.role === 'chord', level = !mod.rmt ? +quiet : lv > 1 ? 0 : 3 - lim(Math.ceil(x.vol / top[x.smp] * 4 - .3), 1, 4) + 1, k = [x.smp, level, +glide, arp].join(); if (ikey.has(k)) return ikey.get(k);
      if (inst.length >= 28) { const f = ikey.get([x.smp, 0, 0, 0].join()); return f === undefined ? 0 : f; }
      if (mod.rmt) {   // an instrument of RMT: its own volume curve, arpeggio and waveform
        const g = mod.gain * (1 - level / 4) * (chord ? .8 : 1), env = s.env.map(v => v ? lim(Math.round(v * g), 1, 15) : 0); while (env.length > 1 && !env[env.length - 1]) env.pop(); const buzz = s.wave === 'buzz';
        ikey.set(k, inst.length); inst.push({ name: (s.name.slice(0, 18) + (level ? ' ' + (100 - level * 25) + '%' : '') + (glide ? ' glide' : '')).trim(), mode: s.arp ? 'arp' : 'note', wave: buzz ? 'buzz' : opt.sid ? 'sid' : 'pure', ...(opt.sid && !buzz ? { sid: { from: 50, to: 20, speed: 5 } } : {}), env: env.map(v => v || 1), arp: s.arp || [0, 3, 7, 12], slow: s.arp ? s.slow : 0, glide: glide && !s.arp ? 2 : 0, vib: s.vib, delay: s.delay, ...(s.click ? { click: s.click } : {}) }); return inst.length - 1;
      }
      const q = listen(s), v = lim(Math.round((chord ? 9 : 12) * (quiet ? .55 : 1)), 2, 15), long = !!s.loop && !s.frames, fr = lim(Math.round(Math.min(s.frames || 999, s.loop ? 999 : q.fade * 50 / 2 ** ((x.midi - 60) / 24))), 6, 60), adsr = long ? { a: lim(Math.round((q.attack || 0) * 50), 0, 12), d: 14, s: Math.max(1, Math.round(v * .7)), r: 8, v } : { a: 0, d: fr, s: 0, r: 5, v };
      ikey.set(k, inst.length); inst.push({ name: ((s.name || 'Sample ' + s.no).slice(0, 18) + (quiet ? ' quiet' : '') + (glide ? ' glide' : '') + (arp ? ' arp ' + arp.toString(16).toUpperCase().padStart(2, '0') : '')).trim(), mode: arp ? 'arp' : 'note', wave: opt.sid ? 'sid' : 'pure', ...(opt.sid ? { sid: { from: 50, to: 20, speed: 5 } } : {}), env: adsrCurve(adsr).slice(0, 255), adsr, arp: arp ? [0, arp >> 4, arp & 15, arp >> 4] : [0, 3, 7, 12], slow: 0, glide: glide ? 2 : 0, vib: long && !arp ? 60 : 0, delay: 14 });
      return inst.length - 1;
    }, top = {}; for (const r of grid) for (const x of r) if (x.hit) top[x.smp] = Math.max(top[x.smp] || 0, x.vol); const cell = x => [instr(x, x.vol < .5 * top[x.smp], x.glide, x.arp), fold(x.midi, 36, 100)];
    for (let i = 0; i < bars * 16; i++) {
      const r = grid[i] || [], find = k => r.find(x => x.hit && x.role === k);
      const k = find('kick'), s = find('snare'), b = r.filter(x => x.hit && x.role === 'bass').sort((a, c) => c.vol - a.vol)[0], bon = r.find(x => x.on && x.role === 'bass'); let c = 0; if (b) held = clean(b); if (!bon) held = null;
      if (k || s) { c = [k ? 0 : 1, 0]; wait = held ? rest : 0; } else if (b) { c = [2, held]; wait = 0; } else if (wait && !--wait && held) c = [2, held]; if (Array.isArray(c) && c[0] === 2) pick(bassUse, c[1]); B.push(c);
      /* melody: one channel leads in a bar; the next best may use channel 3 */
      const tune = r.map((x, q) => q).filter(q => TUNE[r[q].role]);
      if (i % 16 === 0) {
        const score = new Array(mod.chans).fill(0); for (let j = i; j < i + 16 && grid[j]; j++) grid[j].forEach((x, q) => { if (TUNE[x.role] && (x.hit || x.on)) score[q] += (x.hit ? 3 : 1) * (x.role === 'lead' ? 3 : 1) * (.2 + x.vol / 64) * (1 + lim(x.midi - 48, 0, 36) / 72); }); if (main >= 0) score[main] *= 1.25;
        const list = score.map((v, q) => [v, q]).filter(v => v[0] > 0).sort((a, c) => c[0] - a[0]).map(v => v[1]), a = list.length ? list[0] : main; second = list.length > 1 ? list[1] : -1; if (mod.rmt && second >= 0) { const same = q => { let n = 0, k = 0; for (let j = i; j < i + 16 && grid[j]; j++) if (grid[j][q].hit) { n++; if (grid[j].some((x, z) => z === list[0] && x.hit && (x.midi - grid[j][q].midi) % 12 === 0)) k++; } return n && k > n * .8; }; second = list.slice(1).find(q => !same(q)) ?? -1; }
        if (a !== main) { main = a; const x = r[main]; if (x && !x.hit && x.on && TUNE[x.role]) { L.push(cell(x)); lead = 1; } else if (x && !x.hit) { L.push(lead ? 'x' : 0); lead = null; } }
      }
      if (L.length <= i) { const x = main >= 0 && r[main]; let q = 0; if (x && x.hit && TUNE[x.role]) { q = cell(x); lead = 1; } else if (lead && (!x || !x.on || !TUNE[x.role])) { q = 'x'; lead = null; } L.push(q); }
      /* channel 3 */
      const h = r.find(x => x.hit && DRUM3[x.role]), y = second >= 0 && lv < 1 && opt.second !== false ? r[second] : null; let d = 0;
      if (h) { d = { hat: 1, ohat: 2, clap: 3, tom: 4 }[h.role]; sec = null; } else if (k && s) { d = 3; sec = null; } else if (y && y.hit && TUNE[y.role]) { const n = fold(y.midi, 36, 71), a = mod.rmt && mod.samples[y.smp]; d = a && a.arp && a.tones.some(v => v % 12) ? { smp: y.smp, note: n } : [5, n]; sec = 1; } else if (sec && (!y || !y.on)) { d = 'x'; sec = null; } D.push(d);
    }
    const pairs = Object.keys(bassUse).length, room = 250 - drumF.kick - drumF.snare, bf = lim(Math.floor(room / Math.max(1, pairs)), 2, lim(step * 3, 6, 14)), usual = +(Object.entries(bassUse).sort((a, b) => b[1] - a[1])[0] || [45])[0], bs = mod.samples.find((s, i) => s && roles[i].role === 'bass'), bright = bs ? lim(listen(bs).zero / 400, 0, 1) : .5;
    const sound = o => ({ type: 'bass', duty: .42, bend: 0, bendFall: 90, rhythm: 'once', pad: 'off', padLevel: 1, detune: .004, level: 1, saw: .6, sq: .4, sine: .2, cut: 95, damp: .35, decay: 4, attack: 1000, gain: 1.4, top: 800, fall: 14, ...o });
    const S = { format: 'hardbass-2', title: (mod.title || opt.name || 'Untitled').slice(0, 38), author: '', step, loop: lim(Math.floor(mod.loop / 16), 0, bars - 1), harm: [{ bass: usual, pad: [] }], chords: [], vib: [0, 3, 6, 8, 9, 8, 6, 3, 0, -3, -6, -8, -9, -8, -6, -3], vol: [15, 11, 12],
      sounds: [{ name: 'Kick', type: 'kick', frames: drumF.kick, noise: 0, noiseFall: 60, level: 1.15, f0: 47, sweep: 260, sweepFall: 38, decay: 9, gain: 1.8 }, { name: 'Snare', type: 'kick', frames: drumF.snare, noise: .32, noiseFall: 20, level: .8, f0: 175, sweep: 120, sweepFall: 60, decay: 22, gain: 1.8 }, sound({ name: 'Bass', frames: bf, top: Math.round(450 + 700 * bright), decay: lim(28 / bf, 2, 8) })],
      drums: [{ name: 'Closed hat', data: [[94, 4], [94, 2]] }, { name: 'Open hat', data: [[110, 6], [110, 5], [110, 3], [110, 2], [110, 1]] }, { name: 'Clap', data: [[205, 9], [205, 4], [190, 9], [205, 7], [215, 5], [225, 3], [235, 2], [245, 1]] }, { name: 'Tom', ...clone2(TONES.Tom) }, { name: 'Second voice', ...clone2(TONES['Held tone']) }], inst: [...inst, ...migrate({ format: 'hardbass-1', env: { pluck: [9, 5, 2], echo: [4, 2], long: [8, 6, 4], chord: [6, 4, 2] } }).inst].slice(0, 32), bass: [], lead: [], drum: [], order: [] };
    if (mod.rmt) ['hat', 'ohat', 'clap', 'tom'].forEach((r, n) => { const best = mod.samples.map((s, i) => [s && s.noise && roles[i].role === r && s.noise.length ? grid.reduce((a, g) => a + g.filter(x => x.hit && x.smp === i).length, 0) : 0, s]).sort((a, b) => b[0] - a[0])[0]; if (best[0]) { const top = Math.max(...best[1].noise.map(q => q[1])); S.drums[n] = { name: best[1].name.slice(0, 18), data: best[1].noise.map(([f, v]) => [f, lim(Math.round(v * (n ? 8 : 6) / top), 1, 15)]) }; } });
    /* chords of RMT on channel 3: a sound of its own for each one, with the pitch of every frame. 9 sounds and 256 frames are possible: the most used chords, the others stay single notes */
    const chords = new Map(); for (const d of D) if (d && d.smp) { const k = d.smp + ' ' + d.note, q = chords.get(k) || { ...d, n: 0 }; q.n++; chords.set(k, q); }
    if (chords.size) {
      const list = [...chords.values()].sort((a, b) => b.n - a.n), used = [1, 2, 3, 4, 5].filter(n => D.some(d => (Array.isArray(d) ? d[0] : d) === n)); let keep = [1, 2, 3, 4, 5], fit = list.length;
      if (fit > 4) { keep = used; fit = Math.min(fit, 9 - keep.length); if (fit < list.length && !keep.includes(5)) { keep = [...keep, 5]; fit = Math.min(fit, 9 - keep.length); } }
      const room = 250 - keep.reduce((a, n) => a + S.drums[n - 1].data.length + 1, 0), size = q => Math.min(48, mod.samples[q.smp].env.length); let most = 48; while (most > 8 && list.slice(0, fit).reduce((a, q) => a + Math.min(most, size(q)) + 1, 0) > room) most--;
      const old = S.drums; S.drums = keep.map(n => old[n - 1]); list.slice(0, fit).forEach(q => { const s = mod.samples[q.smp], top = Math.max(...s.env, 1); q.no = S.drums.length + 1; S.drums.push({ name: s.tones.map(v => nname(q.note + v)).join(' ').slice(0, 18), data: s.env.slice(0, Math.min(most, size(q))).map((v, i) => [slowF(q.note + s.steps[i]), lim(Math.round(v * 8 / top), 1, 15)]), tone: { note: false, click: 0, hold: false } }); });
      D.forEach((d, i) => { if (d && d.smp) { const q = chords.get(d.smp + ' ' + d.note); D[i] = q.no || [keep.indexOf(5) + 1, d.note]; } else if (Array.isArray(d)) D[i] = [keep.indexOf(d[0]) + 1, d[1]]; else if (d && d !== 'x') D[i] = keep.indexOf(d) + 1; });
      if (fit < list.length && lv < 1) lost = list.length - fit; else lost = 0;
    }
    if (!D.includes(4) && !mod.rmt) { S.drums[3] = { name: 'Tom', data: [[60, 8], [70, 5], [80, 3]] }; }
    const store = (k, a) => { const t = JSON.stringify(a), i = S[k].findIndex(x => JSON.stringify(x) === t); return i < 0 ? S[k].push(a) - 1 : i; };
    for (let i = 0; i < bars; i++) S.order.push([store('bass', B.slice(i * 16, i * 16 + 16)), 0, store('lead', L.slice(i * 16, i * 16 + 16)), store('drum', D.slice(i * 16, i * 16 + 16))]);
    return S;
  };
  const clone2 = o => JSON.parse(JSON.stringify(o)); bars = Math.min(bars, 255); let lv = 0, S = build(0), bad = compile(S).errors;
  while (bad.length && lv < 2) { S = build(++lv); bad = compile(S).errors; } while (bad.length && bars > 8) { bars = Math.floor(bars * .85); S = build(lv); bad = compile(S).errors; }
  if (lost && !lv) notes.push(`Channel 3 has no room for ${lost} of the chords: they are single notes.`);
  if (lv) notes.push(lv > 1 ? 'To make it fit, the second voice and the quiet notes were left out.' : 'To make it fit, the second voice was left out.'); if (bars < all) notes.push(`Only the first ${bars} of ${all} bars fit.`); if (!S.lead.some(p => p.some(Array.isArray))) notes.push('No melody was found: set a sample to Melody.');
  return { song: S, notes, errors: bad };
}
/* one note of a sample as the tracker will play it: { song, track 0-2, cell }, or null */
function modVoice(mod, roles, i, opt) {
  const none = { smp: 0, period: 0, fx: 0, p: 0 }, mean = mod.rows.reduce((a, r) => a + r.frames, 0) / mod.rows.length, rows = Array.from({ length: 16 }, (_, k) => ({ speed: 6, frames: mean, cells: Array.from({ length: mod.chans }, (_, c) => k || c ? none : { smp: i, period: roles[i].period || C2, fx: 0, p: roles[i].arp || 0 }) }));
  const s = fromMod({ ...mod, rows, loop: 0, samples: mod.samples.map(q => q && { ...q, vol: 64 }) }, roles, opt).song, o = s.order[0], t = [s.bass[o[0]][0], s.lead[o[2]][0], s.drum[o[3]][0]], k = t.findIndex(c => c && c !== 'x'); return k < 0 ? null : { song: s, track: k, cell: t[k] };
}
if (typeof module !== 'undefined') module.exports = { readModule, listen, guess, fromMod, modVoice, ROLES };
