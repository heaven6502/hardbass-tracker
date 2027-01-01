"""build.py - makes hardbass_tracker.html out of ui.template, core.js, rmt.js, mod.js, player.inc, host.asm, languages.txt, presets.json and songs.json. Needs mads.exe in C:/coding.   python build.py"""
import base64, hashlib, json, os, re, subprocess, tempfile, languages
HERE = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
need = 'compare_with_bar_count load_loop_bar load_frames_per_step load_silent_noise_position info_screen sound_first_frame sound_frame_count lead_period_low lead_period_high chord_notes lead_event_note lead_event_instrument instrument_volume_curve_low instrument_volume_curve_high instrument_arpeggio_or_glide instrument_vibrato_delay instrument_vibrato_table instrument_release_position instrument_pulse_movement pulse_width_table instrument_filter_settings filter_pulse_distance filter_square_distance vibrato_table channel_3_event_start channel_3_event_note channel_3_pitch channel_3_volume screen_bar_count screen_frames_per_step bar_bass_pattern bar_lead_pattern bar_drum_pattern pattern_address_low pattern_address_high sample_frame_address_low sample_frame_address_high'.split()
with tempfile.TemporaryDirectory() as t:
    x, l = os.path.join(t, 'h.xex'), os.path.join(t, 'h.lab')
    def make(sid, tone, filt=0):
        a = os.path.join(t, 'host.asm'); src = rd('host.asm'); assert src.count('WITH_SID_PULSE                      = 0') == src.count('WITH_CHANNEL_3_TONES                = 0') == src.count('WITH_FILTER_BASS                    = 0') == 1; open(a, 'w', newline='\n').write(src.replace('WITH_SID_PULSE                      = 0', f'WITH_SID_PULSE                      = {sid}').replace('WITH_CHANNEL_3_TONES                = 0', f'WITH_CHANNEL_3_TONES                = {tone}').replace('WITH_FILTER_BASS                    = 0', f'WITH_FILTER_BASS                    = {filt}').replace("icl 'player.inc'", "icl '" + os.path.join(HERE, 'player.inc').replace('\\', '/') + "'"))
        subprocess.run(['C:/coding/mads.exe', a, '-o:' + x, '-t:' + l], check=True, stdout=subprocess.DEVNULL, cwd=HERE)
        lab = {q[2].lower(): int(q[1], 16) for q in (s.split() for s in open(l)) if len(q) == 3 and re.fullmatch('[0-9A-Fa-f]{4}', q[1])}
        return dict(xex=base64.b64encode(open(x, 'rb').read()).decode(), labels={k: lab[k] for k in need}, player=lab['program_end'] - lab['sample_interrupt'])
    tpl = json.dumps({**make(0, 0), 'sid': make(1, 0), 'tone': make(0, 1), 'sidtone': make(1, 1), 'filter': make(0, 0, 1), 'filtertone': make(0, 1, 1)})
core = rd('core.js').split("if (typeof module")[0]; o = rd('ui.template')
for k, v in (('PRESETS', json.dumps({**json.loads(rd('presets.json')), **json.loads(rd('songs.json'))}, separators=(',', ':'), ensure_ascii=False)), ('TEXTS', json.dumps(languages.texts(), separators=(',', ':'), ensure_ascii=False).replace('</', '<\\/')), ('TEMPLATE', tpl), ('PLAYER', json.dumps(rd('player.inc')).replace('</', '<\\/')), ('HOST', json.dumps(rd('host.asm')).replace('</', '<\\/')), ('MOD', 'const { readModule, guess, fromMod, modVoice, ROLES } = (() => {\n' + rd('rmt.js') + rd('mod.js').split('if (typeof module')[0] + 'return { readModule, guess, fromMod, modVoice, ROLES };\n})();'), ('CORE', core)): o = o.replace(f'/*{k}*/', v, 1)
songs = list(json.loads(rd('presets.json'))) + list(json.loads(rd('songs.json'))); grouped = re.findall(r'\w+', ' '.join(re.findall(r",'([a-z ]+)'\]", re.search(r'(?s)const GROUPS=(.*?)\];', o)[1])))
assert sorted(set(songs)) == sorted(grouped), ('every demo song has to be in one group of GROUPS in ui.template', set(songs) ^ set(grouped), [k for k in set(grouped) if grouped.count(k) > 1])
# version: the number in core.js + a build number. It goes up only if the page has changed, and starts again at 0001 with a new number in core.js
out = os.path.join(HERE, 'hardbass_tracker.html'); old = open(out, encoding='utf-8').read() if os.path.exists(out) else ''
main = re.search(r"const VERSION = '([\d.]+)'", o)[1]; was = re.search(r"const VERSION = '" + re.escape(main) + r"\.(\d{4})'", old); n = int(was[1]) if was else 0
# security: only the scripts of this page may run (known by their SHA-256), and the page may not load or send anything. So after a change by hand in hardbass_tracker.html nothing works: change the sources and build
def page(n):
    p = o.replace(f"const VERSION = '{main}'", f"const VERSION = '{main}.{n:04d}'", 1); scripts = re.findall(r'(?s)<script>(.*?)</script>', p); assert len(scripts) == p.count('<script') == 3, len(scripts)
    return p.replace('/*POLICY*/', "default-src 'none'; script-src " + ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'" for s in scripts) + "; style-src 'unsafe-inline'; worker-src blob:; base-uri 'none'; form-action 'none'", 1)
if not n or page(n) != old: n += 1; open(out, 'w', encoding='utf-8', newline='\n').write(page(n))
print(f'version {main}.{n:04d},', len(page(n)), 'bytes')
