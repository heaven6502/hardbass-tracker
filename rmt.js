/* rmt.js - reads a song of Raster Music Tracker (.rmt, 4 or 8 channels) and gives the same kind of module as readMod in mod.js.
   RmtPlayer does what rmtplayr.asm (Radek Sterba, Raster/C.P.U.) does, frame by frame: so the pitch, the volume curve, arpeggios and noise of an instrument are the real ones. */
const hex = s => s.match(/../g).map(v => parseInt(v, 16));
const RFRQ = hex('BFB6AAA1988F8980F2E6DACEBFB6AAA1988F89807A716B655F5C56504D47443E3C3835322F2D2A282523211F1D1C1A18171614131211100F0E0D0C0B0A090807' + 'FFF1E4D8CAC0B5ABA2998E877F79737066615A55524B48433F3C393733302D2A282524211F1E1C1B19171615131211100F0E0D0C0B0A09080706050403020100' + 'F3E6D9CCC1B5ADA29990888079726C66605B55514C4844403C3935322F2D2A282523211F1D1C1A18171614131211100F0E0D0C0B0A0908070605040302010000');
const RB16 = hex('F23396E2388C006AE86AEF8008AE46E69541F6B06E30F6BB845222F4C8A07A553414F5D8BDA48D77604E38271506F7E8DBCFC3B8ACA29A90887F78706A645E00').map((v, i) => v | hex('0D0D0C0B0B0A0A090808070707060605050504040404030303030302020202020202010101010101010101010101000000000000000000000000000000000000')[i] << 8);
const RDIST = [[128, 0], [128, 0x20], [128, 0x40], [0, 0xC0], [128, 0x80], [128, 0xA0], [0, 0xC0], [64, 0xC0]], RVIB = [[0], [1, -1, -1, 1], [1, 0, -1, -1, 0, 1], [1, 1, 0, -1, -1, -1, -1, 0, 1, 1]];

function openRmt(b) {
  const cut = () => Error('This RMT file is not complete.'); let d = b, a, rest = null; const u = (q, i) => q[i] | q[i + 1] << 8;
  if (b[0] === 255 && b[1] === 255) { a = u(b, 2); const n = u(b, 4) - a + 1; if (n < 17 || b.length < 6 + n) throw cut(); d = b.subarray(6, 6 + n); rest = b.subarray(6 + n); } else { if (b.length < 17) throw cut(); a = u(b, 8) - 16; }
  if (String.fromCharCode(...d.subarray(0, 3)) !== 'RMT' || d[3] !== 52 && d[3] !== 56) throw Error('This is not an RMT song with 4 or 8 channels.');
  if (d[7] > 1) throw Error('This RMT song has a newer format and cannot be read.');
  const m = { d, a, chans: d[3] - 48, len: d[4] || 256, speed: d[5] || 256, calls: Math.min(8, d[6] || 1), ins: u(d, 8) - a, lo: u(d, 10) - a, hi: u(d, 12) - a, song: u(d, 14) - a, names: [] }; m.n = Math.min(64, m.lo - m.ins >> 1); m.tracks = m.hi - m.lo;
  if (m.ins < 16 || m.n < 1 || m.tracks < 1 || m.tracks > 254 || m.hi + m.tracks > d.length || m.song < 16 || m.song + m.chans > d.length) throw Error('The header of this RMT song is damaged.');
  m.at = Array.from({ length: m.n }, (_, i) => { const p = u(d, m.ins + i * 2), q = p - a; return p && q > 0 && q + 13 < d.length ? q : 0; });
  /* a second block holds the name of the song and of every instrument that is there */
  if (rest && rest.length > 6) { if (rest[0] === 255 && rest[1] === 255) rest = rest.subarray(2); const s = []; let t = ''; for (const c of rest.subarray(4)) if (c) t += c >= 32 && c < 127 ? String.fromCharCode(c) : ' '; else { s.push(t.trim()); t = ''; } m.title = s.shift(); m.at.forEach((q, i) => { if (q) m.names[i] = s.shift(); }); }
  return m;
}

