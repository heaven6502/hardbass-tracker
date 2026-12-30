"""manual.py - makes manual.html (one file, pictures inside) out of MANUAL.md and img/, and tutorials/tutorials.html out of tutorials/TUTORIALS.md.   python manual.py"""
import base64, html, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
slug = lambda t: re.sub(r'[^\w\- ]', '', re.sub(r'[*`]', '', t).lower()).strip().replace(' ', '-')      # as GitHub does it

def png(m): return f'<img src="data:image/png;base64,{base64.b64encode(open(os.path.join(HERE, m[2]), "rb").read()).decode()}" alt="{m[1]}">'
def inline(t):
    code = []; t = re.sub(r'`([^`]+)`', lambda m: code.append(m[1]) or f'\0{len(code) - 1}\0', html.escape(t, False))
    t = re.sub(r'!\[([^\]]*)\]\(([^)]+)\)', png, t); t = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', lambda m: f'<a href="{m[2]}">{m[1]}</a>', t); t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return re.sub('\0(\\d+)\0', lambda m: f'<code>{code[int(m[1])]}</code>', t)
def convert(text):
    out, toc, ids = [], [], {}
    for block in re.split(r'\n\s*\n', text.strip()):
        L = block.split('\n'); m = re.match(r'(#+) (.+)', L[0])
        if m:
            n = len(m[1]); i = slug(m[2]); k = ids[i] = ids.get(i, -1) + 1; out.append(f'<h{n} id="{i}{f"-{k}" if k else ""}">{inline(m[2])}</h{n}>')
            if n == 2: toc.append((slug(m[2]), m[2]))
        elif L[0].startswith('|'):
            head = [q.strip() for q in L[0].strip()[1:-1].split('|')]; body = [[q.strip() for q in l.strip()[1:-1].split('|')] for l in L[2:]]
            assert all(len(b) == len(head) for b in body), L[0]
            tr = lambda c, a: '<tr>' + ''.join(f'<{c}>{inline(q)}</{c}>' for q in a) + '</tr>'
            out.append(f'<div class="t"><table><thead>{tr("th", head)}</thead><tbody>{"".join(tr("td", b) for b in body)}</tbody></table></div>')
        elif re.match(r'(\d+\.|-) ', L[0]):
            tag = 'ul' if L[0][0] == '-' else 'ol'; out.append(f'<{tag}>' + ''.join('<li>' + inline(re.sub(r'^(\d+\.|-) ', '', l)) + '</li>' for l in L) + f'</{tag}>')
        else: out.append('<p>' + inline(' '.join(L)) + '</p>')
    return out, toc
def write(name, title, out, toc):
    body = '\n'.join(out)
    page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>
:root{{color-scheme:dark;--cobalt:#2138c9;--ink:#080d45;--deep:#14238f;--soft:#c3ccff;--yellow:#ffdd1f;--cyan:#5fe3ff}}
*{{box-sizing:border-box}}html{{scroll-padding-top:16px}}
body{{margin:0;background:var(--ink);color:#fff;font:16px/1.5 Bahnschrift,"DIN Alternate","Roboto Condensed","Segoe UI",sans-serif;display:grid;grid-template-columns:230px minmax(0,1fr)}}
nav{{background:var(--cobalt);padding:22px 0;position:sticky;top:0;height:100vh;overflow:auto}}nav a{{display:block;padding:5px 20px;color:#fff;text-decoration:none}}nav a:hover{{background:var(--deep)}}
main{{padding:26px 34px 80px;max-width:1010px}}a{{color:var(--cyan)}}:focus-visible{{outline:2px solid var(--yellow)}}
h1,h2,h3{{line-height:1.15;font-weight:600}}h1{{font-size:34px;margin:0 0 14px}}h2{{font-size:26px;margin:52px 0 12px;color:var(--yellow)}}h3{{font-size:20px;margin:30px 0 10px}}
p,li{{max-width:72ch}}.t{{overflow-x:auto;margin:14px 0}}table{{border-collapse:collapse;width:100%}}th{{text-align:left;font-weight:400;color:var(--soft)}}th,td{{padding:6px 16px 6px 0;vertical-align:top;border-bottom:1px solid var(--deep)}}td:first-child{{min-width:130px}}
code{{font:.94em Consolas,"Cascadia Mono",Menlo,monospace;background:var(--deep);padding:1px 6px;border-radius:3px}}img{{max-width:100%;border-radius:3px;display:block}}
@media(max-width:820px){{body{{display:block}}nav{{position:static;height:auto;columns:2}}main{{padding:20px 16px 60px}}}}
@media print{{:root{{color-scheme:light}}body{{display:block;background:#fff;color:#000}}nav{{display:none}}h2{{color:#000}}a,th{{color:#000}}code{{background:#eee}}}}
/* pattern tables of the tutorials: ten narrow columns of the same width */
table:has(th:nth-child(10)){{table-layout:fixed;min-width:680px;font-size:14px}}table:has(th:nth-child(10)) :is(th,td):nth-child(n){{white-space:nowrap;padding-left:0;padding-right:4px;width:auto;min-width:0}}
</style></head><body><nav aria-label="Contents">{''.join(f'<a href="#{i}">{html.escape(t)}</a>' for i, t in toc)}</nav><main>
{body}
</main></body></html>'''
    open(os.path.join(HERE, name), 'w', encoding='utf-8', newline='\n').write(page); print(name, len(page), 'bytes,', len(toc), 'chapters')
if __name__ == '__main__':
    out, toc = convert(rd('tutorials/TUTORIALS.md')); ids = set(re.findall(r' id="([^"]+)"', ''.join(out))); bad = [a for a in re.findall(r'href="#([^"]+)"', ''.join(out)) if a not in ids]; assert not bad, bad
    write('tutorials/tutorials.html', 'Hardbass tracker tutorials', out, toc)
    out, toc = convert(rd('MANUAL.md')); ids = set(re.findall(r' id="([^"]+)"', ''.join(out)))
    bad = [a for a in re.findall(r'href="#([^"]+)"', ''.join(out)) if a not in ids]; assert not bad, bad
    heads = {slug(l.lstrip('# ')) for l in rd('REFERENCE.md').split('\n') if l.startswith('#')}; bad = [a for a in re.findall(r'href="REFERENCE.md#([^"]+)"', ''.join(out)) if a not in heads]; assert not bad, bad
    out = [q for q in out if 'href="#your-first-song"' not in q and not q.startswith(('<p><b>Functions:', '<p><b>Help:'))]
    write('manual.html', 'Hardbass tracker manual', out, toc)
