"""make_shared_player.py - makes shared_player/ from ../player.inc: the same player, but every address of the tune is filled in when a song starts. Called by build.py"""
import re
WORDS = '''sound_first_frame sound_frame_count lead_period_low lead_period_high chord_notes lead_event_note lead_event_instrument instrument_volume_curve_low instrument_volume_curve_high
instrument_arpeggio_or_glide instrument_vibrato_delay instrument_vibrato_table instrument_release_position vibrato_table channel_3_event_start channel_3_pitch channel_3_volume
bar_bass_pattern bar_lead_pattern bar_drum_pattern pattern_address_low pattern_address_high sample_frame_address_low sample_frame_address_high
channel_3_event_note instrument_pulse_movement pulse_width_table'''.split()       # the last three are only in some tunes
NUMBERS = {'MUSIC_BAR_COUNT': 'compare_with_bar_count', 'MUSIC_LOOP_BAR': 'load_loop_bar', 'MUSIC_FRAMES_PER_STEP': 'load_frames_per_step', 'SILENT_NOISE_POSITION': 'load_silent_noise_position'}
HEAD = '''* ============================================================================
*  Hardbass player for several songs. Made from player.inc by make_shared_player.py: change player.inc, not this file
*  One player in memory, any number of songs. How to use it: programming/README.md, "Several songs with one player"
*  music_initialize: A = number of the song, 0 = the first one. Changes A, X, Y. Everything else is as in the player for one song
*  Your program has the list of the songs:     music_song_list  .word first_song.song_header, second_song.song_header
* ============================================================================
* The two switches: 1 if at least one of your songs needs it. 0 saves memory. If a song needs more than the player has, MADS stops with an error
        .ifndef WITH_SID_PULSE
WITH_SID_PULSE                      = 1                     ; 1 = with the SID pulse
        .endif
        .ifndef WITH_CHANNEL_3_TONES
WITH_CHANNEL_3_TONES                = 1                     ; 1 = with tones on channel 3
        .endif
'''
START = '''music_initialize
        asl @                                               ; A = number of the song: where is its header?
        tax
        lda music_song_list,x
        sta bass_pattern_pointer
        lda music_song_list+1,x
        sta bass_pattern_pointer+1
        ldy #0                                              ; four numbers
%s        ldx #ADDRESS_PLACE_COUNT-1                          ; and the addresses of the tables, into the code of the player
write_addresses_loop
        lda address_place_low,x
        sta lead_pattern_pointer
        lda address_place_high,x
        sta lead_pattern_pointer+1
        ldy address_place_in_header,x
        lda (bass_pattern_pointer),y
        pha
        iny
        lda (bass_pattern_pointer),y
        ldy #1
        sta (lead_pattern_pointer),y
        dey
        pla
        sta (lead_pattern_pointer),y
        dex
        bpl write_addresses_loop
''' % '        iny\n'.join(f'        lda (bass_pattern_pointer),y\n        sta {l}+1\n' for l in NUMBERS.values())

def without_filter_bass(source):
    """the shared player has no filter bass: takes the .else part of every '.if WITH_FILTER_BASS', and leaves out the switch"""
    out, stack = [], []
    for line in source.split('\n'):
        word = line.partition(';')[0].split()
        if word[:1] in (['.if'], ['.ifdef'], ['.ifndef']):
            stack.append([word[1] == 'WITH_FILTER_BASS', word[0] == '.ifndef' or word[0] == '.if'])
            if stack[-1][0]: continue
        elif word[:1] == ['.else'] and stack[-1][0]: stack[-1][1] = False; continue
        elif word[:1] == ['.endif'] and stack.pop()[0]: continue
        if not any(filt and hide for filt, hide in stack): out.append(line)
    out = '\n'.join(l for l in out if not l.startswith('*') or 'WITH_FILTER_BASS' not in l); assert 'WITH_FILTER_BASS' not in out and not stack
    return out

