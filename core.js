/* Hardbass core: sounds -> samples, song -> numbers, the player routine, POKEY, exports.
   Player.frame() does what music_calculate_frame in player.inc does, frame by frame. */
const VERSION = '1.4';   // build.py adds the build number: 1.4.0001; shown in the tracker and written into the exported source files
const CLK = 1773447, FCYC = 312 * 114, RATE = CLK / 912, FRAME = 39, OVER = 16;
const NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const nname = m => NN[m % 12] + (Math.floor(m / 12) - 1);
function parseNote(t) { const q = /^([A-Ga-g])([#-]?)(\d)$/.exec(String(t).trim()); if (!q) return null; const i = NN.indexOf(q[1].toUpperCase() + (q[2] === '#' ? '#' : '')); return i < 0 ? null : i + 12 * +q[3] + 12; }
const hz = m => 440 * 2 ** ((m - 69) / 12);
const divisor = m => Math.max(0, Math.min(65000, rnd(CLK / 2 / hz(m)) - 7));
function rnd(x) { const f = Math.floor(x), d = x - f; return d < .5 ? f : d > .5 ? f + 1 : f % 2 ? f + 1 : f; }
const { sin, exp, tanh, min, max, PI } = Math;

/* ---- sounds of channel 4 ---- */
function pack(f, frames, gain, vol = 15) {   // vol: 15 = full, 0 = silence
  const n = frames * FRAME, o = new Uint8Array(n); let err = 0; if (!vol) return o.fill(0x18);
  for (let i = 0; i < n; i++) {
    let v = 0; for (let k = 0; k < OVER; k++) v += f((i + k / OVER) / RATE); v /= OVER;
    const fade = min(1, (n - i) / 30), x = 7.5 + vol / 2 * tanh(v * gain) / tanh(gain) * fade, q = max(0, min(15, rnd(x + err * .5)));
    err = x + err * .5 - q; o[i] = q | 16;
  }
  return o;
}
function voice(p, m) {
  const f0 = hz(m); let ph = 0, low = 0, band = 0, tt = 0;
  return t => {
    const dt = t - tt; tt = t; ph = (ph + dt * f0 * (p.bend ? 1 + p.bend * exp(-t * p.bendFall) : 1)) % 1;
    const x = (2 * ph - 1) * p.saw + (ph < p.duty ? p.sq : -p.sq) + p.sine * sin(2 * PI * ph);
    const g = min(.9, 2 * sin(PI * min(12000, p.cut + p.top * exp(-t * p.fall)) / (RATE * OVER)));
    low += g * band; band += g * (x - low - p.damp * band);
    return low * min(1, t * p.attack) * exp(-t * p.decay);
  };
}
/* a sound of the type "sample": data = base64, 8 bit, 128 = middle, at the rate of the player (1,945 a second). start = first frame, speed 1 = as recorded, bright = more high frequencies, kick = a kick mixed in */
const SMAX = 64, fixed = p => p.type === 'kick' || p.type === 'sample', KICK = { f0: 47, sweep: 260, sweepFall: 38, decay: 9, level: 1.15 };   // fixed: has no note
const unpack = d => { const b = atob(d), o = new Float32Array(b.length); for (let i = 0; i < o.length; i++) o[i] = (b.charCodeAt(i) - 128) / 127; return o; };
function loudest(a) { let m = 0; for (const v of a) m = max(m, Math.abs(v)); return m; }
/* a recording (-1 to 1, any rate) -> data: silence at both ends cut off, low pass at 930 Hz, one value for every sample of the player, as loud as possible */
function toSample(a, rate) {
  const top = loudest(a); if (!top) return ''; let i0 = 0, i1 = a.length - 1; while (Math.abs(a[i0]) < top * .03) i0++; while (Math.abs(a[i1]) < top * .03) i1--;
  const q = rate / RATE, n = min(SMAX * FRAME, Math.ceil((i1 - i0 + 1) / q)), fc = min(.5, 930 / rate), w = Math.ceil(12 / fc / 2), o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const c = i0 + (i + .5) * q; let s = 0, g = 0; for (let k = Math.ceil(c - w); k <= c + w; k++) { const x = k - c, h = (x ? sin(2 * PI * fc * x) / (PI * x) : 2 * fc) * (.5 + .5 * Math.cos(PI * x / w)); g += h; if (k >= 0 && k < a.length) s += a[k] * h; } o[i] = s / g; }
  const m = loudest(o) || 1; let t = ''; for (const v of o) t += String.fromCharCode(clamp(rnd(128 + 127 * v / m), 0, 255)); return btoa(t);
}
function playback(p) {
  const d = unpack(p.data), o = new Float32Array(d.length); for (let i = 0; i < d.length; i++) o[i] = d[i] - p.bright * (i ? d[i - 1] : 0); const m = loudest(o) || 1; let ph = 0, tt = 0;
  return t => { ph += (t - tt) * (KICK.f0 + KICK.sweep * exp(-t * KICK.sweepFall)); tt = t; const i = Math.floor((t * p.speed + p.start * FRAME / RATE) * RATE + 1e-6); return (i < o.length ? o[i] / m : 0) + (p.kick ? sin(ph * 2 * PI) * exp(-t * KICK.decay) * KICK.level * p.kick : 0); };
}
/* a sound of the type "guitar": plucked strings (a loop as long as one wave that loses a little on every round), then distortion, then a loudspeaker (low pass).
   chord: power = root, fifth, octave. mute = the hand on the strings, pick = noise of the pick, scoop = half tones below the note at the start */
const STRINGS = { power: [1, 1.5, 2], octave: [1, 2], one: [1] };
function guitar(p, m) {
  const fs = RATE * OVER, L = 4096, hurt = .25 + .5 * p.mute; let r = 1, n = 0, low = 0, band = 0, dc = 0, ph = 0;
  const S = STRINGS[p.chord].map(k => { const f = hz(m) * k, N = fs / f, b = new Float32Array(L); for (let i = 0; i < Math.ceil(N) + 2; i++) { r = r * 48271 % 2147483647; b[L - 1 - i] = (i / N < .18 ? 1 : -.22) + p.pick * (r / 1073741824 - 1); } return { f, b, last: 0, g: 10 ** (-3 / (f * (4 * (1 - p.mute) ** 3 + .12))) }; });
  const g = 2 * sin(PI * p.tone / fs);
  return () => {
    const t = n / fs, k = 2 ** (-p.scoop * exp(-t * 35) / 12); let x = 0;
    for (const s of S) { const d = fs / (s.f * k) - hurt, i = Math.floor(d), u = d - i, v = s.b[(n - i + L) % L] * (1 - u) + s.b[(n - i - 1 + L) % L] * u; s.b[n % L] = s.g * ((1 - hurt) * v + hurt * s.last); s.last = v; x += v; }
    n++; x = tanh(x / S.length * p.drive); dc += (x - dc) * .004; x -= dc; low += g * band; band += g * (x - low - band);
    ph += (KICK.f0 + KICK.sweep * exp(-t * KICK.sweepFall)) / fs;
    return low * (1 - .4 * min(1, p.kick)) + (p.kick ? sin(ph * 2 * PI) * exp(-t * KICK.decay) * KICK.level * p.kick : 0);
  };
}
const soundFrames = (p, step) => p.type !== 'bass' || p.rhythm === 'once' ? p.frames : 3 * step;
function makeSound(p, m, pad, step) {
  if (p.type === 'guitar') return pack(guitar(p, m), p.frames, p.gain, p.vol);
  if (p.type === 'sample') return pack(playback(p), p.frames, p.gain, p.vol);
  if (p.type === 'kick') {
    let ph = 0, tt = 0, r = 1;
    return pack(t => {
      ph += (t - tt) * (p.f0 + p.sweep * exp(-t * p.sweepFall)); tt = t; let v = sin(ph * 2 * PI) * exp(-t * p.decay) * p.level;
      if (p.noise) { r = r & 1 ? (r >> 1) ^ 0xB400 : r >> 1; v += ((r & 255) / 127.5 - 1) * p.noise * 3 * exp(-t * p.noiseFall); }
      return v;
    }, p.frames, p.gain, p.vol);
  }
  const frames = soundFrames(p, step), end = frames * FRAME / RATE, n = step * FRAME / RATE, L = p.level;
  const vs = [voice(p, m), voice(p, m), voice(p, m)], loud = [.75, .85, .95], chop = [.4, .5, .75], ps = [];
  if (p.pad !== 'off') pad.forEach((q, i) => { for (const d of [1 - p.detune, 1 + p.detune]) ps.push([2 * PI * hz(q) * d, p.pad === 'bloom' ? i * 2 : i]); });
  return pack(t => {
    const k = min(2, Math.floor(t / n)), u = t - k * n; let b, a = 0;
    if (p.rhythm === 'once') b = vs[0](t) * L;
    else if (p.rhythm === 'middle') b = t < n ? vs[0](t) * .4 * max(0, 1 - t / n) : vs[1](t - n) * L;
    else b = vs[k](u) * loud[k] * L * min(1, (n - u) * 150);
    if (ps.length) {
      for (const [w, o] of ps) a += sin(w * t + o); a /= ps.length;
      a *= p.padLevel * (p.pad === 'chop' ? chop[k] * min(1, u * 120) * (1 - .75 * min(1, u / n) ** 2) : p.pad === 'swell' ? min(1, t / (2.2 * n)) ** 1.3 : sin(PI * min(1, t / end) ** .7));
    }
    return b + a;
  }, frames, p.gain, p.vol);
}
const cache = new Map();
function sound(p, m, pad, step) {
  const { name, ...q } = p, key = JSON.stringify([q, fixed(p) ? 0 : m, p.pad && p.pad !== 'off' ? pad : 0, step]);
  let s = cache.get(key); if (!s) { if (cache.size > 400) cache.clear(); cache.set(key, s = makeSound(p, m, pad, step)); } return s;
}

/* ---- lead instruments. mode: note, arp (four half tone steps), chord. glide 0 = off, 1 = fast .. 5 = slow. vib = percent of S.vib ---- */
const INST = (name, env, o = {}) => ({ name, wave: 'pure', env, mode: 'note', arp: [0, 3, 7, 12], slow: 0, glide: 0, vib: 0, delay: 16, ...o });
const hold = (...a) => a.flatMap(([v, n]) => new Array(n).fill(v)), HOLD = hold([6, 1], [8, 1], [9, 26], [8, 16], [7, 12], [6, 10], [5, 8], [4, 6], [3, 5], [2, 4], [1, 4]), FALL = hold([10, 2], [9, 2], [8, 3], [7, 3], [6, 3], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3]);
const LIBRARY = () => [
  INST('Buzz lead', hold([7, 2], [9, 8], [8, 8], [7, 8], [6, 8], [5, 6], [4, 6], [3, 5], [2, 4], [1, 3]), { wave: 'buzz' }),
  INST('Buzz stab', hold([11, 1], [10, 2], [8, 2], [6, 2], [4, 2], [2, 2], [1, 1]), { wave: 'buzz' }),
  INST('Glide lead', HOLD.slice(), { glide: 2, vib: 60, delay: 24 }),
  INST('Slow glide', HOLD.slice(), { glide: 4, vib: 80, delay: 32 }),
  INST('Octaves', FALL.slice(), { mode: 'arp', arp: [0, 12, 0, 12], slow: 1 }),
  INST('Minor arp', FALL.slice(), { mode: 'arp', arp: [0, 3, 7, 12] }),
  INST('Major arp', FALL.slice(), { mode: 'arp', arp: [0, 4, 7, 12] }),
  INST('Buzz octaves', FALL.slice(), { wave: 'buzz', mode: 'arp', arp: [0, 0, 12, 12] }),
  INST('Tremolo', hold([10, 3], [3, 3], [10, 3], [3, 3], [9, 3], [3, 3], [8, 3], [2, 3], [7, 3], [2, 3], [5, 3], [1, 3], [3, 3], [1, 3]), { vib: 40, delay: 0 }),
  INST('Wobble', HOLD.slice(), { vib: 300, delay: 0 }),
  INST('Short blip', [10, 7, 3, 1]),
  INST('Noise hit', hold([9, 1], [8, 1], [6, 2], [4, 2], [3, 2], [2, 2], [1, 2]), { wave: 'noise' })];
/* songs of the first version had four fixed kinds of lead notes */
/* ADSR: a, d, r = frames, s = sustain level, v = highest level. Attack and decay, then hold until note off, then the release; it begins with the levels above s, for a note off that comes early */
const ADSR = { a: [0, 48], d: [0, 80], s: [0, 15], r: [0, 96], v: [1, 15] };
function adsrParts({ a, d, s, r, v }) {
  const up = [], rel = [], h = min(s, v);
  for (let i = 0; i < a; i++) up.push(max(1, rnd(v * (i + 1) / (a + 1)))); for (let i = 0; i < d; i++) up.push(max(1, rnd(v + (h - v) * i / d))); if (!up.length) up.push(v);
  if (h) for (let i = v; i > h; i--) rel.push(i); for (let i = 0; i < r; i++) rel.push(max(1, rnd((h || v) * (r - i) / (r + 1))));
  return { up, h, rel };
}
const adsrCurve = q => { const { up, h, rel } = adsrParts(q); return h ? [...up, ...new Array(24).fill(h), ...rel.slice(q.v - h)] : up; };   // what the page shows
const VOL = [15, 10, 15];   // master volumes of a song that has none: bass, lead, drums
function migrate(s) {
  if (s && /^hardbass-[3456]$/.test(s.format)) s = { ...s, format: 'hardbass-2' };   // 3 = 2 with tones or note off on channel 3, so that trackers before 1.3 do not open it; 4 = with samples, for trackers before 1.3.0030; 5 = with guitars, before 1.3.0033; 6 = with the filter bass, before 1.4
  if (s && s.format === 'hardbass-2' && s.vol === undefined) return { ...s, vol: VOL.slice() };
  if (!s || s.format !== 'hardbass-1' || !s.env) return s; const e = s.env, { env, ...o } = s;
  return { vol: VOL.slice(), ...o, format: 'hardbass-2', inst: [INST('Plucked', e.pluck), INST('Echo', e.echo), INST('Long', e.long, { vib: 100 }), INST('Chord', e.chord, { mode: 'chord' }), ...LIBRARY()] };
}
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function pitch(m, wave) {
  if (wave === 'pure' || wave === 'sid') return divisor(m);
  if (wave === 'noise') return max(0, min(32000, rnd(CLK / 16 / hz(m)) - 7));
  const w = CLK / 15 / hz(m); let b = 8; for (let p = max(8, Math.floor(w) - 4); p < w + 5; p++) if (gcd(p, 15) === 1 && Math.abs(p - w) < Math.abs(b - w)) b = p; return b - 7;   // the 15 steps of the pattern need a period that shares no factor with 15
}
const WAVE = { pure: 0xA0, buzz: 0xC0, noise: 0x80, sid: 0xA0 };
/* SID pulse: width in percent moves between from and to and back; speed = steps of 1/256 of the way in a frame. 64 values: 0 = 50 percent */
const SIDP = { from: [5, 50], to: [5, 50], speed: [0, 31] }, widths = q => Array.from({ length: 64 }, (_, i) => clamp(rnd(256 * (1 - (q.from + (q.to - q.from) * (i < 32 ? i : 64 - i) / 32) / 50)), 0, 240));

/* filter bass (S.filter): the lead pattern plays channels 2+4, both with the 15.6 kHz clock. 4 is a square, its timer sets channel 2 back: a pulse one octave higher. The samples go to channel 1.
   movement: distance of both from the pitch in every frame, 16 frames, the last 8 again and again. Different distances = the width of the pulse moves. square: 0 off, 1 half, 2 full. click: a frame of noise at the start */
const FILTER_MOVES = [['Growl', [1, 1, 0, 0, -1, -1, -1, -1, 0, 1, 1, 0, 0, -1, -1, 0], [0, -1, -1, -1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, -1, -1]], ['Deep growl', [2, 2, 0, 0, -2, -2, -1, -1, 0, 2, 2, 0, 0, -2, -2, 0], [0, -2, -2, -1, 0, 0, 1, 1, 0, 0, 2, 2, 0, 0, -2, -2]],
  ['Slow sweep', [0, 0, 0, -1, 0, 0, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0], Array(16).fill(0)], ['Sweep', [0, 1, 1, 0, 0, -1, -1, 0, 0, 1, 1, 0, 0, -1, -1, 0], [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0]], ['Fast sweep', Array(16).fill(-1), Array(16).fill(0)], ['Still', Array(16).fill(0), Array(16).fill(0)]];
const FILTER = { move: 0, square: 2, click: true }, filterF = m => clamp(rnd(CLK / 228 / hz(m)) - 1, 7, 248);

/* ---- song -> numbers. Cells: bass 0 | 'x' | [sound, note or 0 = root]; lead 0 | 'x' | [instrument, note or chord]; drum 0 | number ---- */
const clamp = (v, a, b) => max(a, min(b, v)), cut = a => { const i = a.indexOf(0); return i < 0 ? a.slice() : a.slice(0, i); };
/* master volume of a channel (0 bass, 1 lead, 2 drums), 0-15: every volume is multiplied by it / 15. So nothing gets louder than it, and what sounds stays at least 1 */
const master = (S, c) => (S.vol || VOL)[c], scale = (v, m) => v && m ? max(1, rnd(v * m / 15)) : 0;
/* channel 3 with the 15.6 kHz clock: tone t = {note: plays the notes of the pattern, click: frames of noise at the start, hold: the last volume stays}. */
const SLOW = CLK / 228, slowF = m => clamp(rnd(SLOW / hz(m)) - 1, 1, 255), slowM = f => 69 + 12 * Math.log2(SLOW / (f + 1) / 440), cents = m => rnd(100 * (slowM(slowF(m)) - m)), TNOTE = [24, 84];
const drumNo = c => Array.isArray(c) ? c[0] : c;
const TONES = { Tom: { data: [[33, 12], [37, 11], [42, 10], [48, 8], [55, 7], [63, 5], [72, 4], [82, 2]], tone: { note: false, click: 1, hold: false } }, Zap: { data: [[4, 11], [6, 10], [9, 9], [14, 8], [21, 6], [32, 4], [48, 2]], tone: { note: false, click: 0, hold: false } },
  Laser: { data: [[5, 9], [6, 9], [7, 8], [9, 8], [11, 8], [14, 7], [17, 7], [21, 6], [26, 6], [32, 5], [40, 4], [50, 3], [62, 2]], tone: { note: false, click: 0, hold: false } }, Cowbell: { data: [[9, 6], [9, 9], [14, 7], [14, 4], [14, 2], [14, 1]], tone: { note: false, click: 1, hold: false } },
  'Plucked tone': { data: [11, 9, 8, 7, 6, 6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1].map(v => [94, v]), tone: { note: true, click: 0, hold: false } }, 'Held tone': { data: [6, 8, 8, 7, 7, 7, 6].map(v => [94, v]), tone: { note: true, click: 0, hold: true } } };
const usesSample = S => S.sounds.some(p => p.type === 'sample'), formatOf = S => S.filter ? 'hardbass-6' : S.sounds.some(p => p.type === 'guitar') ? 'hardbass-5' : usesSample(S) ? 'hardbass-4' : usesTone(S) ? 'hardbass-3' : 'hardbass-2';
const usesTone = S => S.drums.some(d => d.tone) || S.drum.some(p => p.includes('x'));
function compile(S) {
  const filt = !!S.filter, ifb = [0], moves = [], errors = [], step = S.step, sil = new Uint8Array(FRAME).fill(0x18), chunks = [sil], first = [0, 0], length = [1, 1], ids = new Map(), pats = [], pid = new Map(), used = {};
  const add = v => { const k = v.join(); if (!pid.has(k)) { pid.set(k, pats.length); pats.push(v); } return pid.get(k); };
  const bcell = (c, h) => {
    if (!c) return 0; if (c === 'x') return 1; const p = S.sounds[c[0]]; if (!p) return 0; const m = c[1] || h.bass, kick = fixed(p), key = [c[0], kick ? 0 : m, !kick && p.pad && p.pad !== 'off' ? h.pad.join('/') : ''].join();
    if (!ids.has(key)) {
      if (chunks.length > 4096) return 0;   // far more than the player can hold (see the errors below): do not calculate for minutes
      const s = sound(master(S, 0) === 15 ? p : { ...p, vol: master(S, 0) }, m, h.pad, step), n = s.length / FRAME; ids.set(key, first.length); first.push(chunks.length); length.push(n); used[c[0]] = (used[c[0]] || 0) + n;
      for (let i = 0; i < n; i++) chunks.push(s.subarray(i * FRAME, (i + 1) * FRAME));
    }
    return ids.get(key);
  };
  const nval = [], nix = new Map(), note = (m, w) => { const n = filt ? filterF(m) : pitch(clamp(m, 24, 107), w); if (!nix.has(n)) { nix.set(n, nval.length); nval.push(n); } return nix.get(n); };
  const chords = [], cix = new Map(), quad = a => { const k = a.join(); if (!cix.has(k)) { cix.set(k, chords.length); chords.push(...a); } return cix.get(k); };
  const envs = [[0]], eix = new Map([['0', 0]]), ienv = [0], ifl = [0], ivd = [255], ivo = [0], irel = [0], ipw = [0], pwt = [], pix = new Map(), vib = [], vix = new Map(), iid = new Map(), evn = [], evi = [], evs = new Map();
  const instr = i => {
    if (!iid.has(i)) {
      const p = filt ? { ...S.inst[i], wave: 'pure', click: 0 } : S.inst[i], lv = a => cut(a.map(v => scale(v, master(S, 1)))).map(v => WAVE[p.wave] | v), buzz = p.wave === 'buzz'; let e = [...lv(cut(p.env)), 0], off = 0;
      if (p.adsr && master(S, 1)) { const { up, h, rel } = adsrParts(p.adsr), u = lv(up); e = h ? [...u, WAVE[p.wave] | scale(h, master(S, 1)), 1] : [...u, 0]; off = e.length; e.push(...lv(rel), 0); }
      else off = e.length - 1; for (let j = 0; j < (p.click || 0) && e[j] > 1; j++) e[j] = 0x80 | e[j] & 15;
      let pw = 0; if (p.wave === 'sid') { const q = widths(p.sid), w = q.join(); if (!pix.has(w)) { pix.set(w, pwt.length / 64); pwt.push(...q); } pw = 0x20 | p.sid.speed | (pix.get(w) & 3) << 6; } ipw.push(pw);
      const k = e.join(); if (!eix.has(k)) { eix.set(k, envs.length); envs.push(e); }
      let o = 0; if (p.vib && !buzz) { const t = S.vib.map((_, j) => clamp(rnd(S.vib[(j - p.delay) & 15] * p.vib / (filt ? 1600 : 100)), filt ? -4 : -127, filt ? 4 : 127)), q = t.join(); if (!vix.has(q)) { vix.set(q, vib.length); vib.push(...t); } o = vix.get(q); }
      iid.set(i, ienv.length); ienv.push(eix.get(k)); ifl.push(p.mode !== 'note' ? 0x80 | (p.slow ? 1 : 0) : buzz ? 0 : p.glide); ivd.push(p.vib && !buzz ? p.delay : 255); ivo.push(o); irel.push(off);
      if (filt) { const f = { ...FILTER, ...p.filter }; if (!moves.includes(f.move)) moves.push(f.move); ifb.push(f.square | moves.indexOf(f.move) << 4 | (f.click ? 128 : 0)); }
    } return iid.get(i);
  };
  const lcell = c => {
    if (!c) return 0; if (c === 'x') return 1; const p = S.inst[c[0]]; if (!p || (p.mode === 'chord' && !S.chords[c[1]])) return 0; const k = c.join();
    if (!evs.has(k)) { evs.set(k, evn.length + 2); evi.push(instr(c[0])); evn.push(p.mode === 'note' ? note(c[1], p.wave) : quad((p.mode === 'chord' ? S.chords[c[1]].notes : p.arp.map(d => c[1] + d)).map(m => note(m, p.wave)))); } return evs.get(k);
  };
  const dev = [], dix = new Map(), duse = new Set(), dcell = c => {   // events behind the drums: note off, and pairs of drum and note
    const n = drumNo(c), d = n !== 'x' && S.drums[n - 1]; if (!c || n !== 'x' && !d) return 0; if (d) { duse.add(n); if (!d.tone || !d.tone.note) return n; }
    const e = n === 'x' ? [0, 0] : [n, slowF(clamp(Array.isArray(c) ? c[1] : 48, ...TNOTE))], k = e.join(); if (!dix.has(k)) { dix.set(k, S.drums.length + 1 + dev.length); dev.push(e); } return dix.get(k);
  };
  const order = S.order.map(([b, h, l, d]) => [add(S.bass[b].map(c => bcell(c, S.harm[h]))), add(S.lead[l].map(lcell)), add(S.drum[d].map(dcell))]);
  const noise = [], nst = [0], ndn = [0], tone = [...duse].some(n => S.drums[n - 1].tone);
  S.drums.forEach((d, i) => { const t = d.tone; ndn.push(0); if (t && !duse.has(i + 1)) { nst.push(0); return; } nst.push(noise.length); let n = 0; for (const [f, w] of d.data) { const v = scale(w, master(S, 2)); if (!v) break; noise.push(!t ? [f, v] : n < t.click ? [60, v] : [t.note ? 0 : max(1, f), v, 0xA0]); n++; } if (n && t && t.hold) { const q = noise[noise.length - 1]; q[2] = (q[2] || 0x80) | 0x10; } noise.push([0, 0]); });
  for (const [n, f] of dev) { nst.push(n ? nst[n] : noise.length - 1); ndn.push(f); }
  if (!nval.length) nval.push(divisor(69)); if (!vib.length) vib.push(...new Array(16).fill(0));
  const eat = []; let el = 0; for (const e of envs) { eat.push(el); el += e.length; }
  if (chunks.length > 256) errors.push(`The kick and bass sounds take ${chunks.length} frames, the player can hold 256. Shorten sounds or use fewer different notes.`);
  if (pats.length > 256) errors.push(`${pats.length} different patterns, 256 are possible.`);
  if (S.order.length > 255) errors.push(`${S.order.length} bars, 255 are possible.`);
  if (evn.length > 254) errors.push(`The lead uses ${evn.length} different pairs of instrument and note, 254 are possible.`);
  if (nval.length > 256) errors.push(`${nval.length} different lead pitches, 256 are possible.`);
  if (chords.length > 256) errors.push(`The arpeggios need ${chords.length / 4} different groups of four notes, 64 are possible.`);
  if (vib.length > 256) errors.push('More than 16 different vibratos are used.');
  if (pwt.length > 256) errors.push('More than 4 different SID pulse movements (width from and to) are used.');
  if (el > 4096) errors.push(`The volume curves take ${el} frames, 4096 are possible.`);
  if (nst.length > (tone ? 80 : 16)) errors.push(`Channel 3 uses ${dev.length} different pairs of sound and note, ${79 - S.drums.length} are possible.`);
  if (noise.length > 256) errors.push('The drums are too long: 256 frames in all are possible.');
  return { step, loop: min(S.loop || 0, S.order.length - 1), chunks, first, length, pats, order, noise, nst, nval, chords, envs, eat, envd: envs.flat(), ienv, ifl, ivd, ivo, irel, ipw, pwt, sid: !filt && pwt.length > 0, ndn, tone, vib, evn, evi, errors, used, filt, ifb, fpd: moves.flatMap(i => FILTER_MOVES[i][1]), fsd: moves.flatMap(i => FILTER_MOVES[i][2]) };
}

/* ---- the player routine ---- */
class Player {
  constructor(D, bar = 0, only = false) { this.next = this.D = D; this.only = only; this.cnt = 1; this.step = 15; this.bar = bar - 1; this.start = bar; this.left = 0; this.ch = 0; this.note = 0; this.ins = 0; this.env = D.envs[0]; this.le = 0; this.vt = 0; this.cur = 0; this.v = 0; this.pw = 0; this.dn = 0; this.ni = D.noise.length - 1; this.fm = this.sq = 0; this.B = this.L = this.N = D; }
  bass(b) { this.B = this.D; this.ch = this.D.first[b]; this.left = this.D.length[b]; }
  lead(l) { const D = this.D; if (l === 1) { let y = this.L.irel[this.ins]; while (this.env[y] > this.v) y++; this.le = y; return; } this.le = 0; this.L = D; this.vt = this.pw = this.fm = 0; this.note = D.evn[l - 2]; this.ins = D.evi[l - 2]; this.env = D.envs[D.ienv[this.ins]]; }
  drum(d) { this.N = this.D; this.ni = this.D.nst[d]; this.dn = this.D.ndn[d]; }
  frame(seq = true) {
    if (seq && --this.cnt <= 0) {
      this.D = this.next; const D = this.D; this.cnt = D.step; this.step = (this.step + 1) & 15;
      if (this.step === 0) { if (this.only) this.bar = min(this.start, D.order.length - 1); else if (++this.bar >= D.order.length) this.bar = D.loop; }
      const o = D.order[min(this.bar, D.order.length - 1)], b = D.pats[o[0]][this.step], l = D.pats[o[1]][this.step], d = D.pats[o[2]][this.step];
      if (b) this.bass(b); if (l) this.lead(l); if (d) this.drum(d);
    }
    let c = this.B.chunks[0]; if (this.left) { c = this.B.chunks[this.ch++]; this.left--; }
    const L = this.L, w = this.env[this.le], was = this.v, v = this.v = w === 1 ? this.env[this.le - 1] : w; if (w > 1) this.le++;
    const fl = L.ifl[this.ins]; let q = this.note, g = 0;
    if (fl & 0x80) q = L.chords[q | (fl & 1 ? this.vt >> 1 : this.vt) & 3];
    else if (fl) { g = (L.nval[q] - this.cur) >> fl; this.cur += g; }
    if (!g) this.cur = L.nval[q];
    const n = this.cur + (this.vt >= L.ivd[this.ins] ? L.vib[L.ivo[this.ins] | this.vt & 15] : 0) & 0xFFFF;
    let p = null; const pw = L.ipw[this.ins]; if (pw && v && n >= 768) { this.pw = this.pw + (pw & 31) & 255; const s = max(256, n - (n * L.pwt[pw & 0xC0 | this.pw >> 2] >> 8)); p = [s, 2 * n - s]; }
    let q24; if (this.D.filt) {
      const s = L.filt ? L.ifb[this.ins] : 0, i = s & 0x70 | this.fm, N = n & 255; let f4 = N + (L.fsd[i] || 0) & 255, a4 = 0;
      if (!this.fm && s & 128) { if (v) { f4 = 0; a4 = 0x83; } } else { const u = this.fm ? was : v, k = s & 3; a4 = !k ? 0 : k & 1 ? 0xA0 | (u & 15) >> 1 : u; }
      q24 = [N + (L.fpd[i] || 0) & 255, f4, a4]; this.fm = this.fm === 15 ? 8 : this.fm + 1;
    }
    if (++this.vt === 248) this.vt = 232;
    const [f0, a, k = 0x80] = this.N.noise[this.ni], f = k & 0x20 && !f0 ? this.dn : f0; if (a && !(k & 0x10)) this.ni++;
    return { c, n, p, v, f, q: q24, a: a ? k & 0xE0 | a : 0, bar: this.bar, step: this.step };
  }
}

/* ---- POKEY: 1+2 joined with 1.77 MHz (square wave), 3 = 17 bit noise with 1.77 MHz, 4 = volume only. Band limited steps ---- */
const TAPS = 24, PHASES = 64, KERNEL = (() => {
  const K = []; for (let p = 0; p < PHASES; p++) {
    const k = new Float32Array(TAPS); let s = 0;
    for (let i = 0; i < TAPS; i++) { const x = i - TAPS / 2 + 1 - p / PHASES, w = .42 + .5 * Math.cos(2 * PI * x / TAPS) + .08 * Math.cos(4 * PI * x / TAPS); k[i] = (x ? sin(PI * .9 * x) / (PI * .9 * x) : 1) * (Math.abs(x) <= TAPS / 2 ? w : 0); s += k[i]; }
    K.push(k.map(v => v / s));
  } return K;
})();
const POLY4 = (() => { const b = []; let p = 0; for (let i = 0; i < 15; i++) { b.push(p & 1); p = (p << 1 | ((p >> 2 ^ p >> 3) & 1 ^ 1)) & 15; } return b; })();
const POLY = (() => { const b = new Uint8Array(131071); let p = 0; for (let i = 0; i < 131071; i++) { b[i] = p & 1; p = p >> 1 | ((p ^ p >> 5) & 1 ^ 1) << 16; } return b; })();
class Pokey {
  constructor(fs) { this.fs = fs; this.k = fs / CLK; this.buf = new Float32Array(Math.ceil(FCYC * this.k) + TAPS + 4); this.off = 0; this.t = [0, 0, 0, 0]; this.on = [0, 0, 0, 0, 0]; this.lev = [0, 0, 0, 0]; this.cyc = this.c15 = this.h = 0; this.y = 0; }
  set(ch, t, v) { const d = v - this.lev[ch]; if (!d) return; this.lev[ch] = v; const s = this.off + t * this.k, i = Math.floor(s), K = KERNEL[Math.floor((s - i) * PHASES)]; for (let k = 0; k < TAPS; k++) this.buf[i + k] += d * K[k]; }
  frame(r, mute = [0, 0, 0]) {
    const vl = mute[1] ? 0 : r.v & 15, vn = mute[2] ? 0 : r.a & 15;
    let t = this.t[0]; const w = r.v >> 4;
    if (r.q) {   // filter bass: channel 2 = its square XOR the state it had at the last tick of channel 4
      const [f2, f4, a4] = r.q, v4 = mute[1] ? 0 : a4 & 15, on = this.on, put = t => { this.set(1, t, on[2] !== on[3] ? vl : 0); this.set(3, t, on[4] ? v4 : 0); }; let t2 = this.t[2], t4 = this.t[3]; put(0);
      while (t2 < FCYC || t4 < FCYC) { const t = min(t2, t4); if (t2 === t) { on[2] ^= 1; t2 += (f2 + 1) * 114; } if (t4 === t) { on[3] = on[2]; on[4] = a4 & 0x20 ? on[4] ^ 1 : POLY[(this.cyc + t) % 131071]; t4 += (f4 + 1) * 114; } put(t); }
      this.t[2] = t2 - FCYC; this.t[3] = t4 - FCYC; t = FCYC + this.t[0];
    } else { this.set(3, 0, 0); this.set(1, 0, this.on[0] ? vl : 0); }
    for (; t < FCYC; t += (r.p ? r.p[this.h ^= 1] : r.n) + 7) { this.on[0] = w === 12 ? POLY4[(this.c15 + t) % 15] : w === 8 ? POLY[(this.cyc + t) % 131071] : this.on[0] ^ 1; this.set(1, t, this.on[0] ? vl : 0); } this.t[0] = t - FCYC;
    this.set(2, 0, this.on[1] ? vn : 0); t = this.t[1]; const slow = r.a & 0x20; for (; t < FCYC; t += slow ? (r.f + 1) * 114 : r.f + 4) { this.on[1] = slow ? this.on[1] ^ 1 : POLY[(this.cyc + t) % 131071]; this.set(2, t, this.on[1] ? vn : 0); } this.t[1] = t - FCYC;
    for (let i = 0; i < FRAME; i++) this.set(0, i * 912, mute[0] ? 8 : r.c[i] & 15);
    this.cyc = (this.cyc + FCYC) % 131071; this.c15 = (this.c15 + FCYC) % 15;
    const end = this.off + FCYC * this.k, n = Math.floor(end), o = new Float32Array(n); this.off = end - n;
    for (let i = 0; i < n; i++) { this.y = this.y * .9985 + this.buf[i]; o[i] = this.y / 36; }
    this.buf.copyWithin(0, n); this.buf.fill(0, this.buf.length - n); return o;
  }
}
function wav(S, fs = 44100, mute = [0, 0, 0]) {
  const D = compile(S), P = new Player(D), K = new Pokey(fs), parts = []; let n = 0;
  for (let i = D.order.length * 16 * D.step; i--;) { const o = K.frame(P.frame(), mute); parts.push(o); n += o.length; }
  const b = new DataView(new ArrayBuffer(44 + n * 2)), t = (p, s) => [...s].forEach((c, i) => b.setUint8(p + i, c.charCodeAt(0)));
  t(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, fs, true); b.setUint32(28, fs * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, 'data'); b.setUint32(40, n * 2, true);
  let p = 44; for (const o of parts) for (const v of o) { b.setInt16(p, max(-1, min(1, v)) * 32767, true); p += 2; } return new Uint8Array(b.buffer);
}

/* ---- exports ---- */
const lohi = D => [D.nval.map(v => v & 255), D.nval.map(v => v >> 8)];
const nsc = D => D.noise.map(([, v, k = 0x80]) => v ? k | v : 0), vib128 = D => D.vib.map(v => v + 128);
function incFile(D, title) {
  const T = (n, v, per = 20) => { let o = n ? n + '\n' : ''; for (let i = 0; i < v.length; i += per) o += '        .byte ' + Array.from(v.slice(i, i + per)).join(',') + '\n'; return o; };
  const n = D.chunks.length, P = D.pats, hole = Math.floor((n - 1) / 6), at = P.map((_, i) => i < hole ? `sample_frames+${i * 256 + 6 * FRAME}` : `more_patterns+${(i - hole) * 16}`), [lo, hi] = lohi(D);
  let o = `* ${title.replace(/[^\x20-\x7e]/g, '?')} - made by hardbass_tracker.html ${VERSION}\nMUSIC_BAR_COUNT                     = ${D.order.length}\nMUSIC_LOOP_BAR                      = ${D.loop}\nMUSIC_FRAMES_PER_STEP               = ${D.step}\nSILENT_NOISE_POSITION               = ${D.noise.length - 1}\n`;
  o += '* sounds of channel 4: first frame, number of frames\n' + T('sound_first_frame', D.first) + T('sound_frame_count', D.length) + '* notes, 16 bit\n' + T('lead_period_low', lo) + T('lead_period_high', hi) + '* chords, 4 notes each\n' + T('chord_notes', D.chords.length ? D.chords : [0], 4);
  o += '* lead, pairs of note and instrument: place of the note in lead_period or chord_notes; instrument\n' + T('lead_event_note', D.evn.length ? D.evn : [0]) + T('lead_event_instrument', D.evi.length ? D.evi : [0]);
  o += '* instruments, 0 = silence: volume curve; $80 = arpeggio, 1-5 = glide; vibrato from this frame on; its table; place in the curve for note off: release or end\n' + T('instrument_volume_curve_low', D.ienv.map(i => `<[volume_curves+${D.eat[i]}]`), 8) + T('instrument_volume_curve_high', D.ienv.map(i => `>[volume_curves+${D.eat[i]}]`), 8) + T('instrument_arpeggio_or_glide', D.ifl) + T('instrument_vibrato_delay', D.ivd) + T('instrument_vibrato_table', D.ivo) + T('instrument_release_position', D.irel) + (D.sid ? '* SID pulse: 32 + speed + 64 * table; width, 0 = 50 percent\n' + T('instrument_pulse_movement', D.ipw) + T('pulse_width_table', D.pwt) : '') + (D.filt ? '* filter bass: square 0 off, 1 half, 2 full + 16 * movement + 128 = click; distance of channel 2 and of channel 4 from the pitch, 16 frames for each movement\n' + T('instrument_filter_settings', D.ifb) + T('filter_pulse_distance', D.fpd.map(v => v & 255), 16) + T('filter_square_distance', D.fsd.map(v => v & 255), 16) : '');
  o += '* volume curves with waveform, 0 = end, 1 = hold until note off\n' + T('volume_curves', D.envd) + '* vibrato, + 128\n' + T('vibrato_table', vib128(D)) + '* noise: pitch, volume\n' + T('channel_3_event_start', D.nst) + (D.tone ? T('channel_3_event_note', D.ndn) : '') + T('channel_3_pitch', D.noise.map(q => q[0])) + T('channel_3_volume', nsc(D)) + '* patterns of every bar: bass, lead, drums\n';
  ['bar_bass_pattern', 'bar_lead_pattern', 'bar_drum_pattern'].forEach((k, i) => o += T(k, D.order.map(q => q[i])));
  o += '* patterns, 16 steps; the first ones are between the samples\n' + T('pattern_address_low', at.map(a => `<[${a}]`), 8) + T('pattern_address_high', at.map(a => `>[${a}]`), 8) + 'more_patterns\n' + P.slice(hole).map(p => T('', p)).join('');
  o += '* samples: 39 bytes for each frame, 6 frames in a page\n' + T('sample_frame_address_low', D.chunks.map((_, i) => i % 6 * FRAME)) + T('sample_frame_address_high', D.chunks.map((_, i) => `>[sample_frames+${Math.floor(i / 6) * 256}]`), 8) + '        :[[256-[*&255]]&255] .byte 0           ; not .align: this part is loaded at another place\nsample_frames\n';
  D.chunks.forEach((c, i) => { o += T('', c, 39); if (i % 6 === 5 && i < n - 1) o += T('', (P[(i / 6) | 0] || new Array(16).fill(0)).concat(new Array(6).fill(0)), 22); });
  return o;
}
function sizes(D) {
  const n = D.chunks.length, hole = Math.floor((n - 1) / 6), smp = Math.floor((n - 1) / 6) * 256 + ((n - 1) % 6 + 1) * FRAME;
  const tab = 2 * (D.first.length + D.nval.length + D.pats.length + n + D.noise.length + max(1, D.evn.length)) + max(1, D.chords.length) + (D.sid || D.filt ? 7 : 6) * D.ienv.length + D.pwt.length + D.fpd.length + D.fsd.length + (D.tone ? D.ndn.length : 0) + D.envd.length + D.vib.length + D.nst.length + 3 * D.order.length + 16 * max(0, D.pats.length - hole);
  return { tab, smp, total: tab + smp, song: tab + 16 * min(hole, D.pats.length), samples: smp - 16 * min(hole, D.pats.length) };
}
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const mmss = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(Math.floor(n % 60)).padStart(2, '0');
/* the five lines of the Atari screen, and the time where the loop starts */
const screenText = (D, S) => {
  const c = t => { t = t.replace(/[^\x20-\x7e]/g, ' ').slice(0, 38); return (' '.repeat((40 - t.length) >> 1) + t).padEnd(40); }, len = D.order.length * 16 * D.step / (CLK / FCYC);
  return [c(S.title), c(S.author || ''), ('  time 00:00 / ' + mmss(len) + '    bar 001 of ' + String(D.order.length).padStart(3, '0')).padEnd(40), c('raster time in lines, of 312'), D.sid ? ' player 00 digi 00 sid 00 sum 00 most 00' : ' player 00   digi 00   sum 00   most 00 '];
};
const loopTime = D => { const t = D.loop * 16 * D.step * 1314, m = mmss(t / 65536).replace(':', ''); return [...[...m].map(c => +c + 16), t & 255, t >> 8 & 255]; };
const codes = t => [...t].map(c => { c = c.charCodeAt(0); return c < 96 ? c - 32 : c; });
/* the whole program as one MADS source: host.asm without its fixed addresses, player.inc, the tune */
/* the player for this tune: the SID part only if the tune needs it */
const playerFile = (D, src) => `WITH_SID_PULSE                      = ${D.sid ? 1 : 0}                    ; 1 = with the SID pulse; made for this tune\nWITH_CHANNEL_3_TONES                = ${D.tone ? 1 : 0}                    ; 1 = with tones on channel 3\n` + (D.filt ? `WITH_FILTER_BASS                    = 1                    ; the lead is a bass on channels 2+4, the samples are on channel 1. Start the samples with IRQEN = SAMPLE_TIMER_INTERRUPT\n` : '') + src;
function asmFile(D, S, host, player) {
  const a = host.indexOf('* ---- the tune'), b = host.indexOf('frame_has_started                   ='), i = host.indexOf("        icl 'player.inc'"); if (a < 0 || b < a || i < b) throw Error('host.asm');
  const text = screenText(D, S).map(t => /['"]/.test(t) ? '        .byte ' + codes(t).join(',') + '\n' : `        dta d'${t}'\n`).join('');
  return `* ${S.title.replace(/[^\x20-\x7e]/g, '?')} - whole program, made by hardbass_tracker.html ${VERSION}\n* mads <this file> -o:tune.xex        Atari XL/XE with 64 KB, PAL and NTSC\n` + host.slice(host.indexOf('\n') + 1, a) + host.slice(b, i) + playerFile(D, player)
    + `        ert *>FONT_COPY\n\n        org INFO_SCREEN         ; title, author, time, raster time, stripes\n${text}        :120 .byte 0\n        .byte ${loopTime(D).join(',')}      ; time of the loop\n\n        org $3000               ; the tune\n` + incFile(D, S.title) + '        ert *>$CFFF\n        run program_start\n';
}
/* which of the six players */
const playerOf = (D, T) => D.filt ? D.tone ? T.filtertone : T.filter : D.sid ? D.tone ? T.sidtone : T.sid : D.tone ? T.tone : T;
function xexFile(D, S, T) {
  T = playerOf(D, T);
  const x = unb64(T.xex), L = T.labels, poke = (a, v) => { for (let i = 2; i < x.length;) { if (x[i] === 255 && x[i + 1] === 255) { i += 2; continue; } const s = x[i] | x[i + 1] << 8, e = x[i + 2] | x[i + 3] << 8; if (a >= s && a <= e) { x[i + 4 + a - s] = v; return; } i += 5 + e - s; } throw Error('template'); };
  poke(L.compare_with_bar_count + 1, D.order.length); poke(L.screen_bar_count, D.order.length); poke(L.screen_frames_per_step, D.step); poke(L.load_loop_bar + 1, D.loop); poke(L.load_frames_per_step + 1, D.step); poke(L.load_silent_noise_position + 1, D.noise.length - 1);
  const out = [...x], seg = (a, v) => { if (!v.length) return; const e = a + v.length - 1; out.push(a & 255, a >> 8, e & 255, e >> 8); for (const q of v) out.push(q); };
  const [lo, hi] = lohi(D);
  seg(L.info_screen, codes(screenText(D, S).join('')).concat(new Array(120).fill(0), loopTime(D)));
  seg(L.sound_first_frame, D.first); seg(L.sound_frame_count, D.length); seg(L.lead_period_low, lo); seg(L.lead_period_high, hi); seg(L.chord_notes, D.chords); const EN = 0x5200, ep = D.ienv.map(i => EN + D.eat[i]); seg(L.lead_event_note, D.evn); seg(L.lead_event_instrument, D.evi); seg(L.instrument_volume_curve_low, ep.map(v => v & 255)); seg(L.instrument_volume_curve_high, ep.map(v => v >> 8)); seg(L.instrument_arpeggio_or_glide, D.ifl); seg(L.instrument_vibrato_delay, D.ivd); seg(L.instrument_vibrato_table, D.ivo); seg(L.instrument_release_position, D.irel); if (D.sid) { seg(L.instrument_pulse_movement, D.ipw); seg(L.pulse_width_table, D.pwt); } if (D.filt) { seg(L.instrument_filter_settings, D.ifb); seg(L.filter_pulse_distance, D.fpd.map(v => v & 255)); seg(L.filter_square_distance, D.fsd.map(v => v & 255)); } seg(EN, D.envd); seg(L.vibrato_table, vib128(D)); seg(L.channel_3_event_start, D.nst); if (D.tone) seg(L.channel_3_event_note, D.ndn); seg(L.channel_3_pitch, D.noise.map(q => q[0])); seg(L.channel_3_volume, nsc(D));
  ['bar_bass_pattern', 'bar_lead_pattern', 'bar_drum_pattern'].forEach((k, i) => seg(L[k], D.order.map(q => q[i])));
  const PA = 0x4000, SM = 0x6200; seg(L.pattern_address_low, D.pats.map((_, i) => PA + i * 16 & 255)); seg(L.pattern_address_high, D.pats.map((_, i) => PA + i * 16 >> 8)); seg(PA, D.pats.flat());
  seg(L.sample_frame_address_low, D.chunks.map((_, i) => i % 6 * FRAME)); seg(L.sample_frame_address_high, D.chunks.map((_, i) => (SM >> 8) + Math.floor(i / 6)));
  for (let i = 0; i < D.chunks.length; i += 6) seg(SM + i / 6 * 256, D.chunks.slice(i, i + 6).flatMap(c => [...c]));
  return new Uint8Array(out);
}
/* the same program packed: one piece of memory from $2000 on, it unpacks itself and starts */
function packedXexFile(D, S, T) {
  const x = xexFile(D, S, T), mem = new Uint8Array(65536), START = 0x2000; let end = 0;
  for (let i = 2; i < x.length;) { if (x[i] === 255 && x[i + 1] === 255) { i += 2; continue; } const s = x[i] | x[i + 1] << 8, n = (x[i + 2] | x[i + 3] << 8) + 1 - s; if (s >= START) { mem.set(x.subarray(i + 4, i + 4 + n), s); end = Math.max(end, s + n); } i += 4 + n; }
  const p = selfUnpacking(mem.subarray(START, end), START, T.unpack); if (!p) return x; const last = START + p.length - 1, o = new Uint8Array(6 + p.length + 6);
  o.set([255, 255, 0, START >> 8, last & 255, last >> 8]); o.set(p, 6); o.set([0xE0, 2, 0xE1, 2, 0, START >> 8], 6 + p.length); return o;
}
if (typeof module !== 'undefined') globalThis.selfUnpacking = require('./exo.js').selfUnpacking;
if (typeof module !== 'undefined') module.exports = { RATE, toSample, sound, formatOf, FILTER_MOVES, TONES, cents, slowF, slowM, playerFile, adsrCurve, migrate, compile, Player, Pokey, wav, incFile, xexFile, packedXexFile, asmFile, sizes, parseNote, nname };
