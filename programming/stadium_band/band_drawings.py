"""band_art.py - draws the three long-haired Peeks, and turns all their poses into characters for the TED.
Every cell has black, light blue (BODY), grey (METAL) and one own colour in 4 wide pixels, or black and one colour in 8 fine pixels."""
import numpy as np
BLACK, BODY, METAL = 0x00, 0x56, 0x51
BLOND, RED_HAIR, PURPLE, GUITAR, GOLD, SKIN, MOUTH = 0x77, 0x42, 0x54, 0x32, 0x57, 0x22, 0x32
class Canvas:
    def __init__(s): s.p = np.zeros((200, 320), int)
    def box(s, x, y, w, h, c): s.p[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = c
    def disc(s, cx, cy, r, c, ry=None):
        Y, X = np.mgrid[0:200, 0:320]; X = X // 2 * 2 + .5; s.p[((X - cx) / r) ** 2 + ((Y - cy) / (ry or r)) ** 2 <= 1] = c
    def line(s, x0, y0, x1, y1, c, w=2, h=2):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1): s.box(round(x0 + (x1 - x0) * i / n) // 2 * 2, round(y0 + (y1 - y0) * i / n), w, h, c)
def peek(c, x, y, hair, bang, mouth=None, eyes='open'):
    """body 48 x 48 at x, y; bang = 0 up, 1 and 2: the head goes down, the hair flies"""
    y += bang * 4                                             # 8 lines = the same characters one row lower
    for side in (0, 1):                                       # long hair beside the body, behind it
        for i, l in enumerate((52, 56, 48, 54)):              # strands of 2 pixels
            out = i * 2; flare = 2 if bang == 1 and i > 1 else 0
            X = x - 2 - out if side == 0 else x + 48 + out
            c.box(X, y - 2 + i, 2, l - i - flare * 3, hair)
    c.box(x, y, 48, 48, BODY)
    c.box(x - 4, y - 4, 56, 6, hair); c.box(x + 2, y - 6, 44, 3, hair)       # top of the head
    for i in range(24):                                       # fringe with a parting
        d = abs(i * 2 - 22); c.box(x + i * 2, y, 2, (3 + d // 4 + (i * 5 % 3)), hair)
    for ex in (x + 10, x + 30):
        if eyes == 'open': c.box(ex, y + 15, 8, 14, BLACK)
        elif eyes == 'shut': c.box(ex, y + 22, 8, 3, BLACK)
        else: c.box(ex + 2, y + 17, 4, 3, BLACK); c.box(ex, y + 19, 2, 5, BLACK); c.box(ex + 6, y + 19, 2, 5, BLACK)   # happy
    if mouth == 0: c.box(x + 18, y + 36, 12, 2, BLACK)
    if mouth == 1: c.box(x + 18, y + 34, 12, 6, BLACK)
    if mouth == 2: c.box(x + 16, y + 31, 16, 12, BLACK); c.box(x + 20, y + 39, 8, 4, MOUTH)
def hand(c, x, y, horns=False):
    c.box(x, y, 10, 10, BODY)
    if horns: c.box(x, y - 6, 2, 6, BODY); c.box(x + 8, y - 6, 2, 6, BODY)
SX, SY, DX, DY, BX, BY = 32, 96, 136, 48, 240, 96
def singer(c, bang, mouth):
    peek(c, SX, SY, BLOND, bang, mouth, ('open', 'open', 'happy')[mouth] if bang < 2 or mouth else 'shut')
    y = SY + bang * 4; c.line(SX + 30, y + 45, SX + 36, y + 48, METAL, 4, 3); c.box(SX + 24, y + 42, 8, 6, METAL); c.box(SX + 36, y + 42, 12, 2, BLACK); c.box(SX + 36, y + 42, 2, 12, BLACK); hand(c, SX + 38, y + 44)
def fist(c, up): hand(c, 10, 78 if up else 116, up)
def drummer(c, bang): peek(c, DX, DY, RED_HAIR, bang, 0, ('open', 'happy', 'happy')[bang])
def snare_side(c, hit):
    c.box(104, 124, 24, 2, METAL); c.box(104, 126, 24, 10, GUITAR); c.box(104, 136, 24, 2, METAL); c.box(114, 138, 4, 28, METAL); c.line(114, 158, 106, 166, METAL); c.line(116, 158, 124, 166, METAL)
    if hit: hand(c, 118, 106); c.line(120, 115, 106, 122, METAL)
    else: hand(c, 118, 92); c.line(118, 92, 106, 80, METAL)
def hat_side(c, hit):
    gap = 0 if hit == 1 else 3
    c.box(200, 110 - gap, 24, 2, GOLD); c.box(200, 113, 24, 2, GOLD); c.box(210, 104 - gap, 2, 62, METAL); c.box(200, 110 - gap, 24, 2, GOLD)
    c.box(192, 136, 24, 2, METAL); c.box(192, 138, 24, 22, GUITAR); c.box(192, 160, 24, 2, METAL); c.box(194, 162, 2, 4, METAL); c.box(212, 162, 2, 4, METAL)
    if hit == 0: hand(c, 192, 86); c.line(202, 86, 214, 76, METAL)
    if hit == 1: hand(c, 192, 96); c.line(202, 102, 216, 108, METAL)
    if hit == 2: hand(c, 194, 118); c.line(202, 126, 210, 133, METAL)
def bass_drum(c, hit):
    c.disc(160, 140, 27, 0x77 if hit else 0x41); c.disc(160, 140, 23, BLACK); c.box(150, 130, 20, 20, BODY); c.box(154, 136, 4, 8, BLACK); c.box(162, 136, 4, 8, BLACK)
def guitar(c):
    c.disc(252, 142, 15, GUITAR, 12); c.disc(268, 139, 11, GUITAR, 8); c.box(246, 138, 4, 8, METAL); c.line(270, 136, 318, 118, SKIN, 2, 6); c.line(250, 142, 318, 120, METAL, 2, 1)
def bassist(c, bang, strum):
    peek(c, BX, BY, PURPLE, bang, 0, ('open', 'shut', 'shut')[bang]); guitar(c); c.box(252, 130 + 10 * strum, 14, 14, BLACK); hand(c, 254, 132 + 10 * strum)
def fret_hand(c, f): hand(c, 296 + 6 * f, 121 - 2 * f)
def lamps(c, s):
    for i in range(20):
        on = s == 2 or i % 2 == s; x = i * 16
        c.box(x, 8, 16, 2, METAL); c.box(x + 6, 10, 4, 2, METAL); c.disc(x + 8, 17, 6, 0x77 if on else 0x21, 5)
        if on:
            for y in range(24, 40):
                for X in range(x + 7 - (y - 16) // 3, x + 9 + (y - 16) // 3):
                    if (X + y) % 2 == 0 and y % 2 == 0 or (y < 30 and (X + y) % 2 == 0): c.p[y, X % 320] = 0x47
def crowd(c, s):
    for i in range(20):
        x = i * 16; y = 177 - (4 if i % 2 == s else 0); k = i % 4; col = 0x36 if k % 2 else 0x26
        c.box(x + 1, y, 14, 184 - y, col)
        if k == 0 and i % 2 == s: c.box(x + 2, y - 4, 2, 5, col); c.box(x + 12, y - 4, 2, 5, col)
def still(c):
    for x in (SX + 6, SX + 30, BX + 6, BX + 30): c.box(x, 160, 12, 6, BODY)
    c.box(0, 166, 320, 2, METAL)
# name, column, row, columns, rows, how often it is repeated to the right, poses, drawing
PARTS = [
 ('hat_side', 24, 9, 4, 12, 1, [(h,) for h in range(3)], hat_side), ('snare_side', 13, 9, 3, 12, 1, [(h,) for h in range(2)], snare_side),
 ('bass_drum', 16, 14, 8, 7, 1, [(h,) for h in range(2)], bass_drum), ('singer', 3, 11, 8, 9, 1, [(b, m) for m in range(3) for b in range(3)], singer),
 ('bassist', 29, 11, 8, 9, 1, [(b, s) for s in range(2) for b in range(3)], bassist), ('fret_hand', 37, 13, 3, 4, 1, [(f,) for f in range(3)], fret_hand),
 ('drummer', 16, 5, 8, 9, 1, [(b,) for b in range(3)], drummer), ('fist', 1, 8, 2, 9, 1, [(u,) for u in range(2)], fist),
 ('crowd', 0, 21, 8, 2, 5, [(s,) for s in range(2)], crowd), ('lamps', 0, 1, 4, 4, 10, [(s,) for s in range(3)], lamps)]
def scene(**poses):
    c = Canvas(); still(c)
    for n, *_, P, f in PARTS:
        if n != 'bassist': f(c, *P[poses.get(n, 0)])
        else: pass
    keep = c.p.copy(); d = Canvas(); bassist(d, *PARTS[4][6][poses.get('bassist', 0)]); fret_hand(d, poses.get('fret_hand', 0)); c.p[88:160, 232:320] = d.p[88:160, 232:320]
    return c
class Tiles:
    def __init__(s): s.chars, s.tiles, s.clash = [], [], 0
    def char(s, b):
        if b not in s.chars: s.chars.append(b)
        return s.chars.index(b)
    def cell(s, q, where=''):
        col = sorted(set(q.flatten().tolist()) - {BLACK})
        if len(col) <= 1:
            k = col[0] if col else 0x01; assert k & 15 < 8, hex(k)
            b = tuple(int(''.join('1' if v else '0' for v in r), 2) for r in q)
            if not any(b): k = 0x01
        else:
            w = q[:, ::2]; own = [v for v in set(w.flatten().tolist()) if v not in (BLACK, BODY, METAL)]
            if len(own) > 1:
                n = {v: int((w == v).sum()) for v in own}; best = max(n, key=n.get); s.clash += sum(n.values()) - n[best]; w = np.where(np.isin(w, [v for v in own if v != best]), best, w); own = [best]
            k = (own[0] if own else 0x01) | 8; m = {BLACK: 0, BODY: 1, METAL: 2}
            b = tuple(sum(m.get(int(v), 3) << (6 - 2 * i) for i, v in enumerate(r)) for r in w)
        t = (s.char(b), k)
        if t not in s.tiles: s.tiles.append(t)
        return s.tiles.index(t)
def convert():
    T = Tiles(); T.cell(np.zeros((8, 8), int)); frames = {}
    for n, x, y, w, h, rep, P, f in PARTS:
        frames[n] = []
        for i in range(len(P)):
            c = scene(**{n: i}); frames[n].append([T.cell(c.p[r * 8:r * 8 + 8, k * 8:k * 8 + 8]) for r in range(y, y + h) for k in range(x, x + w)])
    c = scene(); inside = np.zeros((25, 40), bool)
    for n, x, y, w, h, rep, P, f in PARTS: assert not inside[y:y + h, x:x + w * rep].any(), n; inside[y:y + h, x:x + w * rep] = True
    for n, x, y, w, h, rep, P, f in PARTS:                     # nothing may move outside of its own cells
        for i in range(len(P)):
            d = (scene(**{n: i}).p != c.p); d[y * 8:(y + h) * 8, x * 8:(x + w * rep) * 8] = False
            if d.any(): print('!! outside of its cells:', n, i, sorted({(int(a) // 8, int(b) // 8) for a, b in np.argwhere(d)}))
    static = [[0 if inside[r, k] else T.cell(c.p[r * 8:r * 8 + 8, k * 8:k * 8 + 8]) for k in range(40)] for r in range(25)]
    return T, frames, static
if __name__ == '__main__':
    T, F, S = convert(); print(len(T.chars), 'characters', len(T.tiles), 'tiles', T.clash, 'wide pixels changed', sum(len(x) * len(x[0]) for x in F.values()), 'bytes of poses')
