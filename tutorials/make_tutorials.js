/* make_tutorials.js - the ten example songs and the text of the tutorials.   node tutorials/make_tutorials.js, then python manual.py
   Every example starts from the song that "New song" gives. The tables of settings and patterns in TUTORIALS.md are made from the finished song, so text and file always agree.
   Patterns, 16 steps: - = goes on, x = OFF. Bass: K = sound 00, r1 = root with sound 01, C3/1 = that note with sound 01, /4 = sound 04 without a note.
   Lead: A4/0 = note with instrument 00 (hexadecimal), Am/3 = chord. Drums: 1 = sound 1, C3/4 = note with sound 4 */
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), C = require('../core.js');
const ui = rd('ui.template'), cut = (a, b) => ui.slice(ui.indexOf(a), ui.indexOf(b, ui.indexOf(a))), P = JSON.parse(rd('presets.json')), SHOUT = JSON.parse(rd('songs.json')).shout, clone = o => JSON.parse(JSON.stringify(o));
const page = vm.runInNewContext(cut('const SCHEMA=', '\nconst SOLO') + '\n' + cut('const MOST=', '\nfunction edit(') + ';({SCHEMA,FRESH,okSong})', { adsrCurve: C.adsrCurve, compile: C.compile, ...vm.runInNewContext(rd('core.js').split('if (typeof module')[0] + ';({WAVE,SIDP,ADSR,TNOTE})', { btoa, atob }) });
const VERSION = /const VERSION = '([\d.]+)'/.exec(rd('hardbass_tracker.html'))[1], hx = n => n.toString(16).toUpperCase().padStart(2, '0'), NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], rn = m => NN[m % 12].padEnd(2, '-') + (Math.floor(m / 12) - 1), note = t => { const m = C.parseNote(t); if (m === null) throw Error('note ' + t); return m; };
const EMPTY = () => { const s = clone(C.migrate(P.hardbass)), e = () => Array(16).fill(0); s.title = 'Untitled'; s.bass = [[0, 1, 2, 3].flatMap(() => [[0, 0], 0, [1, 0], 0])]; s.lead = [e()]; s.drum = [e()]; s.order = [0, 1, 2, 3].map(i => [0, i, 0, 0]); return s; };
const GUITAR = () => clone(page.FRESH.guitar), CHUG = () => ({ ...GUITAR(), name: 'Muted chug', mute: .8, drive: 14, tone: 700, frames: 6 }), voice = n => clone(SHOUT.sounds.find(s => s.name === n)), tone = n => ({ name: n, ...clone(C.TONES[n]) });

function pattern(S, kind, text) {
  const a = text.trim().split(/\s+/); if (a.length !== 16) throw Error(`${S.title}: ${a.length} steps: ${text}`);
  return a.map(q => {
    if (q === '-') return 0; if (q === 'x') return 'x'; if (kind === 'bass') { if (q === 'K') return [0, 0]; if (q[0] === 'r') return [+q.slice(1), 0]; } const [n, i] = q.split('/');
    if (kind === 'drum') return i ? [+i, note(n)] : +n; const id = parseInt(i, 16); if (kind === 'bass') return [id, n ? note(n) : 0];
    if (S.inst[id].mode === 'chord') { const c = S.chords.findIndex(c => c.name === n); if (c < 0) throw Error('chord ' + n); return [id, c]; } return [id, note(n)];
  });
}
/* the same as the button "Add echoes with 01" */
function echoes(p, li) { const own = v => v && v !== 'x' && v[0] !== li, q = clone(p); for (let i = 0; i < 16; i++) if (!q[i]) { const a = q[(i + 13) & 15], b = q[(i + 10) & 15], s = own(a) ? a : !a && own(b) ? b : null; if (s) p[i] = [li, s[1]]; } return p; }

