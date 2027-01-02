# Hardbass tracker

A music tracker for the Atari XL/XE in one HTML file: hard kick and bass samples, a lead and drums, all on the POKEY chip. Write a song in the browser and export it as a program for the Atari.

![The tracker with a demo song](img/tracker.png)

## Start

1. Download [hardbass_tracker.html](hardbass_tracker.html) (on its page: **Download raw file**) and open it in a browser. There is nothing to install, and it works without internet.
2. Click **Play from start**: a demo song is already open.
3. Click **New song** and follow the first of the [ten tutorials](tutorials/TUTORIALS.md). It takes seven steps to a beat.

## What it can do

| | |
|---|---|
| **Kick and bass** | 4 bit samples, calculated from your settings: kicks, filtered basses, pads, distorted guitars, voices, or your own WAV |
| **Lead** | one voice with exact 16 bit pitch: arpeggios, chords, glide, vibrato, ADSR, and a pulse sound like the C64's SID. Or a deep [filter bass](MANUAL.md#filter-bass) that plays on under the kick |
| **Drums** | hats, claps and toms, or a second melody |
| **Demo songs** | 111 in 11 groups with a search, from hard trance to metal, Latin, karate games and film music |
| **Export** | `.xex` for the Atari, packed, `.asm` for MADS, two include files for your own program, `.wav` |
| **Import** | Amiga `.mod`, FastTracker `.xm` and RMT songs (experimental: an arrangement, not a copy) |
| **Page** | nine languages, [seven colour themes](#colour-themes), tooltips, also for phones and tablets |

## Colour themes

| **Tracksuit blue**<br>![The tracker in the theme Tracksuit blue](img/theme_tracksuit.png) | **Concrete**<br>![The tracker in the theme Concrete](img/theme_concrete.png) |
|---|---|
| **800XL brown**<br>![The tracker in the theme 800XL brown](img/theme_xl.png) | **Green screen**<br>![The tracker in the theme Green screen](img/theme_green.png) |
| **Workbench grey**<br>![The tracker in the theme Workbench grey](img/theme_workbench.png) | **Daylight**<br>![The tracker in the theme Daylight](img/theme_daylight.png) |
| **High contrast**<br>![The tracker in the theme High contrast](img/theme_contrast.png) | Choose it in the menu **Theme:**. The browser remembers it. |

## On the Atari

- XL/XE with 64 KB, PAL and NTSC. The same file runs on both: on NTSC the song is 1 % faster and 16 to 19 cents higher.
- The player needs 752 to 1,124 bytes, only 8 of the zero page, and about 21 raster lines in a PAL frame, with the SID pulse 35 on average.
- It uses all four POKEY channels: 1 and 2 together for the lead, 3 for the drums, 4 for the samples.
- For your own demo or game, export the two `.inc` files. See [Programming](#programming).

The exports are tested in the Altirra emulator, not yet on a real Atari.

## Programming

You can play your songs in your own program. The folder [programming](programming/README.md) has everything for it:

| | |
|---|---|
| [Guide](programming/README.md) | the three calls, memory, interrupts, CPU time, POKEY, recipes, limitations |
| [Player](programming/player/hardbass_player.inc) | the source, for MADS |
| [Minimal program](programming/minimal/minimal.asm) | the shortest program that plays a song |
| [EU flag](programming/eu_flag/eu_flag.asm) | a complete example: the stars shake to the kick and the snare of "Ode an die Freude" |
| [Five songs, one player](programming/README.md#several-songs-with-one-player) | a player for several songs in memory, with an example |
| [Compilations](programming/README.md#compilations) | five programs with 87 demo songs, raster bars and shaded text lines |

[![The flag of Europe on the Atari](programming/eu_flag/eu_flag.png)](programming/README.md#example-eu-flag)

## Documentation

| | |
|---|---|
| [Tutorials](tutorials/TUTORIALS.md) | ten lessons, each with an example song |
| [Manual](MANUAL.md) | every button and setting, with pictures |
| [Programming](programming/README.md) | the player in your own demo or game, with an example |
| [Reference](REFERENCE.md) | limits, demo songs, player, file format, source files, tests, versions |
| [Changelog](CHANGELOG.md) | what is new in each release |

## Changing the tracker

`hardbass_tracker.html` is made by a script, so do not edit it. Change the sources, such as `ui.template`, `core.js` or `player.inc`, and run:

```
python build.py
```

You need Python 3 and [MADS](https://github.com/tebe6502/Mad-Assembler). `build.py` expects it as `C:/coding/mads.exe`. More under [Building](REFERENCE.md#building).

## Credits

Vibe coded by Heaven based on HARD's hard bass routine.

Exported programs are packed with the method of [Exomizer](https://bitbucket.org/magli143/exomizer/wiki/Home) by Magnus Lind and contain an altered version of its unpacker.