class RmtPlayer {
  constructor(m) { this.m = m; this.p = m.song; this.speed = m.speed; this.ctl = [0, 0]; this.c = Array.from({ length: m.chans }, () => ({ db: 0, idx: 0, pause: 0, note: 0, out: 0, vol: 0, shift: 0, pc: 0, pa: 0, ps: 0, psa: 0, pd: 0, ix: -1, at: 0, i: 0, len: 0, lop: 0, end: 0, sd: 0, sv: 0, min: 0, dly: 0, vt: 0, vi: 0, fs: 0, tts: 0, tn: 0, ta: 0, te: 0, tl: 0, tsa: 0, cmd: 0, flt: 0, f: 0, v: 0, ctl: 0 })); this.calls = m.calls; this.hits = []; }
  b(i) { return i >= 0 && i < this.m.d.length ? this.m.d[i] : 0; }
  start() { this.songLine(); this.sound(); }
  /* the next line of the song: which track in which channel */
  songLine() {
    const m = this.m; this.beat = 0; let x = 0, guard = 0; this.line = this.p; if (this.onLine) this.onLine();
    while (x < m.chans) {
      const v = this.b(this.p + x), c = this.c[x];
      if (v === 254) { if (++guard > 300) { this.stop = true; return; } this.p = (this.b(this.p + 2) | this.b(this.p + 3) << 8) - m.a; x = 0; this.line = this.p; if (this.onLine) this.onLine(); if (this.p < 0 || this.p >= m.d.length) { this.stop = true; return; } continue; }
      if (v === 255) c.pause = 0; else { c.db = (this.b(m.lo + v) | this.b(m.hi + v) << 8) - m.a; c.idx = 0; c.pause = 1; }
      c.ix = -1; x++;
    }
    this.p += m.chans; if (this.p > m.d.length) { this.stop = true; return; } this.trackLine();
  }
  trackLine() {
    this.hits = []; let bs = this.speed;
    for (let x = 0; x < this.m.chans; x++) {
      const c = this.c[x]; c.pause = c.pause - 1 & 255; if (c.pause) continue;
      for (let guard = 0; ; guard++) {
        if (guard > 300) { this.stop = true; return; }
        const r = this.b(c.db + c.idx), n = r & 63, w = this.b(c.db + (c.idx + 1 & 255)); c.idx = c.idx + 1 & 255;
        if (n < 62) { if (n < 61) { c.note = c.out = n; c.ix = w >> 2; } c.pause = 1; c.idx = c.idx + 1 & 255; c.vol = ((w & 3) << 2 | r >> 6) << 4; this.hits.push({ x, note: n < 61 ? n : -1, ins: w >> 2, vol: c.vol >> 4 }); break; }
        if (n === 62) { if (r >> 6) c.pause = r >> 6; else { c.pause = w; c.idx = c.idx + 1 & 255; } break; }
        if (!(r & 128)) { bs = w; c.idx = c.idx + 1 & 255; continue; } if (r === 255) { if (++this.deep > 64) { this.stop = true; return; } return this.songLine(); } c.idx = w;
      }
    }
    this.speed = bs; this.left = bs || 256; for (const c of this.c) if (c.ix >= 0) this.instrument(c, c.ix);
  }
  instrument(c, i) {
    const q = this.m.at[i] || 0, d = k => this.b(q + k); c.at = q; c.ix = -1; if (!q) return;
    c.flt = 1; c.tl = d(1); c.len = d(2); c.lop = d(3); c.tts = d(4); c.tsa = d(4) & 63; c.ctl = d(5); c.sd = d(6); c.min = d(7); c.dly = d(8); c.vt = d(9) & 3; c.vi = 0; c.fs = d(10); c.sv = 128; c.end = 0; c.shift = 0; c.te = d(0); c.i = c.te + 1 & 255; c.ta = 12; c.tn = d(12);
  }
  /* one call of the player */
  call() { this.deep = 0; if (--this.calls === 0) { this.calls = this.m.calls; if (--this.left === 0) { if (++this.beat === this.m.len) this.songLine(); else this.trackLine(); } } this.sound(); }
  sound() {
    for (let x = this.m.chans - 1; x >= 0; x--) {
      const c = this.c[x]; if (!c.at) continue; const q = c.at, r1 = this.b(q + c.i), r2 = this.b(q + c.i + 1), r3 = this.b(q + (c.i + 2)); let y = c.i + 3 & 255; if (y > c.len) { c.end = 1; y = c.lop; } c.i = y;
      const nv = c.vol >> 4, v = (x > 3 ? r1 >> 4 : r1) & 15, [tab, dist] = RDIST[r2 >> 1 & 7], frq = k => k < 64 ? RFRQ[tab + k] : 0; c.v = Math.floor((v * nv + 7.5) / 15) | dist; if (this.vtab) c.v = this.vtab[c.vol | v] | dist;
      if (c.dly === 1) { c.shift = c.shift + c.fs + RVIB[c.vt][c.vi] & 255; c.vi = (c.vi + 1) % RVIB[c.vt].length; } else if (c.dly) c.dly--;
      if (c.te >= 13) { if (c.tsa & 128) { c.ta = c.ta === c.te ? c.tl : c.ta + 1; const t = this.b(q + c.ta); c.tn = c.tts & 64 ? c.tn + t & 255 : t; c.tsa = c.tts & 63; } c.tsa = c.tsa - 1 & 255; }
      if (c.end && c.vol && c.vol > c.min) { c.sv += c.sd; if (c.sv > 255) { c.sv &= 255; c.vol -= 16; } }
      let add = 0, a; c.cmd = r2; const cm = r2 >> 4 & 7, direct = c.tts & 128;
      if (cm === 1) c.f = r3;
      else {
        a = c.note;
        if (cm === 0) a = a + r3 & 255; else if (cm === 2) add = r3; else if (cm === 3) a = c.note = c.note + r3 & 255; else if (cm === 4) c.shift = c.shift + r3 & 255; else if (cm === 6) c.flt = c.flt + r3 & 255;
        else if (cm === 5) { if (direct) c.pc = frq(a) + c.tn & 255; else { const t = a + c.tn & 255; c.pc = frq(t < 61 ? t : 63); } if (!r3 || this.solo) c.pa = c.pc; c.ps = c.psa = r3 >> 4; c.pd = r3 & 15; }
        else if (r3 === 128) c.v |= 0xF0; else a = c.note = r3;
        if (!direct) a = a + c.tn & 255; if (a >= 61) { c.v = 0; a = 63; } if (!direct) c.out = a; c.f = frq(a) + c.shift + add + (direct ? c.tn : 0) & 255;
      }
      if (c.psa && !--c.psa) { c.psa = c.ps; if (c.pa !== c.pc) { if (c.pa < c.pc) { const t = c.pa + c.pd; c.pa = t > 255 || t >= c.pc ? c.pc : t; } else { const t = c.pa - c.pd; c.pa = t < 0 || t < c.pc ? c.pc : t; } } }
      if (r2 & 1) c.f = c.pa + c.shift & 255;
    }
    for (let g = 0; g < this.m.chans; g += 4) {
      const c = this.c, t0 = c[g].ctl | c[g + 1].ctl | c[g + 2].ctl | c[g + 3].ctl; let t = t0;
      for (const [k, bit] of [[0, 4], [1, 2]]) { const s = c[g + k], o = c[g + k + 2]; if (s.cmd & 128 && s.v & 15) { o.f = s.f + s.flt & 255; if (!(o.v & 16)) o.v = 0; t |= bit; } }
      if (t === t0) for (const [k, bit] of [[1, 0x50], [3, 0x28]]) { const s = c[g + k], o = c[g + k - 1]; if ((s.cmd & 14) === 6 && s.v & 15) { const n = RB16[s.out & 63]; o.f = n & 255; s.f = n >> 8; if (!(o.v & 16)) o.v = 0; t |= bit; } }
      this.ctl[g >> 2] = t;
    }
  }
  /* what a channel does now: { v: volume, kind: tone, buzz or noise, cyc: cycles for a step, midi } or null */
  voice(x) {
    const g = x & 4, k = x & 3, c = this.c[x], t = this.ctl[g >> 2], v = c.v & 15, base = t & 1 ? 114 : 28; if (!v || c.v & 16) return null;
    const joined = k === 1 && t & 16 || k === 3 && t & 8, fast = k < 2 ? t & 64 : t & 32, n = joined ? this.c[x - 1].f | c.f << 8 : c.f, cyc = joined ? fast ? n + 7 : base * (n + 1) : fast && !(k & 1) ? n + 4 : base * (n + 1);
    const hz = c.v & 32 ? c.v & 128 ? CLK / 2 / cyc : CLK / 2 / cyc / (cyc % 31 ? 31 : 1) : (c.v & 0xC0) === 0xC0 ? cyc % 15 ? CLK / cyc / (cyc % 3 && cyc % 5 ? 15 : cyc % 3 ? 3 : 5) : 0 : 0;
    if (c.v & 32 && hz > 9000 || !hz && (c.v & 0xC0) === 0xC0) return null; return { v, cyc, d: c.v >> 4, kind: !hz ? 'noise' : c.v & 32 && c.v & 128 ? 'tone' : 'buzz', midi: hz ? 69 + 12 * Math.log2(hz / 440) : null };
  }
}

