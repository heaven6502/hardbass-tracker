* ============================================================================
*  The band: three long-haired Peeks play "Stadium lights" on the Atari XL/XE, PAL and NTSC
*  Everything they do comes from the music: hear_the_band writes down what the next frame of the sound will be,
*  play_the_band shows it in the frame in which it sounds.       python make_band.py
* ============================================================================
        opt h+f-
        icl 'band_switches.inc'                             ; made by make_band.py: the switches of the player
RTCLOK_LOW                          = $14
SAVMSC                              = $58
COLDST                              = $0244
SDMCTL                              = $022F
CH                                  = $02FC                 ; last key
ICCOM                               = $0342
ICBAL                               = $0344
ICBLL                               = $0348
ICAX1                               = $034A
CIOV                                = $E456
HPOSP0                              = $D000
COLPM0                              = $D012
GTIA_PAL                            = $D014
COLPF0                              = $D016
COLPF1                              = $D017
COLPF2                              = $D018
COLPF3                              = $D019
PRIOR                               = $D01B
GRACTL                              = $D01D
CONSOL                              = $D01F
IRQEN                               = $D20E
PORTB                               = $D301
DMACTL                              = $D400
DLISTL                              = $D402
PMBASE                              = $D407
CHBASE                              = $D409
WSYNC                               = $D40A
VCOUNT                              = $D40B
NMIEN                               = $D40E
NMIST                               = $D40F                 ; read: which interrupt it was
NMIRES                              = $D40F                 ; write: clear it
NMIVEC                              = $FFFA
IRQVEC                              = $FFFE
KEY_SPACE                           = 33
END_OF_LINE                         = 155
CLEAR_SCREEN                        = 125
LOST_INTERRUPT_RETURN               = $0505                 ; 4 bytes, see find_lost_interrupt
* ---- zero page. $40-$47 belongs to the player
frame_has_started                   = $80
part_number                         = $82
warning_pointer                     = $84                   ; word
ticks_in_a_second                   = $86
seconds_left                        = $87

        org $2000
program_start
        jsr type_the_warning
        lda ticks_in_a_second                               ; NTSC: the same colors have a number that is one higher
        cmp #60
        bne colors_are_right
        ldx #HUE_COUNT-1                                    ; they are inside of the color interrupts
change_colors_loop
        lda hue_address_low,x
        sta old_color_address
        sta new_color_address
        lda hue_address_high,x
        sta old_color_address+1
        sta new_color_address+1
old_color_address                   = *+1
        lda $FFFF
        clc
        adc #$10
new_color_address                   = *+1
        sta $FFFF
        dex
        bpl change_colors_loop
colors_are_right
        lda #0                                              ; picture off while the stage is built
        sta SDMCTL
        lda RTCLOK_LOW
        cmp RTCLOK_LOW
        beq *-2
        lda #1                                              ; RESET = cold start
        sta COLDST
        sei
        lda #0
        sta NMIEN
        sta IRQEN
        sta DMACTL
        tax
copy_font_loop
        lda $E000,x                                         ; the letters, before the ROM goes
        sta FONT_COPY,x
        lda $E100,x
        sta FONT_COPY+$100,x
        lda $E200,x
        sta FONT_COPY+$200,x
        lda $E300,x
        sta FONT_COPY+$300,x
        lda #0
        sta PLAYERS+$400,x
        sta PLAYERS+$500,x
        sta PLAYERS+$600,x
        sta PLAYERS+$700,x
        inx
        bne copy_font_loop
        lda #$FE                                            ; ROM and BASIC off
        sta PORTB
        lda #<vertical_blank_handler
        sta NMIVEC
        lda #>vertical_blank_handler
        sta NMIVEC+1
        lda #0
        ldx #$1A                                            ; GTIA: all positions, sizes, shapes and colors
clear_gtia_loop
        sta HPOSP0,x
        dex
        bpl clear_gtia_loop
        sta frame_has_started
        ldx #3
place_players_loop                                          ; the hair of the bassist: four players side by side
        lda hair_position,x
        sta HPOSP0,x
        dex
        bpl place_players_loop
        lda #4                                              ; the characters are in front of the players
        sta PRIOR
        lda #>PLAYERS
        sta PMBASE
        lda #2
        sta GRACTL
        lda #8
        sta CONSOL
        ldx #PART_COUNT-1