/* ---- tables for the text ---- */
const round = v => +v.toFixed(4), cell = (S, kind, v) => !v ? '' : v === 'x' ? 'OFF' : kind === 'drum' ? Array.isArray(v) ? `${rn(v[1])} ${v[0]}` : String(v) : kind === 'bass' ? ['kick', 'sample'].includes(S.sounds[v[0]].type) ? hx(v[0]) : `${v[1] ? rn(v[1]) : 'R'} ${hx(v[0])}` : `${S.inst[v[0]].mode === 'chord' ? S.chords[v[1]].name : rn(v[1])} ${hx(v[0])}`;
function patterns(S, ...kinds) {
  const L = { bass: 'Bass', lead: 'Lead', drum: 'Drums' }, out = ['| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |', '|---|---|---|---|---|---|---|---|---|---|'];
  for (const k of kinds) S[k].forEach((p, i) => { if (p.every(v => !v)) return; for (const h of [0, 8]) out.push(`| ${h ? '' : `**${L[k]} ${hx(i)}**`} | ${h ? '08-0F' : '00-07'} | ${p.slice(h, h + 8).map(v => cell(S, k, v)).join(' | ')} |`); });
  return out.join('\n');
}
function order(S) { return ['| Bar | Bass | Root | Lead | Drums |', '|---|---|---|---|---|', ...S.order.map(([b, h, l, d], i) => `| ${hx(i)} | ${hx(b)} | ${rn(S.harm[h].bass)} | ${hx(l)} | ${hx(d)} |`)].join('\n'); }
function settings(S) {
  const E = EMPTY(), out = ['| Where | Setting | Value |', '|---|---|---|'], add = (w, s, v) => out.push(`| ${w} | ${s} | ${v} |`), pct = v => v + '%', off = v => v || 'off';
  if (S.step !== E.step) add('Top row', 'Speed', S.step);
  S.sounds.forEach((p, i) => {
    let old = E.sounds[i], w = `Sound ${hx(i)} ${p.name}`; if (!old) { old = p.type === 'guitar' ? p.mute >= .8 ? CHUG() : GUITAR() : p.type === 'sample' ? voice(p.name) : p.from || E.sounds[1]; add(w, 'made with', p.type === 'guitar' ? p.mute >= .8 ? '**New muted guitar**' : '**New guitar**' : p.type === 'sample' ? `Voices: **${p.name}**` : `**Copy** of sound 01`); } if (old.name !== p.name) add(w, 'Name', p.name);
    for (const [k, l, a, b] of page.SCHEMA[p.type]) { if (old[k] === p[k]) continue; if (a === 'pick') add(w, l, b.find(q => q[0] === p[k])[1]); else add(w, l, round(k === 'damp' ? a + b - p[k] : Math.min(p[k], b))); }
  });
  const IN = [['wave', 'Waveform', v => ({ pure: 'Pure square', buzz: 'Buzz', noise: 'Noise', sid: 'SID pulse' })[v]], ['mode', 'Plays', v => ({ note: 'Single notes', arp: 'Arpeggio', chord: 'Chords from the list' })[v]], ['click', 'Noise at start', v => v ? v + ' fr' : 'off'], ['glide', 'Glide', off], ['vib', 'Vibrato', v => v ? pct(v) : 'off'], ['delay', 'Vibrato starts', v => v]];
  S.inst.forEach((p, i) => {
    let old = E.inst[i], w = `Instrument ${hx(i)} ${p.name}`; if (!old) { old = E.inst[p.copyOf]; add(w, 'made with', `**Copy** of ${hx(p.copyOf)} ${old.name}`); } if (old.name !== p.name) add(w, 'Name', p.name);
    for (const [k, l, f] of IN) if ((old[k] || 0) !== (p[k] || 0)) add(w, l, f(p[k])); if (p.mode === 'arp' && old.arp.join() !== p.arp.join()) add(w, 'Half tone steps', p.arp.join(' '));
    if (p.sid && !old.sid) add(w, 'Width from, Width to, Width speed', `${p.sid.from}%, ${p.sid.to}%, ${p.sid.speed || 'still'}`); if (p.adsr && !old.adsr) { add(w, 'Shape', 'ADSR'); add(w, 'Attack, Decay, Sustain, Release, Highest level', `${p.adsr.a}, ${p.adsr.d}, ${p.adsr.s}, ${p.adsr.r}, ${p.adsr.v}`); }
  });
  S.drums.forEach((d, i) => { if (!E.drums[i]) add(`Drums ${i + 1} ${d.name}`, 'made with', `Add a tone: **${d.name}**`); });
  S.harm.forEach((x, i) => { const o = E.harm[i]; if (!o) add(`Root ${i + 1}`, 'made with', '**New root**'); if (!o || o.bass !== x.bass) add(`Root ${i + 1}`, 'bass note', rn(x.bass)); if (x.pad.length) add(`Root ${i + 1}`, 'pad notes', x.pad.map(rn).join(' ')); });
  S.chords.forEach((c, i) => { if (!E.chords[i]) add(`Chord ${c.name}`, 'notes', c.notes.map(rn).join(' ')); });
  if (S.loop) add('Song list', 'Loop from here', `bar ${hx(S.loop)}`); return out.length > 2 ? out.join('\n') : '';
}

/* ---- the ten tutorials ---- */
const T = [];
T.push({ file: '01_first_beat', title: 'Tutorial 01 First beat', goal: 'a beat of four bars with kick, bass, hats and claps', learn: 'the pattern editor, the drum column, a fill in the last bar',
  make: s => s, bass: ['K - r1 - K - r1 - K - r1 - K - r1 -', 'K - r1 - K - r1 - K - K - K K K K'], drum: ['1 - 2 - 3 - 2 - 1 - 2 - 3 - 2 1', '1 - 2 - 3 - 2 - 3 - 3 - 3 3 3 3'], order: ['0 0 0 0', '0 1 0 0', '0 2 0 0', '1 3 0 1'],
  text: `1. Click **New song**, then **Play from start**. You hear a kick on every beat and a bass between the kicks. Leave it playing.
2. Click step 02 in the **Drums** column and press the key **2**: the open hat. Press 2 also at steps 06, 0A and 0E. This hat on the "and" makes the beat bounce.
3. Press **3** (clap) at steps 04 and 0C, and **1** (closed hat) at 00, 08 and 0F. All four bars use the same pattern, so all four have the hats now.
4. Now a fill at the end. Click bar **03** in the song list. Click **Copy** above **Kick and bass** and **Copy** above **Drums**. This bar now has its own patterns.
5. In the new bass pattern click step 0A, select the sound **00 Kick** on the right and press **Enter**. Do the same at 0D, 0E and 0F. Select 00 again after you click 0E: clicking a filled step also selects the sound that is in it.
6. In the new drum pattern put a clap (3) at 08, 0A, 0C, 0D, 0E and 0F.
7. Click **Play from start** and listen to the end: the kick and the claps run faster and lead back to the beginning.`,
  tip: 'Use **Loop this bar** while you try a fill, and take away hits until it feels right. A fill with four hits is often better than one with eight.', kinds: ['bass', 'drum'] });

