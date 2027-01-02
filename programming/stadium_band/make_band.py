"""make_band.py - builds stadium_band.xex. Needs mads.exe in C:/coding, Node.js, and Python with numpy.   python make_band.py [folder for the labels, with the test log]"""
import json, os, re, subprocess, sys, textwrap
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, HERE); ROOT = os.path.join(HERE, '..', '..')
import band_atari as B
SONG, TITLE, GENRE, BAND = 'stadium', 'STADIUM LIGHTS', 'GENRE: AI SLOP', 'presented by the Band The Peekers'
WARNING = ['The unauthorised reproduction of all or any part of this product and the unauthorised use of registered trademarks are likely to constitute a criminal offence.',
 'PIRACY harms Consumers as well as legitimate Developers, Publishers and Retailers. If you suspect this product is an unauthorised copy or have any other information about pirate product, please call your local Customer Service number given in the manual.']
SLOP = ['WARNING: THE FOLLOWING PRESENTATION', 'CONTAINS AI SLOP']
EOL, REST, AT_ONCE = b'\x9b', b'\1', b'\2'; WIDTH = 37         # 38 columns; the last one would start a new line by itself
line = lambda l: l.center(WIDTH).rstrip().upper().encode() + EOL
bar = AT_ONCE + b'\x12' * WIDTH + EOL + AT_ONCE
warning = AT_ONCE + EOL + b'READY' + EOL + AT_ONCE + REST + bar + EOL.join(b''.join(line(l) for l in textwrap.wrap(p, WIDTH)) for p in WARNING) + bar + REST + b''.join(line(l) for l in SLOP)[:-1]
assert warning.count(EOL) <= 22, warning.count(EOL)
def node(code): r = subprocess.run(['node', '-e', code], capture_output=True, text=True, cwd=ROOT); assert r.returncode == 0, r.stderr; return r.stdout
SRC = f"const C=require('./core.js'),s=C.migrate(require('./songs.json').{SONG}),D=C.compile(s);if(D.errors.length)throw Error(D.errors.join());"
j = json.loads(node(SRC + "const m={};['bass','lead','drum'].forEach((k,c)=>{const e={};s.order.forEach((q,b)=>s[k][q[c?c+1:0]].forEach((x,i)=>{const n=D.pats[D.order[b][c]][i];if(n)e[n]=[x,s.harm[q[1]].bass]}));m[k]=e});console.log(JSON.stringify({m,sid:+D.sid,tone:+D.tone,filt:+D.filt,names:[s.sounds.map(x=>x.name),s.drums.map(x=>x.name),s.inst.map(x=>x.name)],inc:C.incFile(D,s.title)}))"))
ev = j['m']; S, D, I = j['names']; n = {k: max(map(int, v)) + 1 for k, v in ev.items()}; get = lambda k, i: ev[k].get(str(i), [0, 0]); is_note = lambda c: isinstance(c, list)
by = lambda l, v: l.ljust(24) + '.byte ' + ('\n' + ' ' * 24 + '.byte ').join(','.join(map(str, v[i:i + 24])) for i in range(0, len(v), 24)) + '\n'
# what the sounds of this tune mean for the band
def kind(c): return 0 if not is_note(c) else {'Kick': 1, 'Snare': 2, 'Crash': 4}.get(S[c[0]], 3)
def fret(c): m = (c[0][1] or c[1]) if is_note(c[0]) else 45; return 2 if m < 45 else 1 if m < 48 else 0
def drum(i): c = get('drum', i)[0]; return D[c - 1] if c else ''
lead = [get('lead', i)[0] for i in range(n['lead'])]; solo = lambda c: I[c[0]] == 'Solo guitar'
t = by('bass_event_kind', [kind(get('bass', i)[0]) for i in range(n['bass'])]) + by('bass_event_fret', [fret(get('bass', i)) for i in range(n['bass'])]) \
 + by('drum_event_left', [5 if drum(i) in ('Clap', 'Tom') else 0 for i in range(n['drum'])]) + by('drum_event_right', [{'Closed hat': 1, 'Open hat': 1, 'Ride': 1, 'Low tom': 2, 'Tom': 2}.get(drum(i), 0) for i in range(n['drum'])]) \
 + by('lead_event_mouth', [(2 if solo(c) else 1) if is_note(c) else 0 for c in lead]) + by('lead_event_fist', [14 if is_note(c) and solo(c) and c[1] >= 81 else 0 for c in lead])