function readRMT(b) {
  const m = openRmt(b), pl = new RmtPlayer(m), rows = [], seen = new Map(); let loop = 0, done = false;
  pl.onLine = () => { const k = pl.line; if (seen.has(k)) { if (!done) loop = seen.get(k); done = true; } else seen.set(k, rows.length); };
  pl.deep = 0; pl.songLine(); while (!done && !pl.stop && rows.length < 16384) { rows.push({ hits: pl.hits, speed: pl.speed || 256, frames: pl.speed || 256 }); pl.deep = 0; if (++pl.beat === m.len) pl.songLine(); else pl.trackLine(); }
  if (!rows.length) throw Error('This RMT song has no notes.');
  /* one instrument alone, held at full volume: what is heard in every frame */
  const alone = (i, note, x, vol, frames) => { const p = new RmtPlayer(m), c = p.c[x], o = []; p.solo = true; c.note = c.out = note; c.vol = vol << 4; p.instrument(c, i); for (let f = 0; f < frames; f++) { p.sound(); o.push(p.voice(x)); for (let k = 1; k < m.calls; k++) p.sound(); } return o; };
  /* the main pitch: the loudest one; of an arpeggio the lowest one */
  const main = o => { const w = {}; let k = 0; o.forEach((q, f) => { if (q && q.midi !== null) { const n = Math.round(q.midi); w[n] = (w[n] || 0) + q.v / (1 + f / 12); k++; } }); const l = Object.keys(w).map(Number).sort((a, b) => w[b] - w[a]); if (!l.length) return null; const all = l.reduce((a, n) => a + w[n], 0), runs = {}; let turns = 0, was = null, up = 0; for (const q of o) if (q && q.midi !== null) { const n = Math.round(q.midi); if (n !== was) { runs[n] = (runs[n] || 0) + 1; if (was !== null) { turns++; if (n > was) up++; } } was = n; } const big = l.filter(n => w[n] > all * .14 && runs[n] > 1); return { midi: big.length > 1 && up > 1 && turns > 3 ? Math.min(...big) : l[0], arp: big.length > 1 && up > 1 && turns > 3 ? big.sort((a, b) => a - b) : null, k }; };
  const use = Array.from({ length: m.n }, () => ({ n: 0, notes: [], ch: {}, need: 0, short: [] })), now = Array.from({ length: m.chans }, () => null), known = new Map(); let t = 0;
  const close = (x, t) => { const q = now[x]; if (q) { const n = t - q.t; use[q.i].need = Math.max(use[q.i].need, n); use[q.i].short.push(n); } now[x] = null; };
  for (const r of rows) { for (const h of r.hits) { if (h.note >= 0 && m.at[h.ins]) { close(h.x, t); if (h.vol) { const u = use[h.ins]; u.n++; u.notes.push(h.note); u.ch[h.x] = (u.ch[h.x] || 0) + 1; now[h.x] = { i: h.ins, t }; } } else if (h.note < 0 && !h.vol) close(h.x, t); } t += r.frames; } for (let x = 0; x < m.chans; x++) close(x, t);
  const pitchOf = (i, note, x) => { const k = [i, note, x].join(); if (!known.has(k)) { const q = main(alone(i, note, x, 15, 40)); known.set(k, q ? q.midi : null); } return known.get(k); };
  /* the clock of POKEY is shared: an instrument in one channel can move the notes of another one. So the whole song is played once, and where a note sounds different from the instrument alone, the heard pitch counts */
  const heardAs = new Map(), live = new RmtPlayer(m), on = Array.from({ length: m.chans }, () => null), judge = q => { if (!q || q.w.size < 1 || q.n < 3) return; const p = pitchOf(q.h.ins, q.h.note, q.h.x); let all = 0, near = 0, best = null; for (const [k, v] of q.w) { all += v; if (p !== null && Math.abs((k - p) % 12) % 11 <= 1 && Math.abs(k - p) <= 13) near += v; if (best === null || v > q.w.get(best)) best = k; } if (near < all * .2 && q.w.size < 4 && q.w.get(best) > all * .5) heardAs.set(q.h, best); };
  live.deep = 0; live.start(); for (let i = 0; i < rows.length && !live.stop; i++) { for (const h of rows[i].hits) if (h.note >= 0 && h.vol || !h.vol) { judge(on[h.x]); on[h.x] = h.note >= 0 && h.vol && m.at[h.ins] ? { h, w: new Map(), n: 0 } : null; } for (let f = 0; f < rows[i].frames; f++) { for (let x = 0; x < m.chans; x++) { const q = on[x]; if (q && q.n < 24) { q.n++; const v = live.voice(x); if (v && v.midi !== null) { const k = Math.round(v.midi); q.w.set(k, (q.w.get(k) || 0) + v.v); } } } for (let k = 0; k < m.calls; k++) live.call(); } } on.forEach(judge);
  const samples = [null], roles = [{ role: 'off', n: 0, oct: 0 }];
  m.at.forEach((at, i) => {
    const u = use[i], no = i.toString(16).toUpperCase().padStart(2, '0'), name = (m.names[i] || '').slice(0, 22) || 'Instrument ' + no, s = { no, name, data: new Int8Array(0), fine: 0, vol: 64, loop: null, frames: 0, env: [1], arp: null, info: { midi: 60, sure: 1, zero: 100, sec: 1, fade: 1, attack: 0 } }; samples.push(s); if (!at || !u.n) { roles.push({ role: 'off', n: 0, oct: 0 }); return; }
    const mid = u.notes.slice().sort((a, b) => a - b)[u.n >> 1], x = +Object.entries(u.ch).sort((a, b) => b[1] - a[1])[0][0], need = Math.min(255, Math.max(4, u.need)), o = alone(i, mid, x, 15, 255), usual = u.short.slice().sort((a, b) => a - b)[u.short.length >> 1];
    let end = 255; while (end && !o[end - 1]) end--; const heard = o.slice(0, Math.max(1, Math.min(end, need))); s.env = heard.map(q => q ? q.v : 0); s.frames = end < 200 ? Math.max(1, end) : 0; s.loop = s.frames ? null : [0, 1];
    const L = Math.min(end, Math.max(4, usual), 40), few = o.slice(0, L), sum = f => few.reduce((a, q) => a + (q && f(q) ? q.v : 0), 0), all = sum(() => 1) || 1, noise = sum(q => q.kind === 'noise') / all, q = main(o.slice(0, Math.max(L, 24))), tones = few.filter(q => q && q.midi !== null);
    s.wave = sum(q => q.kind === 'buzz') > sum(q => q.kind === 'tone') ? 'buzz' : 'pure'; s.info.zero = s.wave === 'buzz' ? 340 : 120; let click = 0; while (click < 4 && o[click] && o[click].kind === 'noise') click++; s.click = noise < .55 && q ? click : 0;
    /* arpeggio: the tracker has four steps of one or two frames */
    if (q && q.arp && noise < .55) { const run = []; for (const v of o.slice(0, 64)) if (v && v.midi !== null) { const n = Math.round(v.midi) - q.midi; if (run.length && run[run.length - 1][0] === n) run[run.length - 1][1]++; else run.push([n, 1]); } const r = run.filter(v => q.arp.includes(v[0] + q.midi)), long = r.slice(0, -1).reduce((a, v) => a + v[1], 0) / Math.max(1, r.length - 1), k = q.arp.length, w = r.map(v => v[0]).filter((v, j, a) => a.indexOf(v) === j), lim = v => Math.max(-36, Math.min(36, v)); while (w.length < 2) w.push(w[0] || 0); s.arp = (k === 2 ? long > 2.9 ? [w[0], w[0], w[1], w[1]] : [w[0], w[1], w[0], w[1]] : k === 3 ? [w[0], w[1], w[2], w[1]] : w.slice(0, 4)).map(v => lim(v || 0)); s.slow = long > 1.4 ? 1 : 0; let was = 0; s.steps = o.map(v => was = v && v.midi !== null ? Math.round(v.midi) - q.midi : was); s.tones = w.slice(); }
    s.vib = !s.arp && m.d[at + 8] && m.d[at + 9] & 3 ? [0, 120, 120, 220][m.d[at + 9] & 3] : 0; s.delay = Math.min(200, Math.round(m.d[at + 8] / m.calls)); s.slide = false; for (let k = m.d[at] + 1; k + 2 <= m.d[at + 2] + 2; k += 3) { const v = m.d[at + k + 1]; if ((v >> 4 & 7) === 5 && m.d[at + k + 2] && v & 1) s.slide = true; }
    /* the noise as channel 3 of the tracker can play it: 1.77 MHz, 8 bit */
    s.noise = heard.slice(0, 16).filter(Boolean).map(v => [Math.max(0, Math.min(255, v.cyc - 4)), v.v]); const fall = tones.length > 2 && !q.arp && tones[0].midi - tones[tones.length - 1].midi >= 7 && tones.filter((v, j) => j && v.midi > tones[j - 1].midi + .5).length <= tones.length * .2 && L <= 26, cyc = few.filter(v => v && v.kind === 'noise').map(v => v.cyc).sort((a, b) => a - b), c = cyc[cyc.length >> 1] || 0;
    const real = pitchOf(i, mid, x); let role = noise > .55 || !q ? c < 170 ? L <= 7 ? 'hat' : 'ohat' : c < 1300 ? 'snare' : 'kick' : fall ? noise > .25 ? 'snare' : tones[tones.length - 1].midi < 58 ? 'kick' : 'tom' : real < 50 ? 'bass' : q.arp && q.arp.length > 2 ? 'chord' : 'lead';
/* a drum that would ring for long, but is cut off in the song, is still a drum */ const said = (NAMES.find(v => v[0].test(name)) || [])[1]; if (said && (DIGI[said] || DRUM3[said]) && (end <= 40 && !(q && q.arp && noise < .2) || usual <= 40 && !(q && q.arp) && (noise > .25 || said === 'kick' || said === 'tom') && !/bass(?! ?-?drum)|harmony|chord/i.test(name))) role = said; else if (said === 'bass' && q && noise < .4 && real < 62) role = 'bass';
    s.info.sec = s.info.fade = end / 50; s.data = rmtSound(o.slice(0, 75)); s.rate = 22168; roles.push({ role, n: u.n, oct: 0, period: C2 / 2 ** (((real === null ? 60 : real) - 60) / 12), arp: 0 });
  });
  const none = { smp: 0, period: 0, fx: 0, p: 0 }, out = rows.map(r => { const cells = new Array(m.chans).fill(none); for (const h of r.hits) { const vol = h.vol * 64 / 15; if (h.note < 0) cells[h.x] = { ...none, vol }; else if (m.at[h.ins]) { const t = samples[h.ins + 1], n = !t.slide && !t.arp && heardAs.has(h) ? heardAs.get(h) : pitchOf(h.ins, h.note, h.x); cells[h.x] = { smp: h.ins + 1, period: C2 / 2 ** (((n === null ? 60 : n) - 60) / 12), fx: samples[h.ins + 1].slide ? 3 : 0, p: samples[h.ins + 1].slide ? 1 : 0, vol }; } } return { cells, speed: r.speed, frames: r.frames }; });
  const peak = Math.max(1, ...samples.map((s, i) => s && TUNE[roles[i].role] && roles[i].n ? Math.max(...s.env) : 0));
  return { title: m.title || '', chans: m.chans, samples, rows: out, loop: Math.min(loop, out.length - 1), rmt: true, roles, gain: Math.min(2, 14 / peak) };
}
/* the sound of an instrument for the Listen button, 22 kHz */
function rmtSound(o) {
  const n = 443, a = new Int8Array(o.length * n), dt = 80; let t = 0, next = 0, on = 0, p = 1;
  o.forEach((q, f) => { for (let i = 0; i < n; i++, t += dt) { if (!q) { next = t; continue; } let s = 0; for (let k = 0; k < 4; k++) { const u = t + k * 20; while (next <= u) { const five = q.d & 8 || (next % 31) % 3; if (five) { if (q.d & 2) on ^= 1; else if (q.d & 4) on = POLY4[next % 15]; else { p = p >> 1 ^ (p & 1 ? 0x12000 : 0); on = p & 1; } } next += q.cyc; } s += on ? 1 : -1; } a[f * n + i] = s * q.v * 2; } }); return a;
}
