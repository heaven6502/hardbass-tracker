* The three switches. The tracker sets them in every export; here they are set only if your program has not done it
        .ifndef WITH_SID_PULSE
WITH_SID_PULSE                      = 0                     ; 1 = with the SID pulse
        .endif
        .ifndef WITH_CHANNEL_3_TONES
WITH_CHANNEL_3_TONES                = 0                     ; 1 = with tones on channel 3
        .endif
        .ifndef WITH_FILTER_BASS
WITH_FILTER_BASS                    = 0                     ; 1 = with the filter bass: lead on channels 2+4, samples on channel 1
        .endif
* ============================================================================
*  Hardbass player. The tune (hardbass_music.inc) is made by hardbass_tracker.html
*  Channel 4 = kick and bass: 4 bit samples, one every 8 scanlines (39 in a frame), written by a timer interrupt
*  Channels 1+2 joined, 16 bit = lead: instruments with volume curve, waveform, arpeggio, glide, vibrato. Channel 3 = noise
*  WITH_SID_PULSE = 1 before this file: with the SID pulse (a second timer interrupt for every half wave of the lead). 0 = without, no byte more
*  WITH_CHANNEL_3_TONES = 1 before this file: channel 3 also plays tones, with the 15.6 kHz clock. 0 = noise only, no byte more
*  WITH_FILTER_BASS = 1 before this file: the lead is a bass on channels 2+4, and the samples are on channel 1. Not together with the SID pulse. 0 = without, no byte more
*    Channel 4 = square; every tick of its timer also sets channel 2 back (high pass filter), so channel 2 is a pulse one octave higher. Its width moves because the two are 0-2 steps apart
*  This player is for one tune. Several songs with one player in memory: programming/shared_player, with the example programming/five_songs
*  music_initialize once; then in every vertical blank first music_output_frame, cli, and later music_calculate_frame
*  PAL and NTSC: music_initialize finds out which one it is. PAL: a frame of the music is a frame of the screen
*  NTSC: 262 lines are not a multiple of 8, so the samples are counted. After 39 of them comes the next frame of the music, 50.4 times in a second
* ============================================================================
AUDF1                               = $D200
AUDC4                               = $D207
AUDCTL                              = $D208
STIMER                              = $D209
SKCTL                               = $D20F
SAMPLE_TIMER_START_VCOUNT           = 126                   ; line / 2 where timer 4 starts
        .ifndef WITH_FILTER_BASS
WITH_FILTER_BASS                    = 0
        .endif
        .if WITH_FILTER_BASS
        ert WITH_SID_PULSE                                  ; both need the same channels
SAMPLE_OUTPUT                       = $D201                 ; AUDC1
SAMPLE_TIMER_PITCH                  = $D200                 ; AUDF1
SAMPLE_TIMER_INTERRUPT              = 1                     ; the value for IRQEN that starts the samples
        .else
SAMPLE_OUTPUT                       = $D207                 ; AUDC4
SAMPLE_TIMER_PITCH                  = $D206                 ; AUDF4
SAMPLE_TIMER_INTERRUPT              = 4
        .endif
* ---- short names from versions before 1.3.0042, so that programs written for them still assemble
MBARS                               = MUSIC_BAR_COUNT
MLOOP                               = MUSIC_LOOP_BAR
MSTEP                               = MUSIC_FRAMES_PER_STEP
minit                               = music_initialize
mout                                = music_output_frame
mplay                               = music_calculate_frame
smpa                                = sample_address
mcnt                                = step_frames_left
mstp                                = current_step
mbar                                = current_bar
mpb                                 = bass_pattern_pointer
mpl                                 = lead_pattern_pointer
mpd                                 = drum_pattern_pointer
mreg                                = pokey_values_next_frame
mon                                 = music_is_on
* ---- zero page: only these 8 bytes. Each pointer may be anywhere in the zero page
bass_pattern_pointer                = $40                   ; words: the three patterns of this bar
lead_pattern_pointer                = $42
drum_pattern_pointer                = $44
volume_curve_pointer                = $46                   ; word: volume curve of the lead

sample_interrupt
        pha                                                 ; every 8 scanlines, 46 cycles
sample_address                      = *+1                   ; word inside of the code: address of the next sample
        lda $FFFF                                           ; it changes all the time
        sta SAMPLE_OUTPUT                                   ; volume only: the value goes straight to the loudspeaker
        inc sample_address                                  ; the 39 samples of a frame never cross a page