# pictures
F, still, hair, groups, clash = B.convert(); order = sorted(B.PARTS, key=lambda p: (p[2], p[1])); chars, place = b'', {}
for g, (rows, s) in enumerate(groups):
    l = [(0,) * 8] + sorted(s - {(0,) * 8}); assert len(l) <= 128; chars += b''.join(map(bytes, l)).ljust(1024, b'\0')
    for r in rows: place[r] = (g, {b: i for i, b in enumerate(l)})
code = lambda c: place[c[0]][1][c[1]] | (c[2] if any(c[1]) else 0)
first, poses, want = [], [], ''
for p in order:
    first.append(len(poses)); w, h, rep = p[3:6]            # lamps and crowd: whole rows are faster than many small pieces
    for q in F[p[0]]: l = [code(c) for c in q]; poses.append([v for y in range(h) for v in l[y * w:y * w + w] * rep])
at = [sum(map(len, poses[:i])) for i in range(len(poses))]; scr = lambda p: f'SCREEN+{p[2] * 40 + p[1]}'
t += by('part_first_pose', first) + by('part_columns', [p[3] * p[5] for p in order]) + by('part_rows', [p[4] for p in order])
words = lambda l, v: by(l + '_low', [f'<[{x}]' for x in v]) + by(l + '_high', [f'>[{x}]' for x in v])
t += words('part_screen', [scr(p) for p in order]) + words('pose', [f'poses+{a}' for a in at]) + by('poses', [v for p in poses for v in p])
t += words('hair_shape', [f'hair_shapes+{(s * 4 + k) * B.LINES}' for k in range(4) for s in range(3)]) + by('hair_shapes', [v for s in hair[:3] for k in s for v in k])
# colors of every row: 0 body, 1 metal, 2 red, 3 gold, hair of the bassist
row = {}
def paint(rows, k, *v):
    for i, r in enumerate(rows): row[r, k] = v[min(i, len(v) - 1)]
paint(range(25), 0, 0x88); paint(range(25), 1, 0x0A); paint(range(25), 2, 0x24); paint(range(25), 3, 0x1C); paint(range(25), 4, 0x58)
paint([0], 0, 0x1C)                                           # title
paint([1, 2], 2, 0x04, 0x02); paint([1, 2], 3, 0x1E)          # lamps: off, on
paint([3, 4], 0, 0x18, 0x14); paint([3, 4], 1, 0x16, 0x12); paint([3, 4], 2, 0x14, 0x10)   # their light
paint(range(5, 14), 2, 0x2A, 0x28, 0x26, 0x26, 0x24, 0x24, 0x24, 0x22, 0x22); paint(range(5, 11), 0, 0x8C, 0x8A, 0x8A, 0x88, 0x88, 0x88)
paint(range(11, 21), 3, 0x1E, 0x1E, 0x1C, 0x1C, 0x1A, 0x1A, 0x18, 0x18, 0x16); paint(range(11, 21), 4, 0x5C, 0x5C, 0x5A, 0x5A, 0x58, 0x58, 0x56, 0x56, 0x54); paint(range(11, 21), 0, 0x88, 0x88, 0x88, 0x88, 0x88, 0x88, 0x88, 0x86)
paint([21, 22], 2, 0x82, 0x80 + 2); paint([21, 22], 3, 0x84, 0x84)          # crowd
paint([23], 0, 0xBA); paint([24], 1, 0x0A); paint([24], 2, 0)
for k in (1, 2, 3, 4): row[0, k] = row[1, k]                   # nothing else is visible in the row of the title
# one small interrupt routine for every row that needs other colors: only what changes, the left side of the picture first
sets = ['>FONT_COPY' if r in (0, 23, 24) else f'>[CHARACTERS+{place[r][0] * 1024}]' for r in range(25)]; hues = []
def writes(r, all=False):
    o = [(sets[r], 'CHBASE', 0)] if all or sets[r] != sets[r - 1] else []
    for k, n in ((3, 'COLPF3'), (0, 'COLPF0'), (2, 'COLPF2'), (1, 'COLPF1'), (4, 'COLPM0')):
        if all or row[r, k] != row[r - 1, k]: o += [(f'${row[r, k]:02X}', n, row[r, k] >= 16)]
    return o
busy = [r for r in range(1, 25) if writes(r)]; c = ''
def store(n): return ''.join(f'        sta {n}{x}\n' for x in (('', '+1', '+2', '+3') if n == 'COLPM0' else ('',)))
def load(v, hue):
    if not hue: return f'        lda #{v}\n'
    hues.append(len(hues)); return f'hue_{hues[-1]} = *+1\n        lda #{v}\n'
