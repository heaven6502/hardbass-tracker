"""presets.py - the four oldest demo songs, converted once from ../leaf3d: presets.json. python presets.py [folder for reference streams]"""
import importlib.util, json, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); LEAF = os.path.join(os.path.dirname(HERE), 'leaf3d')
KICK = dict(name='Kick', type='kick', frames=9, noise=0, noiseFall=60, level=1)
BASS = dict(type='bass', duty=.5, bend=0, bendFall=90, rhythm='once', pad='off', padLevel=1, detune=.004, level=1)
SOFT = dict(BASS, saw=.6, sq=0, sine=.45, cut=110, top=380, fall=16, damp=.8, decay=5, attack=250, gain=1, frames=6)
HARD = dict(BASS, saw=.6, sq=.5, duty=.42, sine=0, cut=95, damp=.38, decay=4.2, attack=1000000, bend=.9, gain=1.25, frames=10)
K1 = dict(KICK, f0=46, sweep=170, sweepFall=34, decay=11, gain=1.1)
SND = {
 'hardbass': [dict(KICK, f0=47, sweep=260, sweepFall=38, decay=9, level=1.15, gain=1.6), dict(HARD, name='Donk closed', top=520, fall=14), dict(HARD, name='Donk open', top=900, fall=9), dict(HARD, name='Donk run', top=800, fall=12, frames=5)],
 'gated': [K1, dict(SOFT, name='Round bass'), dict(SOFT, name='Gated pad', rhythm='middle', pad='chop', detune=.004, level=1.15, gain=.9, frames=18)],
 'trance': [K1, dict(SOFT, name='Round bass'), dict(SOFT, name='Rolling bass', rhythm='three', pad='swell', padLevel=.62, detune=.003, gain=.9, frames=18)],
 'dream': [K1, dict(SOFT, name='Round bass'), dict(SOFT, name='Warm chord', pad='bloom', padLevel=.8, detune=.002, level=1.05, gain=.9, frames=18)]}
def load(p):
    s = importlib.util.spec_from_file_location('m' + str(abs(hash(p))), p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
def convert(key, title, path):
    m = load(path); midi = m.midi; hard = key == 'hardbass'; roots = list(dict.fromkeys(q[3] for q in m.SONG)) if len(m.SONG[0]) > 3 else m.ROOTS
    pads = {} if hard else m.CHORDS; harm = [dict(bass=midi(r), pad=[midi(q) for q in pads.get(r, '').split()]) for r in roots]
    def b(q):
        if q == '-': return 0
        if q == '.': return 'x'
        if q == 'K': return [0, 0]
        if q[0] == 'r': return [2 if q[1:] in ('!', '~') else 1, 0]
        return [3 if q in ('C3', 'D3', 'B2') and hard else 1, midi(q)]
    names = list(m.CHORDS) if hard else []
    def l(t, i):
        q = t[i]
        if hard: return 0 if q == '-' else 'x' if q == '.' else [3, names.index(q[1:])] if q[0] == '=' else [0, midi(q)]
        if q == '-': return 0
        if q == 'x': return 'x'
        if q[0] == '=': return [2, midi(q[1:])]
        if q != '.': return [0, midi(q)]
        q = t[(i - 3) % 16]; q = t[(i - 6) % 16] if q == '.' else q
        return [1, midi(q)] if q[0] in 'ABCDEFG' else 0
    did = {'-': 0, 'h': 1, 'o': 2, 'c': 3}; bn, ln, dn = list(m.BASS), list(m.LEAD), list(m.DRUM)
    soft = dict(pluck=m.LENV, echo=getattr(m, 'SENV', [3, 4, 4, 3, 3, 2, 2, 2, 1, 1, 1]))
    LONG = [3, 5, 7, 8] + [8] * 14 + [7] * 18 + [6] * 14 + [5] * 10 + [4] * 8 + [3] * 8 + [2] * 6 + [1] * 6
    arp = m.CENV if hard else [8, 8, 8, 7, 7, 7, 7, 6, 6, 6, 6, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 2, 2, 2]
    env = dict(soft, long=LONG if hard else m.CENV, chord=arp)
    chords = [dict(name=n, notes=[midi(q) for q in c.split()]) for n, c in m.CHORDS.items()] if hard else []
    order = [[bn.index(q[0]), i % 4 if len(q) == 3 else roots.index(q[3]), ln.index(q[1]), dn.index(q[2])] for i, q in enumerate(m.SONG)]
    return m, dict(format='hardbass-1', title=title, author='', step=m.STEP, loop=0, harm=harm, sounds=SND[key], drums=[dict(name=n, data=[list(q) for q in m.NOISE[k]]) for n, k in (('Closed hat', 'h'), ('Open hat', 'o'), ('Clap', 'c'))],
        env=env, vib=getattr(m, 'VIB', [0, 3, 6, 8, 8, 6, 3, 0, 0, -3, -6, -8, -8, -6, -3, 0]), chords=chords,
        bass=[[b(q) for q in m.BASS[n].split()] for n in bn], lead=[[l(m.LEAD[n].split(), i) for i in range(16)] for n in ln], drum=[[did[q] for q in m.DRUM[n].split()] for n in dn], order=order)
SRC = [('hardbass', 'Hardbass', 'versions/plant_hardbass/plant_music.py'), ('gated', 'Gated trance', 'versions/plant_trance2/plant_music.py'), ('trance', 'Calm trance', 'versions/plant_trance/plant_music.py'), ('dream', 'Dream', 'versions/plant_dream/plant_music.py')]
out = {}
for key, title, p in SRC:
    m, out[key] = convert(key, title, os.path.join(LEAF, p))
    if len(sys.argv) > 1:
        D = m.build(); T = len(D['order']) * 16 * m.STEP
        json.dump([[[*D['chunks'][c]], *q] for c, *q in m.play(D, T)], open(os.path.join(sys.argv[1], key + '.ref.json'), 'w'))
json.dump(out, open(os.path.join(HERE, 'presets.json'), 'w'), separators=(',', ':')); print({k: len(v['order']) for k, v in out.items()})