timer_4_confirm_value_1             = *+1                   ; the two values that confirm timer 4: 0, 4 or with the pulse on 2, 6. Filter bass: timer 1, 0, 1
        lda #0                                              ; confirm the interrupt
        sta IRQEN
timer_4_confirm_value_2             = *+1
        lda #SAMPLE_TIMER_INTERRUPT
        sta IRQEN
end_of_sample_interrupt
        pla                                                 ; NTSC: music_initialize writes dec samples_until_next_tick over these three bytes
        rti
        .byte 0
        beq start_next_tick                                 ; from here on only NTSC, up to the variables
        pla
        rti
start_next_tick
        lda #39
        sta samples_until_next_tick
        txa
        pha
        .if WITH_CHANNEL_3_TONES
        lda pokey_values_next_frame+5                       ; the first instruction of music_output_frame: there is a rts now
        .else
        lda next_sample_address_low
        .endif
        jsr music_output_frame+3
        inc ticks_to_calculate
        pla
        tax
        pla
        rti
calculate_if_needed
        lda #0                                              ; music_calculate_frame jumps to here: there is work in five of six frames
        sta music_has_moved
        lda ticks_to_calculate
        beq nothing_to_calculate
        dec ticks_to_calculate
        inc music_has_moved
        lda CONSOL                                          ; the first instruction of music_calculate_frame: there is a jmp now
        jmp music_calculate_frame+3
nothing_to_calculate
        rts
samples_until_next_tick             .byte 39
ticks_to_calculate                  .byte 0
* ---- for your program
music_runs_on_ntsc                  .byte 0                 ; 1 = NTSC
music_has_moved                     .byte 1                 ; 1 = music_calculate_frame has calculated a new frame. PAL: always; NTSC: 0 in one of six frames
* ---- variables of the player, 23 bytes
note_frame_counter                  .byte 0                 ; frames since the note started
step_frames_left                    .byte 0                 ; frames left in this step
current_step                        .byte 0                 ; step 0-15
current_bar                         .byte 0
sample_frames_left                  .byte 0                 ; frames of samples left ...
next_sample_frame                   .byte 0                 ; ... and the next one
lead_pitch_index                    .byte 0                 ; place in the pitch table, or in the chords
volume_curve_position               .byte 0                 ; place in the volume curve
noise_table_position                .byte 0                 ; place in the noise table
pokey_values_next_frame             .byte 0,0,0,0,0,0       ; 6 values for AUDF1..AUDC3 in the next frame
        .if WITH_FILTER_BASS
                                    .byte 0,0               ; and AUDF4, AUDC4
filter_movement_position            .byte 0                 ; place in the movement of the width, 0-15
previous_pulse_volume               .byte 0                 ; the square is one frame behind the pulse
        .endif
next_sample_address_low             .byte 0                 ; samples of the next frame
next_sample_address_high            .byte 0
music_is_on                         .byte 0                 ; 1 = music on
option_key_last_frame               .byte 0                 ; OPTION in the last frame
lead_instrument                     .byte 0                 ; instrument of the lead
current_period                      .byte 0,0               ; word: pitch now, for the glide
music_temporary_value               .byte 0
        .if WITH_SID_PULSE
IRQST                               = $D20E
timer_interrupt_handler
        pha                                                 ; which timer?
        lda IRQST
        and #2
        beq pulse_interrupt
        jmp sample_interrupt+1
pulse_interrupt
        lda #4                                              ; timer 2 = a half wave of the lead has ended. The next one is already loaded, set the one after it
        sta IRQEN
        lda #6
        sta IRQEN
        .ifdef PULSE_INTERRUPT_COUNTER
        inc PULSE_INTERRUPT_COUNTER
        .endif
switch_half_wave
        lda #0
        eor #$80
        sta switch_half_wave+1
        bmi load_second_half_wave_low
load_first_half_wave_low
        lda #0
        sta AUDF1
load_first_half_wave_high
        lda #0
        sta AUDF1+2
        pla
        rti
load_second_half_wave_low
        lda #0
        sta AUDF1
load_second_half_wave_high
        lda #0
        sta AUDF1+2
        pla
        rti