draw_all_parts_loop
        stx part_number
        jsr draw_part
        ldx part_number
        dex
        bpl draw_all_parts_loop
        ldx #0
        jsr draw_hair
        lda #<band_display_list
        sta DLISTL
        lda #>band_display_list
        sta DLISTL+1
        jsr music_initialize
        lda #SAMPLE_TIMER_INTERRUPT
        sta IRQEN
        cli
        lda VCOUNT
        cmp #122
        bne *-5
        ldx #3
copy_return_loop
        lda nothing_is_lost,x
        sta LOST_INTERRUPT_RETURN,x
        dex
        bpl copy_return_loop
        sei
        sta NMIRES                                          ; from now on no interrupt gets lost
        lda #<find_lost_interrupt
        sta IRQVEC
        lda #>find_lost_interrupt
        sta IRQVEC+1
        cli
        lda #$C0
        sta NMIEN
        lda frame_has_started                               ; the picture begins with a whole frame: on after the first vertical blank interrupt
        beq *-2
        lda #$3A                                            ; characters, players in single lines
        sta DMACTL

main_loop
        lda frame_has_started
        beq main_loop
        lda #0
        sta frame_has_started
        lda music_is_heard                                  ; what was calculated one frame ago sounds now
        beq nothing_moves
        jsr play_the_band
        ldx #0                                              ; from top to bottom: faster than the beam
find_part_loop
        lda wanted_pose,x
        cmp shown_pose,x
        beq part_is_right
        stx part_number
        cpx #BASSIST
        bne *+5
        jsr draw_hair_if_changed
        ldx part_number
        jsr draw_part
        ldx part_number
        .ifdef TEST_LOG
        lda VCOUNT
        sta $0610,x
        .endif
part_is_right
        inx
        cpx #PART_COUNT
        bne find_part_loop
nothing_moves
        .ifdef TEST_LOG
        jsr write_test_log                                  ; only for the test: when is everything drawn, and what sounds and shows then?
        .endif
        jsr music_calculate_frame
        lda music_has_moved                                 ; NTSC: the music rests in one of six frames
        sta music_is_heard
        beq main_loop
        jsr hear_the_band
        jmp main_loop
        .ifdef TEST_LOG
        icl 'test_log.inc'
        .endif
music_is_heard                      .byte 0
hair_position                       .byte 164,172,180,188

draw_hair_if_changed
        lda wanted_pose+BASSIST                             ; both strokes of the hand have the same hair: 0-2 and 3-5
        cmp #3
        bcc *+4
        sbc #3
        tax
        cpx shown_hair
        bne draw_hair
        rts
draw_hair                                                   ; X = 0-2
        stx shown_hair
        lda hair_shape_low,x
        sta hair_address_0
        lda hair_shape_high,x
        sta hair_address_0+1
        lda hair_shape_low+3,x
        sta hair_address_1
        lda hair_shape_high+3,x
        sta hair_address_1+1
        lda hair_shape_low+6,x
        sta hair_address_2
        lda hair_shape_high+6,x
        sta hair_address_2+1
        lda hair_shape_low+9,x
        sta hair_address_3
        lda hair_shape_high+9,x
        sta hair_address_3+1
        ldx #HAIR_LINES-1
draw_hair_loop
hair_address_0                      = *+1
        lda $FFFF,x
        sta PLAYERS+$400+HAIR_FIRST_LINE,x
hair_address_1                      = *+1
        lda $FFFF,x
        sta PLAYERS+$500+HAIR_FIRST_LINE,x
hair_address_2                      = *+1
        lda $FFFF,x
        sta PLAYERS+$600+HAIR_FIRST_LINE,x
hair_address_3                      = *+1
        lda $FFFF,x
        sta PLAYERS+$700+HAIR_FIRST_LINE,x
        dex
        bpl draw_hair_loop
        rts
shown_hair                          .byte 255

draw_part                                                   ; X = part_number: shows its wanted pose
        lda wanted_pose,x
        sta shown_pose,x
        clc
        adc part_first_pose,x
        tay
        lda pose_low,y
        sta pose_address
        lda pose_high,y
        sta pose_address+1
        lda part_screen_low,x
        sta screen_address
        lda part_screen_high,x
        sta screen_address+1
        lda part_rows,x
        sta rows_of_part+1
        lda part_columns,x
        sta columns_of_pose+1
        tay
        dey
        sty last_column+1
rows_of_part
        ldx #0