for i, r in enumerate(busy):
    w = writes(r); nxt = f'colors_of_row_{busy[i + 1]}' if i + 1 < len(busy) else 'wait_for_vertical_blank'; now = f'colors_of_row_{r}'
    c += f'{now}\n        pha\n' + load(w[0][0], w[0][2]) + '        sta WSYNC\n' + store(w[0][1]) + ''.join(load(v, h) + store(n) for v, n, h in w[1:])
    c += f'        sta NMIRES\n        lda #<{nxt}\n        sta NMIVEC\n' + f'        lda #>{nxt}\n        sta NMIVEC+1\n        pla\n        rti\n'
c += 'set_colors_of_first_row\n' + ''.join(load(v, h) + store(n) for v, n, h in writes(0, True)) + f'        lda #<colors_of_row_{busy[0]}\n        sta NMIVEC\n        lda #>colors_of_row_{busy[0]}\n        sta NMIVEC+1\n        rts\n'
c += f'HUE_COUNT = {len(hues)}\n' + words('hue_address', [f'hue_{h}' for h in hues])
open('band_colors.inc', 'w', newline='\n').write('* made by make_band.py\n' + c)
t += 'band_display_list\n        .byte $70,$70,$70\n'         # the interrupt comes in the last line of the row above
for r in range(25): m = {0: 6, 23: 6, 24: 2}.get(r, 4) | (128 if r + 1 in busy else 0); q = {0: 'title_text', 1: 'SCREEN+40', 23: 'genre_text', 24: 'band_text'}.get(r); t += f'        .byte ${m | 64:02X},a({q})\n' if q else f'        .byte ${m:02X}\n'
t += '        .byte $70,$60,$C1,a(band_display_list)\n'         # the jump is in line 247 and has an interrupt, too
def text(l, s, w): o = []; [o.append(ord(c) - 32 if ord(c) < 96 else ord(c)) for c in s.center(w)]; return by(l, o)
t += text('title_text', TITLE, 20) + text('genre_text', GENRE, 20) + text('band_text', BAND, 40) + by('warning_text', list(warning) + [0])
eq = {'PART_COUNT': len(order), 'KIND_KICK': 1, 'KIND_GUITAR': 3, 'KIND_CRASH': 4, 'HAIR_LINES': B.LINES, 'HAIR_FIRST_LINE': B.TOP + 32, 'LONG_REST': 1, 'TYPED_AT_ONCE': 2, **{p[0].upper(): i for i, p in enumerate(order)}}
open('band_switches.inc', 'w', newline='\n').write('* made by make_band.py\n' + ''.join(f'{k.ljust(36)}= {v}\n' for k, v in {'WITH_SID_PULSE': j['sid'], 'WITH_CHANNEL_3_TONES': j['tone'], 'WITH_FILTER_BASS': j['filt'], **eq}.items()))
open('band_tables.inc', 'w', newline='\n').write('* made by make_band.py\n' + t); open('stadium_music.inc', 'w', newline='\n').write(j['inc']); open('band_characters.bin', 'wb').write(chars)
open('band_screen.bin', 'wb').write(bytes(code(c) for r in still for c in r))
test = sys.argv[1:]; out = [os.path.join(test[0], 'band.xex'), '-t:' + os.path.join(test[0], 'band.lab'), '-d:TEST_LOG=$9000'] if test else ['stadium_band.xex']
r = subprocess.run(['C:/coding/mads.exe', 'stadium_band.asm', '-o:' + out[0]] + out[1:], capture_output=True, text=True); assert r.returncode == 0, r.stdout[-2500:]
print('rows with new colors', len(busy), '; characters', [len(g[1]) for g in groups], '; cells in the poses', sum(map(len, poses)), '; lines of the warning', warning.count(EOL) + 1, ';', os.path.getsize(out[0]), 'bytes')
if not test:                                                  # packed with Exomizer 2.0.9, if it is there
    exo = 'C:/coding/Atari/Arsantica3/3dcity/exomizer.exe'
    if os.path.exists(exo): subprocess.run([exo, 'sfx', '0x2000', '-t168', '-n', '-q', 'stadium_band.xex', '-o', 'stadium_band_packed.xex'], check=True); print('packed', os.path.getsize('stadium_band_packed.xex'), 'bytes')