next_half_waves                     .byte 0,$FF,0,0         ; the two half waves of the next frame; $FF = no pulse
pulse_movement_position             .byte 0                 ; place in the movement of the width
half_wave_difference                .byte 0,0
        .endif

music_initialize
        .if WITH_SID_PULSE
        lda #0                                              ; no pulse at the start, also when the song starts again
        sta timer_4_confirm_value_1
        lda #4
        sta timer_4_confirm_value_2
        lda #$FF
        sta next_half_waves+1
        lda #<timer_interrupt_handler
        sta IRQVEC
        lda #>timer_interrupt_handler
        sta IRQVEC+1
        .else
        lda #<sample_interrupt
        sta IRQVEC
        lda #>sample_interrupt
        sta IRQVEC+1
        .endif
        ldx #music_temporary_value-note_frame_counter
        lda #0
clear_music_variables_loop
        sta note_frame_counter,x
        dex
        bpl clear_music_variables_loop
        inc step_frames_left
        inc music_is_on
        lda #15                                             ; the first step begins with a new bar: number 0
        sta current_step
        lda #$FF                                            ; one before bar 0, also when the loop starts later
        sta current_bar
load_silent_noise_position
        lda #SILENT_NOISE_POSITION                          ; silence
        sta noise_table_position
        lda instrument_volume_curve_low                     ; curve 0 = silence
        sta volume_curve_pointer
        lda instrument_volume_curve_high
        sta volume_curve_pointer+1
        lda sample_frame_address_low
        sta next_sample_address_low
        sta sample_address
        lda sample_frame_address_high
        sta next_sample_address_high
        sta sample_address+1
        lda #0
        sta SKCTL
        ldx #7
clear_pokey_loop
        sta AUDF1,x
        dex
        bpl clear_pokey_loop
        lda #3
        sta SKCTL
        .if WITH_FILTER_BASS
        lda #$23                                            ; 3 with 1.77 MHz, the others with 15.6 kHz = one step per scanline, 2 filtered by 4
        .else
        lda #$71                                            ; 1 and 3 with 1.77 MHz, 1+2 joined, 4 with 15.6 kHz = one step per scanline
        .endif
        sta AUDCTL
        lda #7                                              ; timer 4 (filter bass: 1): 8 scanlines
        sta SAMPLE_TIMER_PITCH
wait_for_last_lines_loop
        lda VCOUNT                                          ; PAL or NTSC? VCOUNT goes up to 155 with PAL, only to 130 with NTSC
        cmp #120
        bcc wait_for_last_lines_loop
find_tv_system_loop
        lda VCOUNT
        cmp #140
        bcs tv_system_is_known                              ; PAL: nothing to change
        cmp #100
        bcs find_tv_system_loop
        lda #$CE                                            ; dec samples_until_next_tick
        sta end_of_sample_interrupt
        lda #<samples_until_next_tick
        sta end_of_sample_interrupt+1
        lda #>samples_until_next_tick
        sta end_of_sample_interrupt+2
        lda #$60                                            ; rts
        sta music_output_frame
        lda #$4C                                            ; jmp calculate_if_needed
        sta music_calculate_frame
        lda #<calculate_if_needed
        sta music_calculate_frame+1
        lda #>calculate_if_needed
        sta music_calculate_frame+2
        lda #39
        sta samples_until_next_tick
        lda #0
        sta ticks_to_calculate
        lda #1
        sta music_runs_on_ntsc
tv_system_is_known
        lda #SAMPLE_TIMER_START_VCOUNT                      ; it starts at a fixed line, so it never meets the color changes
        cmp VCOUNT
        bne *-3
        sta STIMER
        rts

* ---- once per frame, first thing in the vertical blank: everything that was prepared one frame ago
        .if WITH_CHANNEL_3_TONES
channel_3_note_pitch                .byte 0                 ; pitch of the note on channel 3
        .endif
music_output_frame
        .if WITH_CHANNEL_3_TONES
        lda pokey_values_next_frame+5                       ; tone = slow clock for channel 3, noise = fast clock
        and #$20
        .if WITH_FILTER_BASS
        eor #$23
        .else
        eor #$71
        .endif
        sta AUDCTL
        .endif
        lda next_sample_address_low
        sta sample_address
        lda next_sample_address_high
        sta sample_address+1
        .if WITH_SID_PULSE
        lda next_half_waves+1
        cmp #$FF
        beq output_without_pulse
        sta load_first_half_wave_high+1
        lda next_half_waves
        sta load_first_half_wave_low+1
        lda next_half_waves+2
        sta load_second_half_wave_low+1
        lda next_half_waves+3
        sta load_second_half_wave_high+1
        ldx #2                                              ; the pitch is set by the interrupt
