# Programming: the player in your own demo or game

How to play a song of the Hardbass tracker in your own program for the Atari XL/XE. The source is for [MADS](https://github.com/tebe6502/Mad-Assembler).

| Folder | What is in it |
|---|---|
| [player/](player/hardbass_player.inc) | the source of the player |
| [minimal/](minimal/minimal.asm) | the smallest program that plays a song: one short file. Start here |
| [eu_flag/](eu_flag/eu_flag.asm) | a complete example: the flag of Europe, with stars that shake to the kick and the snare |
| [shared_player/](shared_player/hardbass_shared_player.inc) | the player for several songs: one player in memory, any number of tunes |
| [five_songs/](five_songs/five_songs.asm) | the example for it: five songs, one player |
| [compilations/](#compilations) | five programs with 87 packed songs, raster bars and shaded text lines |

**Contents:** [Quick start](#quick-start) · [The three calls](#the-three-calls) · [Example: EU flag](#example-eu-flag) · [Several songs with one player](#several-songs-with-one-player) · [Compilations](#compilations) · [Memory](#memory) · [Interrupts](#interrupts) · [CPU time](#cpu-time) · [PAL and NTSC](#pal-and-ntsc) · [POKEY](#pokey) · [Effects in time with the music](#effects-in-time-with-the-music) · [Recipes](#recipes) · [Limitations](#limitations) · [When something goes wrong](#when-something-goes-wrong) · [What was tested](#what-was-tested)

## Quick start

1. Open your song in the tracker and click **Export**. Save both files: `hardbass_music.inc` (the tune) and `hardbass_player.inc` (the player).
2. Copy `minimal/minimal.asm` next to them and change the two `icl` lines at its end to the names of your files.
3. Assemble it and start it in an emulator, with PAL or NTSC:

```
mads minimal.asm -o:minimal.xex
```

**Always export both files together.** The first lines of the exported player switch its parts on or off, just as the tune needs them:

```
WITH_SID_PULSE                      = 0                    ; 1 = with the SID pulse
WITH_CHANNEL_3_TONES                = 0                    ; 1 = with tones on channel 3
```

A tune with the filter bass has a third line, `WITH_FILTER_BASS = 1`. See [Filter bass](#filter-bass).

The file in `player/` is the same source with all switches at 0. It is there for reading and changing. With a tune that needs a switch, set it to 1 before the `icl` of the player.

## The three calls

| Call | When | Registers |
|---|---|---|
| `music_initialize` | once, with interrupts off and the OS ROM off | changes A, X |
| `music_output_frame` | once in every frame, **first thing in the vertical blank** | changes A, X |
| `music_calculate_frame` | once in every frame, any time after that | changes A, X, Y |

`music_output_frame` writes what `music_calculate_frame` prepared one frame before. So the music stays steady, even if the calculation comes sooner in one frame and later in another.

Your program defines these four names before the player:

```
CONSOL                              = $D01F
IRQEN                               = $D20E
VCOUNT                              = $D40B
IRQVEC                              = $FFFE
```

The start, in this order:

```
        lda #0                      ; screen off, and wait until the OS has done it
        sta $022F
        lda 20
        cmp 20
        beq *-2
        sei                         ; all interrupts off
        lda #0
        sta $D40E                   ; NMIEN
        sta IRQEN
        lda #$FE                    ; OS ROM off: the vectors at $FFFA-$FFFF are RAM now
        sta $D301                   ; PORTB
        lda #<vertical_blank_handler
        sta $FFFA
        lda #>vertical_blank_handler
        sta $FFFB
        jsr music_initialize        ; sets IRQVEC and POKEY, starts timer 4
        lda #SAMPLE_TIMER_INTERRUPT ; the timer of the samples may interrupt: 4, or 1 with the filter bass
        sta IRQEN
        cli
        lda #$40                    ; vertical blank on
        sta $D40E
```

The vertical blank:

```
vertical_blank_handler
        pha
        txa
        pha
        tya
        pha
        jsr music_output_frame      ; first
        tsx                         ; cli at once, so that the samples go on,
        lda $0104,x                 ; but only if the interrupted program had interrupts on
        and #4
        bne interrupts_stay_off
        cli
interrupts_stay_off
        inc frame_has_started       ; ... your own code
        pla
        tay
        pla
        tax
        pla
        rti
```

**Why not simply `cli`?** The vertical blank can also come while a sample interrupt is running. With `cli` this interrupt would start a second time and play a sample twice. `$0104,x` is the status register of the interrupted program, if your handler has saved exactly A, X and Y before.

The main loop waits for `frame_has_started`, sets it back to 0 and calls `music_calculate_frame`. You can also call `music_calculate_frame` in the vertical blank, behind the `cli`. Then the main program has nothing to do with the music, which is handy in a game. For NTSC the main loop is better: there the interrupts sometimes stay off in the handler, and a long calculation would then hold up a sample.

### A lost vertical blank

If a 6502 starts an IRQ in cycle 4 of a line, it misses a vertical blank or display list interrupt of this line completely. With the SID pulse this happens to the vertical blank about once in 1,000 to 3,000 frames, and the music rests for a frame. Altirra shows it only if "Allow BRK/IRQ to block NMI" is on in the CPU settings.

The cure is an interrupt in the last line before the vertical blank. No IRQ can start while it waits there:

1. Fill the display list with empty lines so that the jump at its end is in line 247, and make it `$C1` instead of `$41`. All lines together, with the empty ones at the top, are then 239 and the jump.
2. Write `$C0` to `NMIEN` instead of `$40`.
3. Switch the screen on in the vertical blank, so that the first picture is a whole one.
4. Begin your handler like this:

```
wait_for_vertical_blank
        lda VCOUNT                  ; $D40B
        cmp #124                    ; line 248
        bcc wait_for_vertical_blank
        pla
        rti
vertical_blank_handler
        pha
        lda VCOUNT
        cmp #124
        bcc wait_for_vertical_blank
        txa                         ; and so on, as above
```

The exported programs do it this way. Your other display list interrupts can get lost, too. [stadium_band.asm](stadium_band/stadium_band.asm) shows how to notice that and make up for it in the same line: `NMIST` knows about an interrupt even if the 6502 has missed it.

## Example: EU flag

![The flag of Europe on the Atari](eu_flag/eu_flag.png)

`eu_flag.xex` is ready to run. It plays "Ode an die Freude (Hardcore)", one of the demo songs. To assemble it yourself:

```
cd eu_flag
mads eu_flag.asm -o:eu_flag.xex
```

| File | What it is | Made by |
|---|---|---|
| `eu_flag.asm` | the program | hand |
| `hardbass_player.inc`, `hardbass_music.inc` | player and tune | export of the tracker |
| `ode_an_die_freude.json.hbs` | the song, to open in the tracker | `build.py` |
| `sound_numbers.inc` | the numbers of the kick and the snare | `build.py` |
| `draw_stars.inc` | the star pictures, and the code that copies them | `build.py` |

How a frame goes:

1. **Vertical blank:** `music_output_frame`, `cli`, set `frame_has_started`.
2. **Main loop:** `music_calculate_frame`.
3. **Is there a beat?** Only the first frame of a step matters: there `step_frames_left` is equal to `MUSIC_FRAMES_PER_STEP`. The program then reads the event of channel 4 in this step:

```
        lda step_frames_left
        cmp #MUSIC_FRAMES_PER_STEP
        bne choose_star_pictures
        ldy current_step
        lda (bass_pattern_pointer),y
        cmp #KICK_SOUND_NUMBER
        beq start_shake
        cmp #SNARE_SOUND_NUMBER
        beq start_shake
```

4. **Choose the pictures:** kick and snare start a hard shake of 11 frames. Without them there is a small shake on every fourth step. Neighbouring stars move mirrored.
5. **Draw:** 960 bytes, strictly from the top star down. Each star is finished before the beam reaches it, so nothing flickers.

On NTSC the program takes another number for the gold colour, and it ignores frames in which the music has not moved. See [PAL and NTSC](#pal-and-ntsc).

**Use your own song:** export both files over the old ones and assemble again. The kick and the snare may have other numbers then; see [Effects in time with the music](#effects-in-time-with-the-music).

Memory of the example:

| Address | Content | Bytes |
|---|---|---|
| `$40`-`$47` | zero page of the player | 8 |
| `$80`-`$86` | zero page of the program | 7 |
| `$2000`-`$22D1` | program and display list | 722 |
| `$22D2`-`$25C1` | player with its variables | 752 |
| `$25C2`-`$379B` | tune: tables, patterns, and samples from `$2D00` on | 4,570 |
| `$379C`-`$583F` | code and pictures of the stars | 8,356 |
| `$9000`-`$AF9F` | screen, two halves of 100 lines | 8,000 |

## Several songs with one player

![Five songs, one player](five_songs/five_songs.png)

`five_songs.xex` is ready to run. The keys 1 to 5, SELECT or the joystick choose another song, START begins again. Start it without BASIC (hold OPTION while you switch on), because the songs need the memory up to `$9CD5`.

The [shared player](shared_player/hardbass_shared_player.inc) is the normal player with one difference: `music_initialize` gets the number of the song in A and writes the addresses of its tables into the code. So playing takes as long as before.

**1. Export** each song in the tracker. You need only `hardbass_music.inc`; give every song its own file name. The exported player is not needed.

**2. Put player, list and songs into your program.** All tunes have the same labels, so each one gets a `.local` block of its own, with the file `hardbass_song_header.inc` behind the tune:

```
        icl 'hardbass_shared_player.inc'

music_song_list
        .word first_song.song_header,second_song.song_header

        .local first_song
        icl 'first_song_music.inc'
        icl 'hardbass_song_header.inc'
        .endl
        .local second_song
        icl 'second_song_music.inc'
        icl 'hardbass_song_header.inc'
        .endl
```

**3. Start a song, or change to another one.** The same lines do both, from the main loop:

```
        sei
        lda #0
        sta $D40E                   ; NMIEN: no vertical blank during the change
        sta IRQEN
        lda #1                      ; number of the song, 0 = the first one in the list
        jsr music_initialize        ; changes A, X, Y; waits up to three frames
        lda #4
        sta IRQEN
        cli
        lda #$40                    ; $C0 with display list interrupts
        sta $D40E
```

`music_output_frame` and `music_calculate_frame` stay as they are, and so does everything else in this guide.

| Memory | Bytes |
|---|---|
| shared player, neither SID pulse nor tones | 929 |
| with tones on channel 3 | 983 |
| with the SID pulse | 1,271 |
| with both | 1,325 |
| for each song, besides its tune | 60: header and place in the list. Without SID pulse in the song, 1 more for each instrument |

The five songs of the example would need 5,080 bytes for five normal players. With the shared player it is about 1,600.

**Good to know**

- **No filter bass:** the shared player cannot play songs with the filter bass. MADS stops with an error if you use one.
- **The two switches** are both 1 if you do not set them. If none of your songs needs the SID pulse or tones on channel 3, set `WITH_SID_PULSE = 0` or `WITH_CHANNEL_3_TONES = 0` before the `icl` of the player, as `five_songs.asm` does it for the tones. If a song needs more than the player has, MADS stops with `User error` in `hardbass_song_header.inc`.
- **Up to 128 songs**, as far as the memory goes. All of them have to be in memory when they start. Songs from disk: load the new tune over an old one while the music is stopped.
- **`MUSIC_FRAMES_PER_STEP` and the other three numbers** are different in every song now. Read them from the player: `load_frames_per_step+1`, `compare_with_bar_count+1` (number of bars), `load_loop_bar+1`.
- **Songs do not share samples.** If two songs have the same kick, it is in memory twice.

## Compilations

![Trance and rave](compilations/trance_and_rave.png) ![Games and Amiga](compilations/games_and_amiga.png)

Five programs with 87 of the 99 demo songs. Each one is a single file for 64 KB, with the shared player, raster bars and shaded text lines:

| Program | Songs | |
|---|---|---|
| [trance_and_rave.xex](compilations/trance_and_rave.xex) | 18 | Night train along the coast, Above the clouds, Sea of tranquility, Launch window, Escape velocity, Far side, no signal, Acid cellar, Jack the silver box, Calm trance, Calm trance, Gated trance, Dream, Harbour of glass, Lighthouse at four, Slow satellites, Filled vectors, Tunnel runner, Moon base disco |
| [games_and_amiga.xex](compilations/games_and_amiga.xex) | 20 | Breadbin heroes, Iron planet, Hangar of teeth, Market street kicks, Red sun, best of three, Bare feet on stone, Fists of jade, Mountain king, Falling blocks, Lava castle, Moonlit rooftops, Inside the hive, Bullet curtain, Squadron at dawn, Wings of steel, Fleet leaving orbit, Copper sunrise, Docking waltz, Bubble reef, Boss at the gate |
| [disco_and_pop.xex](compilations/disco_and_pop.xex) | 16 | Paper hearts, Candy floss pier, Sunday piano, Strobe heart, Taxi to the disco, Red lamp turning, Ferry to Rimini, Grey cathedral, Sunset grid 1986, Rain on the phone box, Neon coast road, Mirror ball loop, Velvet cellar, Top deck, back seat, Dub under the bridge, Last night bus |
| [hard_and_guitar.xex](compilations/hard_and_guitar.xex) | 17 | Hardbass, Ode an die Freude, Hey oh yeah, Sugar rush, Zuckerwatte-Rakete, Three stripes, Too much coffee, Concrete giants, Village wedding, Breathing machine, Greetings scroller, Big hat, busy thumb, Silver boots landing, Garage thunder, Stadium lights, Iron foundry, Procession of rust |
| [film_and_world.xex](compilations/film_and_world.xex) | 16 | Nine moons, one rebel, Two shadows at noon, Sunrise in space, Helicopters at dawn, Ice, no olive, Lemon trees, black car, Mask, horse, apple, Lamps in the alley, Hundred dancers, Cherry blossoms, First float at sunrise, Balcony with sea view, Fire on the corner, Old wood, red dress, Hot asphalt, Carousel after midnight |

The keys on the screen choose a song, and so do SELECT and the joystick. START plays it from the start, OPTION switches the music off and on. While a song is unpacked, there is no music: up to one second.

**Memory.** Only the song that plays is unpacked, in two parts:

| Part | Buffer | Size |
|---|---|---|
| tables and patterns | `$0600`-`$10FF`, where DOS was | up to 2,816 bytes |
| samples | `$D800`-`$FFF9`, the RAM under the OS ROM | up to 10,234 bytes |

Every one of the 99 demo songs fits into these buffers. The ROM is off anyway while the music plays; the program copies the letters of the OS to `$1C00` first.

A sample has only 16 levels, so two of them go into one byte. Then Exomizer packs them. All 99 songs need about 250,000 bytes this way, and five programs have room for 220,000. So 12 songs are missing: the five with the cowbell, and some that are similar to others.

**The colors.** One display list interrupt starts at the top of the screen and stays until the last line of text. Every second line it takes the color of the letters and of the background from two tables. It is in [color_kernel.inc](compilations/color_kernel.inc) and runs at `$0200`.

- **Shaded lines:** the background is lighter in the middle of each line of text, and the letters get darker from top to bottom.
- **Bars:** one for the lead, one for channel 3, one for kick and bass. The louder the voice, the brighter its bar.
- **No flicker:** a sample or SID pulse interrupt would delay a change of color by a line, each time at another place. So these interrupts are off while the colors are shown. Between two changes the routine asks POKEY which timer has run out, and does the work of the player itself. On NTSC it also begins the new frame of the music, in small steps.
- **No lost vertical blank:** a 6502 that starts an IRQ in cycle 4 of a line misses an NMI in that line completely. With the SID pulse this happened to the vertical blank about once in 1,000 frames. Now the jump at the end of the display list has an interrupt, too (`$C1`). It waits in the last line before the vertical blank, so no IRQ can start there. To see the effect in Altirra, switch on "Allow BRK/IRQ to block NMI" in the CPU settings.
- **CPU time:** while the colors are shown, your program gets no time. It has the rest: the vertical blank and the lines above and below the text. `music_calculate_frame` and the bars need only a part of that.

**Your own compilation**

1. Export `hardbass_music.inc` for each song, each under its own file name.
2. Pack them. You need Python 3, MADS and Exomizer 3, which is in the MADS package under `examples/compression/exomizer/pc`. The two paths are at the top of `pack_songs.py`, or in the environment variables `MADS` and `EXOMIZER`.
3. Assemble the program:

```
cd compilations
python pack_songs.py "MY SONGS" my_songs first_music.inc second_music.inc third_music.inc
mads compilation.asm -i:my_songs -o:my_songs.xex
```

`pack_songs.py` tells you how much memory is left, and stops if the songs are too big. Up to 21 songs fit on the screen. `-d:FIRST_HUE=80` changes the colors (0, 16, 32 ... 240).

**In your own program** you need `unpack_song`, `exodecrunch3.inc` and the files `packed_song_tables.inc` and `packed_songs_1.bin`. The order for a change is always: interrupts off, `unpack_song`, `music_initialize` with A = 0, interrupts on. `start_song` shows it.

**Good to know**

- **Loading:** a part of the songs ends up under the ROM, at `$C000`-`$CFFF`. It is loaded to `$2000` first and copied while the file loads. Your loader must not use the RAM under the ROM itself, as SpartaDOS X does.
- **BASIC** is switched off by the program itself.
- The unpacker is by Magnus Lind, from the examples of MADS, slightly changed. Its license is in [exodecrunch3.inc](compilations/exodecrunch3.inc).

## Memory

### Player

| Player | Bytes |
|---|---|
| neither SID pulse nor tones | 752 |
| with tones on channel 3 | 794 |
| with the SID pulse | 1,082 |
| with both | 1,124 |

- The variables of the player are in these bytes too.
- **The player must be in RAM.** It changes its own code, so it can not run in a cartridge.
- It must be visible at all times, because the interrupts use it.

### Zero page

| Address | Use |
|---|---|
| `$40`-`$41` | `bass_pattern_pointer` |
| `$42`-`$43` | `lead_pattern_pointer` |
| `$44`-`$45` | `drum_pattern_pointer` |
| `$46`-`$47` | `volume_curve_pointer` |

These are the only 8 bytes, because the 6502 can read through a pointer only from the zero page. All other addresses are free for you. Do you need `$40`-`$47` yourself? Change the four addresses at the top of the player. The pointers need not be next to each other.

### Tune

| 99 demo songs | Smallest | Middle | Largest |
|---|---|---|---|
| tune | 2,022 | 5,534 | 11,400 |
| of it tables and patterns | 701 | 1,069 | 2,287 |
| of it samples | 1,141 | 4,469 | 10,179 |

- **What costs memory:** every frame of a kick or bass sound is 39 bytes, and a bass sound is stored once for each note it plays. A pattern has 16 bytes, a bar 3 bytes.
- **To save memory:** use fewer different bass notes, shorter sounds, or one bass sound less.
- **Address:** the tune may start anywhere. The samples begin at a page border; the file fills up to 255 bytes in front of them by itself. The 39 bytes of a frame must never cross a page, so do not move the samples afterwards.
- Player and tune can be at different places, each with its own `org`. The tune is only read.
- **Bank switching:** the samples are read 39 times in a frame. Do not put them, or the player, into `$4000`-`$7FFF` if you switch banks there while the music plays.
- With the ROM off, `$C000`-`$CFFF` and `$D800`-`$FFF9` are RAM too. Load there only after you have switched the ROM off. `$D000`-`$D7FF` stays hardware.

### Stack

A call needs 2 bytes. A sample interrupt needs 4 more, at any time.

## Interrupts

| Interrupt | How often in a frame | Cycles | What it does |
|---|---|---|---|
| timer 4 | 39 | 46, with the SID pulse 57 | writes the next sample to `AUDC4` |
| timer 2, only with the SID pulse | up to 45 in the demo songs, only while a pulse sounds | 64 | sets the length of the next half wave of the lead |
| vertical blank | 1 | yours | calls `music_output_frame` |

The table is for PAL. All cycles in this guide are with the 7 cycles of the interrupt itself, and without the cycles that ANTIC takes away.

**Where the samples are, on PAL.** 39 samples of 8 lines are exactly the 312 lines of a PAL frame. So the interrupts come in the same lines in every frame: 3, 11, 19, 27 ... 243, 251 ... 307. The vertical blank starts in line 248. `music_output_frame` sets the new sample address there, before the next sample in line 251. That is why it has to come first.

With a normal display list (three times `$70`), mode 2 starts in line 32. Then the interrupt is in the fourth line of every row of characters.

**Rules**

- **Never keep interrupts off for longer than 8 lines** (912 cycles). `SEI` and display list interrupts count too. Otherwise a sample is lost, and you hear a click. With the SID pulse the limit is 256 cycles, or the pitch of the lead crackles.
- **Display list interrupts work.** They come through the vector at `$FFFA`, together with the vertical blank, so your handler has to look at `NMIST` (`$D40F`). Keep them short.
- **`WSYNC` kernels:** a sample interrupt takes 46 cycles out of its line. Colour changes in that line can come too late. Plan the line in, or move the interrupts: with `SAMPLE_TIMER_START_VCOUNT = 127` at the top of the player they come two lines later (5, 13, 21 ...). This works only on PAL. On NTSC the lines change from frame to frame.
- **No other IRQ.** The interrupt routine writes 0 and then 4 to `IRQEN`, so it switches off keyboard, serial and other timer interrupts. `IRQVEC` belongs to the player.
- **Decimal mode:** if your program uses `SED`, put `CLD` at the start of your vertical blank handler. The 6502 does not clear it by itself.

## CPU time

In cycles for one frame, over the full length of all 99 demo songs. A PAL frame has 35,568 cycles. For NTSC see [PAL and NTSC](#pal-and-ntsc).

| Player | `music_calculate_frame`, average / most | `music_output_frame`, most | Samples | Pulse, most | Everything, average | Everything, most |
|---|---|---|---|---|---|---|
| normal | 264 / 538 | 107 | 1,794 | | 2,177 (6 %) | 2,451 (7 %) |
| tones | 275 / 542 | 119 | 1,794 | | 2,200 (6 %) | 2,467 (7 %) |
| SID pulse | 459 / 956 | 147 | 2,223 | 2,900 | 3,601 (10 %) | 6,043 (17 %) |
| both | 462 / 962 | 159 | 2,223 | 2,900 | 3,568 (10 %) | 6,145 (17 %) |

- With the screen off, a line has 105 cycles for the CPU. So the normal player takes 21 lines on average and 24 at most, and the player with the SID pulse 35 on average and 59 at most.
- With the screen on, ANTIC takes cycles away, and everything needs more lines.
- The SID pulse costs most on high notes: every half wave is one interrupt.
- **The cheapest song** has no SID pulse. The volume, the length and the number of notes do not matter.

## Filter bass

Since version 1.4. In such a tune the lead is a bass on channels 2+4, and the samples are on channel 1. The three calls are the same. What is different:

| | Normal | Filter bass |
|---|---|---|
| Samples | `AUDC4`, timer 4 | `AUDC1`, timer 1 |
| `IRQEN`, the name is `SAMPLE_TIMER_INTERRUPT` | 4 | 1 |
| `AUDCTL`, in frames with a tone on channel 3 | `$71`, `$51` | `$23`, `$03` |
| Values for the next frame, `pokey_values_next_frame` | 6, for `AUDF1` to `AUDC3` | 8. The first two are only for the calculation, +2 to +7 go to `AUDF2` to `AUDC4` |
| Player in bytes, without and with tones | 752, 794 | 866, 908 |

- It does not work together with the SID pulse.
- The length of a sample interrupt is the same: 46 cycles.
- `minimal.asm` works with both kinds of tunes.
- The tune has three more tables: `instrument_filter_settings`, `filter_pulse_distance` and `filter_square_distance`.

## PAL and NTSC

The same program and the same tune run on both. `music_initialize` counts the lines of the screen and sets up the player. You call the three routines in the same way.

| | PAL | NTSC |
|---|---|---|
| lines in a frame | 312 | 262 |
| the next frame of the music comes | with every vertical blank | after every 39 samples |
| frames of the music in a second | 49.9 | 50.4 |
| lead | exact | 16 cents higher |
| kick and bass | exact | 19 cents higher |
| lines with a sample interrupt | always the same | 6 lines earlier in each frame |
| cycles of a sample interrupt | 46, with the SID pulse 57 | 54, with the SID pulse 65 |

262 lines are not a multiple of 8. So on NTSC the player counts the samples, and `music_output_frame` runs inside the interrupt; your call of it does nothing. `music_calculate_frame` has work in five of six frames, and returns at once in the sixth.

**What this means for your program**

| Name | Content |
|---|---|
| `music_runs_on_ntsc` | 1 = NTSC, 0 = PAL, after `music_initialize` |
| `music_has_moved` | 1 = the last call of `music_calculate_frame` has calculated a new frame. PAL: always 1 |

- **Effects on a beat:** in a frame in which the music has not moved, `current_step` and `step_frames_left` are still the same. Ask `music_has_moved` first, or the beat counts twice:

```
        lda music_has_moved
        beq no_new_beat
        lda step_frames_left
        cmp #MUSIC_FRAMES_PER_STEP
        bne no_new_beat
```

- **Call `music_calculate_frame` soon after the vertical blank.** It must be finished within about 50 lines, before the next frame of the music starts.
- **Kernels that need exact lines** are disturbed on NTSC, because the sample interrupts are in other lines in every frame.
- **Less time:** a frame has 29,868 cycles, and only 14 lines between the start of the vertical blank and line 0.
- **Colours:** the same number is another colour on NTSC. The EU flag shows how to choose.

## POKEY

The player uses all four channels. It plays on the first POKEY of a stereo machine.

| Register | Use |
|---|---|
| `AUDF1`, `AUDF2`, `AUDC2` | lead, 16 bit pitch; `AUDC1` stays 0 |
| `AUDF3`, `AUDC3` | noise and tones |
| `AUDF4`, `AUDC4` | timer of the samples, and the samples as volume only |
| `AUDCTL` | `$71`; in frames with a tone on channel 3 `$51` |
| `SKCTL` | 3. Do not write 0: that stops the timers |
| `STIMER` | only in `music_initialize`. Do not write to it: it moves the samples |
| `IRQEN` | 4, with a pulse 6 |

You can still read `RANDOM` and the paddles.

**Keyboard:** the keyboard interrupt is off, so ask the hardware: bit 2 of `SKSTAT` (`$D20F`) is 0 while a key is down, and `KBCODE` (`$D209`) has its code. `read_number_keys` in [five_songs.asm](five_songs/five_songs.asm) shows it. `music_initialize` resets the keyboard for a moment, so a key that is still down looks like a new one afterwards. Joysticks and console keys work as always.

## Effects in time with the music

After `music_calculate_frame` you can read:

| Name | Content |
|---|---|
| `current_bar` | bar, from 0 |
| `current_step` | step, 0-15 |
| `step_frames_left` | frames left in the step; equal to `MUSIC_FRAMES_PER_STEP` in its first frame |
| `pokey_values_next_frame+3` | lead: volume in bits 0-3 |
| `pokey_values_next_frame+5` | channel 3: volume in bits 0-3 |
| `music_is_on` | 1 = on, 0 = off |

Always use the names: these bytes are inside the player, and their addresses change with your program. Up to version 1.3.0071 they were in the zero page, `$40`-`$7D`.

- **Volume bars:** `lda pokey_values_next_frame+3`, `and #15`.
- **Kick, snare, bass note:** in the first frame of a step, `lda (bass_pattern_pointer),y` with `y` = `current_step`. 0 = nothing new, 1 = silence, from 2 on the number of a sound.
- **The lead and channel 3** have the same with `lead_pattern_pointer` and `drum_pattern_pointer`.
- **Which number is my kick?** The tracker numbers sounds and notes in the order in which the patterns need them. Compare the patterns in `hardbass_music.inc` with your song, or look at `(bass_pattern_pointer),y` in the debugger on a step with a kick. `export_tune.js` shows how to find it by the length of the sound. The numbers can change when you change the song.
- **Parts of a demo:** compare `current_bar` with the bar in which the next part starts.

## Recipes

**Music off and on**

```
        lda #0                      ; 1 = on again, at the same place
        sta music_is_on
```

The sample interrupts go on, but play silence. Keep calling both routines.

**Start the song again**

```
        sei
        lda #0
        sta $D40E                   ; NMIEN: no vertical blank during the start
        sta IRQEN
        jsr music_initialize        ; waits up to three frames
        lda #4
        sta IRQEN
        cli
        lda #$40                    ; $C0 with display list interrupts
        sta $D40E
```

Do this in the main loop, not in the vertical blank.

**Jump to a bar**, for a new level or a new part, in front of `music_calculate_frame`:

```
        lda #BAR-1                  ; bars from 0; for bar 0 write $FF
        sta current_bar
        lda #15
        sta current_step
        lda #1
        sta step_frames_left
```

**Sound effects.** There is no free channel. But you can take channel 3 for a moment: write your values after `music_calculate_frame`, in every frame of the effect. The drums go on by themselves afterwards.

```
        lda #60                     ; pitch
        sta pokey_values_next_frame+4
        lda #$88                    ; $80 = noise, 8 = volume
        sta pokey_values_next_frame+5
```

**Without the OPTION key.** OPTION switches the music off and on. If your program needs that key, delete the lines in `music_calculate_frame` from `lda CONSOL` to the line in front of the label `option_key_is_handled`. In `calculate_if_needed`, change `lda CONSOL` to `lda music_is_on`: this has to be the same instruction as the first one of `music_calculate_frame`. Then `CONSOL` need not be defined either.

**Stop for good, for example to load from disk.** Interrupts off, 0 to `IRQEN` and `NMIEN`, 0 to `AUDC1` to `AUDC4` (`$D201`, `$D203`, `$D205`, `$D207`). If you want to use the OS again, you need its zero page back: save `$40`-`$47` before the first `music_initialize`.

## Limitations

| What | Why |
|---|---|
| **NTSC is 1 % faster and a little higher** | the tune is made for PAL. The sample interrupts have no fixed lines there |
| **XL/XE with 64 KB** | the ROM must be off for the vector at `$FFFE`. A 400/800 has no RAM there |
| **No OS while the music plays** | no disk or cassette access, no OS keyboard, no OS vertical blank |
| **All four channels are used** | sound effects only on channel 3, in place of the drums |
| **The lead has one voice** | channels 1 and 2 are joined for the exact pitch. Chords are quick arpeggios |
| **One tune for each normal player** | all tunes have the same labels. For more songs there is the [shared player](#several-songs-with-one-player) |
| **Speed in whole frames** | 2 or more frames for a step, so only certain BPM: 4 = 187, 5 = 150, 6 = 125, 7 = 107 |
| **Size of a song** | most: 255 bars, 256 patterns, 256 frames of samples. All limits are in the [reference](../REFERENCE.md#limits) |

## When something goes wrong

| What you notice | Look here |
|---|---|
| No sound at all | Is `SAMPLE_TIMER_INTERRUPT` written to `IRQEN` after `music_initialize`, followed by `cli`? Is `music_is_on` 1? |
| It crashes at once | Is the ROM off before the vectors are written? Does your program use `$40`-`$47`? |
| Only one short sound, then nothing | Is `music_calculate_frame` called in every frame? |
| Clicks | Is `music_output_frame` really first in the vertical blank? Is the `cli` right behind it, with the check of `$0104,x`? Is a display list interrupt or a `sei` too long? |
| The lead crackles | SID pulse: something keeps interrupts off for more than 256 cycles |
| The music slows down | `music_calculate_frame` misses frames, because the main loop takes too long. Call it in the vertical blank, behind the `cli` |
| A beat counts twice on NTSC | ask `music_has_moved` first |
| Error `Undeclared label` for a `pulse_...` or `channel_3_...` name | player and tune are not from the same export |

## What was tested

In Altirra, 800XL, everything with PAL and with NTSC:

- `eu_flag.xex` and `minimal.xex`: the same values as in the tracker, for 250 to 300 frames each.
- On NTSC: 32 or 33 samples in every frame, 32.75 on average, for 700 frames. That is exactly one sample every 8 lines.
- The lines of the interrupts, also with `SAMPLE_TIMER_START_VCOUNT = 127`.
- `music_calculate_frame` in the vertical blank, starting again (also with the SID pulse), the sound effect (PAL only), and the player without the OPTION key: the music has the right values in all of them.
- Four display list interrupts in every frame, each with two `WSYNC`: no sample was lost.
- `five_songs.xex`: all five songs, changed with the keys 1 to 5, the joystick, SELECT and START, 160 frames after each change: the same values as in the tracker.
- The five compilations: all 87 songs, chosen with their keys (simulated key registers), 100 frames after each change, and changes with the joystick, SELECT and START: the same values as in the tracker, on PAL and NTSC. Also started with BASIC on.
- Reading the keyboard, in two parts, because the test tool can press keys only while the keyboard interrupt is on: the program with simulated key registers, and a test copy with that interrupt on and real key presses of the emulator.
- EU flag: every star is drawn before the beam reaches it.

In a simulator of the 6502 that counts cycles: the player with all 99 demo songs over their full length, 403,024 frames. It gives the numbers under [CPU time](#cpu-time), and volume, pitch, samples and pulse widths were the same as in the tracker in every frame. Jumping to a bar was tested there too. The shared player went through the same test with all 99 songs, three in memory each time, with changes between them: no difference. The 87 songs of the compilations were also unpacked by the finished programs and played to the end: no difference.

**Not tested:** a real Atari, neither PAL nor NTSC, and going back to the OS. Those come from the hardware manual.

How the player works inside, and all tables of the tune: [reference](../REFERENCE.md#how-the-player-works).