T.push({ file: '02_roots_and_pads', title: 'Tutorial 02 Roots and pads', goal: 'a chord progression of eight bars with only one bass pattern', learn: 'roots, pad notes, the rhythm "Between the kicks"',
  make: s => { s.step = 6; [[45, 'C4 E4 A4'], [41, 'C4 F4 A4'], [48, 'C4 E4 G4'], [43, 'B3 D4 G4']].forEach(([b, p], i) => s.harm[i] = { bass: b, pad: p.split(' ').map(note) }); s.harm.push({ bass: 40, pad: ['B3', 'E4', 'G#4'].map(note) }); Object.assign(s.sounds[2], { name: 'Pad bass', rhythm: 'middle', pad: 'bloom', padLevel: 1.2, detune: .006 }); },
  bass: ['K r2 - - K r2 - - K r2 - - K r2 - -'], drum: ['- - 2 - - - 2 - - - 2 - - - 2 -'], order: ['0 0 0 0', '0 1 0 0', '0 2 0 0', '0 3 0 0', '0 0 0 0', '0 1 0 0', '0 2 0 0', '0 4 0 0'],
  text: `1. Click **New song** and set **Speed** to 6 (125 BPM).
2. Open the tab **Roots and chords**. Write \`C4 E4 A4\` into the second field of the first root (A-2). These are its pad notes.
3. Fill in the other roots as in the table. The third root also gets a new bass note: \`C3\`.
4. Open **Kick and bass** and select **02 Donk open**. Set **Rhythm** to **Between the kicks** and **Pad** to **Opens and fades**. The sound now has a bass and a soft chord in one sample.
5. Go to bass pattern 00. Clear the steps 02, 06, 0A and 0E with **Delete**. Then click step 01, make sure that 02 is selected, and press **Enter**. The step shows an **R**: it follows the root. Do the same at 05, 09 and 0D.
6. Put the open hat (2) at 02, 06, 0A and 0E of the drum pattern and play it. There is one bass pattern, but every bar has its own chord.
7. Click bar 03 and then **Repeat bar** four times. Choose the roots of the bars in the **Root** column as in the song list below.
8. For the last bar click **New root** and make it E-2 with \`B3 E4 G#4\`. Choose it in bar 07. This chord pulls back to the first one.`,
  tip: 'Change only the roots and leave the rest: try D-2 with `D4 F4 A4` in bar 05. With roots you can test a progression in seconds.', kinds: ['bass', 'drum'], list: true });

T.push({ file: '03_acid_bass', title: 'Tutorial 03 Acid bass', goal: 'a squelching bass line of the nineties', learn: 'the filter, resonance, fixed notes instead of roots, the memory line',
  make: s => { Object.assign(s.sounds[1], { name: 'Acid closed', saw: 1, sq: 0, cut: 140, top: 700, fall: 18, damp: .14, bend: 0, frames: 8 }); Object.assign(s.sounds[2], { name: 'Acid open', saw: 1, sq: 0, cut: 140, top: 2400, fall: 12, damp: .12, bend: 0, frames: 9 }); },
  bass: ['K - A2/1 A2/2 K A3/1 A2/1 C3/2 K - A2/1 E3/2 K A2/1 G2/2 A2/1', 'K - A2/1 C3/2 K A2/1 A3/2 A2/1 K G2/1 A2/2 - K C3/2 E3/2 G2/1'], drum: ['1 - 2 - 3 - 2 - 1 - 2 - 3 - 2 -'], order: ['0 0 0 0', '0 0 0 0', '0 0 0 0', '1 0 0 0'],
  text: `1. Click **New song**. Select **01 Donk closed** in the tab **Kick and bass** and give it the name \`Acid closed\`.
2. Set **Saw** to 1 and **Square** to 0. Now move **Resonance** up to 1.54 and listen: the filter begins to whistle.
3. Set **Filter low**, **Filter opens by** and **Filter speed** as in the table. **Pitch bend** goes to 0.
4. Do the same with **02 Donk open**: the name is \`Acid open\`, and **Filter opens by** is much higher (2400). The two sounds are the same instrument with a closed and an open filter.
5. Write the pattern Bass 00. The notes are fixed, so use the letter keys and not Enter. **Z** is C, **X** is D, **C** is E, **B** is G, **N** is A; the row from **Q** on is one octave higher. Select sound 01 or 02 before you write a note.
6. Switch often between the two sounds: this movement is the acid sound. Then write the drum pattern.
7. Give all four bars the root A-2, so that they also look right. Then click bar 03 and **Copy** above the bass, and write the variation Bass 01.
8. Look at the memory line at the bottom. Every different note of each sound needs its own sample, so a line with few notes saves room.`,
  tip: 'Play with **Filter speed**: 6 says "wow", 40 only clicks. For more dirt turn up **Drive**.', kinds: ['bass', 'drum'] });