draw_rows_loop
last_column
        ldy #0
draw_cells_loop
pose_address                        = *+1                   ; addresses in the code: faster than pointers
        lda $FFFF,y
screen_address                      = *+1
        sta $FFFF,y
        dey
        bpl draw_cells_loop
        dex
        beq part_is_drawn
        lda pose_address
        clc
columns_of_pose
        adc #0
        sta pose_address
        bcc *+5
        inc pose_address+1
        lda screen_address
        clc
        adc #40
        sta screen_address
        bcc draw_rows_loop
        inc screen_address+1
        bne draw_rows_loop
part_is_drawn
        rts

hear_the_band                                               ; after music_calculate_frame: the events of the next frame
        lda pokey_values_next_frame+3
        and #15
        sta heard_lead_volume
        lda #0
        sta heard_bass
        sta heard_lead
        sta heard_drum
        sta heard_beat
        ldy current_step
        cpy last_step
        beq nothing_new_is_heard
        sty last_step
        lda (bass_pattern_pointer),y
        sta heard_bass
        lda (lead_pattern_pointer),y
        sta heard_lead
        lda (drum_pattern_pointer),y
        sta heard_drum
        tya
        and #3
        bne nothing_new_is_heard
        inc heard_beat
nothing_new_is_heard
        rts

play_the_band                                               ; chooses the poses for the sound of this frame
        ldy #TIMER_COUNT-1
count_timers_loop
        lda timers,y
        beq timer_is_over
        sec
        sbc #1
        sta timers,y
timer_is_over
        dey
        bpl count_timers_loop
        lda heard_beat
        beq no_beat
        lda wanted_pose+CROWD
        eor #1
        sta wanted_pose+CROWD
        lda lamps_of_this_beat                              ; the lamps change on every second beat: 0, 0, 1, 1
        clc
        adc #1
        and #3
        sta lamps_of_this_beat
        lda #9
        sta singer_bang_time
no_beat
        ldy heard_bass                                      ; kick, snare and guitar
        beq no_bass_event
        lda bass_event_kind,y
        beq no_bass_event
        cmp #KIND_GUITAR
        bcs guitar_is_played
        cmp #KIND_KICK
        bne snare_is_hit
        lda #4
        sta kick_time
        bne drummer_bangs
snare_is_hit
        lda #5
        sta left_hand_time
drummer_bangs
        lda #9
        sta drummer_bang_time
        bne no_bass_event
guitar_is_played
        pha
        lda guitar_stroke                                   ; down and up in turns
        eor #3
        sta guitar_stroke
        lda bass_event_fret,y
        sta wanted_pose+FRET_HAND
        lda heard_beat
        beq *+7
        lda #9
        sta bassist_bang_time
        pla
        cmp #KIND_CRASH
        bne no_bass_event
        lda #9
        sta bassist_bang_time
        sta lamps_flash_time
        lda #22
        sta fist_time
no_bass_event
        ldy heard_drum
        beq no_drum_event
        lda drum_event_left,y
        beq *+5
        sta left_hand_time
        lda drum_event_right,y
        beq no_drum_event
        sta right_hand_pose
        lda #4
        sta right_hand_time
no_drum_event
        ldy heard_lead                                      ; the mouth: closed, half open, open
        beq no_lead_event
        lda lead_event_mouth,y
        beq no_lead_event                                   ; note off: the volume tells when it is silent
        sta widest_mouth
        lda #2
        sta new_note_time
        lda lead_event_fist,y
        beq no_lead_event
        sta fist_time
no_lead_event
        lda heard_lead_volume
        beq mouth_is_known
        cmp #4
        lda #1
        bcc mouth_is_known
        ldy new_note_time                                   ; a new note begins with a smaller mouth
        bne mouth_is_known
        lda widest_mouth
mouth_is_known
        tay
        lda mouth_poses,y
        ldy singer_bang_time
        cmp #0                                              ; silent: the whole head bangs. Singing: only a little
        beq singer_bangs
        clc
        adc small_bang,y
        bcc singer_is_known
singer_bangs
        lda big_bang,y