output_other_channels_loop
        lda pokey_values_next_frame+3,x
        sta AUDF1+3,x
        dex
        bpl output_other_channels_loop
        lda timer_4_confirm_value_2
        cmp #6
        beq output_is_done
        lda next_half_waves                                 ; the pulse begins
        sta AUDF1
        lda next_half_waves+1
        sta AUDF1+2
        lda #0
        sta switch_half_wave+1
        lda #2
        sta timer_4_confirm_value_1
        lda #6
        sta timer_4_confirm_value_2
        sta IRQEN
output_is_done
        rts
output_without_pulse
        lda #0
        sta timer_4_confirm_value_1
        lda #4
        sta timer_4_confirm_value_2
        sta IRQEN
        .endif
        .if WITH_FILTER_BASS
        ldx #7                                              ; channel 1 belongs to the samples
output_all_channels_loop
        lda pokey_values_next_frame,x
        sta AUDF1,x
        dex
        cpx #1
        bne output_all_channels_loop
        .else
        ldx #5
output_all_channels_loop
        lda pokey_values_next_frame,x
        sta AUDF1,x
        dex
        bpl output_all_channels_loop
        .endif
        rts

* ---- and then calculate the next frame
music_calculate_frame
        lda CONSOL                                          ; OPTION: music on, off
        and #4
        cmp option_key_last_frame
        sta option_key_last_frame
        beq option_key_is_handled
        tax
        bne option_key_is_handled
        lda music_is_on
        eor #1
        sta music_is_on
option_key_is_handled
        lda music_is_on
        bne count_step_frames
        sta pokey_values_next_frame+3                       ; off
        sta pokey_values_next_frame+5
        .if WITH_FILTER_BASS
        sta pokey_values_next_frame+7
        .endif
        .if WITH_SID_PULSE
        lda #$FF
        sta next_half_waves+1
        .endif
        lda sample_frame_address_low
        sta next_sample_address_low
        lda sample_frame_address_high
        sta next_sample_address_high
        rts
count_step_frames
        dec step_frames_left
        beq *+5
        jmp calculate_next_frame
load_frames_per_step
        lda #MUSIC_FRAMES_PER_STEP                          ; next step
        sta step_frames_left
        ldy current_step
        iny
        cpy #16
        bcc read_step
        ldx current_bar                                     ; next bar: three patterns
        inx
compare_with_bar_count
        cpx #MUSIC_BAR_COUNT
        bcc *+4
load_loop_bar
        ldx #MUSIC_LOOP_BAR                                 ; after the last bar
        stx current_bar
        ldy bar_bass_pattern,x
        lda pattern_address_low,y
        sta bass_pattern_pointer
        lda pattern_address_high,y
        sta bass_pattern_pointer+1
        ldy bar_lead_pattern,x
        lda pattern_address_low,y
        sta lead_pattern_pointer
        lda pattern_address_high,y
        sta lead_pattern_pointer+1
        ldy bar_drum_pattern,x
        lda pattern_address_low,y
        sta drum_pattern_pointer
        lda pattern_address_high,y
        sta drum_pattern_pointer+1
        ldy #0
read_step
        sty current_step
        lda (bass_pattern_pointer),y                        ; kick or bass
        beq read_lead_event
        tax
        lda sound_first_frame,x
        sta next_sample_frame
        lda sound_frame_count,x
        sta sample_frames_left
read_lead_event
        lda (lead_pattern_pointer),y                        ; lead
        beq read_channel_3_event
        tax
        dex
        beq release_note                                    ; 1 = note off
        ldy #0
        sty volume_curve_position
        sty note_frame_counter
        .if WITH_SID_PULSE
        sty pulse_movement_position
        .endif
        .if WITH_FILTER_BASS
        sty filter_movement_position
        .endif
        lda lead_event_note-1,x
        sta lead_pitch_index
        ldy lead_event_instrument-1,x
        sty lead_instrument
        lda instrument_volume_curve_low,y
        sta volume_curve_pointer
        lda instrument_volume_curve_high,y
        sta volume_curve_pointer+1
        bne reload_step_number                              ; always
