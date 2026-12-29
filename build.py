"""build.py - makes hardbass_tracker.html out of ui.template, core.js, rmt.js, mod.js, player.inc, host.asm, presets.json and songs.json. Needs mads.exe in C:/coding.   python build.py"""
import base64, json, os, re, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
need = 'hb_pbars hb_ploop hb_pstep hb_pnoise scr sfirst slen nlo nhi chords evn evi ienl ienh ifl ivd ivo irel ipw pwt vib nst ndn nsf nsc hbars hstep ordb ordl ordd patl path chl chh'.split()
with tempfile.TemporaryDirectory() as t:
    x, l = os.path.join(t, 'h.xex'), os.path.join(t, 'h.lab')
    def make(sid, tone):
        a = os.path.join(t, 'host.asm'); src = rd('host.asm'); assert src.count('MSID    = 0') == src.count('MTONE   = 0') == 1; open(a, 'w', newline='\n').write(src.replace('MSID    = 0', f'MSID    = {sid}').replace('MTONE   = 0', f'MTONE   = {tone}').replace("icl 'player.inc'", "icl '" + os.path.join(HERE, 'player.inc').replace('\\', '/') + "'"))
        subprocess.run(['C:/coding/mads.exe', a, '-o:' + x, '-t:' + l], check=True, stdout=subprocess.DEVNULL, cwd=HERE)
        lab = {q[2].lower(): int(q[1], 16) for q in (s.split() for s in open(l)) if len(q) == 3 and re.fullmatch('[0-9A-Fa-f]{4}', q[1])}
        return dict(xex=base64.b64encode(open(x, 'rb').read()).decode(), labels={k: lab[k] for k in need}, player=lab['hostend'] - lab['irqcode'])
    tpl = json.dumps({**make(0, 0), 'sid': make(1, 0), 'tone': make(0, 1), 'sidtone': make(1, 1)})
core = rd('core.js').split("if (typeof module")[0]; o = rd('ui.template')
for k, v in (('PRESETS', json.dumps({**json.loads(rd('presets.json')), **json.loads(rd('songs.json'))}, separators=(',', ':'), ensure_ascii=False)), ('TEMPLATE', tpl), ('PLAYER', json.dumps(rd('player.inc')).replace('</', '<\\/')), ('HOST', json.dumps(rd('host.asm')).replace('</', '<\\/')), ('MOD', 'const { readModule, guess, fromMod, modVoice, ROLES } = (() => {\n' + rd('rmt.js') + rd('mod.js').split('if (typeof module')[0] + 'return { readModule, guess, fromMod, modVoice, ROLES };\n})();'), ('CORE', core)): o = o.replace(f'/*{k}*/', v, 1)
# version: the number in core.js + a build number. It goes up only if the page has changed, and starts again at 0001 with a new number in core.js
out = os.path.join(HERE, 'hardbass_tracker.html'); old = open(out, encoding='utf-8').read() if os.path.exists(out) else ''
main = re.search(r"const VERSION = '([\d.]+)'", o)[1]; was = re.search(r"const VERSION = '" + re.escape(main) + r"\.(\d{4})'", old); n = int(was[1]) if was else 0
page = lambda n: o.replace(f"const VERSION = '{main}'", f"const VERSION = '{main}.{n:04d}'", 1)
if not n or page(n) != old: n += 1; open(out, 'w', encoding='utf-8', newline='\n').write(page(n))
print(f'version {main}.{n:04d},', len(page(n)), 'bytes')