singer_is_known
        sta wanted_pose+SINGER
        ldy drummer_bang_time
        lda big_bang,y
        sta wanted_pose+DRUMMER
        ldy bassist_bang_time
        lda big_bang,y
        clc
        adc guitar_stroke
        sta wanted_pose+BASSIST
        lda kick_time
        beq *+4
        lda #1
        sta wanted_pose+BASS_DRUM
        lda left_hand_time
        beq *+4
        lda #1
        sta wanted_pose+SNARE_SIDE
        lda right_hand_time
        beq *+5
        lda right_hand_pose
        sta wanted_pose+HAT_SIDE
        lda fist_time
        beq *+4
        lda #1
        sta wanted_pose+FIST
        lda lamps_of_this_beat
        lsr @
        ldy lamps_flash_time
        beq *+4
        lda #2
        sta wanted_pose+LAMPS
        rts

* ---- interrupts: new colors for every row of the screen, and the sound in the vertical blank
        icl 'band_colors.inc'                               ; a routine for every row, made by make_band.py. Each one puts the next one into NMIVEC, the last one the vertical blank
* ---- a 6502 that starts an IRQ in cycle 4 of a line misses the display list or vertical blank interrupt of this line completely. Every row puts the next one
*      into NMIVEC, so all colors would be in the wrong rows from then on. But NMIST knows it: every row clears NMIST, and if an IRQ finds the bit there, it does the lost work first.
*      That has to be quick, because the new colors are for the next line
find_lost_interrupt
        bit NMIST                                           ; bit 7 = display list
        bmi something_is_waiting
which_timer                                                 ; the same as timer_interrupt_handler of the player
        pha
        lda IRQST
        and #2
        beq it_is_the_pulse
        jmp sample_interrupt+1
it_is_the_pulse
        jmp pulse_interrupt
something_is_waiting
        pha
        bit NMIST                                           ; if it was not lost, but only at the same time, its handler has run in the meantime
        bpl nothing_is_lost
        lda #>LOST_INTERRUPT_RETURN                         ; as if the interrupt came now. Both bytes of the address are the same: that saves two cycles
        pha
        pha
        php
        jmp (NMIVEC)
nothing_is_lost                                             ; this is copied to LOST_INTERRUPT_RETURN
        pla
        jmp which_timer
* ---- the last line before the vertical blank: no IRQ may start at the same time as that one, so wait for it here
wait_for_vertical_blank
        pha
        sta NMIRES
        lda #<vertical_blank_handler
        sta NMIVEC
        lda #>vertical_blank_handler
        sta NMIVEC+1
wait_for_line_248
        lda VCOUNT
        cmp #124
        bcc wait_for_line_248
        pla
        rti
vertical_blank_handler
        pha
        txa
        pha
        tya
        pha
        jsr music_output_frame                              ; the sound first
        tsx                                                 ; cli, but only if the interrupted program had the interrupts on.
        lda $0104,x                                         ; Otherwise a sample interrupt is still running, and it would start twice
        and #4
        bne interrupts_stay_off
        cli
interrupts_stay_off
        jsr set_colors_of_first_row
        inc frame_has_started
        pla
        tay
        pla
        tax
        pla
        rti

* ---- before the show: a warning is typed on the BASIC screen. ROM and its interrupt are still on
type_the_warning
        ldx #50                                             ; the clock of the ROM counts frames
        lda GTIA_PAL
        and #$0E
        beq *+4
        ldx #60
        stx ticks_in_a_second
        ldx #0                                              ; a fresh GRAPHICS 0 screen, whatever the loader has left
        lda #12                                             ; close
        sta ICCOM
        jsr CIOV
        ldx #0
        lda #3                                              ; open
        sta ICCOM
        lda #<editor_name
        sta ICBAL
        lda #>editor_name
        sta ICBAL+1
        lda #12
        sta ICAX1
        lda #0
        sta ICAX1+1
        jsr CIOV
        lda #255
        sta CH
        lda #<warning_text
        sta warning_pointer
        lda #>warning_text
        sta warning_pointer+1
type_next_letter_loop
        ldy #0
        lda (warning_pointer),y
        beq warning_is_typed
        inc warning_pointer
        bne *+4
        inc warning_pointer+1
        cmp #TYPED_AT_ONCE                                  ; from here to the next one: no typing
        bne letter_or_rest
        lda type_at_once
        eor #1
        sta type_at_once
        jmp type_next_letter_loop
letter_or_rest
        pha
        cmp #LONG_REST
        beq *+5
        jsr print_letter
        pla
        ldy type_at_once
        bne type_next_letter_loop
        jsr key_click
        ldy #60
        cmp #LONG_REST
        beq wait_for_next_letter
        ldy #20                                             ; a rest after every sentence
        cmp #'.'
        beq wait_for_next_letter
        and #1                                              ; nobody types evenly: 1 or 2 frames
        tay
        iny
