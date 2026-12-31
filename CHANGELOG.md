# Changelog

What is new in each release. The packages are on the [release page](https://github.com/heaven6502/hardbass-tracker/releases).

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