release_note
        ldx lead_instrument                                 ; note off: on to the release, or to the end of the curve
        ldy instrument_release_position,x
        lda pokey_values_next_frame+3                       ; from the volume it has now
find_release_volume_loop
        cmp (volume_curve_pointer),y
        bcs store_volume_curve_position
        iny
        bne find_release_volume_loop
store_volume_curve_position
        sty volume_curve_position
reload_step_number
        ldy current_step
read_channel_3_event
        lda (drum_pattern_pointer),y                        ; hi-hat or clap
        beq calculate_next_frame
        tax
        lda channel_3_event_start,x
        sta noise_table_position
        .if WITH_CHANNEL_3_TONES
        lda channel_3_event_note,x
        sta channel_3_note_pitch
        .endif
calculate_next_frame
        ldx #0                                              ; samples of the next frame, 0 = silence
        lda sample_frames_left
        beq set_next_sample_address
        dec sample_frames_left
        ldx next_sample_frame
        inc next_sample_frame
set_next_sample_address
        lda sample_frame_address_low,x
        sta next_sample_address_low
        lda sample_frame_address_high,x
        sta next_sample_address_high
        ldy volume_curve_position
        lda (volume_curve_pointer),y                        ; waveform and volume, 0 = end, 1 = hold the one before until note off
        cmp #1
        beq hold_volume
        bcc store_lead_volume
        inc volume_curve_position
        bcs store_lead_volume
hold_volume
        dey
        lda (volume_curve_pointer),y
store_lead_volume
        .if WITH_FILTER_BASS
        ldx pokey_values_next_frame+3
        stx previous_pulse_volume
        .endif
        sta pokey_values_next_frame+3
        ldy lead_instrument
        ldx lead_pitch_index
        lda instrument_arpeggio_or_glide,y
        bpl check_glide
        lsr @                                               ; arpeggio: another one of four notes in every frame, or every second
        lda note_frame_counter
        bcc *+3
        lsr @
        and #3
        ora lead_pitch_index
        tax
        lda chord_notes,x
        tax
        jmp set_pitch_at_once
check_glide
        and #$3F
        beq set_pitch_at_once
        tay                                                 ; glide: a part of the way in every frame, 1/2 to 1/32
        lda lead_period_low,x
        sec
        sbc current_period
        sta music_temporary_value
        lda lead_period_high,x
        sbc current_period+1
halve_pitch_distance_loop
        cmp #$80
        ror @
        ror music_temporary_value
        dey
        bne halve_pitch_distance_loop
        tay
        ora music_temporary_value
        beq set_pitch_at_once                               ; close enough
        lda music_temporary_value
        clc
        adc current_period
        sta current_period
        tya
        adc current_period+1
        sta current_period+1
        jmp calculate_vibrato
set_pitch_at_once
        lda lead_period_low,x
        sta current_period
        lda lead_period_high,x
        sta current_period+1
calculate_vibrato
        ldy lead_instrument                                 ; vibrato
        lda note_frame_counter
        cmp instrument_vibrato_delay,y
        lda #128
        bcc add_vibrato
        lda note_frame_counter
        and #15
        ora instrument_vibrato_table,y
        tay
        lda vibrato_table,y
add_vibrato
        clc
        adc current_period
        sta pokey_values_next_frame
        lda current_period+1
        adc #0
        sta pokey_values_next_frame+2
        lda pokey_values_next_frame                         ; the table is 128 too high
        sec
        sbc #128
        sta pokey_values_next_frame
        bcs vibrato_is_added
        dec pokey_values_next_frame+2
vibrato_is_added
        .if WITH_SID_PULSE
        ldy lead_instrument
        lda instrument_pulse_movement,y                     ; 0 = no pulse, else 32 + speed + 64 * table
        beq no_pulse_in_next_frame
        lda pokey_values_next_frame+3
        beq no_pulse_in_next_frame
        lda pokey_values_next_frame+2                       ; from D-6 on a plain square: too many interrupts
        cmp #3
        bcs calculate_pulse_width
no_pulse_in_next_frame
        lda #$FF
        sta next_half_waves+1
        jmp pulse_is_calculated