T.push({ file: '04_melody_with_echo', title: 'Tutorial 04 Melody with echo', goal: 'a melody that fills the room, although there is only one voice', learn: 'lead instruments, the button "Add echoes", copies of patterns',
  make: s => { s.step = 6; }, bass: ['K - r1 - K - r1 - K - r1 - K - r1 -'],
  lead: ['A4/0 - - - C5/0 - - - E5/0 - - - D5/0 - C5/0 -', 'A4/0 - - - C5/0 - - - F5/0 - - - E5/0 - C5/0 -', 'B4/0 - - - D5/0 - - - G5/0 - - - E5/0 - D5/0 -', 'B4/0 - - - G#4/0 - - - E4/2 - - - - - - -', ...['A4/0 - - - C5/0 - - - E5/0 - - - D5/0 - C5/0 -', 'A4/0 - - - C5/0 - - - F5/0 - - - E5/0 - C5/0 -', 'B4/0 - - - D5/0 - - - G5/0 - - - E5/0 - D5/0 -'].map(p => ['echo', p])], drum: ['- - 2 - - - 2 - - - 2 - - - 2 -'],
  order: ['0 0 0 0', '0 1 1 0', '0 2 2 0', '0 3 3 0', '0 0 4 0', '0 1 5 0', '0 2 6 0', '0 3 3 0'],
  text: `1. Click **New song** and set **Speed** to 6. Put the open hat (2) at 02, 06, 0A and 0E of the drum pattern.
2. Open the tab **Lead** and select **00 Plucked**. Set **Steps to move on**, at the end of the tab, to 4: after every note the cursor jumps one beat.
3. Click step 00 in the **Lead** column of bar 00 and write A-4, C-5, E-5, D-5: the keys **N**, **Q**, **E**, **W**. Then add C-5 at step 0E.
4. Every bar needs its own melody: click bar 01, then **New** above **Lead**, and write Lead 01. Do the same for the bars 02 and 03. The last note of bar 03 is played by **02 Long**, which has a vibrato.
5. Play the four bars. The melody is right, but it sounds dry.
6. Click bar 03 and **Repeat bar** four times. Choose the roots A, F, G, E for the new bars. Write lead pattern 00 into bar 04, then click **Copy** above **Lead**: the echo goes into this copy and the original stays dry.
7. Select the quiet instrument **01 Echo** and click **Add echoes with 01**. Every empty step gets the note from three steps before.
8. Do the same for the bars 05 and 06. Now play all eight bars: first dry, then with echo.`,
  tip: 'The echo is a normal note in the pattern. Delete a few of them where the melody should breathe.', kinds: ['lead'], list: true });

T.push({ file: '05_arpeggios_and_chords', title: 'Tutorial 05 Arpeggios and chords', goal: 'full chords from a single voice, in two ways', learn: 'chords from the list, minor and major arpeggios, a chord of your own',
  make: s => { s.chords.push({ name: 'Esus4', notes: ['B3', 'E4', 'A4', 'B4'].map(note) }); }, bass: ['K - r1 - K - r1 - K - r1 - K - r1 -'],
  lead: ['Am/3 - - Am/3 - - Am/3 - - - Am/3 - Am/3 - - -', 'F/3 - - F/3 - - F/3 - - - F/3 - F/3 - - -', 'G/3 - - G/3 - - G/3 - - - G/3 - G/3 - - -', 'Esus4/3 - - Esus4/3 - - Esus4/3 - - - E/3 - E/3 - - -', 'A4/9 - A4/9 - C5/8 - A4/9 - E5/8 - A4/9 - C5/8 - A4/9 -', 'F4/a - F4/a - A4/8 - F4/a - C5/8 - F4/a - A4/8 - F4/a -', 'G4/a - G4/a - B4/8 - G4/a - D5/8 - G4/a - B4/8 - G4/a -', 'E4/a - E4/a - G#4/8 - E4/a - B4/8 - E4/a - G#4/8 - B4/8 -'], drum: ['1 - 2 - 3 - 2 - 1 - 2 - 3 - 2 1'],
  order: ['0 0 0 0', '0 1 1 0', '0 2 2 0', '0 3 3 0', '0 0 4 0', '0 1 5 0', '0 2 6 0', '0 3 7 0'],
  text: `1. Click **New song** and write the drum pattern from the table.
2. Open **Roots and chords**. Under **Chords for the lead** there are four chords: Am, F, G and E. Click **Use** next to Am: you hear it, and the instrument **03 Chord** is selected.
3. Click step 00 of the **Lead** column and press **Enter**. The step shows \`Am 03\`. Put the chord also at 03, 06, 0A and 0C. This rhythm pushes against the straight kick.
4. Make a new lead pattern for each of the bars 01 to 03, with the same rhythm and the chords F, G and E.
5. For the last bar click **New chord**, name it \`Esus4\` and write \`B3 E4 A4 B4\`. Use it at 00, 03 and 06, and the normal E at 0A and 0C. The tension resolves within the bar.
6. Now the second way. Repeat the last bar four times and give the new bars the roots A, F, G, E and new lead patterns.
7. Select **09 Minor arp** in the tab **Lead** and write an A-4: one note, but you hear A minor. For F, G and E use **0A Major arp**.
8. Put **08 Octaves** between them, as in the table. So the line also has a melody.`,
  tip: 'Change **Half tone steps** of the Minor arp to `0 3 7 10` for a jazzy seventh chord, or **Change** to **Every second frame** for a rougher sound.', kinds: ['lead', 'drum'], list: true });

