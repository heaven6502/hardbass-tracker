"""build.py - makes everything in this folder that is not written by hand: the copy of the player, the player for several songs, the tunes, the stars of the flag, all programs.
Needs Python 3 with numpy, Node.js, and MADS as C:/coding/mads.exe.   python programming/build.py
Not needed to use the player: all results are here."""
import concurrent.futures, math, os, subprocess, sys, tempfile
import numpy as np
import make_shared_player
os.chdir(os.path.dirname(os.path.abspath(__file__)))

FLAGS = '''* The three switches. The tracker sets them in every export; here they are set only if your program has not done it
        .ifndef WITH_SID_PULSE
WITH_SID_PULSE                      = 0                     ; 1 = with the SID pulse
        .endif
        .ifndef WITH_CHANNEL_3_TONES
WITH_CHANNEL_3_TONES                = 0                     ; 1 = with tones on channel 3
        .endif
        .ifndef WITH_FILTER_BASS
WITH_FILTER_BASS                    = 0                     ; 1 = with the filter bass: lead on channels 2+4, samples on channel 1
        .endif
'''
open('player/hardbass_player.inc', 'w', newline='\n').write(FLAGS + open('../player.inc', encoding='utf-8').read())
make_shared_player.make(open('../player.inc', encoding='utf-8').read(), 'shared_player')
subprocess.run(['node', 'export_tune.js'], check=True)
# the five compilations: file name, title on the screen, first hue, songs
COMPILATIONS = [
    ('trance_and_rave', 'TRANCE AND RAVE', 0x50, 'coast clouds lunar launch escape farside acid silver trance calmsid gated dream harbour lighthouse satellites vectors tunnel moon'),
    ('games_and_amiga', 'GAMES AND AMIGA', 0x20, 'breadbin iron hangar market redsun stones fists cavern blocks lava rooftop hive curtain squadron wings fleet copper docking reef boss'),
    ('disco_and_pop', 'DISCO AND POP', 0x30, 'hearts pier sunday strobe taxi redlamp rimini cathedral grid phonebox neon mirror cellar twostep dub nightbus'),
    ('hard_and_guitar', 'HARD AND GUITAR', 0x00, 'hardbass ode shout sugar candy tracksuit kettle concrete wedding breath cracktro thumbs boots garage stadium foundry rust'),
    ('film_and_world', 'FILM AND WORLD', 0x90, 'moons shadows sunrise riders olive lemons apple lamps mirrors sakura samba balcony corner tango asphalt carousel')]
def compilation(c):
    name, title, hue, songs = c
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['node', 'export_tune.js', t] + songs.split(), check=True)
        r = subprocess.run([sys.executable, 'compilations/pack_songs.py', title, t + '/packed'] + [f'{t}/{k}_music.inc' for k in songs.split()], capture_output=True, text=True, encoding='utf-8'); assert not r.returncode, r.stdout + r.stderr
        m = subprocess.run(['C:/coding/mads.exe', 'compilation.asm', '-i:' + t + '/packed', f'-d:FIRST_HUE={hue}', f'-o:{name}.xex'] + ([f'-t:{LABELS}/{name}.lab'] if LABELS else []), cwd='compilations', capture_output=True, text=True); assert not m.returncode, m.stdout
    return name + ': ' + r.stdout.strip().split('\n')[-1]
LABELS = os.environ.get('LABELS')       # a folder for the label files, for the tests
if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(3) as pool: print(*pool.map(compilation, COMPILATIONS), sep='\n')

# The flag: height 2, width 3. 12 stars on a circle of 1/3 of the height, each star inside a circle of 1/18 of the height, one point up.
H = 200                                 # lines
PX = 2 * 7.375 / 7.09379                # width of a pixel in lines: 160 pixels in a line, PAL
W = round(1.5 * H / PX / 4)             # width in bytes
CX, CY = 80, H // 2; R = H / 3; r = H / 18
assert W == 36, W
stars = [(CX + R * math.sin(i * math.pi / 6) / PX, CY - R * math.cos(i * math.pi / 6)) for i in range(12)]
centre = [(4 * round(x / 4), round(y)) for x, y in stars]
print('stars off the exact place, in pixels:', round(max(abs(a[0] - b[0]) for a, b in zip(stars, centre)), 2))