calculate_pulse_width
        lda instrument_pulse_movement,y
        and #$1F
        clc
        adc pulse_movement_position
        sta pulse_movement_position
        lsr @
        lsr @
        sta music_temporary_value
        lda instrument_pulse_movement,y
        and #$C0
        ora music_temporary_value
        tax
        lda pulse_width_table,x                             ; 0 = 50 percent, 128 = 25, 240 = 3
        sta music_temporary_value
        lda #0                                              ; half wave * this / 256
        sta half_wave_difference
        ldx #8
multiply_pulse_width_loop
        lsr music_temporary_value
        bcc pulse_width_bit_is_zero
        tay
        lda half_wave_difference
        clc
        adc pokey_values_next_frame
        sta half_wave_difference
        tya
        adc pokey_values_next_frame+2
pulse_width_bit_is_zero
        ror @
        ror half_wave_difference
        dex
        bne multiply_pulse_width_loop
        sta half_wave_difference+1
        lda pokey_values_next_frame                         ; one half wave shorter ...
        sec
        sbc half_wave_difference
        sta next_half_waves
        lda pokey_values_next_frame+2
        sbc half_wave_difference+1
        bne store_first_half_wave
        sta next_half_waves                                 ; not under 256 cycles, the interrupt needs time
        lda #1
store_first_half_wave
        sta next_half_waves+1
        lda pokey_values_next_frame                         ; ... the other one longer: the pitch stays
        asl @
        sta next_half_waves+2
        lda pokey_values_next_frame+2
        rol @
        sta next_half_waves+3
        lda next_half_waves+2
        sec
        sbc next_half_waves
        sta next_half_waves+2
        lda next_half_waves+3
        sbc next_half_waves+1
        sta next_half_waves+3
pulse_is_calculated
        .endif
        .if WITH_FILTER_BASS
        ldy lead_instrument
        lda instrument_filter_settings,y                    ; square: 0 = off, 1 = half, 2 = full volume; 16 * movement; 128 = click
        and #$70
        ora filter_movement_position
        tax
        lda pokey_values_next_frame                         ; both channels: the pitch + a small distance
        clc
        adc filter_square_distance,x
        sta pokey_values_next_frame+6
        lda pokey_values_next_frame
        clc
        adc filter_pulse_distance,x
        sta pokey_values_next_frame+2
        lda filter_movement_position
        bne take_previous_volume
        lda instrument_filter_settings,y                    ; first frame of a note
        bpl take_volume_of_this_frame
        lda pokey_values_next_frame+3
        beq store_square_volume
        lda #0                                              ; click: one frame of noise, as high as possible
        sta pokey_values_next_frame+6
        lda #$83
        bne store_square_volume                             ; always
take_volume_of_this_frame
        lda pokey_values_next_frame+3
        sta previous_pulse_volume
take_previous_volume
        lda instrument_filter_settings,y
        and #3
        beq store_square_volume                             ; no square
        lsr @
        lda previous_pulse_volume
        bcc store_square_volume                             ; full
        and #15
        lsr @
        ora #$A0
store_square_volume
        sta pokey_values_next_frame+7
        ldx filter_movement_position                        ; 0-15, and then 8-15 again and again
        inx
        cpx #16
        bcc *+4
        ldx #8
        stx filter_movement_position
        .endif
        inc note_frame_counter
        lda note_frame_counter
        cmp #248
        bne read_channel_3_frame
        lda #232
        sta note_frame_counter
read_channel_3_frame
        ldx noise_table_position
        .if WITH_CHANNEL_3_TONES
        lda channel_3_volume,x
        and #$20
        beq read_noise_pitch
        lda channel_3_pitch,x                               ; tone: own pitch, or 0 = pitch of the note
        bne store_channel_3_pitch
        lda channel_3_note_pitch
        jmp store_channel_3_pitch
read_noise_pitch
        lda channel_3_pitch,x
store_channel_3_pitch
        sta pokey_values_next_frame+4
        lda channel_3_volume,x
        and #$EF
        sta pokey_values_next_frame+5
        beq channel_3_is_done
        eor channel_3_volume,x                              ; bit 4 = hold until the next one
        bne channel_3_is_done
        inc noise_table_position
channel_3_is_done
        rts
        .else
        lda channel_3_pitch,x
        sta pokey_values_next_frame+4
        lda channel_3_volume,x
        sta pokey_values_next_frame+5
        beq channel_3_is_done
        inc noise_table_position
channel_3_is_done
        rts
        .endif
