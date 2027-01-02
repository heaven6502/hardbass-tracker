"""pack_songs.py - packs songs of the Hardbass tracker for compilation.asm

    python pack_songs.py "TITLE" folder first_music.inc second_music.inc ...
    mads compilation.asm -i:folder -o:folder.xex

Give it a title of up to 20 characters, a folder for the results, and the hardbass_music.inc of every song, each under its own file name.
Each song becomes two blocks: its tables (with all patterns), and its samples, two of them in a byte. Needs Python 3, MADS and Exomizer 3 (which comes with MADS)."""
import os, re, subprocess, sys, tempfile
MADS = os.environ.get('MADS', 'C:/coding/mads.exe')
EXOMIZER = os.environ.get('EXOMIZER', 'C:/coding/Mad-Assembler-2.1.6/examples/compression/exomizer/pc/exomizer.exe')
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/')
# the same addresses as in compilation.asm. It takes them from packed_songs.inc
TABLE_BUFFER, TABLE_BUFFER_END = 0x0600, 0x1100                 # tables of the song that plays
SAMPLE_BUFFER, SAMPLE_BUFFER_END = 0xD800, 0xFFFA               # its samples, in the RAM under the OS ROM
SONGS_START, HOLE_START, SONGS_END = 0x2400, 0xC000, 0xD000     # all packed songs; from $C000 on they are loaded somewhere else first, because the ROM is still there
KEYS = {'1': 0x1F, '2': 0x1E, '3': 0x1A, '4': 0x18, '5': 0x1D, '6': 0x1B, '7': 0x33, '8': 0x35, '9': 0x30, 'A': 0x3F, 'B': 0x15, 'C': 0x12, 'D': 0x3A, 'E': 0x2A, 'F': 0x38, 'G': 0x3D, 'H': 0x39, 'I': 0x0D, 'J': 0x01, 'K': 0x05, 'L': 0x00, 'M': 0x25, 'N': 0x23, 'O': 0x08, 'P': 0x0A}

def pack_block(data, address, folder):
    open(folder + '/raw', 'wb').write(b'\0\0' + data)          # Exomizer takes the first two bytes of a file as its address
    subprocess.run([EXOMIZER, 'mem', '-q', '-l', 'none', '-c', '-M256', '-o', folder + '/packed', f'{folder}/raw,{address}'], check=True, capture_output=True); return open(folder + '/packed', 'rb').read()