wait_for_next_letter
        jsr wait_some_frames
        jsr is_space_bar_pressed
        bne type_next_letter_loop
        rts
warning_is_typed                                            ; the show starts by itself: 10 seconds, shown in the lower right corner
        lda SAVMSC
        clc
        adc #<[23*40+37]
        sta warning_pointer
        lda SAVMSC+1
        adc #>[23*40+37]
        sta warning_pointer+1
        ldx #10
count_seconds_loop
        stx seconds_left
        ldy #0
        lda #0                                              ; codes of the screen: 0 = empty, 16 = figure 0
        cpx #10
        bcc *+4
        lda #17
        sta (warning_pointer),y
        iny
        txa
        cpx #10
        bcc *+4
        lda #0
        ora #16
        sta (warning_pointer),y
        ldx ticks_in_a_second
wait_for_second_loop
        ldy #1
        jsr wait_some_frames
        jsr is_space_bar_pressed
        beq warning_is_over
        dex
        bne wait_for_second_loop
        ldx seconds_left
        dex
        bne count_seconds_loop
warning_is_over
        rts
is_space_bar_pressed                                        ; Z = yes. Other keys are forgotten
        lda CH
        cmp #255
        beq no_key
        ldy #255
        sty CH
        and #$3F
        cmp #KEY_SPACE
        rts
no_key
        lda #1
        rts
print_letter
        pha
        ldx #0
        lda #11                                             ; put one character, it is in A
        sta ICCOM
        lda #0
        sta ICBLL
        sta ICBLL+1
        pla
        jmp CIOV
key_click                                                   ; A = the letter, it is kept. The click of the Atari keyboard, with its loudspeaker
        cmp #LONG_REST
        beq no_click
        pha
        ldy #8                                              ; a letter: 8 lines up, 8 lines down
        cmp #33
        beq click_is_known
        bcc dull_click
        cmp #END_OF_LINE
        bne click_is_known
dull_click
        ldy #14                                             ; space bar and return: lower
click_is_known
        sty click_length+1
        ldx #10                                             ; half waves
click_loop
        txa
        and #1
        beq *+4
        lda #8
        sta CONSOL
click_length
        ldy #0
        sta WSYNC
        dey
        bne *-4
        dex
        bne click_loop
        lda #8
        sta CONSOL
        pla
no_click
        rts
wait_some_frames                                            ; Y = how many
        lda RTCLOK_LOW
        cmp RTCLOK_LOW
        beq *-2
        dey
        bne wait_some_frames
        rts
type_at_once                        .byte 0
editor_name                         .byte 'E:',END_OF_LINE

big_bang                .byte 0,0,1,1,2,2,2,2,1,1           ; pose for the frames that are left
small_bang              .byte 0,0,0,1,1,1,1,1,1,1
mouth_poses             .byte 0,3,6
timers
kick_time               .byte 0
left_hand_time          .byte 0
right_hand_time         .byte 0
drummer_bang_time       .byte 0
bassist_bang_time       .byte 0
singer_bang_time        .byte 0
fist_time               .byte 0
lamps_flash_time        .byte 0
new_note_time           .byte 0
TIMER_COUNT             = *-timers
right_hand_pose         .byte 0
guitar_stroke           .byte 0
widest_mouth            .byte 1
lamps_of_this_beat      .byte 0
last_step               .byte 255
heard_bass              .byte 0
heard_lead              .byte 0
heard_drum              .byte 0
heard_beat              .byte 0
heard_lead_volume       .byte 0
wanted_pose             :PART_COUNT .byte 0
shown_pose              :PART_COUNT .byte 255
        icl 'band_tables.inc'                               ; made by make_band.py
* ---- the player and the tune
        icl '../player/hardbass_player.inc'
        icl 'stadium_music.inc'
        ert [*>$9C00]                                       ; there begins the screen of the ROM, if BASIC is on
        .align $0400
CHARACTERS
        ins 'band_characters.bin'
SCREEN
        ins 'band_screen.bin'
        .align $0400
FONT_COPY                           = *
PLAYERS                             = [*+$0400+$07FF]&$F800
        ert PLAYERS+$0800>$C000
        run program_start
