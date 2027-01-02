# Stadium lights - the band on the Atari
Three long-haired Peeks play the demo song "Stadium lights" of the Hardbass tracker. Atari XL/XE, 64 KB, PAL and NTSC.

`stadium_band_packed.xex` is the same program as `stadium_band.xex`, packed with Exomizer.

- A warning is typed on the BASIC screen, then a counter runs from 10 to 0 in the lower right corner. The space bar starts the show at once.
- Everything the band does comes from the music: after `music_calculate_frame` the program looks at the events of the next frame and shows them when this frame sounds.
- Picture: ANTIC mode 4 with four character sets and new colors in nearly every row: a small display list interrupt for each one, so short that the sound never makes it late. If a sound interrupt swallows one of them, or the vertical blank, `find_lost_interrupt` makes up for it in the same line. The purple hair of the bassist is made of the four players.

Build: `python make_band.py` (needs Python with numpy, Node.js, `C:/coding/mads.exe`; Exomizer 2.0.9 for the packed file).

| File | What |
|---|---|
| `stadium_band.asm` | the program |
| `band_drawings.py` | the drawings and poses |
| `band_atari.py` | turns them into characters and players |
| `make_band.py` | puts everything together; `make_band.py folder` builds the test version with `test_log.inc` |
| `band_tables.inc`, `band_colors.inc`, `band_switches.inc`, `stadium_music.inc`, `*.bin` | made by `make_band.py` |