def song(path, folder):
    text = open(path, encoding='utf-8').read().replace('\r', ''); title = re.match(r'\* (.*) - made by', text)[1]
    tables, samples = re.split(r'(?m)^ +:\[\[256-.*\n(?=sample_frames\n)', text); rows = [[int(v) for v in l.split('.byte')[1].split(',')] for l in samples.split('\n') if '.byte' in l]
    frames = [r for r in rows if len(r) == 39]; between = [r[:16] for r in rows if len(r) == 22]; assert len(frames) + len(between) == len(rows)
    # the patterns between the samples go behind the other patterns, so the samples are alone
    already = tables.split('more_patterns\n')[1].split('* samples')[0].count('.byte')
    tables = re.sub(r'sample_frames\+(\d+)\]', lambda m: f'more_patterns+{16 * (already + int(m[1]) // 256)}]' if int(m[1]) % 256 == 234 else m[0], tables)
    tables = tables.replace('* samples', ''.join('        .byte ' + ','.join(map(str, p)) + '\n' for p in between) + '* samples')
    open(folder + '/t.asm', 'w').write(f"        opt h-\nWITH_SID_PULSE = 1\nWITH_CHANNEL_3_TONES = 1\nsample_frames = {SAMPLE_BUFFER}\n        org {TABLE_BUFFER}\n{tables}\n        icl '{HERE}/../shared_player/hardbass_song_header.inc'\n")
    m = subprocess.run([MADS, folder + '/t.asm', '-o:' + folder + '/t.bin', '-t:' + folder + '/t.lab'], capture_output=True, text=True); assert not m.returncode, m.stdout
    header = int(re.search(r'(?m)^00\t([0-9A-F]{4})\tSONG_HEADER\s*$', open(folder + '/t.lab').read())[1], 16); data = open(folder + '/t.bin', 'rb').read(); assert TABLE_BUFFER + len(data) <= TABLE_BUFFER_END, title + ': too many tables'
    s = [v for f in frames for v in f]; assert all(16 <= v < 32 for v in s); half = bytes((s[i] & 15) << 4 | ((s + [0])[i + 1] & 15) for i in range(0, len(s), 2))
    # the half bytes are unpacked to the end of the sample buffer and spread out from its start. The place that is written must never overtake the place that is read
    at = SAMPLE_BUFFER_END - len(half); assert all(SAMPLE_BUFFER + i // 6 * 256 + i % 6 * 39 + 38 <= at + (i * 39 + 38) // 2 for i in range(len(frames))), title + ': too many samples'
    a, b = pack_block(data, TABLE_BUFFER, folder), pack_block(half, at, folder); return dict(title=title, tables=a, samples=b, header=header, half=at, frames=len(frames), raw=len(data) + (len(frames) - 1) // 6 * 256 + ((len(frames) - 1) % 6 + 1) * 39)

def pack(title, out, paths):
    assert len(paths) <= 21, 'more than 21 songs do not fit on the screen'; assert len(title) <= 20 and title.isascii() and title == title.upper(), 'the title is too long, or has small letters'; os.makedirs(out, exist_ok=True)
    with tempfile.TemporaryDirectory() as t: songs = [song(p, t.replace('\\', '/')) for p in paths]
    data = b''
    for s in songs: data += s['samples'] + s['tables']; s['end'] = SONGS_START + len(data); print(f"{s['title'][:44]:44} {s['raw']:6} -> {len(s['tables']) + len(s['samples']):5}")
    print(f"{len(songs)} songs, {sum(s['raw'] for s in songs)} -> {len(data)} bytes, {SONGS_END - SONGS_START - len(data)} free"); assert SONGS_START + len(data) <= SONGS_END, 'too many songs for the memory'
    n = HOLE_START - SONGS_START; open(out + '/packed_songs_1.bin', 'wb').write(data[:n]); open(out + '/packed_songs_2.bin', 'wb').write(data[n:] or b'\0'); key = list(KEYS)
    o = '* made by pack_songs.py\n' + ''.join(f'{n:36}= ${v:04X}\n' for n, v in (('TABLE_BUFFER', TABLE_BUFFER), ('TABLE_BUFFER_END', TABLE_BUFFER_END), ('SAMPLE_BUFFER', SAMPLE_BUFFER), ('PACKED_SONGS_START', SONGS_START), ('PACKED_SONGS_PART_2', HOLE_START))) + f'{"SONG_COUNT":36}= {len(songs)}\n'
    open(out + '/packed_songs.inc', 'w', newline='\n').write(o); o = '* made by pack_songs.py\n'
    o += '* the end of the packed song (it is unpacked backwards: first the tables, then the samples), where the header is in the table buffer, where the half bytes of the samples go, number of sample frames\n'
    for name, f in (('packed_song_end', 'end'), ('header_address', 'header'), ('half_bytes', 'half')):
        for part in ('low', 'high'): o += f'{name}_{part}\n' + ''.join(f'        .byte {"<" if part == "low" else ">"}${s[f]:04X}\n' for s in songs)
    o += 'sample_frame_count\n' + ''.join(f"        .byte {s['frames'] & 255}\n" for s in songs) + 'song_key_codes\n' + ''.join(f'        .byte ${KEYS[key[i]]:02X}                                         ; {key[i]}\n' for i in range(len(songs)))
    names = '* made by pack_songs.py: one line of 40 characters for each song\n'; open(out + '/title.inc', 'w', newline='\n').write('* made by pack_songs.py: the title, +$40 = with the color of the other letters\n        .byte ' + ','.join(str(ord(c) + 32) for c in title.center(20)) + '\n')
    for i, s in enumerate(songs):
        name = s['title'].replace(chr(39), chr(96)); name = name if len(name) < 35 else name.split(' (')[0]; line = f"  {key[i]}  {name}"[:39].ljust(40); names += f"        dta d'{line}'\n"
    open(out + '/packed_song_tables.inc', 'w', newline='\n').write(o); open(out + '/song_names.inc', 'w', newline='\n').write(names)

if __name__ == '__main__':
    if len(sys.argv) < 4: sys.exit(__doc__)
    pack(sys.argv[1], sys.argv[2], sys.argv[3:])
