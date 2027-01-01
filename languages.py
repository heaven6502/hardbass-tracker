"""languages.py - reads languages.txt for build.py and checks it: no text of the page without a translation, no translation without a text, the same {0} and tags in all languages.   python languages.py"""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
CODES = ['en', 'de', 'fr', 'it', 'es', 'hu', 'sr', 'pl', 'cs']; STR = r"'((?:[^'\\]|\\.)*)'"
plain = lambda t: t.replace("\\'", "'")
def read():
    out = {}
    for block in re.split(r'\n\s*\n', re.sub(r'(?m)^#.*\n?', '', rd('languages.txt')).strip()):
        L = block.split('\n'); assert [l[:4] for l in L] == [c + ': ' for c in CODES], 'languages.txt, nine lines en de fr it es hu sr pl cs expected:\n' + block
        en, *rest = [l[4:].strip() for l in L]; assert en not in out, 'twice in languages.txt: ' + en; out[en] = rest
        for c, t in zip(CODES[1:], rest):
            assert t, f'{c} is empty: {en}'
            assert sorted(re.findall(r'\{\d\}', t)) == sorted(re.findall(r'\{\d\}', en)), f'{c} has other placeholders: {en}'
            tags = lambda q: sorted(re.findall(r'</?\w+[^>]*>', re.sub(r'</?kbd>', '', q))); assert tags(t) == tags(en), f'{c} has other tags: {en}'
    return out
def used():
    """all texts that need a translation"""
    ui, found = rd('ui.template'), set(); a, b = ui.index('<body>'), ui.index('/* ---- languages: TEXTS'); page = re.sub(r'(?s)<script>.*?</script>|<script>.*', '', ui[a:b]); code = ui[b:]
    word = lambda t: re.search('[A-Za-z][a-z]', t) or '<kbd>' in t
    page = re.sub(r'(?s)<h1>.*?</h1>|<p class="credits">.*?</p>', '', page); found |= {t for q in re.findall(r'(?:title|aria-label)="([^"]*)"', page) for t in [q]}
    for tag in ('td', 'p'): found |= {q.strip() for q in re.findall(rf'(?s)<{tag}(?: [^>]*)?>(.*?)</{tag}>', page) if word(q)}; page = re.sub(rf'(?s)<{tag}(?: [^>]*)?>.*?</{tag}>', '', page)
    found |= {q.strip() for q in re.findall(r'>([^<>]+)<', page) if word(q)}
    found |= {plain(q) for q in re.findall(r'\b_t\(' + STR, code)} | {plain(q) for m in re.findall(r'\b_t\([\w.]+(?:===\w+)?\?' + STR + ':' + STR, code) for q in m} | {plain(q) for q in re.findall(r"_t\(D\.sid\?[^)]*\)", code) for q in re.findall(STR, q)}
    for name in ('SCHEMA', 'TABS', 'THEMES', 'CN', 'PK', 'TIPS', 'GROUPS'):
        m = re.search(rf'(?s)\b{name}=([\[{{].*?[\]}}])(?:;|,[A-Z]+=)', ui); found |= {q for q in re.findall(STR, m[1]) if re.match(r'[A-Z0-9]', q)}
    found |= set(re.findall(r"\['([A-Z][^']*)', (?:\[|Array)", re.search(r'(?s)const FILTER_MOVES = (.*?);\n', rd('core.js'))[1]))
    found |= set(re.findall(STR, re.search(r"const ROLES = \{(.*?)\}", rd('mod.js'))[1])) | {'Play from start', 'Play from here', 'Loop this bar', 'Play all demo songs'} | set(re.findall(r'_t\("([^"]*)"', ui))
    for f in ('core.js', 'mod.js', 'rmt.js'):
        for call in re.findall(r"(?:errors\.push|notes\.push|Error)\((.*?)\)(?:;|,| \}|\})", re.sub(r'\$\{[^}]*\}', '${}', rd(f))):
            for q in re.findall(STR, call) + re.findall(r'`((?:[^`\\]|\\.)*)`', call):
                n = iter(range(9)); q = re.sub(r'\$\{[^}]*\}', lambda m: '{%d}' % next(n), q)
                if ' ' in q: found.add(plain(q))
    return {q for q in found if q not in ('<kbd>1</kbd>',)}
def texts():
    have, need = read(), used(); miss = sorted(need - set(have)); old = sorted(set(have) - need)
    assert not miss, 'not in languages.txt:\n' + '\n'.join(miss)
    assert not old, 'in languages.txt, but not used:\n' + '\n'.join(old)
    return have
if __name__ == '__main__': print(len(texts()), 'texts in', len(CODES), 'languages, all complete')
