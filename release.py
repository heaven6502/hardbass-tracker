"""release.py - packs everything a user needs into dist/hardbass_tracker_1_4_NNNN.zip: tracker, manual, tutorials, player with guide and example.   python release.py"""
import glob, os, re, zipfile
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
version = re.search(r"const VERSION = '([\d.]+)'", open('hardbass_tracker.html', encoding='utf-8').read())[1]; name = 'hardbass_tracker_' + version.replace('.', '_')
files = ['hardbass_tracker.html', 'manual.html', 'README.md', 'MANUAL.md', 'REFERENCE.md', 'CHANGELOG.md'] + sorted(glob.glob('img/*.png')) + ['tutorials/tutorials.html', 'tutorials/TUTORIALS.md'] + sorted(glob.glob('tutorials/*.hbs')) + ['programming/README.md'] + sorted(f for d in ('player', 'minimal', 'eu_flag', 'shared_player', 'five_songs', 'compilations', 'stadium_band') for f in glob.glob(f'programming/{d}/*') if os.path.isfile(f))
os.makedirs('dist', exist_ok=True); out = f'dist/{name}.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in files: f = f.replace('\\', '/'); z.write(f, f'{name}/{f}')
print(out, len(files), 'files,', os.path.getsize(out), 'bytes')
