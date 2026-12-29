/* songs.js - the demo songs as text patterns: makes songs.json.   node songs.js
   16 steps in a pattern, - = goes on, x = silence.
   Bass: K = sound 0, S = the sound called Snare, r = root with sound 1, r2 = root with sound 2, D2/1 = fixed note with sound 1, the name of a voice sample = that sample.
   Lead: E4 = note with the instrument of the pattern, E4/6 = with instrument 6 (hexadecimal), Cm/3 = chord, ~ = echo of the note three steps before.
   Drums: h, o, c = closed hat, open hat, clap, or the letters of kit; A3/v = tone v of the kit with a note */
const fs = require('fs'), path = require('path'), C = require('./core.js'), P = JSON.parse(fs.readFileSync(path.join(__dirname, 'presets.json'))), V = require('./voices.js');
const base = C.migrate(P.hardbass), n = C.parseNote, notes = t => t.split(' ').map(n), SOFT = P.dream.sounds, HARD = P.hardbass.sounds;
const bass = (name, o) => ({ ...HARD[1], name, attack: 1000, ...o }), kick = (o = {}) => ({ ...HARD[0], ...o }), round = (o = {}) => ({ ...SOFT[1], ...o });
function song(o) {
  const names = { bass: {}, lead: {}, drum: {} }, S = { format: 'hardbass-2', title: o.title, author: 'Claude', step: o.step, loop: o.loop || 0, harm: o.roots.map(([b, p]) => ({ bass: n(b), pad: p ? notes(p) : [] })), sounds: o.sounds, drums: o.kit ? kit(o.kit) : o.drums || base.drums, inst: [...base.inst, ...(o.inst || [])], vib: base.vib, chords: Object.entries(o.chords || {}).map(([name, c]) => ({ name, notes: notes(c) })), bass: [], lead: [], drum: [], order: [] };
  const split = (t, k) => { const a = t.trim().split(/\s+/); if (a.length !== 16) throw Error(`${o.title}, ${k}: ${a.length} steps`); return a; }, must = (v, q) => { if (v === null || v === undefined || Number.isNaN(v) || v < 0) throw Error(`${o.title}: ${q}`); return v; };
  for (const [k, t] of Object.entries({ 0: '- - - - - - - - - - - - - - - -', ...o.bass })) { names.bass[k] = S.bass.length; S.bass.push(split(t, k).map(q => q === '-' ? 0 : q === 'x' ? 'x' : q === 'K' ? [0, 0] : S.sounds.some(x => x.type === 'sample' && x.name === q) ? [S.sounds.findIndex(x => x.name === q), 0] : q === 'S' ? [must(S.sounds.findIndex(x => x.name === 'Snare'), q), 0] : q[0] === 'r' ? [+(q[1] || 1), 0] : [+q.split('/')[1], must(n(q.split('/')[0]), q)])); }
  for (const [k, v] of Object.entries({ 0: [0, 'x - - - - - - - - - - - - - - -'], ...o.lead })) {
    const a = split(v[1], k), cell = q => { const [t, i] = q.split('/'), id = i ? parseInt(i, 16) : v[0]; return S.inst[id].mode === 'chord' ? [id, must(S.chords.findIndex(c => c.name === t), q)] : [id, must(n(t), q)]; };
    names.lead[k] = S.lead.length; S.lead.push(a.map((q, i) => { if (q === '-') return 0; if (q === 'x') return 'x'; if (q !== '~') return cell(q); const e = a[(i + 13) % 16]; return /^[A-G]/.test(e) ? [1, cell(e)[1]] : 0; }));
  }
  const D = { '-': 0 }; [...(o.kit || 'hoc')].forEach((k, i) => D[k] = i + 1); for (const [k, t] of Object.entries({ 0: '- - - - - - - - - - - - - - - -', ...o.drum })) { names.drum[k] = S.drum.length; S.drum.push(split(t, k).map(q => { if (q === 'x') return 'x'; const [t, k] = q.split('/'); return k ? [must(D[k], q), must(n(t), q)] : must(D[q], q); })); }
  /* a part: bass patterns, lead patterns, drum patterns, optional roots; the shorter lists repeat */
  for (const [b, l, d, r] of o.song) { const B = b.split(' '), L = l.split(' '), R = d.split(' '), N = Math.max(4, B.length, L.length, R.length); for (let i = 0; i < N; i++) S.order.push([must(names.bass[B[i % B.length]], b), r ? r[i % r.length] : i % o.roots.length, must(names.lead[L[i % L.length]], l), must(names.drum[R[i % R.length]], d)]); }
  if (o.vol) S.vol = o.vol;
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

fs.writeFileSync(path.join(__dirname, 'songs.json'), JSON.stringify(OUT));
const all = new Set();
for (const k in OUT) {
  if (process.argv.length > 2 && !process.argv.includes(k)) continue;   // node songs.js moon ode: writes all, plays and reports only these two
  const s = OUT[k], D = C.compile(s), p = new C.Player(D), q = new C.Pokey(48000), T = D.order.length * 16 * s.step; let m = 0; for (let i = T * 2; i--;) for (const v of q.frame(p.frame())) m = Math.max(m, Math.abs(v));
  const u = new Set(s.order.flatMap(o => s.lead[o[2]]).filter(c => c && c !== 'x').map(c => c[0])); u.forEach(i => all.add(i));
  console.log(s.title.padEnd(16), (1773447 / 35568 * 15 / s.step).toFixed(0), 'BPM', D.order.length, 'bars', (T / 49.86).toFixed(0) + ' s', 'frames', D.chunks.length, 'peak', m.toFixed(2), C.sizes(D).total + ' bytes', D.errors, [...u].sort((a, b) => a - b).map(i => s.inst[i].name).join(', '));
}
if (process.argv.length < 3) console.log('lead instruments of the library used:', [...all].filter(i => i < base.inst.length).length, 'of', base.inst.length);