T.push({ file: '06_adsr_and_off', title: 'Tutorial 06 ADSR and OFF', goal: 'soft strings that swell, and an organ that stops at once', learn: 'attack, decay, sustain, release and the step OFF',
  make: s => { s.step = 8; Object.assign(s.inst[2], { name: 'Strings', adsr: { a: 14, d: 20, s: 7, r: 40, v: 11 } }); s.inst.push({ ...clone(EMPTY().inst[0]), name: 'Organ', copyOf: 0, adsr: { a: 0, d: 0, s: 9, r: 2, v: 9 } }); for (const p of s.inst) if (p.adsr) p.env = C.adsrCurve(p.adsr); },
  bass: ['K - - - r1 - - - K - - - r1 - r1 -'], lead: ['A4/2 - - - - - - - - - x - - - - -', 'C5/2 - - - - - - - - - x - - - - -', 'B4/2 - - - - - D5/2 - - - x - - - - -', 'G#4/2 - - - - - - - - - - - x - - -', 'A4/10 - x - A4/10 - x - E5/10 - - - x - - -', 'F4/10 - x - F4/10 - x - C5/10 - - - x - - -', 'G4/10 - x - G4/10 - x - D5/10 - - - x - - -', 'E4/10 - x - E4/10 - x - B4/10 - - - G#4/10 - x -'], drum: ['- - 1 - 3 - 1 - - - 1 - 3 - 1 -'],
  order: ['0 0 0 0', '0 1 1 0', '0 2 2 0', '0 3 3 0', '0 0 4 0', '0 1 5 0', '0 2 6 0', '0 3 7 0'],
  text: `1. Click **New song** and set **Speed** to 8. Write the bass and drum patterns from the table.
2. Open the tab **Lead** and select **02 Long**. Under **Volume** set **Shape** to **ADSR**.
3. Set **Attack** to 14: the note now swells in. **Decay** 20 and **Sustain** 7 let it fall back to a quieter level, where it stays. 50 frames are one second.
4. Set **Release** to 40 and **Highest level** to 11, and name the instrument \`Strings\`.
5. Write A-4 at step 00 of the lead. It holds and holds, into the next bar too. An ADSR note needs an end.
6. Click step 0A and press **1**: the step shows **OFF**. From here the release starts, and the note fades out during the last steps of the bar.
7. Write the bars 01 to 03, each with its own lead pattern.
8. Now the opposite: select **00 Plucked**, click **Copy** and name it \`Organ\`. Set the shape to **ADSR** with attack 0, decay 0, sustain 9, release 2, highest level 9. Write the bars 04 to 07. Here the OFF steps make the rhythm.`,
  tip: 'If you do not hear the release, the next note comes too early. Move the OFF some steps forward.', kinds: ['bass', 'lead', 'drum'], list: true });