HALF, OX, OY = 17, 6, 6                 # box: 16 pixels x 34 lines around the middle; samples in a pixel
def star(dx=0, dy=0, rot=0, size=1):
    gx = ((np.arange(16 * OX) + .5) / OX - 8 - dx) * PX; gy = (np.arange(2 * HALF * OY) + .5) / OY - HALF - dy
    x, y = np.meshgrid(gx, gy); c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); x, y = (x * c + y * s) / (r * size), (y * c - x * s) / (r * size)
    # a point is in the five-pointed star if it is behind at least four of the five lines
    n = sum(((x * math.sin((k + .5) * 2 * math.pi / 5) - y * math.cos((k + .5) * 2 * math.pi / 5)) <= math.cos(2 * math.pi / 5)).astype(int) for k in range(5))
    cover = (n >= 4).reshape(2 * HALF, OY, 16, OX).mean(axis=(1, 3)); v = np.where(cover > .62, 3, np.where(cover > .27, 2, 1))
    return (v[:, 0::4] << 6) | (v[:, 1::4] << 4) | (v[:, 2::4] << 2) | v[:, 3::4]
HARD, SOFT = 11, 4
def hard(t, m): d = 1 - t / HARD; a = math.pi / 2 * t + .4; return star(m * 1.9 * math.cos(a) * d, 2.6 * math.sin(a) * d, m * 17 * math.sin(a) * d, 1 + .16 * math.exp(-t / 4))
def soft(t, m): d = 1 - t / SOFT; return star(0, 0, m * 9 * (-1) ** t * d, 1 + .07 * d)
pics = [star()] + [hard(t, 1) for t in range(HARD)] + [hard(t, -1) for t in range(HARD)] + [soft(t, 1) for t in range(SOFT)] + [soft(t, -1) for t in range(SOFT)]
assert len(pics) <= 32; P = np.array(pics); edge = P[:, [0, -1], :]; print('pictures', len(pics), 'cut at the top or bottom:', bool((edge != 0x55).any()))

# only bytes that are ever not blue are copied; the place in the table is the same for all stars
cells = [(l, b) for l in range(2 * HALF) for b in range(4) if (P[:, l, b] != 0x55).any()]; own = {}
o = open('eu_flag/draw_stars.inc', 'w', newline='\n'); o.write('* made by build.py\nHARD_SHAKE_FRAMES                   = %d\nSOFT_SHAKE_FRAMES                   = %d\ndraw_stars\n' % (HARD, SOFT))
for i, (x, y) in sorted(enumerate(centre), key=lambda q: q[1][1]):          # from top to bottom, so that the drawing stays ahead of the beam, also with NTSC
    o.write(f'        ldx star_picture_offset+{i & 1}\n')
    for n, (l, b) in enumerate(cells):
        at = (y - HALF + l, x // 4 - 2 + b)
        assert at not in own, ('two stars in one byte', i, own.get(at)); own[at] = i
        o.write(f'        lda star_picture_bytes+{n * 32},x\n        sta SCREEN_{"TOP" if at[0] < 100 else "BOTTOM"}_HALF+{(at[0] % 100) * 40 + at[1]}\n')
o.write('        rts\n        .align 32\nstar_picture_bytes\n')
for l, b in cells: o.write('        .byte ' + ','.join(str(int(P[k, l, b])) if k < len(pics) else '85' for k in range(32)) + '\n')
o.close(); print('bytes copied in a frame', len(cells) * 12)
for folder, name in (('minimal', 'minimal'), ('eu_flag', 'eu_flag'), ('five_songs', 'five_songs')):
    m = subprocess.run(['C:/coding/mads.exe', name + '.asm', '-o:' + name + '.xex'], cwd=folder, capture_output=True, text=True); print(m.stdout.strip().split('\n')[-1]); assert not m.returncode, m.stdout
