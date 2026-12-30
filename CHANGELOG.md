# Changelog

What is new in each release. The packages are on the [release page](https://github.com/heaven6502/hardbass-tracker/releases).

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