T.push({ file: '07_sid_pulse', title: 'Tutorial 07 SID pulse', goal: 'the moving lead sound of the C64', learn: 'the waveform SID pulse, glide, and how to compare two instruments',
  make: s => { s.step = 6; s.inst.push({ ...clone(EMPTY().inst[6]), name: 'SID glide', copyOf: 6, wave: 'sid', click: 1, sid: { from: 42, to: 10, speed: 7 } }); }, bass: ['K - r1 - K - r1 r1 K - r1 - K - r1 -'],
  ...(() => { const m = ['A4/6 - - - E5/6 - - - D5/6 - C5/6 - B4/6 - C5/6 -', 'A4/6 - - - - - C5/6 - F5/6 - - - E5/6 - C5/6 -', 'D5/6 - - - B4/6 - - - G4/6 - A4/6 - B4/6 - D5/6 -', 'E5/6 - - - - - D5/6 - B4/6 - - - G#4/6 - - -']; return { lead: [...m, ...m.map(p => p.replace(/\/6/g, '/10'))] }; })(), drum: ['1 - 2 - 3 - 2 - 1 - 2 1 3 - 2 -'],
  order: ['0 0 0 0', '0 1 1 0', '0 2 2 0', '0 3 3 0', '0 0 4 0', '0 1 5 0', '0 2 6 0', '0 3 7 0'],
  text: `1. Click **New song** and set **Speed** to 6. Write the bass and drum patterns from the table.
2. Select **06 Glide lead** in the tab **Lead** and write the four lead patterns 00 to 03. The notes slide into each other, because **Glide** is on. The sound is a clean square wave.
3. Click **Copy** next to the name of the instrument. Name the copy \`SID glide\`.
4. Set **Waveform** to **SID pulse (needs more raster time)**. Three new settings appear.
5. Set **Width from** to 42%, **Width to** to 10% and **Width speed** to 7. The pulse now gets thinner and wider all the time.
6. Set **Noise at start** to 1: a short click at every note, as in many C64 tunes.
7. Repeat the last bar four times, give the new bars the roots A, F, G, E and write the same melody with the new instrument (number 10).
8. Play the song: four bars clean, four bars SID. The memory line says **Player with SID pulse**: the player is a little longer now.`,
  tip: 'High notes cost more time on the Atari: about 6 raster lines at C-4, but 26 at C-6. Keep the SID melody between C-4 and C-5 if your program needs the time.', kinds: ['bass', 'lead', 'drum'], list: true });

T.push({ file: '08_second_voice', title: 'Tutorial 08 Second voice', goal: 'a second melody next to the lead, and a tom fill', learn: 'tones and notes on channel 3',
  make: s => { s.step = 6; s.drums.push(tone('Plucked tone'), tone('Tom')); }, bass: ['K - r1 - K - r1 - K - r1 - K - r1 -'],
  lead: ['E5/0 - - - - - - - D5/0 - - - C5/0 - - -', 'C5/0 - - - - - - - A4/0 - - - C5/0 - - -', 'D5/0 - - - - - - - B4/0 - - - D5/0 - - -', 'B4/0 - - - - - - - G#4/0 - - - - - - -'],
  drum: ['A2/4 - 2 E3/4 A3/4 - 2 E3/4 A2/4 - 2 E3/4 A3/4 - 2 E3/4', 'F2/4 - 2 C3/4 F3/4 - 2 C3/4 F2/4 - 2 C3/4 F3/4 - 2 C3/4', 'G2/4 - 2 D3/4 G3/4 - 2 D3/4 G2/4 - 2 D3/4 G3/4 - 2 D3/4', 'E2/4 - 2 B2/4 E3/4 - 2 B2/4 5 - 5 - 5 5 5 5'], order: ['0 0 0 0', '0 1 1 1', '0 2 2 2', '0 3 3 3'],
  text: `1. Click **New song** and set **Speed** to 6.
2. Write the four slow lead patterns with **00 Plucked**: one for each bar. Set **Steps to move on** to 4, so that you need only a few keys.
3. Set **Steps to move on** back to 1 and open the tab **Drums**. Click **Plucked tone** under **Add a tone**. It becomes sound 4 and can play notes.
4. Click step 00 in the **Drums** column of bar 00. The keys are a piano now: write A-2 at 00, E-3 at 03 and A-3 at 04.
5. Press **2** at 02, 06, 0A and 0E for the open hats. Hats and notes share the channel, and the newer sound always wins. So put the notes where no hat is. **Select sound 04 again before you write more notes:** with a hat selected, the letter keys do nothing.
6. Fill the pattern as in the table. Then click **New** above **Drums** in the bars 01 to 03 and write the same rhythm with the notes of F, G and E.
7. Click **Tom** under **Add a tone**: sound 5. Put it into the last half of bar 03 as a fill. The key is **5**.
8. Point at a note in the drum column: the text shows how far it is out of tune. Low notes are nearly right, high ones are not, so stay below C-4.`,
  tip: 'Try **Held tone** instead: with OFF (key 0) at the end it makes a quiet background voice.', kinds: ['lead', 'drum'] });

