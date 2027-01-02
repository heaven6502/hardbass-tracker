# Hardbass tracker: manual

This manual explains every button, field and setting of the tracker. For version 1.4.

The [reference](REFERENCE.md) covers the inside: source files, the song format and the memory map. The [programming guide](programming/README.md) shows how to play a song in your own program.

**Start:** [What it is](#what-it-is) · [Your first song](#your-first-song) · [The window](#the-window)

**Functions:** [Playing](#playing) · [Songs and files](#songs-and-files) · [Song list](#song-list) · [Pattern editor](#pattern-editor) · [Kick and bass](#kick-and-bass-tab) · [Lead](#lead-tab) · [Drums](#drums-tab) · [Roots and chords](#roots-and-chords-tab) · [Export](#export) · [Import](#import) · [Memory line](#memory-line) · [Keyboard](#keyboard)

**Help:** [How do I ...](#how-do-i) · [Messages and problems](#messages-and-problems) · [Limits](#limits) · [Words](#words)

## What it is

The tracker makes music for the Atari XL/XE (64 KB, PAL and NTSC) and plays it in the browser the way a PAL Atari does. On NTSC the same song is 1 % faster and a little higher. A song has three voices:

| Column | POKEY channel | What it plays |
|---|---|---|
| **Kick and bass** | 4 | samples: kicks, snares, basses, guitars, voices. One sound at a time |
| **Lead** | 1 and 2 together | one melody voice, in tune in every octave |
| **Drums** | 3 | hats and claps from noise, or simple tones and a second melody |

Since 1.4 a song can have a [filter bass](#filter-bass) instead of the lead. Then the samples play on channel 1, and the bass on channels 2 and 4.

Music is written in **patterns**. A pattern is 16 steps for one voice. A **bar** plays one pattern of each voice at the same time, and the **song list** puts the bars in a row. The same pattern can be used in many bars.

Bars, steps, patterns and sounds have hexadecimal numbers, as in RMT: after 09 comes 0A, after 0F comes 10.

## Your first song

On the first start the demo song Breadbin heroes is open: click **Play from start** to hear it. For a song of your own:

1. Click **New song**. It has four bars with a kick, a bass and four roots: A, F, G and E.
2. Press **Space**. You hear the kick and the bass. The bass changes with every bar, because it follows the root. Press Space again to stop.
3. Hats: click step **02** in the **Drums** column and press the key **2** for the open hat. Do the same at steps 06, 0A and 0E. All four bars use this pattern, so the hat is in all of them.
4. Melody: click step **00** in the **Lead** column. The letter keys are a piano: **Q** is C, **W** is D, **E** is E. Each note goes into the step and the cursor moves on. The arrow keys skip steps.
5. A different melody in bar 01: click 01 in the song list, then **Copy** above the Lead column. This bar now has its own copy, and changes stay in this bar.
6. More bars: select a bar and click **Repeat bar**.
7. Write a **Title** and an **Author**, then click **Save file**.
8. **Export**, then **Export .xex** gives you a program that runs on the Atari.

Ten more lessons, each with an example song, are in the folder [tutorials](tutorials/tutorials.html).

## The window

![The window with numbers](img/window.png)

| | Part | See |
|---|---|---|
| 1 | Play buttons, Follow, speed, time and file name | [Playing](#playing) |
| 2 | New song, Clear song, demo songs, files, export, theme, language, undo, help | [Songs and files](#songs-and-files) |
| 3 | Title and author | [Songs and files](#songs-and-files) |
| 4 | Song list, one line for each bar | [Song list](#song-list) |
| 5 | Buttons for the selected bar | [Song list](#song-list) |
| 6 | Number of the selected bar and of the last bar | |
| 7 | The three channels: pattern number, New, Copy, Mute, volume | [Channel buttons](#channel-buttons) |
| 8 | Pattern editor, 16 steps | [Pattern editor](#pattern-editor) |
| 9 | Picture of the kick and bass samples in this bar | |
| 10 | Piano | [Entering notes](#entering-notes) |
| 11 | Tabs with the sounds | from [Kick and bass](#kick-and-bass-tab) on |
| 12 | Memory, and messages about limits | [Memory line](#memory-line) |

The three stripes at the top left move with the volume of the three channels.

On a narrow window the tabs move below the pattern.

Hold the mouse over a button or a setting: a short text explains it.

## Playing

| Function | Key | What it does |
|---|---|---|
| **Play from start** | Ctrl + Space | plays the song from the first bar |
| **Play from here** | Space | plays from the bar and step of the cursor |
| **Loop this bar** | Shift + Space | repeats the selected bar. Click another bar in the song list and it goes on with that one |
| **Play all demo songs** | | plays every demo song once, in the order of the groups, and then starts over |
| **Next song** | | only visible while the demo songs play: goes to the next one |
| **Follow** | | on: the window always shows the bar that is playing. Off: you can work on one bar while the song goes on |
| **Speed** - and + | | length of a step, 2 to 12 frames. A smaller number is faster |
| **Time** | | position / length of the song |

While something plays, its button says **Stop**. Space stops too.

At the end the song goes on at its [loop bar](#song-list). Only **Play all demo songs** plays each song once.

**Speed and BPM.** BPM = 748 / speed, with four steps to a beat. These are all the values:

| Speed | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BPM | 374 | 249 | 187 | 150 | 125 | 107 | 93 | 83 | 75 | 68 | 62 |

You can change anything while the song plays; you hear it from the next step on. Sounds that you click are not played separately during that time.

**Play all demo songs** in detail:

- Your own song is not lost. After Stop, **Undo** brings it back.
- If you change a demo song while it plays, the changed version goes to Undo too before the next song starts.
- It goes on in a background tab.
- Mute, Follow and the volumes work as usual.
- Opening a song, New song, Undo or another play button ends the row.

## Songs and files

| Function | What it does |
|---|---|
| **New song** | four bars with kick, bass and roots; lead and drums are empty. The sounds of the first demo song are there |
| **Clear song** | empties the song and keeps its sounds: one empty bar is left. All kicks, basses, instruments and drums stay, also roots, chords, speed, volumes and the author. The title is reset and the file name becomes `noname`, so that saving does not replace the old file. Undo brings the song back |
| **Demo songs** | a window with 111 songs in 11 groups, see [Demo songs](#demo-songs). You can change them and save them as your own file |
| **Open file** | opens a song (`.json.hbs`, older ones `.json`). A `.mod`, `.xm` or `.rmt` file goes to the [import](#import) |
| **Import MOD/XM/RMT (experimental)** | makes a song out of a module, see [Import](#import) |
| **Save file** | opens a dialog for the folder and the name; the name next to the time is the suggestion. If you choose another name, the song keeps it. An existing file is only replaced after a question. Browsers without this dialog (Firefox, Safari, phones) download the file instead |
| **Export** | program, source, include files or sound file, see [Export](#export) |
| **Theme:** | seven colour themes. The choice stays in the browser and is not part of the song |
| **Language** (EN, DE, FR, IT, ES, HU, SR, PL, CS) | the language of buttons, tips, messages and the help window. It changes at once and stays in the browser. Names of songs and sounds, notes, exports and this manual are always English |
| **Undo**, **Redo** | up to 200 steps back, also over opening and importing a song. Closing the page clears them |
| **Help** | the keyboard shortcuts |
| **Title** | up to 38 characters, shown in the Atari program |
| **Author** | up to 38 characters, shown in the Atari program |

**The browser remembers the current song.** It is still there after closing the page. Save a file anyway: clearing the browser data deletes it.

**File name.** A new song is called `noname`. As long as the file name comes from the title, it changes with the title. An opened file keeps its name.

### Demo songs

New in 1.4. Click **Demo songs** in the second row of buttons. A window opens with 111 songs in 11 groups:

![The window with the demo songs](img/songs.png)

| | Part | What it does |
|---|---|---|
| 1 | **Search** | type a part of a title, a style or a speed. Several words together are possible |
| 2 | **Open or close all groups** | opens all groups, or closes them if all are open |
| 3 | A group, with the number of its songs | a click opens or closes it |
| 4 | **Play this group** | plays all songs of the group in a row. **Next song**, next to the play buttons, skips one |
| 5 | A song, with its speed | a click opens the song and closes the window |
| 6 | **Listen** | plays the song and the window stays open. The button then says **Stop** |
| 7 | Yellow mark at the left | the song that is open now |

**Search** shows only the songs that fit. `trance 150` finds all trance songs with 150 BPM, in every group:

![Search for trance 150](img/songs_search.png)

- Empty the search field to see all groups again.
- **Keys:** Enter in the search field goes to the first song found. Arrow up and down go through the list, Enter opens the song, Esc closes the window.
- **Your own song is safe.** It goes to Undo once, no matter how many demo songs you listen to. Close the window and click **Undo** to get it back.

## Song list

Every line is a bar. Click its number to select it.

| Column | Meaning |
|---|---|
| **Bar** | number of the bar. Yellow: playing now |
| **Bass** | number of the kick and bass pattern |
| **Root** | the root note of this bar. Bass steps marked `R` play it, see [Roots](#roots-and-chords-tab) |
| **Lead** | number of the lead pattern |
| **Drums** | number of the drum pattern |

To use another pattern, write its number (hexadecimal), or press the up and down arrow keys in the field. Only patterns that exist can be chosen; **New** and **Copy** above the pattern make more.

| Button | What it does |
|---|---|
| **Insert bar** | adds a bar with empty patterns after the selected one, with the same root |
| **Repeat bar** | adds a second bar with the same patterns. Changing one of them changes both |
| **Delete bar** | removes the bar. Its patterns stay and can be used again |
| **Up**, **Down** | moves the bar |
| **Loop from here** | after the last bar the song goes on here. The bar gets a line at its top. Use it to play an intro only once |

## Pattern editor

### Reading a step

| Step | Meaning |
|---|---|
| `C-3 01 Donk` | note, number and name of the sound |
| `A-2 01 R` | the note is the root of the bar and changes with it |
| `--- 02 Open hat` | a sound without a note, such as a kick or a hat |
| `Am 03 Chord` | the lead plays the chord with this name |
| `--- --` | nothing new: the sound before goes on |
| `OFF --` | note off: silence, or the release of an [ADSR](#adsr) instrument |

Every fourth line is lighter: that is the beat. Point at a step to see its full name; on channel 3 you also see how far the note is out of tune.

### Channel buttons

| Function | What it does |
|---|---|
| **in 18 bars** | how many bars use this pattern. A change is heard in all of them |
| **New** | gives this bar an empty pattern |
| **Copy** | gives this bar its own copy, so that you can change it without changing the other bars |
| **Mute** | silent in the tracker and in the `.wav` export. The Atari exports always have all channels |
| **Vol** | master volume, 0 to 15. Every sound of the channel is scaled to it: at 10 nothing is louder than 10. It is part of the song and works in all exports |
| On a phone or tablet | **Mute** and the volumes are in their own block above the pattern, with a wide slider and **-** and **+** for each channel. The sliders in the sound panels look the same. Swiping up or down over a slider only scrolls the page |

### Entering notes

Click a step first. The selected sound of the open column is used; clicking a filled step selects the sound that is in it.

| How | What it does |
|---|---|
| Letter keys | two rows of a piano: Z to M is the lower octave, Q to P the upper one. The keys work by position, so Z and Y may be swapped on your keyboard |
| Shift + letter key | only listen |
| Piano on the screen | the same with the mouse. **Right click: only listen** |
| Double click on a step | puts in the selected sound: bass with the root, lead with the last note or chord |
| **Enter** | the same with the keyboard |
| **1** | note off in the kick and bass column and in the lead column |
| **1** to **9** | in the drum column: the sound with this number |
| **0** | in the drum column: note off |
| **-** and **=** | one octave down, up |
| **Delete** or Backspace | clears the step |
| Ctrl + C, Ctrl + V | copies the pattern of this column, and pastes it over another one of the same column |

After every note the cursor moves one step. **Steps to move on**, at the end of the Lead tab, changes this for all columns: 2 fills every second step, 0 stays.

Three things to know:

- A kick or a voice has no pitch: any note key puts it in.
- To make a bass follow the chords, enter it with **Enter** and not with a note key. It then has an `R`.
- Hats and other sounds without notes are entered with 1 to 9, Enter or a double click. The letter keys do nothing for them, and the piano on the screen writes into the lead column instead.

## Kick and bass tab

![Kick and bass tab](img/sounds.png)

These sounds are samples. The tracker calculates them from the settings, or loads them from a file. The Atari only plays them back.

| Function | What it does |
|---|---|
| Buttons with numbers | select a sound and play it |
| Picture | the samples of the sound at the root of the selected bar. The lines are steps |
| **Name** | up to 16 characters |
| **Listen** | plays the sound |
| **Copy** | a second sound with the same settings, to change it |
| **Delete** | only possible if no pattern uses the sound |
| **Takes 8 of the 256 frames** | how much room the sound needs in this song |
| **New bass**, **New kick**, **New guitar**, **New muted guitar** | adds a sound with useful settings. For a snare take a kick and turn up **Noise** |
| **Load WAV** | adds a recording. Any sound file the browser can read works |
| Voices **Hey**, **Oh**, **Yeah** | adds a ready voice |

**Room for samples.** A song has 256 frames, a little over 5 seconds. A kick or voice needs its frames once. A bass or guitar needs them again for **every different note**, and a bass with a pad also for every root. To save room, shorten **Length in frames** or use fewer different notes.

### Kick and snare

| Setting | What it does |
|---|---|
| **Low pitch** | the pitch at the end, in Hertz |
| **Pitch drop** | how much higher it starts. More = harder click |
| **Drop speed** | how fast the pitch falls |
| **Fade speed** | how fast it gets quieter. 0 = not at all |
| **Noise** | noise mixed in: snare, clap, crash |
| **Noise fade** | how fast the noise ends |
| **Volume** | volume before the distortion |
| **Drive** | distortion: louder and rougher |
| **Length in frames** | 50 frames are one second |

### Bass

| Setting | What it does |
|---|---|
| **Saw**, **Square**, **Sine** | how much of each waveform |
| **Square width** | 0.5 = hollow, near 0 or 1 = thin |
| **Filter low** | where the filter ends up, in Hertz. Lower = darker |
| **Filter opens by** | how much brighter the start is |
| **Filter speed** | how fast it closes. Slow gives "wow", fast a click |
| **Resonance** | a whistling peak at the filter, for acid sounds |
| **Pitch bend** | the note starts higher and falls |
| **Bend speed** | how fast it falls |
| **Attack speed** | how fast it starts. Low = soft |
| **Fade speed** | how fast it gets quieter |
| **Volume**, **Drive** | volume before the distortion, and distortion |
| **Rhythm** | **One note**: a single note with a length you choose. **Between the kicks**: one step quiet, then a loud note for two steps. **Three notes**: one on each of three steps, each a little louder |
| **Length in frames** | only with One note. The other two are always three steps long |
| **Pad** | mixes the pad notes of the root into the bass. **Chopped**: three hits. **Swelling**: gets louder. **Opens and fades**: louder, then quieter |
| **Pad volume**, **Pad detune** | how loud the chord is, and how wide |

Between the kicks and Three notes are meant for the step after a kick, as in hard trance: kick on 00, bass on 01.

### Guitar

![Guitar settings](img/guitar.png)

| Setting | What it does |
|---|---|
| **Strings** | power chord (root, fifth, octave), octave, or one string |
| **Distortion** | the amplifier, from almost clean to full |
| **Loudspeaker** | dull (200) to bright (970) |
| **Muted by hand** | 0 = rings, 0.8 = short chugs |
| **Pick noise** | noise when the string is hit |
| **Slide in, half tones** | starts lower and slides up to the note |
| **Drive** | more volume and roughness at the end |
| **Kick mixed in** | a kick in the same sample, so chord and beat play together |
| **Length in frames** | long chords need much room, chugs little |

A solo guitar is a lead instrument: **Add solo guitar** in the Lead tab.

### Voice sample

| Setting | What it does |
|---|---|
| **Start in frames** | leaves out the beginning |
| **Length in frames** | up to 64 frames, 1.3 seconds |
| **Speed and pitch** | 1 = as recorded, 2 = twice as fast and an octave higher |
| **Brightness** | more high frequencies: clearer words |
| **Drive** | louder and rougher |
| **Kick mixed in** | keeps the beat while the voice plays |

Load WAV cuts off the silence at both ends and keeps the first 64 frames. The Atari plays 1,945 values a second, so nothing above 970 Hz is left: vowels and shouts are clear; S, T and F are lost. Use your own recordings or free ones.

## Lead tab

![Lead tab](img/lead.png)

| Function | What it does |
|---|---|
| **Channels** | the first line of the tab, for the whole song: a normal lead on channels 1+2, or the [filter bass](#filter-bass) on channels 2+4 |
| Buttons with numbers | select an instrument and play it. Up to 32 |
| **Name**, **Listen**, **Copy**, **Delete** | as in the Kick and bass tab |
| **Add solo guitar** | a ready instrument: SID pulse with pick noise and vibrato |

### Sound and way of playing

| Setting | What it does |
|---|---|
| **Waveform** | **Pure square**: clean. **Buzz**: rough, for basses and stabs. **Noise**: for effects. **SID pulse**: a moving pulse as on the C64 |
| **Plays** | **Single notes**. **Arpeggio**: four notes in fast change, counted from the note you play. **Chords from the list**: the chords of the [Roots and chords tab](#chords-for-the-lead) |
| **Half tone steps** | for arpeggios: four numbers from -36 to 36. `0 3 7 12` is minor, `0 4 7 12` major, `0 12 0 12` octaves |
| **Change** | for arpeggios and chords: a new note every frame, or every second one (slower, rougher) |
| **Width from**, **Width to** | for SID pulse: the two ends of the movement, 5 to 50 percent. 50 is a full square, 5 is thin |
| **Width speed** | for SID pulse: how fast the width moves. 0 = still |
| **Noise at start** | the first 0 to 4 frames of a note are noise: a hard attack |
| **Glide** | slides from the last note to the new one. 1 = fast, 5 = slow |
| **Vibrato** | how strong the note wobbles. 100 % = the vibrato shape as drawn |
| **Vibrato starts** | frames before it begins. Late sounds more natural |
| **Vibrato shape** | one wobble, 16 frames, drawn with the mouse. It is the same for all instruments of the song |

Buzz has no glide and no vibrato, because POKEY plays it in tune only at certain pitches.

**SID pulse costs raster time** on the Atari: about 6 lines at C-4, 13 at C-5 and 26 at C-6. From D-6 on it plays a plain square. A song can use four different pairs of widths.

### Filter bass

New in 1.4. A deep, growling bass that plays on under the kick. You switch it on for the whole song:

1. Click the tab **Lead**. It is on the right, or below the pattern in a narrow window.
2. The first line of the tab is **Channels** (number 1 in the picture).
3. Choose **Filter bass on 2+4, samples on 1**.

![Lead tab with the filter bass](img/filterbass.png)

| | Setting | For | What it does |
|---|---|---|---|
| 1 | **Channels** | the whole song | **Lead on 1+2, samples on 4**: the normal lead. **Filter bass on 2+4, samples on 1**: the bass |
| 2 | **Movement** | each instrument | how the width of the pulse moves: Growl, Deep growl, Slow sweep, Sweep, Fast sweep or Still |
| 3 | **Deep square** | each instrument | volume of channel 4, one octave below the pulse: off, half or full |
| 4 | **Click at start** | each instrument | one frame of noise at the start of each note |

What changes in the song:

| Column | Without filter bass | With filter bass |
|---|---|---|
| **Kick and bass** | samples on channel 4 | the same samples, on channel 1 |
| **Lead** | melody on channels 1+2 | bass on channels 2+4 |
| **Drums** | noise and tones on channel 3 | the same |

- **You cannot switch in the middle of a song.** For different basses in one song, make several instruments with different settings.
- **Notes:** C-1 to E-3 sound best. Higher up they are more and more out of tune. If you switch an old song, its lead plays as a bass: move the notes down with **Half tone down**, or write new ones.
- **Melodies** go to the Drums column: make a sound with **Tone that plays notes** in the [Drums tab](#drums-tab).
- Volume, arpeggio, chords, glide and vibrato work as usual. **Waveform**, **Noise at start** and **Add solo guitar** are not there, and the SID pulse is not possible.
- To go back, choose **Lead on 1+2, samples on 4**. The settings of the instruments are kept.
- All exports work. Only the player for several songs in the [programming guide](programming/README.md) cannot play the filter bass.

**Examples:** the six songs of the group **Filter bass** in the window [Demo songs](#demo-songs).

### Volume

**Drawn curve**: draw with the mouse. One column is one frame, the lines are steps. The first empty column ends the note.

### ADSR

The note holds until the next note or `OFF`.

| Setting | What it does |
|---|---|
| **Attack** | time to the highest level, 0 to 48 frames |
| **Decay** | time to the sustain level, 0 to 80 frames |
| **Sustain** | the level that stays, 0 to 15 |
| **Release** | time to silence after OFF, 0 to 96 frames |
| **Highest level** | 1 to 15 |

The release is heard only if there is room: put the `OFF` some steps before the next note.

### Pattern

| Function | What it does |
|---|---|
| **Add echoes with ...** | fills the empty steps of the pattern: each gets the note from three steps before, with the selected instrument. Choose a quiet instrument such as **Echo** first |
| **Half tone down**, **Half tone up** | moves all notes of the pattern. Chords stay |
| **Octave of the keys** | octave of the lower row of keys |
| **Steps to move on** | how far the cursor moves after a note, 0 to 8, for all columns |

## Drums tab

![Drums tab](img/drums.png)

| Function | What it does |
|---|---|
| Buttons with numbers | select a sound and play it. Up to 9 |
| **Name**, **Listen**, **Copy**, **Delete** | as in the other tabs |
| **Sound** | **Noise**: hats, claps. **Tone with its own pitch**: toms, zaps, cowbells. **Tone that plays notes**: a second melody or bass |
| **Length** | for tones: as drawn, or the last volume stays until the next sound or `OFF` |
| **Noise at start** | for tones: 0 to 4 frames of noise first |
| **Volume** | drawn curve, one column for each frame |
| **Pitch of the noise** | higher columns sound brighter |
| **Pitch of the tone** | C-1 to C-7 in half tones |
| **Add a tone** | ready sounds: Tom, Zap, Laser, Cowbell, Plucked tone, Held tone |

**A second voice:** click **Plucked tone** or **Held tone**, click a step in the drum column and play notes, C-1 to C-6.

- It shares the channel with the hats, and the newer sound wins. A hat ends a held note.
- It is not exactly in tune: up to 14 cents off at C-3, 29 at C-4, 58 at C-5 (100 cents are a half tone). Low notes are fine.

## Roots and chords tab

![Roots and chords tab](img/roots.png)

### Roots

A root is a bass note and up to five pad notes. Each bar has one, chosen in the song list. With roots, one bass pattern is enough for a whole chord progression.

| Function | What it does |
|---|---|
| First field | the bass note, such as `E2` or `F#2`. Steps with `R` play it |
| Second field | the pad notes, such as `G3 B3 E4`. Only basses with a **Pad** use them |
| **New root** | a copy of the root of the selected bar |
| **Delete** | only if no bar uses the root |

### Chords for the lead

Four notes that an instrument plays in fast change, so that one voice sounds like a chord.

| Function | What it does |
|---|---|
| **Use** | selects the chord and plays it. Then **Enter** or a double click puts it into a step |
| Name | up to 8 characters, shown in the pattern |
| Notes | exactly four, such as `A3 E4 A4 C5` |
| **New chord** | up to 16 in a song |
| **Delete** | only if no pattern uses the chord |

It needs an instrument that is set to **Chords from the list**. New songs have one: 03 Chord.

## Export

![Export window](img/export.png)

| Export | What you get |
|---|---|
| **Export .xex** | a program for the Atari. It shows title, author, time, bar and raster time. OPTION switches the music off and on. The file is packed and unpacks itself in about a second |
| **Export .asm** | the same program as MADS source. The window shows the command to assemble it |
| **Export hardbass_music.inc** and **hardbass_player.inc** | tune and player for your own program. Always export both together: the player is made for the tune. How to use them is in the [programming guide](programming/README.md) |
| **Export .wav** | the song once from start to end, 44.1 kHz |

Every button opens the same dialog as **Save file**: choose the folder and the name. Do not rename the two `.inc` files unless your program includes them under the new names. Browsers without the dialog download the files.

**Single channels as sound file:** mute the others, then export the `.wav`. The window says what is missing, and the file name gets an ending such as `_only_bass`.

If a song is over a limit, the exports are blocked and the window shows the reason.

## Import

Makes a song out of an Amiga module (`.mod`), a FastTracker 2 module (`.xm`) or a song of Raster Music Tracker (`.rmt`). It is an arrangement and not a copy, because the tracker has fewer voices. It is experimental.

| Function | What it does |
|---|---|
| **Sample in the module**, first **Listen** | plays the original |
| **Notes** | how often it is used |
| **Use as** | what it becomes: kick, snare, bass, melody, chords in the background, closed hat, open hat, clap, tom, or left out. The first choice is a guess: check it |
| **Octave** | moves its notes up or down |
| Second **Listen** | plays the sound that the tracker uses for it |
| **Second voice on channel 3** | a second melody plays there when no hat is in the way |
| **Melody with SID pulse** | a richer sound, more raster time |
| **Make a song** | converts it. Undo brings back your song |
| **Other file** | chooses another module |

The window remembers the module: click the import button again to change the choices. What is kept and what is lost is listed in the [reference](REFERENCE.md#import-mod-xm-and-rmt-experimental).

A module belongs to its author. Ask before you publish a converted song.

## Memory line

The line at the bottom shows how much memory the song needs on the Atari: the player, the song (patterns and instruments) and the samples. "210 of 256 frames" is the room for kick and bass sounds. Messages about limits appear below it in red.

The player grows only with what the song uses: 752 bytes, 794 with tones on channel 3, 1,082 with SID pulse, 1,124 with both. It uses only 8 bytes of the zero page.

## Keyboard

| Key | What it does |
|---|---|
| Space | play from the cursor, stop |
| Ctrl + Space | play from the start |
| Shift + Space | loop this bar |
| Z to M, Q to P | notes; with Shift only listen |
| Enter | bass with root, last note, chord or drum sound |
| 1 | note off (kick and bass, lead) |
| 1 to 9, 0 | drum column: sounds, and note off |
| Delete, Backspace | clear the step |
| Arrow keys | move in the pattern |
| Home, End | first step, last step |
| Page up, Page down | bar before, next bar |
| - and = | octave down, up (the two keys left of Backspace) |
| Ctrl + C, Ctrl + V | copy, paste a pattern |
| Ctrl + Z | undo |
| Ctrl + Y, Ctrl + Shift + Z | redo |

The keys do not work while the cursor is in a text field. Enter in the title or author field leaves it.

## How do I

| ... | Answer |
|---|---|
| make a chord progression? | Make the roots in **Roots and chords**. Enter the bass with **Enter**, so that it has an `R`. Choose a root for each bar in the song list |
| play an intro only once? | Select the bar after the intro and click **Loop from here** |
| change one bar without the others? | Click **Copy** above the column first |
| use a sound from another song? | Open that song and click **Clear song**: its sounds stay and you write your own song with them. Sounds cannot be copied into a song that already exists |
| make a snare roll? | Put the snare on every step, at the end of a break |
| make a break? | Give those bars their own bass pattern without the kick: click **New** or **Copy** above the column |
| make the bass and the kick play together? | Use the [filter bass](#filter-bass): it has its own channels. A bass made of samples shares the channel with the kick: put it between the kicks, or use a guitar or voice with **Kick mixed in** |
| find a demo song? | Click **Demo songs** and type a style or a speed into the search field, see [Demo songs](#demo-songs) |
| make the song smaller? | Fewer different bass notes and shorter samples: they need most of the memory |
| get only the melody as a sound file? | **Mute** the other two channels, then **Export .wav** |
| use the music in my own program? | Export both `.inc` files and follow the [programming guide](programming/README.md) |

## Messages and problems

| What you see or hear | What to do |
|---|---|
| "Chrome has not started the sound output" | click a play button again; check the sound device and whether sound is allowed for the page |
| "The kick and bass sounds take ... frames" | shorten sounds, or use fewer different notes |
| "This sound is used in a pattern" | clear those steps first, then delete it |
| "Make a chord first" | the instrument plays chords, but the list is empty: add one in **Roots and chords** |
| "The copied pattern belongs to ..." | patterns can be pasted only into the same column |
| "... was saved with a newer tracker" | use the newer version of the tracker |
| "... is not a song from this tracker" | the file is damaged, too long or something else. The open song stays |
| "... is too big for this tracker" | song files can have 2 MB, modules 30 MB |
| "The last song is damaged" | the browser's copy cannot be read. Open the song from your file |
| Export buttons are grey | the song is over a limit, or for `.wav` all channels are muted. The window says which |
| A held note stops early | a new sound on the same channel ends it. On channel 3 also a hat does |
| The release of an instrument is not heard | put the `OFF` some steps before the next note |
| A clicked sound is silent | stop the song first; also check **Mute** and **Vol** |
| The keys write no notes | the cursor is in a text field: click a step in the pattern |
| A change is heard in the wrong bar | the pattern is used in several bars: click **Copy** first |

## Limits

| What | Most |
|---|---|
| Bars | 255 |
| Patterns | 256 of each kind |
| Kick and bass samples | 256 frames, 32 sounds |
| One voice sample | 64 frames |
| Lead instruments | 32 |
| Chords, pad notes of a root | 16, 5 |
| SID width movements | 4 |
| Sounds on channel 3 | 9 |

The rarer limits are in the [reference](REFERENCE.md#limits).

## Words

| Word | Meaning |
|---|---|
| **Frame** | one picture of the PAL Atari, 1/50 second. All lengths are counted in frames |
| **Step** | one line of a pattern, 2 to 12 frames long |
| **Bar** | 16 steps, three patterns and a root |
| **Pattern** | 16 steps for one voice |
| **Root** | the bass note of a bar, with its pad notes |
| **Pad** | soft chords in the background, here part of the bass samples |
| **Arpeggio** | the notes of a chord in very fast change |
| **Raster line** | the time the Atari needs to draw one line; 312 in a PAL frame, 262 with NTSC. The player needs about 21 to 24 of them |
| **Cent** | 1/100 of a half tone |
