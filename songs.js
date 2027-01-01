/* songs.js - the demo songs as text patterns: makes songs.json.   node songs.js
   16 steps in a pattern, - = goes on, x = silence.
   Bass: K = sound 0, S = the sound called Snare, r = root with sound 1, r2 = root with sound 2, D2/1 = fixed note with sound 1, the name of a voice sample = that sample.
   Lead: E4 = note with the instrument of the pattern, E4/6 = with instrument 6 (hexadecimal), Cm/3 = chord, ~ = echo of the note three steps before.
   Drums: h, o, c = closed hat, open hat, clap, or the letters of kit; A3/v = tone v of the kit with a note */
const fs = require('fs'), path = require('path'), C = require('./core.js'), P = JSON.parse(fs.readFileSync(path.join(__dirname, 'presets.json'))), V = require('./voices.js');
const base = C.migrate(P.hardbass), n = C.parseNote, notes = t => t.split(' ').map(n), SOFT = P.dream.sounds, HARD = P.hardbass.sounds;
const bass = (name, o) => ({ ...HARD[1], name, attack: 1000, ...o }), kick = (o = {}) => ({ ...HARD[0], ...o }), round = (o = {}) => ({ ...SOFT[1], ...o });
function song(o) {
  const names = { bass: {}, lead: {}, drum: {} }, S = { format: 'hardbass-2', title: o.title, author: 'Claude', step: o.step, loop: o.loop || 0, harm: o.roots.map(([b, p]) => ({ bass: n(b), pad: p ? notes(p) : [] })), sounds: o.sounds, drums: o.kit ? kit(o.kit) : o.drums || base.drums, inst: o.filter ? o.inst : [...base.inst, ...(o.inst || [])], vib: base.vib, chords: Object.entries(o.chords || {}).map(([name, c]) => ({ name, notes: notes(c) })), bass: [], lead: [], drum: [], order: [] };
  const split = (t, k) => { const a = t.trim().split(/\s+/); if (a.length !== 16) throw Error(`${o.title}, ${k}: ${a.length} steps`); return a; }, must = (v, q) => { if (v === null || v === undefined || Number.isNaN(v) || v < 0) throw Error(`${o.title}: ${q}`); return v; };
  for (const [k, t] of Object.entries({ 0: '- - - - - - - - - - - - - - - -', ...o.bass })) { names.bass[k] = S.bass.length; S.bass.push(split(t, k).map(q => q === '-' ? 0 : q === 'x' ? 'x' : q === 'K' ? [0, 0] : S.sounds.some(x => x.type === 'sample' && x.name === q) ? [S.sounds.findIndex(x => x.name === q), 0] : q === 'S' ? [must(S.sounds.findIndex(x => x.name === 'Snare'), q), 0] : q[0] === 'r' ? [+(q[1] || 1), 0] : [+q.split('/')[1], must(n(q.split('/')[0]), q)])); }
  for (const [k, v] of Object.entries({ 0: [0, 'x - - - - - - - - - - - - - - -'], ...o.lead })) {
    const a = split(v[1], k), cell = q => { const [t, i] = q.split('/'), id = i ? parseInt(i, 16) : v[0]; return S.inst[id].mode === 'chord' ? [id, must(S.chords.findIndex(c => c.name === t), q)] : [id, must(n(t), q)]; };
    names.lead[k] = S.lead.length; S.lead.push(a.map((q, i) => { if (q === '-') return 0; if (q === 'x') return 'x'; if (q !== '~') return cell(q); const e = a[(i + 13) % 16]; return /^[A-G]/.test(e) ? [1, cell(e)[1]] : 0; }));
  }
  const D = { '-': 0 }; [...(o.kit || 'hoc')].forEach((k, i) => D[k] = i + 1); for (const [k, t] of Object.entries({ 0: '- - - - - - - - - - - - - - - -', ...o.drum })) { names.drum[k] = S.drum.length; S.drum.push(split(t, k).map(q => { if (q === 'x') return 'x'; const [t, k] = q.split('/'); return k ? [must(D[k], q), must(n(t), q)] : must(D[q], q); })); }
  /* a part: bass patterns, lead patterns, drum patterns, optional roots; the shorter lists repeat */
  for (const [b, l, d, r] of o.song) { const B = b.split(' '), L = l.split(' '), R = d.split(' '), N = Math.max(4, B.length, L.length, R.length); for (let i = 0; i < N; i++) S.order.push([must(names.bass[B[i % B.length]], b), r ? r[i % r.length] : i % o.roots.length, must(names.lead[L[i % L.length]], l), must(names.drum[R[i % R.length]], d)]); }
  if (o.vol) S.vol = o.vol; if (o.filter) S.filter = true;   // the lead is a bass on channels 2+4; such a song has only its own instruments
  return S;
}
const OUT = {};

/* 187 beats per minute, E minor: as fast and hard as it gets. Buzz stab, Buzz octaves, Tremolo, Noise hit */
OUT.tracksuit = song({ title: 'Three stripes', step: 4, loop: 4,
  roots: [['E2'], ['E2'], ['G2'], ['D2'], ['C3']],
  sounds: [kick({ frames: 8, gain: 2.4, decay: 11 }), bass('Donk', { top: 800, fall: 13, damp: .3, gain: 1.8, frames: 8 }), bass('Donk open', { top: 1500, fall: 9, damp: .22, gain: 2, frames: 8 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r r', b: 'K - r2 - K - r2 r K - r2 - K r r2 r2', f: 'K - r - K - r - K - K - K K K K', u: 'K - - - K - - - K - K - K K K K' },
  lead: { a1: [5, 'E4 - E4 - G4 - E4 - B4 - A4 - G4 - F#4 -'], a2: [5, 'E4 - E4 - G4 - E4 - D5 - C5 - B4 - G4 -'], a3: [5, 'G4 - G4 - B4 - G4 - D5 - C5 - B4 - A4 -'], a4: [5, 'F#4 - F#4 - A4 - F#4 - D5 - B4 - A4 F#4 D4 -'],
    b1: [11, 'E4 - - E4 - - E4 - - E4 - - G4 - F#4 -'], b2: [11, 'E4 - - E4 - - B4 - - A4 - - G4 - F#4 -'], b3: [11, 'G4 - - G4 - - G4 - - B4 - - A4 - G4 -'], b4: [11, 'D4 - - D4 - - F#4 - - A4 - - F#4 - D4 -'],
    t1: [12, 'E4 - - - - - - - - - - - G4 - - -'], t2: [12, 'B4 - - - - - - - - - - - A4 - - -'], t3: [12, 'G4 - - - - - - - - - - - B4 - - -'], t4: [12, 'A4 - - - - - - - F#4 - - - D4 - - -'],
    n1: [15, 'C3 - - - C3 - - - C3 - - - C3 - - -'], n2: [15, 'E3 - - - E3 - - - E3 - - - E3 - - -'], n3: [15, 'G3 - G3 - G3 - G3 - C4 - C4 - C4 - C4 -'], n4: [15, 'E4 E4 E4 E4 G4 G4 G4 G4 C5 C5 E5 E5 G5 G5 C6 x'] },
  drum: { h: '- - o - - - o - - - o - - - o -', H: 'h - o - h - o - h - o - h - o h', c: 'h - o - c - o - h - o - c - o h' },
  song: [['k', '0', 'h'], ['a', '0', 'H'], ['a a a f', 'a1 a2 a3 a4', 'H'], ['a a a f', 'a1 a2 a3 a4', 'c'], ['b b b f', 'b1 b2 b3 b4', 'c'], ['b b b f', 'b1 b2 b3 b4', 'c'], ['0', 't1 t2 t3 t4', '0'], ['k k k u', 'n1 n2 n3 n4', '0'], ['b b b f', 'a1 a2 a3 a4', 'c'], ['b b b f', 'b1 b2 b3 b4', 'c'], ['a a a f', 'a1 a2 a3 a4', 'c'], ['k', '0', 'h']] });

/* 107, A minor: driving at night with the window open. Minor and Major arp, Glide lead, Plucked with Echo */
OUT.neon = song({ title: 'Neon coast road', step: 7, loop: 4,
  roots: [['A2', 'C4 E4'], ['F2', 'C4 F4'], ['C3', 'E4 G4'], ['G2', 'B3 D4']],
  sounds: [kick({ frames: 9, gain: 1.3, sweep: 200 }), round({ frames: 11, gain: 1.4, top: 520 }), { ...SOFT[2], name: 'Sunset pad', frames: 28, padLevel: .9 }],
  bass: { p: 'r2 - - - - - - - r - - - r - r -', a: 'K - r - r - r - K - r - r - r -', b: 'K - r - r - r r K - r - r r r -', e: 'K - r - r - r r K - r - K - K K' },
  lead: { q1: [9, 'A4 - - A4 - - A4 - - - A4 - A4 - - -'], q2: [10, 'F4 - - F4 - - F4 - - - F4 - F4 - - -'], q3: [10, 'C5 - - C5 - - C5 - - - C5 - C5 - - -'], q4: [10, 'G4 - - G4 - - G4 - - - G4 - G4 - - -'],
    m1: [6, 'E5 - - - - - D5 - C5 - - - B4 - C5 -'], m2: [6, 'A4 - - - - - - - C5 - - - D5 - C5 -'], m3: [6, 'E5 - - - - - G5 - - - E5 - - - D5 -'], m4: [6, 'D5 - - - - - B4 - - - G4 - B4 - D5 -'],
    n1: [6, 'A5 - - - G5 - E5 - - - D5 - E5 - - -'], n2: [6, 'F5 - - - E5 - C5 - - - A4 - C5 - - -'], n3: [6, 'G5 - - - E5 - C5 - - - E5 - G5 - - -'], n4: [6, 'D5 - - - - - E5 - D5 - B4 - G4 - B4 -'],
    p1: [0, 'A4 ~ C5 ~ E5 ~ C5 ~ A4 ~ C5 ~ E5 ~ G5 ~'], p2: [0, 'A4 ~ C5 ~ F5 ~ C5 ~ A4 ~ C5 ~ F5 ~ E5 ~'], p3: [0, 'G4 ~ C5 ~ E5 ~ C5 ~ G4 ~ C5 ~ E5 ~ D5 ~'], p4: [0, 'G4 ~ B4 ~ D5 ~ B4 ~ G4 ~ B4 ~ D5 ~ B4 ~'], z: [6, 'A4 - - - - - - - - - - - - - - -'] },
  drums: P.dream.drums, drum: { h: 'h - h - h - h - h - h - h - h -', a: 'h - h - c - h - h - h - c - h h', b: 'h h h - c - h h h - h h c - o -' },
  song: [['p', '0', '0'], ['p', 'p1 p2 p3 p4', 'h'], ['a a a e', 'p1 p2 p3 p4', 'a'], ['a a a e', 'q1 q2 q3 q4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'b'], ['b b b e', 'n1 n2 n3 n4', 'b'], ['p', 'p1 p2 p3 p4', '0'], ['a a a e', 'q1 q2 q3 q4', 'h h h b'], ['b b b e', 'm1 m2 m3 m4', 'b'], ['b b b e', 'n1 n2 n3 n4', 'b'], ['p', 'p1 p2 p3 z', 'h h h 0']] });

/* 83, D minor: the last bus home, rain on the window. Slow glide, Long, Tremolo */
OUT.nightbus = song({ title: 'Last night bus', step: 9, loop: 0,
  roots: [['D2', 'F3 A3 D4'], ['A#2', 'D3 F3 A#3'], ['F2', 'F3 A3 C4'], ['C3', 'E3 G3 C4']],
  sounds: [kick({ frames: 9, gain: 1, level: .9, sweep: 130 }), round({ frames: 14, gain: 1 }), { ...SOFT[2], name: 'Rain chord', frames: 40, padLevel: 1, level: .9 }],
  bass: { p: 'r2 - - - - - - - r2 - - - - - - -', a: 'K - r2 - - - - K - - r2 - - - r -', b: 'K - r2 - - - r - K - r2 - - - K -' },
  lead: { m1: [7, 'A4 - - - - - - - F4 - - - E4 - D4 -'], m2: [7, 'D4 - - - - - F4 - - - - - A#4 - A4 -'], m3: [7, 'C5 - - - - - - - A4 - - - F4 - A4 -'], m4: [7, 'G4 - - - - - - - - - E4 - - - C4 -'],
    n1: [2, 'F5 - - - E5 - D5 - - - - - A4 - C5 -'], n2: [2, 'D5 - - - - - - - F5 - - - D5 - - -'], n3: [2, 'C5 - - - - - D5 - C5 - - - A4 - - -'], n4: [2, 'E5 - - - - - D5 - C5 - - - - - - -'],
    t1: [12, 'D5 - - - - - - - - - A4 - - - - -'], t2: [12, 'D5 - - - - - - - - - A#4 - - - - -'], t3: [12, 'C5 - - - - - - - - - A4 - - - - -'], t4: [12, 'G4 - - - - - - - - - C5 - - - - -'] },
  drums: P.dream.drums, drum: { a: '- - - - c - - h - - - - c - h -', h: '- - h - - - h - - - h - - - h -', b: 'h - h - c - h h - - h - c - h -' },
  song: [['p', '0', '0'], ['p', 't1 t2 t3 t4', 'h'], ['a', 'm1 m2 m3 m4', 'a'], ['b', 'n1 n2 n3 n4', 'b'], ['a', 'm1 m2 m3 m4', 'a'], ['p', 't1 t2 t3 t4', '0'], ['b', 'n1 n2 n3 n4', 'b'], ['p', 'm1 m2 m3 m4', 'h']] });

/* 125, D minor with a G sharp: a cellar, one lamp, a machine that sings. Short blip, Wobble, Slow glide as a siren, Noise hit */
OUT.acid = song({ title: 'Acid cellar', step: 6, loop: 4,
  roots: [['D2']],
  sounds: [kick({ frames: 6, gain: 2 }), bass('Acid', { saw: .9, sq: 0, top: 650, fall: 16, damp: .16, bend: 0, decay: 5, gain: 1.5, frames: 6 }), bass('Acid accent', { saw: .9, sq: 0, top: 1700, fall: 11, damp: .1, bend: 0, decay: 4, gain: 2, frames: 6 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K D2/1 D2/1 D3/1 K D2/1 F2/1 D2/2 K D2/1 C3/2 D2/1 K D3/2 D2/1 G#2/1', b: 'K D2/2 F2/1 D2/1 K D3/2 C3/1 D2/1 K F2/2 D2/1 D3/1 K G#2/2 F2/2 D3/2', s: 'D2/1 D2/1 D2/1 D3/1 D2/2 D2/1 F2/1 D2/2 D2/1 D2/1 C3/2 D2/1 F2/1 D3/2 D2/1 G#2/1', e: 'K D2/2 F2/1 D2/1 K D3/2 C3/1 D2/1 K F2/2 K D3/1 K K K K' },
  lead: { b1: [14, 'D5 - - D5 - - F5 - - D5 - - C5 - G#4 -'], b2: [14, 'D5 - - D5 - - F5 - - G5 - - F5 - C5 -'], w1: [13, 'D4 - - - - - - - - - - - G#4 - - -'], w2: [13, 'F4 - - - - - - - - - - - D4 - C4 -'],
    s1: [7, 'D4 - - - - - - - D5 - - - - - - -'], s2: [7, 'G#4 - - - - - - - D6 - - - - - - -'], n1: [15, 'x - - - C6 - - - - - - - C6 - - C5'], n2: [15, 'x - - - C6 - - C5 - - C5 - C6 C6 G5 C5'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h o h h h o h h h o h h h o h', c: 'h h o h c h o h h h o h c h o h' },
  song: [['k', '0', 'h'], ['a', '0', 'a'], ['a a a b', 'n1 n1 n1 n2', 'a'], ['a b a e', 'b1 b1 b1 b2', 'c'], ['a b a e', 'b1 b2 b1 b2', 'c'], ['s', 'w1 w2 w1 w2', '0'], ['s', 's1 s2 s1 s2', 'h'], ['a b a e', 'w1 w2 w1 w2', 'c'], ['b b b e', 'b1 b2 b1 b2', 'c'], ['b b b e', 's1 b2 s2 b2', 'c'], ['k', 'n1 n1 n1 n2', 'a']] });

/* 150, C major: sweets for breakfast. Octaves, Major arp, Minor arp, Short blip, Plucked */
OUT.sugar = song({ title: 'Sugar rush', step: 5, loop: 4,
  roots: [['C3'], ['G2'], ['A2'], ['F2']],
  sounds: [kick({ frames: 8, gain: 1.4 }), bass('Bouncy bass', { top: 700, fall: 15, damp: .45, bend: .4, gain: 1.2, frames: 9 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r r', b: 'K - r r K - r - K - r r K - r r', h: 'r - - r - - r - r - - r - - r -', e: 'K - r r K - r - K - r - K K K K' },
  lead: { i1: [14, 'C5 - E5 - G5 - E5 - C6 - G5 - E5 - G5 -'], i2: [14, 'B4 - D5 - G5 - D5 - B5 - G5 - D5 - G5 -'], i3: [14, 'C5 - E5 - A5 - E5 - C6 - A5 - E5 - A5 -'], i4: [14, 'C5 - F5 - A5 - F5 - C6 - A5 - F5 - G5 -'],
    m1: [8, 'E5 - - D5 - - C5 - E5 - G5 - - - - -'], m2: [8, 'D5 - - C5 - - B4 - D5 - G5 - - - F5 -'], m3: [8, 'E5 - - D5 - - C5 - A4 - C5 - E5 - - -'], m4: [8, 'F5 - - E5 - - C5 - A4 - C5 - D5 - - -'],
    c1: [10, 'C5 - C5 - - C5 - C5 - - C5 - C5 - C5 -'], c2: [10, 'G4 - G4 - - G4 - G4 - - G4 - G4 - G4 -'], c3: [9, 'A4 - A4 - - A4 - A4 - - A4 - A4 - A4 -'], c4: [10, 'F4 - F4 - - F4 - F4 - - F4 - F4 - F4 -'],
    p1: [0, 'G5 ~ E5 ~ C5 ~ E5 ~ G5 ~ A5 ~ G5 ~ E5 ~'], p2: [0, 'G5 ~ D5 ~ B4 ~ D5 ~ G5 ~ A5 ~ B5 ~ G5 ~'], p3: [0, 'A5 ~ E5 ~ C5 ~ E5 ~ A5 ~ B5 ~ C6 ~ A5 ~'], p4: [0, 'A5 ~ F5 ~ C5 ~ F5 ~ A5 ~ G5 ~ F5 ~ D5 ~'], z: [8, 'C5 - - - - - - - - - - - - - - -'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', r: 'h - - - c - - - c - c - c c c c' },
  song: [['h', 'i1 i2 i3 i4', '0'], ['a', 'i1 i2 i3 i4', 'h'], ['b b b e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'a'], ['a a a e', 'c1 c2 c3 c4', 'a'], ['h', 'p1 p2 p3 p4', '0 0 0 r'], ['b b b e', 'p1 p2 p3 p4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'a'], ['a a a e', 'c1 c2 c3 c4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'a'], ['h', 'i1 i2 i3 z', '0']] });

/* 93, C minor, half time: heavy steps between grey towers. Buzz lead, Chord, Buzz octaves */
OUT.concrete = song({ title: 'Concrete giants', step: 8, loop: 4,
  roots: [['C2'], ['C2'], ['G#2'], ['A#2']], chords: { Cm: 'G3 C4 D#4 G4', 'G#': 'G#3 C4 D#4 G#4', 'A#': 'A#3 D4 F4 A#4' },
  sounds: [kick({ frames: 10, gain: 2.6, f0: 42, sweep: 200, decay: 7 }), bass('Boom', { saw: .25, sq: 0, sine: 1, cut: 200, top: 300, fall: 10, damp: .9, bend: .3, bendFall: 40, decay: 3, gain: 2.2, frames: 22 })],
  bass: { p: 'r - - - - - - - - - - - - - - -', a: 'K - - r - - - - - - r - - - r -', b: 'K - r - - - K - - - r - - r - -', e: 'K - r - - - K - - - r - K - K K' },
  lead: { m1: [4, 'C4 - - - D#4 - - - G4 - - - F4 - D#4 -'], m2: [4, 'C4 - - - - - D#4 - D4 - - - G3 - - -'], m3: [4, 'G#3 - - - C4 - - - D#4 - - - D4 - C4 -'], m4: [4, 'A#3 - - - D4 - - - F4 - - - D4 - - -'],
    c1: [3, 'Cm - - - - - Cm - - - - - Cm - - -'], c3: [3, 'G# - - - - - G# - - - - - G# - - -'], c4: [3, 'A# - - - - - A# - - - A# - - - A# -'],
    o1: [11, 'C4 - C4 - - - D#4 - - - C4 - G4 - F4 -'], o2: [11, 'C4 - C4 - - - D#4 - - - D4 - C4 - G3 -'], o3: [11, 'G#3 - G#3 - - - C4 - - - D#4 - C4 - G#3 -'], o4: [11, 'A#3 - A#3 - - - D4 - - - F4 - D4 - A#3 -'] },
  drum: { a: 'h - h - h - h h c - h - h h h h', b: 'h h h - h - h h c - h h h - o -', c: '- - - - - - - - c - - - - - - -' },
  song: [['p', 'c1 c1 c3 c4', '0'], ['a a a e', '0', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'b'], ['a a a e', 'c1 c1 c3 c4', 'c'], ['b b b e', 'o1 o2 o3 o4', 'b'], ['p', 'm1 m2 m3 m4', '0'], ['b b b e', 'o1 o2 o3 o4', 'b'], ['a a a e', 'm1 m2 m3 m4', 'a']] });

/* ---- second set: other scales, other rhythms, own drums and instruments ---- */
const HAT = { h: { name: 'Closed hat', data: [[94, 4], [94, 2]] }, o: { name: 'Open hat', data: [[110, 6], [110, 5], [110, 3], [110, 2], [110, 1]] }, c: { name: 'Clap', data: [[205, 9], [205, 4], [190, 9], [205, 7], [215, 5], [225, 3], [235, 2], [245, 1]] },
  t: { name: 'Tick', data: [[30, 3], [30, 1]] }, s: { name: 'Shaker', data: [[50, 1], [50, 3], [50, 4], [50, 2], [50, 1]] }, l: { name: 'Low tom', data: [[255, 9], [255, 7], [255, 6], [255, 4], [255, 3], [255, 2], [255, 1]] }, r: { name: 'Ride', data: [[20, 5], [22, 4], [20, 3], [22, 3], [20, 2], [22, 2], [20, 1], [22, 1]] }, w: { name: 'Wind', data: [1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 4, 4, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1].map((v, i) => [150 - i * 2, v]) } };
for (const [k, name] of Object.entries({ m: 'Tom', z: 'Zap', b: 'Cowbell', v: 'Held tone', p: 'Plucked tone' })) HAT[k] = { name, ...C.TONES[name] };
HAT.i = { name: 'Pipe hit', data: [[30, 10], [3, 7], [3, 5], [3, 3], [3, 2], [3, 1]], tone: { note: false, click: 1, hold: false } };   // iron on iron: noise, then one high tone
const kit = t => [...t].map(k => HAT[k]), snare = (o = {}) => ({ ...HARD[0], name: 'Snare', f0: 175, sweep: 120, sweepFall: 60, decay: 22, noise: .32, noiseFall: 20, level: .8, gain: 1.8, frames: 7, ...o });
const env = (...a) => a.flatMap(([v, k]) => Array(k).fill(v)), ins = (name, e, o = {}) => ({ ...base.inst[0], name, env: e, arp: [0, 3, 7, 12], ...o });
const BELL = env([12, 1], [10, 2], [8, 4], [7, 5], [6, 6], [5, 8], [4, 10], [3, 12], [2, 14], [1, 12]), KEYS = env([10, 2], [8, 3], [7, 5], [6, 6], [5, 7], [4, 7], [3, 6], [2, 6], [1, 5]), FLUTE = env([2, 2], [4, 3], [6, 3], [7, 30], [6, 20], [5, 16], [4, 12], [3, 10], [2, 8], [1, 6]), PICK = env([11, 1], [9, 1], [7, 2], [5, 2], [4, 2], [3, 2], [2, 2], [1, 2]);
const three = (k, t) => { const a = t.trim().split(/\s+/); if (a.length !== 48) throw Error(k + ': ' + a.length); return Object.fromEntries([0, 1, 2].map(i => [k + (i + 1), a.slice(i * 16, i * 16 + 16).join(' ')])); };

/* 187, F minor: a breakbeat with a snare, headlights in a tunnel */
OUT.tunnel = song({ title: 'Tunnel runner', step: 4, loop: 4, kit: 'hotr',
  roots: [['F2'], ['F2'], ['C#2'], ['G#2']],
  inst: [ins('Smoky keys', KEYS, { mode: 'arp', arp: [0, 3, 7, 10], slow: 1 }), ins('Bright keys', KEYS, { mode: 'arp', arp: [0, 4, 7, 11], slow: 1 })],
  sounds: [kick({ frames: 6, gain: 2, sweepFall: 50 }), bass('Sub', { saw: .15, sq: 0, sine: 1, cut: 160, top: 300, fall: 20, damp: 1, bend: 0, decay: 3, gain: 1.7, frames: 12 }), snare()],
  bass: { s: 'r - - - - - - - r - - - - - r -', a: 'K - r - S - - r - r K - S - - r', b: 'K - r - S - K r - S K - S - r r', e: 'K - r - S - - r S - K S S - S S' },
  lead: { k1: [16, 'F4 - - - - - F4 - - - - F4 - - - -'], k3: [17, 'C#4 - - - - - C#4 - - - - C#4 - - - -'], k4: [17, 'G#4 - - - - - G#4 - - - - G#4 - - - -'],
    m1: [2, 'C5 - - - - - - - D#5 - - - C5 - - -'], m2: [2, 'G#4 - - - - - - - - - - - G4 - G#4 -'], m3: [2, 'F5 - - - - - D#5 - - - C#5 - - - C5 -'], m4: [2, 'C5 - - - - - - - D#5 - - - - - - -'],
    f1: [14, 'F5 - C5 F5 - G#5 - C5 F5 - C5 F5 - G#5 C6 -'], f3: [14, 'F5 - C#5 F5 - G#5 - C#5 F5 - C#5 F5 - G#5 C#6 -'], f4: [14, 'D#5 - C5 D#5 - G#5 - C5 D#5 - C5 D#5 - G#5 C6 -'] },
  drum: { h: 'h - h - h - h - h - h - h - h -', a: 'h - h h - h o - h - h - h h o -', r: 'r - t - r - t t r - t - r - t -' },
  song: [['s', 'k1 k1 k3 k4', '0 0 h h'], ['a', 'k1 k1 k3 k4', 'a'], ['a b a e', 'm1 m2 m3 m4', 'a'], ['a b a e', 'm1 m2 m3 m4', 'r'], ['s', 'k1 k1 k3 k4', 'h'], ['b a b e', 'f1 f1 f3 f4', 'r'], ['a b a e', 'f1 f1 f3 f4', 'a'], ['s', 'm1 m2 m3 m4', '0'], ['b a b e', 'm1 m2 m3 m4', 'r'], ['a b a e', 'k1 k1 k3 k4', 'a']] });

/* 249, A harmonic minor: far too fast, on purpose */
OUT.kettle = song({ title: 'Too much coffee', step: 3, loop: 8, kit: 'hoc',
  roots: [['A2'], ['A2'], ['F2'], ['E2']],
  sounds: [kick({ frames: 6, gain: 3.4, decay: 13, sweep: 320 }), bass('Hoover', { saw: .8, sq: .4, top: 1300, fall: 12, damp: .25, bend: 1.6, bendFall: 60, gain: 2.2, frames: 5 }), snare({ frames: 5, noise: .45 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r r K - r r K - r r K - r r', b: 'K - K r K - K r K - K r K - K r', e: 'K - r r K - r r S - S - S S S S' },
  lead: { a1: [5, 'A4 - C5 - B4 - A4 - G#4 - A4 - B4 - G#4 -'], a2: [5, 'E5 - D5 - C5 - B4 - A4 - B4 - C5 - A4 -'], a3: [5, 'F4 - A4 - C5 - A4 - F5 - E5 - D5 - C5 -'], a4: [5, 'B4 - G#4 - E4 - G#4 - B4 - D5 - C5 - B4 -'],
    r1: [14, 'A4 C5 E5 A5 E5 C5 A4 C5 E5 A5 E5 C5 A4 C5 E5 A5'], r3: [14, 'F4 A4 C5 F5 C5 A4 F4 A4 C5 F5 C5 A4 F4 A4 C5 F5'], r4: [14, 'E4 G#4 B4 E5 B4 G#4 E4 G#4 B4 E5 B4 G#4 E4 G#4 B4 D5'],
    l1: [7, 'A4 - - - - - - - - - - - - - - -'], l2: [7, 'E5 - - - - - - - - - - - - - - -'], l3: [7, 'F5 - - - - - - - D5 - - - - - - -'], l4: [7, 'E5 - - - - - - - G#4 - - - - - - -'], n: [15, 'C6 - C5 - C6 - C5 - C6 - C5 - C6 C6 C5 C5'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h h - o h h - o h h - o h', c: 'h - o - c - o - h - o - c - o -' },
  song: [['k', '0', '0 0 h h'], ['a a a e', '0', 'h'], ['a a a e', 'a1 a2 a3 a4', 'a'], ['a a a e', 'a1 a2 a3 a4', 'a'], ['b b b e', 'r1 r1 r3 r4', 'c'], ['b b b e', 'r1 r1 r3 r4', 'c'], ['0', 'l1 l2 l3 l4', '0'], ['0 0 k k', 'l1 l2 l3 l4', '0 0 h h'], ['k k k e', 'r1 r1 r3 n', '0'], ['a a a e', 'l1 l2 l3 l4', 'c'], ['b b b e', 'a1 a2 a3 a4', 'c'], ['b b b e', 'a1 a2 a3 a4', 'c'], ['a a a e', 'r1 r1 r3 r4', 'a']] });

/* 62, F with a sharp fourth: snow, no beat at all. Chords that swell, a bell, a flute, wind */
OUT.snow = song({ title: 'Snow on the antenna', step: 12, loop: 2, kit: 'twl',
  roots: [['F2', 'A3 C4 E4'], ['E2', 'G3 B3 D4'], ['D2', 'F3 A3 C4'], ['A2', 'G3 C4 E4']],
  inst: [ins('Ice bell', BELL), ins('Paper flute', FLUTE, { vib: 70, delay: 20 })],
  sounds: [kick({ name: 'Heartbeat', frames: 8, gain: .8, level: .7, sweep: 40, decay: 14 }), { ...SOFT[2], name: 'Frozen chord', frames: 56, padLevel: 1, decay: 2.5, gain: .85 }],
  bass: { a: 'r - - - - - - - r - - - - - - -', b: 'r - - - - - K - r - - - - - K -' },
  lead: { b1: [16, 'E5 - - B4 - - C5 - - - A4 - - - - -'], b2: [16, 'D5 - - B4 - - G4 - - - E4 - - - - -'], b3: [16, 'F4 - - A4 - - C5 - - - E5 - - - D5 -'], b4: [16, 'C5 - - E5 - - G5 - - - E5 - - - - -'],
    f1: [17, 'A4 - - - - - - - C5 - - - B4 - - -'], f2: [17, 'G4 - - - - - - - - - - - B4 - - -'], f3: [17, 'A4 - - - - - F4 - - - - - E4 - D4 -'], f4: [17, 'E4 - - - - - - - - - - - - - - -'] },
  drum: { w: 'w - - - - - - - - - - - - - - -', t: 't - - - - - t - - - - - t - - -' },
  song: [['a', '0 0 b3 b4', 'w 0 w 0'], ['a', 'b1 b2 b3 b4', '0 w 0 w'], ['b', 'f1 f2 f3 f4', 't'], ['b', 'b1 b2 b3 b4', 't t t w'], ['a', 'f1 f2 b3 b4', 'w 0 w 0']] });

/* 150, D harmonic minor: hardbass at a village wedding, with an accordion */
OUT.wedding = song({ title: 'Village wedding', step: 5, loop: 4, kit: 'hocs',
  roots: [['D2'], ['G2'], ['A2'], ['D2'], ['A#2']],
  inst: [ins('Accordion', env([8, 1], [10, 5], [9, 6], [8, 8], [7, 8], [6, 6], [4, 3], [2, 3]), { mode: 'arp', arp: [0, 12, 0, 12] }), ins('Balalaika', env([11, 1], [5, 1], [10, 1], [4, 1], [9, 1], [4, 1], [8, 1], [3, 1], [7, 1], [3, 1], [5, 1], [2, 1], [4, 1], [1, 2]))],
  sounds: [kick({ frames: 9, gain: 1.9 }), HARD[1], HARD[2]],
  bass: { o: 'r - - - r2 - - - r - - - r2 - - -', a: 'K - r2 - K - r2 - K - r2 - K - r2 -', b: 'K - r2 r K - r2 r K - r2 r K - r2 r', e: 'K - r2 - K - r2 - K - K - K K K K' },
  lead: { a1: [16, 'D5 - D5 E5 F5 - E5 D5 A4 - D5 - F5 - A5 -'], a2: [16, 'G5 - F5 E5 D5 - G4 - A#4 - D5 - G5 - F5 -'], a3: [16, 'E5 - E5 F5 G5 - F5 E5 C#5 - E5 - A5 - G5 -'], a4: [16, 'F5 - E5 D5 C#5 - E5 - D5 - A4 - D5 - - -'],
    b1: [17, 'A#5 - - A5 G5 - - - D5 - G5 - A#5 - A5 -'], b2: [17, 'A5 - - G5 F5 - - - D5 - F5 - A5 - G5 -'], b3: [17, 'F5 - - E5 D5 - - - A#4 - D5 - F5 - D5 -'], b4: [17, 'E5 - C#5 - E5 - G5 - A5 - G5 F5 E5 - C#5 -'] },
  drum: { s: '- - s - - - s - - - s - - - s -', a: 'h - o - c - o - h - o - c - o -', c: '- - - - c - - - - - - - c - c -' },
  song: [['o', 'a1 a2 a3 a4', '0 0 s s', [0, 1, 2, 3]], ['a a a e', 'a1 a2 a3 a4', 'a', [0, 1, 2, 3]], ['a a a e', 'b1 b2 b3 b4', 'a', [1, 0, 4, 2]], ['b b b e', 'a1 a2 a3 a4', 'a', [0, 1, 2, 3]], ['o', 'b1 b2 b3 b4', 'c', [1, 0, 4, 2]], ['b b b e', 'b1 b2 b3 b4', 'a', [1, 0, 4, 2]], ['b b b e', 'a1 a2 a3 a4', 'a', [0, 1, 2, 3]], ['a a a e', '0', 'a', [0, 1, 2, 3]], ['b b b e', 'a1 a2 a3 a4', 'a', [0, 1, 2, 3]]] });

/* 107, E phrygian dominant: a galloping bass and the last enemy */
OUT.boss = song({ title: 'Boss at the gate', step: 7, loop: 4, kit: 'hrl',
  roots: [['E2'], ['F2'], ['E2'], ['D2']],
  inst: [ins('Harpsichord', PICK), ins('Power fifth', env([10, 3], [9, 6], [8, 8], [7, 8], [6, 8], [4, 5], [2, 4]), { wave: 'buzz', mode: 'arp', arp: [0, 7, 12, 7] })],
  sounds: [kick({ frames: 6, gain: 2.4 }), bass('Iron gallop', { top: 900, fall: 22, damp: .3, bend: 0, decay: 9, gain: 2.6, frames: 6 }), snare({ frames: 8, gain: 2.2 })],
  bass: { i: 'r - - - r - - - r - - - r - r r', a: 'K - r r r - r r S - r r r - r r', b: 'K - r r K - r r S - r r K - r K', e: 'K - r r S - r r S - S - S S S S' },
  lead: { m1: [4, 'E4 - - - F4 - E4 - D4 - E4 - - - - -'], m2: [4, 'F4 - - - A4 - G#4 - F4 - - - C5 - - -'], m3: [4, 'B4 - - - C5 - B4 - G#4 - A4 - B4 - - -'], m4: [4, 'D4 - - - F4 - A4 - G#4 - F4 - D4 - - -'],
    h1: [16, 'E5 F5 G#5 B5 E6 B5 G#5 F5 E5 F5 G#5 B5 D6 B5 G#5 F5'], h2: [16, 'F5 A5 C6 A5 F5 A5 C6 A5 F5 G#5 A5 C6 D6 C6 A5 G#5'], h4: [16, 'D5 F5 A5 D6 A5 F5 D5 F5 A5 D6 C6 A5 G#5 F5 E5 D5'],
    p1: [17, 'E4 - - - - - - - E4 - - E4 - - E4 -'], p2: [17, 'F4 - - - - - - - F4 - - F4 - - F4 -'], p4: [17, 'D4 - - - - - - - D4 - - D4 - - D4 -'] },
  drum: { a: 'h - h - r - h - h - h - r - h -', l: 'l - - - - - - - l - - - - - l l', r: 'r - h h r - h h r - h h r - h h' },
  song: [['i', 'p1 p2 p1 p4', 'l'], ['a a a e', 'p1 p2 p1 p4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'r'], ['i i i e', 'h1 h2 h1 h4', 'l'], ['a a a e', 'h1 h2 h1 h4', 'a'], ['b b b e', 'p1 p2 p1 p4', 'r'], ['b b b e', 'm1 m2 m3 m4', 'r'], ['a a a e', 'h1 h2 h1 h4', 'a']] });

/* 75, G minor: reggae under a bridge. Chords on the off beat, snare on three, much echo */
OUT.dub = song({ title: 'Dub under the bridge', step: 10, loop: 4, kit: 'hstw',
  roots: [['G2', 'A#3 D4 G4'], ['C3', 'C4 D#4 G4'], ['G2', 'A#3 D4 G4'], ['F2', 'A3 C4 F4']],
  inst: [ins('Melodica', env([4, 1], [7, 2], [9, 14], [8, 10], [7, 8], [5, 6], [3, 5], [1, 4]), { vib: 90, delay: 12 })],
  sounds: [kick({ frames: 8, gain: 1.3 }), round({ name: 'Dub bass', saw: .3, sine: 1, top: 200, decay: 3, gain: 1.3, frames: 16 }), { ...SOFT[2], name: 'Skank', saw: 0, sine: 0, pad: 'bloom', padLevel: 1.5, frames: 6, gain: 1.6 }, snare({ frames: 9, gain: 1.4, noiseFall: 14 })],
  bass: { a: 'r - - - r2 - r - S - - - r2 - - -', b: 'r - - r r2 - - r S - - - r2 - r -', c: 'r - - - r2 - - - K - - - r2 - - -', e: 'r - - r r2 - - - S - S - r2 - S S' },
  lead: { m1: [16, 'D5 - - ~ A#4 - - ~ C5 - - ~ G4 - - ~'], m2: [16, 'D#5 - - ~ - - D5 - C5 - - ~ - - - -'], m3: [16, 'A#4 - - ~ D5 - - ~ G5 - - ~ F5 - D5 -'], m4: [16, 'C5 - - ~ - - A4 - F4 - - ~ - - - -'],
    e1: [2, 'G5 - - ~ - - - - - - - - - - - -'], e2: [2, 'x - - - - - - - G4 - - ~ C5 - - ~'], q: [12, 'D5 - - - - - - - - - - - - - - -'] },
  drum: { a: 'h - s - h - s - h - s - h - s h', t: 't - - t - - t - - - t - - - t -', w: 'w - - - - - - - - - - - - - - -' },
  song: [['c', '0', 't'], ['a b a b', '0', 'a'], ['a b a e', 'm1 m2 m3 m4', 'a'], ['a b a e', 'm1 m2 m3 m4', 'a'], ['c', 'e1 e2 e1 e2', 't w t w'], ['a b a e', 'q e2 q e2', 'a'], ['a b a e', 'm1 m2 m3 m4', 'a']] });

/* 125, C dorian: space disco. The bass jumps in octaves, the lead is a SID pulse */
const jump = n => { const a = `${n}2/1`, b = `${n}3/1`; return `K ${b} ${a} ${b} K ${b} ${a} ${b} K ${b} ${a} ${b} K ${b} ${a} ${b}`; };
OUT.moon = song({ title: 'Moon base disco', step: 6, loop: 4, kit: 'hocr',
  roots: [['C2'], ['D#2'], ['F2'], ['G2']],
  inst: [ins('Star arp', env([9, 3], [8, 3], [7, 4], [6, 4], [5, 4], [4, 4], [3, 4], [2, 4], [1, 3]), { mode: 'arp', arp: [0, 7, 12, 7], slow: 1 }), ins('SID lead', FLUTE.map(v => Math.min(9, v + 2)), { wave: 'sid', sid: { from: 50, to: 14, speed: 4 }, vib: 110, delay: 14 })],
  sounds: [kick({ frames: 7, gain: 1.7 }), bass('Octave bass', { saw: .7, sq: .3, top: 900, fall: 20, damp: .5, bend: 0, decay: 7, gain: 1.4, frames: 5 })],
  bass: { j1: jump('C'), j2: jump('D#'), j3: jump('F'), j4: jump('G'), k: 'K - - - K - - - K - - - K - - -' },
  lead: { a1: [16, 'C5 - - C5 - - C5 - - C5 - - C5 - C5 -'], a2: [16, 'D#5 - - D#5 - - D#5 - - D#5 - - D#5 - D#5 -'], a3: [16, 'F5 - - F5 - - F5 - - F5 - - F5 - F5 -'], a4: [16, 'G5 - - G5 - - G5 - - G5 - - G5 - G5 -'],
    m1: [17, 'G5 - - - - - D#5 - F5 - - - D5 - C5 -'], m2: [17, 'A#4 - - - - - - - D#5 - - - F5 - G5 -'], m3: [17, 'A5 - - - - - F5 - G5 - - - D#5 - F5 -'], m4: [17, 'D5 - - - - - - - A#4 - - - D5 - F5 -'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h o h c h o h h h o h c h o h', r: 'r - o - c - o - r - o - c - o c' },
  song: [['k', 'a1 a2 a3 a4', '0 0 h h'], ['j1 j2 j3 j4', '0', 'h'], ['j1 j2 j3 j4', 'a1 a2 a3 a4', 'a'], ['j1 j2 j3 j4', 'm1 m2 m3 m4', 'a'], ['j1 j2 j3 j4', 'm1 m2 m3 m4', 'r'], ['0', 'm1 m2 m3 m4', '0'], ['k', 'a1 a2 a3 a4', 'h'], ['j1 j2 j3 j4', 'a1 a2 a3 a4', 'r'], ['j1 j2 j3 j4', 'm1 m2 m3 m4', 'r'], ['j1 j2 j3 j4', 'm1 m2 m3 m4', 'a']] });

/* 125, E harmonic minor, a waltz: three patterns are four bars of three beats. A music box that nobody has wound up */
const om = (a, b, c) => `${a}/0 - - - ${b}/1 - - - ${c}/1 - - -`, Em = om('E2', 'G3', 'B3'), B7 = om('B2', 'D#3', 'A3'), Am = om('A2', 'C4', 'E4');
const lead3 = (k, i, t) => Object.fromEntries(Object.entries(three(k, t)).map(([q, v]) => [q, [i, v]]));
OUT.carousel = song({ title: 'Carousel after midnight', step: 6, loop: 6, kit: 'tshw',
  roots: [['E2']],
  inst: [ins('Music box', BELL.filter((_, i) => i % 3 !== 2)), ins('Ghost', FLUTE, { glide: 3, vib: 200, delay: 4 })],
  sounds: [round({ name: 'Tuba', saw: .5, sine: .7, top: 300, decay: 5, gain: 1.4, frames: 12 }), round({ name: 'Barrel organ', saw: .3, sq: .4, sine: 0, top: 700, damp: .7, decay: 9, gain: 1, frames: 9 })],
  bass: { ...three('A', [Em, Em, B7, Em].join(' ')), ...three('B', [Am, Em, B7, Em].join(' ')) },
  lead: { ...lead3('a', 16, 'E5 - - - G5 - - - F#5 - E5 - B4 - - - - - - - E5 - F#5 - A5 - - - F#5 - - - D#5 - F#5 - E5 - - - - - - - - - - -'), ...lead3('b', 16, 'C5 - - - E5 - - - A5 - G5 - G5 - - - E5 - - - B4 - - - F#5 - G5 - F#5 - E5 - D#5 - F#5 - E5 - - - - - B4 - E5 - - -'),
    ...lead3('g', 17, 'E5 - - - G5 - - - F#5 - E5 - B4 - - - - - - - E5 - F#5 - A5 - - - F#5 - - - D#5 - F#5 - E5 - - - - - - - - - - -'), ...lead3('h', 17, 'C5 - - - E5 - - - A5 - G5 - G5 - - - E5 - - - B4 - - - F#5 - G5 - F#5 - E5 - D#5 - F#5 - E5 - - - - - B4 - E5 - - -'),
    ...lead3('p', 14, 'E4 - G4 - B4 - E5 - B4 - G4 - E4 - G4 - B4 - E5 - B4 - G4 - D#4 - F#4 - A4 - B4 - A4 - F#4 - E4 - G4 - B4 - E5 - B4 - G4 -'), ...lead3('q', 14, 'E4 - A4 - C5 - E5 - C5 - A4 - E4 - G4 - B4 - E5 - B4 - G4 - D#4 - F#4 - A4 - B4 - A4 - F#4 - E4 - G4 - B4 - E5 - B4 - G4 -') },
  drum: { ...three('d', '- - - - t - - - t - - - '.repeat(4)), ...three('e', 'h - - - s - - - s - t - '.repeat(4)), w: 'w - - - - - - - - - - - - - - -' },
  song: [['A1 A2 A3 B1 B2 B3', '0 0 0 p1 p2 p3', '0 0 0 d1 d2 d3'], ['A1 A2 A3 B1 B2 B3', 'a1 a2 a3 b1 b2 b3', 'd1 d2 d3'], ['A1 A2 A3 B1 B2 B3', 'p1 p2 p3 q1 q2 q3', 'e1 e2 e3 e1 e2 e3'], ['0 0 0 0 0 0', 'g1 g2 g3 h1 h2 h3', 'w 0 0 w 0 0'], ['A1 A2 A3 B1 B2 B3', 'g1 g2 g3 h1 h2 h3', 'e1 e2 e3 e1 e2 e3'], ['A1 A2 A3 B1 B2 B3', 'a1 a2 a3 b1 b2 b3', 'e1 e2 e3 e1 e2 e3']] });


/* 187, D major, the last chorus in E: German happy hardcore of the nineties, an own melody. Rave piano, offbeat bass, a sweet voice */
const up = (o, k, n) => Object.fromEntries(Object.entries(o).map(([q, [i, t]]) => [k + q, [i, t.replace(/[A-G]#?\d/g, m => C.nname(C.parseNote(m) + n))]]));
const candy = { p1: [17, 'D5 - - D5 - - D5 - D5 - - D5 - - D5 -'], p2: [17, 'A4 - - A4 - - A4 - A4 - - A4 - - A4 -'], p3: [18, 'B4 - - B4 - - B4 - B4 - - B4 - - B4 -'], p4: [17, 'G4 - - G4 - - G4 - G4 - - G4 - G4 G4 -'],
  v1: [16, 'F#5 - - - E5 - D5 - - - E5 - F#5 - - -'], v2: [16, 'E5 - - - C#5 - A4 - - - - - B4 - C#5 -'], v3: [16, 'D5 - - - C#5 - D5 - - - F#5 - E5 - D5 -'], v4: [16, 'B4 - - - - - - - D5 - - - E5 - - -'],
  c1: [16, 'A5 - F#5 - A5 - - - F#5 - E5 - D5 - - -'], c2: [16, 'E5 - C#5 - E5 - - - F#5 - E5 - C#5 - - -'], c3: [16, 'D5 - B4 - D5 - - - F#5 - E5 - D5 - - -'], c4: [16, 'G5 - - - F#5 - - - E5 - D5 - E5 - F#5 -'], c8: [16, 'G5 - F#5 - E5 - D5 - B4 - - - D5 - - -'] };
OUT.candy = song({ title: 'Zuckerwatte-Rakete', step: 4, loop: 8, kit: 'hocs', vol: [15, 10, 13],
  roots: [['D2'], ['A2'], ['B2'], ['G2'], ['E2'], ['B2'], ['C#3'], ['A2']],
  inst: [ins('Sugar voice', env([7, 1], [9, 1], [10, 12], [9, 10], [8, 10], [7, 8], [6, 6], [4, 5], [2, 4]), { glide: 1, vib: 90, delay: 12 }), ins('Rave piano', env([11, 1], [10, 2], [8, 2], [7, 2], [6, 2], [5, 2], [3, 2], [2, 2]), { mode: 'arp', arp: [0, 4, 7, 12] }), ins('Rave piano minor', env([11, 1], [10, 2], [8, 2], [7, 2], [6, 2], [5, 2], [3, 2], [2, 2]), { mode: 'arp', arp: [0, 3, 7, 12] })],
  sounds: [kick({ frames: 8, gain: 2.2, decay: 10, sweep: 290 }), bass('Bouncy castle', { top: 800, fall: 15, damp: .35, bend: .5, gain: 1.6, frames: 7 }), snare({ frames: 6 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r -', b: 'K - r r K - r - K - r r K - r r', e: 'K - r - K - r - S - S - S S S S', o: 'r - - r - - r - r - - r - - r -', w: 'S - - - S - - - S - S - S S S S' },
  lead: { ...candy, ...up(candy, 'u', 2) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', s: '- - s - - - s - - - s - - - s -' },
  song: [['o', 'p1 p2 p3 p4', '0'], ['k k k e', 'p1 p2 p3 p4', 'h'], ['a a a e', 'p1 p2 p3 p4', 'a'], ['a', 'v1 v2 v3 v4', 's'], ['a a a e', 'v1 v2 v3 v4', 'a'], ['b', 'c1 c2 c3 c4', 'a'], ['b b b e', 'c1 c2 c3 c8', 'a'], ['o', 'v1 v2 v3 v4', '0'], ['o o o w', 'p1 p2 p3 p4', 's s s 0'],
    ['b', 'uc1 uc2 uc3 uc4', 'a', [4, 5, 6, 7]], ['b b b e', 'uc1 uc2 uc3 uc8', 'a', [4, 5, 6, 7]], ['a a a e', 'up1 up2 up3 up4', 'a', [4, 5, 6, 7]]] });


/* 187, D major, the last time in E: Beethoven's melody from the ninth symphony (1824) as happy hardcore. One bar of the melody = one pattern */
const odeBars = { 1: 'F#5 - - - F#5 - - - G5 - - - A5 - - -', 2: 'A5 - - - G5 - - - F#5 - - - E5 - - -', 3: 'D5 - - - D5 - - - E5 - - - F#5 - - -', 4: 'F#5 - - - - - E5 - E5 - - - - - - -', 5: 'E5 - - - - - D5 - D5 - - - - - - -',
  6: 'E5 - - - E5 - - - F#5 - - - D5 - - -', 7: 'E5 - - - F#5 - G5 - F#5 - - - D5 - - -', 8: 'E5 - - - F#5 - G5 - F#5 - - - E5 - - -', 9: 'D5 - - - E5 - - - A4 - - - F#5 - - -', 0: '- - - - F#5 - - - G5 - - - A5 - - -' };
const odeLead = (k, i, f = t => t) => Object.fromEntries(Object.entries(odeBars).map(([q, t]) => [k + q, [i, f(t)]]));
const bounce = t => { const a = t.split(' '); return a.map((q, i) => q === '-' && i % 4 === 2 && /\d/.test(a[i - 2]) ? a[i - 2] : q).join(' '); };   // every long note twice
const odeAll = { ...odeLead('v', 16), ...odeLead('b', 16, bounce), ...odeLead('m', 19), pD: candy.p1, pA: candy.p2, pB: candy.p3, pF: [18, 'F#4 - - F#4 - - F#4 - F#4 - - F#4 - - F#4 -'] };
const seq = k => [1, 2, 3, 4, 1, 2, 3, 5, 6, 7, 8, 9, 0, 2, 3, 5].map(q => k + q).join(' '), ROOT = [0, 1, 2, 1, 0, 1, 2, 0, 1, 2, 3, 1, 0, 1, 2, 0], HIGH = ROOT.map(q => q + 4), half = t => t.split(' ').slice(0, 8).join(' ');
OUT.ode = song({ title: 'Ode an die Freude (Hardcore)', step: 4, loop: 12, kit: 'hocs', vol: [15, 10, 13],
  roots: [['D2'], ['A2'], ['B2'], ['F#2'], ['E2'], ['B2'], ['C#3'], ['G#2']],
  inst: [...OUT.candy.inst.slice(16), ins('Music box', OUT.carousel.inst[16].env)], sounds: OUT.candy.sounds,
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r -', b: 'K - r r K - r - K - r r K - r r', c: 'K - A2/1 - K - A2/1 - K - r - K - r r', C: 'K - B2/1 - K - B2/1 - K - r - K - r r', e: 'K - r - K - r - S - S - S S S S', o: 'r - - r - - r - r - - r - - r -', w: 'S - - - S - - - S - S - S S S S' },
  lead: { ...odeAll, ...up(odeAll, 'u', 2) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', s: '- - s - - - s - - - s - - - s -' },
  song: [[ '0', half(seq('m')), '0 0 0 0 s s s s', ROOT.slice(0, 8)], ['k k k e', 'pD pA pB pA', 'h', [0, 1, 2, 1]],
    ['a a a a a a a c a a a e a a a c', seq('v'), 'a', ROOT], ['b b b b b b b e', 'pD pA pB pA pD pA pB pD', 'a', ROOT.slice(0, 8)],
    ['b b b b b b b c b b b e b b b c', seq('b'), 'a', ROOT], ['o o o o o o o w', half(seq('v')), '0 0 0 0 s s s 0', ROOT.slice(0, 8)],
    ['b b b b b b b C b b b e b b b C', seq('ub'), 'a', HIGH], ['a a a e', 'upD upA upB upA', 'a', [4, 5, 6, 5]]] });


/* 125, B minor: shows the envelopes of the lead. All seven instruments are ADSR; x = OFF starts the release, a pattern that begins with - holds the note of the bar before */
const adsr = (name, a, d, s, r, v, o = {}) => ins(name, C.adsrCurve({ a, d, s, r, v }), { adsr: { a, d, s, r, v }, ...o });
OUT.breath = song({ title: 'Breathing machine (ADSR)', step: 6, loop: 4, kit: 'hocr', vol: [15, 11, 13],
  roots: [['B2'], ['G2'], ['D2'], ['A2']],
  inst: [adsr('Slow swell', 40, 10, 9, 70, 13, { vib: 60, delay: 48 }), adsr('Gate minor', 0, 3, 9, 4, 12, { mode: 'arp', arp: [0, 3, 7, 12] }), adsr('Gate major', 0, 3, 9, 4, 12, { mode: 'arp', arp: [0, 4, 7, 12] }), adsr('Brass', 5, 12, 8, 10, 14, { wave: 'buzz' }),
    adsr('Long tail', 0, 4, 10, 90, 13), adsr('Singer', 4, 20, 8, 30, 12, { glide: 2, vib: 100, delay: 18 }), adsr('Pluck', 0, 16, 0, 8, 13)],
  sounds: [kick({ frames: 8, gain: 1.8 }), bass('Deep pump', { saw: .6, sq: .2, top: 600, fall: 14, damp: .5, bend: .2, decay: 4, gain: 1.4, frames: 9 }), snare({ frames: 6, gain: 1.6 })],
  bass: { p: 'r - - - - - - - r - - - - - r -', k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r -', b: 'K - r r K - r - K - r r K - r r', e: 'K - r - K - r - S - S - S S S S' },
  lead: { s1: [16, 'B4 - - - - - - - - - - - - - - -'], s2: [16, '- - - - - - - - x - - - - - - -'], s3: [16, 'A4 - - - - - - - - - - - - - - -'], s4: [16, '- - - - - - - - x - - - - - - -'],
    g1: [17, 'B4 - - x B4 x B4 - - x B4 x B4 - - x'], g2: [18, 'G4 - - x G4 x G4 - - x G4 x G4 - - x'], g3: [18, 'D5 - - x D5 x D5 - - x D5 x D5 - - x'], g4: [18, 'A4 - - x A4 x A4 - - x A4 x A4 x A4 x'],
    b1: [19, 'B4 - x - B4 - x - D5 - - - C#5 - B4 x'], b2: [19, 'D5 - x - D5 - x - B4 - - - G4 - - x'], b3: [19, 'A4 - x - A4 - x - F#4 - - - A4 - D5 x'], b4: [19, 'C#5 - - - - - E5 - C#5 - - - A4 - - x'],
    t1: [20, 'F#5 x - - - - - - D5 x - - - - - -'], t2: [20, 'D5 x - - - - - - B4 x - - - - - -'], t3: [20, 'A5 x - - - - - - F#5 x - - - - - -'], t4: [20, 'E5 x - - - - - - C#5 x - - - - - -'],
    v1: [21, 'F#5 - - - - - - - E5 - D5 - C#5 - D5 -'], v2: [21, 'B4 - - - - - - - - - - - x - D5 -'], v3: [21, 'F#5 - - - - - A5 - - - F#5 - E5 - D5 -'], v4: [21, 'E5 - - - - - - - - - - - x - - -'], v8: [21, 'C#5 - - - E5 - - - C#5 - - - x - - -'],
    p1: [22, 'B4 D5 F#5 D5 B4 D5 F#5 B5 F#5 D5 B4 D5 F#5 D5 C#5 D5'], p2: [22, 'G4 B4 D5 B4 G4 B4 D5 G5 D5 B4 G4 B4 D5 B4 A4 B4'], p3: [22, 'A4 D5 F#5 D5 A4 D5 F#5 A5 F#5 D5 A4 D5 F#5 D5 E5 D5'], p4: [22, 'A4 C#5 E5 C#5 A4 C#5 E5 A5 E5 C#5 A4 C#5 E5 C#5 B4 C#5'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', r: 'r - o - c - o - r - o - c - o h' },
  song: [['p', 's1 s2 s3 s4', '0'], ['k k k e', 's1 s2 s3 s4', 'h'], ['a a a e', 'g1 g2 g3 g4', 'a'], ['a a a e', 'b1 b2 b3 b4', 'a'], ['p', 't1 t2 t3 t4', '0 0 h h'], ['a a a a', 'v1 v2 v3 v4', 'a'], ['a a a e', 'v1 v2 v3 v8', 'a'],
    ['b b b e', 'p1 p2 p3 p4', 'r'], ['0', 's1 s2 s3 s4', '0'], ['b b b e', 'g1 g2 g3 g4', 'r'], ['b b b b', 'v1 v2 v3 v4', 'a'], ['b b b e', 'v1 v2 v3 v8', 'a']] });


/* 125, C minor: the SID pulse. Changing width, arpeggios in every frame, noise at the start of the notes, as on the C64; an own tune */
const pulse = (name, from, to, speed, o) => ({ ...(o.q ? adsr(name, ...o.q) : ins(name, o.e)), wave: 'sid', sid: { from, to, speed }, ...o.p });
OUT.breadbin = song({ title: 'Breadbin heroes (SID)', step: 6, loop: 4, kit: 'hocr', vol: [15, 11, 13],
  roots: [['C2'], ['C2'], ['G#2'], ['A#2']],
  inst: [pulse('SID lead', 50, 12, 5, { q: [1, 10, 9, 14, 13], p: { click: 1, vib: 100, delay: 14 } }), pulse('SID minor arp', 20, 45, 10, { e: KEYS, p: { mode: 'arp', arp: [0, 3, 7, 12] } }), pulse('SID major arp', 20, 45, 10, { e: KEYS, p: { mode: 'arp', arp: [0, 4, 7, 12] } }),
    pulse('SID glide', 12, 35, 3, { q: [3, 16, 9, 30, 12], p: { glide: 2, vib: 140, delay: 16 } }), pulse('SID stab', 12, 35, 20, { q: [0, 13, 0, 6, 14], p: { click: 2 } })],
  sounds: [kick({ frames: 7, gain: 1.8 }), bass('Filter saw', { saw: .9, sq: 0, top: 1100, fall: 15, damp: .2, bend: 0, decay: 5, gain: 1.6, frames: 7 }), snare({ frames: 6 })],
  bass: { p: 'r - r - r - r - r - r - r - r r', a: 'K - r r S - r - K - r r S - r r', b: 'K - r r S - r K r - K r S - r r', e: 'K - r r S - r - K - S S S - S S' },
  lead: { a1: [17, 'C4 - - C4 - - C4 - C4 - - C4 - - C4 -'], a3: [18, 'G#3 - - G#3 - - G#3 - G#3 - - G#3 - - G#3 -'], a4: [18, 'A#3 - - A#3 - - A#3 - A#3 - - A#3 - - A#3 -'],
    l1: [16, 'G4 - - - C5 - D#5 - D5 - C5 - A#4 - C5 -'], l2: [16, 'G4 - - - - - - - x - F4 - G4 - A#4 -'], l3: [16, 'C5 - - - D#5 - - - G#4 - - - C5 - D#5 -'], l4: [16, 'D5 - - - - - F5 - D5 - - - A#4 - - x'],
    g1: [19, 'C5 - - - D#5 - - - G5 - - - F5 - D#5 -'], g2: [19, 'D5 - - - C5 - - - - - - - x - - -'], g3: [19, 'D#5 - - - C5 - - - G#5 - - - G5 - F5 -'], g4: [19, 'F5 - - - D5 - - - A#4 - - - D5 - F5 -'],
    s1: [20, 'C4 - C5 C4 - C5 G4 - C4 - C5 C4 D#5 D5 C5 A#4'], s3: [20, 'G#3 - G#4 G#3 - G#4 D#4 - G#3 - G#4 G#3 C5 A#4 G#4 G4'], s4: [20, 'A#3 - A#4 A#3 - A#4 F4 - A#3 - A#4 A#3 D5 C5 A#4 F4'] },
  drum: { h: 'h - h - h - h - h - h - h - o -', a: 'h h h h - h o h h h h h - h o h', r: 'r - h h r - h h r - h h r - o -' },
  song: [['p', 'a1 a1 a3 a4', '0 0 h h'], ['a a a e', 'a1 a1 a3 a4', 'a'], ['a a a e', 'l1 l2 l3 l4', 'a'], ['b b b e', 'l1 l2 l3 l4', 'a'], ['p', 's1 s1 s3 s4', 'h'], ['a a a e', 's1 s1 s3 s4', 'r'], ['b b b e', 'g1 g2 g3 g4', 'r'], ['p', 'l1 l2 l3 l4', '0'], ['a a a e', 'a1 a1 a3 a4', 'a'], ['b b b e', 'g1 g2 g3 g4', 'r'], ['b b b e', 'l1 l2 l3 l4', 'a']] });


/* 150, A minor: an arcade hall. Tones on channel 3: a second voice under the lead, toms, zaps and a cowbell between the hats; an own tune */
OUT.arcade = song({ title: 'Arcade rumble (3rd voice)', step: 5, loop: 4, kit: 'hocmzbvp', vol: [15, 10, 11],
  roots: [['A2'], ['F2'], ['C3'], ['G2']],
  sounds: [kick({ frames: 7, gain: 1.8 }), bass('Coin bass', { top: 800, fall: 15, damp: .35, gain: 1.4, frames: 7 }), snare({ frames: 6 })],
  bass: { p: 'r - - r - - r - r - - r - - r -', a: 'K - r - S - r - K - r r S - r -', b: 'K - r r S - r K r K r - S - r r', e: 'K - r r S - r - K - S - S S S S' },
  lead: { m1: [0, 'A4 - C5 - E5 - - D5 - C5 - B4 C5 - A4 -'], m2: [0, 'A4 - C5 - F5 - - E5 - C5 - A4 C5 - F5 -'], m3: [0, 'G4 - C5 - E5 - - G5 - E5 - D5 E5 - C5 -'], m4: [0, 'G4 - B4 - D5 - - G5 - D5 - B4 A4 - B4 -'],
    h1: [6, 'E5 - - - - - D5 - C5 - - - D5 - E5 -'], h2: [6, 'F5 - - - - - E5 - C5 - - - - - - -'], h3: [6, 'G5 - - - - - E5 - C5 - - - E5 - G5 -'], h4: [6, 'D5 - - - B4 - - - D5 - - - G5 - F5 -'],
    q1: [9, 'A4 - - A4 - - A4 - - - A4 - A4 - - -'], q2: [10, 'F4 - - F4 - - F4 - - - F4 - F4 - - -'], q3: [10, 'C5 - - C5 - - C5 - - - C5 - C5 - - -'], q4: [10, 'G4 - - G4 - - G4 - - - G4 - G4 - - -'] },
  drum: { h: '- - h - - - h - - - h - - - o -', t: 'h - h - b - h - h m - m b - z -', T: 'h b h - m - m h z - h b m m m m',
    v1: 'A3/v - - - - h - - E3/v - - - x h o -', v2: 'F3/v - - - - h - - C4/v - - - x h o -', v3: 'C3/v - - - - h - - G3/v - - - x h o -', v4: 'G3/v - - - - h - - B3/v - - - x m m m',
    p1: 'A2/p h E3/p h A3/p h E3/p h A2/p h C3/p h E3/p h o -', p2: 'F2/p h C3/p h F3/p h C3/p h F2/p h A2/p h C3/p h o -', p3: 'C3/p h G3/p h C4/p h G3/p h C3/p h E3/p h G3/p h o -', p4: 'G2/p h D3/p h G3/p h D3/p h G2/p h B2/p h m m z -' },
  song: [['p', '0', 'p1 p2 p3 p4'], ['a a a e', 'm1 m2 m3 m4', 't t t T'], ['a a a e', 'h1 h2 h3 h4', 'v1 v2 v3 v4'], ['b b b e', 'h1 h2 h3 h4', 'p1 p2 p3 p4'], ['p', 'q1 q2 q3 q4', 't t t T'], ['a a a e', 'm1 m2 m3 m4', 'v1 v2 v3 v4'], ['b b b e', 'h1 h2 h3 h4', 'p1 p2 p3 p4'], ['p', '0', 'v1 v2 v3 v4'], ['b b b e', 'm1 m2 m3 m4', 't t t T']] });


/* ---- games. The first four are own tunes in the manner of a game; the other three are old free melodies that a game made famous ---- */
const four = (k, i, list) => Object.fromEntries(list.map((t, q) => [k + (q + 1), [i, t]]));

/* 150, D minor: a hero with too many weapons on a hostile planet. SID lead, fast arps, a second part that climbs */
OUT.iron = song({ title: 'Iron planet (Turrican style)', step: 5, loop: 4, kit: 'hocr', vol: [15, 11, 12],
  roots: [['D2'], ['A#2'], ['F2'], ['C3'], ['G2'], ['A2']],
  inst: [pulse('Hero lead', 50, 15, 5, { q: [1, 12, 9, 14, 13], p: { click: 1, vib: 100, delay: 12 } }), pulse('Minor arp', 20, 45, 10, { e: KEYS, p: { mode: 'arp', arp: [0, 3, 7, 12] } }), pulse('Major arp', 20, 45, 10, { e: KEYS, p: { mode: 'arp', arp: [0, 4, 7, 12] } }), pulse('Laser run', 12, 35, 20, { q: [0, 12, 0, 6, 13], p: { click: 1 } })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Armour bass', { saw: .8, sq: .2, top: 950, fall: 15, damp: .25, bend: 0, decay: 5, gain: 1.6, frames: 7 }), snare({ frames: 6 })],
  bass: { p: 'r - r r r - r r r - r r r - r r', a: 'K - r r S - r r K - r r S - r r', b: 'K r r r S r r K K r K r S r r r', e: 'K - r r S - r r K - S S S S S S' },
  lead: { ...four('r', 19, ['D4 F4 A4 D5 A4 F4 D4 F4 A4 D5 F5 D5 A4 F4 E4 F4', 'D4 F4 A#4 D5 A#4 F4 D4 F4 A#4 D5 F5 D5 A#4 F4 G4 A4', 'C4 F4 A4 C5 A4 F4 C4 F4 A4 C5 F5 C5 A4 F4 G4 A4', 'C4 E4 G4 C5 G4 E4 C4 E4 G4 C5 E5 C5 G4 A4 B4 C5']),
    q1: [17, 'D4 - - D4 - - D4 - - - D4 - D4 - D4 -'], q2: [18, 'A#3 - - A#3 - - A#3 - - - A#3 - A#3 - A#3 -'], q3: [18, 'F4 - - F4 - - F4 - - - F4 - F4 - F4 -'], q4: [18, 'C4 - - C4 - - C4 - - - C4 - C4 - C4 -'],
    ...four('h', 16, ['D5 - - - - - A4 - D5 - F5 - - - E5 -', 'D5 - - - - - - x A#4 - - - C5 - D5 -', 'F5 - - - - - C5 - F5 - A5 - - - G5 -', 'E5 - - - - - - x G5 - - - F5 - E5 -']),
    ...four('u', 16, ['A#4 - - - D5 - - - G5 - - - F5 - D5 -', 'E5 - - - - - G5 - C5 - - - D5 - E5 -', 'F5 - - - - - C5 - A5 - - - G5 - F5 -', 'E5 - - - C#5 - - - A4 - - - C#5 - E5 -']) },
  drum: { h: '- - h - - - h - - - h - - - o -', a: 'h - h h c - h h h - h h c - o h', r: 'r - h h c - h h h - h h c - o c' },
  song: [['p', 'r1 r2 r3 r4', '0 0 h h', [0, 1, 2, 3]], ['a a a e', 'r1 r2 r3 r4', 'a', [0, 1, 2, 3]], ['a a a e', 'h1 h2 h3 h4', 'a', [0, 1, 2, 3]], ['b b b e', 'h1 h2 h3 h4', 'r', [0, 1, 2, 3]], ['a a a e', 'u1 u2 u3 u4', 'a', [4, 3, 2, 5]], ['p', 'q1 q2 q3 q4', 'h', [0, 1, 2, 3]],
    ['b b b e', 'r1 r2 r3 r4', 'r', [0, 1, 2, 3]], ['b b b e', 'u1 u2 u3 u4', 'r', [4, 3, 2, 5]], ['b b b e', 'h1 h2 h3 h4', 'r', [0, 1, 2, 3]]] });

/* 107, E with a flat second: somebody walks over the roofs and is not seen. A plucked string, a flute, low toms */
OUT.rooftop = song({ title: 'Moonlit rooftops (Last Ninja style)', step: 7, loop: 4, kit: 'htmrc', vol: [15, 11, 13],
  roots: [['E2'], ['E2'], ['A2'], ['F2']],
  inst: [adsr('Koto', 0, 22, 0, 8, 13), pulse('Reed flute', 50, 30, 2, { q: [5, 16, 9, 26, 12], p: { glide: 2, vib: 160, delay: 14 } })],
  sounds: [kick({ frames: 9, gain: 1.4, sweep: 170 }), bass('Shadow bass', { saw: .5, sq: .3, top: 620, fall: 14, damp: .4, bend: 0, decay: 4, gain: 1.4, frames: 10 }), snare({ frames: 6, gain: 1.2 })],
  bass: { p: 'r - - - - - r - - - r - - - - -', a: 'K - r - - - r - S - r - K - r -', b: 'K - r r - - r r S - r - K - r r', e: 'K - r - - - r - S - K - S - S S' },
  lead: { ...four('k', 16, ['E4 - F4 A4 - B4 - C5 B4 - A4 - F4 - E4 -', 'E4 - B4 E4 - C5 - B4 A4 - B4 - F4 - E4 -', 'A4 - C5 E5 - C5 - B4 A4 - C5 - B4 - A4 -', 'F4 - A4 C5 - F5 - E5 C5 - B4 - A4 - F4 -']),
    ...four('f', 17, ['E5 - - - - - F5 - E5 - C5 - B4 - - x', 'A4 - - - B4 - C5 - B4 - - - - - - x', 'C5 - - - E5 - F5 - A5 - - - F5 - E5 -', 'F5 - - - E5 - C5 - A4 - - - - - - x']) },
  drum: { t: 't - - - - - m - - - t - - - - -', a: 'h - h t c - h h h - h m c - t m', b: 'h h h t c - h h r - h m c - m m' },
  song: [['p', 'k1 k2 k3 k4', '0 t t t'], ['p', 'f1 f2 f3 f4', 't'], ['a a a e', 'k1 k2 k3 k4', 'a'], ['a a a e', 'f1 f2 f3 f4', 'a'], ['b b b e', 'f1 f2 f3 f4', 'b'], ['p', 'k1 k2 k3 k4', 't'], ['b b b e', 'k1 k2 k3 k4', 'b'], ['b b b e', 'f1 f2 f3 f4', 'b']] });

/* 125, C major: an open car, palm trees, no speed limit. Brass, a cowbell and toms like congas */
OUT.palms = song({ title: 'Palm avenue (OutRun style)', step: 6, loop: 4, kit: 'hocbm', vol: [15, 10, 12],
  roots: [['F2'], ['G2'], ['E2'], ['A2'], ['D2']],
  inst: [adsr('Brass', 2, 12, 9, 10, 14, { wave: 'buzz' }), adsr('Sun lead', 1, 18, 8, 20, 12, { vib: 90, delay: 14 }), ins('Major keys', KEYS, { mode: 'arp', arp: [0, 4, 7, 11] }), ins('Minor keys', KEYS, { mode: 'arp', arp: [0, 3, 7, 10] })],
  sounds: [kick({ frames: 7, gain: 1.6 }), bass('Slap bass', { saw: .7, sq: .3, top: 1200, fall: 20, damp: .4, bend: .1, decay: 7, gain: 1.5, frames: 6 }), snare({ frames: 6 })],
  bass: { p: 'r - - r - - r - - - r - r - - -', a: 'K - - r S - r - K - r - S - r r', b: 'K - r r S - r K - r K - S r - r', e: 'K - - r S - r - K - S - S S S S' },
  lead: { q1: [18, 'F4 - - F4 - - F4 - - - F4 - - - F4 -'], q2: [18, 'G4 - - G4 - - G4 - - - G4 - - - G4 -'], q3: [19, 'E4 - - E4 - - E4 - - - E4 - - - E4 -'], q4: [19, 'A4 - - A4 - - A4 - - - A4 - - - A4 -'],
    ...four('m', 17, ['C5 - - A4 - - C5 - E5 - - - D5 - C5 -', 'D5 - - B4 - - D5 - - - - x G4 - A4 -', 'B4 - - G4 - - B4 - D5 - - - B4 - G4 -', 'C5 - - - - - B4 - A4 - - - - - - x']),
    ...four('b', 16, ['A4 - x A4 - x C5 - - - A4 - C5 x D5 x', 'B4 - x B4 - x D5 - - - B4 - D5 x E5 x', 'G4 - x G4 - x B4 - - - G4 - B4 x D5 x', 'C5 - x C5 - x E5 - - - D5 - C5 - A4 x']),
    ...four('s', 17, ['F5 - - - E5 - D5 - A4 - - - D5 - F5 -', 'G5 - - - F5 - D5 - B4 - - - - - - x', 'E5 - - - D5 - B4 - G4 - - - B4 - D5 -', 'C5 - - - E5 - - - A5 - - - - - - x']) },
  drum: { h: 'b - - b - - b - - - b - b - - -', a: 'h - h b c - h m h b h - c - m m', c: 'h h o b c h h m h b o - c m m m' },
  song: [['p', 'q1 q2 q3 q4', '0 0 h h', [0, 1, 2, 3]], ['a a a e', 'q1 q2 q3 q4', 'a', [0, 1, 2, 3]], ['a a a e', 'm1 m2 m3 m4', 'a', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'c', [0, 1, 2, 3]], ['a a a e', 's1 s2 s3 s4', 'a', [4, 1, 2, 3]], ['p', 'm1 m2 m3 m4', 'h', [0, 1, 2, 3]],
    ['b b b e', 'b1 b2 b3 b4', 'c', [0, 1, 2, 3]], ['b b b e', 's1 s2 s3 s4', 'c', [4, 1, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'c', [0, 1, 2, 3]]] });

/* 125, F sharp minor with half steps: a small ship flies into something that is alive. Stabs, a crawling glide, zaps */
OUT.hive = song({ title: 'Inside the hive (R-Type style)', step: 6, loop: 4, kit: 'hoczr', vol: [15, 11, 13],
  roots: [['F#2'], ['F#2'], ['G2'], ['D2']],
  inst: [pulse('Hull stab', 12, 40, 20, { q: [0, 14, 0, 6, 14], p: { click: 2 } }), pulse('Crawler', 50, 10, 6, { q: [4, 20, 9, 24, 12], p: { glide: 3, vib: 120, delay: 16 } }), pulse('Force', 25, 50, 8, { q: [1, 10, 9, 12, 13], p: { vib: 80, delay: 14 } })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Bio bass', { saw: .9, sq: 0, top: 800, fall: 14, damp: .18, bend: 0, decay: 5, gain: 1.6, frames: 7 }), snare({ frames: 6 })],
  bass: { p: 'r - - r - - r - r - - r - - r -', a: 'K - r r S - r - K r r - S - r r', b: 'K r - r S r K r - r K r S - r r', e: 'K - r r S - r - K - S K S S S S' },
  lead: { ...four('s', 16, ['F#4 - - F#4 - - A4 - G4 - - F#4 - - C#4 -', 'F#4 - - F#4 - - A4 - C5 - - B4 - - A4 -', 'G4 - - G4 - - B4 - D5 - - C#5 - - B4 -', 'D4 - - F#4 - - A4 - D5 - C#5 - A4 - F4 -']),
    ...four('c', 17, ['F#4 - - - - - - - C5 - - - B4 - - -', 'A4 - - - - - G4 - F#4 - - - - - - x', 'G4 - - - - - - - D5 - - - C#5 - - -', 'D5 - - - A4 - - - F4 - - - - - - x']),
    ...four('l', 18, ['C#5 - - - F#5 - - - E5 - C#5 - A4 - B4 -', 'C#5 - - - - - - x A4 - - - B4 - C#5 -', 'D5 - - - G5 - - - F#5 - D5 - B4 - C#5 -', 'D5 - - - F#5 - - - A5 - - - F5 - - x']) },
  drum: { h: '- - h - - - h - - - h - z - - -', a: 'h - h h c - h h h - h h c - z -', b: 'r - h h c - o h h - h z c - o h' },
  song: [['p', 'c1 c2 c3 c4', '0 0 h h'], ['a a a e', 's1 s2 s3 s4', 'a'], ['a a a e', 'l1 l2 l3 l4', 'a'], ['b b b e', 's1 s2 s3 s4', 'b'], ['p', 'c1 c2 c3 c4', 'h'], ['a a a e', 'c1 c2 c3 c4', 'a'], ['b b b e', 'l1 l2 l3 l4', 'b'], ['b b b e', 's1 s2 s3 s4', 'b']] });

/* 187, A minor: Korobeiniki, a Russian song of the 19th century, known from Tetris. One bar = one pattern; the middle part i1-i4 is own */
const blocks = { 1: 'E5 - - - B4 - C5 - D5 - - - C5 - B4 -', 2: 'A4 - - - A4 - C5 - E5 - - - D5 - C5 -', 3: 'B4 - - - - - C5 - D5 - - - E5 - - -', 4: 'C5 - - - A4 - - - A4 - - - - - - x', 5: 'D5 - - - - - F5 - A5 - - - G5 - F5 -', 6: 'E5 - - - - - C5 - E5 - - - D5 - C5 -', 7: 'B4 - - - B4 - C5 - D5 - - - E5 - - -' };
const line = (k, i, f = t => t) => Object.fromEntries(Object.entries(blocks).map(([q, t]) => [k + q, [i, f(t)]]));
const BLOCKS = [0, 1, 0, 1, 2, 3, 0, 1], row = k => [1, 2, 3, 4, 5, 6, 7, 4].map(q => k + q).join(' ');
OUT.blocks = song({ title: 'Falling blocks (Korobeiniki)', step: 4, loop: 8, kit: 'hocs', vol: [15, 11, 13],
  roots: [['E2'], ['A2'], ['D2'], ['C3'], ['F2'], ['G2']],
  inst: [pulse('Block lead', 50, 20, 6, { q: [0, 10, 9, 10, 13], p: { click: 1, vib: 80, delay: 14 } }), ins('Music box', BELL), ins('Minor stab', KEYS, { mode: 'arp', arp: [0, 3, 7, 12] }), ins('Major stab', KEYS, { mode: 'arp', arp: [0, 4, 7, 12] })], sounds: OUT.candy.sounds,
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r -', b: 'K - r r K - r - K - r r K - r r', e: 'K - r - K - r - S - S - S S S S', o: 'r - - r - - r - r - - r - - r -' },
  lead: { ...line('m', 17), ...line('v', 16), ...line('b', 16, bounce), i1: [18, 'A4 - - A4 - - A4 - A4 - - A4 - - A4 -'], i2: [19, 'F4 - - F4 - - F4 - F4 - - F4 - - F4 -'], i3: [19, 'G4 - - G4 - - G4 - G4 - - G4 - - G4 -'], i4: [19, 'E4 - - E4 - - E4 - E4 - - E4 - E4 E4 -'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', s: '- - s - - - s - - - s - - - s -' },
  song: [['0 0 0 0 o o o e', row('m'), '0 0 0 0 s s s 0', BLOCKS], ['a a a a a a a e', row('v'), 'a', BLOCKS], ['b b b b b b b e', row('b'), 'a', BLOCKS], ['k k k e', 'i1 i2 i3 i4', 'h', [1, 4, 5, 0]], ['b b b e', 'i1 i2 i3 i4', 'a', [1, 4, 5, 0]],
    ['o o o o o o o e', row('m'), 's', BLOCKS], ['b b b b b b b e', row('b'), 'a', BLOCKS], ['b b b b b b b e', row('v'), 'a', BLOCKS]] });

/* 150, B minor: In the Hall of the Mountain King (Grieg, 1875), known from Manic Miner. It creeps, then it runs: the patterns f* are the same tune twice as fast */
const king = ['B3 C#4 D4 E4 F#4 D4 F#4 -', 'F4 C#4 F4 - E4 C4 E4 -', 'B3 C#4 D4 E4 F#4 D4 F#4 B4', 'A4 F#4 D4 F#4 A4 - - -', 'F#4 G#4 A#4 B4 C#5 A#4 C#5 -', 'D5 A#4 D5 - C#5 A#4 C#5 -', 'F#4 G#4 A#4 B4 C#5 A#4 C#5 -', 'D5 A#4 D5 - C#5 - - x'].map(t => t.split(' '));
const slow2 = b => b.map(q => q + ' -').join(' '), oct = o => Object.fromEntries(Object.entries(up(o, '', 12)));
const creep = four('k', 16, king.map(slow2)), climb = oct(four('u', 17, king.map(slow2))), run2 = oct(four('f', 18, [0, 2, 4, 6].map(i => [...king[i], ...king[i + 1]].join(' '))));
const K8 = 'k1 k2 k3 k4', KH = 'k5 k6 k7 k8', kingRoot = [0, 1, 0, 2], split2 = (a, b) => `K - ${a}/1 - K - ${a}/1 - K - ${b}/1 - K - ${b}/1 -`;
OUT.cavern = song({ title: 'Mountain king (Cavern)', step: 5, loop: 0, kit: 'hoct', vol: [15, 11, 13],
  roots: [['B2'], ['C#3'], ['D2'], ['F#2']],
  inst: [adsr('Tiptoe', 0, 9, 0, 4, 12), adsr('King', 1, 10, 9, 10, 14, { wave: 'buzz' }), pulse('Runaway', 50, 20, 12, { q: [0, 10, 5, 6, 13], p: { click: 1 } })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Troll bass', { top: 850, fall: 15, damp: .3, gain: 1.7, frames: 7 }), snare({ frames: 6 })],
  bass: { q: 'r - - - - - - - r - - - - - - -', Q: 'C#3/1 - - - - - - - C3/1 - - - - - - -', a: 'K - r - K - r - K - r - K - r -', A: split2('C#3', 'C3'), D: 'K - r r S - r - K - r r S - r r', e: 'K - r - K - r - S - S - S S S S', m: 'K r r r K r r r K C#3/1 C#3/1 C#3/1 K C3/1 C3/1 C3/1', M: 'K r r r K r r r K D3/1 D3/1 D3/1 K D3/1 D3/1 D3/1' },
  lead: { ...creep, ...climb, ...run2 },
  drum: { t: 't - - - - - - - t - - - - - - -', h: '- - h - - - h - - - h - - - h -', a: 'h - o h c - o h h - o h c - o h', b: 'h h o h c h o h h h o h c h o h' },
  song: [['q Q q q', K8, '0 0 0 0', kingRoot], ['q', KH, 't', [3, 3, 3, 3]], ['a A a a', K8, 'h', kingRoot], ['a a a e', KH, 'h', [3, 3, 3, 3]], ['a A a a', 'u1 u2 u3 u4', 'a', kingRoot], ['D D D e', 'u5 u6 u7 u8', 'a', [3, 3, 3, 3]],
    ['m M m M', 'f1 f2 f1 f2', 'b', [0, 0, 0, 0]], ['D D D e', 'f3 f4 f3 f4', 'b', [3, 3, 3, 3]], ['m M m M', 'f1 f2 f1 f2', 'b', [0, 0, 0, 0]], ['D D D e', 'f3 f4 f3 f4', 'b', [3, 3, 3, 3]], ['a A a e', 'u1 u2 u3 u4', 'a', kingRoot]] });

/* 187 beats, a waltz in D major: The Blue Danube (Johann Strauss, 1867), known from docking in Elite. 32 bars of 12 steps = 24 patterns; . = the note goes on or a rest */
const danube = `D4 F#4 A4 A4 . A5 A5 . F#5 F#5 . D4  D4 F#4 A4 A4 . A5 A5 . G5 G5 . C#4  C#4 E4 B4 B4 . B5 B5 . G5 G5 . C#4  C#4 E4 B4 B4 . B5 B5 . F#5 F#5 . D4
  D4 F#4 A4 D5 . D6 D6 . A5 A5 . D4  D4 F#4 A4 D5 . D6 D6 . B5 B5 . E4  E4 G4 B4 B4 . . . G#4 A4 F#5 . .  . D5 F#4 F#4 . E4 B4 . A4 D4 . D4`.split(/\s+/).map(q => (q === '.' ? '-' : q) + ' - - -').join(' ');
const turn = 'DDDD DDAA AAAA AADD DDDD DDGG EEAD DAAD'.replace(/ /g, '').split(''), low = { D: 'D2', A: 'A2', G: 'G2', E: 'E2' }, high = { D: 'D3', A: 'A3', G: 'G3', E: 'E3' }, waltz = f => turn.map(c => f(low[c], high[c])).join(' ');
const cut = (k, t, i) => { const a = t.split(/\s+/), o = {}; for (let q = 0; q < a.length / 16; q++) { const p = a.slice(q * 16, q * 16 + 16).join(' '); o[k + (q + 1)] = i === undefined ? p : [i, p]; } return o; }, all24 = (k, a = 1, b = 24) => Array.from({ length: b - a + 1 }, (_, i) => k + (a + i)).join(' ');
OUT.docking = song({ title: 'Docking waltz (Blue Danube)', step: 4, loop: 0, kit: 'hocs', vol: [15, 11, 12],
  roots: [['D2']],
  inst: [adsr('Ballroom', 1, 14, 8, 14, 13, { vib: 80, delay: 16 }), pulse('Computer', 50, 20, 6, { q: [0, 12, 9, 12, 13], p: { click: 1, vib: 80, delay: 16 } })],
  sounds: [kick({ frames: 7, gain: 1.9 }), bass('Station bass', { top: 800, fall: 15, damp: .35, bend: .2, gain: 1.6, frames: 7 }), round({ name: 'Orbit', frames: 11, gain: 1.3 })],
  bass: { ...cut('s', waltz((a, b) => `${a}/2 - - - ${b}/2 - - - ${b}/2 - - -`)), ...cut('w', waltz((a, b) => `K - ${a}/1 - K - ${b}/1 - K - ${b}/1 -`)) },
  lead: { ...cut('b', danube, 16), ...cut('c', danube, 17) },
  drum: { ...cut('d', '- - - - s - - - s - - - '.repeat(4).trim()), ...cut('e', 'h - o h c - o h c - o h '.repeat(4).trim()) },
  song: [[all24('s'), all24('b'), '0 0 0 0 0 0 0 0 0 0 0 0 d1 d2 d3 d1 d2 d3 d1 d2 d3 d1 d2 d3', [0]], [all24('w'), all24('c'), Array(8).fill('e1 e2 e3').join(' '), [0]]] });


/* ---- Amiga modules of about 1990, all own tunes: chords in one sample, breakbeats, arpeggios of three notes, a lead that echoes itself ---- */
const ARP3 = { mode: 'arp', slow: 0 }, chip = env([12, 2], [10, 4], [9, 8], [8, 10], [7, 10], [6, 10], [4, 8], [2, 6]), crack = snare({ name: 'Snare', frames: 7, gain: 2 });

/* 150, C major: the intro of a cracked disk, greetings scroll by. Fast arps, a square lead with vibrato */
OUT.cracktro = song({ title: 'Greetings scroller (Amiga chip style)', step: 5, loop: 4, kit: 'hoc', vol: [15, 11, 12],
  roots: [['C3'], ['A2'], ['F2'], ['G2']],
  inst: [adsr('Chip lead', 0, 8, 9, 10, 13, { vib: 110, delay: 10 }), ins('Major chip', chip, { ...ARP3, arp: [0, 4, 7, 12] }), ins('Minor chip', chip, { ...ARP3, arp: [0, 3, 7, 12] }), adsr('Chip pluck', 0, 12, 0, 6, 13)],
  sounds: [kick({ frames: 6, gain: 1.7 }), bass('Square bass', { saw: 0, sq: 1, top: 1100, fall: 20, damp: .7, bend: 0, decay: 6, gain: 1.2, frames: 6 }), crack],
  bass: { p: 'r - r - r - r - r - r - r - r r', a: 'K - r r S - r - K - r r S - r r', b: 'K - r r S - r K r K r - S - r r', e: 'K - r r S - r - K - S - S S S S' },
  lead: { ...four('q', 17, ['C5 - - - - - C5 - - - C5 - - - C5 -', 'A4 - - - - - A4 - - - A4 - - - A4 -', 'F4 - - - - - F4 - - - F4 - - - F4 -', 'G4 - - - - - G4 - - - G4 - - - G4 -'].map((t, i) => i === 1 ? t.replace(/A4/g, 'A4/12') : t)),
    ...four('p', 19, ['C5 E5 G5 E5 C5 E5 G5 C6 G5 E5 C5 E5 G5 E5 D5 E5', 'A4 C5 E5 C5 A4 C5 E5 A5 E5 C5 A4 C5 E5 C5 B4 C5', 'A4 C5 F5 C5 A4 C5 F5 A5 F5 C5 A4 C5 F5 C5 E5 F5', 'B4 D5 G5 D5 B4 D5 G5 B5 G5 D5 B4 D5 G5 F5 E5 D5']),
    ...four('m', 16, ['E5 - - G5 - - E5 - C5 - D5 - E5 - - x', 'C5 - - E5 - - C5 - A4 - B4 - C5 - - x', 'A4 - - C5 - - F5 - E5 - D5 - C5 - A4 -', 'B4 - - D5 - - G5 - F5 - E5 - D5 - B4 -']),
    ...four('n', 16, ['G5 - - - E5 - G5 - C6 - - - G5 - E5 -', 'A5 - - - E5 - C5 - E5 - - - - - - x', 'F5 - - - A5 - F5 - C5 - - - D5 - F5 -', 'G5 - - - F5 - D5 - B4 - - - D5 - - x']) },
  drum: { h: 'h - h - h - h - h - h - h - o -', a: 'h - o h c - o h h - o h c - o h' },
  song: [['p', 'p1 p2 p3 p4', '0 0 h h'], ['a a a e', 'p1 p2 p3 p4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'a'], ['a a a e', 'q1 q2 q3 q4', 'h'], ['b b b e', 'n1 n2 n3 n4', 'a'], ['p', 'q1 q2 q3 q4', '0'], ['b b b e', 'p1 p2 p3 p4', 'a'], ['b b b e', 'n1 n2 n3 n4', 'a']] });

/* 125, E minor: copper bars, a logo, a sine scroller. String chords as one sample over a breakbeat, the lead with its echo in the same channel */
OUT.copper = song({ title: 'Copper sunrise (Amiga demo style)', step: 6, loop: 4, kit: 'hoc', vol: [15, 11, 12],
  roots: [['E2', 'G3 B3 E4'], ['C2', 'G3 C4 E4'], ['G2', 'G3 B3 D4'], ['D2', 'F#3 A3 D4']],
  inst: [adsr('Sync lead', 1, 14, 9, 14, 13, { wave: 'buzz', vib: 90, delay: 12 }), adsr('Echo bell', 0, 14, 3, 12, 13)],
  sounds: [kick({ frames: 6, gain: 1.7 }), bass('Module bass', { saw: .6, sq: .4, top: 900, fall: 16, damp: .4, bend: 0, decay: 5, gain: 1.4, frames: 6 }), { ...SOFT[2], name: 'ST strings', frames: 24, padLevel: 1 }, crack],
  bass: { s: 'r2 - - - - - - - r2 - - - - - - -', a: 'K - r2 - S - r - r K r2 - S - r -', b: 'K - r2 - S - r K r K r2 - S - r r', e: 'K - r2 - S - r - K - S - S S S S' },
  lead: { ...four('g', 17, ['E5 - B4 ~ G5 - F#5 ~ E5 - B4 ~ D5 - B4 ~', 'E5 - C5 ~ G5 - F#5 ~ E5 - C5 ~ D5 - C5 ~', 'D5 - B4 ~ G5 - F#5 ~ D5 - B4 ~ A4 - B4 ~', 'D5 - A4 ~ F#5 - E5 ~ D5 - A4 ~ F#4 - A4 ~']),
    ...four('m', 16, ['B4 - - - - - E5 - G5 - - - F#5 - E5 -', 'E5 - - - - - D5 - C5 - - - - - - x', 'B4 - - - - - D5 - G5 - - - A5 - B5 -', 'A5 - - - - - F#5 - D5 - - - - - - x']),
    ...four('n', 16, ['G5 - - - F#5 - E5 - B4 - - - E5 - G5 -', 'G5 - - - E5 - C5 - - - - - D5 - E5 -', 'D5 - - - B4 - G4 - B4 - - - D5 - G5 -', 'F#5 - - - E5 - D5 - A4 - - - - - - x']) },
  drum: { h: 'h - - - h - - - h - - - h - o -', a: 'h - h - h - h o h - h - h - o -', b: 'h h h - c h h o h h h - c - o h' },
  song: [['s', 'g1 g2 g3 g4', '0 0 h h'], ['s s s e', 'g1 g2 g3 g4', 'h'], ['a a a e', 'g1 g2 g3 g4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'n1 n2 n3 n4', 'b'], ['s', 'm1 m2 m3 m4', 'h'], ['b b b e', 'g1 g2 g3 g4', 'b'], ['b b b e', 'm1 m2 m3 m4', 'b'], ['b b b e', 'n1 n2 n3 n4', 'b']] });

/* 150, G minor: a megademo of 1992, filled vectors. Breakbeat, a gliding hoover, piano */
OUT.vectors = song({ title: 'Filled vectors (Amiga rave style)', step: 5, loop: 4, kit: 'hoc', vol: [15, 11, 12],
  roots: [['G2'], ['G2'], ['D#2'], ['F2']],
  inst: [adsr('Hoover', 3, 14, 9, 14, 13, { wave: 'buzz', glide: 2, vib: 160, delay: 10 }), ins('Piano minor', KEYS, { ...ARP3, arp: [0, 3, 7, 12] }), ins('Piano major', KEYS, { ...ARP3, arp: [0, 4, 7, 12] })],
  sounds: [kick({ frames: 6, gain: 2.2 }), bass('Rave bass', { saw: .9, sq: .1, top: 850, fall: 13, damp: .22, bend: .1, decay: 4, gain: 1.7, frames: 7 }), crack],
  bass: { p: 'K - - - K - - - K - - - K - - -', a: 'K - K r S - r S - S K r S - r S', b: 'K r K r S r r S r S K r S r K S', e: 'K - K r S - r S K K S S S S S S' },
  lead: { q1: [17, 'G4 - - G4 - - G4 - - - G4 - G4 - - G4'], q2: [17, 'G4 - - G4 - - G4 - - - G4 - G4 G4 - -'], q3: [18, 'D#4 - - D#4 - - D#4 - - - D#4 - D#4 - - D#4'], q4: [18, 'F4 - - F4 - - F4 - - - F4 - F4 F4 F4 -'],
    ...four('h', 16, ['G4 - - - - - A#4 - G4 - - - D5 - - x', 'G4 - - - - - A#4 - C5 - A#4 - G4 - - x', 'D#5 - - - - - D5 - A#4 - - - G4 - - x', 'F5 - - - - - D#5 - C5 - A4 - F4 - - x']),
    ...four('m', 6, ['D5 - - A#4 - - D5 - G5 - - - F5 - D5 -', 'D5 - - A#4 - - G4 - A#4 - - - - - - -', 'D#5 - - A#4 - - D#5 - G5 - - - F5 - D#5 -', 'F5 - - C5 - - A4 - C5 - - - D5 - F5 -']) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h h h c h h o h h h h c h o h' },
  song: [['p', 'q1 q2 q3 q4', '0 0 h h'], ['a a a e', 'q1 q2 q3 q4', 'a'], ['a a a e', 'h1 h2 h3 h4', 'a'], ['b b b e', 'h1 h2 h3 h4', 'a'], ['p', 'm1 m2 m3 m4', 'h'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'q1 q2 q3 q4', 'a'], ['b b b e', 'h1 h2 h3 h4', 'a']] });

/* 94, F major: the last screen of the demo, credits and a starfield. Slow strings, a soft lead, few drums */
OUT.endpart = song({ title: 'Credits and starfield (Amiga ballad)', step: 8, loop: 0, kit: 'hoc', vol: [15, 11, 12],
  roots: [['F2', 'F3 A3 C4'], ['D2', 'F3 A3 D4'], ['A#2', 'F3 A#3 D4'], ['C3', 'G3 C4 E4']],
  inst: [adsr('Pan pipe', 5, 16, 8, 30, 12, { vib: 100, delay: 14 }), adsr('Star bell', 0, 16, 2, 14, 12)],
  sounds: [kick({ frames: 8, gain: 1.2, sweep: 150 }), round({ name: 'Fretless', frames: 14, gain: 1.2 }), { ...SOFT[2], name: 'ST strings', frames: 32, padLevel: 1 }, crack],
  bass: { s: 'r2 - - - - - - - r2 - - - - - - -', a: 'K - r2 - S - - r K - r2 - S - r -', e: 'K - r2 - S - - r K - S - S - S S' },
  lead: { ...four('g', 17, ['F4 ~ A4 ~ C5 ~ F5 ~ E5 ~ C5 ~ A4 ~ C5 ~', 'F4 ~ A4 ~ D5 ~ F5 ~ E5 ~ D5 ~ A4 ~ D5 ~', 'F4 ~ A#4 ~ D5 ~ F5 ~ D5 ~ C5 ~ A#4 ~ D5 ~', 'G4 ~ C5 ~ E5 ~ G5 ~ E5 ~ D5 ~ C5 ~ E5 ~']),
    ...four('m', 16, ['C5 - - - - - A4 - C5 - - - F5 - E5 -', 'D5 - - - - - - - A4 - - - - - - x', 'D5 - - - - - C5 - A#4 - - - D5 - F5 -', 'E5 - - - - - - - G5 - - - - - - x']),
    ...four('n', 16, ['A5 - - - G5 - F5 - C5 - - - - - F5 -', 'F5 - - - E5 - D5 - A4 - - - - - - x', 'A#4 - - - D5 - F5 - A#5 - - - A5 - F5 -', 'G5 - - - - - E5 - C5 - - - - - - x']) },
  drum: { h: 'h - - - h - - - h - - - h - - -', a: 'h - h - h - h - h - h - h - o -' },
  song: [['s', 'g1 g2 g3 g4', '0'], ['s', 'm1 m2 m3 m4', '0 0 h h'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['a a a e', 'n1 n2 n3 n4', 'a'], ['s', 'g1 g2 g3 g4', 'h'], ['a a a e', 'n1 n2 n3 n4', 'a'], ['s', 'm1 m2 m3 m4', '0']] });


/* ---- heroic game music as on the Amiga, all own tunes: brass and strings, kettledrums and a field drum on channel 3, tunes that climb. No glide ---- */
Object.assign(HAT, {
  P: { name: 'Kettledrum', data: [[74, 14], [76, 13], [77, 12], [78, 10], [78, 9], [78, 7], [78, 6], [78, 4], [78, 3], [78, 2], [78, 1]], tone: { note: false, click: 1, hold: false } },
  F: { name: 'Field drum', data: [[44, 9], [52, 6], [44, 3], [52, 1]] }, A: { name: 'Orchestra cymbal', data: env([11, 2], [9, 3], [7, 4], [5, 5], [4, 5], [3, 5], [2, 6], [1, 6]).map((v, i) => [3 + i % 3 * 2, v]) } });
/* chords as runs: the figures are the notes of the chord */
const spin = (k, i, figure, chords) => four(k, i, chords.map(c => { const a = c.split(' '); return [...figure].map(q => a[+q]).join(' '); }));
const strings = (name, frames, o = {}) => ({ ...SOFT[2], name, frames, padLevel: 1.1, detune: .004, ...o });

/* 107, D minor: the title picture of a fantasy game, flags on the walls. A march with brass, strings under it, kettledrums */
OUT.banner = song({ title: 'Banners on the wall (Amiga march)', step: 7, loop: 4, kit: 'PFAho', vol: [15, 11, 13],
  roots: [['D2', 'F3 A3 D4'], ['A#2', 'F3 A#3 D4'], ['F2', 'F3 A3 C4'], ['C3', 'G3 C4 E4'], ['G2', 'G3 A#3 D4'], ['A2', 'E3 A3 C#4']],
  inst: [adsr('Royal brass', 2, 12, 10, 8, 14, { wave: 'buzz' }), pulse('Herald', 48, 28, 6, { q: [1, 12, 10, 12, 14], p: { click: 1, vib: 100, delay: 12 } }), ins('Harp minor', KEYS, { ...ARP3, arp: [0, 3, 7, 12] }), ins('Harp major', KEYS, { ...ARP3, arp: [0, 4, 7, 12] })],
  sounds: [kick({ frames: 8, gain: 1.9, sweep: 180 }), bass('Marching bass', { saw: .7, sq: .2, top: 750, fall: 14, damp: .4, bend: 0, decay: 6, gain: 1.5, frames: 7 }), snare({ frames: 7, gain: 1.9, noise: .38 }), strings('War strings', 22)],
  bass: { o: 'r3 - - - - - - - r3 - - - - - r -', m: 'K - - r r - r - K - - r r - r r', a: 'K - r3 - S - - r K - r - S - r r', b: 'K - r3 - S - r r K r r - S - S r', e: 'K - r3 - S - r r K - S S S S S S' },
  lead: { ...four('h', 16, ['D5 - - D5 - D5 A4 - D5 - - E5 F5 - - -', 'F5 - - E5 - D5 A#4 - D5 - - - - - x -', 'C5 - - C5 - D5 F5 - A5 - - G5 F5 - - -', 'G5 - - - - - E5 - C5 - - D5 E5 - x -']),
    ...four('b', 17, ['A#5 - - - A5 - G5 - D5 - - - G5 - A5 -', 'A5 - - - G5 - F5 - D5 - - - - - x -', 'F5 - - - G5 - A5 - A#5 - - - A5 - G5 -', 'A5 - - - - - E5 - C#5 - - - E5 - x -']),
    ...four('v', 17, ['D5 - - D5 - D5 A4 - D5 - - E5 F5 - A5 -', 'A#5 - - A5 - F5 D5 - F5 - - - - - x -', 'A5 - - A5 - A#5 C6 - A5 - - G5 F5 - A5 -', 'G5 - - - - - C6 - E5 - - F5 G5 - x -']),
    q1: [18, 'D4 - - D4 - - D4 - - - D4 D4 D4 - - -'], q2: [19, 'A#3 - - A#3 - - A#3 - - - A#3 A#3 A#3 - - -'], q3: [19, 'F4 - - F4 - - F4 - - - F4 F4 F4 - - -'], q4: [19, 'C4 - - C4 - - C4 - - - C4 C4 C4 - - -'] },
  drum: { p: 'P - - - - - - - P - - - P - P P', f: 'P - F F P - F - P - F F P F F F', a: 'h - F F h - F - P - F F h - P P', c: 'A - - - - - - - P - F F h - P P', r: 'P - F F P - F - P P F F P P P P' },
  song: [['o', 'q1 q2 q3 q4', 'p', [0, 1, 2, 3]], ['m', 'q1 q2 q3 q4', 'f', [0, 1, 2, 3]], ['a a a e', 'h1 h2 h3 h4', 'c a a r', [0, 1, 2, 3]], ['a a a e', 'h1 h2 h3 h4', 'a a a r', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'c a a r', [4, 0, 1, 5]], ['b b b e', 'v1 v2 v3 v4', 'c a a r', [0, 1, 2, 3]],
    ['o', 'b1 b2 b3 b4', 'p', [4, 0, 1, 5]], ['m m m e', 'q1 q2 q3 q4', 'f f f r', [0, 1, 2, 3]], ['b b b e', 'v1 v2 v3 v4', 'c a a r', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'c a a r', [4, 0, 1, 5]], ['b b b e', 'h1 h2 h3 h4', 'c a a r', [0, 1, 2, 3]]] });

/* 125, E minor: a fleet leaves its orbit, the planet gets small. Long strings, a wide lead in long notes, runs like stars going by */
OUT.fleet = song({ title: 'Fleet leaving orbit (Amiga space epic)', step: 6, loop: 4, kit: 'hocAP', vol: [15, 11, 12],
  roots: [['E2', 'G3 B3 E4'], ['C3', 'G3 C4 E4'], ['G2', 'G3 B3 D4'], ['D2', 'F#3 A3 D4'], ['A2', 'A3 C4 E4'], ['B2', 'F#3 B3 D#4']],
  inst: [pulse('Admiral', 50, 20, 4, { q: [3, 14, 10, 16, 14], p: { vib: 120, delay: 14 } }), adsr('Star run', 0, 9, 2, 6, 12), adsr('Far horn', 6, 10, 10, 20, 13)],
  sounds: [kick({ frames: 6, gain: 2 }), bass('Engine bass', { saw: .7, sq: .3, top: 850, fall: 16, damp: .3, bend: 0, decay: 5, gain: 1.6, frames: 6 }), crack, strings('Orbit strings', 26)],
  bass: { s: 'r3 - - - - - - - r3 - - - - - - -', d: 'r3 - - - - - r r r3 - - - - r r r', a: 'K - r3 - S - r r K r r3 - S - r r', b: 'K r r r S r r3 - K r K r S r r r', e: 'K r r r S r r r K - S - S S S S' },
  lead: { ...four('a', 16, ['E5 - - - - - B4 - E5 - F#5 - G5 - - -', 'G5 - - - - - F#5 - E5 - - - C5 - x -', 'D5 - - - - - G5 - B5 - - - A5 - G5 -', 'A5 - - - - - F#5 - D5 - - - - - x -']),
    ...four('b', 16, ['C6 - - - B5 - A5 - E5 - - - A5 - B5 -', 'B5 - - - A5 - G5 - E5 - - - - - x -', 'G5 - - - A5 - B5 - C6 - - - B5 - A5 -', 'B5 - - - - - F#5 - D#5 - - - F#5 - x -']),
    ...spin('g', 17, '0121321201213212', ['E4 B4 E5 G5', 'E4 G4 C5 E5', 'D4 G4 B4 G5', 'D4 A4 D5 F#5']), ...four('f', 18, ['E4 - - - - - - - B4 - - - - - x -', 'C5 - - - - - - - G4 - - - - - x -', 'B4 - - - - - - - D5 - - - - - x -', 'A4 - - - - - - - F#4 - - - - - x -']) },
  drum: { p: 'P - - - - - - - - - - - P - P -', h: 'h - h - h - h - h - h - h - o -', a: 'h h o h c h o h h h o h c h o h', x: 'A - - - - - - - h h o h c h o h', t: 'h h o h c h o h P - P - P P P P' },
  song: [['s', 'f1 f2 f3 f4', 'p', [0, 1, 2, 3]], ['s s s d', 'g1 g2 g3 g4', 'p p h h', [0, 1, 2, 3]], ['a a a e', 'g1 g2 g3 g4', 'x a a t', [0, 1, 2, 3]], ['a a a e', 'a1 a2 a3 a4', 'x a a t', [0, 1, 2, 3]], ['a a a e', 'b1 b2 b3 b4', 'x a a t', [4, 0, 1, 5]], ['b b b e', 'a1 a2 a3 a4', 'x a a t', [0, 1, 2, 3]],
    ['s', 'f1 f2 f3 f4', 'p', [0, 1, 2, 3]], ['d d d e', 'g1 g2 g3 g4', 'h h h t', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'x a a t', [4, 0, 1, 5]], ['b b b e', 'a1 a2 a3 a4', 'x a a t', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'x a a t', [4, 0, 1, 5]]] });

/* 150, A minor: a jet against an army. The bass gallops, two leads answer each other, the last chorus goes up a whole tone */
const wingsM = four('m', 16, ['A4 - A4 C5 E5 - - - D5 - C5 - D5 - E5 -', 'C5 - C5 E5 F5 - - - E5 - C5 - A4 - x -', 'G4 - G4 C5 E5 - - - G5 - - F5 E5 - D5 -', 'D5 - - - B4 - D5 - G5 - - - - - x -']),
  wingsN = four('n', 17, ['A5 - - F5 - - D5 - F5 - A5 - D6 - - -', 'C6 - - A5 - - E5 - A5 - - - - - x -', 'A5 - - F5 - - C5 - F5 - G5 - A5 - C6 -', 'B5 - - - G#5 - - - E5 - - - G#5 - x -']);
OUT.wings = song({ title: 'Wings of steel (Amiga jet shooter)', step: 5, loop: 4, kit: 'hocAmF', vol: [15, 11, 12],
  roots: [['A2'], ['F2'], ['C3'], ['G2'], ['D3'], ['E2'], ['B2'], ['F#2'], ['E3']],
  inst: [pulse('Pilot lead', 30, 48, 8, { q: [0, 12, 10, 9, 14], p: { click: 1, vib: 110, delay: 10 } }), pulse('Wingman', 14, 30, 5, { q: [0, 12, 10, 9, 13], p: { click: 1, vib: 90, delay: 12 } }), pulse('Afterburner', 10, 40, 18, { q: [0, 9, 0, 6, 13], p: { click: 1 } }), ins('Radar minor', chip, { ...ARP3, arp: [0, 3, 7, 12] }), ins('Radar major', chip, { ...ARP3, arp: [0, 4, 7, 12] })],
  sounds: [kick({ frames: 6, gain: 2.2 }), bass('Turbine bass', { saw: .8, sq: .3, top: 900, fall: 17, damp: .25, bend: 0, decay: 7, gain: 1.8, frames: 5 }), bass('Turbine open', { saw: .8, sq: .3, top: 1600, fall: 13, damp: .2, bend: 0, decay: 5, gain: 1.8, frames: 7 }), snare({ frames: 6, gain: 2 })],
  bass: { p: 'r2 - r r r - r r r2 - r r r - r r', a: 'K - r r S - r r K - r r S - r r', b: 'K r2 r r S - r r K r2 K r S - r r2', e: 'K - r r S - r r K K S - S S S S' },
  lead: { ...wingsM, ...wingsN, ...up(wingsM, 'u', 2), ...up(wingsN, 'u', 2), ...spin('s', 18, '0123210123212012', ['A4 C5 E5 A5', 'A4 C5 F5 A5', 'G4 C5 E5 G5', 'G4 B4 D5 G5']),
    q1: [19, 'A4 - - A4 - - A4 - A4 - - A4 - - A4 -'], q2: [20, 'F4 - - F4 - - F4 - F4 - - F4 - - F4 -'], q3: [20, 'C5 - - C5 - - C5 - C5 - - C5 - - C5 -'], q4: [20, 'G4 - - G4 - - G4 - G4 - - G4 - G4 G4 -'] },
  drum: { h: '- - h - - - h - - - h - - - o -', a: 'h - o h c - o h h - o h c - o h', x: 'A - - - c - o h h - o h c - o h', t: 'h - o h c - o h m m F F m m m m' },
  song: [['p', 'q1 q2 q3 q4', '0 0 h h', [0, 1, 2, 3]], ['a a a e', 's1 s2 s3 s4', 'x a a t', [0, 1, 2, 3]], ['a a a e', 'm1 m2 m3 m4', 'x a a t', [0, 1, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'a a a t', [0, 1, 2, 3]], ['b b b e', 'n1 n2 n3 n4', 'x a a t', [4, 0, 1, 5]], ['a a a e', 'q1 q2 q3 q4', 'x a a t', [0, 1, 2, 3]],
    ['p', 'n1 n2 n3 n4', 'h', [4, 0, 1, 5]], ['b b b e', 's1 s2 s3 s4', 'x a a t', [0, 1, 2, 3]], ['b b b e', 'n1 n2 n3 n4', 'x a a t', [4, 0, 1, 5]], ['b b b e', 'um1 um2 um3 um4', 'x a a t', [6, 3, 4, 0]], ['b b b e', 'un1 un2 un3 un4', 'x a a t', [8, 6, 3, 7]], ['b b b e', 'um1 um2 um3 um4', 'x a a t', [6, 3, 4, 0]]] });

/* 6/8, B minor: a rider on a dragon, mountains and cold water. 12 steps are a bar, 3 patterns are 4 bars, 100 beats of three eighths a minute */
const ride = (...b) => b.map(([r, f]) => `K - ${r}/1 ${r}/1 - ${f}/1 S - ${r}/1 ${f}/1 - ${r}/1`).join(' '), swell6 = (...b) => b.map(([r, f]) => `${r}/2 - - - - - ${f}/2 - - - ${r}/1 -`).join(' '), harp6 = (...b) => b.map(t => { const [w, x, y, z] = t.split(' '); return `${w} - ${x} - ${y} - ${z} - ${y} - ${x} -`; }).join(' ');
const BM = ['B2', 'F#2'], GM = ['G2', 'D2'], DM = ['D3', 'A2'], AM = ['A2', 'E2'], EM = ['E2', 'B2'], FS = ['F#2', 'C#3'];
OUT.dragon = song({ title: 'Dragon over the fjord (Amiga quest)', step: 5, loop: 6, kit: 'PFAho', vol: [15, 11, 12],
  roots: [['B2']],
  inst: [pulse('Rider', 46, 22, 5, { q: [1, 12, 10, 12, 14], p: { click: 1, vib: 110, delay: 12 } }), adsr('Horn call', 3, 10, 10, 10, 14, { wave: 'buzz' }), adsr('Ice harp', 0, 14, 2, 10, 12)],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Hoof bass', { saw: .6, sq: .3, top: 800, fall: 16, damp: .35, bend: 0, decay: 6, gain: 1.6, frames: 6 }), bass('Deep water', { saw: .5, sq: 0, sine: .6, top: 420, fall: 8, damp: .7, bend: 0, decay: 2.5, gain: 1.4, frames: 20 }), snare({ frames: 6, gain: 1.9 })],
  bass: { ...cut('g', swell6(BM, GM, DM, AM, BM, GM, AM, BM)), ...cut('a', ride(BM, GM, DM, AM, BM, GM, AM, BM)), ...cut('b', ride(EM, BM, GM, FS, EM, DM, GM, FS)), ...cut('w', swell6(EM, BM, GM, FS, EM, DM, GM, FS)) },
  lead: { ...cut('m', 'F#5 - - - E5 - D5 - - - C#5 -  B4 - - - D5 - G5 - - - - -  F#5 - - - E5 - D5 - - - A4 -  C#5 - - - D5 - E5 - - - x -  F#5 - - - G5 - A5 - - - F#5 -  B5 - - - A5 - G5 - - - D5 -  E5 - - - F#5 - G5 - E5 - C#5 -  B4 - - - - - - - - - x -', 16),
    ...cut('n', 'G5 - - - - - B5 - - - A5 -  F#5 - - - - - D5 - - - x -  G5 - - - F#5 - D5 - - - B4 -  C#5 - - - F#5 - A#5 - - - x -  G5 - - - - - B5 - - - C#6 -  D6 - - - A5 - F#5 - - - x -  B5 - - - A5 - G5 - - - D5 -  F#5 - - - - - A#5 - - - x -', 17),
    ...cut('i', harp6('B3 F#4 B4 D5', 'B3 G4 B4 D5', 'A3 F#4 A4 D5', 'A3 E4 A4 C#5', 'B3 F#4 B4 D5', 'B3 G4 B4 D5', 'A3 E4 A4 C#5', 'B3 F#4 B4 F#5'), 18) },
  drum: { ...cut('p', 'P - - - - - P - - - - -  P - - - - - P - - P P P '.repeat(4).trim()), ...cut('f', 'h - F F - F P - F F - F  h - F F - F P - F F F F '.repeat(4).trim()), ...cut('x', 'A - - - - - P - F F - F  h - F F - F P - F F - F  h - F F - F P - F F - F  P - F F - F P - P P P P '.repeat(2).trim()) },
  song: [[all24('g', 1, 6), all24('i', 1, 6), '0 0 0 p4 p5 p6', [0]], [all24('a', 1, 6), all24('i', 1, 6), all24('f', 1, 6), [0]], [all24('a', 1, 6), all24('m', 1, 6), all24('x', 1, 6), [0]], [all24('b', 1, 6), all24('n', 1, 6), all24('x', 1, 6), [0]], [all24('a', 1, 6), all24('m', 1, 6), all24('x', 1, 6), [0]], [all24('g', 1, 6), all24('m', 1, 6), all24('p', 1, 6), [0]], [all24('w', 1, 6), all24('n', 1, 6), all24('f', 1, 6), [0]], [all24('a', 1, 6), all24('m', 1, 6), all24('x', 1, 6), [0]]] });

/* 93, C major: the last enemy is gone, the crown is yours. Slow and wide, a choir of strings, a melody that ends an octave higher */
OUT.crown = song({ title: 'Crown for the winner (Amiga victory)', step: 8, loop: 0, kit: 'PFAhoc', vol: [15, 11, 12],
  roots: [['C3', 'G3 C4 E4'], ['F2', 'F3 A3 C4'], ['A2', 'E3 A3 C4'], ['G2', 'G3 B3 D4'], ['E2', 'G3 B3 E4'], ['D2', 'F3 A3 D4']],
  inst: [adsr('Golden horn', 3, 14, 11, 16, 14, { vib: 80, delay: 16 }), pulse('Victory lead', 50, 24, 4, { q: [2, 14, 10, 16, 14], p: { vib: 110, delay: 14 } }), adsr('Fanfare', 1, 8, 10, 8, 14, { wave: 'buzz' }), adsr('Glitter', 0, 12, 0, 6, 11)],
  sounds: [kick({ frames: 8, gain: 1.8, sweep: 170 }), round({ name: 'Throne bass', frames: 7, gain: 1.4, top: 520 }), snare({ frames: 9, gain: 2, noise: .36, noiseFall: 10, decay: 14 }), strings('Hall strings', 27)],
  bass: { s: 'r3 - - - - - - - r3 - - - - - r -', a: 'K - r3 - S - - r K - r - S - r -', b: 'K - r3 - S - r r K r K - S - r r', e: 'K - r3 - S - - r K - S - S S S S', z: 'r3 - - - r3 - - - r3 - - - - - - -' },
  lead: { ...four('a', 16, ['G4 - - - C5 - - - D5 - E5 - - - D5 -', 'C5 - - - A4 - - - F5 - E5 - C5 - x -', 'E5 - - - A5 - - - G5 - E5 - C5 - D5 -', 'D5 - - - - - - - G4 - - - B4 - x -']),
    ...four('b', 17, ['A5 - - - - - G5 - F5 - - - A5 - C6 -', 'B5 - - - - - A5 - G5 - - - - - x -', 'G5 - - - - - E5 - B4 - - - E5 - G5 -', 'A5 - - - - - - - E5 - - - - - x -']),
    ...four('c', 17, ['F5 - - - A5 - - - G5 - F5 - E5 - D5 -', 'D5 - - - G5 - - - B5 - A5 - G5 - x -', 'C6 - - - - - - - G5 - - - E5 - - -', 'C5 - - - - - - - - - - - - x - -']),
    ...four('f', 18, ['G4 - G4 G4 C5 - - - G4 - C5 - E5 - x -', 'A4 - A4 A4 C5 - - - A4 - C5 - F5 - x -', 'E5 - E5 E5 C5 - - - A4 - C5 - E5 - x -', 'D5 - D5 D5 B4 - - - D5 - G5 - - - x -']),
    ...spin('g', 19, '0123210123212321', ['C5 E5 G5 C6', 'C5 F5 A5 C6', 'C5 E5 A5 C6', 'B4 D5 G5 B5']) },
  drum: { p: 'P - - - - - - - P - - - - - P P', f: 'P - F F P - - - P - F F P F F F', a: 'h - h - h - h - h - h - h - o -', x: 'A - - - - - h - h - h - h - o -', t: 'h - h - h - h - P - P - P P P P' },
  song: [['s', 'f1 f2 f3 f4', 'p p p f', [0, 1, 2, 3]], ['s', 'a1 a2 a3 a4', 'p', [0, 1, 2, 3]], ['a a a e', 'a1 a2 a3 a4', 'x a a t', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'x a a t', [1, 3, 4, 2]], ['a a a e', 'g1 g2 g3 g4', 'x a a t', [0, 1, 2, 3]], ['b b b e', 'a1 a2 a3 a4', 'x a a t', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'x a a t', [1, 3, 4, 2]], ['b e a z', 'c1 c2 c3 c4', 'x t x p', [5, 3, 0, 0]]] });


/* ---- more games, all own tunes. The hardbass does the work: it walks, hops, plays the riff, plays chords. No glide in any of them ---- */
/* a bass that walks: four notes a bar on the beat with the kick, the same note again behind it */
const walk = (a, b, c, d, i = 1) => `K ${a}/${i} - ${a}/${i} S ${b}/${i} - ${b}/${i} K ${c}/${i} - ${c}/${i} S ${d}/${i} - ${d}/${i}`, oompah = (a, b, c) => `K - ${b}/1 - S - ${b}/1 - ${a}/1 - ${c}/1 - S - ${b}/1 -`;

/* 150, C major: a small man runs to the right and jumps on everything. The bass walks like a piano player's left hand, and has a solo */
OUT.meadow = song({ title: 'Mushroom meadow (Super Mario style)', step: 5, loop: 4, kit: 'hocbz', vol: [15, 11, 11],
  roots: [['C3'], ['F2'], ['G2'], ['A2'], ['D3']],
  inst: [pulse('Jump lead', 50, 25, 8, { q: [0, 12, 5, 5, 13], p: { click: 1 } }), adsr('Hop', 0, 9, 0, 4, 12), ins('Coin', env([12, 2], [9, 3], [7, 5], [5, 7], [3, 8], [2, 8], [1, 6])), ins('Rag major', KEYS, { mode: 'arp', arp: [0, 4, 7, 12] })],
  sounds: [kick({ frames: 6, gain: 1.8 }), bass('Pipe bass', { saw: .5, sq: .5, top: 900, fall: 18, damp: .4, bend: .3, decay: 7, gain: 1.6, frames: 6 }), snare({ frames: 5 })],
  bass: { o1: oompah('C3', 'G2', 'E3'), o2: oompah('F2', 'C3', 'A2'), o3: oompah('G2', 'D3', 'B2'), o4: oompah('C3', 'G2', 'C3'), w1: walk('C3', 'E3', 'G3', 'E3'), w2: walk('F2', 'A2', 'C3', 'A2'), w3: walk('G2', 'B2', 'D3', 'B2'), w4: 'K C3/1 - C3/1 S G2/1 - G2/1 K C3/1 S - S S S S',
    j1: walk('A2', 'C3', 'E3', 'C3'), j2: walk('D3', 'F#3', 'A3', 'F#3'), s1: 'C3/1 - C3/1 E3/1 - G3/1 - A3/1 - G3/1 - E3/1 - C3/1 S -', s2: 'F2/1 - F2/1 A2/1 - C3/1 - D3/1 - C3/1 - A2/1 - F2/1 S -', s3: 'G2/1 - G2/1 B2/1 - D3/1 - E3/1 - D3/1 - B2/1 - G2/1 S S', s4: 'C3/1 - G2/1 A2/1 - B2/1 C3/1 - K - S - K S S S' },
  lead: { ...four('m', 16, ['C5 - E5 - - G5 - E5 - C5 - D5 - - x -', 'A4 - C5 - - F5 - E5 - C5 - A4 - - x -', 'B4 - D5 - - G5 - F5 - D5 - B4 - C5 D5 -', 'E5 - C5 - - G4 - C5 - - - x - G4 A4 B4']),
    ...four('n', 16, ['A4 - C5 E5 - C5 - A4 - - C5 - E5 - G5 -', 'F#5 - D5 A4 - D5 - F#5 - - A5 - F#5 - D5 -', 'G5 - D5 B4 - D5 - G5 - - F5 - D5 - B4 -', 'C5 - E5 - G5 - C6 - - - x - G4 A4 A#4 B4']),
    ...four('h', 17, ['C5 - G4 C5 - E5 - G4 C5 - E5 - G5 - E5 -', 'A4 - F4 A4 - C5 - F4 A4 - C5 - F5 - C5 -', 'B4 - G4 B4 - D5 - G4 B4 - D5 - G5 - D5 -', 'C5 - G4 C5 - E5 - G5 C5 - - - - - - -']),
    q1: [19, '- - C5 - - - C5 - - - C5 - - C5 C5 -'], q2: [19, '- - F4 - - - F4 - - - F4 - - F4 F4 -'], q3: [19, '- - G4 - - - G4 - - - G4 - - G4 G4 -'],
    c1: [18, '- - - - - - - - - - - - - - G5 C6'], c2: [18, '- - - - - - - - - - - - - - C5 F5'], c3: [18, '- - - - - - - - - - - - - - D5 G5'], c4: [18, 'G4 C5 E5 G5 C6 - - - - - - - - - - -'] },
  drum: { h: '- - h - - - h - - - h - - - h -', a: 'h - o h h - o h h - o h h - o h', b: 'h - o h c - o h h - o h c b o b' },
  song: [['o1 o2 o3 o4', 'h1 h2 h3 h4', 'h', [0, 1, 2, 0]], ['w1 w2 w3 w4', 'm1 m2 m3 m4', 'a', [0, 1, 2, 0]], ['o1 o2 o3 w4', 'm1 m2 m3 m4', 'b', [0, 1, 2, 0]], ['j1 j2 w3 w4', 'n1 n2 n3 n4', 'b', [3, 4, 2, 0]], ['s1 s2 s3 s4', 'c1 c2 c3 c4', 'h h h 0', [0, 1, 2, 0]], ['o1 o2 o3 o4', 'q1 q2 q3 q1', 'a', [0, 1, 2, 0]],
    ['w1 w2 w3 w4', 'm1 m2 m3 m4', 'b', [0, 1, 2, 0]], ['j1 j2 w3 w4', 'n1 n2 n3 n4', 'b', [3, 4, 2, 0]], ['w1 w2 w3 w4', 'h1 h2 h3 h4', 'b', [0, 1, 2, 0]], ['s1 s2 s3 s4', 'm1 m2 m3 m4', 'a', [0, 1, 2, 0]]] });

/* 125, F major: a green dinosaur eats fruit on an island. The bass jumps up at every note like a rubber ball, bongos, a music box, a toy flute */
const boing = (a, b) => `${a}/1 - - ${b}/2 - - ${a}/1 - S - ${b}/2 - ${a}/1 - ${b}/2 -`, bounceK = (a, b) => `K - ${a}/1 ${b}/2 S - ${b}/2 - K ${a}/1 - ${b}/2 S - ${b}/2 -`;
OUT.picnic = song({ title: "Dino picnic (Yoshi's Island style)", step: 6, loop: 4, kit: 'tshmpb', vol: [15, 11, 12],
  roots: [['F2'], ['A#2'], ['C3'], ['D3'], ['G2']],
  inst: [ins('Crayon box', BELL), adsr('Toy flute', 2, 10, 9, 8, 12, { vib: 110, delay: 10 }), pulse('Kazoo', 14, 30, 6, { q: [1, 8, 8, 6, 12], p: { vib: 60, delay: 12 } })],
  sounds: [kick({ frames: 6, gain: 1.4 }), bass('Rubber bass', { saw: .4, sq: .4, sine: .3, top: 700, fall: 12, damp: .4, bend: -.45, bendFall: 28, decay: 6, gain: 1.5, frames: 7 }), bass('Rubber hop', { saw: .4, sq: .4, sine: .2, top: 1200, fall: 18, damp: .35, bend: -.5, bendFall: 40, decay: 9, gain: 1.5, frames: 5 }), snare({ frames: 5, gain: 1.3 })],
  bass: { b1: boing('F2', 'C3'), b2: boing('A#2', 'F3'), b3: boing('C3', 'G3'), b4: boing('F2', 'A3'), k1: bounceK('F2', 'C3'), k2: bounceK('A#2', 'F3'), k3: bounceK('C3', 'G3'), k4: 'K - F2/1 C3/2 S - F2/1 - K S F2/1 S K S S S', d1: bounceK('D3', 'A3'), d2: bounceK('G2', 'D3') },
  lead: { ...four('m', 16, ['C5 - A4 C5 - D5 C5 - A4 - F4 - G4 - A4 -', 'A#4 - D5 F5 - D5 - A#4 C5 - D5 - - - - -', 'C5 - G4 C5 - E5 D5 - C5 - A#4 - G4 - A#4 -', 'A4 - F4 A4 - C5 - F5 - - - - - - - -']),
    ...four('f', 17, ['D5 - - - F5 - A5 - - - G5 - F5 - E5 -', 'D5 - - - A#4 - D5 - G5 - - - - x - -', 'E5 - - - G5 - E5 - C5 - - - D5 - E5 -', 'F5 - - - C5 - A4 - F5 - - - - x - -']),
    ...four('k', 18, ['F4 - A4 x C5 - A4 x F4 G4 A4 - C5 - x -', 'D5 - A#4 x F4 - A#4 x D5 C5 A#4 - F4 - x -', 'E4 - G4 x A#4 - G4 x C5 D5 E5 - G5 - x -', 'F5 - C5 x A4 - C5 x F4 - - x F5 F5 F5 x']) },
  drum: { t: 't - s - t - s - t - s - t - s -', a: 't s h s b s m m t s h s b m m s', b: 't s h m b s m m h m h s b m b m',
    p1: 'F3/p - s - A3/p - s - C4/p - s - A3/p - s -', p2: 'A#3/p - s - D4/p - s - F4/p - s - D4/p - s -', p3: 'C4/p - s - E4/p - s - G4/p - s - E4/p - s -' },
  song: [['b1 b2 b3 b4', '0', 'p1 p2 p3 p1', [0, 1, 2, 0]], ['b1 b2 b3 b4', 'm1 m2 m3 m4', 't', [0, 1, 2, 0]], ['k1 k2 k3 k4', 'm1 m2 m3 m4', 'a', [0, 1, 2, 0]], ['d1 d2 k3 k4', 'f1 f2 f3 f4', 'a', [3, 4, 2, 0]], ['k1 k2 k3 k4', 'k1 k2 k3 k4', 'b', [0, 1, 2, 0]], ['b1 b2 b3 b4', 'm1 m2 m3 m4', 'p1 p2 p3 p1', [0, 1, 2, 0]],
    ['d1 d2 k3 k4', 'f1 f2 f3 f4', 'b', [3, 4, 2, 0]], ['k1 k2 k3 k4', 'k1 k2 k3 k4', 'b', [0, 1, 2, 0]], ['k1 k2 k3 k4', 'm1 m2 m3 m4', 'b', [0, 1, 2, 0]]] });

/* 125 beats, a waltz in G major: under water, bubbles, a big fish sleeps. 16 bars of 12 steps = 12 patterns; . = the note goes on. The strings are chords in the bass samples */
const reef = `D5 . . . B4 . . . G4 . . . B4 . . . D5 . . . G5 . . . F#5 . . . D5 . . . A4 . . . D5 . . . . . . . . . . . E5 . . . C5 . . . G4 . . . C5 . . . E5 . . . G5 . . . A5 . . . F#5 . . . D5 . . . F#5 . . . . . . . . . . .
  B5 . . . G5 . . . D5 . . . E5 . . . G5 . . . B5 . . . C6 . . . A5 . . . E5 . . . A5 . . . . . . . G5 . . . F#5 . . . D5 . . . A4 . . . C5 . . . D5 . . . F#5 . . . G5 . . . . . . . . . . . . . . . . . . . . . . .`.replace(/\./g, '-');
const deep = [['G2', 'B3', 'D4'], ['G2', 'B3', 'D4'], ['D2', 'A3', 'D4'], ['D2', 'F#3', 'A3'], ['C3', 'G3', 'E4'], ['C3', 'G3', 'E4'], ['D2', 'A3', 'F#4'], ['D2', 'F#3', 'A3'], ['G2', 'B3', 'D4'], ['E2', 'G3', 'B3'], ['A2', 'C4', 'E4'], ['A2', 'C4', 'E4'], ['D2', 'A3', 'F#4'], ['D2', 'A3', 'C4'], ['G2', 'B3', 'D4'], ['G2', 'B3', 'D4']];
const ripple = deep.map(([, b, c]) => { const n = C.parseNote, t = [n(b) + 12, n(c) + 12, n(b) + 24].map(C.nname); return `${t[0]} ~ ${t[1]} ~ ${t[2]} ~ ${t[1]} ~ ${t[2]} ~ ${t[1]} ~`; }).join(' ').split(' ').map((q, i, a) => q !== '~' ? q : i < 3 ? '-' : a[i - 3] + '/1').join(' ');   // the echo is written out: here a pattern is not a bar
OUT.reef = song({ title: 'Bubble reef (water level waltz)', step: 6, loop: 0, kit: 'tsrw', vol: [15, 11, 12],
  roots: [['G2']],
  inst: [adsr('Pearl', 3, 18, 8, 20, 12, { vib: 120, delay: 14 }), ins('Bubbles', BELL)],
  sounds: [kick({ frames: 7, gain: 1.5, sweep: 140 }), round({ name: 'Whale bass', frames: 14, gain: 1.7, bend: -.12, bendFall: 20 }), round({ name: 'Coral pluck', frames: 7, gain: 1.7, top: 900, decay: 8 })],
  bass: { ...cut('s', deep.map(([a, b, c]) => `${a}/1 - - - ${b}/2 - - - ${c}/2 - - -`).join(' ')), ...cut('w', deep.map(([a, b, c]) => `K - ${a}/1 - ${b}/2 - K - ${c}/2 - ${b}/2 -`).join(' ')) },
  lead: { ...cut('m', reef, 16), ...cut('b', ripple, 17) },
  drum: { ...cut('d', '- - - - t - - - t - - - '.repeat(4).trim()), ...cut('e', 'r - s - t - s - t - s - '.repeat(4).trim()) },
  song: [[all24('s', 1, 12), all24('b', 1, 12), 'd1 d2 d3 d1 d2 d3 d1 d2 d3 d1 d2 d3', [0]], [all24('s', 1, 12), all24('m', 1, 12), 'd1 d2 d3 d1 d2 d3 d1 d2 d3 d1 d2 d3', [0]], [all24('w', 1, 12), all24('m', 1, 12), 'e1 e2 e3 e1 e2 e3 e1 e2 e3 e1 e2 e3', [0]]] });

/* 150, D minor with a major dominant: a castle over lava, axes swing. An organ, a harpsichord that never rests, a bass in fast rolls */
OUT.lava = song({ title: 'Lava castle (platform boss style)', step: 5, loop: 4, kit: 'hocl', vol: [15, 11, 13],
  roots: [['D2'], ['A#2'], ['A2'], ['G2']],
  inst: [pulse('Pipe organ', 50, 38, 3, { q: [1, 10, 10, 8, 13], p: { vib: 40, delay: 18 } }), adsr('Cembalo', 0, 11, 0, 5, 12, { wave: 'buzz' }), ins('Dim stab', KEYS, { mode: 'arp', arp: [0, 3, 6, 9] })],
  sounds: [kick({ frames: 6, gain: 2.2 }), bass('Lava bass', { saw: .9, sq: .1, top: 1000, fall: 16, damp: .2, bend: 0, decay: 6, gain: 1.8, frames: 6 }), bass('Lava roll', { saw: .9, sq: .1, top: 1600, fall: 26, damp: .2, bend: 0, decay: 14, gain: 1.8, frames: 4 }), snare({ frames: 6, gain: 2 })],
  bass: { p: 'r - - - r2 r2 r - r - - - r2 r2 r2 r2', a: 'K r2 r2 r2 S r2 r2 r2 K r2 r2 r2 S r2 r2 r2', b: 'K r2 r2 K S r2 K r2 r2 K r2 K S r2 r2 S', e: 'K r2 r2 r2 S r2 r2 r2 K S K S S S S S' },
  lead: { ...four('c', 17, ['D5 A4 F4 A4 D5 A4 F5 D5 E5 C#5 A4 C#5 D5 - A4 -', 'D5 A#4 F4 A#4 D5 F5 A#5 F5 G5 F5 D5 F5 A#4 - D5 -', 'C#5 A4 E4 A4 C#5 E5 G5 E5 A5 G5 E5 C#5 A4 - E5 -', 'D5 A4 F4 A4 D5 F5 A5 F5 G5 E5 C#5 E5 D5 - - -']),
    ...four('o', 16, ['D4 - - - A4 - - - G#4 - A4 - - - x -', 'A#4 - - - D5 - - - F5 - D5 - - - x -', 'A4 - - - C#5 - - - E5 - G5 - F5 - E5 -', 'F5 - - - E5 - - - D5 - - - - - x -']),
    ...four('u', 16, ['A5 - F5 - D5 - F5 - A5 - - - G5 - F5 -', 'A#5 - G5 - D5 - G5 - A#5 - - - A5 - G5 -', 'A5 - E5 - C#5 - E5 - G5 - - - F5 - E5 -', 'F5 - D5 - A4 - D5 - D5 - - - - - x -']),
    z1: [18, 'D4 - - D4 - - D4 - F4 - - F4 - - F4 -'], z2: [18, 'G#4 - - G#4 - - G#4 - B4 - B4 - B4 B4 B4 -'] },
  drum: { l: 'l - - - - - - - l - - - l - l -', a: 'h h o h c h o h h h o h c h o h', b: 'h h o h c h l h h l o h c l l l' },
  song: [['p', 'o1 o2 o3 o4', 'l', [0, 1, 2, 0]], ['a a a e', 'c1 c2 c3 c4', 'a', [0, 1, 2, 0]], ['a a a e', 'o1 o2 o3 o4', 'a', [0, 1, 2, 0]], ['b b b e', 'c1 c2 c3 c4', 'b', [0, 1, 2, 0]], ['p p p e', 'z1 z1 z2 z2', 'l l l b', [0, 0, 2, 2]], ['a a a e', 'u1 u2 u3 u4', 'a', [0, 3, 2, 0]], ['b b b e', 'c1 c2 c3 c4', 'b', [0, 1, 2, 0]], ['b b b e', 'u1 u2 u3 u4', 'b', [0, 3, 2, 0]], ['a a a e', 'o1 o2 o3 o4', 'b', [0, 1, 2, 0]]] });

/* 187, E minor: one plane against a fleet. The bass gallops, a trumpet call, toms like flak */
OUT.squadron = song({ title: 'Squadron at dawn (vertical shooter)', step: 4, loop: 4, kit: 'hocmr', vol: [15, 11, 12],
  roots: [['E2'], ['C3'], ['D3'], ['B2'], ['A2']],
  inst: [pulse('Ace lead', 30, 50, 7, { q: [0, 14, 9, 8, 14], p: { click: 1, vib: 90, delay: 12 } }), adsr('Bugle', 1, 10, 9, 6, 13, { wave: 'buzz' }), ins('Minor wing', KEYS, { mode: 'arp', arp: [0, 3, 7, 12] }), ins('Major wing', KEYS, { mode: 'arp', arp: [0, 4, 7, 12] })],
  sounds: [kick({ frames: 6, gain: 2.3, decay: 11 }), bass('Rotor bass', { saw: .8, sq: .3, top: 900, fall: 18, damp: .25, bend: 0, decay: 8, gain: 1.9, frames: 5 }), bass('Rotor open', { saw: .8, sq: .3, top: 1700, fall: 14, damp: .2, bend: 0, decay: 6, gain: 1.9, frames: 6 }), snare({ frames: 6, gain: 2 })],
  bass: { p: 'r - r r r - r r r - r r r - r r', a: 'K - r r K - r r K - r r K - r r', b: 'K - r2 r S - r2 r K - r2 r S - r2 r', c: 'K r r K r r S r r K r K S r2 r2 r2', e: 'K - r2 r S - r2 r K K S K S S S S' },
  lead: { ...four('f', 17, ['E4 - E4 E4 G4 - B4 - E5 - - - B4 - G4 -', 'E4 - E4 E4 G4 - C5 - E5 - - - C5 - G4 -', 'F#4 - F#4 F#4 A4 - D5 - F#5 - - - D5 - A4 -', 'D#4 - D#4 D#4 F#4 - B4 - D#5 - F#5 - B4 - x -']),
    ...four('m', 16, ['E5 - - B4 - - E5 - F#5 - G5 - F#5 - E5 -', 'E5 - - C5 - - E5 - G5 - - - F#5 - E5 -', 'F#5 - - D5 - - F#5 - A5 - - - G5 - F#5 -', 'D#5 - - F#5 - - B5 - - - A5 - F#5 - x -']),
    ...four('n', 16, ['C5 - C5 E5 - A5 - - G5 - E5 - C5 - D5 -', 'E5 - E5 G5 - B5 - - G5 - E5 - G5 - A5 -', 'F#5 - F#5 A5 - B5 - - A5 - F#5 - D5 - F#5 -', 'G5 - - - - - E5 - B4 - - - - - x -']),
    q1: [18, 'E4 - - E4 - - E4 - E4 - - E4 - - E4 -'], q2: [19, 'C4 - - C4 - - C4 - C4 - - C4 - - C4 -'], q3: [19, 'D4 - - D4 - - D4 - D4 - - D4 - - D4 -'], q4: [19, 'B3 - - B3 - - B3 - B3 - - B3 - B3 B3 B3'] },
  drum: { h: '- - h - - - h - - - h - - - h -', a: 'h - o h c - o h h - o h c - o h', b: 'r - h h c - h m m - h h c m m m' },
  song: [['p', 'f1 f2 f3 f4', '0 0 h h', [0, 1, 2, 3]], ['a a a e', 'f1 f2 f3 f4', 'a', [0, 1, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'a', [0, 1, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'b', [0, 1, 2, 3]], ['c c c e', 'n1 n2 n3 n4', 'b', [4, 1, 2, 0]], ['p', 'q1 q2 q3 q4', 'h', [0, 1, 2, 3]], ['a a a e', 'f1 f2 f3 f4', 'a', [0, 1, 2, 3]], ['c c c e', 'm1 m2 m3 m4', 'b', [0, 1, 2, 3]], ['c c c e', 'n1 n2 n3 n4', 'b', [4, 1, 2, 0]], ['b b b e', 'm1 m2 m3 m4', 'a', [0, 1, 2, 3]]] });

/* 249, A minor: more bullets than background. Runs without a break, long notes above them, the hardest kick */
OUT.curtain = song({ title: 'Bullet curtain (bullet hell style)', step: 3, loop: 8, kit: 'hocr', vol: [15, 11, 12],
  roots: [['A2'], ['F2'], ['G2'], ['E2'], ['D2']],
  inst: [pulse('Danmaku', 50, 20, 14, { q: [0, 9, 4, 4, 13], p: {} }), adsr('Shrine', 2, 20, 9, 14, 14, { vib: 110, delay: 16 }), ins('Spell', env([12, 2], [9, 3], [7, 4], [5, 5], [3, 6], [1, 4]), { mode: 'arp', arp: [0, 7, 12, 19] })],
  sounds: [kick({ frames: 7, gain: 2.8, decay: 12 }), bass('Offbeat donk', { top: 1300, fall: 14, damp: .25, gain: 2, bend: .5, frames: 7 }), snare({ frames: 6, gain: 2.2 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r -', b: 'K - r - K - r r K - r - K r r r', s: 'K - r - S - r - K - r K S - r -', e: 'K - r - K - r - K - K - S S S S' },
  lead: { ...four('d', 16, ['A4 C5 E5 A5 E5 C5 B4 C5 A4 C5 E5 A5 B5 A5 G#5 E5', 'A4 C5 F5 A5 F5 C5 G4 A4 F4 A4 C5 F5 G5 F5 E5 C5', 'G4 B4 D5 G5 D5 B4 A4 B4 G4 B4 D5 G5 A5 G5 F5 D5', 'E4 G#4 B4 E5 G#5 E5 B4 G#4 E5 D5 B4 G#4 E4 F4 G#4 B4']),
    ...four('l', 17, ['E5 - - - - - - - A5 - - - - - B5 -', 'C6 - - - - - B5 - A5 - - - F5 - - -', 'G5 - - - - - - - D5 - - - G5 - A5 -', 'B5 - - - - - - - G#5 - - - E5 - x -']),
    ...four('v', 17, ['D5 - - - - - E5 - F5 - - - A5 - - -', 'G5 - - - - - F5 - D5 - - - B4 - - -', 'C5 - - - - - D5 - E5 - - - A5 - - -', 'G#5 - - - - - - - E5 - - - - - x -']),
    q1: [18, 'A3 - - A3 - - A3 - - A3 - - A3 - A3 -'], q2: [18, 'F3 - - F3 - - F3 - - F3 - - F3 - F3 -'], q3: [18, 'G3 - - G3 - - G3 - - G3 - - G3 - G3 -'], q4: [18, 'E3 - - E3 - - E3 - - E3 - - E3 E3 E3 E3'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o - c - o - h - o - c - o h', r: 'r - o - c - o - r - o - c - o c' },
  song: [['k', 'q1 q2 q3 q4', '0'], ['k k k e', 'q1 q2 q3 q4', 'h'], ['a a a e', 'd1 d2 d3 d4', 'h', [0, 1, 2, 3]], ['b b b e', 'd1 d2 d3 d4', 'a', [0, 1, 2, 3]], ['a', 'l1 l2 l3 l4', 'a', [0, 1, 2, 3]], ['s s s e', 'l1 l2 l3 l4', 'r', [0, 1, 2, 3]], ['a', 'v1 v2 v3 v4', 'a', [4, 2, 0, 3]], ['b b b e', 'v1 v2 v3 v4', 'r', [4, 2, 0, 3]], ['0', 'q1 q2 q3 q4', '0', [0, 1, 2, 3]], ['k k k e', 'd1 d2 d3 d4', 'h', [0, 1, 2, 3]], ['s s s e', 'l1 l2 l3 l4', 'r', [0, 1, 2, 3]], ['s s s e', 'd1 d2 d3 d4', 'r', [0, 1, 2, 3]], ['b b b e', 'v1 v2 v3 v4', 'r', [4, 2, 0, 3]]].map(q => q[3] ? q : [...q, [0, 1, 2, 3]]) });

/* 125, E with a flat second and a flat fifth: a base on Mars, wrong doors opened. The bass is the guitar and plays the riff; the lead only comes in between */
const chug = 'E2/2', riff = (...a) => a.map(q => q === '.' ? chug : q === '-' || q === 'K' || q === 'S' ? q : q + '/1').join(' ');
OUT.hangar = song({ title: 'Hangar of teeth (90s ego shooter)', step: 6, loop: 4, kit: 'hoclr', vol: [15, 10, 13],
  roots: [['E2']],
  inst: [pulse('Shotgun solo', 18, 50, 9, { q: [0, 12, 9, 8, 13], p: { click: 2, vib: 140, delay: 9 } }), ins('Fifth', KEYS, { mode: 'arp', arp: [0, 7, 12, 7], wave: 'buzz' }), adsr('Alarm', 0, 6, 9, 4, 11)],
  sounds: [kick({ frames: 6, gain: 2.4 }), bass('Chain saw', { saw: 1, sq: .3, duty: .3, top: 1500, fall: 9, damp: .16, bend: 0, decay: 3, gain: 2.6, frames: 8 }), bass('Palm mute', { saw: 1, sq: .3, duty: .3, top: 500, fall: 24, damp: .3, bend: 0, decay: 13, gain: 2.2, frames: 5 }), snare({ frames: 6, gain: 2.4 })],
  bass: { x1: riff('E2', '.', '.', 'G2', '-', '.', '.', 'A#2', '-', 'A2', '-', '.', 'G2', '-', 'F2', '-'), x2: riff('E2', '.', '.', 'G2', '-', '.', '.', 'B2', '-', 'A#2', '-', '.', 'D3', '-', 'B2', '-'),
    y1: riff('K', '.', '.', 'G2', 'S', '.', '.', 'A#2', 'K', 'A2', '-', 'K', 'S', '-', 'F2', '-'), y2: riff('K', '.', '.', 'G2', 'S', '.', '.', 'B2', 'K', 'A#2', '-', 'K', 'S', '-', 'S', 'S'),
    z1: riff('K', 'E2', '-', '-', '-', '-', 'F2', '-', 'S', 'E2', '-', '-', '-', 'K', 'G2', '-'), z2: riff('K', 'A#2', '-', '-', '-', '-', 'A2', '-', 'S', 'F2', '-', '-', 'K', 'K', 'S', 'S'),
    t: riff('K', '.', '.', '.', 'S', '.', '.', '.', 'K', '.', 'K', '.', 'S', '.', '.', '.'), u: riff('K', '.', 'K', '.', 'S', '.', 'K', '.', 'K', 'S', 'K', 'S', 'S', 'S', 'S', 'S') },
  lead: { ...four('s', 16, ['E5 - - - G5 - E5 - D5 - B4 - - - x -', 'E5 - - - G5 - A#5 - A5 - G5 - - - x -', 'B5 - A#5 - G5 - E5 - G5 - F5 - E5 - x -', 'D5 E5 G5 - D5 E5 G5 - B5 - - - - - x -']),
    f1: [17, 'E4 - - - - - - - - - - - - - - -'], f2: [17, 'A#4 - - - - - - - F4 - - - - - - -'], f3: [17, 'E4 - - E4 - - E4 - G4 - - G4 - - F4 -'], f4: [17, 'E4 - - E4 - - E4 - A#4 - - A4 - - F4 -'],
    a1: [18, 'E5 - A#4 - E5 - A#4 - E5 - A#4 - E5 - A#4 -'], a2: [18, 'F5 - B4 - F5 - B4 - F5 - B4 - F5 - x -'] },
  drum: { l: 'l - - - - - - - l - - - - - - -', a: 'h - h - c - h - h - h - c - h h', b: 'r - h - c - h r - h r - c - o c' },
  song: [['x1 x2', '0', 'l'], ['y1 y2', '0', 'a'], ['y1 y2', 'f1 0 f1 f2', 'a'], ['y1 y2', 's1 s2 s3 s4', 'b'], ['z1 z2', 'f1 f2', 'a'], ['t t t u', 'a1 a1 a2 a2', 'b'], ['y1 y2', 's1 s2 s3 s4', 'b'], ['x1 x2', '0', 'l'], ['z1 z2', 's1 s2 s3 s4', 'a'], ['t t t u', 'f3 f4 f3 f4', 'b']] });

/* 150, D major with sevenths: a blue animal is late for something. Slap bass in octaves, piano chords in the samples */
const slap = (a, b, c) => `K ${a}/1 - ${b}/2 S ${a}/1 ${b}/2 - K - ${a}/1 ${b}/2 S - ${c}/1 ${b}/2`;
OUT.loops = song({ title: 'Loops and rings (fast hedgehog style)', step: 5, loop: 4, kit: 'hocbr', vol: [15, 11, 12],
  roots: [['G2', 'B3 D4 F#4'], ['F#2', 'A3 C#4 E4'], ['B2', 'A3 D4 F#4'], ['A2', 'G3 C#4 E4'], ['E2', 'G3 B3 D4']],
  inst: [pulse('Ring lead', 50, 30, 9, { q: [0, 12, 8, 7, 13], p: { click: 1, vib: 80, delay: 12 } }), adsr('Spin', 0, 8, 0, 4, 12), adsr('Zone brass', 1, 9, 8, 6, 13, { wave: 'buzz' })],
  sounds: [kick({ frames: 6, gain: 1.8 }), bass('Slap thumb', { saw: .7, sq: .3, top: 1100, fall: 18, damp: .3, bend: .1, decay: 7, gain: 1.6, frames: 6 }), bass('Slap pop', { saw: .9, sq: .2, top: 2600, fall: 30, damp: .25, bend: .5, bendFall: 120, decay: 12, gain: 1.7, frames: 4 }), { ...SOFT[2], name: 'Zone piano', frames: 10, padLevel: 1.2, top: 900, attack: 1000 }, snare({ frames: 6 })],
  bass: { p: 'r3 - - r3 - - r3 - - - r3 - - - - -', a1: slap('G2', 'G3', 'A2'), a2: slap('F#2', 'F#3', 'A2'), a3: slap('B2', 'B3', 'A2'), a4: slap('A2', 'A3', 'C#3'), a5: slap('E2', 'E3', 'G2'), c: 'K - r3 - S - - r3 K - - r3 S - r -', e: 'K - r3 - S - - r3 K - S S K S S S' },
  lead: { ...four('m', 16, ['D5 - F#5 - - D5 - B4 - - D5 - E5 F#5 - -', 'E5 - C#5 - - A4 - C#5 - - E5 - C#5 - x -', 'D5 - F#5 - - A5 - F#5 - - D5 - E5 D5 - -', 'C#5 - E5 - - G5 - E5 - - C#5 - A4 - x -']),
    ...four('n', 18, ['G4 - B4 D5 - - G5 - F#5 - D5 - B4 - x -', 'B4 - D5 F#5 - - A5 - F#5 - E5 - D5 - x -', 'G4 - B4 D5 - - G5 - B5 - G5 - E5 - x -', 'A4 - C#5 E5 - - G5 - E5 - C#5 - A4 - x -']),
    ...four('r', 17, ['G4 B4 D5 F#5 D5 B4 G4 B4 D5 F#5 G5 F#5 D5 B4 A4 B4', 'F#4 A4 C#5 E5 C#5 A4 F#4 A4 C#5 E5 F#5 E5 C#5 A4 F#4 A4', 'F#4 B4 D5 F#5 D5 B4 A4 B4 D5 F#5 A5 F#5 D5 B4 A4 B4', 'G4 A4 C#5 E5 C#5 A4 G4 A4 C#5 E5 G5 E5 C#5 B4 A4 C#5']) },
  drum: { h: 'h - h - h - h - h - h - h - o -', a: 'h - h h c - h h h - h h c - o h', b: 'h h h b c h h b h b h h c b o h' },
  song: [['p', 'r1 r2 r3 r4', '0 0 h h', [0, 1, 2, 3]], ['c c c e', 'r1 r2 r3 r4', 'a', [0, 1, 2, 3]], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'a', [0, 1, 2, 3]], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'b', [0, 1, 2, 3]], ['a1 a3 a5 a4', 'n1 n2 n3 n4', 'b', [0, 2, 4, 3]], ['c c c e', 'n1 n2 n3 n4', 'a', [0, 2, 4, 3]], ['a1 a2 a3 a4', '0', 'b', [0, 1, 2, 3]],
    ['a1 a2 a3 e', 'r1 r2 r3 r4', 'b', [0, 1, 2, 3]], ['c c c e', 'm1 m2 m3 m4', 'a', [0, 1, 2, 3]], ['a1 a3 a5 a4', 'n1 n2 n3 n4', 'b', [0, 2, 4, 3]]] });

{ const d = OUT.loops.drums, i = d.findIndex(q => q.name === 'Cowbell'); d[i] = { ...d[i], data: d[i].data.map(([f, v]) => [f === 9 ? 8 : 12, v]) }; }   // the cowbell a tone higher: D and A

/* 107, C minor: two fighters bow, the crowd shouts. A breakbeat, orchestra hits as chords in the samples, a wood flute that is cut short */
OUT.fists = song({ title: 'Fists of jade (fighting game style)', step: 7, loop: 4, kit: 'hocmr', vol: [15, 11, 13],
  roots: [['C2', 'G3 C4 D#4'], ['G#2', 'G#3 C4 D#4'], ['A#2', 'F3 A#3 D4'], ['G2', 'G3 B3 D4'], ['F2', 'G#3 C4 F4']],
  inst: [pulse('Jade reed', 40, 22, 4, { q: [1, 12, 9, 6, 13], p: { click: 1, vib: 130, delay: 10 } }), adsr('Shamisen', 0, 13, 0, 6, 13), adsr('Dragon', 2, 14, 9, 10, 14, { wave: 'buzz' })],
  sounds: [kick({ frames: 6, gain: 2 }), bass('Dojo bass', { saw: .7, sq: .3, top: 900, fall: 12, damp: .22, bend: 0, decay: 4.5, gain: 1.8, frames: 8 }), { ...SOFT[2], name: 'Orchestra hit', frames: 9, padLevel: 1.5, pad: 'chop', saw: .9, top: 1300, attack: 1000, gain: 1.7 }, snare({ frames: 6, gain: 2.1 })],
  bass: { p: 'r2 - - - - - r2 - - - r2 - - - - -', a: 'K - r K S - r S - S K r S - r -', b: 'K - r2 K S r r S K S K r S - r2 S', c: 'r2 - r r S - r K r2 - r S K - S r', e: 'r2 - r2 - S - K S K S S K S S S S' },
  lead: { ...four('s', 17, ['C5 - D#5 G5 - D#5 C5 - A#4 - C5 - D#5 - C5 -', 'C5 - D#5 G#5 - G5 D#5 - C5 - D#5 - F5 - D#5 -', 'D5 - F5 A#5 - F5 D5 - C5 - D5 - F5 - D5 -', 'D5 - G5 B5 - G5 F5 - D5 - B4 - G4 - - -']),
    ...four('m', 16, ['G5 - - F5 D#5 - C5 - - - - x C5 D#5 F5 -', 'G#5 - - G5 F5 - D#5 - - - - x C5 D#5 G5 -', 'F5 - - D#5 D5 - A#4 - - - - x D5 F5 A#5 -', 'G5 - - F5 D5 - B4 - - - G4 - B4 - x -']),
    ...four('d', 18, ['C4 - - - G4 - C5 - D#5 - - - D5 - x -', 'G#4 - - - C5 - F5 - G5 - G#5 - G5 - x -', 'A#4 - - - D5 - F5 - A#5 - - - G#5 - x -', 'G4 - - - B4 - D5 - F5 - D5 - B4 - x -']) },
  drum: { l: 'm - - - - - m - - - m - - - m m', a: 'h - h h c h h - h h - h c - o -', b: 'r h h h c h h r h h r h c m m m' },
  song: [['p', '0', 'l', [0, 1, 2, 3]], ['a a a e', 's1 s2 s3 s4', 'a', [0, 1, 2, 3]], ['a a a e', 'm1 m2 m3 m4', 'a', [0, 1, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'b', [0, 1, 2, 3]], ['c c c e', 'd1 d2 d3 d4', 'a', [0, 4, 2, 3]], ['p', 's1 s2 s3 s4', 'l', [0, 1, 2, 3]], ['b b b e', 'd1 d2 d3 d4', 'b', [0, 4, 2, 3]], ['c c c e', 'm1 m2 m3 m4', 'b', [0, 1, 2, 3]]] });


/* 150, A minor: a crowd in a gym shouts hey, oh and yeah. The voices are samples on channel 4 like the kick, so they take the place of a donk; "Hey!" has the kick mixed in */
const shout = (name, word, frames, o = {}) => ({ name, type: 'sample', data: V[word](), start: 0, frames, speed: 1, bright: .5, gain: 2, kick: 0, ...o });
OUT.shout = song({ title: 'Hey oh yeah (voice samples)', step: 5, loop: 4, kit: 'hocr', vol: [15, 11, 12],
  roots: [['A2'], ['F2'], ['C3'], ['G2']],
  inst: [pulse('Gym lead', 50, 28, 8, { q: [0, 12, 8, 7, 13], p: { click: 1, vib: 80, delay: 12 } }), adsr('Whistle brass', 0, 9, 7, 5, 13, { wave: 'buzz' })],
  sounds: [kick({ frames: 7, gain: 2.3 }), bass('Donk', { top: 900, fall: 13, damp: .28, gain: 1.8, frames: 8 }), snare({ frames: 6, gain: 2 }), shout('Hey', 'Hey', 12), shout('Oh', 'Oh', 17), shout('Yeah', 'Yeah', 20), shout('Hey!', 'Hey', 10, { kick: .9 })],
  bass: { i: 'Hey! - - - K - - - K - - - K - - -', j: 'Hey! - - - K - - - K - - - Oh - - -', a: 'K - r - K - r - K - r - K - r r', h: 'K - r - Hey - - r K - r - Hey - - r', o: 'K - r r K - r - Oh - - - K - r r', y: 'K - r - K - r - Yeah - - - S S S S',
    v: 'Hey - - - - - - - Oh - - - - - - -', w: 'Hey - - Hey - - Hey - Oh - - - - - - -', z: 'Hey - - Hey - - Oh - - - Yeah - - - S S', g: 'Hey! - r - Hey! - r - Hey! - r - Hey! - r r', f: 'Hey! - r - Hey! - r - Oh - - - Yeah - - -' },
  lead: { ...four('m', 16, ['A4 - C5 E5 - E5 - D5 - C5 - D5 E5 - x -', 'C5 - A4 C5 - F5 - E5 - C5 - A4 C5 - x -', 'G4 - C5 E5 - G5 - E5 - D5 - C5 E5 - x -', 'D5 - B4 D5 - G5 - F5 x - - - - - - -']),
    ...four('n', 17, ['E5 - - E5 x - - - E5 - D5 C5 x - - -', 'F5 - - F5 x - - - F5 - E5 C5 x - - -', 'G5 - - G5 x - - - G5 - E5 D5 x - - -', 'D5 - G5 - B5 - A5 - x - - - - - - -']),
    ...four('u', 16, ['A5 - - - G5 - E5 - C5 - D5 - E5 - x -', 'F5 - - - E5 - C5 - A4 - C5 - F5 - x -', 'E5 - - - G5 - E5 - C5 - E5 - G5 - x -', 'D5 - G5 - B5 - A5 - x - - - - - - -']),
    q1: [9, 'A4 - - A4 - - A4 - - A4 - - A4 - A4 -'], q2: [10, 'F4 - - F4 - - F4 - - F4 - - F4 - F4 -'], q3: [10, 'C5 - - C5 - - C5 - - C5 - - C5 - C5 -'], q4: [10, 'G4 - - G4 - - G4 - - G4 - - G4 - G4 -'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', r: 'r - o h c - o h r - o h c c o c', c: 'c - - - c - - - c - - - c - - -' },
  song: [['i i i j', '0', '0 0 h h'], ['i i i y', 'q1 q2 q3 q4', 'h'], ['a a a y', 'm1 m2 m3 m4', 'a'], ['a a o y', 'm1 m2 m3 m4', 'a'], ['h h h y', 'n1 n2 n3 n4', 'r'], ['h h h y', 'n1 n2 n3 n4', 'r'], ['v v w z', '0', 'c'], ['v v w z', 'q1 q2 q3 q4', 'c'], ['a a o y', 'u1 u2 u3 u4', 'a'], ['g g g f', 'u1 u2 u3 u4', 'r'], ['h h h y', 'n1 n2 n3 n4', 'r'], ['g g g f', 'm1 m2 m3 m4', 'r']] });

/* ---- hard trance of the early nineties, own tunes: pads that pump with the kick, rolling basses, arpeggios in 16ths, a gated lead, a break without a beat and a snare roll. No glide ---- */
/* weave: chords as arpeggios, a digit = a note of the chord. gate: long notes chopped into eighths, with one 16th at the end of every half bar */
const weave = (chords, ix) => chords.map(c => { const a = c.split(' '); return [...ix].map(i => /\d/.test(i) ? a[+i] : i).join(' '); });
const gate = t => { let c = null; return t.split(' ').map((q, i) => { if (q === 'x') { c = null; return q; } if (q !== '-') c = q; return c && (i % 2 === 0 || i % 8 === 7 || q !== '-') ? c : '-'; }).join(' '); };
const pump = (name, o = {}) => bass(name, { rhythm: 'three', pad: 'chop', padLevel: .9, detune: .005, top: 700, fall: 16, damp: .4, bend: 0, decay: 5, gain: 1.6, ...o }), sky = (name, frames, o = {}) => ({ ...SOFT[2], name, frames, padLevel: 1.1, detune: .005, ...o });
const ROLL = 'K r - - K r - - K r - - K r - -', PADS = 'r3 - - - - - r3 - - - - - r3 - - -', RISE = 'K - - - K - - - K - K - K - K -', SNARES = 'S - S - S - S - S S S S S S S S';

/* 150, A minor: ten, nine, eight. The pads breathe between the kicks, the arpeggio climbs, after the break the lead lifts off */
OUT.launch = song({ title: 'Launch window (hard trance)', step: 5, loop: 8, kit: 'hocrw', vol: [15, 11, 12],
  roots: [['A2', 'C4 E4 A4'], ['F2', 'C4 F4 A4'], ['G2', 'B3 D4 G4'], ['E2', 'B3 E4 G4']],
  inst: [adsr('Countdown', 0, 10, 0, 6, 12), pulse('Lift-off', 50, 30, 5, { q: [1, 16, 9, 10, 13], p: { vib: 100, delay: 14 } }), adsr('Gate', 0, 6, 3, 3, 13)],
  sounds: [kick({ frames: 8, gain: 2.5, decay: 10 }), pump('Pump'), bass('Thruster', { top: 1100, fall: 18, damp: .28, bend: .2, decay: 7, gain: 1.8, frames: 6 }), sky('Stratosphere', 28), snare({ frames: 5 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: ROLL, b: 'K r - - K r - - K r - - K r2 r2 r2', c: 'K r2 r2 r2 K r2 r2 r2 K r2 r2 r2 K r2 r2 r2', e: 'K r - - K r - - K r2 K r2 S S S S', p: PADS, u: RISE, s: SNARES },
  lead: { ...four('w', 16, weave(['A4 C5 E5 A5', 'A4 C5 F5 A5', 'G4 B4 D5 G5', 'G4 B4 E5 G5'], '0213021302132313')), ...four('v', 16, weave(['A4 C5 E5 A5', 'A4 C5 F5 A5', 'G4 B4 D5 G5', 'G4 B4 E5 G5'], '0~1~2~3~2~1~2~1~')), ...four('t', 16, weave(['E5 A5 C6 E6', 'F5 A5 C6 F6', 'D5 G5 B5 D6', 'E5 G5 B5 E6'], '3210321032103210')),
    ...four('m', 17, ['E5 - - - - - A5 - - - G5 - E5 - - -', 'F5 - - - - - C5 - - - D5 - F5 - - -', 'D5 - - - - - G5 - - - A5 - B5 - - -', 'B5 - - - G5 - - - E5 - - - - - x -']), ...four('n', 17, ['A5 - - - - - E5 - C5 - - - E5 - A5 -', 'C6 - - - - - A5 - F5 - - - A5 - C6 -', 'B5 - - - - - G5 - D5 - - - G5 - A5 -', 'G5 - - - - - E5 - B4 - - - - - x -']),
    ...four('g', 18, ['A5 - - - - - E5 - C5 - - - E5 - A5 -', 'C6 - - - - - A5 - F5 - - - A5 - C6 -', 'B5 - - - - - G5 - D5 - - - G5 - A5 -', 'G5 - - - - - E5 - B4 - - - - - - -'].map(gate)) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h o h c h o h h h o h c h o h', r: 'r - o h c - o h r - o h c h o c', w: 'w - - - - - - - - - - - - - - -', x: 'h - - - h - - - h - h - h h h h' },
  song: [['k', '0', '0 0 h h'], ['k', 'w1 w2 w3 w4', 'h'], ['a a a b', 'w1 w2 w3 w4', 'h'], ['a a a e', 'w1 w2 w3 w4', 'a'], ['a a a b', 'm1 m2 m3 m4', 'a'], ['a a a e', 'n1 n2 n3 n4', 'a'], ['p', 'v1 v2 v3 v4', 'w 0'], ['p', 'm1 m2 m3 m4', 'w 0'], ['u u s s', 't1 t2 t3 t4', '0 0 x x'], ['c c c e', 'g1 g2 g3 g4', 'r'], ['c c c e', 'g1 g2 g3 g4', 'r'], ['a a a b', 'n1 n2 n3 n4', 'r'], ['c c c e', 't1 t2 t3 t4', 'r'], ['a a a e', 'w1 w2 w3 w4', 'a']] });

/* 125, D minor: a plane above the clouds, the sun comes up. A plucked motif that echoes itself, a slow lead, soft pads with the bass between the kicks */
OUT.clouds = song({ title: 'Above the clouds (dream trance)', step: 6, loop: 8, kit: 'hocrw', vol: [15, 11, 11],
  roots: [['D2', 'F3 A3 D4'], ['A#2', 'F3 A#3 D4'], ['F2', 'F3 A3 C4'], ['C3', 'G3 C4 E4']],
  inst: [ins('Sun glint', KEYS), adsr('Tailwind', 4, 20, 9, 18, 13, { vib: 110, delay: 16 }), pulse('Horizon', 50, 32, 4, { q: [0, 14, 8, 8, 13], p: { vib: 80, delay: 14 } })],
  sounds: [kick({ frames: 8, gain: 1.9 }), pump('Cloud pump', { padLevel: 1, top: 500, gain: 1.4 }), round({ name: 'Cruise bass', frames: 8, gain: 1.6 }), sky('Cloud layer', 30), snare({ frames: 5, gain: 1.4 })],
  bass: { p: PADS, k: 'K - - - K - - - K - - - K - - -', a: ROLL, b: 'K - r2 - K - r2 - K - r2 - K - r2 r2', e: 'K r - - K r - - K - r2 - S S S S', u: RISE, s: SNARES },
  lead: { ...four('q', 16, ['D5 ~ A4 ~ F5 ~ E5 ~ D5 ~ A4 ~ C5 ~ D5 ~', 'D5 ~ A#4 ~ F5 ~ D5 ~ C5 ~ A#4 ~ D5 ~ F5 ~', 'C5 ~ A4 ~ F5 ~ C5 ~ A5 ~ G5 ~ F5 ~ C5 ~', 'C5 ~ G4 ~ E5 ~ C5 ~ G5 ~ E5 ~ D5 ~ C5 ~']), ...four('w', 16, weave(['D4 F4 A4 D5 F5', 'D4 F4 A#4 D5 F5', 'C4 F4 A4 C5 F5', 'C4 E4 G4 C5 E5'], '0123432101234321')),
    ...four('m', 17, ['A5 - - - - - - - F5 - - - G5 - A5 -', 'F5 - - - - - D5 - - - - - - - x -', 'A5 - - - - - G5 - F5 - - - C5 - F5 -', 'G5 - - - - - E5 - - - - - - - x -']), ...four('n', 17, ['D5 - - - F5 - - - A5 - - - D6 - C6 -', 'A#5 - - - - - A5 - F5 - - - D5 - - -', 'C6 - - - - - A5 - F5 - - - A5 - - -', 'G5 - - - - - - - C5 - - - - - x -']),
    ...four('g', 18, ['D5 - - - F5 - - - A5 - - - D6 - C6 -', 'A#5 - - - - - A5 - F5 - - - D5 - - -', 'C6 - - - - - A5 - F5 - - - A5 - - -', 'G5 - - - - - E5 - C5 - - - E5 - G5 -'].map(gate)) },
  drum: { h: '- - h - - - h - - - h - - - h -', a: 'h - o h c - o - h - o h c - o h', r: 'r - o h c - o h r - o h c h o h', w: 'w - - - - - - - - - - - - - - -', x: 'h - - - h - - - h - h - h h h h' },
  song: [['p', '0', 'w 0'], ['p', 'q1 q2 q3 q4', '0 0 h h'], ['k', 'q1 q2 q3 q4', 'h'], ['a a a e', 'q1 q2 q3 q4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'w1 w2 w3 w4', 'a'], ['p', 'm1 m2 m3 m4', 'w 0'], ['u u s s', 'n1 n2 n3 n4', '0 0 x x'], ['a a a e', 'g1 g2 g3 g4', 'r'], ['a a a e', 'n1 n2 n3 n4', 'r'], ['b b b e', 'w1 w2 w3 w4', 'r'], ['a a a e', 'q1 q2 q3 q4', 'a']] });

/* 125, F sharp minor: the engine is off, the moon fills the window. A far voice, a bell, much room; then the engine starts again */
OUT.lunar = song({ title: 'Sea of tranquility (moon trance)', step: 6, loop: 4, kit: 'tocrw', vol: [15, 11, 11],
  roots: [['F#2', 'F#3 A3 C#4'], ['D2', 'F#3 A3 D4'], ['A2', 'E3 A3 C#4'], ['E2', 'E3 G#3 B3']],
  inst: [ins('Moon bell', BELL), adsr('Earthrise', 6, 24, 9, 24, 13, { vib: 130, delay: 18 }), adsr('Telemetry', 0, 7, 0, 3, 12)],
  sounds: [kick({ frames: 8, gain: 2 }), pump('Moon pump', { top: 450, padLevel: 1.1 }), round({ name: 'Low orbit', frames: 8, gain: 1.7 }), sky('Regolith', 26), shout('Voice', 'Oh', 24, { speed: .7, bright: .3, gain: 1.4 }), snare({ frames: 5, gain: 1.4 })],
  bass: { p: PADS, v: 'r3 - - - - - r3 - - - - - Voice - - -', a: ROLL, b: 'K r2 - r2 K r2 - r2 K r2 - r2 K r2 - r2', y: 'K r - - K r - - K - Voice - - - - -', e: 'K r - - K r - - K - K - S S S S', u: RISE, s: SNARES },
  lead: { ...four('b', 16, ['C#5 ~ F#5 ~ A5 ~ C#6 ~ A5 ~ F#5 ~ C#5 ~ A4 ~', 'D5 ~ F#5 ~ A5 ~ D6 ~ A5 ~ F#5 ~ D5 ~ A4 ~', 'C#5 ~ E5 ~ A5 ~ C#6 ~ A5 ~ E5 ~ C#5 ~ A4 ~', 'B4 ~ E5 ~ G#5 ~ B5 ~ G#5 ~ E5 ~ B4 ~ G#4 ~']),
    ...four('m', 17, ['F#5 - - - - - - - C#5 - - - E5 - F#5 -', 'A5 - - - - - - - F#5 - - - - - x -', 'E5 - - - - - - - C#5 - - - B4 - C#5 -', 'B4 - - - - - - - G#4 - - - - - x -']), ...four('n', 17, ['C#6 - - - - - - - A5 - - - B5 - C#6 -', 'D6 - - - - - - - A5 - - - F#5 - A5 -', 'C#6 - - - - - - - E5 - - - A5 - C#6 -', 'B5 - - - - - - - G#5 - - - - - x -']),
    ...four('w', 18, weave(['F#4 A4 C#5 F#5 A5', 'F#4 A4 D5 F#5 A5', 'E4 A4 C#5 E5 A5', 'E4 G#4 B4 E5 G#5'], '0301230143012342')) },
  drum: { t: 't - - - t - - - t - - t - - t -', h: 't - o - t - o - t - o - t - o -', a: 't - o t c - o - t - o t c - o t', r: 'r - o t c - o t r - o t c - o o', w: 'w - - - - - - - - - - - - - - -', x: 't - - - t - - - t - t - t t t t' },
  song: [['v v v v', '0', 'w 0'], ['p p p v', 'b1 b2 b3 b4', 't'], ['a a a y', 'b1 b2 b3 b4', 'h'], ['a a a e', 'm1 m2 m3 m4', 'a'], ['b b b e', 'w1 w2 w3 w4', 'a'], ['a a a y', 'n1 n2 n3 n4', 'a'], ['v v v v', 'm1 m2 m3 m4', 'w 0'], ['u u s s', 'w1 w2 w3 w4', 't t x x'], ['b b b e', 'n1 n2 n3 n4', 'r'], ['a a a y', 'n1 n2 n3 n4', 'r'], ['b b b e', 'w1 w2 w3 w4', 'r'], ['p p p v', 'b1 b2 b3 b4', 't']] });

/* 150, E with a flat second: behind the moon there is no radio. An acid bass of three sounds that opens step by step, a distress signal, the hardest kick */
OUT.farside = song({ title: 'Far side, no signal (acid trance)', step: 5, loop: 8, kit: 'hocrz', vol: [15, 11, 12],
  roots: [['E2'], ['F2'], ['G2'], ['D2']],
  inst: [pulse('Distress', 12, 50, 12, { q: [0, 9, 4, 6, 13], p: { click: 1 } }), adsr('Vacuum', 3, 20, 9, 16, 13, { vib: 120, delay: 14 }), adsr('Static', 0, 7, 0, 3, 12, { wave: 'buzz' })],
  sounds: [kick({ frames: 8, gain: 3, decay: 10 }), bass('Acid shut', { saw: 1, sq: 0, cut: 120, top: 350, fall: 14, damp: .14, bend: 0, decay: 5, gain: 1.7, frames: 5 }), bass('Acid half', { saw: 1, sq: 0, cut: 160, top: 1000, fall: 16, damp: .12, bend: 0, decay: 5, gain: 1.8, frames: 5 }), bass('Acid open', { saw: 1, sq: 0, cut: 200, top: 2200, fall: 13, damp: .1, bend: 0, decay: 4, gain: 1.9, frames: 5 }), snare({ frames: 5, gain: 2 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', ...Object.fromEntries([1, 2, 3].flatMap(i => [[`a${i}`, `K E2/${i} E2/${i} E3/${i} K E2/${i} G2/${i} E2/${i} K E2/${i} D3/${i} E2/${i} K F2/${i} E2/${i} G2/${i}`], [`b${i}`, `K E2/${i} E3/${i} E2/${i} K D3/${i} E2/${i} F2/${i} K E2/${i} E3/${i} D3/${i} K G2/${i} F2/${i} E2/${i}`]])),
    n1: 'E2/1 E2/1 E2/1 E3/1 E2/1 E2/1 G2/1 E2/1 E2/1 E2/1 D3/1 E2/1 E2/1 F2/1 E2/1 G2/1', n2: 'E2/2 E2/2 E3/2 E2/2 E2/2 D3/2 E2/2 F2/2 E2/2 E2/2 E3/2 D3/2 E2/2 G2/2 F2/2 E2/2', e: 'K E2/3 E3/3 E2/3 K D3/3 E2/3 F2/3 K E2/3 K E2/3 S S S S', s: SNARES },
  lead: { ...four('d', 16, ['E5 - - E5 - - E5 - - - F5 - E5 - - -', 'E5 - - E5 - - E5 - - - D5 - B4 - - -', 'E5 - - E5 - - G5 - - - F5 - E5 - - -', 'D5 - - D5 - - E5 - - - - - x - - -']), ...four('v', 17, ['B4 - - - - - - - E5 - - - - - - -', 'G5 - - - - - F5 - E5 - - - - - x -', 'B5 - - - - - - - G5 - - - - - F5 -', 'E5 - - - - - - - - - - - - - x -']),
    ...four('t', 18, ['E4 E5 B4 E5 E4 E5 B4 E5 E4 F5 B4 F5 E4 E5 B4 D5', 'E4 G5 B4 G5 E4 G5 B4 F5 E4 E5 B4 E5 E4 D5 B4 E5', 'E4 E5 B4 E5 E4 G5 B4 G5 E4 B5 G5 B5 E4 A5 G5 F5', 'E4 E5 G4 E5 E4 D5 G4 D5 E4 B4 G4 B4 E4 G4 B4 D5']), ...four('g', 16, ['B4 - - - - - - - E5 - - - - - - -', 'G5 - - - - - F5 - E5 - - - - - - -', 'B5 - - - - - - - G5 - - - - - F5 -', 'E5 - - - - - - - B4 - - - - - - -'].map(gate)) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h o h c h o h h h o h c h o h', r: 'r - o h c - o h r - o h c c o c', z: 'z - - - - - - - - - - - - - - -', x: 'h - - - h - - - h - h - h h h h' },
  song: [['k', '0', '0 0 h h'], ['a1 b1', '0', 'h'], ['a1 b1 a2 b2', 'd1 d2 d3 d4', 'a'], ['a2 b2 a2 e', 'd1 d2 d3 d4', 'a'], ['a2 b2 a3 e', 't1 t2 t3 t4', 'a'], ['n1 n1 n1 n1', 'v1 v2 v3 v4', 'z 0'], ['n1 n1 n2 n2', 'v1 v2 v3 v4', 'z h'], ['k k s s', 't1 t2 t3 t4', '0 0 x x'], ['a3 b3 a3 e', 'g1 g2 g3 g4', 'r'], ['a3 b3 a3 e', 'g1 g2 g3 g4', 'r'], ['a2 b2 a3 e', 't1 t2 t3 t4', 'r'], ['a3 b3 a3 e', 'v1 v2 v3 v4', 'r'], ['a2 b2 a1 b1', 'd1 d2 d3 d4', 'a']].map(q => [...q, [0]]) });

/* 125, G minor: a dark riff, chords like a wall as stabs in the samples, claps; the lead calls over the top and the wall answers */
OUT.escape = song({ title: 'Escape velocity (dark rave trance)', step: 6, loop: 8, kit: 'hocrlw', vol: [15, 11, 13],
  roots: [['G2', 'G3 A#3 D4'], ['D#2', 'G3 A#3 D#4'], ['F2', 'F3 A3 C4'], ['D2', 'F#3 A3 D4']],
  inst: [adsr('Warning', 0, 11, 6, 5, 13, { wave: 'buzz' }), pulse('Afterburner', 40, 16, 7, { q: [1, 14, 9, 9, 13], p: { click: 1, vib: 110, delay: 12 } }), ins('Rave minor', KEYS, { ...ARP3, arp: [0, 3, 7, 12] }), ins('Rave major', KEYS, { ...ARP3, arp: [0, 4, 7, 12] })],
  sounds: [kick({ frames: 8, gain: 2.6 }), bass('Gravity', { saw: .9, sq: .2, top: 1000, fall: 14, damp: .22, bend: .15, decay: 5, gain: 1.9, frames: 8 }), sky('Wall', 11, { pad: 'chop', padLevel: 1.6, saw: .9, top: 1300, attack: 1000, gain: 1.8 }), sky('Night sky', 28), snare({ frames: 6, gain: 1.9 })],
  bass: { p: PADS, k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r r', w: 'K - r2 - K - - r2 K - r2 - K - r r', x: 'r2 - - r2 - - r2 - - - r2 - r2 - - -', e: 'K - r2 - K - - r2 K - K - S S S S', u: RISE, s: SNARES },
  lead: { ...four('f', 16, ['G4 - G4 A#4 - G4 - C5 - A#4 - G4 D5 - A#4 -', 'G4 - G4 A#4 - G4 - D#5 - D5 - A#4 G4 - A#4 -', 'F4 - F4 A4 - F4 - C5 - A4 - F4 D5 - C5 -', 'F#4 - F#4 A4 - F#4 - D5 - C5 - A4 F#4 - x -']), ...four('m', 17, ['D5 - - - - - G5 - A#5 - - - A5 - G5 -', 'G5 - - - - - D#5 - A#4 - - - D#5 - G5 -', 'F5 - - - - - A5 - C6 - - - A5 - F5 -', 'F#5 - - - - - A5 - D5 - - - - - x -']),
    ...four('n', 17, ['A#5 - - - - - A5 - G5 - - - D5 - - -', 'A#5 - - - - - G5 - D#5 - - - G5 - A#5 -', 'C6 - - - - - A#5 - A5 - - - F5 - - -', 'A5 - - - - - F#5 - D5 - - - - - x -']), r1: [18, 'G4 - - G4 - - G4 - - - G4 - G4 - - -'], r2: [19, 'D#4 - - D#4 - - D#4 - - - D#4 - D#4 - - -'], r3: [19, 'F4 - - F4 - - F4 - - - F4 - F4 - - -'], r4: [19, 'D4 - - D4 - - D4 - - - D4 - D4 D4 D4 -'] },
  drum: { l: 'l - - - - - - - l - - - l - - -', h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', r: 'r - o h c - o h r - o h c h o c', w: 'w - - - - - - - - - - - - - - -', x: 'h - - - h - - - h - h - h h h h' },
  song: [['p', '0', 'w l'], ['x', 'f1 f2 f3 f4', 'l'], ['k k k e', 'f1 f2 f3 f4', 'h'], ['a a a e', 'f1 f2 f3 f4', 'a'], ['w w w e', 'm1 m2 m3 m4', 'a'], ['w w w e', 'r1 r2 r3 r4', 'r'], ['p', 'm1 m2 m3 m4', 'w 0'], ['u u s s', 'n1 n2 n3 n4', '0 0 x x'], ['w w w e', 'f1 f2 f3 f4', 'r'], ['w w w e', 'm1 m2 m3 m4', 'r'], ['a a a e', 'n1 n2 n3 n4', 'r'], ['w w w e', 'r1 r2 r3 r4', 'r'], ['x x x e', 'f1 f2 f3 f4', 'a']] });

/* 150, E minor: a garage, an amplifier at eleven. The guitar is a sound like the kicks: power chords, chugs muted by hand, single strings; "Crash" has a kick mixed in. The clap on channel 3 is the snare, so the chords can ring */
const guitar = (name, o) => ({ name, type: 'guitar', chord: 'power', drive: 10, tone: 800, mute: .1, pick: .3, scoop: 0, gain: 1.3, kick: 0, frames: 16, ...o });
OUT.garage = song({ title: 'Garage thunder (electric guitar)', step: 5, loop: 4, kit: 'hocrl', vol: [15, 10, 13],
  roots: [['E2'], ['C3'], ['G2'], ['D3']],
  inst: [pulse('Solo guitar', 35, 12, 6, { q: [0, 10, 11, 10, 14], p: { click: 1, vib: 140, delay: 10 } }), pulse('Harmony guitar', 40, 18, 5, { q: [0, 12, 8, 6, 13], p: { click: 1 } })],
  sounds: [kick({ frames: 6, gain: 2.3 }), guitar('Chug', { mute: .8, drive: 14, tone: 700, frames: 5 }), guitar('Chord', {}), guitar('String', { chord: 'one', drive: 16, tone: 900, mute: .15, scoop: 1, frames: 9 }), snare({ frames: 6, gain: 2.1 }), guitar('Crash', { kick: .9, frames: 20 })],
  bass: { r1: 'E2/5 - - - E2/1 E2/1 G2/2 - - - E2/1 E2/1 A2/2 - - -', r2: 'E2/5 - - - E2/1 E2/1 D3/2 - - - E2/1 E2/1 C3/2 - B2/2 -', v1: 'K E2/1 E2/1 E2/1 S E2/1 E2/1 E2/1 K E2/1 K E2/1 S E2/1 G2/2 -', v2: 'K E2/1 E2/1 E2/1 S E2/1 E2/1 E2/1 K E2/1 K E2/1 S - A2/2 -',
    c: 'r5 - - - - - r2 - - - r2 - r2 - - -', s1: 'E3/3 - G3/3 - A3/3 - E3/3 - A#3/3 - A3/3 - G3/3 - E3/3 -', s2: 'K - E3/3 - S - G3/3 - A3/3 - K - S - G3/3 -', h: 'r5 - - - - - - - - - - - - - - -', f: 'r5 - - - S - S - K S S K S S S S' },
  lead: { ...four('m', 16, ['B5 - - - A5 - G5 - E5 - - - G5 - B5 -', 'C6 - - - - - B5 - G5 - - - E5 - G5 -', 'B5 - - - - - A5 - G5 - - - D5 - - -', 'A5 - - - - - F#5 - D5 - - - E5 - x -']),
    ...four('u', 16, ['E5 G5 A5 B5 A5 G5 E5 D5 E5 - G5 - E5 - D5 -', 'B4 D5 E5 G5 E5 D5 B4 D5 E5 - - - - - D5 -', 'E5 G5 A5 B5 D6 B5 A5 G5 A5 - B5 - G5 - E5 -', 'G5 F#5 E5 D5 B4 D5 E5 G5 E5 - - - - - x -']),
    ...four('t', 17, ['E5 B4 G4 B4 E5 B4 G4 B4 G5 E5 B4 E5 G5 E5 B4 E5', 'E5 C5 G4 C5 E5 C5 G4 C5 G5 E5 C5 E5 G5 E5 C5 E5', 'D5 B4 G4 B4 D5 B4 G4 B4 G5 D5 B4 D5 G5 D5 B4 D5', 'D5 A4 F#4 A4 D5 A4 F#4 A4 F#5 D5 A4 D5 A5 F#5 D5 F#5']) },
  drum: { l: 'l - - - - - - - l - - - - - l -', a: 'h - h - c - h - h - h - c - h o', b: 'r - h - c - h h r - h - c - h c', h: 'h - h - h - h - h - h - h - o -' },
  song: [['s1 s1 r1 r2', '0', '0 0 l l'], ['r1 r2', '0', 'a'], ['v1 v2 v1 v2', '0', 'h', [0]], ['v1 v2 v1 v2', 'u1 u2 u3 u4', 'h', [0]], ['c c c f', 'm1 m2 m3 m4', 'b'], ['c c c f', 'm1 m2 m3 m4', 'b'], ['r1 r2', 'u1 u2 u3 u4', 'a', [0]], ['s2 s2 s2 s2', '0', 'h', [0]], ['h', 't1 t2 t3 t4', 'l'], ['c c c f', 't1 t2 t3 t4', 'a'], ['c c c f', 'm1 m2 m3 m4', 'b'], ['r1 r2', 'u1 u2 u3 u4', 'b', [0]]] });

/* 107, A minor: a stadium, lighters in the air. Slow and wide: long chords with the kick in them, an octave riff, a solo in every second verse */
OUT.stadium = song({ title: 'Stadium lights (guitar anthem)', step: 7, loop: 4, kit: 'hocrlm', vol: [15, 10, 13],
  roots: [['A2'], ['F2'], ['C3'], ['G2']],
  inst: [pulse('Solo guitar', 35, 12, 6, { q: [0, 10, 11, 10, 14], p: { click: 1, vib: 150, delay: 9 } }), pulse('Clean guitar', 50, 38, 3, { q: [0, 14, 3, 8, 12], p: { click: 1 } })],
  sounds: [kick({ frames: 6, gain: 2.2 }), guitar('Chug', { mute: .8, drive: 14, tone: 650, frames: 5 }), guitar('Chord', { drive: 8, frames: 16 }), guitar('Octaves', { chord: 'octave', drive: 12, tone: 850, mute: .15, frames: 9 }), snare({ frames: 7, gain: 2.1 }), guitar('Crash', { drive: 8, kick: .9, frames: 24 })],
  bass: { o: 'A2/3 - C3/3 D3/3 - A2/3 - G2/3 A2/3 - C3/3 D3/3 - E3/3 D3/3 C3/3', q: 'K - A2/3 C3/3 S - D3/3 - K A2/3 - G2/3 S - A2/3 -', v: 'K r r r S r r r K r K r S r r r', w: 'r5 - - - S - r2 - K - r r S - r2 -', c: 'r5 - - - - - r2 - r5 - - - r2 - r r', h: 'r5 - - - - - - - - - - - - - - -', f: 'r5 - - - S - - S K - S S S S S S' },
  lead: { ...four('m', 16, ['E5 - - - A5 - - - G5 - E5 - D5 - E5 -', 'C5 - - - F5 - - - E5 - C5 - A4 - C5 -', 'G5 - - - E5 - - - C5 - D5 - E5 - G5 -', 'D5 - - - B4 - - - G4 - - - - - x -']), ...four('s', 16, ['A5 - G5 A5 C6 - A5 G5 E5 - G5 - A5 - - -', 'F5 - E5 F5 A5 - F5 E5 C5 - D5 - E5 - - -', 'G5 - E5 G5 C6 - G5 E5 D5 - E5 - G5 - - -', 'B5 - A5 G5 D5 - G5 B5 D6 - - - - - x -']),
    ...four('p', 17, weave(['A4 C5 E5 A5', 'A4 C5 F5 A5', 'G4 C5 E5 G5', 'G4 B4 D5 G5'], '0-1-2-3-2-1-2-1-')) },
  drum: { l: 'l - - - - - - - l - - - - - l -', h: 'h - h - h - h - h - h - h - o -', a: 'h - h - c - h - h - h - c - h o', b: 'r - h - c - h - r - h - c - o c', t: 'h - h - c - h - h - m m l m l l' },
  song: [['o', '0', '0 0 l l', [0]], ['q', '0', 'h', [0]], ['h', 'p1 p2 p3 p4', 'l'], ['v', 'p1 p2 p3 p4', 'h'], ['c c c f', 'm1 m2 m3 m4', 'a a a t'], ['c c c f', 'm1 m2 m3 m4', 'b b b t'], ['q', '0', 'a', [0]], ['w', 's1 s2 s3 s4', 'a'], ['w w w f', 's1 s2 s3 s4', 'b b b t'], ['h', 'm1 m2 m3 m4', '0 0 l l'], ['c c c f', 'm1 m2 m3 m4', 'b b b t'], ['c c c f', 's1 s2 s3 s4', 'b b b t']] });

/* ---- pop of the eighties, own tunes: basses from a sequencer, a big snare, one melody to sing along ---- */
const gated = (o = {}) => snare({ frames: 9, gain: 2.1, noise: .36, noiseFall: 9, decay: 14, ...o });
const sequence = (a, b, c) => `K ${b}/1 ${a}/1 ${a}/1 S ${a}/1 ${b}/1 - K ${a}/1 ${c}/1 - S ${a}/1 ${b}/1 -`, octaves = (a, b) => `K - ${b}/1 - S - ${b}/1 - K - ${b}/1 - S - ${b}/1 ${a}/1`, gallop80 = (a, b) => `K ${a}/1 ${b}/1 ${a}/1 S ${a}/1 ${b}/1 ${a}/1 K ${a}/1 ${b}/1 ${a}/1 S ${a}/1 ${b}/1 ${b}/1`;

/* 125, D minor: a factory hall, black leather, somebody hits a pipe. A sequencer bass, a low voice, a bell hook that echoes */
OUT.cathedral = song({ title: 'Grey cathedral (Depeche Mode style)', step: 6, loop: 4, kit: 'hocri', vol: [15, 11, 12],
  roots: [['D2', 'F3 A3 D4'], ['F2', 'F3 A3 C4'], ['A#2', 'F3 A#3 D4'], ['A2', 'E3 A3 C#4']],
  inst: [pulse('Baritone', 42, 24, 3, { q: [2, 14, 10, 8, 13], p: { vib: 90, delay: 14 } }), ins('Pipe bell', BELL), adsr('Machine', 0, 9, 4, 4, 12, { wave: 'buzz' })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Sequencer', { saw: .8, sq: .4, top: 900, fall: 20, damp: .25, bend: 0, decay: 7, gain: 1.7, frames: 6 }), sky('Choir', 29, { padLevel: 1.2 }), gated({ frames: 8 })],
  bass: { p: 'r2 - - - - - r2 - - - - - r2 - - -', a1: sequence('D2', 'D3', 'F2'), a2: sequence('F2', 'F3', 'C3'), a3: sequence('A#2', 'F3', 'D3'), a4: sequence('A2', 'A3', 'E3'), x: 'r2 - - - S - - - r2 - - - S - - -', e: 'K A3/1 A2/1 A2/1 S A2/1 A3/1 - K S K S S S S S' },
  lead: { ...four('h', 17, ['D5 ~ A4 ~ F5 ~ A4 ~ E5 ~ A4 ~ D5 ~ C5 ~', 'C5 ~ A4 ~ F5 ~ A4 ~ E5 ~ C5 ~ A4 ~ C5 ~', 'D5 ~ A#4 ~ F5 ~ A#4 ~ E5 ~ D5 ~ A#4 ~ D5 ~', 'C#5 ~ A4 ~ E5 ~ A4 ~ G5 ~ E5 ~ C#5 ~ A4 ~']), ...four('m', 16, ['D4 - - - F4 - E4 - D4 - - - A4 - - -', 'A4 - - - G4 - F4 - C4 - - - - - x -', 'A#4 - - - A4 - F4 - D4 - - - F4 - - -', 'E4 - - - - - G4 - A4 - - - - - x -']),
    ...four('n', 16, ['A4 - D5 - - - C5 - D5 - - - F5 - E5 -', 'C5 - - - A4 - - - C5 - F5 - E5 - C5 -', 'D5 - - - - - F5 - A#4 - - - D5 - C5 -', 'C#5 - - - - - E5 - A4 - - - - - x -']), ...four('q', 18, ['D4 - D4 D4 - D4 F4 - D4 - D4 D4 - C4 D4 -', 'F4 - F4 F4 - F4 A4 - F4 - F4 F4 - E4 F4 -', 'A#4 - A#4 A#4 - A#4 D5 - A#4 - A#4 A#4 - A4 A#4 -', 'A4 - A4 A4 - A4 C#5 - A4 - A4 G4 - E4 A4 -']) },
  drum: { i: 'i - - - - - - - - - i - - - - -', h: 'h - h - h - h - h - h - h - o -', a: 'h - i - c - h h h - i - c - h i', b: 'r - i h c - o h r - i h c - o i' },
  song: [['p', '0', 'i'], ['a1 a2 a3 a4', '0', 'h'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'a'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'a'], ['a1 a2 a3 e', 'n1 n2 n3 n4', 'b'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'b'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'a'], ['x', 'q1 q2 q3 q4', 'i'], ['p', 'm1 m2 m3 m4', 'i'], ['a1 a2 a3 e', 'n1 n2 n3 n4', 'b'], ['a1 a2 a3 e', 'n1 n2 n3 n4', 'b'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'a']] });

/* 150, D major: first love, a cheap keyboard, a bubbling hook. Bass in octaves, a melody without worries */
OUT.hearts = song({ title: 'Paper hearts (80s synth pop)', step: 5, loop: 4, kit: 'hocm', vol: [15, 11, 11],
  roots: [['D3'], ['B2'], ['G2'], ['A2']],
  inst: [pulse('Bubble', 50, 40, 8, { q: [0, 9, 3, 4, 13], p: { click: 1 } }), pulse('Singer', 30, 50, 5, { q: [1, 14, 10, 7, 13], p: { vib: 90, delay: 12 } }), adsr('Synth brass', 1, 10, 8, 5, 13, { wave: 'buzz' })],
  sounds: [kick({ frames: 6, gain: 1.9 }), bass('Octave bass', { saw: .4, sq: .7, top: 1200, fall: 20, damp: .35, bend: 0, decay: 8, gain: 1.6, frames: 7 }), gated({ frames: 7, gain: 1.8 })],
  bass: { k: 'K - - - S - - - K - - - S - - -', a1: octaves('D2', 'D3'), a2: octaves('B2', 'B3'), a3: octaves('G2', 'G3'), a4: octaves('A2', 'A3'), b1: gallop80('D2', 'D3'), b2: gallop80('B2', 'B3'), b3: gallop80('G2', 'G3'), e: 'K - A3/1 - S - A3/1 - K S K S S S S S' },
  lead: { ...four('h', 16, ['D5 - F#5 A5 - F#5 D5 - E5 - F#5 - D5 - A4 -', 'B4 - D5 F#5 - D5 B4 - C#5 - D5 - B4 - F#4 -', 'B4 - D5 G5 - D5 B4 - D5 - E5 - D5 - B4 -', 'C#5 - E5 A5 - E5 C#5 - E5 - G5 - E5 - x -']), ...four('m', 17, ['F#5 - - - E5 - D5 - - - A4 - D5 - E5 -', 'F#5 - - - D5 - - - B4 - - - - - x -', 'G5 - - - F#5 - E5 - D5 - - - B4 - D5 -', 'E5 - - - - - C#5 - A4 - - - - - x -']),
    ...four('c', 18, ['A5 - - F#5 - - A5 - - - F#5 - D5 - E5 -', 'F#5 - - D5 - - F#5 - - - D5 - B4 - x -', 'G5 - - D5 - - G5 - - - B5 - A5 - G5 -', 'A5 - - E5 - - C#5 - E5 - - - - - x -']) },
  drum: { h: 'h - h h h - h h h - h h h - o -', a: 'h - o h c - o h h - o h c - o h', b: 'h h o h c h o h h h o h c c o h', t: 'h - o h c - o h m m m - m m m m' },
  song: [['k', 'h1 h2 h3 h4', '0 0 h h'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'a'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'a'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'a a a t'], ['b1 b2 b3 e', 'c1 c2 c3 c4', 'b'], ['b1 b2 b3 e', 'c1 c2 c3 c4', 'b b b t'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'a'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'a a a t'], ['k', 'c1 c2 c3 c4', 'h'], ['b1 b2 b3 e', 'c1 c2 c3 c4', 'b'], ['b1 b2 b3 e', 'c1 c2 c3 c4', 'b b b t'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'a']] });

/* 125, A minor: a ferry, a disco on the lower deck, sunglasses at night. The galloping octave bass of italo disco, a brass melody, toms before every chorus */
OUT.rimini = song({ title: 'Ferry to Rimini (italo disco)', step: 6, loop: 4, kit: 'hocm', vol: [15, 11, 12],
  roots: [['A2'], ['G2'], ['F2'], ['E2']],
  inst: [adsr('Ferry horn', 1, 12, 8, 6, 13, { wave: 'buzz' }), pulse('Amore', 50, 25, 6, { q: [1, 14, 10, 8, 13], p: { vib: 110, delay: 12 } }), adsr('Laser harp', 0, 10, 2, 5, 12)],
  sounds: [kick({ frames: 7, gain: 2.1 }), bass('Italo bass', { saw: .7, sq: .4, top: 1300, fall: 22, damp: .28, bend: 0, decay: 8, gain: 1.8, frames: 6 }), gated({ frames: 7 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a1: gallop80('A2', 'A3'), a2: gallop80('G2', 'G3'), a3: gallop80('F2', 'F3'), a4: gallop80('E2', 'E3'), s: 'A2/1 A2/1 A3/1 A2/1 A2/1 A2/1 A3/1 A2/1 A2/1 A2/1 A3/1 A2/1 A2/1 A2/1 A3/1 A3/1', e: 'K E2/1 E3/1 E2/1 S E2/1 E3/1 E2/1 K S K S S S S S' },
  lead: { ...four('m', 16, ['A5 - - E5 - - C5 - D5 - E5 - - - C5 -', 'B5 - - G5 - - D5 - E5 - D5 - - - B4 -', 'A5 - - F5 - - C5 - D5 - C5 - - - A4 -', 'G#5 - - E5 - - B4 - E5 - - - - - x -']), ...four('n', 17, ['E5 - - - - - C5 - A4 - - - C5 - E5 -', 'D5 - - - - - B4 - G4 - - - B4 - D5 -', 'C5 - - - - - A4 - F4 - - - A4 - C5 -', 'B4 - - - - - G#4 - E4 - - - - - x -']),
    ...four('w', 18, weave(['A4 C5 E5 A5', 'G4 B4 D5 G5', 'F4 A4 C5 F5', 'E4 G#4 B4 E5'], '0~2~1~3~2~1~2~0~')), ...four('v', 18, weave(['A4 C5 E5 A5', 'G4 B4 D5 G5', 'F4 A4 C5 F5', 'E4 G#4 B4 E5'], '0123210301232103')) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', b: 'h h o h c h o h h h o h c h o c', t: 'h - o h c - o h m - m m - m m m' },
  song: [['k', '0', '0 0 h h'], ['s', 'w1', 'h', [0]], ['a1 a2 a3 a4', 'w1 w2 w3 w4', 'a'], ['a1 a2 a3 a4', 'n1 n2 n3 n4', 'a'], ['a1 a2 a3 e', 'n1 n2 n3 n4', 'a a a t'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'b'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'b b b t'], ['k', 'w1 w2 w3 w4', 'h'], ['a1 a2 a3 e', 'n1 n2 n3 n4', 'a a a t'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'b'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'b b b t'], ['a1 a2 a3 a4', 'v1 v2 v3 v4', 'b']] });

/* 107, F minor: an empty highway, a sun of stripes, a car that cost too much. Bass in 16ths, a snare like a door, a wide lead */
OUT.grid = song({ title: 'Sunset grid 1986 (synthwave)', step: 7, loop: 4, kit: 'hocmr', vol: [15, 11, 11],
  roots: [['F2', 'G#3 C4 F4'], ['C#3', 'G#3 C#4 F4'], ['G#2', 'G#3 C4 D#4'], ['D#3', 'G3 A#3 D#4']],
  inst: [pulse('Chrome lead', 50, 28, 4, { q: [1, 18, 10, 14, 13], p: { vib: 120, delay: 14 } }), adsr('Grid arp', 0, 10, 0, 5, 12), adsr('Night choir', 5, 20, 8, 16, 12, { vib: 90, delay: 18 })],
  sounds: [kick({ frames: 8, gain: 2.1 }), bass('Turbo bass', { saw: 1, sq: 0, top: 800, fall: 15, damp: .3, bend: 0, decay: 7, gain: 1.7, frames: 7 }), sky('Sunset', 32), gated({ frames: 11, noiseFall: 7 })],
  bass: { p: 'r2 - - - - - r2 - - - - - r2 - - -', i: 'r r r r r r r r r r r r r r r r', a: 'K r r r S r r r K r r r S r r r', b: 'K r r r S r r K r r K r S r r r', x: 'r2 - - - S - - - r2 - - - S - - -', e: 'K r r r S r r r K - S - S S S S' },
  lead: { ...four('w', 17, weave(['F4 G#4 C5 F5', 'F4 G#4 C#5 F5', 'D#4 G#4 C5 D#5', 'D#4 G4 A#4 D#5'], '0123123012312321')), ...four('m', 16, ['C5 - - - - - G#4 - C5 - - - D#5 - F5 -', 'F5 - - - - - D#5 - C#5 - - - - - x -', 'D#5 - - - - - C5 - G#4 - - - C5 - D#5 -', 'A#4 - - - - - - - G4 - - - - - x -']),
    ...four('n', 16, ['G#5 - - - G5 - F5 - C5 - - - F5 - G5 -', 'G#5 - - - - - F5 - C#5 - - - - - x -', 'D#5 - - - G#5 - - - C6 - - - A#5 - G#5 -', 'G5 - - - - - A#5 - D#5 - - - - - x -']), ...four('v', 18, ['C5 - - - - - - - - - - - - - - -', 'C#5 - - - - - - - - - - - - - - -', 'D#5 - - - - - - - - - - - C5 - - -', 'A#4 - - - - - - - - - - - - - x -']) },
  drum: { h: 'h - h - h - h - h - h - h - o -', a: 'h - h h c - h - h - h h c - o -', b: 'r - h h c - h h r - h h c - o h', t: 'h - h h c - h - m m m - m m m m' },
  song: [['p', 'v1 v2 v3 v4', '0'], ['i', 'w1 w2 w3 w4', 'h'], ['a', 'w1 w2 w3 w4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a a a t'], ['b b b e', 'n1 n2 n3 n4', 'b b b t'], ['a', 'w1 w2 w3 w4', 'a'], ['x', 'm1 m2 m3 m4', 'h'], ['p', 'v1 v2 v3 v4', '0 0 h h'], ['b b b e', 'n1 n2 n3 n4', 'b b b t'], ['b b b e', 'n1 n2 n3 n4', 'b b b t'], ['a', 'w1 w2 w3 w4', 'a']] });

/* 93, G major from E minor: the last dance at school, rain on a phone box. A soft bass, strings, a snare with a big room, bells */
OUT.phonebox = song({ title: 'Rain on the phone box (80s ballad)', step: 8, loop: 0, kit: 'tocsm', vol: [15, 11, 11],
  roots: [['E2', 'G3 B3 E4'], ['C3', 'G3 C4 E4'], ['G2', 'G3 B3 D4'], ['D3', 'F#3 A3 D4']],
  inst: [ins('Ballad bell', BELL), adsr('Slow dance', 4, 18, 9, 20, 13, { vib: 120, delay: 14 }), pulse('Goodbye', 45, 28, 3, { q: [2, 18, 10, 14, 13], p: { vib: 130, delay: 14 } })],
  sounds: [kick({ frames: 8, gain: 1.4 }), round({ name: 'Soft bass', frames: 13, gain: 1.4 }), sky('Strings', 32), gated({ frames: 11, gain: 1.7, noiseFall: 7 })],
  bass: { p: 'r2 - - - - - - - r2 - - - - - - -', a: 'r2 - - - S - r - K - r - S - r -', b: 'K - r - S - r r K - r - S - r r', e: 'K - r - S - r - K - S - S - S S' },
  lead: { ...four('g', 16, weave(['E5 G5 B5', 'E5 G5 C6', 'D5 G5 B5', 'D5 F#5 A5'], '0~1~2~1~0~1~2~1~')), ...four('m', 17, ['B4 - - - - - E5 - D5 - B4 - - - G4 -', 'E5 - - - - - D5 - C5 - - - - - x -', 'D5 - - - - - B4 - D5 - G5 - - - F#5 -', 'F#5 - - - E5 - D5 - A4 - - - - - x -']),
    ...four('n', 18, ['G5 - - - - - F#5 - E5 - - - B4 - E5 -', 'G5 - - - - - E5 - C5 - - - E5 - G5 -', 'B5 - - - - - A5 - G5 - - - D5 - G5 -', 'A5 - - - - - F#5 - D5 - - - - - x -']) },
  drum: { t: 't - s - t - s - t - s - t - s -', a: 't - s - c - s - t - s - c - s t', b: 't - t - c - t s t - t - c - o -', f: 't - s - c - s - m - m - m m m m' },
  song: [['p', 'g1 g2 g3 g4', '0'], ['a', 'g1 g2 g3 g4', 't'], ['a a a e', 'm1 m2 m3 m4', 'a a a f'], ['b b b e', 'n1 n2 n3 n4', 'b b b f'], ['a', 'g1 g2 g3 g4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'a a a f'], ['b b b e', 'n1 n2 n3 n4', 'b b b f'], ['p', 'm1 m2 m3 m4', 't']] });

/* ---- eurodance, own tunes: a synth hook, the bass off the beat, a low verse, a break with chords, a chorus to shout along ---- */
const OFF = 'K - r - K - r - K - r - K - r -', RUN = 'K - r r K - r r K - r r K - r r', FILL = 'K - r r K - r r K - S - S S S S', lift = (d, list) => list.map(t => t.split(' ').map(q => /^[A-G]/.test(q) ? C.nname(n(q) + d) : q).join(' '));

/* 150, E minor: fog, a strobe, everybody's hands up. The hook jumps, the bass runs, the chorus is one long line; chords that pump in the last one */
OUT.strobe = song({ title: 'Strobe heart (eurodance anthem)', step: 5, loop: 4, kit: 'hocrw', vol: [15, 11, 12],
  roots: [['E2', 'G3 B3 E4'], ['C3', 'G3 C4 E4'], ['G2', 'G3 B3 D4'], ['D3', 'F#3 A3 D4']],
  inst: [pulse('Strobe hook', 50, 34, 7, { q: [0, 10, 7, 6, 13], p: { click: 1 } }), pulse('Hands up', 40, 22, 4, { q: [1, 16, 10, 10, 13], p: { vib: 110, delay: 13 } }), adsr('Low verse', 0, 12, 7, 6, 12)],
  sounds: [kick({ frames: 7, gain: 2.3 }), bass('Euro bass', { saw: .8, sq: .3, top: 1100, fall: 18, damp: .32, bend: .2, decay: 7, gain: 1.8, frames: 7 }), pump('Euro pump', { padLevel: 1 }), sky('Fog', 26), snare({ frames: 6, gain: 2 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: OFF, b: RUN, e: FILL, c: ROLL.replace(/r/g, 'r2'), d: 'K r2 - - K r2 - - K - S - S S S S', p: PADS, u: RISE, s: SNARES },
  lead: { ...four('h', 16, ['E5 - - B4 - - E5 - G5 - F#5 - E5 - D5 -', 'E5 - - C5 - - E5 - G5 - E5 - D5 - C5 -', 'D5 - - B4 - - D5 - G5 - A5 - B5 - G5 -', 'A5 - - F#5 - - D5 - F#5 - E5 - D5 - x -']),
    ...four('v', 18, ['B4 - B4 - - B4 - A4 G4 - A4 - B4 - x -', 'G4 - G4 - - G4 - A4 G4 - E4 - C4 - x -', 'B4 - B4 - - D5 - B4 G4 - A4 - B4 - x -', 'A4 - - - F#4 - - - D4 - - - - - x -']),
    ...four('m', 17, ['B5 - - - - - G5 - E5 - - - G5 - A5 -', 'G5 - - - - - E5 - C5 - - - E5 - G5 -', 'B5 - - - - - D6 - B5 - - - A5 - G5 -', 'A5 - - - F#5 - - - D5 - - - - - x -']),
    ...four('t', 16, weave(['E5 G5 B5', 'E5 G5 C6', 'D5 G5 B5', 'D5 F#5 A5'], '2102102121021021')) },
  drum: { w: 'w - - - - - - - - - - - - - - -', h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', r: 'r - o h c - o h r - o h c h o c', x: 'h - - - h - - - h - h - h h h h' },
  song: [['k', '0', '0 0 h h'], ['a a a e', 'h1 h2 h3 h4', 'a'], ['b b b e', 'h1 h2 h3 h4', 'r'], ['a', 'v1 v2 v3 v4', 'h'], ['a a a e', 'v1 v2 v3 v4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'r'], ['b b b e', 'h1 h2 h3 h4', 'r'], ['p', 'm1 m2 m3 m4', 'w 0'], ['u u s s', 't1 t2 t3 t4', '0 0 x x'], ['c c c d', 'm1 m2 m3 m4', 'r'], ['c c c d', 'm1 m2 m3 m4', 'r'], ['b b b e', 'h1 h2 h3 h4', 'r']] });

/* 125, A minor: a taxi with the windows down, four friends on the back seat. A talking verse on two notes, "Hey" and "Oh" from the crowd, piano chords between the kicks */
OUT.taxi = song({ title: 'Taxi to the disco (eurodance)', step: 6, loop: 4, kit: 'hocrm', vol: [15, 11, 12],
  roots: [['A2', 'C4 E4 A4'], ['G2', 'B3 D4 G4'], ['F2', 'C4 F4 A4'], ['E2', 'B3 E4 G4']],
  inst: [adsr('Taxi organ', 0, 7, 6, 3, 13, { click: 1 }), pulse('Back seat', 50, 26, 6, { q: [1, 14, 10, 8, 13], p: { vib: 100, delay: 12 } }), adsr('Talker', 0, 5, 5, 3, 12, { wave: 'buzz' })],
  sounds: [kick({ frames: 7, gain: 2.1 }), bass('Meter bass', { saw: .5, sq: .6, top: 1000, fall: 20, damp: .34, bend: 0, decay: 8, gain: 1.7, frames: 7 }), pump('Piano stabs', { padLevel: 1.2, top: 500, gain: 1.5 }), snare({ frames: 6, gain: 1.9 }), shout('Hey', 'Hey', 12), shout('Oh', 'Oh', 17), shout('Hey!', 'Hey', 10, { kick: .9 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: OFF, b: 'K - r - S - r r K - r - S - r r', c: 'K r2 - - S r2 - - K r2 - - S r2 - -', e: 'K - r - S - r r K - S - S S S S', y: 'K - r - S - r - Hey - - - S - r r', z: 'K - r - S - r - Oh - - - S S S S', i: 'Hey! - - - K - - - Hey! - - - K - - -', j: 'Hey! - - - K - - - Oh - - - S S S S' },
  lead: { ...four('h', 16, ['A4 - A4 C5 - A4 - E5 - - D5 - C5 - B4 -', 'G4 - G4 B4 - G4 - D5 - - C5 - B4 - G4 -', 'F4 - F4 A4 - F4 - C5 - - B4 - A4 - C5 -', 'E4 - E4 G4 - E4 - B4 - - D5 - B4 - x -']),
    ...four('v', 18, ['A4 A4 - A4 - A4 C5 - A4 - - x - - - -', 'G4 G4 - G4 - G4 B4 - G4 - - x - - - -', 'A4 A4 - A4 - A4 C5 - A4 - - x - - - -', 'B4 - B4 - G4 - E4 - x - - - - - - -']),
    ...four('m', 17, ['E5 - - - D5 - C5 - - - A4 - C5 - D5 -', 'B4 - - - - - D5 - G5 - - - D5 - x -', 'C5 - - - A4 - C5 - F5 - - - E5 - C5 -', 'E5 - - - - - D5 - B4 - - - - - x -']),
    ...four('n', 17, ['A5 - - - G5 - E5 - - - C5 - E5 - G5 -', 'G5 - - - - - D5 - B4 - - - D5 - x -', 'A5 - - - F5 - A5 - C6 - - - A5 - F5 -', 'G5 - - - - - E5 - B4 - - - - - x -']) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h - o h c - o h h - o h c - o h', r: 'r - o h c - o h r h o h c - o c', t: 'h - o h c - o h h - m m m - m m', c: 'c - - - c - - - c - - - c - c -' },
  song: [['k', '0', '0 0 h h'], ['a', 'h1 h2 h3 h4', 'h'], ['b b b e', 'h1 h2 h3 h4', 'a'], ['y y y z', 'v1 v2 v3 v4', 'h'], ['y y y z', 'v1 v2 v3 v4', 'a a a t'], ['b b b e', 'm1 m2 m3 m4', 'r'], ['b b b e', 'n1 n2 n3 n4', 'r r r t'], ['i i i j', '0', 'c'], ['i i i j', 'h1 h2 h3 h4', 'c'], ['c c c e', 'm1 m2 m3 m4', 'r'], ['c c c e', 'n1 n2 n3 n4', 'r r r t'], ['b b b e', 'h1 h2 h3 h4', 'r']] });

/* 150, F major: a pier, pink sugar, the last day of school. Everything bounces; for the last chorus the whole song goes up a whole tone */
const PIER = ['C6 - - - A5 - F5 - A5 - - - G5 - F5 -', 'D5 - - - F5 - - - A5 - - - - - x -', 'A#5 - - - A5 - F5 - D5 - - - F5 - A5 -', 'G5 - - - E5 - G5 - C6 - - - - - x -'], WHEEL = ['F5 - - A5 - - C6 - - A5 - - F5 - G5 -', 'F5 - - D5 - - A5 - - F5 - - D5 - F5 -', 'D5 - - F5 - - A#5 - - A5 - - F5 - D5 -', 'E5 - - G5 - - C6 - - - A#5 - G5 - x -'];
OUT.pier = song({ title: 'Candy floss pier (happy eurodance)', step: 5, loop: 4, kit: 'hocrm', vol: [15, 11, 11],
  roots: [['F2'], ['D3'], ['A#2'], ['C3'], ['G2'], ['E3'], ['C3'], ['D3']],
  inst: [ins('Ferris bell', PICK, { click: 1 }), pulse('Holiday', 50, 36, 6, { q: [1, 14, 10, 8, 13], p: { vib: 100, delay: 12 } }), adsr('Sandals', 0, 9, 6, 5, 12)],
  sounds: [kick({ frames: 7, gain: 1.9 }), bass('Jelly bass', { saw: .3, sq: .8, top: 1100, fall: 20, damp: .4, bend: .3, decay: 8, gain: 1.6, frames: 8 }), snare({ frames: 6, gain: 1.8 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', q: 'r - - r - - r - r - - r - - r -', a: OFF, b: 'K - r r S - r - K - r r S - r r', e: 'K - r r S - r - K - S - S S S S' },
  lead: { ...four('h', 16, WHEEL), ...four('g', 17, WHEEL), ...four('v', 18, ['A4 - - C5 - - A4 - F4 - G4 - A4 - x -', 'A4 - - F4 - - A4 - D5 - C5 - A4 - x -', 'A#4 - - D5 - - A#4 - F4 - G4 - A#4 - x -', 'G4 - - - C5 - - - E5 - - - - - x -']),
    ...four('m', 17, PIER), ...four('n', 17, lift(2, PIER)), ...four('o', 17, lift(2, WHEEL)) },
  drum: { h: 'h - o h h - o h h - o h h - o h', a: 'h - o h c - o h h - o h c - o h', r: 'r - o h c - o h h h o h c c o h', t: 'h - o h c - o h m m m - m m m m' },
  song: [['k', 'h1 h2 h3 h4', '0 0 h h', [0, 1, 2, 3]], ['a', 'h1 h2 h3 h4', 'a', [0, 1, 2, 3]], ['b b b e', 'g1 g2 g3 g4', 'r r r t', [0, 1, 2, 3]], ['q', 'v1 v2 v3 v4', 'h', [0, 1, 2, 3]], ['a a a e', 'v1 v2 v3 v4', 'a a a t', [0, 1, 2, 3]], ['b', 'm1 m2 m3 m4', 'r', [0, 1, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'r r r t', [0, 1, 2, 3]], ['a a a e', 'g1 g2 g3 g4', 'a a a t', [0, 1, 2, 3]], ['q', 'm1 m2 m3 m4', 'h', [0, 1, 2, 3]], ['b', 'n1 n2 n3 n4', 'r', [4, 5, 6, 7]], ['b b b e', 'n1 n2 n3 n4', 'r r r t', [4, 5, 6, 7]], ['b b b e', 'o1 o2 o3 o4', 'r r r t', [4, 5, 6, 7]]] });

/* 150, D minor: a red lamp turns, the doors are shut. A buzzing riff in 16ths, toms, a siren of two notes, a chorus that does not smile */
OUT.redlamp = song({ title: 'Red lamp turning (dark eurodance)', step: 5, loop: 4, kit: 'hocrlw', vol: [15, 11, 12],
  roots: [['D2', 'F3 A3 D4'], ['D2', 'F3 A3 D4'], ['A#2', 'F3 A#3 D4'], ['C3', 'G3 C4 E4']],
  inst: [adsr('Alarm riff', 0, 8, 6, 3, 13, { wave: 'buzz' }), pulse('Cold chorus', 30, 12, 5, { q: [1, 16, 10, 9, 13], p: { vib: 120, delay: 12 } }), pulse('Two-tone horn', 50, 44, 2, { q: [2, 8, 11, 5, 12], p: {} })],
  sounds: [kick({ frames: 8, gain: 2.7, decay: 10 }), bass('Bunker bass', { saw: 1, sq: .2, top: 1300, fall: 16, damp: .2, bend: .2, decay: 6, gain: 2.1, frames: 7 }), sky('Red light', 26, { padLevel: 1.2 }), snare({ frames: 6, gain: 2.2 }), bass('Bunker deep', { saw: 1, sq: 0, top: 500, fall: 14, damp: .4, bend: 0, decay: 5, gain: 1.8, frames: 7 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: ROLL, b: 'K r r r K r r r K r r r K r r r', d: 'K - r4 r4 K - r4 r4 K - r4 r4 K - r4 r4', e: 'K r r r K r r r K - S - S S S S', p: 'r2 - - - - - r2 - - - - - r2 - - -', u: RISE, s: SNARES },
  lead: { ...four('r', 16, ['D4 D4 - D4 - F4 - D4 - G4 - F4 - D4 - C4', 'D4 D4 - D4 - F4 - D4 - A4 - G4 - F4 - D4', 'A#3 A#3 - A#3 - D4 - A#3 - F4 - D4 - C4 - A#3', 'C4 C4 - C4 - E4 - C4 - G4 - E4 - D4 - C4']),
    ...four('m', 17, ['D5 - - - - - F5 - A5 - - - G5 - F5 -', 'D5 - - - - - - - A4 - - - C5 - x -', 'F5 - - - - - D5 - A#5 - - - A5 - F5 -', 'G5 - - - - - E5 - C5 - - - - - x -']),
    ...four('n', 17, ['A5 - - - - - F5 - D5 - - - F5 - A5 -', 'D6 - - - - - A5 - F5 - - - - - x -', 'D6 - - - - - A#5 - F5 - - - A#5 - D6 -', 'C6 - - - G5 - - - E5 - - - - - x -']),
    ...four('s', 18, ['A4 - - - D5 - - - A4 - - - D5 - - -', 'A4 - - - D5 - - - A4 - - - D5 - x -', 'A#4 - - - D5 - - - A#4 - - - D5 - - -', 'G4 - - - C5 - - - G4 - - - C5 - x -']) },
  drum: { w: 'w - - - - - - - - - - - - - - -', l: 'l - - l - - l - - - l - l - l -', h: '- - o - - - o - - - o - - - o -', a: 'h h o h c h o h h h o h c h o h', r: 'r h o h c h o h r h o h c l l l', x: 'h - - - h - - - h - h - h h h h' },
  song: [['k', 's1 s2 s3 s4', '0 0 h h'], ['a', 'r1 r2 r3 r4', 'h'], ['b b b e', 'r1 r2 r3 r4', 'a a a r'], ['d', 's1 s2 s3 s4', 'l'], ['d d d e', 'r1 r2 r3 r4', 'a a a r'], ['a a a e', 'm1 m2 m3 m4', 'a a a r'], ['b b b e', 'n1 n2 n3 n4', 'a a a r'], ['p', 'm1 m2 m3 m4', 'w 0'], ['u u s s', 's1 s2 s3 s4', '0 0 x x'], ['b b b e', 'r1 r2 r3 r4', 'r'], ['b b b e', 'm1 m2 m3 m4', 'a a a r'], ['b b b e', 'n1 n2 n3 n4', 'r']] });

/* 125, G minor: a platform, a suitcase, one more kiss. Piano chords first, the kick comes late, a chorus with a tear in it */
OUT.platform = song({ title: 'Last kiss on platform nine (eurodance)', step: 6, loop: 4, kit: 'tocrw', vol: [15, 11, 11],
  roots: [['G2', 'A#3 D4 G4'], ['D#2', 'A#3 D#4 G4'], ['A#2', 'A#3 D4 F4'], ['F2', 'A3 C4 F4']],
  inst: [ins('Station piano', KEYS, { click: 1 }), pulse('Suitcase', 45, 26, 4, { q: [2, 18, 10, 12, 13], p: { vib: 130, delay: 14 } }), adsr('Whisper', 2, 14, 8, 10, 12, { vib: 90, delay: 14 })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Rail bass', { saw: .7, sq: .3, top: 900, fall: 17, damp: .34, bend: 0, decay: 7, gain: 1.7, frames: 7 }), pump('Rail pump', { padLevel: 1.1, top: 550, gain: 1.5 }), sky('Platform chord', 25, { padLevel: 1.2 }), snare({ frames: 6, gain: 1.8 })],
  bass: { p: PADS, k: 'K - - - K - - - K - - - K - - -', a: OFF, b: 'K - r - S - r r K - r - S - r r', c: 'K r2 - - S r2 - - K r2 - - S r2 - -', e: 'K - r - S - r r K - S - S S S S', u: RISE, s: SNARES },
  lead: { ...four('h', 16, ['G4 ~ A#4 ~ D5 ~ A#4 ~ G5 ~ F5 ~ D5 ~ A#4 ~', 'G4 ~ A#4 ~ D#5 ~ A#4 ~ G5 ~ F5 ~ D#5 ~ A#4 ~', 'F4 ~ A#4 ~ D5 ~ A#4 ~ F5 ~ D5 ~ C5 ~ A#4 ~', 'F4 ~ A4 ~ C5 ~ A4 ~ F5 ~ G5 ~ F5 ~ C5 ~']),
    ...four('v', 18, ['D5 - - - - - A#4 - G4 - - - A#4 - C5 -', 'A#4 - - - - - G4 - D#5 - - - D5 - x -', 'D5 - - - - - F5 - D5 - - - C5 - A#4 -', 'C5 - - - A4 - - - F4 - - - - - x -']),
    ...four('m', 17, ['G5 - - - - - F5 - D5 - - - F5 - G5 -', 'A#5 - - - - - G5 - D#5 - - - - - x -', 'F5 - - - - - D5 - A#5 - - - A5 - F5 -', 'A5 - - - G5 - F5 - C5 - - - - - x -']),
    ...four('n', 17, ['D6 - - - - - A#5 - G5 - - - A#5 - D6 -', 'D#6 - - - D6 - A#5 - G5 - - - - - x -', 'D6 - - - - - C6 - A#5 - - - F5 - A#5 -', 'C6 - - - A5 - - - F5 - - - - - x -']) },
  drum: { w: 'w - - - - - - - - - - - - - - -', t: 't - t - t - t - t - t - t - t -', a: 't - o t c - o t t - o t c - o t', r: 'r - o t c - o t r - o t c t o c', x: 't - - - t - - - t - t - t t t t' },
  song: [['p', 'h1 h2 h3 h4', 'w 0'], ['a', 'h1 h2 h3 h4', 't'], ['a a a e', 'v1 v2 v3 v4', 'a'], ['b b b e', 'v1 v2 v3 v4', 'a'], ['b b b e', 'm1 m2 m3 m4', 'r'], ['b b b e', 'h1 h2 h3 h4', 'r'], ['p', 'v1 v2 v3 v4', 'w 0'], ['u u s s', 'm1 m2 m3 m4', '0 0 x x'], ['c c c e', 'm1 m2 m3 m4', 'r'], ['c c c e', 'n1 n2 n3 n4', 'r'], ['b b b e', 'h1 h2 h3 h4', 'a']] });

/* ---- house and Latin, own tunes. New sounds for them: hand drums, sticks and scrapers on channel 3, organs, strummed and trembling strings, two more voices ---- */
const hit = (name, click, data) => ({ name, data, tone: { note: false, click, hold: false } }), noisy = (name, data) => ({ name, data });
Object.assign(HAT, {
  q: hit('Conga high', 1, [[24, 11], [25, 10], [25, 7], [26, 4], [26, 2]]), k: hit('Conga low', 1, [[37, 12], [38, 11], [39, 9], [40, 6], [41, 4], [41, 2]]), y: hit('Claves', 0, [[2, 11], [2, 8], [2, 4], [2, 1]]), n: hit('Timbale', 1, [[17, 11], [17, 9], [17, 7], [18, 5], [18, 4], [18, 2]]),
  e: hit('Rim', 1, [[8, 9], [8, 3]]), d: hit('Surdo', 0, [[88, 14], [96, 13], [102, 11], [105, 9], [105, 7], [105, 5], [105, 3], [105, 1]]), u: hit('Cuica', 0, [[31, 6], [27, 8], [23, 9], [20, 9], [18, 9], [17, 8], [19, 6], [22, 5], [26, 3]]),
  j: noisy('Snap', [[52, 9], [70, 3], [70, 1]]), a: noisy('Maracas', [[12, 5], [12, 2]]), g: noisy('Guiro', [[44, 5], [44, 1], [40, 5], [40, 1], [36, 6], [36, 1], [32, 6], [32, 1], [28, 5], [28, 1]]) });
const throb = (top, len, deep, slow = 8) => Array.from({ length: len }, (_, i) => Math.max(1, Math.round(top * (1 - i / len) - (i % slow >= slow / 2 ? deep : 0)))), roll = (top, n) => Array.from({ length: n }, (_, i) => Math.max(1, Math.round((top - i * .12) * [1, .7, .45][i % 3])));   // throb = a motor turns in the loudspeaker, roll = one string plucked again and again
const strum = (name, arp, e, o = {}) => ins(name, e, { mode: 'arp', arp, click: 1, ...o }), wood = (name, o = {}) => bass(name, { saw: .12, sq: 0, sine: .95, top: 700, fall: 25, damp: .6, bend: .12, decay: 6, gain: 1.7, frames: 9, ...o }), stab = (name, o = {}) => bass(name, { saw: .15, sq: 0, sine: .4, pad: 'chop', padLevel: 1.9, detune: .003, decay: 9, bend: 0, gain: 1.6, frames: 6, ...o });

/* 107, C minor: a cellar at three in the morning, a warm organ. Slow deep house: chords of four notes with a ninth, an organ that hums, a voice from far away */
OUT.cellar = song({ title: 'Velvet cellar (deep house)', step: 7, loop: 4, kit: 'tsejor', vol: [15, 11, 11],
  roots: [['C2'], ['F2'], ['G#2'], ['G2']], chords: { Cm9: 'D#4 G4 A#4 D5', Fm9: 'G#4 C5 D#5 G5', AbM7: 'G4 G#4 C5 D#5', G7: 'F4 G4 B4 D5' },
  inst: [ins('Velvet chord', throb(12, 26, 3), { mode: 'chord', slow: 0 }), adsr('Drawbar organ', 0, 4, 9, 3, 11, { mode: 'arp', arp: [0, 12, 19, 12] }), adsr('Night flute', 3, 12, 9, 12, 12, { click: 2, vib: 130, delay: 14 })],
  sounds: [kick({ frames: 8, gain: 1.6, sweep: 190 }), bass('Organ bass', { saw: 0, sq: .35, sine: .9, top: 500, fall: 9, damp: .7, bend: 0, decay: 4, gain: 1.6, frames: 9 }), shout('Ah', 'Ah', 22, { speed: .75, gain: 1.6, bright: .3 })],
  bass: { i: 'K - - - K - - - K - - - K - - -', a: 'K - - r K - r - K - - r K - r -', b: 'K - - r K r - r K - r - K - r r', v: 'K - - r Ah - - - K - r - K - r r', z: 'r - - r - - r - r - - r - - r -', w: 'Ah - - - r - - r - - r - r - r -' },
  lead: { ...four('c', 16, ['Cm9 - - - - - Cm9 - - - - Cm9 - - - -', 'Fm9 - - - - - Fm9 - - - - Fm9 - - Fm9 -', 'AbM7 - - - - - AbM7 - - - - AbM7 - - - -', 'G7 - - - - - G7 - - - - G7 - G7 - -']),
    ...four('o', 17, ['C4 - x C4 - D#4 - x G4 - F4 D#4 - x C4 x', 'F4 - x F4 - G#4 - x C5 - G#4 F4 - x D#4 x', 'D#4 - x D#4 - G4 - x C5 - G#4 G4 - x D#4 x', 'D4 - x D4 - F4 - x G4 - F4 D4 - x B3 x']),
    ...four('m', 18, ['G5 - - - - - D#5 - D5 - - - C5 - D5 -', 'C5 - - - - - G#4 - C5 - - - D#5 - x -', 'G5 - - - - - G#5 - G5 - - - D#5 - C5 -', 'D5 - - - B4 - - - F5 - D5 - - - x -']) },
  drum: { s: 's - s s s - s s s - s s s - s s', a: 't - o t j - o - t - o t j - o e', b: 't s o e j s o t e s o t j e o s', e: 'e - - e - - e - - - e - e - - -' },
  song: [['i', '0', 's'], ['a', 'c1 c2 c3 c4', 'a'], ['a a a b', 'c1 c2 c3 c4', 'b'], ['v a v b', 'o1 o2 o3 o4', 'b'], ['a a a b', 'm1 m2 m3 m4', 'a'], ['w z', 'c1 c2 c3 c4', 'e'], ['z', 'm1 m2 m3 m4', 's'], ['v b v b', 'o1 o2 o3 o4', 'b'], ['a a a b', 'm1 m2 m3 m4', 'b'], ['v a v b', 'c1 c2 c3 c4', 'a']] });

/* 125, D major: a mirror ball, a record that never ends. French house: the whole chord ducks under every kick and comes back; strings in octaves, a box that talks */
OUT.mirror = song({ title: 'Mirror ball loop (French house)', step: 6, loop: 4, kit: 'hocjr', vol: [15, 11, 11],
  roots: [['G2', 'B3 D4 F#4'], ['A2', 'C#4 E4 G4'], ['F#2', 'A3 C#4 E4'], ['B2', 'A3 D4 F#4']],
  inst: [adsr('Disco strings', 3, 12, 9, 10, 13, { mode: 'arp', arp: [0, 12, 0, 12] }), pulse('Talk box', 50, 8, 19, { q: [1, 8, 10, 5, 13], p: { vib: 60, delay: 10 } }), ins('Champagne', PICK, { mode: 'arp', arp: [0, 7, 12, 19], click: 1 })],
  sounds: [kick({ frames: 6, gain: 2.1 }), bass('Loop closed', { rhythm: 'middle', pad: 'swell', padLevel: .9, detune: .008, saw: .7, sq: .2, top: 200, fall: 6, damp: .6, bend: 0, decay: 3, gain: 1.4 }), bass('Loop open', { rhythm: 'middle', pad: 'swell', padLevel: 1.5, detune: .012, saw: .9, sq: .2, top: 1800, fall: 7, damp: .3, bend: 0, decay: 3, gain: 1.7 }), kick({ name: 'Snare', f0: 160, noise: .5, noiseFall: 16, decay: 20, sweep: 60, frames: 6, gain: 1.9 })],
  bass: { i: 'K - - - K - - - K - - - K - - -', a: 'K r - - K r - - K r - - K r - -', b: 'K r2 - - K r2 - - K r2 - - K r2 - -', e: 'K r2 - - K r2 - - K r2 - - S S S S', q: 'r - - - r - - - r - - - r - - -', c: 'K r2 - r2 - - K - K r2 - - S r2 - -' },
  lead: { ...four('s', 16, ['F#5 - - - - - - - D5 - - - E5 - F#5 -', 'E5 - - - - - - - A5 - - - G5 - E5 -', 'C#5 - - - - - - - A5 - - - G5 - F#5 -', 'F#5 - - - D5 - - - B4 - - - - - x -']),
    ...four('t', 17, ['B4 - D5 - - F#5 - D5 - B4 - D5 F#5 - x -', 'C#5 - E5 - - G5 - E5 - C#5 - E5 A5 - x -', 'A4 - C#5 - - E5 - C#5 - A4 - C#5 F#5 - x -', 'B4 - D5 - - F#5 - A5 - F#5 - D5 B4 - x -']),
    ...four('p', 18, ['G4 - - G4 - - G4 - - G4 - - G4 - G4 -', 'A4 - - A4 - - A4 - - A4 - - A4 - A4 -', 'F#4 - - F#4 - - F#4 - - F#4 - - F#4 - F#4 -', 'B4 - - B4 - - B4 - - B4 - - B4 - B4 -']) },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h o h c h o h h h o h c h o h', b: 'h h o j c h o h h j o h c h o j', r: 'r h o h c h o h r h o h c h c c' },
  song: [['q', '0', '0 0 h h'], ['a', '0', 'h'], ['a a a e', 'p1 p2 p3 p4', 'a'], ['b b b e', 's1 s2 s3 s4', 'a'], ['b b b e', 't1 t2 t3 t4', 'b'], ['c c c e', 's1 s2 s3 s4', 'r'], ['q', 't1 t2 t3 t4', '0 0 h h'], ['a a a e', 'p1 p2 p3 p4', 'h'], ['b b b e', 't1 t2 t3 t4', 'b'], ['b b b e', 's1 s2 s3 s4', 'r'], ['c c c e', 't1 t2 t3 t4', 'r']] });

/* 125, F major and A minor: Sunday, a choir, an upright piano. Piano house: chords three against four, a singer who only needs one vowel */
OUT.sunday = song({ title: 'Sunday piano (piano house)', step: 6, loop: 4, kit: 'hocsj', vol: [15, 11, 11],
  roots: [['F2'], ['G2'], ['E2'], ['A2']],
  inst: [strum('Upright major', [0, 4, 7, 12], env([13, 2], [10, 3], [8, 5], [6, 6], [4, 6], [2, 6])), strum('Upright minor', [0, 3, 7, 12], env([13, 2], [10, 3], [8, 5], [6, 6], [4, 6], [2, 6])), pulse('Choir girl', 38, 48, 3, { q: [2, 14, 11, 9, 13], p: { vib: 170, delay: 10 } })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Hollow bass', { saw: 0, sq: 1, duty: .5, top: 420, fall: 14, damp: .5, bend: 0, decay: 7, gain: 1.5, frames: 7 }), shout('Ah', 'Ah', 18, { gain: 1.8 }), shout('Ah up', 'Ah', 12, { speed: 1.35, gain: 1.8, kick: .8 }), snare({ frames: 6, gain: 1.7 })],
  bass: { p: 'r - - - - - - - r - - - - - r -', a: 'K - - r K - - r K - r - K - r -', b: 'K - r - K r - r K - r - K r - r', e: 'K - r - K r - r K - S - S - S S', v: 'K - - r K - - r Ah - - - S - r -', w: 'K - r - K r - r K - r - Ah - - -', u: 'Ah - - - - - r - r - - - Ah - - -' },
  lead: { p1: [16, 'F4 - - F4 - - F4 - - C5 - - F4 - F4 -'], p2: [16, 'G4 - - G4 - - G4 - - D5 - - G4 - G4 -'], p3: [17, 'E4 - - E4 - - E4 - - G4/10 - - E4 - E4 -'], p4: [17, 'A4 - - A4 - - A4 - - C5/10 - - A4 - A4 -'],
    r1: [16, 'F4 - - - - - - - C5 - - - - - - -'], r2: [16, 'G4 - - - - - - - D5 - - - - - - -'], r3: [17, 'E4 - - - - - - - G4/10 - - - - - - -'], r4: [17, 'A4 - - - - - - - E4 - - - A4 - - -'],
    ...four('m', 18, ['A5 - - - - - G5 - F5 - - - E5 - F5 -', 'D5 - - - - - G5 - B5 - - - A5 - G5 -', 'G5 - - - - - E5 - B4 - - - D5 - E5 -', 'C5 - - - E5 - - - A4 - - - - - x -']) },
  drum: { h: 's - s - s - s - s - s - s - s -', a: 'h s o s c s o h s s o s c s o s', b: 'h s o j c s o h j s o s c j o c', j: '- - - - j - - - - - - - j - - -' },
  song: [['p', 'r1 r2 r3 r4', '0 0 j j'], ['a', 'p1 p2 p3 p4', 'h'], ['a a a e', 'p1 p2 p3 p4', 'a'], ['b b b w', 'm1 m2 m3 m4', 'a'], ['v v v e', 'p1 p2 p3 p4', 'b'], ['b b b w', 'm1 m2 m3 m4', 'b'], ['u p u p', 'r1 r2 r3 r4', 'j'], ['p', 'm1 m2 m3 m4', 'h'], ['v v v e', 'p1 p2 p3 p4', 'b'], ['b b b w', 'm1 m2 m3 m4', 'b'], ['a a a e', 'p1 p2 p3 p4', 'a']] });

/* 125, A minor: one silver box, two knobs, no melody at all. Acid house: the lead is the machine, its pulse opens and closes; rims, toms and a voice that is too deep */
OUT.silver = song({ title: 'Jack the silver box (acid house)', step: 6, loop: 4, kit: 'hoceml', vol: [15, 11, 13],
  roots: [['A2'], ['A2'], ['A2'], ['G2']],
  inst: [pulse('Squelch', 48, 6, 23, { e: env([13, 1], [11, 2], [8, 2], [5, 2], [2, 2]) }), pulse('Squelch accent', 50, 5, 31, { e: env([15, 3], [12, 3], [8, 3], [4, 3]), p: { click: 1 } }), ins('Steam valve', env([9, 2], [7, 3], [5, 4], [3, 6], [1, 8]), { wave: 'noise' })],
  sounds: [kick({ frames: 8, gain: 2.4, f0: 50 }), bass('Box bass', { saw: 0, sq: .9, duty: .3, top: 500, fall: 20, damp: .4, bend: 0, decay: 9, gain: 1.8, frames: 6 }), snare({ frames: 6, gain: 2.1, f0: 200 }), shout('Jack', 'Yeah', 32, { speed: .62, gain: 2.6 }), shout('Low', 'Oh', 22, { speed: .7 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - - r K - - - K - - r K - r -', s: 'K - - - K - - S K - S - K - - S', j: 'Jack - - - - - K - K - - - K - - -', l: 'K - - r K - - - Low - - - K - S S', e: 'K - S - K - S S K S S - S S S S', n: 'Jack - - - - - - - Low - - - - - - -' },
  lead: { a1: [16, 'A3 A3 A4/11 A3 C4 A3 - A4 A3 G3 A3/11 - D#4 A3 C4 G3'], a2: [16, 'A3 A3 A4/11 A3 E4 A3 - G4 A3 G3 A3/11 - D4 D#4/11 E4 G3'], a3: [16, 'A4/11 A3 A3 C5/11 A3 A3 G4 - A3 A3 D#5/11 A3 E4 G4 A4/11 A3'], a4: [16, 'G3 G3 G4/11 G3 A#3 G3 - G4 G3 F3 G3/11 - D4 G3 F4/11 G3'],
    b1: [16, 'A4 C5 A4 E5/11 A4 G5 A4 A5/11 A4 E5 D#5 C5/11 A4 G4 A4 -'], b2: [16, 'G4 A#4 G4 D5/11 G4 F5 G4 G5/11 G4 D5 C5 A#4/11 G4 F4 G4 -'], v1: [18, 'C4 - - - - - - - - - - - C5 - - -'], v2: [18, 'C4 - - C4 - - C4 - - - C5 - C5 - C5 C5'] },
  drum: { h: '- - o - - - o - - - o - - - o -', a: 'h h o h c h o h h h o h c h o e', e: 'e - - e - - e - e - - e - e - -', b: 'h e o h c h o e h e o h c e o e', m: 'h h o h c h o h m - m l - m l l' },
  song: [['k', 'v1 v1 v1 v2', 'e'], ['k', 'a1 a1 a1 a4', 'h'], ['a', 'a1 a2 a1 a4', 'a a a m'], ['s s s e', 'a1 a2 a3 a4', 'b'], ['j k j l', 'a3 a2 a3 a4', 'a a a m'], ['n', 'v1 v1 v1 v2', 'e'], ['k k k e', 'b1 b1 b1 b2', 'e'], ['a a a l', 'b1 a2 b1 b2', 'b'], ['s s s e', 'a3 b1 a3 b2', 'b b b m'], ['j l j l', 'a1 a2 a3 a4', 'a a a m'], ['a a a e', 'b1 a3 b1 b2', 'b b b m']] });

/* 150, D minor: a night bus, a hood, a bass that wobbles in the window. Two-step garage: no kick on two and three, the snare holds it, a chopped voice */
OUT.twostep = song({ title: 'Top deck, back seat (2-step garage)', step: 5, loop: 4, kit: 'hoetjy', vol: [15, 11, 11],
  roots: [['D2'], ['A#2'], ['G2'], ['A2']], chords: { Dm9: 'E4 F4 A4 C5', BbM7: 'D4 F4 A4 A#4', Gm9: 'D4 F4 A4 A#4', A7: 'C#4 E4 G4 A4' },
  inst: [ins('Glass organ', env([12, 2], [9, 3], [6, 3], [3, 3], [1, 3]), { mode: 'chord', slow: 0, click: 1 }), ins('Window bell', throb(12, 36, 4, 6), { mode: 'arp', arp: [0, 0, 24, 0] }), adsr('Warm hoot', 1, 8, 9, 8, 12, { vib: 210, delay: 8 })],
  sounds: [kick({ frames: 6, gain: 2 }), bass('Wobble sub', { saw: .1, sq: .5, sine: .8, top: 900, fall: 5, damp: .22, bend: .5, bendFall: 30, decay: 4, gain: 1.9, frames: 9 }), snare({ frames: 5, gain: 2, f0: 210, noise: .45 }), shout('Ah', 'Ah', 9, { speed: 1.6, gain: 2 }), shout('Oh', 'Oh', 9, { speed: 1.5, gain: 2 })],
  bass: { a: 'K - - r S - - r - r K - S - - r', b: 'K - r - S - - r - K - r S - r -', c: 'K - Ah - S - - r - Oh K - S - - r', d: 'K - Ah - S - Ah - Oh - K - S - Ah -', p: 'r - - - S - - - r - - - S - - -', e: 'K - - r S - - r - r K - S S S S', z: 'r - - - - - - r - - r - - - - -' },
  lead: { ...four('c', 16, ['- - Dm9 - - - Dm9 - - Dm9 - - - - Dm9 -', '- - BbM7 - - - BbM7 - - BbM7 - - - - BbM7 -', '- - Gm9 - - - Gm9 - - Gm9 - - - - Gm9 -', '- - A7 - - - A7 - - A7 - - A7 - A7 -']),
    ...four('m', 17, ['A5 - - F5 - - E5 - F5 - - D5 - - C5 -', 'D5 - - F5 - - A5 - F5 - - D5 - - - -', 'A#5 - - A5 - - F5 - G5 - - D5 - - F5 -', 'E5 - - C#5 - - E5 - G5 - - E5 - - - -']),
    ...four('n', 18, ['D5 - - - - - F5 - A5 - - - - - G5 -', 'F5 - - - - - D5 - A#4 - - - - - x -', 'D5 - - - - - F5 - A#5 - - - - - A5 -', 'G5 - - - - - E5 - C#5 - - - - - x -']) },
  drum: { h: '- - t - - - t - - - t - - - t -', a: 'h - o - h t o h t h o - h - o t', b: 'h t o - j t o h t h o e j - o e', y: 'y - - y - - y - - - y - y - - -' },
  song: [['z', 'c1 c2 c3 c4', '0 0 h h'], ['p', 'c1 c2 c3 c4', 'h'], ['a a a e', 'c1 c2 c3 c4', 'a'], ['a b a e', 'm1 m2 m3 m4', 'a'], ['c d c e', 'c1 c2 c3 c4', 'b'], ['a b a e', 'n1 n2 n3 n4', 'b'], ['z', 'm1 m2 m3 m4', 'y'], ['p p p e', 'n1 n2 n3 n4', 'h'], ['c d c e', 'c1 c2 c3 c4', 'b'], ['a b a e', 'm1 m2 m3 m4', 'b'], ['c d c e', 'n1 n2 n3 n4', 'b']] });

/* 187 in quarters, two bars in a pattern, D minor: a street corner, a kitchen chair as a drum. Salsa: claves three and two, a bass that comes too early, the piano in octaves */
const tumbao = (r, f, next) => `- - - ${f}/1 - - ${r}/1 - - - - ${f}/1 - - ${next}/1 -`;
OUT.corner = song({ title: 'Fire on the corner (salsa)', step: 8, loop: 4, kit: 'yqknga', vol: [15, 11, 13],
  roots: [['D3'], ['G2'], ['A2'], ['D3']],
  inst: [strum('Montuno piano', [0, 12, 0, 12], env([13, 2], [10, 3], [8, 4], [6, 5], [4, 5], [2, 5])), pulse('Trompeta', 14, 24, 9, { q: [1, 6, 11, 4, 14], p: { click: 1, vib: 140, delay: 12 } }), strum('Tres guitar', [0, 0, 12, 0], roll(13, 24))],
  sounds: [kick({ name: 'Cajon', f0: 80, sweep: 90, noise: .12, noiseFall: 40, decay: 16, frames: 6, gain: 1.6 }), wood('Baby bass', { frames: 12, decay: 4 }), snare({ frames: 6, gain: 1.7, f0: 260 }), shout('Ole', 'Ole', 24), shout('Hey', 'Hey', 12)],
  bass: { a1: tumbao('D3', 'A2', 'G2'), a2: tumbao('G2', 'D3', 'A2'), a3: tumbao('A2', 'E3', 'D3'), a4: tumbao('D3', 'A2', 'D3'), h: 'Hey - - A2/1 - - D3/1 - Hey - - A2/1 - - G2/1 -', o: 'Ole - - - - - D3/1 - - - - A2/1 - - D3/1 -', s: 'K - - K - - K - - - K - K - - -', e: 'S - - S - - S - S S - S S S S S' },
  lead: { ...four('p', 16, ['D4 F4 - A4 - D5 A4 - F4 - A4 - D5 - A4 F4', 'D4 G4 - A#4 - D5 A#4 - G4 - A#4 - D5 - A#4 G4', 'E4 G4 - A4 - C#5 A4 - G4 - A4 - C#5 - A4 G4', 'D4 F4 - A4 - D5 C#5 - D5 - A4 - F4 - E4 -']),
    ...four('m', 17, ['A5 - - - F5 - G5 A5 - - - x D5 - E5 -', 'G5 - - - D5 - G5 A#5 - - - x A5 - G5 -', 'E5 - - - C#5 - E5 G5 - - - x E5 - C#5 -', 'D5 - - F5 - - A5 - D5 - - - - x - -']), ...four('k', 17, ['D5 x D5 F5 - x A5 x - - D5 F5 - x - -', 'D5 x D5 G5 - x A#5 x - - A5 G5 - x - -', 'C#5 x E5 G5 - x A5 x - - G5 E5 - x - -', 'D6 - - A5 x - F5 x D5 x - - - - - -']),
    ...four('t', 18, ['D5 - - - F5 - - - E5 - D5 - A4 - - -', 'A#4 - - - D5 - - - G5 - F5 - D5 - - -', 'C#5 - - - E5 - - - G5 - E5 - C#5 - - -', 'D5 - - - A4 - - - F4 - - - x - - -']) },
  drum: { y: 'y - - y - - y - - - y - y - - -', a: 'y - q y - - y k - q y - y - k k', b: 'y a q y a n y k a q y a y n k k', g: 'g - - a g - a a g - - a g - a a', t: 'y - n y - n y n n - y n y n n n' },
  song: [['s', '0', 'y'], ['a1 a2 a3 a4', 'p1 p2 p3 p4', 'a'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'a a a t'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'b b b t'], ['h a2 h o', 'p1 p2 p3 p4', 'b'], ['a1 a2 a3 e', 't1 t2 t3 t4', 'g g g t'], ['h a2 h o', 'k1 k2 k3 k4', 'b b b t'], ['a1 a2 a3 e', 'm1 m2 m3 m4', 'b b b t'], ['h a2 h o', 'k1 k2 k3 k4', 'b b b t']] });

/* 107, G major: the first float comes round the bend. Samba: the big drum on two, sticks that never rest, a drum that laughs, a whistle, strummed little guitars */
OUT.samba = song({ title: 'First float at sunrise (samba)', step: 7, loop: 4, kit: 'esudagk', vol: [15, 11, 13],
  roots: [['G2'], ['E2'], ['A2'], ['D3']],
  inst: [strum('Cavaquinho', [0, 4, 7, 12], env([12, 1], [9, 2], [6, 2], [3, 2], [1, 2])), strum('Cavaquinho minor', [0, 3, 7, 12], env([12, 1], [9, 2], [6, 2], [3, 2], [1, 2])), adsr('Flauta', 1, 8, 10, 5, 12, { click: 2, vib: 90, delay: 10 }), ins('Apito', Array.from({ length: 14 }, (_, i) => i > 10 ? 12 - i + 2 : i % 2 ? 6 : 12), { vib: 500, delay: 0 })],
  sounds: [kick({ name: 'Surdo big', f0: 58, sweep: 45, sweepFall: 25, decay: 7, level: 1.2, frames: 14, gain: 1.8 }), wood('Seven strings', { frames: 7, gain: 1.8, top: 1000 }), kick({ name: 'Surdo hand', f0: 88, sweep: 30, decay: 20, frames: 6, gain: 1.3 }), snare({ name: 'Snare', frames: 5, gain: 1.6, noise: .5, noiseFall: 26 })],
  bass: { i: '- - - - K - - - - - - - K - - -', a: 'r - - r K - - r r - - r K - r -', b: 'r - S r K - S r r S - r K - S S', q: 'S - S S K - S S - S S - K - S S', e: 'S S - S K - S S S - S S K S S S' },
  lead: { c1: [16, 'G4 - G4 G4 - G4 - G4 G4 - G4 - G4 G4 - G4'], c2: [16, 'E4 - E4 E4 - E4 - E4 E4 - E4 - E4 E4 - E4'], c3: [17, 'A4 - A4 A4 - A4 - A4 A4 - A4 - A4 A4 - A4'], c4: [16, 'D4 - D4 D4 - D4 - D4 D4 - D4 - D4 D4 - D4'],
    ...four('m', 18, ['B5 - - A5 - G5 - - D5 - - G5 - B5 - -', 'B5 - - G#5 - - E5 - G#5 - - B5 - D6 - -', 'C6 - - B5 - A5 - - E5 - - A5 - C6 - -', 'A5 - - F#5 - - D5 - F#5 - - A5 - x - -']),
    ...four('n', 18, ['D6 - B5 - G5 - B5 - D6 - - B5 - - G5 -', 'E6 - D6 - B5 - G#5 - B5 - - D6 - - B5 -', 'C6 - A5 - E5 - A5 - C6 - - E6 - - C6 -', 'D6 - C6 - A5 - F#5 - D5 - - x - - - -']), w1: [19, 'D6 - - - D6 - - - D6 - D6 D6 - D6 - -'], w2: [19, 'D6 - D6 - - D6 - D6 - - D6 - D6 - D6 -'] },
  drum: { e: 'e - e - e e - e - e - e - e e -', a: 'e s e s e e s e s e s e s e e s', u: 'e s e s e u - e s e s e u - e s', v: 'u - - u - - u - - e u - e u - -', g: 'a a k a a a k k a a k a a k a k' },
  song: [['i', 'w1 w1 w1 w2', 'e'], ['q q q e', 'w1 w1 w1 w2', 'a a a u', [0]], ['a', 'c1 c2 c3 c4', 'a'], ['a a a e', 'm1 m2 m3 m4', 'u'], ['b b b e', 'n1 n2 n3 n4', 'u'], ['b', 'c1 c2 c3 c4', 'g'], ['q q q e', 'w1 w2 w1 w2', 'v', [0]], ['a a a e', 'm1 m2 m3 m4', 'g'], ['b b b e', 'n1 n2 n3 n4', 'u'], ['b b b e', 'c1 c2 c3 c4', 'v u v u']] });

/* 136 in quarters, two bars in a pattern, C major: a balcony, the sea is still. Bossa nova: no kick at all, a thumb and three fingers on nylon strings, a rim, a flute, a vibraphone */
const thumb = (r, f) => `${r}/1 - r2 ${f}/1 - r2 - ${f}/1 ${r}/1 - r2 ${f}/1 r2 - - ${f}/1`;
OUT.balcony = song({ title: 'Balcony with sea view (bossa nova)', step: 11, loop: 0, kit: 'east', vol: [15, 11, 9],
  roots: [['D3', 'F3 A3 C4 E4'], ['G2', 'F3 B3 D4 E4'], ['C3', 'E3 G3 B3 D4'], ['A2', 'G3 C#4 E4']],
  inst: [adsr('Sea flute', 4, 14, 9, 14, 12, { click: 2, vib: 140, delay: 16 }), ins('Vibraphone', throb(13, 64, 4, 10))],
  sounds: [kick({ name: 'Body knock', f0: 95, sweep: 60, decay: 25, frames: 4, gain: 1 }), wood('Nylon thumb', { frames: 12, decay: 4.5, gain: 1.5 }), stab('Nylon fingers', { sine: 0, saw: 0, frames: 10 })],
  bass: { a1: thumb('D3', 'A2'), a2: thumb('G2', 'D3'), a3: thumb('C3', 'G2'), a4: thumb('A2', 'E3'), s: 'r - - - - - r2 - - - r2 - - - - -', k: 'r - r2 K - r2 - r - - r2 K r2 - - K' },
  lead: { ...four('m', 16, ['A5 - - F5 - - E5 - - F5 - - C5 - - -', 'B4 - - D5 - - F5 - - E5 - - D5 - - -', 'E5 - - - - - D5 - B4 - - C5 - - G4 -', 'C#5 - - E5 - - G5 - - - - - - x - -']), ...four('v', 17, ['F5 - E5 - C5 - A4 - - C5 - - D5 - - -', 'F5 - D5 - B4 - G4 - - B4 - - D5 - - -', 'E5 - D5 - B4 - G4 - - A4 - - B4 - - -', 'G5 - E5 - C#5 - A4 - - - - - - - - -']) },
  drum: { e: 'e - - e - - e - - - e - - e - -', a: 'e s a e s a e s a s e s a e s a', s: 's - s - s - s - s - s - s - s -' },
  song: [['s', '0', 's'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'e'], ['a1 a2 a3 a4', 'v1 v2 v3 v4', 'a'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'a'], ['k', 'v1 v2 v3 v4', 'e'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'a']] });

/* 107, E minor: a floor of old wood, a red dress, nobody smiles. Tango: no drums, the bass and the piano march and then stumble in three, three, two; a bandoneon, a violin */
OUT.tango = song({ title: 'Old wood, red dress (tango)', step: 7, loop: 4, kit: 'gdep', vol: [15, 12, 11],
  roots: [['E2', 'G3 B3 E4'], ['A2', 'A3 C4 E4'], ['B2', 'A3 D#4 F#4'], ['E2', 'G3 B3 E4']],
  inst: [pulse('Bandoneon', 50, 43, 2, { q: [1, 5, 11, 2, 13], p: { mode: 'arp', arp: [0, 12, 0, 0] } }), adsr('Violin', 5, 16, 11, 9, 13, { vib: 220, delay: 9 }), pulse('Bandoneon low', 50, 40, 2, { q: [0, 5, 9, 2, 13], p: {} })],
  sounds: [kick({ name: 'Foot', f0: 70, sweep: 60, decay: 22, frames: 5, gain: 1.4 }), stab('Marcato', { saw: .6, sine: .5, top: 700, fall: 18, frames: 9, decay: 6, padLevel: 1.6, gain: 2.8 }), wood('Double bass', { saw: .3, frames: 12, gain: 2.6 })],
  bass: { m: 'r - - - r - - - r - - - r - - -', t: 'r - - r - - r - r - - r - - r -', s: 'r2 - - - - - - - r2 - - - - - - -', c: 'r - - - r - r - K - - - r - r r', e: 'r - - r - - r - r - K - r - - -', f: 'r - - r - - K - B2/1 - - - r - - -' },
  lead: { ...four('b', 16, ['E5 - x D#5 - x E5 - G5 - x F#5 - x E5 -', 'C5 - x B4 - x C5 - E5 - x D5 - x C5 -', 'F#5 - x D#5 - x B4 - A5 - x F#5 - x D#5 -', 'E5 - x B4 - x G4 - E4 - - - - x - -']),
    ...four('v', 17, ['B5 - - - - - - - G5 - - - F#5 - E5 -', 'A5 - - - - - - - E5 - - - G5 - A5 -', 'B5 - - - - - A5 - F#5 - - - D#5 - F#5 -', 'G5 - - - F#5 - - - E5 - - - - - x -']),
    ...four('l', 18, ['E4 x E4 x G4 - F#4 x E4 x B3 x E4 - - x', 'A4 x A4 x C5 - B4 x A4 x E4 x A4 - - x', 'B4 x B4 x D#5 - C5 x B4 x A4 x F#4 - - x', 'E4 x G4 x B4 - E5 x E4 x x - - - - -']),
    ...four('r', 16, ['B4 C5 B4 A#4 B4 - E5 - G5 F#5 E5 D#5 E5 - x -', 'E5 F5 E5 D#5 E5 - A5 - C6 B5 A5 G5 E5 - x -', 'F#5 G5 F#5 F5 F#5 - B5 - A5 G5 F#5 E5 D#5 - x -', 'E5 - x B4 - x G4 - E4 - - - E5 x - -']) },
  drum: { g: '- - g - - - g - - - g - - - g -', d: 'd - - d - - d - d - - d - - d -', p1: '- - E3/p - G3/p - B3/p - - - E4/p - B3/p - G3/p -', p2: '- - A3/p - C4/p - E4/p - - - A4/p - E4/p - C4/p -', p3: '- - B3/p - D#4/p - F#4/p - - - A4/p - F#4/p - D#4/p -', p4: '- - E3/p - G3/p - B3/p - E4/p - - - e - e -' },
  song: [['m', '0', '0'], ['m m m c', 'l1 l2 l3 l4', '0'], ['m m m c', 'b1 b2 b3 b4', 'g'], ['t t t e', 'b1 b2 b3 b4', 'd'], ['s', 'v1 v2 v3 v4', 'p1 p2 p3 p4'], ['m m m c', 'v1 v2 v3 v4', 'p1 p2 p3 p4'], ['t t t e', 'r1 r2 r3 r4', 'd'], ['s', 'l1 l2 l3 l4', '0'], ['t t t e', 'b1 b2 b3 b4', 'g'], ['t t t e', 'v1 v2 v3 v4', 'd'], ['t t t f', 'r1 r2 r3 r4', 'd']] });

/* 93, B minor: noon, no shade, a car with the boot full of loudspeakers. Reggaeton: the dembow beat, steel drums, a guitar plucked so fast that it trembles */
OUT.asphalt = song({ title: 'Hot asphalt (reggaeton)', step: 8, loop: 4, kit: 'aenyqkj', vol: [15, 11, 11],
  roots: [['B2'], ['G2'], ['E2'], ['F#2']],
  inst: [strum('Steel drum', [0, 12, 0, 24], throb(13, 30, 3, 6)), ins('Trembling guitar', roll(14, 60), { vib: 60, delay: 20 }), ins('Marimba', env([13, 1], [10, 2], [6, 3], [3, 3], [1, 3]), { mode: 'arp', arp: [0, 0, 0, 24] })],
  sounds: [kick({ frames: 8, gain: 2.3, f0: 45, decay: 8 }), bass('Boot sub', { saw: 0, sq: .15, sine: 1, top: 500, fall: 12, damp: .7, bend: .3, bendFall: 40, decay: 3, gain: 2, frames: 14 }), snare({ frames: 7, gain: 2.1, f0: 230, noise: .4 }), shout('Hey', 'Hey', 13, { speed: .85 }), shout('Ah', 'Ah', 16)],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - - S K - S - K - - S K - S -', b: 'K - r S K r S - K - r S K r S -', c: 'K - r S K r S - K - Hey - K r S -', d: 'Ah - - S K r S - K - r S K - Hey -', e: 'K - r S K r S - K S S S S S S S', p: 'r - - - - - - - r - - - - - r -' },
  lead: { ...four('s', 16, ['B4 - - D5 - - F#5 - - D5 - - F#5 - - -', 'B4 - - D5 - - G5 - - D5 - - B4 - - -', 'G4 - - B4 - - E5 - - B4 - - G4 - - -', 'A#4 - - C#5 - - F#5 - - E5 - - C#5 - - -']),
    ...four('m', 17, ['F#5 - - - - - E5 - D5 - - - C#5 - D5 -', 'B4 - - - - - D5 - G5 - - - F#5 - x -', 'E5 - - - - - G5 - B5 - - - A5 - G5 -', 'F#5 - - - A#5 - - - C#5 - - - - - x -']),
    ...four('w', 18, ['B4 - B4 D5 - B4 F#5 - B4 - D5 B4 - D5 F#5 -', 'B4 - B4 D5 - B4 G5 - B4 - D5 B4 - D5 G5 -', 'B4 - B4 E5 - B4 G5 - B4 - E5 B4 - E5 G5 -', 'A#4 - A#4 C#5 - A#4 F#5 - A#4 - C#5 E5 - C#5 F#5 -']) },
  drum: { a: 'a - a a a - a a a - a a a - a a', b: 'a a a e a a e a a a a e a a e a', c: 'a q a e a k e a a q a e a k e k', y: 'y - - y - - y - - - y - y - - -', n: 'a q a e a k e a n - n n - n n n' },
  song: [['p', 's1 s2 s3 s4', '0 0 y y'], ['a', 's1 s2 s3 s4', 'a'], ['b b b e', 's1 s2 s3 s4', 'b b b n'], ['c b c e', 'm1 m2 m3 m4', 'c c c n'], ['d b d e', 'w1 w2 w3 w4', 'b'], ['p', 'm1 m2 m3 m4', 'y'], ['b b b e', 'w1 w2 w3 w4', 'c c c n'], ['d c d e', 'm1 m2 m3 m4', 'c c c n'], ['c b c e', 's1 s2 s3 s4', 'c']] });

/* ---- metal, funk, orient, own tunes. More sounds for channel 3: crash, darbuka, finger cymbals, tabla, a church bell ---- */
Object.assign(HAT, {
  C: noisy('Crash', env([12, 1], [10, 2], [8, 3], [6, 4], [4, 5], [3, 4], [2, 4], [1, 4]).map((v, i) => [6 + i % 3 * 3, v])), D: hit('Doum', 0, [[62, 13], [66, 12], [70, 9], [73, 6], [75, 3], [75, 1]]), T: hit('Tek', 1, [[11, 10], [11, 5], [11, 2]]), Z: hit('Finger cymbals', 0, [[1, 8], [1, 6], [1, 5], [1, 4], [1, 3], [1, 2], [1, 1]]),
  N: hit('Tabla na', 1, [[19, 11], [19, 9], [19, 6], [19, 4], [19, 2], [19, 1]]), G: hit('Tabla ge', 0, [[84, 13], [76, 13], [67, 11], [60, 9], [55, 7], [52, 5], [50, 3], [50, 1]]), B: hit('Church bell', 1, env([12, 2], [10, 4], [8, 6], [6, 8], [4, 10], [2, 10], [1, 8]).map((v, i) => [i % 2 ? 28 : 47, v])) });

/* 187, E minor with a flat second: a foundry, sparks, no brakes. Thrash metal: the kick sits inside the muted chords, so both play sixteenths together; two guitars in one voice, a solo without mercy */
OUT.foundry = song({ title: 'Iron foundry (thrash metal)', step: 4, loop: 4, kit: 'hocrClm', vol: [15, 10, 13],
  roots: [['E2'], ['C3'], ['D3'], ['A2']],
  inst: [pulse('Twin lead', 34, 14, 7, { q: [0, 10, 11, 8, 14], p: { click: 1, vib: 160, delay: 8 } }), pulse('Shredder', 26, 10, 13, { q: [0, 4, 9, 2, 14], p: { click: 1 } }), ins('Pinch harmonic', env([14, 3], [13, 5], [11, 8], [8, 10], [5, 10], [2, 8]), { mode: 'arp', arp: [0, 19, 12, 24], click: 2, vib: 400, delay: 5 })],
  sounds: [kick({ frames: 5, gain: 2.4 }), guitar('Palm mute', { mute: .85, drive: 20, tone: 620, frames: 4 }), guitar('Mute and kick', { mute: .8, drive: 20, tone: 680, kick: 1, frames: 5 }), guitar('Open chord', { drive: 16, tone: 850, frames: 12 }), snare({ frames: 5, gain: 2.4 }), guitar('Chord and kick', { drive: 14, tone: 850, kick: 1.1, frames: 14 })],
  bass: { a: 'E2/2 E2/1 E2/1 E2/2 S E2/1 F2/3 - E2/2 E2/1 E2/1 E2/2 S E2/1 G2/3 -', b: 'E2/2 E2/1 E2/1 E2/2 S E2/1 F2/3 - A#2/3 - - A2/3 S - G2/3 -', g: 'E2/2 - E2/1 E2/1 S - E2/1 E2/1 E2/2 - E2/1 E2/1 S - F2/3 -', h: 'E2/2 - E2/1 E2/1 S - E2/1 E2/1 A#2/3 - A2/3 - S - F2/3 -',
    c: 'r5 - - - S - r2 r2 r2 - r3 - S - r2 r2', d: 'r2 r2 r2 r2 S r2 r2 r2 r2 r2 r2 r2 S r2 r2 r2', e: 'r2 r2 r2 r2 S r2 r2 r2 S S K K S S S S', o: 'E2/5 - - - - - - - - - - - - - - -', p: 'A#2/5 - - - - - - - F2/5 - - - - - - -', q: 'S - - S - - S - S S S S S S S S' },
  lead: { ...four('m', 16, ['B5 - - - G5 - - - E5 - - - F#5 - G5 -', 'E5 - - - - - G5 - C6 - - - B5 - x -', 'A5 - - - F#5 - - - D5 - - - E5 - F#5 -', 'E5 - - - C5 - - - A4 - - - - - x -']),
    ...four('s', 17, ['E6 B5 G5 B5 E6 B5 G5 E5 B5 G5 E5 G5 B5 E6 D6 B5', 'C6 G5 E5 G5 C6 G5 E5 C5 G5 E5 C5 E5 G5 C6 E6 C6', 'D6 A5 F#5 A5 D6 A5 F#5 D5 A5 F#5 D5 F#5 A5 D6 E6 D6', 'C6 A5 E5 A5 C6 A5 E5 C5 A5 E5 C5 E5 A5 C6 B5 A5']),
    r1: [17, 'E5 - x - - - F5 - x - - - - - G5 -'], r2: [17, 'E5 - x - - - F5 - A#5 - - A5 - - G5 x'], y1: [18, 'x - - - - - - - - - - - E5 - - -'], y2: [18, 'x - - - - - - - E5 - - - - - x -'] },
  drum: { C: 'C - - - - - - - - - - - - - - -', h: 'h - h - h - h - h - h - h - o -', r: 'r - r - r - r - r - r - r - r -', k: 'C - - - r - r - r - r - r - r -', t: 'r - r - r - r - m m m m l l l l' },
  song: [['o p o q', '0', 'C C C t'], ['a b', '0', 'k r h t'], ['a b', 'r1 r2', 'h h h t'], ['g h', 'y1 y2', 'h h h t'], ['a b', 'r1 r2', 'r'], ['c c c e', 'm1 m2 m3 m4', 'k r r t'], ['d d d e', 'm1 m2 m3 m4', 'r r r t'], ['o p o q', 'y1 y2', 'C'], ['g h', '0', 'k r r t'], ['d d d e', 's1 s2 s3 s4', 'r'], ['d d d e', 's1 s2 s3 s4', 'r r r t'], ['a b', 'r1 r2', 'k r r t'], ['c c c e', 'm1 m2 m3 m4', 'k r r t'], ['d d d e', 'm1 m2 m3 m4', 'k r r t']] });

/* 68, B minor with a flat second and a tritone: a bell in the fog, a procession that will not end. Doom metal: chords that ring for a whole second, an organ, a guitar that weeps; once it wakes up and runs */
OUT.rust = song({ title: 'Procession of rust (doom metal)', step: 11, loop: 0, kit: 'BrClto', vol: [15, 11, 12],
  roots: [['B1'], ['C2'], ['F2'], ['D2']],
  inst: [adsr('Funeral organ', 3, 6, 9, 20, 11, { mode: 'arp', arp: [0, 7, 12, 7] }), pulse('Weeping lead', 40, 16, 3, { q: [2, 20, 11, 16, 14], p: { vib: 260, delay: 12 } })],
  sounds: [kick({ frames: 10, gain: 2.2, f0: 42, decay: 7 }), guitar('Tombstone', { drive: 24, tone: 700, mute: 0, kick: .9, frames: 30 }), guitar('Drag', { drive: 24, tone: 600, mute: .55, frames: 11 }), snare({ frames: 14, gain: 2.3, noiseFall: 7, decay: 12, f0: 150 }), guitar('Gallop', { drive: 20, tone: 620, mute: .8, kick: .8, frames: 6 })],
  bass: { o: 'r - - - - - - - - - - - - - - -', a: 'r - - - S - - - r2 - r2 - S - r2 -', b: 'r - - - S - r2 - r - - - S - K -', f: 'r4 r4 r4 r4 S r4 r4 r4 r4 r4 r4 r4 S r4 r4 r4', e: 'r - - - S - r2 - K - S - S S S S' },
  lead: { ...four('g', 16, ['B3 - - - - - - - D4 - - - - - - -', 'C4 - - - - - - - E4 - - - - - - -', 'F4 - - - - - - - C4 - - - - - - -', 'D4 - - - - - - - F#4 - - - - - x -']),
    ...four('m', 17, ['F#5 - - - - - D5 - B4 - - - D5 - F#5 -', 'G5 - - - - - E5 - C5 - - - - - x -', 'A5 - - - - - F5 - C5 - - - F5 - A5 -', 'F#5 - - - - - E5 - D5 - - - - - x -']) },
  drum: { B: 'B - - - - - - - - - - - - - - -', a: 'C - - - t - - - t - - - t - - -', r: 'r - t - r - t - r - t - r - o -', f: 'r - r - r - r - r - r - r - r -', e: 'r - t - r - t - l l l l l l l l' },
  song: [['0 o', 'g1 g2 g3 g4', 'B'], ['a', 'g1 g2 g3 g4', 'a r a r'], ['a a a e', 'm1 m2 m3 m4', 'a r a e'], ['b b b e', 'm1 m2 m3 m4', 'r r r e'], ['f f f e', 'm1 m2 m3 m4', 'f f f e'], ['o', 'g1 g2 g3 g4', 'B']] });

/* 107, E with a seventh and a ninth: a thumb, two fingers, a hat that is too big. Slap funk: the bass is the star, the clavinet scratches between, horns answer in chords */
OUT.thumbs = song({ title: 'Big hat, busy thumb (slap funk)', step: 7, loop: 4, kit: 'hocjst', vol: [15, 11, 11],
  roots: [['E2'], ['E2'], ['A2'], ['B2']], chords: { E9: 'G#4 B4 D5 F#5', A9: 'G4 B4 C#5 E5', B7: 'F#4 A4 B4 D#5' },
  inst: [pulse('Clavinet', 12, 22, 15, { e: env([14, 1], [10, 2], [6, 2], [3, 2]), p: { click: 1 } }), ins('Horn section', env([9, 1], [13, 5], [11, 4], [8, 4], [4, 4], [2, 3]), { mode: 'chord', slow: 0, click: 1 }), pulse('Alto sax', 22, 34, 6, { q: [1, 7, 11, 5, 13], p: { click: 2, vib: 170, delay: 11 } })],
  sounds: [kick({ frames: 6, gain: 2 }), guitar('Slap', { chord: 'one', drive: 2.5, tone: 900, mute: .3, pick: 1, gain: 1.6, frames: 7 }), guitar('Pop', { chord: 'one', drive: 6, tone: 970, mute: .55, pick: 1, gain: 1.7, frames: 5 }), guitar('Thumb on the one', { chord: 'one', drive: 2.5, tone: 900, mute: .2, pick: 1, kick: .9, gain: 1.6, frames: 9 }), snare({ frames: 6, gain: 2, f0: 200 })],
  bass: { a1: 'E2/3 - - E3/2 S - E2/1 - D3/2 E2/1 - E3/2 S - G2/1 G#2/1', a2: 'E2/3 - - E3/2 S - E2/1 E2/1 - E2/1 D3/2 E3/2 S B2/1 D3/2 E3/2', a3: 'A2/3 - - A3/2 S - A2/1 - G3/2 A2/1 - A3/2 S - C3/1 C#3/1', a4: 'B2/3 - - B3/2 S - B2/1 - A3/2 B2/1 - B2/1 S S K S',
    b: 'K - - - S - - K - K - - S - K -', h: 'E2/3 - - - - - E3/2 - E2/3 - - - - - E3/2 E3/2' },
  lead: { ...four('c', 16, ['E4 - x E4 G4 - E4 - D4 E4 - x G4 A4 G4 E4', 'E4 - x E4 G4 - A4 - B4 A4 - x G4 E4 D4 x', 'A4 - x A4 C5 - A4 - G4 A4 - x C5 D5 C5 A4', 'B4 - x B4 D5 - B4 - A4 B4 - x D#5 F#5 B4 x']),
    ...four('h', 17, ['x - - - - - - E9 - - E9 - - - - -', 'x - - - - - - E9 - E9 - - E9 - - -', 'x - - - - - - A9 - - A9 - - - - -', 'B7 - - B7 - - B7 - - - B7 - B7 - - -']),
    ...four('m', 18, ['B5 - - G#5 - - F#5 - E5 - - - D5 - E5 -', 'B4 - D5 - E5 - - - x - - - E5 - G5 -', 'C#6 - - A5 - - G5 - E5 - - - C#5 - E5 -', 'D#5 - - F#5 - - A5 - B5 - - - - - x -']) },
  drum: { a: 'h t h h c t h t h t o - c t h h', b: 'h t h h c h o - h t h o c t h o', j: 'j - - - j - - - j - - - j - - -', s: 's s s s s s s s s s s s s s s s' },
  song: [['h', '0', 'j'], ['a1 a2 a1 a2', '0', 'a', [0]], ['a1 a2 a3 a4', 'c1 c2 c3 c4', 'a'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'b'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'a'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'b'], ['b', 'c1 c2 c3 c4', 's'], ['h', 'h1 h2 h1 h2', 'j', [0]], ['a1 a2 a3 a4', 'c1 c2 c3 c4', 'b'], ['a1 a2 a3 a4', 'h1 h2 h3 h4', 'b'], ['a1 a2 a3 a4', 'm1 m2 m3 m4', 'b']] });

/* 93, C minor: a spaceship in a car park, silver boots. Synth funk: a rubber bass, claps as wide as a street, a thin high voice that wobbles, a crowd that answers */
OUT.boots = song({ title: 'Silver boots landing (synth funk)', step: 8, loop: 4, kit: 'hocjtZ', vol: [15, 11, 12],
  roots: [['C2'], ['C2'], ['F2'], ['G2']], chords: { Cm7: 'A#4 C5 D#5 G5', Fm7: 'G#4 C5 D#5 F5', G7: 'F4 B4 D5 G5' },
  inst: [adsr('High worm', 1, 10, 9, 8, 13, { vib: 330, delay: 6 }), ins('Space keys', throb(12, 30, 5, 4), { mode: 'chord', slow: 0 }), pulse('Robot choir', 50, 10, 27, { q: [0, 6, 10, 4, 13], p: {} })],
  sounds: [kick({ frames: 8, gain: 2.1 }), bass('Rubber bass', { saw: .9, sq: .4, top: 1500, fall: 8, damp: .16, bend: .35, bendFall: 25, decay: 4, gain: 1.9, frames: 9 }), bass('Rubber long', { saw: .9, sq: .4, top: 700, fall: 3, damp: .16, bend: 0, decay: 2, gain: 1.9, frames: 16 }), snare({ frames: 9, gain: 2.1, noise: .5, noiseFall: 11 }), shout('Oh', 'Oh', 17), shout('Yeah', 'Yeah', 20)],
  bass: { a1: 'K - C2/1 - S - - C2/1 K A#2/1 - C3/1 S - G2/1 A#2/1', a2: 'K - C2/1 - S - C3/1 - K C2/1 - D#2/1 S - C2/2 -', a3: 'K - F2/1 - S - - F2/1 K D#3/1 - F3/1 S - C3/1 D#3/1', a4: 'K - G2/1 - S - - G2/1 K - G2/1 B2/1 S S K S', o: 'K - C2/1 - S - Oh - - - K - S - C2/1 C2/1', y: 'K - G2/1 - S - Yeah - - - - - S - S S', p: 'r2 - - - - - - - r2 - - - - - r -' },
  lead: { ...four('w', 16, ['G5 - - - D#5 - F5 - G5 - - - A#5 - G5 -', 'C6 - - - - - A#5 - G5 - - - - - x -', 'G#5 - - - F5 - G5 - G#5 - - - C6 - G#5 -', 'B5 - - - G5 - F5 - D5 - - - - - x -']),
    ...four('k', 17, ['- - Cm7 - - - - Cm7 - - Cm7 - - - - -', '- - Cm7 - - - - Cm7 - - Cm7 - - - Cm7 -', '- - Fm7 - - - - Fm7 - - Fm7 - - - - -', '- - G7 - - - - G7 - - G7 - G7 - - -']),
    ...four('r', 18, ['C5 - C5 x D#5 - C5 - G5 - F5 D#5 - x C5 -', 'C5 - C5 x D#5 - F5 - G5 - - - - - x -', 'F5 - F5 x G#5 - F5 - C6 - G#5 F5 - x F5 -', 'G5 - G5 x B5 - G5 - D5 - - - - - x -']) },
  drum: { a: 'h - h h c - h - h h - h c - o -', b: 'h t h o c - h t h o - h c t o t', c: 'j - - - c - - - j - j - c - - -', z: 'Z - - - - - - - - - - - Z - Z -' },
  song: [['p', '0', 'z'], ['a1 a2 a3 a4', 'k1 k2 k3 k4', 'a'], ['a1 a2 a3 a4', 'w1 w2 w3 w4', 'a'], ['o a2 a3 y', 'r1 r2 r3 r4', 'b'], ['a1 a2 a3 a4', 'w1 w2 w3 w4', 'b'], ['p', 'k1 k2 k3 k4', 'c'], ['o a2 a3 y', 'r1 r2 r3 r4', 'b'], ['a1 a2 a3 a4', 'w1 w2 w3 w4', 'b'], ['o a2 a3 y', 'k1 k2 k3 k4', 'b']] });

/* 125, D hijaz (D, E flat, F sharp, G, A, B flat, C): lamps in an alley, mint tea, somebody starts to dance. The maqsum rhythm on a goblet drum, an oud, a reed flute, a loud pipe */
OUT.lamps = song({ title: 'Lamps in the alley (oriental dance)', step: 6, loop: 4, kit: 'DTZasg', vol: [15, 11, 13],
  roots: [['D2'], ['D2'], ['G2'], ['C2']],
  inst: [ins('Oud', roll(14, 5).concat(env([8, 3], [6, 4], [4, 5], [2, 5])), { click: 1 }), adsr('Ney', 5, 12, 10, 12, 12, { click: 4, vib: 190, delay: 13 }), adsr('Zurna', 0, 4, 11, 2, 12, { wave: 'buzz' }), ins('Oud tremolo', roll(13, 40))],
  sounds: [kick({ name: 'Frame drum', f0: 74, sweep: 60, sweepFall: 30, decay: 10, frames: 9, gain: 1.7 }), guitar('Low oud', { chord: 'one', drive: 1.6, tone: 800, mute: .25, pick: .7, gain: 1.6, frames: 9 }), snare({ name: 'Snare', frames: 5, gain: 1.5, f0: 280, noise: .4 }), guitar('Oud octave', { chord: 'octave', drive: 2, tone: 900, mute: .1, pick: .8, gain: 1.5, frames: 20 })],
  bass: { o: 'r3 - - - - - - - - - - - - - - -', a: 'K - r - - r r - K - r - S - r -', b: 'K - S r - r S - K - r - S - S r', c: 'K r r - K r r - K r r - S r S r', e: 'K - S r - r S - K - S S S S S S' },
  lead: { ...four('u', 16, ['D5 D#5 F#5 D#5 D5 - C5 - D5 - - - A4 - C5 -', 'D5 D#5 F#5 G5 F#5 - D#5 - D5 - - - - - x -', 'G5 F#5 G5 A5 A#5 - A5 - G5 - - - F#5 - G5 -', 'D#5 D5 C5 D5 D#5 - G5 - C5 - - - D5 - D#5 -']),
    ...four('n', 17, ['A5 - - - - - A#5 - A5 - - - F#5 - A5 -', 'F#5 - - - G5 - D#5 - D5 - - - - - x -', 'A#5 - - - - - A5 - G5 - - - A#5 - D6 -', 'C6 - - - - - G5 - D#5 - - - - - x -']),
    ...four('z', 18, ['D5 D5 D#5 D5 F#5 - D#5 D5 A5 - G5 F#5 G5 F#5 D#5 D5', 'F#5 F#5 G5 F#5 A5 - G5 F#5 D5 - D#5 F#5 D5 - x -', 'G5 G5 A5 G5 A#5 - A5 G5 D6 - C6 A#5 A5 G5 F#5 G5', 'D#5 D#5 F5 D#5 G5 - D#5 C5 C5 - D5 D#5 D5 C5 A#4 C5']), t1: [19, 'D5 - - - - - - - D#5 - - - F#5 - - -'], t2: [19, 'G5 - - - F#5 - D#5 - D5 - - - - - x -'] },
  drum: { m: 'D - T - - - T - D - - - T - - -', a: 'D a T a a a T a D a a a T a T T', b: 'D T T Z a T T a D a T Z T T T T', z: 'Z - - - - - Z - - - - - Z - - -' },
  song: [['o', 't1 t2 t1 t2', 'z', [0]], ['a', '0', 'm', [0]], ['a a a b', 'u1 u2 u3 u4', 'a'], ['b b b e', 'u1 u2 u3 u4', 'b'], ['b b b e', 'n1 n2 n3 n4', 'a'], ['c c c e', 'z1 z2 z3 z4', 'b'], ['o', 'n1 n2 n3 n4', 'z'], ['a', 'u1 u2 u3 u4', 'm'], ['c c c e', 'z1 z2 z3 z4', 'b'], ['b b b e', 'n1 n2 n3 n4', 'b'], ['c c c e', 'z1 z2 z3 z4', 'b']] });

/* 107, C bhairav (C, D flat, E, F, G, A flat, B): a palace of glass, a hundred dancers. A sitar over a drone that never stops, tabla, the big dhol, a bamboo flute, a crowd that shouts */
OUT.mirrors = song({ title: 'Hundred dancers (Indian film dance)', step: 7, loop: 4, kit: 'NGZasc', vol: [15, 11, 13],
  roots: [['C2'], ['C2'], ['F2'], ['C2']],
  inst: [pulse('Sitar', 8, 26, 11, { e: env([15, 1], [12, 2], [10, 3], [8, 5], [6, 7], [4, 9], [2, 9]), p: { click: 1, vib: 90, delay: 6 } }), adsr('Bansuri', 4, 14, 10, 12, 12, { click: 2, vib: 230, delay: 12 }), strum('Santoor', [0, 12, 0, 12], roll(13, 18))],
  sounds: [kick({ name: 'Dhol low', f0: 60, sweep: 110, noise: .06, noiseFall: 60, frames: 9, gain: 2 }), guitar('Tanpura', { chord: 'octave', drive: 3, tone: 900, mute: 0, pick: .4, gain: 1.4, frames: 26 }), snare({ name: 'Snare', f0: 320, sweep: 160, noise: .25, noiseFall: 45, decay: 26, frames: 5, gain: 1.9 }), guitar('Drone', { chord: 'one', drive: 3, tone: 850, mute: .2, pick: .5, gain: 1.6, frames: 7 }), shout('Hey', 'Hey', 12, { kick: .5 })],
  bass: { o: 'r - - - - - - - r - - - - - - -', a: 'K - S r3 - S K - K - S r3 - S K S', b: 'K r3 S K r3 S K r3 K r3 S K r3 S K S', h: 'Hey - - r3 - S K - K - S K - S K S', e: 'K r3 S K r3 S K S Hey - - - S S S S' },
  lead: { ...four('s', 16, ['C5 C4 E5 C4 F5 E5 C#5 C4 C5 - C4 B4 C5 C4 G4 C4', 'E5 C4 G5 C4 G#5 G5 F5 C4 E5 - C4 C#5 C5 C4 B4 C4', 'F5 C4 G#5 C4 C6 G#5 F5 C4 F5 - C4 E5 C#5 C4 E5 C4', 'G5 F5 E5 C#5 C5 - C4 B4 C5 - - - - - x -']),
    ...four('b', 17, ['G5 - - - - - G#5 - G5 - - - E5 - F5 -', 'E5 - - - - - C#5 - C5 - - - - - x -', 'C6 - - - - - G#5 - F5 - - - G#5 - G5 -', 'E5 - F5 - E5 - C#5 - C5 - - - - - x -']),
    ...four('t', 18, ['C5 - - - E5 - - - G5 - - - G#5 - G5 -', 'E5 - - - F5 - E5 - C5 - - - - - x -', 'F5 - - - G#5 - - - C6 - - - G#5 - F5 -', 'G5 - F5 - E5 - C#5 - C5 - - - - - x -']) },
  drum: { z: 'Z - - - - - - - Z - - - - - - -', n: 'N - G - - N N - N - G - N N G -', a: 'N a G a N N a N G a N a N N G N', c: 'N c G a c N a N G a c a N c G c' },
  song: [['o', 't1 t2 t3 t4', 'z'], ['o', 's1 s2 s3 s4', 'n'], ['a', 's1 s2 s3 s4', 'a'], ['h a h e', 'b1 b2 b3 b4', 'a'], ['b b b e', 't1 t2 t3 t4', 'c'], ['h b h e', 's1 s2 s3 s4', 'c'], ['o', 'b1 b2 b3 b4', 'n'], ['a a a e', 'b1 b2 b3 b4', 'a'], ['h b h e', 's1 s2 s3 s4', 'c'], ['h b h e', 't1 t2 t3 t4', 'c']] });

/* ---- far east: the music of karate and fighting games. Sakura is an old song, the other three are own tunes. More sounds for channel 3: taiko, wood block, gong ---- */
Object.assign(HAT, {
  W: hit('Taiko', 1, [[66, 15], [80, 14], [91, 12], [98, 10], [102, 8], [104, 6], [105, 4], [105, 2]]), U: hit('Wood block', 1, [[6, 11], [6, 6], [6, 2]]),
  O: hit('Gong', 1, env([13, 3], [11, 5], [9, 6], [7, 8], [5, 8], [3, 8], [1, 6]).map((v, i) => [i % 2 ? 83 : 59, v])) });
const koto = (o = {}) => ins('Koto string', env([14, 1], [11, 2], [9, 3], [7, 4], [5, 6], [4, 7], [3, 8], [2, 8], [1, 6]), { click: 1, ...o }), reed = (o = {}) => adsr('Shakuhachi', 5, 14, 10, 14, 12, { click: 3, vib: 240, delay: 14, ...o });
const taiko = (o = {}) => kick({ name: 'Big taiko', f0: 52, sweep: 120, sweepFall: 24, decay: 9, noise: .05, noiseFall: 50, frames: 10, gain: 2, ...o });

/* 150, A with the notes B C E F: Sakura, a song from old Japan (Edo period, author unknown). One bar = one pattern, 14 bars; the part w* is own */
const petals = four('s', 16, ['A4 - - - A4 - - - B4 - - - - - - -', 'A4 - - - A4 - - - B4 - - - - - x -', 'A4 - - - B4 - - - C5 - - - B4 - - -', 'A4 - - - B4 - A4 - F4 - - - - - x -', 'E4 - - - C4 - - - E4 - - - F4 - - -', 'E4 - - - E4 - C4 - B3 - - - - - x -', 'E4 - - - F4 - - - B4 - A4 - F4 - - -', 'E4 - - - - - - - - - - - - - x -']);
const petalRow = k => [1, 2, 3, 4, 5, 6, 3, 4, 5, 6, 1, 2, 7, 8].map(q => k + q).join(' '), petalRoot = [0, 0, 0, 1, 0, 2, 0, 1, 0, 2, 0, 0, 1, 2], fourteen = (a, b, e) => `${a} ${a} ${a} ${b} ${a} ${b} ${a} ${b} ${a} ${b} ${a} ${a} ${b} ${e}`;
OUT.sakura = song({ title: 'Cherry blossoms (Sakura)', step: 5, loop: 14, kit: 'WUOhoc', vol: [15, 12, 12],
  roots: [['A2', 'A3 E4 A4'], ['F2', 'A3 C4 F4'], ['E2', 'E3 B3 E4'], ['D2', 'A3 D4 F4']],
  inst: [koto(), reed(), koto({ name: 'Koto pair', mode: 'arp', arp: [0, 12, 0, 12] }), pulse('Temple lead', 48, 24, 4, { q: [1, 13, 10, 10, 13], p: { click: 1, vib: 120, delay: 12 } })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Garden bass', { saw: .6, sq: .2, top: 800, fall: 13, damp: .35, bend: 0, decay: 5, gain: 1.7, frames: 7 }), snare({ frames: 6, gain: 2 }), strings('Paper walls', 24), taiko()],
  bass: { o: 'r3 - - - - - - - - - - - - - - -', t: 'r4 - - - - - r4 - r4 - - - - - - -', a: 'K - r - K - r - K - r - K - r -', b: 'K - r r K - r - K - r r K r r r', e: 'K - r r K - r - K - S - S S S S' },
  lead: { ...petals, ...up(petals, 'h', 12), ...Object.fromEntries(Object.entries(up(petals, 'l', 12)).map(([k, [, t]]) => [k, [19, t]])), ...Object.fromEntries(Object.entries(petals).map(([k, [, t]]) => ['f' + k, [17, t]])),
    ...four('w', 18, ['A4 - E5 A4 - E5 F5 - E5 - C5 B4 - C5 B4 -', 'A4 - C5 F4 - C5 E5 - F5 - E5 C5 - B4 C5 -', 'D5 - F5 A4 - F5 E5 - D5 - F5 E5 - C5 B4 -', 'E5 - B4 E4 - B4 C5 - B4 - A4 F4 E4 - x -']) },
  drum: { g: 'O - - - - - - - - - - - - - - -', u: '- - - - - - - - - - - - U - - -', w: 'W - - - U - - - W - W - U - - -', h: 'h - o - c - o - h - o - c - o -', i: 'h h o h c h o h h h o h c U o U', f: 'W - W - W - W - W W W W W W W W' },
  song: [[fourteen('o', 'o', 'o'), petalRow('s'), 'g 0 0 u 0 u 0 u 0 u g 0 0 u', petalRoot], [fourteen('t', 'o', 't'), petalRow('fs'), 'w w w w w w w w w w w w w f', petalRoot], [fourteen('a', 'b', 'e'), petalRow('hs'), fourteen('h', 'h', 'f'), petalRoot],
    ['a a a b a a a e', 'w1 w2 w3 w4', 'i i i i i i i f', [0, 1, 3, 2]], [fourteen('b', 'b', 'e'), petalRow('ls'), fourteen('i', 'i', 'f'), petalRoot], ['t', 'w1 w2 w3 w4', 'w w w f', [0, 1, 3, 2]], [fourteen('b', 'b', 'e'), petalRow('hs'), fourteen('i', 'i', 'f'), petalRoot]] });

/* 93, E with the notes F A B C: a garden of raked stones, two men who do not blink. Drums, a flute, silence; then the first blow */
OUT.stones = song({ title: 'Bare feet on stone (karate game style)', step: 8, loop: 4, kit: 'WUOZhr', vol: [15, 12, 13],
  roots: [['E2', 'E3 B3 E4'], ['F2', 'F3 C4 F4'], ['A2', 'E3 A3 C4'], ['B2', 'F3 A3 B3']],
  inst: [reed(), koto(), koto({ name: 'Koto roll', env: roll(13, 26) }), pulse('Shamisen', 12, 30, 9, { e: env([15, 1], [11, 2], [8, 3], [6, 4], [4, 5], [2, 6]), p: { click: 1 } })],
  sounds: [taiko(), bass('Bamboo bass', { saw: .35, sq: 0, sine: .8, top: 700, fall: 14, damp: .4, bend: .05, decay: 5, gain: 1.8, frames: 9 }), snare({ frames: 5, gain: 2, f0: 260, noise: .36 }), strings('Mist', 38), shout('Hey', 'Hey', 12, { kick: .6 })],
  bass: { o: 'r3 - - - - - - - - - - - - - - -', p: 'K - - - - - K K - - - - K - - -', a: 'K - r - S - r K - K r - S - r -', b: 'K r - r S - K r - K r K S - r K', h: 'Hey - - - - - r K - K r K S - r -', e: 'K - K - S - K K S K S K S S S S' },
  lead: { ...four('f', 16, ['E5 - - - - - F5 - E5 - - - - - x -', 'C5 - - - - - B4 - A4 - - - - - x -', 'A4 - - - B4 - C5 - E5 - - - - - C5 -', 'B4 - - - - - - - - - - - - - x -']),
    ...four('k', 17, ['E4 - B4 - E5 - F5 E5 - - C5 - B4 - - -', 'F4 - C5 - F5 - E5 C5 - - B4 - A4 - - -', 'A4 - E5 - A5 - F5 E5 - - C5 - E5 - - -', 'B4 - F5 - B5 - A5 F5 - - E5 - C5 - B4 -']),
    ...four('m', 19, ['E5 E5 F5 E5 - B4 C5 - E5 - F5 A5 F5 E5 C5 -', 'F5 F5 A5 F5 - C5 E5 - F5 - A5 B5 A5 F5 E5 -', 'A5 A5 B5 A5 - E5 F5 - A5 - C6 B5 A5 F5 E5 -', 'B5 A5 F5 E5 - C5 B4 - A4 B4 C5 E5 F5 - x -']), t: [18, 'B4 - - - - - - - E4 - - - - - x -'] },
  drum: { g: 'O - - - - - - - - - - - - - - -', u: 'U - - - - - - - U - - - U - U U', a: 'W - U - W U - U W - U - W - U U', b: 'W h U h r h U W h W U h r W U U', f: 'W - - W - - W - W W W W W W W W' },
  song: [['o', 'f1 f2 f3 f4', 'g 0 0 u', [0, 1, 2, 0]], ['p', 'k1 k2 k3 k4', 'g u u u', [0, 1, 2, 3]], ['a a a e', 'k1 k2 k3 k4', 'a a a f', [0, 1, 2, 3]], ['h b b e', 'm1 m2 m3 m4', 'b b b f', [0, 1, 2, 3]], ['a a a e', 'f1 f2 f3 f4', 'b b b f', [0, 1, 2, 0]], ['o', 't f2 t f4', 'g u 0 u', [0, 1, 2, 0]], ['h b h e', 'm1 m2 m3 m4', 'b b b f', [0, 1, 2, 3]], ['h b h e', 'k1 k2 k3 k4', 'b b b f', [0, 1, 2, 3]]] });

/* 107, D with the notes E flat, G, A, B flat: a harbour, a red sun behind the bridge, best of three. A bass that runs all night, a long SID melody that takes its time */
OUT.redsun = song({ title: 'Red sun, best of three (karate game style)', step: 7, loop: 4, kit: 'hocWUO', vol: [15, 11, 12],
  roots: [['D2', 'G3 A3 D4'], ['D#2', 'G3 A#3 D#4'], ['G2', 'G3 A#3 D4'], ['A#2', 'F3 A#3 D4'], ['C2', 'G3 C4 D#4'], ['A2', 'E3 A3 D4']],
  inst: [pulse('Sunset lead', 50, 18, 3, { q: [2, 16, 10, 14, 14], p: { vib: 150, delay: 14 } }), pulse('Bright koto', 10, 34, 8, { e: env([14, 1], [11, 2], [8, 4], [6, 5], [4, 6], [2, 8]), p: { click: 1 } }), adsr('Distant flute', 7, 14, 9, 18, 11, { vib: 200, delay: 14 })],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Runner bass', { saw: .8, sq: .3, top: 950, fall: 13, damp: .22, bend: 0, decay: 5, gain: 1.7, frames: 7 }), snare({ frames: 7, gain: 2.1 }), strings('Evening sky', 30)],
  bass: { o: 'r3 - - - - - - - - - - - - - - -', i: 'r - r r r - r - r - r r r - r r', a: 'K - r r S - r r K r r - S - r r', b: 'K r r r S r r K - r K r S r r r', e: 'K - r r S - r r K - S - S S S S' },
  lead: { ...four('p', 17, ['D4 A4 D5 D#5 D5 A4 G4 A4 D4 A4 D5 G5 D#5 D5 A4 G4', 'D#4 A#4 D#5 G5 D#5 A#4 G4 A#4 D#4 A#4 D#5 A5 G5 D#5 A#4 G4', 'G4 D5 G5 A5 G5 D5 A#4 D5 G4 D5 G5 A#5 A5 G5 D5 A#4', 'A4 D5 A5 A#5 A5 D5 A4 D5 A4 D5 G5 A5 G5 D#5 D5 A4']),
    ...four('m', 16, ['A5 - - - - - G5 - A5 - - - D5 - - -', 'D#5 - - - - - G5 - A#5 - - - A5 - G5 -', 'D5 - - - - - - - G5 - A5 - A#5 - - -', 'A5 - - - - - - - - - - - - - x -']),
    ...four('n', 16, ['D6 - - - A#5 - - - A5 - G5 - F5 - - -', 'D#5 - - - G5 - - - C6 - - - A#5 - G5 -', 'A#5 - A5 - G5 - - - D#5 - - - G5 - - -', 'A5 - - - - - G5 - E5 - - - A4 - x -']),
    ...four('f', 18, ['D5 - - - - - D#5 - D5 - - - A4 - - -', 'G4 - - - - - - - A#4 - - - - - x -', 'A4 - - - A#4 - - - D5 - - - - - G5 -', 'A4 - - - - - - - - - - - - - x -']) },
  drum: { g: 'O - - - - - - - - - - - - - - -', u: 'W - - - U - - - W - - W U - - -', a: 'h - h o c h h - h h h o c h o h', b: 'W h h o c h W h h h W o c h U U', f: 'W - W - W - W W W W W W W W W W' },
  song: [['o', 'f1 f2 f3 f4', 'g 0 u u', [0, 1, 2, 5]], ['i', 'p1 p2 p3 p4', 'u', [0, 1, 2, 0]], ['a a a e', 'p1 p2 p3 p4', 'a a a f', [0, 1, 2, 0]], ['a a a e', 'm1 m2 m3 m4', 'a a a f', [0, 1, 2, 0]], ['b b b e', 'n1 n2 n3 n4', 'b b b f', [3, 4, 1, 5]], ['b b b e', 'm1 m2 m3 m4', 'b b b f', [0, 1, 2, 0]], ['o', 'f1 f2 f3 f4', 'g u u u', [0, 1, 2, 5]], ['b b b e', 'p1 p2 p3 p4', 'b b b f', [0, 1, 2, 0]], ['b b b e', 'n1 n2 n3 n4', 'b b b f', [3, 4, 1, 5]], ['b b b e', 'm1 m2 m3 m4', 'b b b f', [0, 1, 2, 0]]] });

/* 150, G major with five notes (G A B D E): a market street, bicycles, a woman with very fast feet. Chinese, not Japanese: a lute in runs, a fiddle that sings, small gongs */
OUT.market = song({ title: 'Market street kicks (Street Fighter style)', step: 5, loop: 4, kit: 'hocUOq', vol: [15, 11, 12],
  roots: [['G2', 'G3 B3 D4'], ['E2', 'G3 B3 E4'], ['C3', 'G3 C4 E4'], ['D2', 'F#3 A3 D4'], ['A2', 'E3 A3 C4']],
  inst: [pulse('Pipa', 14, 32, 10, { e: env([14, 1], [11, 2], [8, 3], [6, 4], [4, 5], [2, 6]), p: { click: 1 } }), adsr('Erhu', 3, 14, 11, 8, 13, { vib: 260, delay: 8 }), ins('Pipa tremolo', roll(13, 34)), adsr('Bamboo pipe', 1, 8, 9, 6, 12, { click: 2 })],
  sounds: [kick({ frames: 6, gain: 2 }), bass('Quick bass', { saw: .7, sq: .2, top: 850, fall: 13, damp: .3, bend: .06, decay: 5, gain: 1.7, frames: 6 }), snare({ frames: 6, gain: 2.1 }), stab('Street hit', { frames: 7 }), shout('Hey', 'Hey', 12, { kick: .6 })],
  bass: { s: 'r3 - - r3 - - r3 - - - r3 - r3 - - -', a: 'K - r - S - r r K - r r S - r -', b: 'K r r3 r S r r3 r K r r3 r S r r3 r', h: 'Hey - r - S - r r K - r r S - r r', e: 'K - r r S - r r K - S - S S S S' },
  lead: { ...four('p', 16, ['D5 E5 G5 E5 D5 - B4 - D5 - E5 G5 A5 - G5 -', 'B5 A5 G5 A5 B5 - G5 - E5 - G5 E5 D5 - E5 -', 'G5 A5 G5 E5 C5 - E5 - G5 - A5 G5 E5 - C5 -', 'D5 E5 D5 B4 A4 - B4 - D5 - - - - - x -']),
    ...four('e', 17, ['B5 - - - A5 - G5 - D5 - - - E5 - G5 -', 'E5 - - - - - G5 - B5 - - - A5 - G5 -', 'A5 - - - G5 - E5 - C5 - - - E5 - G5 -', 'A5 - - - - - B5 - A5 - - - - - x -']),
    ...four('v', 17, ['D6 - - - B5 - A5 - G5 - - - B5 - D6 -', 'E6 - - - D6 - B5 - G5 - - - - - x -', 'C6 - - - A5 - E5 - G5 - - - A5 - G5 -', 'D5 - - - E5 - A5 - G5 - - - - - x -']),
    ...four('t', 18, ['G5 - - - - - - - D5 - - - - - - -', 'E5 - - - - - - - B4 - - - - - - -', 'C5 - - - - - - - E5 - - - - - - -', 'D5 - - - - - - - A4 - - - - - x -']),
    ...four('y', 19, ['G5 - x G5 - x G5 - A5 G5 E5 - D5 - x -', 'E5 - x E5 - x E5 - G5 E5 D5 - B4 - x -', 'C5 - x C5 - x E5 - G5 A5 G5 - E5 - x -', 'D5 - x D5 - x E5 - A5 G5 E5 - D5 - x -']) },
  drum: { g: 'O - - - U - - U - - U - U - U -', a: 'h U o h c h o U h U o h c h o U', b: 'h h o q c h o h h q o h c q o U', f: 'U - U - U - U U U U U U q q q q' },
  song: [['s', 't1 t2 t3 t4', 'g', [0, 1, 2, 3]], ['a a a e', 'p1 p2 p3 p4', 'a a a f', [0, 1, 2, 3]], ['h a h e', 'p1 p2 p3 p4', 'b b b f', [0, 1, 2, 3]], ['a a a e', 'e1 e2 e3 e4', 'a a a f', [0, 1, 4, 3]], ['b b b e', 'v1 v2 v3 v4', 'b b b f', [0, 1, 4, 0]], ['s', 'y1 y2 y3 y4', 'g', [0, 1, 2, 3]], ['h a h e', 'y1 y2 y3 y4', 'a a a f', [0, 1, 2, 3]], ['b b b e', 'p1 p2 p3 p4', 'b b b f', [0, 1, 2, 3]], ['a a a e', 'e1 e2 e3 e4', 'a a a f', [0, 1, 4, 3]], ['b b b e', 'v1 v2 v3 v4', 'b b b f', [0, 1, 4, 0]]] });

/* ---- at the movies: own tunes in the manner of a kind of film (and of one game), then three old free pieces that films made famous ---- */

/* 93, a waltz in D minor: a lemon garden, a long table, a car that waits with its lights off. A mandolin that trembles, a lonely trumpet, an accordion. 16 bars of 12 steps = 12 patterns; the text has eighths, . = the note goes on */
const eighths = t => t.trim().split(/\s+/).map(q => (q === '.' ? '-' : q) + ' -').join(' '), lemon = eighths(`A4 . . . D5 E5  F5 . . . E5 D5  C#5 . . . E5 .  A4 . . . . x  A#4 . . . D5 F5  G5 . . . F5 D5  E5 . . . C#5 .  D5 . . . . x
  F5 . . . G5 A5  A#5 . . . A5 G5  A5 . . . F5 .  D5 . . . . x  G5 . F5 . D5 .  E5 . . . A4 .  G5 . E5 . C#5 .  D5 . . . . x`);
const lemonBass = 'DDAAGGADDGDDGAAD'.split(''), lemonLow = { D: 'D2', A: 'A2', G: 'G2' }, threeFour = f => lemonBass.map(c => f(lemonLow[c], { D: 'D3', A: 'E3', G: 'G3' }[c], { D: 'F3', A: 'C#3', G: 'A#3' }[c])).join(' ');
OUT.lemons = song({ title: 'Lemon trees, black car (mafia film style)', step: 8, loop: 12, kit: 'hsBe', vol: [15, 12, 11],
  roots: [['D2']],
  inst: [ins('Mandolin tremolo', roll(13, 90)), adsr('Lonely trumpet', 3, 14, 11, 10, 13, { wave: 'buzz', vib: 150, delay: 16 }), pulse('Accordion', 50, 42, 2, { q: [2, 6, 11, 4, 12], p: { mode: 'arp', arp: [0, 12, 0, 0] } })],
  sounds: [kick({ name: 'Foot', f0: 60, sweep: 80, decay: 14, frames: 6, gain: 1.7 }), wood('Double bass', { saw: .3, frames: 12, gain: 2.3 }), guitar('Guitar string', { chord: 'one', drive: 1.4, tone: 900, mute: .1, pick: .7, gain: 1.5, frames: 11 }), snare({ frames: 5, gain: 1.2, noise: .4 })],
  bass: { ...cut('s', threeFour((a, b, c) => `${a}/1 - - - ${b}/2 - - - ${c}/2 - - -`)), ...cut('w', threeFour((a, b, c) => `K - ${a}/1 - ${b}/2 - - - ${c}/2 - ${b}/2 -`)) },
  lead: { ...cut('m', lemon, 16), ...cut('t', lemon, 17), ...cut('a', lemon, 18) },
  drum: { ...cut('d', '- - - - s - - - s - - - '.repeat(4).trim()), ...cut('e', 'e - - - s - s - s - - - '.repeat(4).trim()), b: 'B - - - - - - - - - - - - - - -' },
  song: [[all24('s', 1, 12), all24('m', 1, 12), 'b 0 0 0 0 0 0 0 0 0 0 0', [0]], [all24('s', 1, 12), all24('t', 1, 12), 'd1 d2 d3', [0]], [all24('w', 1, 12), all24('a', 1, 12), 'e1 e2 e3', [0]], [all24('w', 1, 12), all24('m', 1, 12), 'e1 e2 e3', [0]]] });

/* 125, D major: the legions come home. Built like the title music of early POKEY games: all voices play one rhythm as block chords, every note is cut off before the next one, and long notes get a soft echo. Trumpet = lead, second trumpet = channel 3, third voice and a buzzing bass = the chords in the samples.
   legionBar: notes with a length in steps; 6 = a long note with its echo behind it (8 steps), 4 = short, 7, 8 and 10 = held, 1 and 2 = ta */
const shape = (top, hold) => env([top, hold], [Math.round(top * .7), 3], [Math.round(top * .45), 3], [Math.round(top * .2), 3]);
const legionInst = { 1: 16, 2: 16, 4: 17, 6: 18, 7: 18, 8: 19, 10: 19 }, legionKit = { 1: 'X', 2: 'X', 4: 'Y', 6: 'V', 7: 'V', 8: 'I', 10: 'I' };
const legionBar = (text, second) => { const o = []; for (const q of text.trim().split(/\s+/)) { const [t, l] = q.split(':'), id = second ? t + '/' + legionKit[l] : t + '/' + legionInst[l].toString(16); o.push(id, ...Array(l - 1).fill('-')); if (l === '6') o.push(second ? t + '/J' : t + '/14', '-'); } if (o.length !== 16) throw Error(text + ': ' + o.length); return o.join(' '); };
const legionShort = (top, hold) => env([top, hold], [Math.round(top * .6), 2], [Math.round(top * .3), 2]);
for (const [k, name, e] of [['X', 'Trumpet 2 ta', legionShort(9, 6)], ['Y', 'Trumpet 2 short', shape(9, 13)], ['V', 'Trumpet 2 long', shape(9, 25)], ['I', 'Trumpet 2 held', shape(9, 37)], ['J', 'Trumpet 2 echo', env([5, 2], [3, 6], [1, 2])]]) HAT[k] = { name, data: e.map(v => [0, v]), tone: { note: true, click: 0, hold: false } };
const bars = {   // chord, trumpet, second trumpet, rhythm
  i1: ['D', 'A4 D5 F#5', 'F#4 A4 A4', 'P'], i2: ['A', 'E5 C#5 A5', 'A4 E4 C#4', 'Q'], i3: ['C', 'G4 C5 E5', 'E4 G4 G4', 'P'], i4: ['G', 'D5 B4 G5', 'B4 G4 B4', 'Q'], i5: ['D', 'A5 F#5 D6', 'F#4 A4 F#4', 'Q'],
  t1: ['D', 'D5 F#5 A5', 'A4 A4 F#4', 'A'], t2: ['G', 'B5 G5', 'G4 B4', 'B'], t3: ['D', 'A5 F#5 D5', 'F#4 A4 F#4', 'A'], t4: ['A', 'E5 C#5', 'A4 E4', 'B'], t5: ['Bm', 'D5 F#5 B5', 'B4 B4 F#4', 'A'], t6: ['G', 'D6 B5', 'B4 G4', 'B'], t7: ['C', 'C6 G5 E5', 'G4 E4 G4', 'A'], t8: ['A', 'E5 A5', 'A4 E4', 'B'],
  t9: ['A#', 'A#5 F5 D5', 'D4 A#4 A#4', 'A'], tA: ['C', 'C6 G5', 'G4 E4', 'B'], tB: ['Bm', 'B5 A5 F#5', 'F#4 F#4 D4', 'A'], tC: ['G', 'G5 A5 B5', 'B4 D4 G4', 'A'], tD: ['A', 'A5 B5 C#6', 'C#4 D4 E4', 'Q'],
  m1: ['A#', 'D5 F5 A#5', 'A#4 A#4 D4', 'A'], m2: ['C', 'G5 E5', 'E4 G4', 'B'], m3: ['D', 'F#5 A5 F#5', 'A4 F#4 A4', 'A'], m4: ['D', 'D5 A4', 'F#4 F#4', 'B'], m5: ['A#', 'F5 A#5 D6', 'D4 D4 A#4', 'A'], m6: ['C', 'C6 G5', 'G4 E4', 'B'], m7: ['A', 'E5 A5 C#6', 'A4 C#4 E4', 'P'], m8: ['A', 'C#6 A5 E6', 'E4 C#4 A4', 'Q'] };
/* the four rhythms: P = ta ta ta ta ta-taaa, Q = tatata ta taaa, A = taaa(ta) taa taa, B = taaa(ta) taaaa */
const beat4 = { P: ([a, b, c]) => `${a}:2 ${a}:2 ${a}:2 ${a}:2 ${b}:1 ${c}:7`, Q: ([a, b, c]) => `${a}:1 ${a}:1 ${a}:2 ${b}:2 ${c}:10`, A: ([a, b, c]) => `${a}:6 ${b}:4 ${c}:4`, B: ([a, b]) => `${a}:6 ${b}:8` };
const legionSide = i => Object.fromEntries(Object.entries(bars).map(([k, v]) => [k, legionBar(beat4[v[3]](v[i].split(' ')), i === 2)]));
const legionRoot = { D: 0, G: 1, A: 2, Bm: 3, C: 4, 'A#': 5 }, legionPart = (list, drums = '') => { const a = list.split(' '); return [a.map(k => drums + bars[k][3]).join(' '), list, list, a.map(k => legionRoot[bars[k][0]])]; };
const CALL = 'i1 i2 i3 i4', MARCH = 't1 t2 t3 t4 t5 t6 t7 t8 t1 t2 t9 tA tB tC tD i5', GLORY = 'm1 m2 m3 m4 m5 m6 m7 m8';
OUT.triumph = song({ title: 'Triumph of the legions (POKEY fanfare)', step: 6, loop: 4, kit: 'XYVIJ', vol: [15, 13, 12],
  roots: [['D2', 'F#3 A3 D4'], ['G1', 'G3 B3 D4'], ['A1', 'E3 A3 C#4'], ['B1', 'F#3 B3 D4'], ['C2', 'G3 C4 E4'], ['A#1', 'F3 A#3 D4']],
  inst: [ins('Trumpet ta', legionShort(13, 6)), ins('Trumpet short', shape(13, 13)), ins('Trumpet long', shape(13, 25)), ins('Trumpet held', shape(13, 37)), ins('Trumpet echo', env([7, 2], [4, 6], [2, 2]))],
  sounds: [taiko({ name: 'War drum', frames: 8 }), stab('Buzz bass and trumpet 3', { saw: .8, sq: .5, sine: .2, top: 1300, fall: 3, decay: 2.5, padLevel: 1.5, frames: 34, gain: 1.7 }), snare({ frames: 6, gain: 1.9, noise: .4 })],
  bass: { P: 'r - r - r - r - r r - - - - - -', Q: 'r r r - r - r - - - - - - - - -', A: 'r - - - - - - - r - - - r - - -', B: 'r - - - - - - - r - - - - - - -',
    dP: 'r - r - r - r - r r - - - - S S', dQ: 'r r r - r - r - - - K - S S S S', dA: 'r - - - S - S S r - S - r - S S', dB: 'r - - - S - S S r - - - K - S S',
    lA: 'r - - - S - - - r - - - r - S -', lB: 'r - - - S - - - r - - - S - S -', lP: 'r - r - r - r - r r - - S - S S', lQ: 'r r r - r - r - - - K - S S S S' },
  lead: Object.fromEntries(Object.entries(legionSide(1)).map(([k, t]) => [k, [16, t]])), drum: legionSide(2),
  song: [legionPart(CALL, 'd'), legionPart(MARCH, 'd'), legionPart(GLORY, 'l'), legionPart('i1 i2 i3 i5', 'd'), legionPart(MARCH, 'd')] });

/* 150, G major with bright chords from outside (A, F, B flat): the title picture of an old space game, engines on, nine moons ahead. Major chords only. A SID horn shoots up and holds, channel 3 answers in the gaps, the bass gallops all the time; then a wide tune that flies over it, and runs like stars going by. Not a march: that is the triumph above */
const moonTones = { G: ['B4', 'D4'], A: ['A4', 'E4'], C: ['G4', 'E4'], D: ['A4', 'F#4'], F: ['A4', 'C4'], 'A#': ['A#4', 'D4'] }, moonRoots = { G: 0, A: 1, C: 2, D: 3, F: 4, 'A#': 5 }, moonDrum = {};
for (const [c, [a, b]] of Object.entries(moonTones)) { const k = c.replace('#', 's'); moonDrum['a' + k] = `${b}/Y - - - ${a}/Y - - - ${b}/X ${b}/X ${a}/X - ${a}/Y - - -`; moonDrum['t' + k] = `${a}/V - - - - - - - ${b}/X - ${b}/X - ${a}/Y - - -`; moonDrum['l' + k] = `${b}/I - - - - - - - ${a}/I - - - - - - -`; }
const moonPlay = (basses, tune, second, chords) => { const c = chords.split(' '); return [basses, tune, c.map(q => second + q.replace('#', 's')).join(' '), c.map(q => moonRoots[q])]; };
const moonTheme = 'G A C G F C A D G A C G A# C D G', moonOrbit = 'G A C G F C A D';
OUT.moons = song({ title: 'Nine moons, one rebel (space fanfare)', step: 5, loop: 4, kit: 'XYVI', vol: [15, 12, 10],
  roots: [['G1', 'G3 B3 D4'], ['A1', 'E3 A3 C#4'], ['C2', 'G3 C4 E4'], ['D2', 'F#3 A3 D4'], ['F1', 'F3 A3 C4'], ['A#1', 'F3 A#3 D4']],
  inst: [pulse('Star horn', 50, 24, 5, { q: [1, 16, 12, 8, 14], p: { vib: 120, delay: 13 } }), adsr('Passing stars', 0, 8, 3, 5, 12), pulse('Wide horn', 50, 32, 3, { q: [3, 18, 12, 12, 14], p: { vib: 130, delay: 15 } })],
  sounds: [kick({ frames: 6, gain: 2 }), strings('Galaxy chord', 20, { saw: .8, top: 1000, padLevel: 1.4, attack: 1000, gain: 1.4 }), snare({ frames: 6, gain: 2 }), bass('Engine bass', { saw: .8, sq: .3, top: 950, fall: 13, damp: .28, bend: 0, decay: 6, gain: 1.8, frames: 5 })],
  bass: { c: 'r - - - r3 - r3 r3 K - r3 r3 S - r3 r3', C: 'r - - - r3 - r3 r3 K - r3 r3 S S S S', g: 'r - - r3 S - r3 r3 K r3 r - S - r3 r3', G: 'r - - r3 S - r3 r3 K r3 r3 r3 S - S S', o: 'K - r3 r3 r - - r3 S - r3 r3 r - - r3', O: 'K - r3 r3 r - - r3 S - r3 r3 S S S S' },
  lead: { ...four('c', 16, ['G4 B4 D5 - G5 - - - - - - - D5 - G5 -', 'A4 C#5 E5 - A5 - - - - - - - E5 - A5 -', 'C5 E5 G5 - C6 - - - - - B5 - A5 - G5 -', 'D5 F#5 A5 - D6 - - - - - - - - - x -']),
    ...four('h', 18, ['D5 - - - G5 - - - - - A5 - B5 - - -', 'C#6 - - - - - B5 - A5 - - - E5 - - -', 'G5 - - - C6 - - - - - B5 - G5 - - -', 'D6 - - - - - - - B5 - G5 - x - - -', 'C6 - - - A5 - - - - - G5 - F5 - - -', 'E5 - - - G5 - - - C6 - - - E6 - - -', 'E6 - - - - - C#6 - A5 - - - C#6 - - -', 'D6 - - - - - - - F#5 - A5 - D6 - x -',
      'D6 - - - A#5 - - - - - C6 - D6 - - -', 'E6 - - - - - D6 - C6 - - - G5 - - -', 'A5 - - - D6 - - - - - E6 - F#6 - - -', 'D6 - - - B5 - D6 - G6 - - - - - x -']),
    ...spin('s', 17, '0123423101234321', ['G4 B4 D5 G5 B5', 'A4 C#5 E5 A5 C#6', 'G4 C5 E5 G5 C6', 'G4 B4 D5 G5 B5', 'F4 A4 C5 F5 A5', 'G4 C5 E5 G5 C6', 'A4 C#5 E5 A5 C#6', 'A4 D5 F#5 A5 D6']) },
  drum: moonDrum,
  song: [moonPlay('c c c C', 'c1 c2 c3 c4', 'a', 'G A C D'), moonPlay('g g g G', 'h1 h2 h3 h4 h5 h6 h7 h8 h1 h2 h3 h4 h9 h10 h11 h12', 't', moonTheme), moonPlay('o o o O', 's1 s2 s3 s4 s5 s6 s7 s8', 'l', moonOrbit), moonPlay('c c c C', 'c1 c2 c3 c4', 'a', 'G A C D'), moonPlay('g g g G', 'h1 h2 h3 h4 h5 h6 h7 h8 h1 h2 h3 h4 h9 h10 h11 h12', 't', moonTheme)] });

/* 107, A minor: a white dinner jacket, a casino, somebody in the wardrobe. A guitar with much twang, brass that jumps out from behind the door, bongos */
OUT.olive = song({ title: 'Ice, no olive (spy film style)', step: 7, loop: 4, kit: 'rhqkACj', vol: [15, 12, 12],
  roots: [['A2', 'G3 C4 E4'], ['F2', 'A3 C4 D#4'], ['D2', 'F3 A3 C4'], ['E2', 'G#3 D4 G4'], ['C3', 'G3 C4 E4'], ['A#2', 'F3 A#3 D4']],
  inst: [pulse('Twang guitar', 16, 30, 8, { e: env([14, 2], [11, 4], [9, 6], [7, 8], [5, 10], [3, 10], [1, 6]), p: { click: 1, vib: 170, delay: 6 } }), adsr('Loud brass', 0, 6, 12, 5, 14, { wave: 'buzz' }), adsr('Cold strings', 6, 14, 10, 14, 12, { vib: 160, delay: 14 }), adsr('Vibes', 0, 18, 0, 10, 11, { vib: 120, delay: 2 })],
  sounds: [kick({ frames: 6, gain: 1.9 }), wood('Secret bass', { saw: .3, frames: 8, gain: 2 }), snare({ frames: 6, gain: 2 }), stab('Brass section', { saw: .7, top: 1200, frames: 8, padLevel: 1.7 })],
  bass: { w: 'r - - r - - r - r - - r - - r -', a: 'K - r - S - r r K - r - S - r -', b: 'K - r r S - r3 - K - r r S r3 - r', h: 'r3 - - - - - r3 - - - - - r3 - r3 -', e: 'K - r r S - r r r3 - S - r3 - S S' },
  lead: { ...four('g', 16, ['E4 - A4 - C5 - - B4 - - G#4 - A4 - - -', 'F4 - A4 - D#5 - - D5 - - C5 - A4 - - -', 'D4 - F4 - C5 - - B4 - - A4 - F4 - - -', 'E4 - G#4 - D5 - - C5 - - B4 - G#4 - E4 -']),
    ...four('b', 17, ['A5 x - G5 A5 x - - - - C6 - x - A5 x', 'A5 x - G5 A5 x - - - - D#5 - x - F5 x', 'F5 x - E5 F5 x - - - - A5 - x - C6 x', 'B5 - - - x - G#5 x B5 x D6 - - - x -']),
    ...four('s', 18, ['C6 - - - - - B5 - G5 - - - E5 - - -', 'F5 - - - - - G5 - A#5 - - - A5 - G5 -', 'A5 - - - - - F5 - D5 - - - F5 - A5 -', 'G#5 - - - - - B5 - E5 - - - - - x -']),
    ...four('v', 19, ['A4 - C5 - E5 - G5 - - - E5 - - - C5 -', 'A4 - C5 - D#5 - G5 - - - D#5 - - - C5 -', 'A4 - C5 - F5 - E5 - - - C5 - - - A4 -', 'G#4 - D5 - G5 - E5 - - - D5 - - - B4 -']) },
  drum: { j: 'r - - - j - - r - - r - j - - -', q: 'r - q q j - k - r q - q j - k k', a: 'r - h r j - h r r - h r j - h r', x: 'C - - r j - h r r - h r j - h r', f: 'r - q q j - k k q q k k q q k k' },
  song: [['w', 'v1 v2 v3 v4', 'j', [0, 1, 2, 3]], ['w w w e', 'g1 g2 g3 g4', 'q q q f', [0, 1, 2, 3]], ['a a a e', 'g1 g2 g3 g4', 'a a a f', [0, 1, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'x a a f', [0, 1, 2, 3]], ['a a a e', 's1 s2 s3 s4', 'a a a f', [4, 5, 2, 3]], ['h', 'v1 v2 v3 v4', 'q', [0, 1, 2, 3]], ['a a a e', 'g1 g2 g3 g4', 'q q q f', [0, 1, 2, 3]], ['b b b e', 's1 s2 s3 s4', 'x a a f', [4, 5, 2, 3]], ['b b b e', 'b1 b2 b3 b4', 'x a a f', [0, 1, 2, 3]]] });

/* 150, A minor: noon, two shadows, a door that squeaks. A whistle, a guitar at a gallop, a church bell, men who shout one word */
OUT.shadows = song({ title: 'Two shadows at noon (spaghetti western style)', step: 5, loop: 4, kit: 'BhoFPC', vol: [15, 12, 12],
  roots: [['A2'], ['G2'], ['F2'], ['E2'], ['C3'], ['D2']],
  inst: [adsr('Whistle', 3, 8, 11, 8, 12, { vib: 200, delay: 12 }), pulse('Desert guitar', 14, 28, 8, { e: env([15, 1], [12, 3], [9, 5], [7, 7], [5, 8], [3, 8]), p: { click: 1, vib: 140, delay: 6 } }), adsr('Border trumpet', 1, 12, 11, 8, 14, { wave: 'buzz', vib: 110, delay: 14 })],
  sounds: [kick({ frames: 6, gain: 2 }), guitar('Gallop guitar', { chord: 'one', drive: 2, tone: 900, mute: .45, pick: .7, gain: 1.6, frames: 6 }), snare({ frames: 6, gain: 2.1 }), guitar('Open guitar', { chord: 'octave', drive: 4, tone: 850, mute: 0, pick: .6, gain: 1.4, frames: 36 }), shout('Hey', 'Hey', 12, { kick: .7 })],
  bass: { o: 'r3 - - - - - - - - - - - - - - -', g: 'r - r r r - r r r - r r r - r r', a: 'K - r r S - r r K - r r S - r r', h: 'Hey - - r S - r r K - r r S - r r', b: 'K r r r S r r r K r r r S r r r', e: 'K - r r S - r r K - S - S S S S' },
  lead: { ...four('w', 16, ['E5 - - - - - C5 - A4 - - - C5 - D5 -', 'B4 - - - - - - - G4 - - - - - x -', 'A4 - - - C5 - - - F5 - - - E5 - C5 -', 'B4 - - - G#4 - B4 - E5 - - - - - x -']),
    ...four('v', 16, ['G5 - - - - - E5 - C5 - - - E5 - G5 -', 'F5 - - - D5 - - - B4 - - - - - x -', 'A5 - - - - - G5 - F5 - - - D5 - - -', 'E5 - - - D5 - B4 - G#4 - - - - - x -']),
    ...four('g', 17, ['A4 - - A4 - - C5 - A4 - - - E4 - G4 -', 'G4 - - G4 - - B4 - G4 - - - D4 - E4 -', 'F4 - - F4 - - A4 - C5 - - - A4 - F4 -', 'E4 - - G#4 - - B4 - E5 - - - B4 - x -']),
    ...four('t', 18, ['A5 - - - - - G5 A5 E5 - - - A5 - C6 -', 'B5 - - - - - A5 G5 D5 - - - G5 - B5 -', 'C6 - - - - - A5 - F5 - - - A5 - C6 -', 'B5 - - - C6 - B5 - G#5 - - - E5 - x -']) },
  drum: { B: 'B - - - - - - - - - - - - - - -', f: 'F - F F F - F F F - F F F - F F', a: 'h - h h F - h h h - h h F - o -', c: 'C - - - F - h h P - h h F - o -', r: 'F - F F F - F F P - P - P P P P' },
  song: [['o', 'w1 w2 w3 w4', 'B', [0, 1, 2, 3]], ['g', 'g1 g2 g3 g4', 'B 0 f f', [0, 1, 2, 3]], ['a a a e', 'w1 w2 w3 w4', 'a a a r', [0, 1, 2, 3]], ['h a h e', 'v1 v2 v3 v4', 'c a a r', [4, 1, 5, 3]], ['h b h e', 't1 t2 t3 t4', 'c a a r', [0, 1, 2, 3]], ['o', 'g1 g2 g3 g4', 'B', [0, 1, 2, 3]], ['h b h e', 'v1 v2 v3 v4', 'c a a r', [4, 1, 5, 3]], ['h b h e', 't1 t2 t3 t4', 'c a a r', [0, 1, 2, 3]], ['h b h e', 'w1 w2 w3 w4', 'c a a r', [0, 1, 2, 3]]] });

/* 125, C: the sunrise from Also sprach Zarathustra (Richard Strauss, 1896), known from 2001. The first twelve bars are the old piece in short; then the three notes become an own dance, and major and minor go on fighting */
OUT.sunrise = song({ title: 'Sunrise in space (Zarathustra)', step: 6, loop: 16, kit: 'PAhoc', vol: [15, 12, 13],
  roots: [['C2', 'G3 C4 E4'], ['C2', 'G3 C4 D#4'], ['F2', 'A3 C4 F4'], ['G2', 'G3 B3 D4'], ['A2', 'A3 C4 E4'], ['G#2', 'G#3 C4 D#4']],
  inst: [adsr('Solar trumpet', 2, 20, 12, 14, 14, { wave: 'buzz' }), pulse('Monolith lead', 50, 20, 4, { q: [1, 14, 10, 10, 14], p: { vib: 110, delay: 12 } }), adsr('Orbit run', 0, 9, 2, 6, 12)],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Gravity bass', { saw: .7, sq: .3, top: 850, fall: 14, damp: .3, bend: 0, decay: 5, gain: 1.7, frames: 7 }), snare({ frames: 6, gain: 2 }), strings('Full orchestra', 28), kick({ name: 'Timpani', f0: 65, sweep: 30, sweepFall: 40, decay: 8, noise: .03, frames: 9, gain: 1.9 }), bass('Organ pedal', { saw: .4, sq: .2, sine: .8, top: 500, fall: 2, damp: .2, bend: 0, decay: 0.5, gain: 1.5, frames: 34 })],
  bass: { d: 'r5 - - - - - r5 - - - - - r5 - - -', o: 'r3 - - - - - r3 - - - - - r3 - - -', t: 'C3/4 - G2/4 - C3/4 - G2/4 - C3/4 - G2/4 - C3/4 - G2/4 -', T: 'C3/4 - - - - - - - - - - - - - - -', a: 'K - r - S - r r K - r - S - r r', b: 'K r r3 r S - r r K r r3 r S - r r', e: 'K - r r S - r r K - S - S S S S' },
  lead: { r: [16, 'C4 - - - - - - - G4 - - - - - - -'], n: [16, 'C5 - - - - - - - - - - - - x E5 -'], j: [16, 'C5 - - - - - - - - - - - - x D#5 -'], N: [16, 'D#5 - - - - - - - - - - - - - x -'], J: [16, 'E5 - - - - - - - - - - - - - x -'],
    z: [16, 'G5 - - - - - - - A5 - - - B5 - - -'], Z: [16, 'C6 - - - - - - - - - - - - - x -'],
    ...four('m', 17, ['C5 - G5 - C6 - - - - - E6 - D#6 - - -', 'C5 - G5 - C6 - - - - - D#6 - D6 - C6 -', 'F5 - C6 - F5 - - - - - A5 - C6 - - -', 'G5 - D6 - B5 - - - G5 - - - - - x -']), ...four('k', 17, ['C6 - - - B5 - G5 - E5 - - - G5 - - -', 'C6 - - - A#5 - G#5 - D#5 - - - G#5 - - -', 'A5 - - - G5 - F5 - C5 - - - F5 - A5 -', 'G5 - - - B5 - - - D6 - - - - - x -']),
    ...spin('s', 18, '0123212301232123', ['C4 G4 C5 E5', 'C4 G4 C5 D#5', 'F4 A4 C5 F5', 'G4 B4 D5 G5']) },
  drum: { c: 'A - - - - - - - - - - - - - - -', p: 'P - P - P - P - P - P - P - P -', a: 'h h o h c h o h h h o h c h o h', x: 'A - - - c h o h h h o h c h o h', f: 'P - P - P - P - P P P P P P P P' },
  song: [['d d o t d d o t d d o o', '0 r n N 0 r j J r n z Z', '0 0 0 c 0 0 0 c 0 0 0 c', [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 3, 0]], ['t t t T', 's1 s2 s3 s4', 'p p p f', [0, 1, 2, 3]], ['a a a e', 's1 s2 s3 s4', 'x a a f', [0, 1, 2, 3]], ['a a a e', 'm1 m2 m3 m4', 'x a a f', [0, 1, 2, 3]], ['b b b e', 'k1 k2 k3 k4', 'x a a f', [0, 5, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'x a a f', [0, 1, 2, 3]],
    ['o o o t', 'r J r N', 'c 0 c f', [0, 0, 1, 1]], ['b b b e', 's1 s2 s3 s4', 'x a a f', [0, 1, 2, 3]], ['b b b e', 'k1 k2 k3 k4', 'x a a f', [0, 5, 2, 3]], ['b b b e', 'm1 m2 m3 m4', 'x a a f', [0, 1, 2, 3]]] });

/* 9/8, B minor: the Ride of the Valkyries (Wagner, 1856), known from Apocalypse Now. 18 steps are a bar, 8 bars = 9 patterns; the part s* between is own */
const riders = [['B4', 'F#4', 'B4', 'D5', 'B4'], ['D5', 'B4', 'D5', 'F#5', 'D5'], ['F#5', 'D5', 'F#5', 'A5', 'A4'], ['D5', 'A4', 'D5', 'F#5'], ['F#5', 'D5', 'F#5', 'A5', 'F#5'], ['A5', 'F#5', 'A5', 'C#6', 'C#5'], ['F#5', 'C#5', 'F#5', 'A#5'], ['F#5', 'C#5', 'F#5', 'A#5']].map(([a, b, c, d, e]) => `${a} - - ${b} ${c} - ${d} - - - - - ${e || '-'} - - - ${e ? '- -' : 'x -'}`).join(' ');
const ridersRoot = ['B2', 'B2', 'D3', 'D3', 'D3', 'A2', 'F#2', 'F#2'], ridersOwn = ['B2', 'G2', 'E2', 'F#2', 'B2', 'G2', 'E2', 'F#2'], nine = (r, f) => r.map((q, i) => f(q, i)).join(' '), row9 = k => all24(k, 1, 9);
const ridersSong = [['B5', 'A5', 'F#5'], ['G5', 'F#5', 'D5'], ['E5', 'F#5', 'G5'], ['F#5', 'E5', 'C#5'], ['D5', 'F#5', 'B5'], ['D6', 'B5', 'G5'], ['B5', 'G5', 'E5'], ['C#6', 'A#5', 'F#5']].map(([a, b, c]) => `${a} - - - - - ${b} - - - - - ${c} - - - - -`).join(' ');
const flurry = [['B4', 'D5', 'F#5'], ['B4', 'D5', 'G5'], ['B4', 'E5', 'G5'], ['A#4', 'C#5', 'F#5']].concat([['B4', 'D5', 'F#5'], ['B4', 'D5', 'G5'], ['B4', 'E5', 'G5'], ['A#4', 'C#5', 'F#5']]).map(([a, b, c]) => `${c} ${b} ${a} ${b} ${c} - `.repeat(3).trim()).join(' ');
OUT.riders = song({ title: 'Helicopters at dawn (Ride of the Valkyries)', step: 5, loop: 9, kit: 'PFAho', vol: [15, 11, 13],
  roots: [['B2']],
  inst: [adsr('Valkyrie brass', 1, 14, 12, 6, 14, { wave: 'buzz' }), pulse('Rotor lead', 48, 24, 5, { q: [1, 14, 11, 8, 14], p: { vib: 100, delay: 14 } }), adsr('Wind strings', 0, 8, 3, 5, 12)],
  sounds: [kick({ frames: 7, gain: 2 }), bass('Horse bass', { saw: .7, sq: .3, top: 850, fall: 14, damp: .32, bend: 0, decay: 5, gain: 1.7, frames: 7 }), snare({ frames: 6, gain: 2 }), bass('Cello', { saw: .6, sq: .1, top: 700, fall: 8, damp: .4, bend: 0, decay: 3, gain: 1.6, frames: 20 })],
  bass: { ...cut('j', nine(ridersRoot, r => `${r}/3 - - ${r}/1 ${r}/1 - `.repeat(3).trim())), ...cut('i', nine(ridersOwn, r => `${r}/3 - - ${r}/1 ${r}/1 - `.repeat(3).trim())), ...cut('a', nine(ridersRoot, r => `K - ${r}/1 - ${r}/1 - `.repeat(3).trim())), ...cut('b', nine(ridersRoot, (r, i) => `K - ${r}/1 ${r}/1 ${r}/1 - K - ${r}/1 ${r}/1 ${r}/1 - ` + (i % 4 === 3 ? 'S - S S S S' : `S - ${r}/1 ${r}/1 ${r}/1 -`))), ...cut('c', nine(ridersOwn, r => `K - ${r}/1 - ${r}/1 - K - ${r}/1 - ${r}/1 - S - ${r}/1 - ${r}/1 -`)) },
  lead: { ...cut('m', riders, 16), ...cut('n', riders, 17), ...cut('s', ridersSong, 17), ...cut('f', flurry, 18) },
  drum: { ...cut('p', nine(ridersRoot, () => 'P - - F F - F - - F F - P - - P P -')), ...cut('h', nine(ridersRoot, (r, i) => (i % 4 ? 'h - ' : 'A - ') + 'o - h - h - o - h - P - o - P -')) },
  song: [[row9('i'), row9('f'), row9('p'), [0]], [row9('j'), row9('m'), row9('p'), [0]], [row9('a'), row9('m'), row9('h'), [0]], [row9('c'), row9('s'), row9('h'), [0]], [row9('b'), row9('n'), row9('h'), [0]], [row9('c'), row9('f'), row9('h'), [0]], [row9('b'), row9('m'), row9('h'), [0]]] });

/* 150, E major: the gallop from the overture to William Tell (Rossini, 1829), known from the Lone Ranger and A Clockwork Orange. One pattern = two bars; the part in C sharp minor is own */
const gallopTune = four('g', 16, ['B4 - B4 B4 B4 - B4 B4 E5 - F#5 - G#5 - B4 B4', 'B4 - B4 B4 B4 - E5 G#5 F#5 - D#5 - B4 - B4 B4', 'B4 - B4 B4 B4 - B4 B4 E5 - F#5 - G#5 - E5 G#5', 'B5 - - - B5 A5 G#5 F#5 E5 - G#5 - E5 - B4 B4', 'B5 - - - B5 A5 G#5 F#5 E5 - G#5 - E5 - x -']);
OUT.apple = song({ title: 'Mask, horse, apple (William Tell gallop)', step: 5, loop: 4, kit: 'hoFPC', vol: [15, 12, 12],
  roots: [['E2'], ['B2'], ['C#2'], ['G#2'], ['A2']],
  inst: [adsr('Cavalry trumpet', 0, 8, 9, 3, 14, { wave: 'buzz' }), pulse('Bright gallop', 46, 22, 7, { q: [0, 9, 9, 4, 14], p: { click: 1 } }), adsr('Saddle strings', 2, 14, 10, 8, 13, { vib: 130, delay: 12 })],
  sounds: [kick({ frames: 6, gain: 2 }), bass('Saddle bass', { saw: .7, sq: .2, top: 850, fall: 14, damp: .3, bend: 0, decay: 5, gain: 1.7, frames: 6 }), snare({ frames: 6, gain: 2.1 })],
  bass: { i: 'r - r r r - r r r - r r r - r r', a: 'K - r - K - r - K - r - K - r -', q: 'K - r - K - r - K - B2/1 - K - B2/1 -', z: 'K - B2/1 - K - B2/1 - K - r - K - r -', b: 'K - r r S - r r K - r r S - r r', Q: 'K - r r S - r r K - B2/1 B2/1 S - B2/1 B2/1', Z: 'K - B2/1 B2/1 S - B2/1 B2/1 K - r r S - S S', e: 'K - r r S - r r K - S - S S S S' },
  lead: { f1: [16, 'E4 - E4 E4 E4 - E4 E4 E4 - E4 - E4 - x -'], f2: [16, 'B4 - B4 B4 B4 - B4 B4 B4 - B4 - B4 - x -'], f3: [16, 'E5 - E5 E5 E5 - E5 E5 E5 - E5 - E5 - x -'], f4: [16, 'B4 - - - - - - - - - - - x - B4 B4'], ...gallopTune, ...Object.fromEntries(Object.entries(gallopTune).map(([k, [, t]]) => ['b' + k, [17, t]])),
    ...four('c', 18, ['G#5 - - - E5 - - - C#5 - - - E5 - G#5 -', 'A5 - - - G#5 - F#5 - E5 - - - C#5 - - -', 'D#5 - - - G#5 - - - B#5 - - - G#5 - D#5 -'.replace(/B#5/g, 'C6'), 'C#6 - - - G#5 - - - E5 - - - - - x -', 'B5 - - - A5 - F#5 - D#5 - - - x - B4 B4']) },
  drum: { f: 'F - F F F - F F F - F - F - F F', a: 'h - o - h - o - h - o - h - o -', b: 'h h o h F h o h h h o h F h o h', x: 'C - - - F h o h h h o h F h o h', r: 'F - F F F - F F P - P - P P P P' },
  song: [['i', 'f1 f2 f3 f4', 'f f f r', [0, 1, 0, 1]], ['a q a z', 'g1 g2 g3 g4', 'a', [0]], ['b Q b Z', 'g1 g2 g3 g5', 'x b b r', [0]], ['b b b e', 'c1 c2 c3 c4', 'x b b b', [2, 4, 3, 2]], ['b b b e', 'c1 c2 c3 c5', 'b b b r', [2, 4, 3, 1]], ['b Q b Z', 'bg1 bg2 bg3 bg4', 'x b b b', [0]], ['b Q b Z', 'bg1 bg2 bg3 bg5', 'b b b r', [0]], ['i', 'f1 f2 f3 f4', 'f f f r', [0, 1, 0, 1]], ['b Q b Z', 'g1 g2 g3 g4', 'x b b b', [0]], ['b Q b Z', 'bg1 bg2 bg3 bg5', 'x b b r', [0]]] });

/* ---- calm trance, all 125: the sounds of the old demo song Calm trance (soft kick, round bass, rolling bass with a swelling chord, light hats, plucked notes with echoes), but a SID pulse sings instead of the plain long tone. The first one is that song itself, the others are own tunes ---- */
const CALM = C.migrate(P.trance), calmLead = (name, from, to, speed, o = {}) => pulse(name, from, to, speed, { q: [3, 20, 10, 18, 12], p: { vib: 110, delay: 16, ...o } });
OUT.calmsid = { ...CALM, title: 'Calm trance (SID lead)', author: 'Claude', inst: CALM.inst.map((p, i) => i === 2 ? { ...calmLead('Long SID', 50, 22, 3) } : p) };
/* figure: 0 to 4 = a note of the chord, ~ = the echo of the note three steps before */
const pluckLine = (k, figure, chords) => four(k, 0, weave(chords, figure));
const calmBass = { p: 'x r2 - - x r2 - - x r2 - - x r2 - -', k: 'K - r - K - r - K - r - K - r -', a: 'K r2 - - K r2 - - K r2 - - K r2 - -', e: 'K r2 - - K r2 - - K r2 - - K - K K', b: 'K r r r K r r r K r r r K r r r', f: 'K r r r K r r r K r - r K - K K' };
const calmDrum = { o: '- - o - - - o - - - o - - - o -', h: 'h - o h h - o h h - o h h - o h', c: 'h - o h c - o h h - o h c - o h', e: '- - - - c - - - - - - - c - c c', r: 'h h o h c h o h h h o h c h o c' };
const calmSong = o => song({ step: 6, loop: 4, drums: CALM.drums, sounds: CALM.sounds, vol: [15, 11, 15], bass: calmBass, drum: calmDrum, ...o });

/* E minor: the last train follows the coast, the windows are black, then the first light on the water */
OUT.coast = calmSong({ title: 'Night train along the coast (calm trance)',
  roots: [['E2', 'G3 B3'], ['C2', 'G3 C4'], ['G2', 'B3 D4'], ['D2', 'A3 D4']],
  inst: [calmLead('Window light', 50, 20, 3)],
  lead: { ...pluckLine('q', '0-2~1~3-2~0~2-1~', ['E4 G4 B4 E5', 'E4 G4 C5 E5', 'D4 G4 B4 D5', 'D4 F#4 A4 D5']), ...pluckLine('w', '3-2~30~2-13~2-0~', ['E4 G4 B4 E5', 'E4 G4 C5 E5', 'D4 G4 B4 G5', 'D4 F#4 A4 F#5']),
    ...four('m', 16, ['B4 - - - - - E5 - - - F#5 - - - G5 -', 'G5 - - - - - E5 - - - D5 - - - E5 -', 'D5 - - - - - B4 - - - D5 - - - G5 -', 'F#5 - - - - - - - - - E5 - D5 - x -']), ...four('n', 16, ['B5 - - - - - A5 - - - G5 - - - F#5 -', 'G5 - - - - - E5 - C5 - - - E5 - G5 -', 'B5 - - - - - D6 - - - B5 - - - A5 -', 'A5 - - - - - F#5 - - - - - - - x -']) },
  song: [['p', '0', '0'], ['p', 'q1 q2 q3 q4', '0'], ['k', 'q1 q2 q3 q4', 'o'], ['a a a e', 'q1 q2 q3 q4', 'h h h e'], ['a a a e', 'm1 m2 m3 m4', 'c'], ['a a a e', 'n1 n2 n3 n4', 'c'], ['a a a e', 'w1 w2 w3 w4', 'c'], ['p', 'm1 m2 m3 m4', '0'], ['p', 'w1 w2 w3 w4', '0 0 0 e'], ['a a a e', 'n1 n2 n3 n4', 'c'], ['a a a e', 'm1 m2 m3 m4', 'r'], ['a a a e', 'n1 n2 n3 n4', 'r'], ['k', 'w1 w2 w3 w4', 'o']] });

/* G minor: a harbour made of glass, no wind, every lamp is there twice. A narrow pulse, nearly a reed */
OUT.harbour = calmSong({ title: 'Harbour of glass (calm trance)',
  roots: [['G2', 'A#3 D4'], ['D#2', 'A#3 D#4'], ['A#2', 'A#3 D4'], ['F2', 'A3 C4']],
  inst: [calmLead('Glass reed', 14, 34, 4)],
  lead: { ...pluckLine('q', '3~2-~3-1~2-~3-2~', ['D4 G4 A#4 D5', 'D#4 G4 A#4 D#5', 'D4 F4 A#4 D5', 'C4 F4 A4 C5']), ...pluckLine('w', '0123~2-10~23~1-2', ['G4 A#4 D5 G5', 'G4 A#4 D#5 G5', 'F4 A#4 D5 F5', 'F4 A4 C5 F5']),
    ...four('m', 16, ['D5 - - A#4 - - D5 - G5 - - - F5 - D5 -', 'D#5 - - - - - G5 - - - F5 - D#5 - - -', 'D5 - - - F5 - - - A#5 - - - A5 - F5 -', 'C5 - - - - - F5 - A5 - - - - - x -']), ...four('n', 16, ['G5 - - - - - A5 - A#5 - - - A5 - G5 -', 'G5 - - - - - D#5 - - - - - F5 - G5 -', 'F5 - - - - - D5 - A#4 - - - D5 - F5 -', 'A5 - - - G5 - - - F5 - - - - - x -']) },
  song: [['p', '0 0 q3 q4', '0'], ['k', 'q1 q2 q3 q4', 'o'], ['a a a e', 'q1 q2 q3 q4', 'h h h e'], ['a a a e', 'm1 m2 m3 m4', 'h h h e'], ['a a a e', 'w1 w2 w3 w4', 'c'], ['a a a e', 'n1 n2 n3 n4', 'c'], ['p', 'n1 n2 n3 n4', '0'], ['p', 'q1 q2 q3 q4', 'o o o e'], ['a a a e', 'm1 m2 m3 m4', 'c'], ['b b b f', 'w1 w2 w3 w4', 'r'], ['a a a e', 'n1 n2 n3 n4', 'r'], ['k', 'q1 q2 q3 q4', 'o']] });

/* F sharp minor: a lighthouse at four in the morning, its arm goes round, nobody is awake. A wide pulse that breathes slowly, bass in 16ths later */
OUT.lighthouse = calmSong({ title: 'Lighthouse at four (calm trance)',
  roots: [['F#2', 'A3 C#4'], ['D2', 'A3 D4'], ['A2', 'A3 E4'], ['E2', 'G#3 B3']],
  inst: [calmLead('Slow beam', 50, 34, 2, { vib: 90 })],
  lead: { ...pluckLine('q', '0-~2-~3~1-~2-~3~', ['F#4 A4 C#5 F#5', 'F#4 A4 D5 F#5', 'E4 A4 C#5 E5', 'E4 G#4 B4 E5']), ...pluckLine('w', '3-23~1-2~3-01~2-', ['F#4 A4 C#5 F#5', 'F#4 A4 D5 F#5', 'E4 A4 C#5 A5', 'E4 G#4 B4 G#5']),
    ...four('m', 16, ['C#5 - - - - - - - F#5 - - - G#5 - A5 -', 'A5 - - - - - F#5 - D5 - - - - - E5 -', 'E5 - - - - - - - C#5 - - - E5 - A5 -', 'G#5 - - - F#5 - E5 - B4 - - - - - x -']), ...four('n', 16, ['A5 - - - G#5 - - - F#5 - - - C#5 - - -', 'D5 - - - F#5 - - - A5 - - - B5 - A5 -', 'C#6 - - - - - B5 - A5 - - - E5 - - -', 'B5 - - - - - - - G#5 - - - - - x -']) },
  song: [['p', 'm1 m2 m3 m4', '0'], ['p', 'q1 q2 q3 q4', 'o'], ['k', 'q1 q2 q3 q4', 'h h h e'], ['b b b f', 'q1 q2 q3 q4', 'h h h e'], ['a a a e', 'm1 m2 m3 m4', 'c'], ['a a a e', 'n1 n2 n3 n4', 'c'], ['p', 'w1 w2 w3 w4', '0'], ['p', 'n1 n2 n3 n4', '0 0 0 e'], ['b b b f', 'w1 w2 w3 w4', 'c'], ['a a a e', 'n1 n2 n3 n4', 'r'], ['a a a e', 'm1 m2 m3 m4', 'r'], ['k', 'q1 q2 q3 q4', 'o']] });

/* B minor with a major dominant: satellites cross the sky, one after another, and blink. The second tune is chopped by the gate */
OUT.satellites = calmSong({ title: 'Slow satellites (calm trance)',
  roots: [['B1', 'F#3 D4'], ['G2', 'B3 D4'], ['E2', 'G3 B3'], ['F#2', 'A#3 C#4']],
  inst: [calmLead('Orbit SID', 50, 16, 4), pulse('Blinking SID', 40, 20, 6, { q: [0, 12, 6, 6, 12], p: {} })],
  lead: { ...pluckLine('q', '2~0-3~2-~1-3~0-~', ['B3 D4 F#4 B4', 'D4 G4 B4 D5', 'E4 G4 B4 E5', 'C#4 F#4 A#4 C#5']), ...pluckLine('w', '32~103~2-31~02~-', ['D4 F#4 B4 D5', 'D4 G4 B4 G5', 'E4 G4 B4 E5', 'C#4 F#4 A#4 F#5']),
    ...four('m', 16, ['F#5 - - F#5 - - D5 - B4 - - - D5 - F#5 -', 'G5 - - - - - F#5 - D5 - - - B4 - - -', 'E5 - - E5 - - G5 - B5 - - - G5 - E5 -', 'F#5 - - - - - C#5 - A#4 - - - - - x -']), ...four('n', 17, ['B5 - - - - - - - F#5 - - - D5 - F#5 -', 'B5 - - - - - D6 - B5 - - - G5 - - -', 'G5 - - - - - E5 - B4 - - - E5 - G5 -', 'C#6 - - - - - A#5 - F#5 - - - - - x -'].map(gate)) },
  song: [['p', '0 q2 q3 q4', '0'], ['k', 'q1 q2 q3 q4', 'o'], ['a a a e', 'q1 q2 q3 q4', 'h h h e'], ['a a a e', 'm1 m2 m3 m4', 'c'], ['a a a e', 'w1 w2 w3 w4', 'c'], ['b b b f', 'n1 n2 n3 n4', 'c'], ['p', 'm1 m2 m3 m4', '0'], ['p', 'w1 w2 w3 w4', 'o o o e'], ['a a a e', 'n1 n2 n3 n4', 'c'], ['a a a e', 'm1 m2 m3 m4', 'r'], ['b b b f', 'n1 n2 n3 n4', 'r'], ['k', 'q1 q2 q3 q4', 'o']] });

/* ---- big beat and breakbeat rave, own tunes: a broken drum beat with quiet ghost snares, a distorted bass that plays on under the kick, sirens, scratches, shouts. No glide ---- */
/* several things at once in one sample: every part is a function of the time; then distortion. The result is a sound of the type "sample" */
const layer = (name, frames, f, o = {}) => { const fs = C.RATE * 8, a = new Float32Array(Math.ceil(frames / 49.86 * fs)); let r = 1; const noise = () => (r = r * 48271 % 2147483647) / 1073741824 - 1; for (let i = 0; i < a.length; i++) a[i] = Math.tanh(f(i / fs, noise)); return { name, type: 'sample', data: C.toSample(a, fs), start: 0, frames, speed: 1, bright: .2, gain: 1.8, kick: 0, ...o }; };
const saw = (hz, t) => 2 * (hz * t % 1) - 1, rattle = (t, noise) => 1.5 * Math.sin(2 * Math.PI * (178 * t + 2 * (1 - Math.exp(-60 * t)))) * Math.exp(-20 * t) + 1.3 * noise() * Math.exp(-17 * t);
const snareBass = (hz, frames = 8) => layer('Snare and bass', frames, (t, noise) => rattle(t, noise) + .9 * Math.min(1, t * 12) * Math.tanh(2 * saw(hz, t) + saw(hz * 1.006, t)) * Math.exp(-3 * t));
/* a hand on a record: the same tone forwards, then backwards */
const scratch = frames => layer('Scratch', frames, (t, noise) => { const u = t / (frames / 49.86), w = Math.abs(Math.sin(2 * Math.PI * u)), p = 30 * Math.sin(Math.PI * 2 * u) ** 2; return 2 * w * (Math.sin(2 * Math.PI * p) + .5 * Math.sin(4.6 * Math.PI * p) + .35 * noise()); }, { bright: .5 });
const ghost = () => snare({ name: 'Ghost snare', frames: 4, gain: 1.4, decay: 34, noiseFall: 34, vol: 6 }), rock = (o = {}) => snare({ frames: 7, gain: 2.4, noise: .4, noiseFall: 15, ...o });
const fuzz = (name, o) => guitar(name, { chord: 'one', drive: 14, tone: 650, mute: .3, gain: 1.7, frames: 9, ...o });
HAT.S = { name: 'Snare noise', data: [[14, 11], [18, 9], [14, 7], [20, 5], [16, 3], [18, 2], [16, 1]] }; HAT.R = { name: 'Crash', data: [[6, 11], [8, 10], [6, 9], [8, 8], [6, 7], [8, 6], [6, 6], [8, 5], [6, 5], [8, 4], [6, 4], [8, 3], [6, 3], [8, 2], [6, 2], [8, 2], [6, 1], [8, 1]] };
const breaks = { h: 'h - h - h - h - h - h - h - h -', a: 'h - h - S - h h - h h - S - o -', b: 'r - h r S - r h r - h r S - o h', y: 'R - - - S - h h - h h - S - o -', f: 'h - h - S - h - S - S S m m l l', l: 'l - - - - - - - l - - - - - l -', t: 't - t - t - t t - t t - t - t -' };

/* 107, E minor: loudspeakers as big as houses. The bass guitar is the tune, the drums tumble around it, a siren on top */
OUT.bassbin = song({ title: 'Bass bin demolition (big beat)', step: 7, loop: 8, kit: 'hocrSRmlt', vol: [15, 10, 13],
  roots: [['E2']],
  inst: [pulse('Siren', 50, 30, 5, { q: [1, 10, 11, 8, 12], p: { vib: 120, delay: 6 } }), ins('Organ stab', env([12, 2], [10, 3], [8, 3], [5, 2], [2, 2]), { ...ARP3, arp: [0, 3, 7, 10], click: 1 }), pulse('Squelch', 12, 38, 12, { q: [0, 7, 3, 4, 12], p: { click: 1 } })],
  sounds: [kick({ frames: 7, gain: 2.5 }), fuzz('Bass guitar', {}), fuzz('Bass guitar long', { mute: .08, scoop: 2, frames: 20 }), fuzz('Bass and kick', { kick: 1, frames: 12 }), rock(), ghost(), scratch(12), snareBass(82.4, 11), shout('Yeah', 'Yeah', 22)],
  bass: { i: 'E2/2 - - - - - - - - - G2/1 - E2/1 - D2/1 -', j: 'E2/2 - - - - - - - r6 - - r6 - - - -', d: 'K - - r5 S - - r5 - r5 K - S - - r5', D: 'K - - r5 S - - r5 - r5 K - S r5 S S',
    a: 'E2/3 - - E2/1 r7 - G2/1 r5 - E2/1 K - S - D3/1 E3/1', b: 'E2/3 - - E2/1 r7 - G2/1 r5 A2/1 - K - S - A#2/1 A2/1', c: 'E2/3 - E2/1 - S - B2/1 D3/1 - B2/1 K - S - A2/1 G2/1', e: 'E2/3 - - E2/1 r7 - G2/1 - r6 - K r6 S r5 S S', y: 'E2/3 - - E2/1 r7 - G2/1 - r8 - - - - - S S',
    p: 'A2/3 - - A2/1 S - C3/1 r5 - A2/1 K - S - G2/1 A2/1', q: 'C3/3 - - C3/1 S - B2/1 r5 - C3/1 K - D3/3 - D3/1 D#3/1', s: 'r6 - - r6 - - K - r6 - K - S - S S' },
  lead: { ...four('s', 16, ['B5 - - - - - G5 - B5 - - - - - G5 -', 'B5 - - - - - G5 - A#5 - - - A5 - x -', 'B5 - - - - - G5 - B5 - - - D6 - - -', 'E6 - - - - - - - - - - - x - - -']), ...four('o', 17, ['- - E4 - - - E4 - - E4 - - - - G4 -', '- - E4 - - - E4 - - E4 - - D4 - x -', '- - A4 - - - A4 - - A4 - - - - G4 -', '- - E4 - - - E4 - - E4 - - G4 - x -']),
    ...four('q', 18, ['E4 E4 E5 E4 G4 E4 D5 E4 E4 B4 E4 E5 - D5 B4 G4', 'E4 E4 E5 E4 A#4 A4 G4 E4 E4 B4 E4 E5 - G5 E5 D5', 'E4 E4 E5 E4 G4 E4 D5 E4 E4 B4 E4 E5 - D5 B4 G4', 'E5 D5 B4 A4 G4 E4 G4 A4 B4 D5 E5 G5 E5 - x -']), n1: [15, 'C3 - - - E3 - - - G3 - - - C4 - - -'], n2: [15, 'C4 - E4 - G4 - C5 - E5 E5 G5 G5 C6 C6 C6 x'] },
  drum: breaks,
  song: [['i i i j', '0', '0 0 l l'], ['d d d D', '0', 'y a a f'], ['a b a e', '0', 'y a a f'], ['a b c y', '0', 'y a a f'], ['a b a e', 'o1 o2 o1 o2', 'y a b f'], ['p p q e', 'o3 o3 o4 o2', 'y a b f'], ['a b c y', 's1 s2 s3 s4', 'y b b f'], ['i i d s', 's1 s2 n1 n2', 'l l t f'], ['a b a e', 'q1 q2 q3 q4', 'y b b f'], ['a b c y', 'q1 q2 q3 q4', 'y b b f'], ['d d d D', 'o1 o2 o1 o2', 'a a a f'], ['p p q e', 's1 s2 s3 s4', 'y b b f'], ['a b c y', 'o1 o2 q3 q4', 'y b b f'], ['a b a e', 's1 s2 s3 s4', 'y b b f']] });

/* 150, D with a flat second: somebody licks the fuse. Power chords with the kick in them, a snarling lead, a crowd */
OUT.fusebox = song({ title: 'Fuse box (breakbeat punk)', step: 5, loop: 4, kit: 'hocrSRmlt', vol: [15, 10, 13],
  roots: [['D2']],
  inst: [pulse('Snarl', 10, 34, 10, { q: [0, 12, 9, 6, 13], p: { click: 1, vib: 110, delay: 12 } }), adsr('Alarm', 0, 5, 5, 4, 13, { wave: 'buzz' }), pulse('Hollow voice', 50, 12, 3, { q: [4, 20, 9, 16, 12], p: { vib: 130, delay: 14 } })],
  sounds: [kick({ frames: 6, gain: 2.5 }), fuzz('Fuzz bass', { frames: 7 }), guitar('Chord', { drive: 16, frames: 14 }), guitar('Chord and kick', { drive: 16, kick: 1, frames: 15 }), rock({ frames: 6 }), ghost(), snareBass(73.4, 9), shout('Hey', 'Hey', 12)],
  bass: { i: 'D2/1 - - D2/1 - - D2/1 - D#2/1 - - D2/1 - - C3/1 -', d: 'K - r5 - S - - r5 - r5 K K S - r5 -', D: 'K - r5 - S - K r5 S - S - S S S S',
    a: 'K - D2/1 D2/1 r6 - - r5 D2/1 r5 K D2/1 S - D#2/1 D2/1', b: 'K - D2/1 D2/1 r6 - - r5 F2/1 r5 K F2/1 S - D#2/1 D2/1', e: 'K - D2/1 D2/1 r6 - K r5 S - S D2/1 S S S S', w: 'K - D2/1 D2/1 r6 - - r5 r7 - - - r7 - S S',
    c: 'D2/3 - - D2/2 S - - r5 D#2/3 - - D#2/2 S - D2/2 -', g: 'F2/3 - - F2/2 S - - r5 D#2/3 - - D#2/2 S - C3/2 -', f: 'D2/3 - - D2/2 S - - - r7 - - - S S S S', h: 'D2/2 - - - - - - - - - - - - - - -', v: 'r7 - - - - - K - r7 - - - S - S S' },
  lead: { ...four('m', 16, ['D5 - D5 - - D#5 D5 - C5 - A4 - C5 - x -', 'D5 - D5 - - F5 D#5 - D5 - - - - - x -', 'D5 - D5 - - D#5 D5 - C5 - A4 - G4 - x -', 'A4 - C5 - D5 - D#5 - D5 - - - - - x -']), ...four('k', 17, ['D5 - D5 - G#5 - D5 - D5 - D5 - G#5 - A5 -', 'D5 - D5 - G#5 - D5 - C5 - C5 - D#5 - D5 -', 'F5 - F5 - G#5 - F5 - D#5 - D#5 - G#5 - A5 -', 'D6 D6 - D6 D6 - D6 - G#5 G#5 - G#5 A5 - x -']),
    ...four('u', 18, ['A5 - - - - - - - G#5 - - - - - - -', 'F5 - - - - - D#5 - D5 - - - - - x -', 'A5 - - - - - - - C6 - - - A#5 - A5 -', 'G#5 - - - - - - - - - - - - - x -']), n2: [15, 'C4 - E4 - G4 - C5 - E5 E5 G5 G5 C6 C6 C6 x'] },
  drum: breaks,
  song: [['i', '0', '0 0 t t'], ['d d d D', '0', 'y a a f'], ['a b a e', '0', 'y a a f'], ['a b a w', 'k1 k2 k1 k4', 'y a b f'], ['a b a w', 'm1 m2 m3 m4', 'y a b f'], ['a b a e', 'm1 m2 m3 m4', 'y b b f'], ['c g c f', 'k1 k2 k3 k4', 'y b b f'], ['c g c f', 'm1 m2 m3 m4', 'y b b f'], ['h h h h', 'u1 u2 u3 u4', 'l'], ['i i i v', 'u1 u2 u3 n2', 't t h f'], ['a b a w', 'm1 m2 m3 m4', 'y b b f'], ['c g c f', 'u1 u2 u3 u4', 'y b b f'], ['c g c f', 'k1 k2 k3 k4', 'y b b f'], ['d d d D', 'k1 k2 k1 k4', 'a a a f'], ['c g c f', 'm1 m2 m3 m4', 'y b b f']] });

/* 150, F minor: a field behind the motorway, 1992. A fast break, a hoover, a piano that lifts everybody, a voice as a stab */
OUT.warehouse = song({ title: 'Field behind the motorway (breakbeat)', step: 5, loop: 4, kit: 'hocrSRmlt', vol: [15, 11, 13],
  roots: [['F2'], ['C#2'], ['G#2'], ['D#2']],
  inst: [adsr('Hoover stab', 1, 14, 9, 8, 13, { wave: 'buzz', vib: 150, delay: 9 }), ins('Piano minor', KEYS, { ...ARP3, arp: [0, 3, 7, 12], click: 1 }), ins('Piano major', KEYS, { ...ARP3, arp: [0, 4, 7, 12], click: 1 }), pulse('Squeaky voice', 30, 46, 7, { q: [1, 9, 8, 6, 13], p: { vib: 130, delay: 8 } })],
  sounds: [kick({ frames: 6, gain: 2.3 }), bass('Sub', { saw: .25, sq: 0, sine: 1, cut: 180, top: 400, fall: 18, damp: .9, bend: 0, decay: 3, gain: 1.9, frames: 8 }), bass('Sub long', { saw: .25, sq: 0, sine: 1, cut: 180, top: 400, fall: 14, damp: .9, bend: 0, decay: 2, gain: 1.9, frames: 18 }), rock({ frames: 6 }), ghost(), shout('Ah', 'Ah', 14, { speed: 1.064 }), shout('Hey', 'Hey', 10)],
  bass: { p: 'r2 - - - - - r1 - r2 - - - - - r1 -', d: 'K - K - S - - r4 - r4 K - S - - r4', a: 'K - K r S - r r4 r r4 K r S - r r4', b: 'K r K - S r - S r r4 K - S r - r4', e: 'K - K r S - r S - S K K S S S S', v: 'r5 - - r5 - - K - S - r5 - S - K -', g: 'K - K r S - r r4 r6 - K - S - r6 -', f: 'K - K - S - S - S S S S S S S S' },
  lead: { q1: [17, 'F4 - - F4 - - F4 - F4 - - F4 - - G4 -'], q2: [18, 'C#4 - - C#4 - - C#4 - C#4 - - C#4 - - D#4 -'], q3: [18, 'G#4 - - G#4 - - G#4 - G#4 - - G#4 - - G#4 -'], q4: [18, 'D#4 - - D#4 - - D#4 - D#4 - - D#4 D#4 - D#4 -'],
    ...four('h', 16, ['F4 - - F4 - - G#4 - - F4 - - C5 - x -', 'F4 - - F4 - - G#4 - - F4 - - C#5 - x -', 'G#4 - - G#4 - - C5 - - G#4 - - D#5 - x -', 'G4 - - G4 - - A#4 - - G4 - D#5 C#5 - x -']), ...four('w', 19, ['C6 - G#5 - - C6 - - A#5 - G#5 - F5 - x -', 'C6 - G#5 - - C6 - - C#6 - C6 - G#5 - x -', 'C6 - G#5 - - C6 - - D#6 - C6 - G#5 - x -', 'A#5 - G5 - - A#5 - - G5 - A#5 - C6 - x -']) },
  drum: breaks,
  song: [['p', 'q1 q2 q3 q4', '0 0 h h'], ['d d d f', 'q1 q2 q3 q4', 'h h h f'], ['a a a e', 'q1 q2 q3 q4', 'y a a f'], ['a b a e', 'h1 h2 h3 h4', 'y b b f'], ['a b a e', 'h1 h2 h3 h4', 'y b b f'], ['g g g e', 'w1 w2 w3 w4', 'y b b f'], ['v v v f', '0', 't t t f'], ['p', 'w1 w2 w3 w4', '0 0 l l'], ['p p p f', 'q1 q2 q3 q4', 'h h h f'], ['a b a e', 'w1 w2 w3 w4', 'y b b f'], ['a b a e', 'h1 h2 h3 h4', 'y b b f'], ['g g g e', 'q1 q2 q3 q4', 'y b b f'], ['a b a e', 'w1 w2 w3 w4', 'y b b f'], ['d d d e', 'h1 h2 h3 h4', 'a a a f']] });

/* 125, C with a flat second: a cellar under water, somebody breathes behind the wall. Drops, a growling bass, a slow threat as the tune */
OUT.drains = song({ title: 'Something in the drains (dark breaks)', step: 6, loop: 8, kit: 'horSRmlt', vol: [15, 11, 13],
  roots: [['C2']],
  inst: [pulse('Cold wire', 24, 44, 2, { q: [2, 16, 10, 12, 12], p: { vib: 90, delay: 14 } }), pulse('Water drop', 50, 44, 1, { e: env([12, 1], [8, 1], [5, 2], [3, 3], [2, 4], [1, 5]), p: { click: 1 } }), adsr('Rusty blade', 0, 8, 7, 5, 13, { wave: 'buzz' })],
  sounds: [kick({ frames: 7, gain: 2.5 }), fuzz('Growl', { frames: 7, tone: 480, drive: 18 }), fuzz('Growl long', { frames: 20, tone: 420, drive: 18, mute: .05, scoop: 1 }), fuzz('Growl and kick', { kick: 1, tone: 480, drive: 18, frames: 10 }), rock({ f0: 160 }), ghost(), snareBass(65.4, 10), shout('Breath', 'Oh', 20, { speed: .7, bright: .8 })],
  bass: { h: 'C2/2 - - - - - - - - - - - - - - -', H: 'r7 - - - - - - - - - - - - - C#2/1 -', d: 'K - - r5 S - - r5 - r5 K - S - r5 -', D: 'K - - r5 S - - r5 K r5 K - S r5 S S',
    a: 'C2/3 - - C2/1 r6 - C#2/1 r5 C2/1 - K - S - D#2/1 C#2/1', b: 'C2/3 - - C2/1 r6 - C#2/1 r5 C2/1 - K - S - G2/1 F#2/1', c: 'C2/3 - C2/1 C3/1 S - C2/1 r5 C3/1 - K A#2/1 S - G2/1 F#2/1', e: 'C2/3 - - C2/1 r6 - C#2/1 r5 S - K S S r5 S S', y: 'C2/3 - - C2/1 r6 - C#2/1 - r7 - - - - - S S',
    g: 'G#2/3 - - G#2/1 S - G#2/1 r5 G2/3 - - G2/1 S - C#2/1 -' },
  lead: { ...four('d', 17, ['- - - C6 - - - - - - G5 - - - - -', '- - - C6 - - - - C#6 - - - - G5 - -', '- - - C6 - - - - - - G5 - - - F#5 -', '- - - C6 - - G5 - - - C#6 - - - - -']), ...four('m', 16, ['G5 - - - - - G#5 - G5 - - - F5 - - -', 'D#5 - - - C#5 - - - C5 - - - - - x -', 'G5 - - - - - G#5 - A#5 - - - G#5 - G5 -', 'F#5 - - - - - G5 - C#5 - - - C5 - x -']),
    ...four('r', 18, ['C5 C5 - C5 - - C#5 - C5 C5 - C5 - - G4 -', 'C5 C5 - C5 - - D#5 - C#5 C#5 - C5 - - x -', 'C5 C5 - C5 - - C#5 - C5 C5 - C5 - - G5 -', 'F#5 F#5 - G5 - - C#5 - C5 - C5 - C5 - x -']), n2: [15, 'C4 - E4 - G4 - C5 - E5 E5 G5 G5 C6 C6 C6 x'] },
  drum: breaks,
  song: [['0 0 h H', 'd1 d2 d3 d4', '0 0 l l'], ['d d d D', 'd1 d2 d3 d4', 't a a f'], ['a b a e', '0', 'y a a f'], ['a b c y', 'd1 d2 d3 d4', 'y a a f'], ['a b a e', 'm1 m2 m3 m4', 'y a b f'], ['a b c y', 'm1 m2 m3 m4', 'y b b f'], ['c c c e', 'r1 r2 r3 r4', 'y b b f'], ['g a g e', 'm1 m2 m3 m4', 'y b b f'], ['h H h H', 'd1 d2 d3 d4', 'l'], ['d d d D', 'm1 m2 m3 n2', 't t a f'], ['a b c y', 'r1 r2 r3 r4', 'y b b f'], ['g a g e', 'm1 m2 m3 m4', 'y b b f'], ['c c c e', 'r1 r2 r3 r4', 'y b b f'], ['a b a e', 'd1 d2 d3 d4', 'y a a f']] });

/* 107, G minor with a major fourth: four crates of records and a day off. A slapped bass, brass, an electric piano, a scratch where others put a fill */
OUT.crates = song({ title: 'Four crates of records (big beat)', step: 7, loop: 4, kit: 'hocrSRmlt', vol: [15, 11, 13],
  roots: [['G2'], ['G2'], ['C3'], ['D3']],
  inst: [adsr('Brass section', 1, 8, 8, 5, 14, { wave: 'buzz' }), ins('Electric piano minor', KEYS, { ...ARP3, arp: [0, 3, 7, 10], click: 1 }), ins('Electric piano seventh', KEYS, { ...ARP3, arp: [0, 4, 7, 10], click: 1 }), pulse('Talking synth', 14, 46, 11, { q: [1, 10, 9, 6, 13], p: { vib: 110, delay: 9 } })],
  sounds: [kick({ frames: 7, gain: 2.3 }), bass('Slap', { saw: .8, sq: .3, top: 1100, fall: 22, damp: .18, bend: .2, decay: 5, gain: 1.9, frames: 8 }), bass('Pop', { saw: .9, sq: .2, top: 1700, fall: 26, damp: .14, bend: .1, decay: 7, gain: 2, frames: 5 }), fuzz('Bass and kick', { kick: 1, frames: 11, drive: 7 }), rock(), ghost(), scratch(13), shout('Oh', 'Oh', 17), shout('Yeah', 'Yeah', 21)],
  bass: { i: 'r1 - - r2 - r1 - - A#2/1 - C3/1 - - - G2/1 -', d: 'K - K - S - - r5 - r5 K - S - - r5', s: 'K - - r6 - - - - K - S - r6 - - -',
    a: 'r3 - - r2 S - r1 r5 - r1 K r2 S - F2/1 F#2/1', b: 'r3 - - r2 S - A#2/1 r5 C3/1 - K A#2/1 S - G2/1 r5', c: 'r3 - r1 - S - r2 r5 - r1 K - S r2 r1 -', e: 'r3 - - r2 S - r6 - - - K r5 S r5 S S', o: 'r3 - - r2 S - r1 - r7 - - - S - S r5', y: 'r3 - - r2 S - r1 - r8 - - - - - S S' },
  lead: { k1: [17, 'G4 - - - - - G4 - - G4 - - - - x -'], k2: [17, 'G4 - - - - - G4 - - - - G4 - - x -'], k3: [18, 'C4 - - - - - C4 - - C4 - - - - x -'], k4: [18, 'D4 - - - - - D4 - - D4 - D4 - - x -'],
    ...four('b', 16, ['- - G5 - x - - - - G5 F5 G5 x - - -', '- - A#5 - x - - - G5 - F5 - D5 - x -', '- - G5 - x - - - - E5 G5 A5 x - - -', 'A5 - - A5 x - F#5 - - A5 - - C6 - x -']), ...four('t', 19, ['D5 - F5 G5 - - A#5 - G5 - F5 - D5 - x -', 'D5 - F5 G5 - - F5 - D5 - C5 - A#4 - x -', 'E5 - G5 A5 - - C6 - A5 - G5 - E5 - x -', 'F#5 - A5 C6 - - D6 - C6 - A5 - F#5 - x -']) },
  drum: breaks,
  song: [['i i i s', 'k1 k2 k3 k4', '0 t t t'], ['d d d e', 'k1 k2 k3 k4', 'a a a f'], ['a b c e', 'k1 k2 k3 k4', 'y a a f'], ['a b c o', 'b1 b2 b3 b4', 'y a b f'], ['a b c y', 'b1 b2 b3 b4', 'y a b f'], ['a b c o', 't1 t2 t3 t4', 'y b b f'], ['a b c y', 't1 t2 t3 t4', 'y b b f'], ['i i i s', 'k1 k2 k3 k4', 't'], ['d d d e', 't1 t2 t3 t4', 'a a a f'], ['a b c o', 'b1 b2 b3 b4', 'y b b f'], ['a b c y', 't1 t2 t3 t4', 'y b b f'], ['a b c o', 'b1 b2 b3 b4', 'y b b f'], ['a b c e', 'k1 k2 k3 k4', 'y a a f']] });

/* ---- filter bass, own tunes: the lead pattern is a bass on channels 2+4 (see core.js), so it goes on under the kick. The samples on channel 1 are kicks, snares, stabs and voices; a melody is on channel 3 ---- */
const GROWL = env([8, 1], [9, 1], [10, 1], [9, 2], [7, 1], [8, 1], [7, 49], [6, 10], [5, 6], [4, 5], [3, 4], [2, 3], [1, 3]), SNAP = env([10, 3], [9, 2], [8, 2], [6, 2], [4, 2], [2, 1], [1, 1]);
const growl = (name, e, move, o = {}) => ins(name, e, { filter: { move: C.FILTER_MOVES.findIndex(m => m[0] === move), square: 2, click: true, ...o.f }, ...o.p });
const chordStab = (name = 'Stab', o = {}) => bass(name, { saw: 0, sq: 0, sine: .2, pad: 'chop', padLevel: 1.6, detune: .004, decay: 7, gain: 1.7, frames: 7, ...o });

/* 125, E minor: a grey box behind a fence, it hums all night. The bass of the first test */
OUT.transformer = song({ title: 'Humming transformer (filter bass)', step: 6, loop: 4, filter: true, kit: 'hocpSl', vol: [15, 15, 13],
  roots: [['E2', 'G3 B3 E4'], ['G2', 'G3 B3 D4'], ['A2', 'A3 C4 E4'], ['D2', 'A3 D4 F#4']],
  inst: [growl('Growl', GROWL, 'Growl'), growl('Long growl', GROWL, 'Deep growl'), growl('Hum', env([2, 2], [4, 3], [6, 4], [8, 50], [6, 10], [4, 10], [2, 10]), 'Sweep', { f: { click: false } })],
  sounds: [kick({ frames: 8, gain: 2 }), chordStab(), snare({ frames: 6, gain: 2.1 }), shout('Hey', 'Hey', 12)],
  bass: { k: 'K - - - K - - - K - - - K - - -', s: 'K - - - S - - - K - - - S - - -', a: 'K - - r S - r - K - - r S - - -', f: 'K - - r S - r - K - S - S S S S', g: 'r - - - - - r - - - - - r - - -', h: 'K - - r S - r - K - - - Hey - - -' },
  lead: { b1: [0, 'E1 - E1 E2 E1 - E2 - E1 E1 E2 - G1 - G2 -'], b2: [0, 'E1 - E1 E2 E1 - E2 - D1 D1 D2 - B1 - D2 -'], b3: [0, 'A1 - A1 A2 A1 - A2 - G1 G1 G2 - D1 - D2 D2'], b4: [1, 'E1 - - - - - - - G1 - - - D1 - - -'],
    c1: [0, 'E1 E2 - E1 - E1 E2 - E1 E2 - E1 D2 - B1 -'], c2: [0, 'G1 G2 - G1 - G1 G2 - G1 G2 - G1 F#1 - D1 -'], c3: [0, 'A1 A2 - A1 - A1 A2 - A1 A2 - A1 G1 - E1 -'], c4: [0, 'D1 D2 - D1 - D1 D2 - D1 - F#1 - A1 - D2 -'],
    h1: [2, 'E1 - - - - - - - - - - - - - - -'], h2: [2, 'G1 - - - - - - - - - - - D1 - - -'] },
  drum: { h: 'h - o - h - o h h - o - h h o h', c: 'h - o - S - o h h - o - S h o h', m1: 'B3/p - o B3/p - B3/p o - D4/p - o B3/p - A3/p o -', m2: 'G3/p - o G3/p - G3/p o - A3/p - o B3/p - D4/p o -', m3: 'E4/p - o D4/p - B3/p o - A3/p - o B3/p - G3/p o -', m4: 'A3/p - o A3/p - B3/p o - A3/p - F#3/p - S S S S', l: 'l - - - - - - - l - - - - - l -' },
  song: [['0', 'b1 b2 b1 b3', '0'], ['k', 'b1 b2 b1 b3', '0 0 h h', [0]], ['k k k f', 'b1 b2 b1 b3', 'h', [0, 0, 0, 2]], ['a a a f', 'b1 b2 b4 b3', 'c', [0, 0, 0, 2]], ['a a a h', 'c1 c2 c3 c4', 'c'], ['a a a f', 'c1 c2 c3 c4', 'm1 m2 m3 m4'], ['g', 'h1 h2', 'l', [0, 1]], ['g g g f', 'h1 h2', 'm1 m2 m3 m4', [0, 1]], ['a a a h', 'b1 b2 b1 b3', 'c', [0, 0, 0, 2]], ['a a a f', 'c1 c2 c3 c4', 'm1 m2 m3 m4'], ['a a a h', 'c1 c2 c3 c4', 'c'], ['s s s f', 'b1 b2 b4 b3', 'h', [0, 0, 0, 2]]] });

/* 93, A minor: one person, forty dials, rain on the roof. Slow, wide, the pulse sweeps all the time */
OUT.substation = song({ title: 'Night shift, forty dials (filter bass)', step: 8, loop: 4, filter: true, kit: 'hocvpSr', vol: [15, 15, 12],
  roots: [['A2', 'A3 C4 E4'], ['F2', 'A3 C4 F4'], ['D2', 'A3 D4 F4'], ['E2', 'G#3 B3 E4']],
  inst: [growl('Dial', GROWL, 'Sweep'), growl('Thin dial', SNAP, 'Fast sweep', { f: { square: 0, click: false } })],
  sounds: [kick({ frames: 9, gain: 1.8 }), chordStab('Far stab', { padLevel: 1.3, decay: 4, frames: 14, gain: 1.3 }), snare({ frames: 7, gain: 2 }), ghost()],
  bass: { p: 'r - - - - - - - - - - - - - - -', a: 'K - - - S - - r3 - r3 K - S - - r3', b: 'K - r - S - - r3 - r3 K - S - r -', f: 'K - r - S - - r3 K - S - S r3 S S' },
  lead: { ...four('n', 0, ['A1 - A1 A2 - A1 A2 - A1 - C2 - A1 - G1 -', 'F1 - F1 F2 - F1 F2 - F1 - A1 - C2 - F2 -', 'D1 - D1 D2 - D1 D2 - D1 - F1 - D1 - C1 -', 'E1 - E1 E2 - E1 E2 - E1 E1 G#1 - B1 - E2 -']),
    ...four('t', 1, ['A2 C3 E3 A3 E3 C3 A2 C3 E3 A3 E3 C3 A2 C3 E3 G3', 'F2 A2 C3 F3 C3 A2 F2 A2 C3 F3 C3 A2 F2 A2 C3 E3', 'D2 F2 A2 D3 A2 F2 D2 F2 A2 D3 A2 F2 D2 F2 A2 C3', 'E2 G#2 B2 E3 B2 G#2 E2 G#2 B2 E3 B2 G#2 E2 G#2 B2 D3']) },
  drum: { h: 'h - h - h - h h h - h - h - o -', c: 'h - h - S - h h h - h - S - o -', ...Object.fromEntries(['E4/v - - - - - D4/v - C4/v - - - - - D4/v -', 'C4/v - - - - - A3/v - - - - - G3/v - A3/v -', 'F4/v - - - - - E4/v - D4/v - - - - - C4/v -', 'B3/v - - - - - - - G#3/v - - - B3/v - x -'].map((t, i) => ['v' + (i + 1), t])), ...Object.fromEntries(['A4/p - h E4/p - h C4/p - A4/p - h E4/p S - o -', 'A4/p - h F4/p - h C4/p - A4/p - h F4/p S - o -', 'A4/p - h F4/p - h D4/p - A4/p - h F4/p S - o -', 'B4/p - h G#4/p - h E4/p - B4/p - h G#4/p S - o -'].map((t, i) => ['q' + (i + 1), t])) },
  song: [['0', 't1 t2 t3 t4', '0'], ['p', 'n1 n2 n3 n4', '0 0 h h'], ['a a a f', 'n1 n2 n3 n4', 'c'], ['b b b f', 'n1 n2 n3 n4', 'v1 v2 v3 v4'], ['b b b f', 'n1 n2 n3 n4', 'q1 q2 q3 q4'], ['p', 't1 t2 t3 t4', 'v1 v2 v3 v4'], ['p p p f', 'n1 n2 n3 n4', 'h'], ['b b b f', 'n1 n2 n3 n4', 'v1 v2 v3 v4'], ['b b b f', 'n1 n2 n3 n4', 'q1 q2 q3 q4'], ['a a a f', 't1 t2 t3 t4', 'c']] });

/* 150, A minor: the donk jumps off the beat as always, but now there is a floor under it */
OUT.cellarlift = song({ title: 'Lift to the cellar (filter hardbass)', step: 5, loop: 4, filter: true, kit: 'hocpS', vol: [15, 14, 13],
  roots: [['A2'], ['F2'], ['C3'], ['G2']],
  inst: [growl('Floor', GROWL, 'Growl'), growl('Saw teeth', GROWL, 'Fast sweep')],
  sounds: [kick({ frames: 6, gain: 2.4 }), bass('Donk', { top: 900, fall: 13, damp: .28, gain: 1.8, frames: 8 }), bass('Donk open', { top: 1500, fall: 9, damp: .22, gain: 2, frames: 9 }), snare({ frames: 5, gain: 2 }), shout('Hey', 'Hey', 11), shout('Oh', 'Oh', 16)],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - r - K - r - K - r - K - r r', b: 'K - r2 - K - r2 r K - r2 - K r r2 r', f: 'K - r - K - r - K - S - S S S S', h: 'K - r2 - K - Hey - - - r2 - K - Hey -', o: 'K - r2 - K - r2 - Oh - - - - S S S' },
  lead: { ...four('l', 0, ['A1 - - A1 - - A1 - - A1 - - G1 - E1 -', 'F1 - - F1 - - F1 - - F1 - - A1 - C2 -', 'C2 - - C2 - - C2 - - C2 - - B1 - G1 -', 'G1 - - G1 - - G1 - - G1 - D1 - E1 G1 -']), ...four('m', 1, ['A1 A1 A2 A1 A1 A2 A1 A1 A2 A1 A1 A2 G2 - E2 -', 'F1 F1 F2 F1 F1 F2 F1 F1 F2 F1 F1 F2 A2 - C2 -', 'C2 C2 C3 C2 C2 C3 C2 C2 C3 C2 C2 C3 B2 - G2 -', 'G1 G1 G2 G1 G1 G2 G1 G1 G2 G1 D2 - E2 - G2 -']) },
  drum: { h: '- - o - - - o - - - o - - - o -', c: 'h - o h S - o h h - o h S - o h', ...Object.fromEntries(['A4/p - o E4/p A4/p - o C5/p - B4/p o A4/p G4/p - o -', 'A4/p - o F4/p A4/p - o C5/p - B4/p o A4/p F4/p - o -', 'G4/p - o E4/p G4/p - o C5/p - B4/p o G4/p E4/p - o -', 'B4/p - o G4/p B4/p - o D5/p - B4/p o A4/p G4/p - o -'].map((t, i) => ['t' + (i + 1), t])) },
  song: [['k', '0 0 l3 l4', '0'], ['k', 'l1 l2 l3 l4', 'h'], ['a a a f', 'l1 l2 l3 l4', 'c'], ['a a a f', 'l1 l2 l3 l4', 't1 t2 t3 t4'], ['b b b o', 'm1 m2 m3 m4', 'c'], ['h h h o', 'm1 m2 m3 m4', 'c'], ['0', 'l1 l2 l3 l4', 't1 t2 t3 t4'], ['k k k f', 'm1 m2 m3 m4', 'h'], ['b b b o', 'l1 l2 l3 l4', 't1 t2 t3 t4'], ['h h h o', 'm1 m2 m3 m4', 'c'], ['b b b f', 'm1 m2 m3 m4', 't1 t2 t3 t4'], ['a a a f', 'l1 l2 l3 l4', 'c'], ['k', 'l1 l2 l3 l4', 'h']] });

/* 125, D minor: an old house, somebody dances upstairs. A broken beat; the bass never waits for it */
OUT.floorboards = song({ title: 'Loose floorboards (filter breakbeat)', step: 6, loop: 4, filter: true, kit: 'hotrSRmlp', vol: [15, 15, 13],
  roots: [['D2', 'F3 A3 D4'], ['A#2', 'F3 A#3 D4'], ['G2', 'G3 A#3 D4'], ['A2', 'E3 A3 C#4']],
  inst: [growl('Creak', GROWL, 'Deep growl'), growl('Short creak', SNAP, 'Growl')],
  sounds: [kick({ frames: 7, gain: 2.5 }), rock(), ghost(), scratch(12), chordStab('Stab'), shout('Yeah', 'Yeah', 20)].map((s, i) => i === 1 ? { ...s, name: 'Snare' } : s),
  bass: { d: 'K - - r2 S - - r2 - r2 K - S - - r2', a: 'K - K - S - - r2 - r2 K - S - - r2', s: 'K - K r4 S - - r2 r4 r2 K - S - r4 -', f: 'K - K - S - r3 - - - K r2 S S S S', y: 'K - K r4 S - - r2 r5 - - - - - S S', p: 'r4 - - - - - r4 - - - - - - - - -' },
  lead: { ...four('b', 0, ['D1 - - D1 - D2 - D1 - F1 - D1 - C1 - C#1', 'D1 - - D1 - D2 - D1 - A#1 - A1 - F1 - E1', 'G1 - - G1 - G2 - G1 - A#1 - G1 - F1 - F#1', 'A1 - - A1 - A2 - A1 - C#2 - A1 - G1 - E1']), ...four('r', 1, ['D1 D2 D1 D2 - D1 D2 - D1 D2 F1 F2 - D1 D2 -', 'D1 D2 D1 D2 - D1 D2 - A#1 A#2 A1 A2 - F1 F2 -', 'G1 G2 G1 G2 - G1 G2 - G1 G2 A#1 A#2 - G1 G2 -', 'A1 A2 A1 A2 - A1 A2 - C#2 C#3 A1 A2 - E1 E2 -']), w: [0, 'D1 - - - - - - - - - - - C1 - - -'] },
  drum: { ...breaks, k1: 'h - D4/p - S - h D4/p - F4/p h - S - o -', k2: 'h - D4/p - S - h D4/p - A#4/p h A4/p S - o -', k3: 'h - D4/p - S - h D4/p - A#4/p h G4/p S - o -', k4: 'h - E4/p - S - h C#4/p - A4/p h G4/p S - o -' },
  song: [['p', 'w', '0 0 l l', [0]], ['d', 'b1 b2', 'a a a f', [0]], ['a a a f', 'b1 b2 b3 b4', 'y a a f', [0, 0, 2, 3]], ['s s s y', 'b1 b2 b3 b4', 'y b b f', [0, 0, 2, 3]], ['s s s f', 'b1 b2 b3 b4', 'k1 k2 k3 k4', [0, 0, 2, 3]], ['a a a y', 'r1 r2 r3 r4', 'y b b f', [0, 0, 2, 3]], ['p', 'w', 't', [0, 1]], ['d d d f', 'r1 r2 r3 r4', 'a a a f', [0, 0, 2, 3]], ['s s s y', 'b1 b2 b3 b4', 'k1 k2 k3 k4', [0, 0, 2, 3]], ['s s s f', 'r1 r2 r3 r4', 'y b b f', [0, 0, 2, 3]], ['a a a y', 'b1 b2 b3 b4', 'y b b f', [0, 0, 2, 3]]] });

/* 125, C minor: two robots solder a third one. Octaves that sweep fast, chords as samples, a small tune */
OUT.solder = song({ title: 'Solder and chrome (filter electro)', step: 6, loop: 4, filter: true, kit: 'hocpvS', vol: [15, 15, 13],
  roots: [['C3', 'G3 C4 D#4'], ['G#2', 'G#3 C4 D#4'], ['A#2', 'F3 A#3 D4'], ['G2', 'G3 B3 D4']],
  inst: [growl('Solder', SNAP, 'Fast sweep'), growl('Chrome', GROWL, 'Slow sweep')],
  sounds: [kick({ frames: 8, gain: 2.1 }), chordStab('Robot chord', { frames: 6 }), snare({ frames: 7, gain: 2.2 }), chordStab('Long chord', { pad: 'bloom', decay: 1, frames: 24, padLevel: 1.2, gain: 1.3 })],
  bass: { a: 'K - - - S - - K - - K - S - - -', b: 'K - - r S - r K - r K - S - r -', f: 'K - - r S - r K - S K - S S - S', p: 'r3 - - - - - - - - - - - - - - -' },
  lead: { ...four('o', 0, ['C1 C2 C1 C2 - C1 C2 C1 - C1 C2 - D#1 D#2 D1 D2', 'G#1 G#2 G#1 G#2 - G#1 G#2 G#1 - G#1 G#2 - C2 C3 G#1 G#2', 'A#1 A#2 A#1 A#2 - A#1 A#2 A#1 - A#1 A#2 - D2 D3 F1 F2', 'G1 G2 G1 G2 - G1 G2 G1 - G1 G2 - B1 B2 D1 D2']), ...four('g', 1, ['C1 - - - - - C1 - D#1 - - - D1 - - -', 'G#1 - - - - - G#1 - C2 - - - G#1 - - -', 'A#1 - - - - - A#1 - D2 - - - F1 - - -', 'G1 - - - - - G1 - B1 - - - D1 - - -']) },
  drum: { h: 'h - h h h - h h h - h h h - o -', c: 'h - h h S - h h h - h h S - o -', ...Object.fromEntries(['G4/p - h C4/p S - D#4/p - G4/p - h F4/p S - D#4/p -', 'G#4/p - h C4/p S - D#4/p - G#4/p - h G4/p S - D#4/p -', 'F4/p - h D4/p S - F4/p - A#4/p - h G#4/p S - F4/p -', 'D4/p - h B3/p S - D4/p - G4/p - h F4/p S - D4/p -'].map((t, i) => ['t' + (i + 1), t])), ...Object.fromEntries(['G3/v - - - - - - - C4/v - - - D#4/v - - -', 'D#4/v - - - - - D4/v - C4/v - - - - - - -', 'D4/v - - - - - - - F4/v - - - D4/v - - -', 'B3/v - - - - - - - - - - - G3/v - x -'].map((t, i) => ['v' + (i + 1), t])) },
  song: [['0', 'o1 o2 o3 o4', '0 0 h h'], ['a a a f', 'o1 o2 o3 o4', 'c'], ['b b b f', 'o1 o2 o3 o4', 'c'], ['b b b f', 'o1 o2 o3 o4', 't1 t2 t3 t4'], ['a a a f', 'g1 g2 g3 g4', 'v1 v2 v3 v4'], ['b b b f', 'o1 o2 o3 o4', 't1 t2 t3 t4'], ['p', 'g1 g2 g3 g4', 'v1 v2 v3 v4'], ['p p p f', 'o1 o2 o3 o4', 'h'], ['b b b f', 'o1 o2 o3 o4', 't1 t2 t3 t4'], ['a a a f', 'g1 g2 g3 g4', 'c'], ['b b b f', 'o1 o2 o3 o4', 'c']] });

/* 150, F sharp with a flat second: a tunnel, the walls pull at the keys in your pocket. Kick, and three short basses after it */
OUT.magnets = song({ title: 'Magnet tunnel (filter psytrance)', step: 5, loop: 4, filter: true, kit: 'hocpS', vol: [15, 15, 13],
  roots: [['F#2', 'F#3 A3 C#4']],
  inst: [growl('Magnet', SNAP, 'Still'), growl('Opening magnet', SNAP, 'Sweep'), growl('Big magnet', GROWL, 'Deep growl')],
  sounds: [kick({ frames: 5, gain: 2.4, decay: 12 }), chordStab('Echo stab', { frames: 5 }), snare({ frames: 5, gain: 2 })],
  bass: { k: 'K - - - K - - - K - - - K - - -', a: 'K - - - K - - r K - - - K - r -', f: 'K - - - K - - - K - S - S S S S', p: 'r - - r - - r - - - - - - - - -' },
  lead: { r1: [0, 'x F#1 F#1 F#1 x F#1 F#1 F#1 x F#1 F#1 F#1 x F#1 F#1 F#1'], r2: [0, 'x F#1 F#1 F#1 x F#1 F#1 F#1 x G1 G1 G1 x E1 E1 E1'], s1: [1, 'x F#1 F#1 F#2 x F#1 F#1 F#2 x F#1 F#1 F#2 x F#1 A1 G1'], s2: [1, 'x F#1 F#1 F#2 x F#1 F#1 F#2 x G1 G1 G2 x E1 E1 E2'], g1: [2, 'F#1 - - - - - - - G1 - - - E1 - - -'] },
  drum: { o: '- - o - - - o - - - o - - - o -', c: 'h h o h S h o h h h o h S h o h', ...Object.fromEntries(['F#4/p - o F#4/p - C#4/p o F#4/p - G4/p o F#4/p - E4/p o C#4/p', 'F#4/p - o F#4/p - C#4/p o F#4/p - A4/p o G4/p - F#4/p o E4/p', 'C#5/p - o C#5/p - A4/p o C#5/p - D5/p o C#5/p - A4/p o G4/p', 'F#4/p - o G4/p - F#4/p o E4/p - C#4/p o E4/p S S S S'].map((t, i) => ['t' + (i + 1), t])) },
  song: [['k', '0 0 r1 r2', '0'], ['k', 'r1 r1 r1 r2', 'o'], ['a a a f', 'r1 r1 r1 r2', 'c'], ['a a a f', 's1 s1 s1 s2', 'c'], ['k k k f', 's1 s1 s1 s2', 't1 t2 t1 t4'], ['a a a f', 'r1 r1 r1 r2', 't1 t2 t3 t4'], ['p', 'g1', '0 0 o o'], ['p p p f', 'g1', 't1 t2 t3 t4'], ['a a a f', 's1 s1 s1 s2', 'c'], ['a a a f', 's1 s1 s1 s2', 't1 t2 t3 t4'], ['a a a f', 'r1 r1 r1 r2', 't3 t2 t3 t4'], ['a a a f', 's1 s1 s1 s2', 'c'], ['k', 'r1 r1 r1 r2', 'o']] });

/* held voices with ADSR, only where a note got clearly quieter or ended before the next one: song, instrument, attack, decay, sustain, release, highest level.
   Long notes get a note off before the next one, so that the release is heard: 2 steps from 8 steps on, 1 step from 4 on; gliding voices stay tied under 8 */
const HOLD = { neon: [[6, 2, 20, 8, 24, 9]], nightbus: [[2, 4, 30, 6, 40, 8], [7, 4, 30, 7, 45, 9]], acid: [[7, 6, 20, 8, 30, 9], [13, 3, 20, 8, 24, 9]], concrete: [[4, 2, 24, 7, 20, 9]], tunnel: [[2, 4, 20, 7, 20, 8]],
  snow: [[17, 10, 30, 6, 60, 7]], boss: [[4, 2, 18, 7, 14, 9], [17, 0, 24, 7, 16, 10]], moon: [[17, 2, 16, 8, 30, 10]], carousel: [[17, 10, 20, 6, 36, 7]] };
for (const [k, list] of Object.entries(HOLD)) {
  const S = OUT[k], held = new Set(list.map(q => q[0]));
  S.inst = S.inst.map((p, i) => { const q = list.find(q => q[0] === i); return q ? { ...p, adsr: { a: q[1], d: q[2], s: q[3], r: q[4], v: q[5] } } : p; });
  /* a note may go on in the next bar: then its end is not here */
  const open = l => S.order.some((o, i) => o[2] === l && !S.lead[(S.order[i + 1] || S.order[S.loop])[2]][0]);
  S.lead = S.lead.map((p, l) => { const o = [...p]; p.forEach((c, i) => { if (!c || c === 'x' || !held.has(c[0])) return; let e = i + 1; while (e < 16 && !p[e]) e++; if (p[e] === 'x' || e === 16 && open(l)) return; const len = e - i, gap = len >= 8 ? 2 : len >= 4 && !S.inst[c[0]].glide ? 1 : 0; if (gap) o[e - gap] = 'x'; }); return o; });
}

/* songs made from Amiga modules: finished song files, not text patterns. The music belongs to the author of the module */
for (const k of ['fractured']) { const { header, ...s } = JSON.parse(fs.readFileSync(path.join(__dirname, 'modules', k + '.json.hbs'))); OUT[k] = { ...s, title: 'Fractured (Amiga module)' }; }

fs.writeFileSync(path.join(__dirname, 'songs.json'), JSON.stringify(OUT));
const all = new Set();
for (const k in OUT) {
  if (process.argv.length > 2 && !process.argv.includes(k)) continue;   // node songs.js moon ode: writes all, plays and reports only these two
  const s = OUT[k], D = C.compile(s), p = new C.Player(D), q = new C.Pokey(48000), T = D.order.length * 16 * s.step; let m = 0; for (let i = T * 2; i--;) for (const v of q.frame(p.frame())) m = Math.max(m, Math.abs(v));
  const u = new Set(s.order.flatMap(o => s.lead[o[2]]).filter(c => c && c !== 'x').map(c => c[0])); u.forEach(i => all.add(i));
  console.log(s.title.padEnd(16), (1773447 / 35568 * 15 / s.step).toFixed(0), 'BPM', D.order.length, 'bars', (T / 49.86).toFixed(0) + ' s', 'frames', D.chunks.length, 'peak', m.toFixed(2), C.sizes(D).total + ' bytes', D.errors, [...u].sort((a, b) => a - b).map(i => s.inst[i].name).join(', '));
}
if (process.argv.length < 3) console.log('lead instruments of the library used:', [...all].filter(i => i < base.inst.length).length, 'of', base.inst.length);
