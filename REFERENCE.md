# Hardbass tracker: reference

Everything in detail. For a short overview see the [README](README.md).

A music tracker for the Atari XL/XE (64 KB, PAL and NTSC) in one HTML file. It plays 4 bit kick and bass samples, a 16 bit lead and a noise or tone channel, and exports programs for the Atari.

Vibe coded by Heaven based on HARD's hard bass routine.

**[The manual](MANUAL.md) explains every button and setting**, with pictures and a first song step by step. `manual.html` is the same as a web page.

Open `hardbass_tracker.html` in a browser. There is nothing to install. The other files are only needed to change the tracker.

Version 1.4. The version, with a build number (`1.4.0001`), is shown under the name.

**Part 1, using it:** [Quick start](#quick-start) · [Channels](#channels) · [Window](#window) · [Keyboard shortcuts](#keyboard-shortcuts) · [Kick and bass](#kick-and-bass) · [Lead](#lead) · [Drums and tones](#drums-and-tones) · [Roots and chords](#roots-and-chords) · [Files](#files) · [Export](#export) · [Import MOD, XM and RMT](#import-mod-xm-and-rmt-experimental) · [Limits](#limits) · [Demo songs](#demo-songs)

**Part 2, inside:** [Source files](#source-files) · [Building](#building) · [Player in your own program](#player-in-your-own-program) · [How the player works](#how-the-player-works) · [Tables](#tables-of-the-music-file) · [Atari program](#atari-program) · [Tests](#tests) · [Versions](#versions)

---

# Part 1: using the tracker

## Quick start

1. On the first start the demo song Breadbin heroes is open, ready to play. Choose another one under **Demo songs**, or click **New song**.
2. Click **Play from start**, or press Space to play from the cursor. **Play all demo songs** plays them all in a row and starts over.
3. Click a step in the pattern and play notes with the keyboard or the piano.
4. Write **Title** and **Author** above the song list.
5. **Save file** keeps the song: choose folder and name in the dialog (Chrome and Edge on a computer; other browsers download the file). **Export** makes a program for the Atari and asks in the same way.

The browser remembers the current song. Save a file anyway: clearing the browser data deletes it.

**Learn step by step:** the folder [tutorials](tutorials/TUTORIALS.md) has ten short tutorials, each with an example song to open.

## Channels

| Column | POKEY channel | What it plays |
|---|---|---|
| Kick and bass | 4 | samples, 4 bit, 15.6 kHz / 8 = 1,945 samples a second |
| Lead | 1+2 joined | one voice, 16 bit pitch, so every note is in tune |
| Drums | 3 | noise (hats, clap), or since 1.3 a tone with 8 bit pitch |

**Filter bass**, since 1.4, a switch for the whole song (**Channels** in the Lead tab):

| Column | POKEY channel | What it plays |
|---|---|---|
| Kick and bass | 1 | the same samples |
| Lead | 2+4 | channel 4 is a square. Every tick of its timer also sets the high pass filter of channel 2, so channel 2 is a pulse one octave higher. The two are 0 to 4 steps apart, and the distance changes in every frame: that moves the width of the pulse |
| Drums | 3 | the same noises and tones |

Channels 1, 2 and 4 use the 15.6 kHz clock, so the bass has 8 bit pitch: within 8 cents for deep notes, coarse for high ones. Formula: 1,773,447 / 228 / (AUDF4 + 1) Hz on PAL.

Why there is no fourth voice: in a song with a normal lead, the lead needs two channels for exact pitches, and channel 4 is both the loudspeaker of the samples and their timer.

**Vol** under each channel is its master volume, 0 to 15. Every volume in the song is multiplied by it / 15, so nothing gets louder than this value. A new song has 15, 10, 15. It is part of the song, works in all exports and costs no time on the Atari. **Mute** only works in the tracker.

On phones and other touch screens the volumes and **Mute** stand in their own block above the pattern. All sliders there are 44 pixels high and as wide as the panel, with **-** and **+** for single steps. A swipe up or down over a slider scrolls the page and leaves the value as it was.

## Window

- **Clear song**, next to New song: removes all bars and patterns, keeps sounds, instruments, drums, roots, chords, speed and volumes.
- **Song**: one line for each bar, with the numbers of its three patterns and its root. The same pattern can be used in many bars. **Insert bar** adds an empty bar, **Repeat bar** a second one with the same patterns. **Loop from here** sets the bar where the song goes on after the end.
- **Bar**: the patterns of the selected bar, 16 steps. Changing a pattern changes it in every bar that uses it; the text above says how many. **New** gives the bar an empty pattern, **Copy** its own copy.
- **Speed**: frames for each step, 2 to 12. A smaller number is faster. BPM = 748 / speed, shown behind it.
- **Play all demo songs**: every demo song once, then from the beginning again, also in a background tab. **Next song** skips one. Stop and Undo bring back your own song; a demo song that you changed meanwhile is in Undo too.
- **Time**: position / length. The file name is next to it.
- **Theme:**, left of the language: Tracksuit blue, Concrete, 800XL brown, Green screen, Workbench grey, Daylight, High contrast. The choice is kept in the browser, not in the song.
- **Tooltips:** hold the mouse over a button or a setting, and a short text explains it, in the language of the page.
- **Language**, next to the colours: EN, DE, FR, IT, ES, HU, SR (Serbian in Latin script), PL, CS (Czech). Buttons, tips, messages and the help window change at once; song, undo and playing stay as they are. The page starts in English and keeps the choice in the browser. Names of songs, sounds and instruments, note names, exported sources and the manual are always English.
- **Memory**, at the bottom: player, song and samples.
- Bars, steps, patterns and sounds are hexadecimal, as in RMT. The Atari screen of the exports counts bars in decimal from 001.

How to read a step:

| Step | Meaning |
|---|---|
| `C-3 01` | note and number of the sound |
| `A-2 01 R` | the note is the root of the bar and changes with it |
| `--- 02` | a sound without a note, such as a kick or a hat |
| `--- --` | nothing new: the sound before goes on |
| `OFF --` | note off: silence, or the release of an ADSR instrument |

## Keyboard shortcuts

The **Help** button in the tracker shows the same list.

| Key | What it does |
|---|---|
| Space | play from the cursor, stop |
| Ctrl + Space | play from the start |
| Shift + Space | loop this bar |
| Z to M, Q to P | two rows of piano keys, by position. With Shift: only listen |
| Piano on the screen | a click writes the note, a right click only plays it |
| Enter | bass: root of the bar. Lead: last note or the selected chord. Drums: the selected sound |
| 1 | note off (kick and bass, lead) |
| 1 to 9, 0 | in the drum column: the sounds, and note off |
| Delete | clear the step |
| Arrows, Page up, Page down | move in the pattern, change the bar |
| - and = | octave down, up |
| Ctrl + C, Ctrl + V | copy, paste the pattern of this channel |
| Ctrl + Z, Ctrl + Y | undo, redo |

Enter in the title or author field leaves the field, so that the keys work for the tracker again.

## Kick and bass

Kicks and basses are calculated from their settings; voices are loaded. There are four kinds:

- **Kick**: a falling sine with noise. Snares are kicks with more noise.
- **Bass**: saw, square and sine through a filter. It can play one note, a note between the kicks or three notes, and it can have a **pad**: chords mixed into the same samples, with the pad notes of the root.
- **Guitar**: plucked strings through distortion and a loudspeaker. It plays notes and roots like a bass.
- **Voice sample**: a short recording. **Load WAV** takes any sound file the browser can read; **Hey**, **Oh** and **Yeah** are ready to use.

Settings of a guitar: power chord, octave or one string; distortion; loudspeaker (dull to bright); muted by hand (0.8 = short chugs); pick noise; slide in; a kick mixed in. Every different note needs its own samples: a chord of 16 frames takes 0.6 KB. For the solo there is **Add solo guitar** in the Lead tab, a SID pulse with pick noise and vibrato.

Settings of a voice sample: start and length, speed and pitch together, brightness (more high frequencies), drive (louder and rougher), and a kick mixed in. The voice plays on the same channel as kick and bass, so they are silent meanwhile; the mixed-in kick keeps the beat. It has no notes.

Samples play at 1,945 values a second, so nothing above 970 Hz is left. Vowels and shouts work; S, T and F are lost. At most 64 frames (1.3 seconds) of a file are kept. Use your own recordings or free ones.

All sounds of a song together can have 256 frames (5 seconds). Every different note of a bass needs its own samples; a kick needs them once. A pad also needs them for every root. The tab shows how many frames a sound takes.

## Lead

A lead instrument has a waveform, a way to play and a volume shape. A song can have 32 of them.

| Setting | Values |
|---|---|
| **Waveform** | Pure square, Buzz, Noise, SID pulse |
| **Plays** | single notes, arpeggio (four half tone steps), chords from the list |
| **Change** | arpeggio and chords: a new note every frame or every second frame |
| **Noise at start** | 0 to 4 frames of noise before the note, as on the C64 |
| **Glide** | off, 1 (fast) to 5 (slow) |
| **Vibrato** | 0 to 800 percent of the drawn vibrato shape, and the frame where it starts |
| **Shape** | drawn curve, or ADSR |

**Buzz** has no glide and no vibrato: POKEY plays it in tune only at certain periods. The error is up to 5 cents to B-4, 13 to B-5, 28 to B-6.

### ADSR

| Setting | Range | |
|---|---|---|
| Attack | 0-48 frames | time to the highest level |
| Decay | 0-80 frames | time to the sustain level |
| Sustain | 0-15 | level that stays until the next note or OFF; 0 = no hold |
| Release | 0-96 frames | time to silence after OFF |
| Highest level | 1-15 | |

50 frames are one second. OFF starts the release from the volume the note has at that moment, also during attack or decay. An instrument with a drawn curve is silent at once on OFF.

A release is only heard if there is room for it: put the OFF some steps before the next note.

### SID pulse

A square wave with a moving pulse width, like the SID. **Width from** and **Width to** (5 to 50 percent) are the two ends of the movement, **Width speed** (0 to 31) how fast it goes back and forth.

It needs an interrupt for every half wave, so higher notes cost more raster time:

| Note | Raster lines in a frame |
|---|---|
| C-4 | 6 |
| C-5 | 13 |
| C-6 | 26 |
| D-6 and higher | none: it plays a plain square |

Each sample also takes a little longer (21 instead of 17 lines for all 39). A song can use four different pairs of width from and to. There is no SID filter, no saw and no triangle, and still only one voice.

Only songs that use this waveform in a pattern get the longer player.

## Drums and tones

A song can have 9 sounds on this channel. Each one is of one of these kinds:

| Kind | Pitch |
|---|---|
| **Noise** | drawn, one value for each frame |
| **Tone with its own pitch** | drawn, C-1 to C-7: toms, zaps, lasers, cowbells |
| **Tone that plays notes** | from the pattern, C-1 to C-6: a second voice |

**Add a tone** has ready sounds: Tom, Zap, Laser, Cowbell, Plucked tone, Held tone. Tones also have:

- **Length**: as drawn, or the last volume stays until the next sound or OFF.
- **Noise at start**: 0 to 4 frames.

The Cowbell is one frame of noise, one frame of G-5 and a short C-5. For another key, draw other pitches. Songs saved before 1.3.0029 keep the old, ringing one.

To play notes, select a tone that plays notes, put the cursor into the drum column and use the piano keys.

**Tuning.** Tones on this channel have only 8 bits for the pitch, with a clock of 15.6 kHz. The largest error is about 14 cents at C-3, 29 at C-4 and 58 at C-5 (100 cents are a half tone). Many notes are better than that: point at a note in the pattern to see its error. For low notes and basses it is fine.

**Sharing.** Noise and tone use the same channel, and the newer sound wins. A hat ends a held note, and the note does not come back by itself.

## Roots and chords

Every bar has a **root**: a bass note and up to five pad notes. Bass steps marked `R` play the bass note, pads the pad notes. So one bass pattern works for a whole chord progression.

The **chords for the lead** have four notes and a name, up to 16 in a song. An instrument set to **Chords from the list** plays them as a fast arpeggio.

## Files

Songs are saved as `.json.hbs` (hard bass song). It is a text file in JSON. It begins with a header:

```json
{"header":{
 "type": "Hardbass tracker song",
 "format": "hardbass-2",
 "tracker": "1.3.0001",
 "saved": "2026-12-29T08:21:44Z",
 "title": "Breadbin heroes (SID)",
 "author": "Claude",
 "bpm": 125,
 "bars": 44,
 "length": "1:24"
},
```

- `tracker` is the version that saved the file, `format` the version of the data, `saved` the time in UTC.
- The header is information only. The tracker reads the song from the fields behind it and writes a new header with every save.
- Songs with the filter bass have the format `hardbass-6`. Trackers before 1.4 do not open them and say so.
- Files from version 1.0 and before, with the ending `.json` and without a header, can still be opened.
- If a file needs a newer tracker, the tracker says so and keeps the current song.

**File name.** A demo song has a name made from its title, a new song is `noname.json.hbs`, an opened file keeps its name. A name made from the title changes with the title. Exports use the same name, with underscores for spaces. If the browser renames a download to `song.json (1).hbs`, the tracker shows `song.json.hbs` when it is opened.

## Export

| Export | What it is |
|---|---|
| `.xex` | program for the Atari with title, author, time, bar and raster time. Packed, see [The packed program](#the-packed-program) |
| `.asm` | the same program as one MADS source file: `mads song.asm -o:song.xex` |
| `hardbass_music.inc`, `hardbass_player.inc` | tune and player for your own program |
| `.wav` | the song once from start to end, 44.1 kHz, without muted channels |

**Single channels:** the `.wav` export follows the **Mute** buttons. The export window says which channels are left out, and the file name gets an ending such as `_only_bass` or `_without_lead`. All other exports always have all channels, because Mute is not part of the song.

OPTION switches the music off and on in the exported program.

Always export both `.inc` files together: the player is made for the tune.

### Size and time of the player

The tracker chooses the smallest player that can play the song:

| The song uses | Player | Extra raster time |
|---|---|---|
| neither SID pulse nor tones | 752 bytes | |
| tones on channel 3 | 794 bytes | less than one line |
| SID pulse | 1,082 bytes | see [SID pulse](#sid-pulse) |
| both | 1,124 bytes | both |

With the SID pulse, the `.xex` and `.asm` programs have 2 bytes more, for the counter of the raster time.

The normal player needs about 21 raster lines in a frame, 24 at most, 17 of them for the samples. All numbers: [CPU time](programming/README.md#cpu-time).

## Import MOD, XM and RMT (experimental)

**Import MOD/XM/RMT (experimental)** makes a song out of an Amiga module (`.mod`), a FastTracker 2 module (`.xm`) or a song of Raster Music Tracker (`.rmt`). It is an arrangement, not a copy: a module has four or more free channels, the tracker has one voice for kick, snare and bass, one for the melody, and channel 3.

1. Choose the file. The window lists the samples that the module uses, with a guess what each one is.
2. Check **Use as**. The first **Listen** plays the sample of the module, the second one the sound that the tracker will use for it. **Octave** moves its notes.
3. **Make a song**. Undo brings back the song from before. Click **Import MOD/XM/RMT** again to change the choices of the same file.

| In the module | In the song |
|---|---|
| Notes | kept; the basic pitch of every sample is measured |
| Samples | not taken over: the tracker uses its own kick, snare, bass and lead sounds |
| Kick, snare and bass at the same time | the kick wins, then the snare; a held bass comes back after the drum |
| Several melodies at the same time | the strongest channel of the bar leads, the next one goes to channel 3 if no hat is there |
| **Chords (background)** | like a melody, but it leads only if there is nothing better |
| Speed | one speed for the whole song: the mean, rounded to whole frames. Swing becomes even |
| Order, jumps, pattern breaks | followed; the song list is written out in bars of 16 steps |
| Arpeggio (0xy), slide to a note (3xx) | arpeggio and glide instruments |
| Volume | two levels, and note off at silence |
| XM: volume column, key off, volume envelope | volume and slides as above; key off is a note off; an envelope that fades makes the note fade |
| Very fast rows, under 2 frames | two or more rows become one step |
| Other effects | left out |

It reads MODs with 31 samples and 4 to 32 channels, and XM files of version 1.04 (8 and 16 bit samples, several samples in an instrument, patterns of 1 to 256 rows). Not: S3M, IT, packed files, old MODs with 15 samples. If the result is too big, it leaves out the second voice, then the quiet notes, then bars at the end, and says so.

### RMT

RMT songs are made for the same sound chip, so more of them survives. The import plays the song with an exact rebuild of the RMT player and takes what is really heard:

| In RMT | In the song |
|---|---|
| Notes | the pitch that is heard, also with the 15 kHz clock, 1.77 MHz and 16 bit bass |
| Volume curve of an instrument | kept, for as long as the longest note of the song needs it; all melody instruments are made louder or quieter together |
| Volume of a note | four levels: 100, 75, 50 and 25 % |
| Arpeggio (table or envelope) | the tracker has four steps of one or two frames: patterns with two to four notes fit, longer ones are shortened, slower ones play faster |
| Chords (arpeggios) in the second voice | channel 3 gets a sound of its own for each chord, with the pitch of every frame. The tuning is coarse, up to about a third of a half tone off. A song can have 9 sounds on channel 3: if there are more chords, unused drums make room first, then the most used chords stay and the others become single notes; a message says how many |
| Waveform | clean tone or buzz; noise at the start of a note stays |
| Vibrato, portamento | vibrato and glide of the tracker, not exactly the same shape |
| Hats, claps, toms | go to channel 3 with their own noise and volume curve, one of each kind |
| Kick, snare, bass | become samples on channel 4, with the sounds of the tracker |
| Filter, other distortions, volume only | left out |
| 8 channels (stereo) | read like 8 channels of a module; a channel that doubles the melody is skipped |

It reads `.rmt` files with 4 or 8 channels, also files without names or without the Atari file header. If a file holds several tunes, it takes the first one. `.sap` and `.xex` files cannot be read.

A module belongs to its author. Ask before you publish a converted song.

## Limits

| What | Most |
|---|---|
| Bars | 255 |
| Different patterns | 256 |
| Kick and bass samples | 256 frames |
| Lead instruments | 32 |
| Different pairs of lead instrument and note | 254 |
| Different lead pitches | 256 |
| Different groups of four notes (arpeggios, chords) | 64 |
| Different vibratos | 16 |
| Different SID width movements | 4 |
| Lead volume curves together | 4,096 frames |
| Sounds on channel 3 | 9 |
| Sounds and different notes on channel 3, in songs with tones | 79 |
| Drum curves together | 256 frames |

If a song goes over a limit, the tracker says which one, and the exports are blocked.

### Security

- The page loads nothing and sends nothing. Its Content-Security-Policy forbids that, and lets only its own scripts run.
- Every song file is checked before it opens. Damaged files and files far over the limits are refused, and the open song stays. Most in a file: 2 MB, 255 bars, 512 patterns of each kind, 512 roots, 64 chords, 256 frames for one drum. Modules: 30 MB.
- The song that the browser remembers is checked in the same way. If it is damaged, the tracker starts with a demo song and says so.

## Demo songs

| Song | BPM | Shows |
|---|---|---|
| Three stripes | 187 | Buzz stab, Buzz octaves, Tremolo, Noise hit |
| Neon coast road | 107 | Glide lead (ADSR), arpeggios, echoes |
| Last night bus | 83 | Long and Slow glide (ADSR), pads |
| Acid cellar | 125 | filtered bass, Wobble (ADSR) |
| Sugar rush | 150 | Octaves, arpeggios, Short blip |
| Concrete giants | 93 | Buzz lead (ADSR), chords |
| Tunnel runner | 187 | Long (ADSR), keys |
| Too much coffee | 249 | the fastest one |
| Snow on the antenna | 62 | the slowest one: Ice bell, Paper flute (ADSR) |
| Village wedding | 150 | Accordion, Balalaika |
| Boss at the gate | 107 | Harpsichord, Power fifth (ADSR) |
| Dub under the bridge | 75 | Melodica, echoes |
| Moon base disco | 125 | Star arp, SID pulse lead (ADSR) |
| Carousel after midnight | 125 | Music box, Ghost (ADSR) |
| Zuckerwatte-Rakete | 187 | happy hardcore, own melody |
| Ode an die Freude (Hardcore) | 187 | Beethoven's melody, also used by `../euflag` |
| Breathing machine (ADSR) | 125 | seven ADSR instruments |
| Breadbin heroes (SID) | 125 | SID pulse |
| Arcade rumble (3rd voice) | 150 | tones and a second voice on channel 3 |
| Iron planet (Turrican style) | 150 | Hero lead (SID), fast arps, Laser run; an own tune |
| Moonlit rooftops (Last Ninja style) | 107 | Koto, Reed flute (SID), low toms; an own tune |
| Palm avenue (OutRun style) | 125 | Brass, Sun lead, cowbell and toms; an own tune |
| Inside the hive (R-Type style) | 125 | Hull stab, Crawler, Force (all SID); an own tune |
| Falling blocks (Korobeiniki) | 187 | Russian song of the 19th century, known from Tetris |
| Mountain king (Cavern) | 150 | Grieg, 1875, known from Manic Miner; the end runs twice as fast |
| Docking waltz (Blue Danube) | 187 | Johann Strauss, 1867, known from Elite; a waltz, 24 patterns for 32 bars |
| Greetings scroller (Amiga chip style) | 150 | Chip lead, arpeggios of three notes |
| Copper sunrise (Amiga demo style) | 125 | string chords as samples, breakbeat, a lead with its own echo |
| Filled vectors (Amiga rave style) | 150 | Hoover, piano stabs, breakbeat |
| Credits and starfield (Amiga ballad) | 93 | Pan pipe, long string chords (200 frames of samples) |
| Banners on the wall (Amiga march) | 107 | brass, strings as samples, kettledrum and field drum on channel 3 (190 frames of samples); an own tune |
| Fleet leaving orbit (Amiga space epic) | 125 | a wide lead (SID) in long notes, long string chords, fast runs (180 frames of samples); an own tune |
| Wings of steel (Amiga jet shooter) | 150 | galloping bass, two leads (SID) that answer each other; the last chorus goes up a whole tone; an own tune |
| Dragon over the fjord (Amiga quest) | 150 | 12 steps are a bar, 3 patterns are 4 bars, so it feels like 100; horn, harp, kettledrum (222 frames of samples); an own tune |
| Crown for the winner (Amiga victory) | 93 | fanfare, golden horn, strings as samples (222 frames of samples); an own tune |
| Mushroom meadow (Super Mario style) | 150 | oom-pah and walking bass, a bass solo; an own tune |
| Dino picnic (Yoshi's Island style) | 125 | bass that jumps up at every note, bongos, music box, second voice on channel 3; an own tune |
| Bubble reef (water level waltz) | 125 | a waltz, chords broken by the bass, no kick at first (134 frames of samples); an own tune |
| Lava castle (platform boss style) | 150 | bass in 16ths, organ (SID), harpsichord; an own tune |
| Squadron at dawn (vertical shooter) | 187 | galloping bass, bugle, toms; an own tune |
| Bullet curtain (bullet hell style) | 249 | bass between the kicks, fast runs; an own tune |
| Hangar of teeth (90s ego shooter) | 125 | the bass plays the riff like a guitar, muted and open; an own tune |
| Loops and rings (fast hedgehog style) | 150 | slap bass in octaves, piano chords as samples; an own tune |
| Fists of jade (fighting game style) | 107 | breakbeat, orchestra hits as samples, toms; an own tune |
| Hey oh yeah (voice samples) | 150 | voices as samples, one with a kick mixed in; an own tune |
| Launch window (hard trance) | 150 | pads that pump with the kick, arpeggios in 16ths, a gated lead, break and snare roll (210 frames of samples); an own tune |
| Above the clouds (dream trance) | 125 | plucked motif with echo, slow lead, soft pads (238 frames); an own tune |
| Sea of tranquility (moon trance) | 125 | bell, a far voice (sample), long pads (238 frames); an own tune |
| Far side, no signal (acid trance) | 150 | acid bass of three sounds that open step by step, SID signal; an own tune |
| Escape velocity (dark rave trance) | 125 | buzz riff, chord stabs as samples, claps; an own tune |
| Garage thunder (electric guitar) | 150 | power chords, muted chugs, single strings, solo guitar (230 frames of samples); an own tune |
| Stadium lights (guitar anthem) | 107 | long guitar chords with a kick in them, octave riff, solo (239 frames of samples); an own tune |
| Grey cathedral (Depeche Mode style) | 125 | sequencer bass, low voice (SID), pipe hits on channel 3, choir; an own tune |
| Paper hearts (80s synth pop) | 150 | bass in octaves, bubbling SID hook, synth brass; an own tune |
| Ferry to Rimini (italo disco) | 125 | galloping octave bass, brass, toms; an own tune |
| Sunset grid 1986 (synthwave) | 107 | bass in 16ths, big gated snare, wide SID lead; an own tune |
| Rain on the phone box (80s ballad) | 93 | soft bass, strings as samples, bells (200 frames); an own tune |
| Strobe heart (eurodance anthem) | 150 | jumping SID hook, running bass, fog pads, pumping chords in the last chorus (206 frames of samples); an own tune |
| Taxi to the disco (eurodance) | 125 | talking verse, Hey and Oh, chord stabs as samples; an own tune |
| Candy floss pier (happy eurodance) | 150 | F major, a hook of bells; the last chorus goes up a whole tone; an own tune |
| Red lamp turning (dark eurodance) | 150 | buzz riff in 16ths, two-tone horn, toms; an own tune |
| Last kiss on platform nine (eurodance) | 125 | bell motif with echo, soft chords, slow lead (196 frames of samples); an own tune |
| Velvet cellar (deep house) | 107 | chords of four notes with a ninth, drawbar organ, rim and snap, a deep "Ah"; an own tune |
| Mirror ball loop (French house) | 125 | chords as samples that duck under every kick, strings in octaves, talk box (SID) (157 frames of samples); an own tune |
| Sunday piano (piano house) | 125 | piano chords three against four, a singer on "Ah"; an own tune |
| Jack the silver box (acid house) | 125 | acid line on the SID pulse, box drums, rims and toms, very deep voices; an own tune |
| Top deck, back seat (2-step garage) | 150 | broken beat without a kick on every beat, wobbling sub bass, chopped voices; an own tune |
| Fire on the corner (salsa) | 93 | claves, congas and timbales, a bass that comes early, piano in octaves, trumpet, "Olé"; two bars in a pattern, so it feels like 187; an own tune |
| First float at sunrise (samba) | 107 | surdo as samples, sticks, cuica, whistle, cavaquinho, flute; an own tune |
| Balcony with sea view (bossa nova) | 68 | no kick: nylon guitar as samples, rim, flute, vibraphone; two bars in a pattern, so it feels like 136; an own tune |
| Old wood, red dress (tango) | 107 | no drum kit: marching bass and piano, 3-3-2 rhythm, bandoneon, violin, second voice on channel 3; an own tune |
| Hot asphalt (reggaeton) | 93 | dembow beat, sub bass, steel drum, a guitar with tremolo, marimba, congas; an own tune |
| Iron foundry (thrash metal) | 187 | muted guitar chords with the kick in the same sample, twin lead, a solo in 16ths (189 frames of samples); an own tune |
| Procession of rust (doom metal) | 68 | guitar chords that ring for half a second, church bell, organ, one fast part (207 frames of samples); an own tune |
| Big hat, busy thumb (slap funk) | 107 | slap bass with thumb and pop, clavinet, horn chords, saxophone; an own tune |
| Silver boots landing (synth funk) | 93 | rubber synth bass, wide claps, a high wobbling lead, "Oh" and "Yeah" (184 frames of samples); an own tune |
| Lamps in the alley (oriental dance) | 125 | scale with a flat second (hijaz), maqsum rhythm on a goblet drum, oud, ney, zurna, finger cymbals; an own tune |
| Hundred dancers (Indian film dance) | 107 | sitar over a drone, tabla, dhol, bamboo flute, santoor, "Hey"; an own tune |
| Cherry blossoms (Sakura) | 150 | old Japanese song, author unknown: koto, shakuhachi, taiko, wood block; 14 bars, the middle part is own |
| Bare feet on stone (karate game style) | 93 | taiko and wood blocks, shakuhachi, koto, shamisen (SID), "Hey" (169 frames of samples); an own tune |
| Red sun, best of three (karate game style) | 107 | a running bass, a long SID lead, a scale with a flat second (177 frames of samples); an own tune |
| Market street kicks (Street Fighter style) | 150 | Chinese, five notes: pipa, erhu, wood blocks, "Hey"; an own tune |
| Lemon trees, black car (mafia film style) | 93 | a waltz in 12 patterns for 16 bars: mandolin tremolo, trumpet, accordion; an own tune |
| Nine moons, one rebel (space fanfare) | 150 | SID horn that shoots up and holds, answers on channel 3, galloping bass, runs in 16ths, bright major chords (163 frames of samples); an own tune |
| Triumph of the legions (POKEY fanfare) | 125 | built like the title music of early POKEY games: trumpet, second trumpet on channel 3 and chords with a buzzing bass as samples play one rhythm, every note is cut off, long notes have a soft echo; drums from the first bar (219 frames of samples); an own tune |
| Ice, no olive (spy film style) | 107 | twang guitar (SID), brass stabs, vibes, bongos; an own tune |
| Two shadows at noon (spaghetti western style) | 150 | whistle, galloping guitar as samples, church bell, "Hey" (205 frames of samples); an own tune |
| Sunrise in space (Zarathustra) | 125 | the beginning of Also sprach Zarathustra by Richard Strauss, 1896, shortened, known from 2001; the dance after it is own (225 frames of samples) |
| Helicopters at dawn (Ride of the Valkyries) | 150 | Wagner, 1856, known from Apocalypse Now; 9/8, 9 patterns for 8 bars, the middle part is own |
| Mask, horse, apple (William Tell gallop) | 150 | Rossini, 1829, known from the Lone Ranger; two bars in a pattern, the middle part is own |
| Calm trance (SID lead) | 125 | the old song Calm trance with a SID lead instead of the plain long tone |
| Night train along the coast (calm trance) | 125 | the sounds of Calm trance: rolling bass with a swelling chord, soft kick, plucked notes with echoes; a wide SID lead; an own tune |
| Harbour of glass (calm trance) | 125 | the same sounds, a narrow SID lead like a reed; an own tune |
| Lighthouse at four (calm trance) | 125 | the same sounds, a SID lead that breathes slowly, bass in 16ths in two parts; an own tune |
| Slow satellites (calm trance) | 125 | the same sounds, a SID lead and a second one chopped into eighths; an own tune |
| Bass bin demolition (big beat) | 107 | a distorted bass guitar with the kick in it is the tune; broken beat with quiet ghost snares, siren, organ, scratches, "Yeah" (222 frames of samples); an own tune |
| Fuse box (breakbeat punk) | 150 | power chords with the kick in them, a snarling SID lead, an alarm, "Hey" (167 frames of samples); an own tune |
| Field behind the motorway (breakbeat) | 150 | hoover, piano, a squeaky voice, "Ah" as a stab; an own tune |
| Something in the drains (dark breaks) | 125 | growling bass on a scale with a flat second, water drops, a slow breath (155 frames of samples); an own tune |
| Four crates of records (big beat) | 107 | slapped bass, brass, electric piano, scratches, "Oh" and "Yeah" (166 frames of samples); an own tune |
| Humming transformer (filter bass) | 125 | the growling bass of the first test, chord stabs, "Hey", a plucked tune on channel 3; an own tune |
| Lift to the cellar (filter hardbass) | 150 | a donk on the off beat and the filter bass under it, "Hey" and "Oh"; an own tune |
| Magnet tunnel (filter psytrance) | 150 | kick and three short basses after it, 16 frames of samples; an own tune |
| Loose floorboards (filter breakbeat) | 125 | a broken beat with ghost snares and scratches, "Yeah"; an own tune |
| Solder and chrome (filter electro) | 125 | octaves with a fast sweep, chords as samples; an own tune |
| Night shift, forty dials (filter bass) | 93 | slow, the pulse sweeps all the time; an own tune |
| Fractured (Amiga module) | 150 | made from the MOD by Azazel: SID lead, the sung voice as a melody, arpeggio stabs, chords under the bass; without the telephone intro |
| Hardbass | 150 | the first song of the tracker |
| Gated trance | 125 | chopped pads |
| Calm trance | 125 | long pads |
| Dream | 107 | soft pads |


---

# Part 2: inside

## Source files

| File | What it is |
|---|---|
| `hardbass_tracker.html` | the finished tracker, made by `build.py`: do not edit it |
| `ui.template` | the page, without tunes and code: not for opening |
| `core.js` | sounds, song format, player in JavaScript, POKEY model, exports, `VERSION` |
| `mod.js` | reads MOD and XM modules and converts them |
| `rmt.js` | reads RMT songs, with a rebuild of the RMT player |
| `player.inc` | the player for the 6502 |
| `host.asm` | the program around it for the `.xex` and `.asm` exports |
| `exo.js` | packs the `.xex` export |
| `unpack_host.asm`, `exodecrunch3.inc` | unpack it on the Atari |
| `test_packed.js` | `node test_packed.js atari 0 1`: packs all demo songs, unpacks them with the real 6502 code in a small simulator and compares the memory |
| `songs.js`, `songs.json` | 107 of the 111 demo songs: text patterns, and the result. Fractured comes from `modules/`. A new song also needs a place in `GROUPS` in `ui.template`; `build.py` checks it |
| `voices.js` | calculates the voices hey, oh, yeah, ah and olé for the demo songs (formant synthesis, no recordings) |
| `presets.py`, `presets.json` | the four oldest demo songs, converted once from `../leaf3d` |
| `languages.txt` | all texts of the page in English, German, French, Italian, Spanish, Hungarian, Serbian, Polish and Czech |
| `languages.py` | reads and checks them for `build.py` |
| `build.py` | puts everything together |
| `README.md`, `REFERENCE.md`, `CHANGELOG.md` | the front page of the repository, this text, and what is new in each release |
| `MANUAL.md`, `img/` | the manual and its pictures |
| `manual.py`, `manual.html` | makes one web page out of the manual (and one out of the tutorials); do not edit the page |
| `programming/` | the player for your own programs: guide, source, minimal program, the EU flag as an example, the player for several songs with its example, and five compilations with 87 packed songs. `make_shared_player.py` makes that one from `player.inc`, so change only `player.inc`. `python programming/build.py` makes all of it that is not written by hand (needs numpy). Run it after a change of the player or of `ode` |
| `release.py` | packs tracker, manual, tutorials and `programming/` into `dist/` for a release |
| `tutorials/` | ten tutorials with an example song each: `TUTORIALS.md`, `tutorials.html` and ten `.json.hbs` files, all made by `make_tutorials.js` and `manual.py` |

## Building

Do not change `hardbass_tracker.html` by hand: `build.py` writes a checksum of its scripts into the page, and the browser runs no script that does not fit. Change the sources and build.

Needs Python 3, Node.js (only for `songs.js`) and MADS as `C:/coding/mads.exe`.

```
node tutorials/make_tutorials.js   only after a change in the tutorials, or in the sounds of a new song; then python manual.py
node songs.js        only after a change in songs.js: writes songs.json
node songs.js moon   the same, but plays and reports only this song (all songs take 40 s)
python presets.py    not needed again: wrote presets.json from ../leaf3d
python build.py      always: writes hardbass_tracker.html
python manual.py     only after a change in MANUAL.md or img: writes manual.html, checks the links
```

`build.py` assembles `host.asm` four times (without and with `WITH_SID_PULSE` and `WITH_CHANNEL_3_TONES`) and puts the four programs into the page. The `.xex` export takes the right one and fills in the tune, so the browser needs no assembler.

### The packed program

`packedXexFile` in `core.js` takes the normal program (`xexFile`), makes one piece of memory of it, from `$2000` to the end of the samples, and packs it with `exo.js`. That is a packer of its own in JavaScript which writes the stream of Exomizer 3, as `exomizer mem -c -M255` does. Five programs of 18 to 46 KB came out 0.2 to 1.1 % larger than with Exomizer 3.0.2 itself.

`unpack_host.asm` stands in front of the packed data. It switches off the picture, the interrupts and BASIC, copies the unpacker to `$0480`, moves the packed data down and unpacks it over itself, from the end to the start. This takes up to 1.9 million cycles, about a second. It uses `$0110-$01AB` for tables and the zero page `$A7-$A8`, `$AE-$AF`, `$FC-$FF`. Then it starts the program as if it had been loaded that way.

Rules for changes:

- `Player.frame()` in `core.js` and `music_calculate_frame` in `player.inc` must do the same. Change both or none.
- New features of the player go into a conditional part. A song that does not use them must give the same program as before (`xexFile`), byte for byte.
- The version has two parts, for example `1.3.0001`. `1.3` is `VERSION` in `core.js`: raise it only for a real new version, by hand, and add it to [Versions](#versions). `0001` is the build number: `build.py` raises it by itself if the page has changed, and starts again at 0001 after a new `VERSION`. It reads the last number from `hardbass_tracker.html`, so do not delete that file.
- Raise the song format only if older trackers cannot read the data any more.
- `programming/` has its own copies of the player and of the tune `ode`. Run `python programming/build.py` after changes to them.

**Languages.** English texts stand in the source, inside `_t('...')`; values go in as `{0}`, `{1}`: `_t('Bar {0} of {1}', a, b)`. Messages of `core.js`, `mod.js` and `rmt.js` stay plain English there and are translated by `_m(message)`. `languages.txt` has nine lines for every text: `en` is the key, then `de`, `fr`, `it`, `es`, `hu`, `sr`, `pl`, `cs`. The build stops if a text has no translation, a translation is not used any more, or a `{0}` or a tag is missing; `python languages.py` does only this check. For another language: one more line in every block, its code in `CODES` (`languages.py`), and an entry in `LANGS` and `LOCALE` (`ui.template`).

**Touch screens.** The rules are in one block of the style sheet, for `max-width:760px` or `pointer:coarse`. `drawMixer()` makes the volume block; `setVol` and `muteButton` keep it and the columns the same. Every slider of the panel (`.sl`) gets its **-** and **+** at the end of `drawPanel()`; with a mouse they are hidden.

**Colour themes.** Each theme is one line `html[data-theme=...]` near the top of `ui.template`, with a value for every colour; its name is in `THEMES`. The names of the colours come from the first theme: `white` is the text and the selected button, `ink` the dark fields, `yellow`, `cyan` and `violet` the three channels. In the light themes `white` is therefore dark and `ink` light. Canvas drawings take their colours from the same line (`theme()`).

**Demo songs as text.** The head of `songs.js` explains the pattern language. `HOLD` near the end gives ADSR to the held voices of nine songs and adds note offs before the next note. Plucked sounds, bells, stabs and keys keep their drawn curves.

## Player in your own program

**[The programming guide](programming/README.md) explains this step by step**, with a minimal program, the EU flag as an example, memory, interrupts, CPU time and limitations. This is the short version.

`hardbass_player.inc` is code, `hardbass_music.inc` is data. They can be at different places in memory. The first two lines of the player file are written by the tracker:

```
WITH_SID_PULSE                      = 0                    ; 1 = with the SID pulse
WITH_CHANNEL_3_TONES                = 0                    ; 1 = with tones on channel 3
```

Your program has to define `CONSOL` (`$D01F`), `IRQEN` (`$D20E`), `IRQVEC` (`$FFFE`) and `VCOUNT` (`$D40B`). The other registers are defined in the player.

| Call | When |
|---|---|
| `music_initialize` | once, with interrupts off. Sets `IRQVEC` and POKEY, waits for line 252 and starts the timer |
| `music_output_frame` | first thing in every vertical blank: writes the values calculated one frame ago |
| `cli` | right behind `music_output_frame`, so that the samples go on |
| `music_calculate_frame` | once in every frame after that: calculates the next frame |

- **Names:** since 1.3.0042 the player and the tune have long names. The old names of the three routines and of the main variables (`minit`, `mout`, `mplay`, `mbar`, `mstp`, `mcnt`, `MSTEP` and others, see the head of the player file) still work. Always export both files together: an old tune does not fit a new player.
- The ROM must be switched off, because the player uses the vector at `$FFFE`. After `music_initialize`, write 4 to `IRQEN` and allow interrupts with `cli`, as `host.asm` does. In the vertical blank, `cli` is allowed only if the interrupted program had the interrupts on; `host.asm` shows the check.
- Zero page: only `$40`-`$47`, four pointers. Everything else of the player is in its own code, since 1.3.0072; before that it used `$40`-`$7D`. Use the names, not addresses.
- PAL and NTSC: [how it works and what to look out for](programming/README.md#pal-and-ntsc).
- The player uses all four channels, `AUDCTL`, `SKCTL`, `STIMER` and `IRQEN`.
- OPTION switches the music off and on (`music_is_on`).
- `current_bar`, `current_step` and `step_frames_left` are the bar, the step and the frames left in the step. Use them to synchronise effects. `pokey_values_next_frame+3` and `pokey_values_next_frame+5` are the volumes of lead and channel 3 with their waveform.
- **With the SID pulse**, other interrupts and `SEI` must be shorter than the shortest half wave, 256 cycles. Otherwise the pitch crackles.

## How the player works

**Channel 4, samples.** Timer 4 interrupts every 8 scanlines, 39 times in a frame. The routine at `sample_interrupt` writes the next byte to `AUDC4` as volume only; 46 cycles each time. The address is inside the code (`sample_address`), and the 39 bytes of a frame never cross a page. At the start of every frame `music_output_frame` sets the address again.

**Channels 1+2, lead.** 16 bit period with the 1.77 MHz clock. An instrument is a volume curve with its waveform, plus arpeggio or glide, plus vibrato.

- Values of a curve: AUDC value (`$A0` pure, `$C0` buzz, `$80` noise, plus the volume), `0` = end, `1` = hold the value before it until note off.
- ADSR is made by `adsrParts()`: attack, decay, sustain, `1`, release, `0`. Note off jumps to `instrument_release_position` of the instrument and on to the first value that is not louder than now. For a drawn curve `instrument_release_position` is its end.
- Noise at the start is only another waveform in the first values.
- Buzz uses the 4 bit pattern of POKEY. Its period must share no factor with 15, or the sound changes.

**NTSC.** `music_initialize` looks how far `VCOUNT` goes and changes three places in the code: the end of the sample interrupt counts the samples (`samples_until_next_tick`), `music_output_frame` is only a `rts`, and `music_calculate_frame` jumps to `calculate_if_needed`. After 39 samples `start_next_tick` calls the rest of `music_output_frame`. Both changed routines lose their first instruction, so the NTSC part has a copy of it: change both together. On PAL nothing is changed and no cycle is lost.

**SID pulse, `WITH_SID_PULSE = 1`.** A new AUDF value counts only from the next reload of the timer on. So timer 2 interrupts at every half wave and sets the length of the half wave after it. The hardware does the switching, and a late interrupt does not change the tone. `timer_interrupt_handler` asks which timer it was; `pulse_interrupt` serves timer 2, about 64 cycles each time. `timer_4_confirm_value_1` and `timer_4_confirm_value_2` are the two values that confirm timer 4: 0, 4 without a pulse, 2, 6 with one. So timer 2 interrupts only while a pulse is sounding. From a period under 768 on, the player goes back to a plain square.

**Channel 3, noise and tones.** Every sound is a list of frames with an AUDF and an AUDC value.

- `WITH_CHANNEL_3_TONES = 0`: always noise, 1.77 MHz clock, `AUDCTL` = `$71`.
- `WITH_CHANNEL_3_TONES = 1`: bit 5 of the AUDC value (`$A0`) means tone. For a tone, `music_output_frame` sets `AUDCTL` to `$51`: channel 3 with the 15.6 kHz clock, everything else as before. An AUDF of 0 means the pitch of the note (`channel_3_note_pitch`). Bit 4 means hold; it is cleared before the value goes to POKEY.

**Volume.** `compile()` scales all volumes before the export. What sounds stays at 1 or more. The player knows nothing about it.

## Tables of the music file

`MUSIC_BAR_COUNT` = number of bars, `MUSIC_LOOP_BAR` = bar after the end, `MUSIC_FRAMES_PER_STEP` = frames for each step, `SILENT_NOISE_POSITION` = silent entry of the noise table.

| Table | Content |
|---|---|
| `sound_first_frame`, `sound_frame_count` | sounds of channel 4: first frame, number of frames |
| `lead_period_low`, `lead_period_high` | lead pitches, 16 bit |
| `chord_notes` | groups of four places in `lead_period_low` |
| `lead_event_note`, `lead_event_instrument` | lead events: place in `lead_period_low` or `chord_notes`, instrument |
| `instrument_volume_curve_low`, `instrument_volume_curve_high` | instruments: address of the volume curve |
| `instrument_arpeggio_or_glide` | `$80` + slow = arpeggio, 1-5 = glide |
| `instrument_vibrato_delay`, `instrument_vibrato_table` | first frame of the vibrato, its place in `vibrato_table` |
| `instrument_release_position` | place in the curve for note off |
| `instrument_pulse_movement`, `pulse_width_table` | only with SID pulse: 32 + speed + 64 * table; 64 widths for each table |
| `volume_curves` | volume curves |
| `vibrato_table` | vibrato, 16 values for each table, + 128 |
| `channel_3_event_start` | channel 3 events: first entry in `channel_3_pitch` and `channel_3_volume` |
| `channel_3_event_note` | only with tones: AUDF of the note |
| `channel_3_pitch`, `channel_3_volume` | channel 3: AUDF and AUDC of every frame |
| `bar_bass_pattern`, `bar_lead_pattern`, `bar_drum_pattern` | patterns of every bar |
| `pattern_address_low`, `pattern_address_high` | addresses of the patterns, 16 bytes each |
| `more_patterns` | the patterns that do not fit between the samples |
| `sample_frame_address_low`, `sample_frame_address_high` | addresses of the sample frames |
| `sample_frames` | samples, 6 frames in a page. Patterns fill the gaps behind them |

Bytes in the patterns:

| Byte | Kick and bass | Lead | Channel 3 |
|---|---|---|---|
| 0 | goes on | goes on | goes on |
| 1 | silence | note off | first sound |
| from 2 on | sound (`sound_first_frame`) | event 2 = first entry of `lead_event_note` | the other sounds, then note off and pairs of sound and note |

## Atari program

`host.asm` shows title, author, time / length, bar, three moving stripes and the raster time:

| Number | Meaning |
|---|---|
| `player` | `music_calculate_frame`, measured in every frame, rounded up, with 2 lines for `music_output_frame` |
| `digi` | the sample interrupts, 39 in a frame (NTSC: 33), a constant: 17 lines, 21 with the SID pulse |
| `sum`, `most` | now, and the most until now |
| `sid` | only with the SID pulse: its interrupts, counted in every frame |

The yellow bar is `music_calculate_frame`; in this program it runs in the visible part. The red bars are the sample interrupts. The colours cost about 16 more lines, only in this program and not counted.

With NTSC the screen says `of 262`. The time counts the frames of the music as on PAL, so it always fits the length of the song; a real clock is 1 % slower.

Memory: program from `$2000`, font `$2800`, screen `$2C00`, tables `$2E00`-`$3FFF`, patterns `$4000`, sample addresses `$5000`, volume curves `$5200`, samples `$6200`. The `.asm` export leaves the fixed addresses out and uses the labels of the music file.

## Tests

Compared were the values for POKEY and the 39 sample bytes in every frame, Atari against `core.js`, in Altirra (800XL, PAL, set to 320 KB). All results: no difference.

| What | Frames |
|---|---|
| The four oldest songs against their Python files | full length |
| The four oldest songs as `.xex` | 10,440 |
| First six demo songs | 2,400 each |
| Second set of demo songs | 1,000 each |
| ADSR: note off in attack, decay, sustain, release and twice, `.xex` and `.asm` | 1,700 |
| Nine songs that got ADSR | 1,000 each |
| SID pulse test tune, `.xex` and `.asm`, with pulse widths | 700 each |
| Breadbin heroes, three parts, with pulse widths | 750 each |
| Moon base disco with the SID lead, two parts, with pulse widths | 700 each |
| The seven game songs | 600 each, Palm avenue 1,000 |
| The four Amiga style songs | 1,000 each |
| Three converted MODs | 1,000, 1,000, and 600 with SID pulse |
| Three converted XMs | 1,000, 1,000, and 500 with SID pulse |
| Three converted RMT songs, one with SID pulse (widths not compared) | 1,000 each |
| Three converted RMT songs with chords on channel 3, one with SID pulse (widths not compared) | 1,000 each |
| Speed 2, the fastest: two demo songs and a converted XM | 1,000 each |
| Tones test tune, `.xex` and `.asm`, also with SID pulse | 1,000 each |
| Arcade rumble, two parts | 1,000 each |
| The five eurodance songs, `.xex` | full length, 3,940 to 4,708 each |
| The same as `.asm`, with pulse widths | 2,000 each |
| The five house and five Latin songs, `.xex` | full length, 3,620 to 5,028 each |
| The same as `.asm`, with pulse widths | 1,200 each |
| The six metal, funk and oriental songs, `.xex` | full length |
| The same as `.asm`, with pulse widths | 1,200 each |
| The five calm trance songs with a SID lead, `.xex`, with pulse widths | full length and into the loop, without the first 4 seconds, 4,658 to 5,426 each |
| The same as `.asm`, with pulse widths | 1,200 each |
| The twelve fighting game and film songs, `.xex`, with pulse widths | full length and into the loop, without the first 4 seconds, 2,930 to 6,610 each |
| The same as `.asm`, with pulse widths | 1,200 each |
| The five heroic Amiga style songs, `.xex`, with pulse widths | full length and into the loop, without the first 4 seconds, 3,890 to 4,978 each |
| The same as `.asm`, with pulse widths | 1,200 each |
| The player since 1.3.0072 (8 bytes of zero page) with all 99 demo songs in a 6502 simulator, with pulse widths | full length, 403,024 |
| The same in Altirra: Ode an die Freude, Triumph of the legions, Night train, Nine moons (all four players), `.xex` and `.asm` | 1,500 and 700 each |
| The player since 1.3.0073 (PAL and NTSC): all 99 demo songs in the simulator, with pulse widths | full length, 403,024 |
| The same four songs in Altirra, `.xex`, PAL and NTSC, with pulse widths | 500 each |
| Ode an die Freude and Nine moons as `.asm`, PAL and NTSC, with pulse widths | 400 each |
| `programming/`: EU flag and minimal program, `.xex`, PAL and NTSC | 250 to 300 each |
| Shared player: all 99 demo songs in the simulator, three in memory each time, with pulse widths | full length, 403,024 |
| `five_songs.xex` in Altirra, PAL and NTSC, all ways to change the song | 160 after each |
| The 87 songs of the five compilations, unpacked by the finished programs, in the simulator | full length |
| The five compilations in Altirra, PAL and NTSC, all 87 songs | 100 after each change |
| The six filter bass songs as `.asm` in Altirra, PAL and NTSC, with the values of channels 2 and 4 | full length and into the loop, every 7th frame, 644 to 935 each |
| Two of them as `.xex`, and one without tones, PAL | the same, 644 to 708 each |

Also checked:

- RMT import: the rebuilt player against the original 6502 player (`rmtplayr.asm`, all features on) in 501 different songs, the first 1,500 calls each: all POKEY registers the same. In 125 of them, the first 600 rows: 99.4 % of the bass and melody notes have the pitch that is heard; the others are mostly slides and effects without a fixed pitch.
- Songs without tones gave the same `.xex` in 1.3 as in 1.2, byte for byte (22 songs), until the player got its new zero page in 1.3.0072. The program without the SID pulse is the same as before the SID pulse was added.
- 1.4 gives the same `.xex`, the same tune and the same calculated sound as 1.3.0078 for the 105 songs from before (the first 9,000 frames at most). The four players without the filter bass are the same, byte for byte.
- Packed `.xex`: all 111 demo songs unpack to the same memory as the normal program (`test_packed.js`). Three of them run in Altirra, PAL or NTSC, one also with BASIC on.
- All 99 songs of 1.3.0075 assemble as `.asm`.
- Tempo: Breadbin heroes over its whole length and with nine start timings, no frame lost.
- Channel 3 has the slow clock in tone frames only, and all 39 samples are played in every frame.
- Saving and opening gives the same song again (22 songs, version 1.1).

**Not checked:** a real Atari. The sound in the browser is a model of POKEY that simply adds the channels, so the balance can differ a little.

## Versions

Changes of each release: [changelog](CHANGELOG.md).

| Version | Date | New |
|---|---|---|
| 1.4 | 2027-01-01 | filter bass on channels 2+4 with six songs, five breakbeat songs, Fractured, a window for the demo songs with groups and search |
| 1.3 | 2026-12-29 | tones and notes on channel 3, demo song Arcade rumble. From 1.3.0001 on with a build number; Moon base disco has a SID pulse lead, colour themes, 16 game songs, four Amiga style songs, five trance songs, five songs in the style of the eighties, five eurodance songs, five house and five Latin songs, two songs each for metal, funk and orient, five heroic Amiga style songs, four songs in the manner of karate and fighting games, eight of film music, five calm trance songs, player with only 8 bytes of zero page, NTSC, programming guide, MOD, XM and RMT import (experimental), voice samples, guitars, Play all demo songs, Clear song, manual, long names in the exported sources, page in nine languages; include files are called `hardbass_*.inc` |
| 1.2 | 2026-12-29 | title and author in the main window |
| 1.1 | 2026-12-29 | song files `.json.hbs` with a header |
| 1.0 | 2026-12-29 | file name next to the time, version number |
| before | 2026-12-28 and 29 | first tracker, lead instruments, master volumes, ADSR, SID pulse, own folder |
