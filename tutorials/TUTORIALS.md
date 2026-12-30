# Hardbass tracker: ten tutorials

Each tutorial builds a short piece of music and explains one part of the tracker. The first nine start with **New song**, the last one with its finished example; each has seven or eight steps. The example songs are in the same folder as this page, with the ending `.json.hbs`, so you can listen first and compare your song with it.

| Tutorial | You learn | BPM | Example song |
|---|---|---|---|
| [1. First beat](#1-first-beat) | the pattern editor, the drum column, a fill in the last bar | 150 | `01_first_beat` |
| [2. Roots and pads](#2-roots-and-pads) | roots, pad notes, the rhythm "Between the kicks" | 125 | `02_roots_and_pads` |
| [3. Acid bass](#3-acid-bass) | the filter, resonance, fixed notes instead of roots, the memory line | 150 | `03_acid_bass` |
| [4. Melody with echo](#4-melody-with-echo) | lead instruments, the button "Add echoes", copies of patterns | 125 | `04_melody_with_echo` |
| [5. Arpeggios and chords](#5-arpeggios-and-chords) | chords from the list, minor and major arpeggios, a chord of your own | 150 | `05_arpeggios_and_chords` |
| [6. ADSR and OFF](#6-adsr-and-off) | attack, decay, sustain, release and the step OFF | 93 | `06_adsr_and_off` |
| [7. SID pulse](#7-sid-pulse) | the waveform SID pulse, glide, and how to compare two instruments | 125 | `07_sid_pulse` |
| [8. Second voice](#8-second-voice) | tones and notes on channel 3 | 125 | `08_second_voice` |
| [9. Guitar and voice](#9-guitar-and-voice) | guitars, muted strings, a kick inside a sample, voices | 125 | `09_guitar_and_voice` |
| [10. A whole song](#10-a-whole-song) | the song list, the loop bar, limits, and the exports | 150 | `10_song_and_atari` |

## Before you start

- **Open an example:** click **Open file** in the tracker and choose the file. Undo brings your own song back.
- **Note keys:** the lower row Z X C V B N M plays C D E F G A B. In the lead column it begins at C-4, in the kick and bass and the drum column at C-2. The upper row Q W E R T Y U is one octave higher. The black keys are in the row above. The keys work by position: on a German keyboard Z and Y are swapped.
- **Enter** writes the selected sound: a bass follows the root (R), the lead repeats the last note or the chord. **1** writes OFF in the bass and lead columns, **Delete** clears a step.
- **Filled steps:** clicking a step that has a sound in it also selects that sound. To replace it, click the step first, then select the new sound, then write.
- **Pattern tables:** an empty cell means that the sound goes on. `R 01` is the root with sound 01, `A-4 00` the note A-4 with instrument 00, a single number is a sound without a note. Your pattern numbers may differ if you made them in another order.
- **Mistakes:** Ctrl + Z takes back every step.

## 1. First beat

**Goal:** a beat of four bars with kick, bass, hats and claps. **You learn:** the pattern editor, the drum column, a fill in the last bar.

**Example:** `01_first_beat.json.hbs`, 4 bars, 150 BPM, 0:06 minutes.

### Steps

1. Click **New song**, then **Play from start**. You hear a kick on every beat and a bass between the kicks. Leave it playing.
2. Click step 02 in the **Drums** column and press the key **2**: the open hat. Press 2 also at steps 06, 0A and 0E. This hat on the "and" makes the beat bounce.
3. Press **3** (clap) at steps 04 and 0C, and **1** (closed hat) at 00, 08 and 0F. All four bars use the same pattern, so all four have the hats now.
4. Now a fill at the end. Click bar **03** in the song list. Click **Copy** above **Kick and bass** and **Copy** above **Drums**. This bar now has its own patterns.
5. In the new bass pattern click step 0A, select the sound **00 Kick** on the right and press **Enter**. Do the same at 0D, 0E and 0F. Select 00 again after you click 0E: clicking a filled step also selects the sound that is in it.
6. In the new drum pattern put a clap (3) at 08, 0A, 0C, 0D, 0E and 0F.
7. Click **Play from start** and listen to the end: the kick and the claps run faster and lead back to the beginning.

**Try this:** Use **Loop this bar** while you try a fill, and take away hits until it feels right. A fill with four hits is often better than one with eight.

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | 00 |  | R 01 |  | 00 |  | R 01 |  |
|  | 08-0F | 00 |  | R 01 |  | 00 |  | R 01 |  |
| **Bass 01** | 00-07 | 00 |  | R 01 |  | 00 |  | R 01 |  |
|  | 08-0F | 00 |  | 00 |  | 00 | 00 | 00 | 00 |
| **Drums 00** | 00-07 | 1 |  | 2 |  | 3 |  | 2 |  |
|  | 08-0F | 1 |  | 2 |  | 3 |  | 2 | 1 |
| **Drums 01** | 00-07 | 1 |  | 2 |  | 3 |  | 2 |  |
|  | 08-0F | 3 |  | 3 |  | 3 | 3 | 3 | 3 |

## 2. Roots and pads

**Goal:** a chord progression of eight bars with only one bass pattern. **You learn:** roots, pad notes, the rhythm "Between the kicks".

**Example:** `02_roots_and_pads.json.hbs`, 8 bars, 125 BPM, 0:15 minutes.

### Steps

1. Click **New song** and set **Speed** to 6 (125 BPM).
2. Open the tab **Roots and chords**. Write `C4 E4 A4` into the second field of the first root (A-2). These are its pad notes.
3. Fill in the other roots as in the table. The third root also gets a new bass note: `C3`.
4. Open **Kick and bass** and select **02 Donk open**. Set **Rhythm** to **Between the kicks** and **Pad** to **Opens and fades**. The sound now has a bass and a soft chord in one sample.
5. Go to bass pattern 00. Clear the steps 02, 06, 0A and 0E with **Delete**. Then click step 01, make sure that 02 is selected, and press **Enter**. The step shows an **R**: it follows the root. Do the same at 05, 09 and 0D.
6. Put the open hat (2) at 02, 06, 0A and 0E of the drum pattern and play it. There is one bass pattern, but every bar has its own chord.
7. Click bar 03 and then **Repeat bar** four times. Choose the roots of the bars in the **Root** column as in the song list below.
8. For the last bar click **New root** and make it E-2 with `B3 E4 G#4`. Choose it in bar 07. This chord pulls back to the first one.

**Try this:** Change only the roots and leave the rest: try D-2 with `D4 F4 A4` in bar 05. With roots you can test a progression in seconds.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Top row | Speed | 6 |
| Sound 02 Pad bass | Name | Pad bass |
| Sound 02 Pad bass | Rhythm | Between the kicks |
| Sound 02 Pad bass | Pad | Opens and fades |
| Sound 02 Pad bass | Pad volume | 1.2 |
| Sound 02 Pad bass | Pad detune | 0.006 |
| Root 1 | pad notes | C-4 E-4 A-4 |
| Root 2 | pad notes | C-4 F-4 A-4 |
| Root 3 | bass note | C-3 |
| Root 3 | pad notes | C-4 E-4 G-4 |
| Root 4 | bass note | G-2 |
| Root 4 | pad notes | B-3 D-4 G-4 |
| Root 5 | made with | **New root** |
| Root 5 | bass note | E-2 |
| Root 5 | pad notes | B-3 E-4 G#4 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | 00 | R 02 |  |  | 00 | R 02 |  |  |
|  | 08-0F | 00 | R 02 |  |  | 00 | R 02 |  |  |
| **Drums 00** | 00-07 |  |  | 2 |  |  |  | 2 |  |
|  | 08-0F |  |  | 2 |  |  |  | 2 |  |

### Song list

| Bar | Bass | Root | Lead | Drums |
|---|---|---|---|---|
| 00 | 00 | A-2 | 00 | 00 |
| 01 | 00 | F-2 | 00 | 00 |
| 02 | 00 | C-3 | 00 | 00 |
| 03 | 00 | G-2 | 00 | 00 |
| 04 | 00 | A-2 | 00 | 00 |
| 05 | 00 | F-2 | 00 | 00 |
| 06 | 00 | C-3 | 00 | 00 |
| 07 | 00 | E-2 | 00 | 00 |

## 3. Acid bass

**Goal:** a squelching bass line of the nineties. **You learn:** the filter, resonance, fixed notes instead of roots, the memory line.

**Example:** `03_acid_bass.json.hbs`, 4 bars, 150 BPM, 0:06 minutes.

### Steps

1. Click **New song**. Select **01 Donk closed** in the tab **Kick and bass** and give it the name `Acid closed`.
2. Set **Saw** to 1 and **Square** to 0. Now move **Resonance** up to 1.54 and listen: the filter begins to whistle.
3. Set **Filter low**, **Filter opens by** and **Filter speed** as in the table. **Pitch bend** goes to 0.
4. Do the same with **02 Donk open**: the name is `Acid open`, and **Filter opens by** is much higher (2400). The two sounds are the same instrument with a closed and an open filter.
5. Write the pattern Bass 00. The notes are fixed, so use the letter keys and not Enter. **Z** is C, **X** is D, **C** is E, **B** is G, **N** is A; the row from **Q** on is one octave higher. Select sound 01 or 02 before you write a note.
6. Switch often between the two sounds: this movement is the acid sound. Then write the drum pattern.
7. Give all four bars the root A-2, so that they also look right. Then click bar 03 and **Copy** above the bass, and write the variation Bass 01.
8. Look at the memory line at the bottom. Every different note of each sound needs its own sample, so a line with few notes saves room.

**Try this:** Play with **Filter speed**: 6 says "wow", 40 only clicks. For more dirt turn up **Drive**.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Sound 01 Acid closed | Name | Acid closed |
| Sound 01 Acid closed | Saw | 1 |
| Sound 01 Acid closed | Square | 0 |
| Sound 01 Acid closed | Filter low | 140 |
| Sound 01 Acid closed | Filter opens by | 700 |
| Sound 01 Acid closed | Filter speed | 18 |
| Sound 01 Acid closed | Resonance | 1.54 |
| Sound 01 Acid closed | Pitch bend | 0 |
| Sound 01 Acid closed | Length in frames | 8 |
| Sound 02 Acid open | Name | Acid open |
| Sound 02 Acid open | Saw | 1 |
| Sound 02 Acid open | Square | 0 |
| Sound 02 Acid open | Filter low | 140 |
| Sound 02 Acid open | Filter opens by | 2400 |
| Sound 02 Acid open | Filter speed | 12 |
| Sound 02 Acid open | Resonance | 1.56 |
| Sound 02 Acid open | Pitch bend | 0 |
| Sound 02 Acid open | Length in frames | 9 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | 00 |  | A-2 01 | A-2 02 | 00 | A-3 01 | A-2 01 | C-3 02 |
|  | 08-0F | 00 |  | A-2 01 | E-3 02 | 00 | A-2 01 | G-2 02 | A-2 01 |
| **Bass 01** | 00-07 | 00 |  | A-2 01 | C-3 02 | 00 | A-2 01 | A-3 02 | A-2 01 |
|  | 08-0F | 00 | G-2 01 | A-2 02 |  | 00 | C-3 02 | E-3 02 | G-2 01 |
| **Drums 00** | 00-07 | 1 |  | 2 |  | 3 |  | 2 |  |
|  | 08-0F | 1 |  | 2 |  | 3 |  | 2 |  |

## 4. Melody with echo

**Goal:** a melody that fills the room, although there is only one voice. **You learn:** lead instruments, the button "Add echoes", copies of patterns.

**Example:** `04_melody_with_echo.json.hbs`, 8 bars, 125 BPM, 0:15 minutes.

### Steps

1. Click **New song** and set **Speed** to 6. Put the open hat (2) at 02, 06, 0A and 0E of the drum pattern.
2. Open the tab **Lead** and select **00 Plucked**. Set **Steps to move on**, at the end of the tab, to 4: after every note the cursor jumps one beat.
3. Click step 00 in the **Lead** column of bar 00 and write A-4, C-5, E-5, D-5: the keys **N**, **Q**, **E**, **W**. Then add C-5 at step 0E.
4. Every bar needs its own melody: click bar 01, then **New** above **Lead**, and write Lead 01. Do the same for the bars 02 and 03. The last note of bar 03 is played by **02 Long**, which has a vibrato.
5. Play the four bars. The melody is right, but it sounds dry.
6. Click bar 03 and **Repeat bar** four times. Choose the roots A, F, G, E for the new bars. Write lead pattern 00 into bar 04, then click **Copy** above **Lead**: the echo goes into this copy and the original stays dry.
7. Select the quiet instrument **01 Echo** and click **Add echoes with 01**. Every empty step gets the note from three steps before.
8. Do the same for the bars 05 and 06. Now play all eight bars: first dry, then with echo.

**Try this:** The echo is a normal note in the pattern. Delete a few of them where the melody should breathe.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Top row | Speed | 6 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Lead 00** | 00-07 | A-4 00 |  |  |  | C-5 00 |  |  |  |
|  | 08-0F | E-5 00 |  |  |  | D-5 00 |  | C-5 00 |  |
| **Lead 01** | 00-07 | A-4 00 |  |  |  | C-5 00 |  |  |  |
|  | 08-0F | F-5 00 |  |  |  | E-5 00 |  | C-5 00 |  |
| **Lead 02** | 00-07 | B-4 00 |  |  |  | D-5 00 |  |  |  |
|  | 08-0F | G-5 00 |  |  |  | E-5 00 |  | D-5 00 |  |
| **Lead 03** | 00-07 | B-4 00 |  |  |  | G#4 00 |  |  |  |
|  | 08-0F | E-4 02 |  |  |  |  |  |  |  |
| **Lead 04** | 00-07 | A-4 00 | C-5 01 | D-5 01 | A-4 01 | C-5 00 |  | A-4 01 | C-5 01 |
|  | 08-0F | E-5 00 |  | C-5 01 | E-5 01 | D-5 00 |  | C-5 00 | D-5 01 |
| **Lead 05** | 00-07 | A-4 00 | C-5 01 | E-5 01 | A-4 01 | C-5 00 |  | A-4 01 | C-5 01 |
|  | 08-0F | F-5 00 |  | C-5 01 | F-5 01 | E-5 00 |  | C-5 00 | E-5 01 |
| **Lead 06** | 00-07 | B-4 00 | D-5 01 | E-5 01 | B-4 01 | D-5 00 |  | B-4 01 | D-5 01 |
|  | 08-0F | G-5 00 |  | D-5 01 | G-5 01 | E-5 00 |  | D-5 00 | E-5 01 |

### Song list

| Bar | Bass | Root | Lead | Drums |
|---|---|---|---|---|
| 00 | 00 | A-2 | 00 | 00 |
| 01 | 00 | F-2 | 01 | 00 |
| 02 | 00 | G-2 | 02 | 00 |
| 03 | 00 | E-2 | 03 | 00 |
| 04 | 00 | A-2 | 04 | 00 |
| 05 | 00 | F-2 | 05 | 00 |
| 06 | 00 | G-2 | 06 | 00 |
| 07 | 00 | E-2 | 03 | 00 |

## 5. Arpeggios and chords

**Goal:** full chords from a single voice, in two ways. **You learn:** chords from the list, minor and major arpeggios, a chord of your own.

**Example:** `05_arpeggios_and_chords.json.hbs`, 8 bars, 150 BPM, 0:12 minutes.

### Steps

1. Click **New song** and write the drum pattern from the table.
2. Open **Roots and chords**. Under **Chords for the lead** there are four chords: Am, F, G and E. Click **Use** next to Am: you hear it, and the instrument **03 Chord** is selected.
3. Click step 00 of the **Lead** column and press **Enter**. The step shows `Am 03`. Put the chord also at 03, 06, 0A and 0C. This rhythm pushes against the straight kick.
4. Make a new lead pattern for each of the bars 01 to 03, with the same rhythm and the chords F, G and E.
5. For the last bar click **New chord**, name it `Esus4` and write `B3 E4 A4 B4`. Use it at 00, 03 and 06, and the normal E at 0A and 0C. The tension resolves within the bar.
6. Now the second way. Repeat the last bar four times and give the new bars the roots A, F, G, E and new lead patterns.
7. Select **09 Minor arp** in the tab **Lead** and write an A-4: one note, but you hear A minor. For F, G and E use **0A Major arp**.
8. Put **08 Octaves** between them, as in the table. So the line also has a melody.

**Try this:** Change **Half tone steps** of the Minor arp to `0 3 7 10` for a jazzy seventh chord, or **Change** to **Every second frame** for a rougher sound.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Chord Esus4 | notes | B-3 E-4 A-4 B-4 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Lead 00** | 00-07 | Am 03 |  |  | Am 03 |  |  | Am 03 |  |
|  | 08-0F |  |  | Am 03 |  | Am 03 |  |  |  |
| **Lead 01** | 00-07 | F 03 |  |  | F 03 |  |  | F 03 |  |
|  | 08-0F |  |  | F 03 |  | F 03 |  |  |  |
| **Lead 02** | 00-07 | G 03 |  |  | G 03 |  |  | G 03 |  |
|  | 08-0F |  |  | G 03 |  | G 03 |  |  |  |
| **Lead 03** | 00-07 | Esus4 03 |  |  | Esus4 03 |  |  | Esus4 03 |  |
|  | 08-0F |  |  | E 03 |  | E 03 |  |  |  |
| **Lead 04** | 00-07 | A-4 09 |  | A-4 09 |  | C-5 08 |  | A-4 09 |  |
|  | 08-0F | E-5 08 |  | A-4 09 |  | C-5 08 |  | A-4 09 |  |
| **Lead 05** | 00-07 | F-4 0A |  | F-4 0A |  | A-4 08 |  | F-4 0A |  |
|  | 08-0F | C-5 08 |  | F-4 0A |  | A-4 08 |  | F-4 0A |  |
| **Lead 06** | 00-07 | G-4 0A |  | G-4 0A |  | B-4 08 |  | G-4 0A |  |
|  | 08-0F | D-5 08 |  | G-4 0A |  | B-4 08 |  | G-4 0A |  |
| **Lead 07** | 00-07 | E-4 0A |  | E-4 0A |  | G#4 08 |  | E-4 0A |  |
|  | 08-0F | B-4 08 |  | E-4 0A |  | G#4 08 |  | B-4 08 |  |
| **Drums 00** | 00-07 | 1 |  | 2 |  | 3 |  | 2 |  |
|  | 08-0F | 1 |  | 2 |  | 3 |  | 2 | 1 |

### Song list

| Bar | Bass | Root | Lead | Drums |
|---|---|---|---|---|
| 00 | 00 | A-2 | 00 | 00 |
| 01 | 00 | F-2 | 01 | 00 |
| 02 | 00 | G-2 | 02 | 00 |
| 03 | 00 | E-2 | 03 | 00 |
| 04 | 00 | A-2 | 04 | 00 |
| 05 | 00 | F-2 | 05 | 00 |
| 06 | 00 | G-2 | 06 | 00 |
| 07 | 00 | E-2 | 07 | 00 |

## 6. ADSR and OFF

**Goal:** soft strings that swell, and an organ that stops at once. **You learn:** attack, decay, sustain, release and the step OFF.

**Example:** `06_adsr_and_off.json.hbs`, 8 bars, 93 BPM, 0:20 minutes.

### Steps

1. Click **New song** and set **Speed** to 8. Write the bass and drum patterns from the table.
2. Open the tab **Lead** and select **02 Long**. Under **Volume** set **Shape** to **ADSR**.
3. Set **Attack** to 14: the note now swells in. **Decay** 20 and **Sustain** 7 let it fall back to a quieter level, where it stays. 50 frames are one second.
4. Set **Release** to 40 and **Highest level** to 11, and name the instrument `Strings`.
5. Write A-4 at step 00 of the lead. It holds and holds, into the next bar too. An ADSR note needs an end.
6. Click step 0A and press **1**: the step shows **OFF**. From here the release starts, and the note fades out during the last steps of the bar.
7. Write the bars 01 to 03, each with its own lead pattern.
8. Now the opposite: select **00 Plucked**, click **Copy** and name it `Organ`. Set the shape to **ADSR** with attack 0, decay 0, sustain 9, release 2, highest level 9. Write the bars 04 to 07. Here the OFF steps make the rhythm.

**Try this:** If you do not hear the release, the next note comes too early. Move the OFF some steps forward.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Top row | Speed | 8 |
| Instrument 02 Strings | Name | Strings |
| Instrument 02 Strings | Shape | ADSR |
| Instrument 02 Strings | Attack, Decay, Sustain, Release, Highest level | 14, 20, 7, 40, 11 |
| Instrument 10 Organ | made with | **Copy** of 00 Plucked |
| Instrument 10 Organ | Name | Organ |
| Instrument 10 Organ | Shape | ADSR |
| Instrument 10 Organ | Attack, Decay, Sustain, Release, Highest level | 0, 0, 9, 2, 9 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | 00 |  |  |  | R 01 |  |  |  |
|  | 08-0F | 00 |  |  |  | R 01 |  | R 01 |  |
| **Lead 00** | 00-07 | A-4 02 |  |  |  |  |  |  |  |
|  | 08-0F |  |  | OFF |  |  |  |  |  |
| **Lead 01** | 00-07 | C-5 02 |  |  |  |  |  |  |  |
|  | 08-0F |  |  | OFF |  |  |  |  |  |
| **Lead 02** | 00-07 | B-4 02 |  |  |  |  |  | D-5 02 |  |
|  | 08-0F |  |  | OFF |  |  |  |  |  |
| **Lead 03** | 00-07 | G#4 02 |  |  |  |  |  |  |  |
|  | 08-0F |  |  |  |  | OFF |  |  |  |
| **Lead 04** | 00-07 | A-4 10 |  | OFF |  | A-4 10 |  | OFF |  |
|  | 08-0F | E-5 10 |  |  |  | OFF |  |  |  |
| **Lead 05** | 00-07 | F-4 10 |  | OFF |  | F-4 10 |  | OFF |  |
|  | 08-0F | C-5 10 |  |  |  | OFF |  |  |  |
| **Lead 06** | 00-07 | G-4 10 |  | OFF |  | G-4 10 |  | OFF |  |
|  | 08-0F | D-5 10 |  |  |  | OFF |  |  |  |
| **Lead 07** | 00-07 | E-4 10 |  | OFF |  | E-4 10 |  | OFF |  |
|  | 08-0F | B-4 10 |  |  |  | G#4 10 |  | OFF |  |
| **Drums 00** | 00-07 |  |  | 1 |  | 3 |  | 1 |  |
|  | 08-0F |  |  | 1 |  | 3 |  | 1 |  |

### Song list

| Bar | Bass | Root | Lead | Drums |
|---|---|---|---|---|
| 00 | 00 | A-2 | 00 | 00 |
| 01 | 00 | F-2 | 01 | 00 |
| 02 | 00 | G-2 | 02 | 00 |
| 03 | 00 | E-2 | 03 | 00 |
| 04 | 00 | A-2 | 04 | 00 |
| 05 | 00 | F-2 | 05 | 00 |
| 06 | 00 | G-2 | 06 | 00 |
| 07 | 00 | E-2 | 07 | 00 |

## 7. SID pulse

**Goal:** the moving lead sound of the C64. **You learn:** the waveform SID pulse, glide, and how to compare two instruments.

**Example:** `07_sid_pulse.json.hbs`, 8 bars, 125 BPM, 0:15 minutes.

### Steps

1. Click **New song** and set **Speed** to 6. Write the bass and drum patterns from the table.
2. Select **06 Glide lead** in the tab **Lead** and write the four lead patterns 00 to 03. The notes slide into each other, because **Glide** is on. The sound is a clean square wave.
3. Click **Copy** next to the name of the instrument. Name the copy `SID glide`.
4. Set **Waveform** to **SID pulse (needs more raster time)**. Three new settings appear.
5. Set **Width from** to 42%, **Width to** to 10% and **Width speed** to 7. The pulse now gets thinner and wider all the time.
6. Set **Noise at start** to 1: a short click at every note, as in many C64 tunes.
7. Repeat the last bar four times, give the new bars the roots A, F, G, E and write the same melody with the new instrument (number 10).
8. Play the song: four bars clean, four bars SID. The memory line says **Player with SID pulse**: the player is a little longer now.

**Try this:** High notes cost more time on the Atari: about 6 raster lines at C-4, but 26 at C-6. Keep the SID melody between C-4 and C-5 if your program needs the time.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Top row | Speed | 6 |
| Instrument 10 SID glide | made with | **Copy** of 06 Glide lead |
| Instrument 10 SID glide | Name | SID glide |
| Instrument 10 SID glide | Waveform | SID pulse |
| Instrument 10 SID glide | Noise at start | 1 fr |
| Instrument 10 SID glide | Width from, Width to, Width speed | 42%, 10%, 7 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | 00 |  | R 01 |  | 00 |  | R 01 | R 01 |
|  | 08-0F | 00 |  | R 01 |  | 00 |  | R 01 |  |
| **Lead 00** | 00-07 | A-4 06 |  |  |  | E-5 06 |  |  |  |
|  | 08-0F | D-5 06 |  | C-5 06 |  | B-4 06 |  | C-5 06 |  |
| **Lead 01** | 00-07 | A-4 06 |  |  |  |  |  | C-5 06 |  |
|  | 08-0F | F-5 06 |  |  |  | E-5 06 |  | C-5 06 |  |
| **Lead 02** | 00-07 | D-5 06 |  |  |  | B-4 06 |  |  |  |
|  | 08-0F | G-4 06 |  | A-4 06 |  | B-4 06 |  | D-5 06 |  |
| **Lead 03** | 00-07 | E-5 06 |  |  |  |  |  | D-5 06 |  |
|  | 08-0F | B-4 06 |  |  |  | G#4 06 |  |  |  |
| **Lead 04** | 00-07 | A-4 10 |  |  |  | E-5 10 |  |  |  |
|  | 08-0F | D-5 10 |  | C-5 10 |  | B-4 10 |  | C-5 10 |  |
| **Lead 05** | 00-07 | A-4 10 |  |  |  |  |  | C-5 10 |  |
|  | 08-0F | F-5 10 |  |  |  | E-5 10 |  | C-5 10 |  |
| **Lead 06** | 00-07 | D-5 10 |  |  |  | B-4 10 |  |  |  |
|  | 08-0F | G-4 10 |  | A-4 10 |  | B-4 10 |  | D-5 10 |  |
| **Lead 07** | 00-07 | E-5 10 |  |  |  |  |  | D-5 10 |  |
|  | 08-0F | B-4 10 |  |  |  | G#4 10 |  |  |  |
| **Drums 00** | 00-07 | 1 |  | 2 |  | 3 |  | 2 |  |
|  | 08-0F | 1 |  | 2 | 1 | 3 |  | 2 |  |

### Song list

| Bar | Bass | Root | Lead | Drums |
|---|---|---|---|---|
| 00 | 00 | A-2 | 00 | 00 |
| 01 | 00 | F-2 | 01 | 00 |
| 02 | 00 | G-2 | 02 | 00 |
| 03 | 00 | E-2 | 03 | 00 |
| 04 | 00 | A-2 | 04 | 00 |
| 05 | 00 | F-2 | 05 | 00 |
| 06 | 00 | G-2 | 06 | 00 |
| 07 | 00 | E-2 | 07 | 00 |

## 8. Second voice

**Goal:** a second melody next to the lead, and a tom fill. **You learn:** tones and notes on channel 3.

**Example:** `08_second_voice.json.hbs`, 4 bars, 125 BPM, 0:07 minutes.

### Steps

1. Click **New song** and set **Speed** to 6.
2. Write the four slow lead patterns with **00 Plucked**: one for each bar. Set **Steps to move on** to 4, so that you need only a few keys.
3. Set **Steps to move on** back to 1 and open the tab **Drums**. Click **Plucked tone** under **Add a tone**. It becomes sound 4 and can play notes.
4. Click step 00 in the **Drums** column of bar 00. The keys are a piano now: write A-2 at 00, E-3 at 03 and A-3 at 04.
5. Press **2** at 02, 06, 0A and 0E for the open hats. Hats and notes share the channel, and the newer sound always wins. So put the notes where no hat is. **Select sound 04 again before you write more notes:** with a hat selected, the letter keys do nothing.
6. Fill the pattern as in the table. Then click **New** above **Drums** in the bars 01 to 03 and write the same rhythm with the notes of F, G and E.
7. Click **Tom** under **Add a tone**: sound 5. Put it into the last half of bar 03 as a fill. The key is **5**.
8. Point at a note in the drum column: the text shows how far it is out of tune. Low notes are nearly right, high ones are not, so stay below C-4.

**Try this:** Try **Held tone** instead: with OFF (key 0) at the end it makes a quiet background voice.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Top row | Speed | 6 |
| Drums 4 Plucked tone | made with | Add a tone: **Plucked tone** |
| Drums 5 Tom | made with | Add a tone: **Tom** |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Lead 00** | 00-07 | E-5 00 |  |  |  |  |  |  |  |
|  | 08-0F | D-5 00 |  |  |  | C-5 00 |  |  |  |
| **Lead 01** | 00-07 | C-5 00 |  |  |  |  |  |  |  |
|  | 08-0F | A-4 00 |  |  |  | C-5 00 |  |  |  |
| **Lead 02** | 00-07 | D-5 00 |  |  |  |  |  |  |  |
|  | 08-0F | B-4 00 |  |  |  | D-5 00 |  |  |  |
| **Lead 03** | 00-07 | B-4 00 |  |  |  |  |  |  |  |
|  | 08-0F | G#4 00 |  |  |  |  |  |  |  |
| **Drums 00** | 00-07 | A-2 4 |  | 2 | E-3 4 | A-3 4 |  | 2 | E-3 4 |
|  | 08-0F | A-2 4 |  | 2 | E-3 4 | A-3 4 |  | 2 | E-3 4 |
| **Drums 01** | 00-07 | F-2 4 |  | 2 | C-3 4 | F-3 4 |  | 2 | C-3 4 |
|  | 08-0F | F-2 4 |  | 2 | C-3 4 | F-3 4 |  | 2 | C-3 4 |
| **Drums 02** | 00-07 | G-2 4 |  | 2 | D-3 4 | G-3 4 |  | 2 | D-3 4 |
|  | 08-0F | G-2 4 |  | 2 | D-3 4 | G-3 4 |  | 2 | D-3 4 |
| **Drums 03** | 00-07 | E-2 4 |  | 2 | B-2 4 | E-3 4 |  | 2 | B-2 4 |
|  | 08-0F | 5 |  | 5 |  | 5 | 5 | 5 | 5 |

## 9. Guitar and voice

**Goal:** a rock riff with power chords and a shout. **You learn:** guitars, muted strings, a kick inside a sample, voices.

**Example:** `09_guitar_and_voice.json.hbs`, 4 bars, 125 BPM, 0:07 minutes.

### Steps

1. Click **New song** and set **Speed** to 6. Change the bass notes of the four roots to E2, G2, A2 and D2.
2. Open **Kick and bass** and click **New guitar**. This is sound 04: a power chord with distortion.
3. Click **New muted guitar**: sound 05, the short dull "chug" with the hand on the strings.
4. The channel plays only one sound at a time, so a kick would cut off the chord. The way out: click **New guitar** again (sound 06), name it `Chord + kick`, set **Kick mixed in** to 0.9 and **Length in frames** to 12. Kick and chord are now one sample.
5. Clear all steps of bass pattern 00. Then put in sound 06 at 00 and 08, sound 05 at 03, 04, 06, 07 and 0B, and sound 04 at 0C. Select the sound first, then press **Enter** at the step: so the riff follows the roots.
6. Write the drum pattern. The clap on 04 and 0C takes the place of the snare.
7. Click bar 03 and make a **Copy** of both patterns. Click **Hey** in the row **Voices**: sound 07. Put it at step 0C. Then clear 0B and put the sound **00 Kick** at 0A, 0E and 0F.
8. Look at the memory line. Guitars need a lot of room: every chord on another root is a new sample.

**Try this:** Load your own word with **Load WAV**. Vowels work well; S and F get lost, because the samples have no high frequencies.

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Top row | Speed | 6 |
| Sound 04 Power chord | made with | **New guitar** |
| Sound 05 Muted chug | made with | **New muted guitar** |
| Sound 06 Chord + kick | made with | **New guitar** |
| Sound 06 Chord + kick | Name | Chord + kick |
| Sound 06 Chord + kick | Kick mixed in | 0.9 |
| Sound 06 Chord + kick | Length in frames | 12 |
| Sound 07 Hey | made with | Voices: **Hey** |
| Root 1 | bass note | E-2 |
| Root 2 | bass note | G-2 |
| Root 3 | bass note | A-2 |
| Root 4 | bass note | D-2 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | R 06 |  |  | R 05 | R 05 |  | R 05 | R 05 |
|  | 08-0F | R 06 |  |  | R 05 | R 04 |  |  |  |
| **Bass 01** | 00-07 | R 06 |  |  | R 05 | R 05 |  | R 05 | R 05 |
|  | 08-0F | R 06 |  | 00 |  | 07 |  | 00 | 00 |
| **Drums 00** | 00-07 | 1 |  | 1 |  | 3 |  | 1 |  |
|  | 08-0F | 1 |  | 1 |  | 3 |  | 1 |  |
| **Drums 01** | 00-07 | 1 |  | 1 |  | 3 |  | 1 |  |
|  | 08-0F | 1 |  | 1 |  |  |  | 3 | 3 |

## 10. A whole song

**Goal:** a finished song with intro, break and finale, running on the Atari. **You learn:** the song list, the loop bar, limits, and the exports.

**Example:** `10_song_and_atari.json.hbs`, 24 bars, 150 BPM, 0:38 minutes.

### Steps

1. Open the example file `10_song_and_atari.json.hbs` with **Open file** and play it once. It has 24 bars, but only 5 bass, 13 lead and 4 drum patterns. Songs are made by repeating and changing little things.
2. Look at the song list and find the parts from the table below. A new part starts every four bars, and something always comes in or goes away.
3. Click bar 07. It has its own bass and drum pattern, the fill. Bars 0B, 0F, 13 and 17 use the same one: a change in it is heard five times.
4. Click bar 04: the line above it shows the loop. After the last bar the song goes on here, so the intro plays only once. To set it, select a bar and click **Loop from here**.
5. Make it your own: select bar 0B, click **Repeat bar** and give the new bar other patterns. Write your name into **Author**.
6. Read the memory line at the bottom. As long as no message appears, the song fits into the player.
7. Click **Save file**. Then click **Export** and **Export .xex**: this is a program for the Atari with title, playing time and raster time. Open it in an emulator such as Altirra (PAL), or copy it to a real machine.
8. For your own demo or game export the two **.inc** files instead. The [reference](../REFERENCE.md#player-in-your-own-program) shows how to call the player.

**Try this:** A good test: mute one channel after the other. If a part still sounds good with one channel less, it is well built.

### Parts

| Bars | Part | What happens |
|---|---|---|
| 00-03 | Intro | only the kick; from bar 02 on the open hat |
| 04-07 | Theme A | bass, claps and the melody with echo |
| 08-0B | Theme B | the arpeggios |
| 0C-0F | Break | no kick, a slow melody, a fill at the end |
| 10-17 | Finale | both themes with the open bass |

### Settings that differ from a new song

| Where | Setting | Value |
|---|---|---|
| Sound 02 Donk open | Filter opens by | 1500 |
| Sound 02 Donk open | Resonance | 1.43 |
| Song list | Loop from here | bar 04 |

### Patterns

| Pattern | Steps | 0 / 8 | 1 / 9 | 2 / A | 3 / B | 4 / C | 5 / D | 6 / E | 7 / F |
|---|---|---|---|---|---|---|---|---|---|
| **Bass 00** | 00-07 | 00 |  |  |  | 00 |  |  |  |
|  | 08-0F | 00 |  |  |  | 00 |  |  |  |
| **Bass 01** | 00-07 | 00 |  | R 01 |  | 00 |  | R 01 |  |
|  | 08-0F | 00 |  | R 01 |  | 00 |  | R 01 | R 01 |
| **Bass 02** | 00-07 | 00 |  | R 02 |  | 00 |  | R 02 | R 01 |
|  | 08-0F | 00 |  | R 02 |  | 00 | R 01 | R 02 |  |
| **Bass 03** | 00-07 | R 02 |  |  |  |  |  | R 02 |  |
|  | 08-0F |  |  |  |  | R 02 |  |  |  |
| **Bass 04** | 00-07 | 00 |  | R 01 |  | 00 |  | R 01 |  |
|  | 08-0F | 00 |  | 00 |  | 00 | 00 | 00 | 00 |
| **Lead 01** | 00-07 | A-4 00 | A-4 01 |  | C-5 00 | A-4 01 |  | E-5 00 | C-5 01 |
|  | 08-0F |  | D-5 00 | E-5 01 |  | C-5 00 | D-5 01 | B-4 00 | C-5 01 |
| **Lead 02** | 00-07 | A-4 00 | A-4 01 |  | C-5 00 | A-4 01 |  | F-5 00 | C-5 01 |
|  | 08-0F |  | E-5 00 | F-5 01 |  | C-5 00 | E-5 01 | A-4 00 | C-5 01 |
| **Lead 03** | 00-07 | B-4 00 | B-4 01 |  | D-5 00 | B-4 01 |  | G-5 00 | D-5 01 |
|  | 08-0F |  | E-5 00 | G-5 01 |  | D-5 00 | E-5 01 | B-4 00 | D-5 01 |
| **Lead 04** | 00-07 | B-4 00 | B-4 01 |  | G#4 00 | B-4 01 |  | E-5 00 | G#4 01 |
|  | 08-0F |  | D-5 00 | E-5 01 |  | B-4 00 | D-5 01 | G#4 00 | B-4 01 |
| **Lead 05** | 00-07 | A-4 09 |  |  | A-4 09 |  |  | A-4 09 |  |
|  | 08-0F |  |  | A-4 09 |  | A-4 09 |  |  |  |
| **Lead 06** | 00-07 | F-4 0A |  |  | F-4 0A |  |  | F-4 0A |  |
|  | 08-0F |  |  | F-4 0A |  | F-4 0A |  |  |  |
| **Lead 07** | 00-07 | G-4 0A |  |  | G-4 0A |  |  | G-4 0A |  |
|  | 08-0F |  |  | G-4 0A |  | G-4 0A |  |  |  |
| **Lead 08** | 00-07 | E-4 0A |  |  | E-4 0A |  |  | E-4 0A |  |
|  | 08-0F |  |  | E-4 0A |  | E-4 0A |  |  |  |
| **Lead 09** | 00-07 | A-4 06 |  |  |  |  |  |  |  |
|  | 08-0F | C-5 06 |  |  |  | E-5 06 |  |  |  |
| **Lead 0A** | 00-07 | F-5 06 |  |  |  |  |  |  |  |
|  | 08-0F | E-5 06 |  |  |  | C-5 06 |  |  |  |
| **Lead 0B** | 00-07 | D-5 06 |  |  |  |  |  |  |  |
|  | 08-0F | E-5 06 |  |  |  | G-5 06 |  |  |  |
| **Lead 0C** | 00-07 | E-5 06 |  |  |  |  |  |  |  |
|  | 08-0F | D-5 06 |  |  |  | B-4 06 |  |  |  |
| **Drums 01** | 00-07 |  |  | 2 |  |  |  | 2 |  |
|  | 08-0F |  |  | 2 |  |  |  | 2 |  |
| **Drums 02** | 00-07 | 1 |  | 2 |  | 3 |  | 2 |  |
|  | 08-0F | 1 |  | 2 |  | 3 |  | 2 | 1 |
| **Drums 03** | 00-07 | 1 |  | 1 |  | 1 |  | 1 |  |
|  | 08-0F | 3 |  | 3 |  | 3 | 3 | 3 | 3 |

### Song list

| Bar | Bass | Root | Lead | Drums |
|---|---|---|---|---|
| 00 | 00 | A-2 | 00 | 00 |
| 01 | 00 | A-2 | 00 | 00 |
| 02 | 00 | A-2 | 00 | 01 |
| 03 | 00 | A-2 | 00 | 01 |
| 04 | 01 | A-2 | 01 | 02 |
| 05 | 01 | F-2 | 02 | 02 |
| 06 | 01 | G-2 | 03 | 02 |
| 07 | 04 | E-2 | 04 | 03 |
| 08 | 01 | A-2 | 05 | 02 |
| 09 | 01 | F-2 | 06 | 02 |
| 0A | 01 | G-2 | 07 | 02 |
| 0B | 04 | E-2 | 08 | 03 |
| 0C | 03 | A-2 | 09 | 00 |
| 0D | 03 | F-2 | 0A | 00 |
| 0E | 03 | G-2 | 0B | 01 |
| 0F | 04 | E-2 | 0C | 03 |
| 10 | 02 | A-2 | 01 | 02 |
| 11 | 02 | F-2 | 02 | 02 |
| 12 | 02 | G-2 | 03 | 02 |
| 13 | 04 | E-2 | 04 | 03 |
| 14 | 02 | A-2 | 05 | 02 |
| 15 | 02 | F-2 | 06 | 02 |
| 16 | 02 | G-2 | 07 | 02 |
| 17 | 04 | E-2 | 08 | 03 |
