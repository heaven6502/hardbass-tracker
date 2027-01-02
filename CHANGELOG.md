# Changelog

What is new in each release. The packages are on the [release page](https://github.com/heaven6502/hardbass-tracker/releases).

## 1.4.0011 (2027-01-02)

- Fixed: the piano on the screen shows the octave of the new channel at once when you click into another column. Before, it kept the old octave until you used the arrow keys or chose a sound. The notes written were always the ones the keys showed, so your songs are not affected.
- The player and the exported programs have not changed.

## 1.4.0010 (2027-01-02)

- New: the `.xex` export is packed with the method of [Exomizer](https://bitbucket.org/magli143/exomizer) by Magnus Lind. The file unpacks itself in about a second, then the music starts. The 111 demo songs are 40 to 73 % of their size before, 4.7 KB on average.
- Fixed: exported programs (.xex and .asm) could lose a vertical blank now and then, and the music rested for a frame. It happened with the SID pulse, about once in 1,000 to 3,000 frames, measured in Altirra with "Allow BRK/IRQ to block NMI". That option imitates the real processor. Export your songs again to get the fix.
- Fixed: the colors of the [five compilations](programming/README.md#compilations) do not flicker any more, and the vertical blank is never lost there.
- New example `stadium_band`: three long-haired Peeks play Stadium lights, in time with the music.
- For programmers: the guide explains [how a vertical blank gets lost](programming/README.md#a-lost-vertical-blank) and what to do. The player has not changed.

## 1.4.0006 (2027-01-01)

- New: the [filter bass](MANUAL.md#filter-bass), a deep, growling bass that plays on under the kick. It uses POKEY channels 2+4, and the samples move to channel 1. Switch it on for a song with **Channels**, the first line of the Lead tab. It works in all exports, on PAL and NTSC.
- New: a [window for the demo songs](MANUAL.md#demo-songs) with 11 groups and a search for title, style and speed. Listen to a song without closing the window, or play a whole group.
- 12 new demo songs, 111 in all: six with the filter bass, five with big beat and breakbeat, and Fractured, made from the Amiga module by Azazel.
- The theme menu has a label, and on phones the menus of the sounds use the full width.
- Fixed: a saved file of the demo song "Red sun, best of three" could not be opened again.
- The manual has new sections and new pictures.
- For programmers: start the samples with `SAMPLE_TIMER_INTERRUPT` instead of 4 if your tune has the filter bass, see the [programming guide](programming/README.md#filter-bass). The player for several songs cannot play the filter bass. Players and exports of other songs work as before.
- Songs with the filter bass need tracker 1.4 or newer.

## 1.3.0075 (2026-12-31)

- New: [five compilations](programming/README.md#compilations) with 87 of the 99 demo songs, each a single file for 64 KB: trance and rave, games and Amiga, disco and pop, hard and guitar, film and world. With raster bars that follow the music, and shaded text lines. For PAL and NTSC.
- `pack_songs.py` makes a compilation of your own songs.
- `five_songs`: the keys 1 to 5 choose the song too.
- `five_songs`: song 4 is Iron planet (Turrican style) now, song 5 is Above the clouds (dream trance).
- Tracker and players work as before.

## 1.3.0074 (2026-12-31)

- New: a [player for several songs](programming/README.md#several-songs-with-one-player). One player in memory (929 to 1,325 bytes), and each further song needs only about 60 bytes besides its tune. For PAL and NTSC.
- New example `five_songs`: five demo songs with one player. SELECT or the joystick changes the song.
- The normal player and the exported songs work as before. Nothing to change in your programs.

## 1.3.0073 (2026-12-31)

- **NTSC:** exported songs and the player run on PAL and NTSC now, from the same file. On NTSC the song is 1 % faster and 16 to 19 cents higher. Tested in the Altirra emulator, not yet on a real NTSC Atari.
- **Fixed:** in songs with the SID pulse, a sample was sometimes played twice. The reason was the `cli` in the vertical blank handler.
- The EU flag has its own gold colour for NTSC and draws its stars from top to bottom.
- The player is 120 bytes longer: 752 to 1,124 bytes. On PAL it needs the same time as before, and still 8 bytes of zero page.
- The programming guide has a new chapter about PAL and NTSC.

**If you already use the player:** export player and tune again, both together. Change the `cli` in your vertical blank handler as in the [guide](programming/README.md#the-three-calls). For effects on a beat, ask `music_has_moved` first.

## 1.3.0072 (2026-12-30)

- The player uses only 8 bytes of zero page (`$40`-`$47`) instead of 62. You can move each of the four pointers.
- The player is now 632 to 1,004 bytes, variables included. It needs less than one raster line more per frame.
- The EU flag example, the minimal program and the programming guide are updated.
- This changelog.

**If you already use the player:** export player and tune again, both together. Use names such as `current_bar` instead of fixed addresses such as `$62`. The old short names still work.

The songs sound the same as before.

## 1.3.0071 (2026-12-30)

First release.

- The tracker with 99 demo songs, in nine languages
- Manual, and ten tutorials with an example song each
- Export as `.xex`, `.asm`, `.wav`, and as include files for your own program
- New: the [programming guide](programming/README.md), with the source of the player, a minimal program and the EU flag as an example
- New: five calm trance songs at 125 BPM with SID leads; Triumph of the legions and Nine moons, one rebel are reworked

Older versions are in the [reference](REFERENCE.md#versions).