T.push({ file: '09_guitar_and_voice', title: 'Tutorial 09 Guitar and voice', goal: 'a rock riff with power chords and a shout', learn: 'guitars, muted strings, a kick inside a sample, voices',
  make: s => { s.step = 6; [40, 43, 45, 38].forEach((b, i) => s.harm[i].bass = b); s.sounds.push(GUITAR(), CHUG(), { ...GUITAR(), name: 'Chord + kick', kick: .9, frames: 12 }, voice('Hey')); }, bass: ['r6 - - r5 r5 - r5 r5 r6 - - r5 r4 - - -', 'r6 - - r5 r5 - r5 r5 r6 - K - /7 - K K'],
  drum: ['1 - 1 - 3 - 1 - 1 - 1 - 3 - 1 -', '1 - 1 - 3 - 1 - 1 - 1 - - - 3 3'], order: ['0 0 0 0', '0 1 0 0', '0 2 0 0', '1 3 0 1'],
  text: `1. Click **New song** and set **Speed** to 6. Change the bass notes of the four roots to E2, G2, A2 and D2.
2. Open **Kick and bass** and click **New guitar**. This is sound 04: a power chord with distortion.
3. Click **New muted guitar**: sound 05, the short dull "chug" with the hand on the strings.
4. The channel plays only one sound at a time, so a kick would cut off the chord. The way out: click **New guitar** again (sound 06), name it \`Chord + kick\`, set **Kick mixed in** to 0.9 and **Length in frames** to 12. Kick and chord are now one sample.
5. Clear all steps of bass pattern 00. Then put in sound 06 at 00 and 08, sound 05 at 03, 04, 06, 07 and 0B, and sound 04 at 0C. Select the sound first, then press **Enter** at the step: so the riff follows the roots.
6. Write the drum pattern. The clap on 04 and 0C takes the place of the snare.
7. Click bar 03 and make a **Copy** of both patterns. Click **Hey** in the row **Voices**: sound 07. Put it at step 0C. Then clear 0B and put the sound **00 Kick** at 0A, 0E and 0F.
8. Look at the memory line. Guitars need a lot of room: every chord on another root is a new sample.`,
  tip: 'Load your own word with **Load WAV**. Vowels work well; S and F get lost, because the samples have no high frequencies.', kinds: ['bass', 'drum'] });

T.push({ file: '10_song_and_atari', title: 'Tutorial 10 A whole song', goal: 'a finished song with intro, break and finale, running on the Atari', learn: 'the song list, the loop bar, limits, and the exports',
  make: s => { Object.assign(s.sounds[2], { top: 1500, damp: .25 }); s.loop = 4; },
  bass: ['K - - - K - - - K - - - K - - -', 'K - r1 - K - r1 - K - r1 - K - r1 r1', 'K - r2 - K - r2 r1 K - r2 - K r1 r2 -', 'r2 - - - - - r2 - - - - - r2 - - -', 'K - r1 - K - r1 - K - K - K K K K'],
  lead: ['- - - - - - - - - - - - - - - -', 'A4/0 A4/1 - C5/0 A4/1 - E5/0 C5/1 - D5/0 E5/1 - C5/0 D5/1 B4/0 C5/1', 'A4/0 A4/1 - C5/0 A4/1 - F5/0 C5/1 - E5/0 F5/1 - C5/0 E5/1 A4/0 C5/1', 'B4/0 B4/1 - D5/0 B4/1 - G5/0 D5/1 - E5/0 G5/1 - D5/0 E5/1 B4/0 D5/1', 'B4/0 B4/1 - G#4/0 B4/1 - E5/0 G#4/1 - D5/0 E5/1 - B4/0 D5/1 G#4/0 B4/1', 'A4/9 - - A4/9 - - A4/9 - - - A4/9 - A4/9 - - -', 'F4/a - - F4/a - - F4/a - - - F4/a - F4/a - - -', 'G4/a - - G4/a - - G4/a - - - G4/a - G4/a - - -', 'E4/a - - E4/a - - E4/a - - - E4/a - E4/a - - -', 'A4/6 - - - - - - - C5/6 - - - E5/6 - - -', 'F5/6 - - - - - - - E5/6 - - - C5/6 - - -', 'D5/6 - - - - - - - E5/6 - - - G5/6 - - -', 'E5/6 - - - - - - - D5/6 - - - B4/6 - - -'],
  drum: ['- - - - - - - - - - - - - - - -', '- - 2 - - - 2 - - - 2 - - - 2 -', '1 - 2 - 3 - 2 - 1 - 2 - 3 - 2 1', '1 - 1 - 1 - 1 - 3 - 3 - 3 3 3 3'],
  order: ['0 0 0 0', '0 0 0 0', '0 0 0 1', '0 0 0 1', '1 0 1 2', '1 1 2 2', '1 2 3 2', '4 3 4 3', '1 0 5 2', '1 1 6 2', '1 2 7 2', '4 3 8 3', '3 0 9 0', '3 1 a 0', '3 2 b 1', '4 3 c 3', '2 0 1 2', '2 1 2 2', '2 2 3 2', '4 3 4 3', '2 0 5 2', '2 1 6 2', '2 2 7 2', '4 3 8 3'],
  parts: '| Bars | Part | What happens |\n|---|---|---|\n| 00-03 | Intro | only the kick; from bar 02 on the open hat |\n| 04-07 | Theme A | bass, claps and the melody with echo |\n| 08-0B | Theme B | the arpeggios |\n| 0C-0F | Break | no kick, a slow melody, a fill at the end |\n| 10-17 | Finale | both themes with the open bass |',
  text: `1. Open the example file \`10_song_and_atari.json.hbs\` with **Open file** and play it once. It has 24 bars, but only 5 bass, 13 lead and 4 drum patterns. Songs are made by repeating and changing little things.
2. Look at the song list and find the parts from the table below. A new part starts every four bars, and something always comes in or goes away.
3. Click bar 07. It has its own bass and drum pattern, the fill. Bars 0B, 0F, 13 and 17 use the same one: a change in it is heard five times.
4. Click bar 04: the line above it shows the loop. After the last bar the song goes on here, so the intro plays only once. To set it, select a bar and click **Loop from here**.
5. Make it your own: select bar 0B, click **Repeat bar** and give the new bar other patterns. Write your name into **Author**.
6. Read the memory line at the bottom. As long as no message appears, the song fits into the player.
7. Click **Save file**. Then click **Export** and **Export .xex**: this is a program for the Atari with title, playing time and raster time. Open it in an emulator such as Altirra (PAL), or copy it to a real machine.
8. For your own demo or game export the two **.inc** files instead. The [reference](../REFERENCE.md#player-in-your-own-program) shows how to call the player.`,
  tip: 'A good test: mute one channel after the other. If a part still sounds good with one channel less, it is well built.', kinds: ['bass', 'lead', 'drum'], list: true });