def make(source, folder):
    source = without_filter_bass(source)
    out, places, stack, name = [], [], [], re.compile(r'(?<!\w)(' + '|'.join(WORDS) + r')(-1)?(?!\w)'); minus = {}
    for line in source.split('\n'):
        code, _, note = line.partition(';'); word = code.split()
        if len(word) == 3 and word[1] == '=' and word[2] in NUMBERS: continue               # old short names of the numbers: they change with the song now
        if word[:1] in (['.if'], ['.ifdef'], ['.ifndef']): stack.append(word[1])
        if word[:1] == ['.else']: stack[-1] = '1-' + stack[-1]
        if word[:1] == ['.endif']: stack.pop()
        if word == ['music_initialize']: out += START.rstrip('\n').split('\n'); continue
        for n in NUMBERS: code = code.replace('#' + n, '#0' + ' ' * (len(n) - 1))
        m = name.search(code)
        if m and code[0] == ' ':
            assert minus.setdefault(m[1], m[2]) == m[2], line                                # always with -1 or always without
            label = f'address_place_{len(places) + 1:02d}'; places.append((label, m[1], list(stack))); out.append(f'{label:36}= *+1')
            code = code[:m.start()] + '$FFFF' + code[m.end():]; note = f' {m[0]}' + ('.' + note if note else '')
        out.append(f'{code.rstrip():60}; {note.strip()}' if note else code.rstrip())
    assert not stack and {p[1] for p in places} == set(WORDS), set(WORDS) - {p[1] for p in places}
    text = '\n'.join(out); assert not re.search('|'.join(NUMBERS), text)
    start = text.index('AUDF1  '); text = HEAD + text[start:].rstrip('\n') + '\n\n* ---- the places in the code with an address of the tune, and where it is in the header of the song\n'
    for table, make_value in (('address_place_low', lambda p: '<' + p[0]), ('address_place_high', lambda p: '>' + p[0]), ('address_place_in_header', lambda p: str(4 + 2 * WORDS.index(p[1])))):
        text += table + '\n'; now = []
        for p in places + [None]:
            want = p[2] if p else []
            if want != now:
                text += '        .endif\n' * len(now) + ''.join(f'        .if {c}\n' for c in want); now = want
            if p: text += f'        .byte {make_value(p)}\n'
    text += 'ADDRESS_PLACE_COUNT                 = *-address_place_in_header\n'
    open(folder + '/hardbass_shared_player.inc', 'w', newline='\n').write(text)
    h = '''* The header of a song for hardbass_shared_player.inc. Made by make_shared_player.py
* Behind every tune, in the same .local block:   icl 'hardbass_music.inc'   icl 'hardbass_song_header.inc'
        .ifdef instrument_filter_settings
        ert 1                                               ; this song has the filter bass: only the player for one song can play it
        .endif
        .ifdef instrument_pulse_movement
        ert WITH_SID_PULSE=0                                ; this song needs the player with WITH_SID_PULSE = 1
        .else
no_pulse_movement
        :[instrument_volume_curve_high-instrument_volume_curve_low] .byte 0    ; no instrument of this song has a pulse
        .endif
        .ifdef channel_3_event_note
        ert WITH_CHANNEL_3_TONES=0                          ; this song needs the player with WITH_CHANNEL_3_TONES = 1
        .endif
song_header
        .byte ''' + ','.join(NUMBERS) + '\n'
    for w in WORDS:
        value = f'        .word {w}{minus[w] or ""}\n'
        if w in WORDS[-3:]: value = f'        .ifdef {w}\n{value}        .else\n        .word {"no_pulse_movement" if w == "instrument_pulse_movement" else "0"}\n        .endif\n'
        h += value
    open(folder + '/hardbass_song_header.inc', 'w', newline='\n').write(h)
    print('shared player: addresses in a header', len(WORDS), 'places in the code', len(places))
