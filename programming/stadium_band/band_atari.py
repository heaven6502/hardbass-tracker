"""band_atari.py - turns the drawings of the band into Atari graphics: characters for ANTIC mode 4 (4 wide pixels, 5 colours), and players for the purple hair of the bassist.
Colours of a cell: black, BODY (playfield 0), METAL (playfield 1) and red (playfield 2) or gold (playfield 3, bit 7 of the character)"""
import numpy as np
import band_drawings as A
RED, GOLD = 3, 7
PEN = {A.BLACK: 0, A.BODY: 1, A.METAL: 2, 0x41: 2, A.RED_HAIR: RED, A.GUITAR: RED, 0x21: RED, 0x26: RED, A.BLOND: GOLD, A.GOLD: GOLD, A.SKIN: GOLD, 0x36: GOLD, A.PURPLE: 0}
BEAM = {0xF1: 1, 0xF2: 2, 0xF3: 3}                            # the light of the lamps: rows 3 and 4 have three brightnesses of their own
PEN |= BEAM
def lamps(c, s):
    for i in range(20):
        on = s == 2 or i % 2 == s; x = i * 16
        c.box(x, 8, 16, 2, A.METAL); c.box(x + 6, 10, 4, 2, A.METAL); c.disc(x + 8, 17, 6, A.BLOND if on else 0x21, 5)
        if on:
            for y in range(24, 40):
                t = (y - 24) % 8 / 8 * 3; w = 2 + (y - 22) // 3             # in every row from bright to dark, the row below begins where this one ends
                for X in range(8 - w, 8 + w):
                    if X & 1: continue
                    k = min(2, int(t + ((X // 2 + y) % 2) * .5)); c.p[y, (x + X) % 320] = (0xF1, 0xF2, 0xF3)[k]
PARTS = [p if p[0] != 'lamps' else p[:7] + (lamps,) for p in A.PARTS]; A.PARTS = PARTS
TOP, LINES, LEFT = 88, 72, 232                                # the players of the bassist: first line, lines, first pixel. 4 players with 8 pixels each
def convert():
    sets, index = {}, {}                                      # characters of every row of the screen
    clash = 0
    def cell(q, row):
        nonlocal clash
        w = np.vectorize(PEN.get)(q[:, ::2]).astype(int); own = [v for v in (RED, GOLD) if (w == v).any()]; hi = 0
        if len(own) > 1:
            n = [(w == v).sum() for v in own]; clash += min(n); hi = own[int(np.argmax(n))] == GOLD
        elif own: hi = own[0] == GOLD
        b = tuple(int(sum((int(v) & 3) << (6 - 2 * i) for i, v in enumerate(r))) for r in w); s = sets.setdefault(row, [(0,) * 8])
        if b not in s: s.append(b)
        return row, b, 128 if hi else 0
    frames = {}
    for n, x, y, w, h, rep, P, f in PARTS:
        frames[n] = []
        for i in range(len(P)):
            c = A.scene(**{n: i}); frames[n].append([cell(c.p[r * 8:r * 8 + 8, k * 8:k * 8 + 8], r) for r in range(y, y + h) for k in range(x, x + w)])
            full = np.zeros((25, 40), bool); full[y:y + h, x:x + w * rep] = True
            d = c.p != A.scene().p; d &= ~np.kron(full, np.ones((8, 8), bool)); assert not d.any(), (n, i)
    c = A.scene(); inside = np.zeros((25, 40), bool)
    for n, x, y, w, h, rep, P, f in PARTS: inside[y:y + h, x:x + w * rep] = True
    still = [[(r, (0,) * 8, 0) if inside[r, k] else cell(c.p[r * 8:r * 8 + 8, k * 8:k * 8 + 8], r) for k in range(40)] for r in range(25)]
    hair = []
    for i in range(6):
        m = A.scene(bassist=i).p == A.PURPLE; assert not m[:TOP].any() and not m[TOP + LINES:].any() and not m[:, :LEFT].any() and not m[:, LEFT + 64:].any()
        m = m[TOP:TOP + LINES, LEFT:LEFT + 64:2]; hair.append([[int(sum(int(v) << (7 - j) for j, v in enumerate(r[p * 8:p * 8 + 8]))) for r in m] for p in range(4)])
    groups = []                                               # neighbouring rows share a character set as long as it has room
    for r in sorted(sets):
        s = set(sets[r])
        if groups and len(groups[-1][1] | s) <= 128: groups[-1][0].append(r); groups[-1][1] |= s
        else: groups.append([[r], s])
    return frames, still, hair, groups, clash
if __name__ == '__main__':
    F, S, H, G, c = convert(); print('characters in every set', [(g[0], len(g[1])) for g in G], 'pixels in the wrong colour', c, '; shapes of the hair', len({str(h) for h in H}), 'equal for both strokes', [H[i] == H[i + 3] for i in range(3)])