/* ---- build ---- */
const NOW = '2026-12-30T12:00:00Z', clock = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`; let md = '', toc = '';
T.forEach((t, i) => {
  const S = EMPTY(); S.title = t.title; S.author = 'Claude'; t.make(S); for (const k of ['bass', 'lead', 'drum']) if (t[k]) S[k] = t[k].map(p => Array.isArray(p) ? echoes(pattern(S, k, p[1]), 1) : pattern(S, k, p)); S.order = t.order.map(o => o.split(' ').map(v => parseInt(v, 16)));
  const table = settings(S); for (const p of S.inst) delete p.copyOf; if (!page.okSong(S)) throw Error(t.file + ': the tracker would refuse this song');
  const D = C.compile(S), sec = S.order.length * 16 * S.step / (1773447 / 35568), bpm = Math.round(1773447 / 35568 * 15 / S.step), p = new C.Player(D), q = new C.Pokey(48000); if (D.errors.length) throw Error(t.file + ': ' + D.errors.join(' ')); let peak = 0; for (let n = S.order.length * 16 * S.step; n--;) for (const v of q.frame(p.frame())) peak = Math.max(peak, Math.abs(v));
  S.format = C.formatOf(S); const header = { type: 'Hardbass tracker song', format: S.format, tracker: VERSION, saved: NOW, title: S.title, author: S.author, bpm, bars: S.order.length, length: clock(sec) };
  fs.writeFileSync(path.join(__dirname, t.file + '.json.hbs'), '{"header":' + JSON.stringify(header, null, 1) + ',\n' + JSON.stringify(S).slice(1));
  const name = t.title.replace(/^Tutorial \d\d /, ''), head = `${i + 1}. ${name}`; toc += `| [${head}](#${head.toLowerCase().replace(/[^\w\- ]/g, '').replace(/ /g, '-')}) | ${t.learn} | ${bpm} | \`${t.file}\` |\n`;
  md += `## ${head}\n\n**Goal:** ${t.goal}. **You learn:** ${t.learn}.\n\n**Example:** \`${t.file}.json.hbs\`, ${S.order.length} bars, ${bpm} BPM, ${clock(sec)} minutes.\n\n### Steps\n\n${t.text}\n\n**Try this:** ${t.tip}\n\n`;
  if (t.parts) md += `### Parts\n\n${t.parts}\n\n`; if (table) md += `### Settings that differ from a new song\n\n${table}\n\n`; md += `### Patterns\n\n${patterns(S, ...t.kinds)}\n\n`; if (t.list) md += `### Song list\n\n${order(S)}\n\n`;
  console.log(t.file.padEnd(26), String(bpm).padStart(3), 'BPM', String(S.order.length).padStart(2), 'bars', clock(sec), 'frames', D.chunks.length, 'peak', peak.toFixed(2), D.sid ? 'SID' : '', D.tone ? 'tones' : '');
});
fs.writeFileSync(path.join(__dirname, 'TUTORIALS.md'), `# Hardbass tracker: ten tutorials

Each tutorial builds a short piece of music and explains one part of the tracker. The first nine start with **New song**, the last one with its finished example; each has seven or eight steps. The example songs are in the same folder as this page, with the ending \`.json.hbs\`, so you can listen first and compare your song with it.

| Tutorial | You learn | BPM | Example song |
|---|---|---|---|
${toc}
## Before you start

- **Open an example:** click **Open file** in the tracker and choose the file. Undo brings your own song back.
- **Note keys:** the lower row Z X C V B N M plays C D E F G A B. In the lead column it begins at C-4, in the kick and bass and the drum column at C-2. The upper row Q W E R T Y U is one octave higher. The black keys are in the row above. The keys work by position: on a German keyboard Z and Y are swapped.
- **Enter** writes the selected sound: a bass follows the root (R), the lead repeats the last note or the chord. **1** writes OFF in the bass and lead columns, **Delete** clears a step.
- **Filled steps:** clicking a step that has a sound in it also selects that sound. To replace it, click the step first, then select the new sound, then write.
- **Pattern tables:** an empty cell means that the sound goes on. \`R 01\` is the root with sound 01, \`A-4 00\` the note A-4 with instrument 00, a single number is a sound without a note. Your pattern numbers may differ if you made them in another order.
- **Mistakes:** Ctrl + Z takes back every step.

${md.trim()}
`);
