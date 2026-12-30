* ============================================================================
*  Example for the player: the flag of Europe. The stars shake with the kick and the snare of "Ode an die Freude"
*  Atari XL/XE, 64 KB, PAL and NTSC.        mads eu_flag.asm -o:eu_flag.xex
*  All other files here are made by ../build.py. The guide is ../README.md
* ============================================================================
RTCLOK                              = 20
COLDST                              = $0244
SDMCTL                              = $022F
COLPF0                              = $D016
COLPF1                              = $D017
COLPF2                              = $D018
COLBK                               = $D01A
CONSOL                              = $D01F
IRQEN                               = $D20E
PORTB                               = $D301
DMACTL                              = $D400
DLISTL                              = $D402
VCOUNT                              = $D40B
NMIEN                               = $D40E
NMIVEC                              = $FFFA
IRQVEC                              = $FFFE
SCREEN_TOP_HALF                     = $9000                 ; lines 0-99, 40 bytes each
SCREEN_BOTTOM_HALF                  = $A000                 ; lines 100-199
COLOR_BLUE                          = $82                   ; nearest PAL colours to #003399 and #FFCC00
COLOR_GOLD                          = $EC
COLOR_GOLD_NTSC                     = $FC                   ; the same colour has another number on NTSC; the blue is the same
COLOR_STAR_EDGE                     = $06                   ; edge of the stars
* ---- zero page; the player has $40 to $47
frame_has_started                   = $80
star_picture_offset                 = $81                   ; 2 bytes: picture of the even and of the odd stars
frames_since_beat                   = $83                   ; frames since the last beat
beat_is_hard                        = $84                   ; 1 = hard, 0 = soft
screen_pointer                      = $85

        org $2000
program_start
        lda #0                                              ; screen off, and wait until the OS has done it
        sta SDMCTL
        lda RTCLOK
        cmp RTCLOK
        beq *-2
        lda #1                                              ; RESET = cold start
        sta COLDST
        sei                                                 ; all interrupts off, OS ROM off: the vectors are RAM now
        lda #0
        sta NMIEN
        sta IRQEN
        sta DMACTL
        lda #$FE
        sta PORTB
        lda #<vertical_blank_handler
        sta NMIVEC
        lda #>vertical_blank_handler
        sta NMIVEC+1
        lda #0
        sta frame_has_started
        sta star_picture_offset
        sta star_picture_offset+1
        sta COLBK
        lda #$FF
        sta frames_since_beat
        lda #COLOR_BLUE
        sta COLPF0
        lda #COLOR_STAR_EDGE
        sta COLPF1
        lda #COLOR_GOLD
        sta COLPF2
        lda #8
        sta CONSOL
* ---- blue field: 36 bytes in each line, 2 on both sides stay black
        ldx #0
        stx screen_pointer
        lda #>SCREEN_TOP_HALF
        jsr draw_blue_field
        lda #>SCREEN_BOTTOM_HALF
        jsr draw_blue_field
        jsr draw_stars
        lda #<flag_display_list
        sta DLISTL
        lda #>flag_display_list
        sta DLISTL+1
        jsr music_initialize                                ; sets IRQVEC and POKEY, starts timer 4
        lda music_runs_on_ntsc
        beq colors_are_set
        lda #COLOR_GOLD_NTSC
        sta COLPF2
colors_are_set
        lda #4                                              ; timer 4 may interrupt: the samples start
        sta IRQEN
        cli
        lda VCOUNT
        cmp #124
        bne *-5
        lda #$22
        sta DMACTL
        lda #$40
        sta NMIEN

main_loop
        lda frame_has_started
        beq main_loop
        lda #0
        sta frame_has_started
        jsr music_calculate_frame                           ; once in every frame: calculates the next one
        lda frames_since_beat                               ; 255 = at rest
        cmp #255
        beq *+4
        inc frames_since_beat
        lda music_is_on
        beq choose_star_pictures
        lda music_has_moved                                 ; NTSC: no new frame of the music? Then this beat was here before
        beq choose_star_pictures
        lda step_frames_left                                ; first frame of a step?
        cmp #MUSIC_FRAMES_PER_STEP
        bne choose_star_pictures
        ldy current_step
        lda (bass_pattern_pointer),y                        ; the event of channel 4 in this step: 0 = none, 1 = silence, else a sound
        ldx #1
        cmp #KICK_SOUND_NUMBER
        beq start_shake
        cmp #SNARE_SOUND_NUMBER
        beq start_shake
        tya                                                 ; no drum: a small shake on every beat
        and #3
        bne choose_star_pictures
        tax
start_shake
        stx beat_is_hard
        lda #0
        sta frames_since_beat
* ---- picture 0 = at rest, then hard, hard mirrored, soft, soft mirrored
choose_star_pictures
        ldx #0
        ldy #0
        lda beat_is_hard
        beq choose_soft_picture
        lda frames_since_beat
        cmp #HARD_SHAKE_FRAMES
        bcs store_star_pictures
        adc #1
        tax
        adc #HARD_SHAKE_FRAMES
        tay
        bne store_star_pictures
choose_soft_picture
        lda frames_since_beat
        lsr @                                               ; soft: two frames each
        cmp #SOFT_SHAKE_FRAMES
        bcs store_star_pictures
        adc #1+2*HARD_SHAKE_FRAMES
        tax
        adc #SOFT_SHAKE_FRAMES
        tay
store_star_pictures
        stx star_picture_offset
        sty star_picture_offset+1
        jsr draw_stars                                      ; from the top star down, ahead of the beam
stars_are_drawn
        jmp main_loop

draw_blue_field
        sta screen_pointer+1                                ; 100 lines of 40 bytes
        ldx #100
draw_line_loop
        ldy #39
draw_byte_loop
        lda #$55
        cpy #38
        bcs draw_black_byte
        cpy #2
        bcs store_field_byte
draw_black_byte
        lda #0
store_field_byte
        sta (screen_pointer),y
        dey
        bpl draw_byte_loop
        lda screen_pointer
        clc
        adc #40
        sta screen_pointer
        bcc *+4
        inc screen_pointer+1
        dex
        bne draw_line_loop
        stx screen_pointer
        rts

vertical_blank_handler
        pha
        txa
        pha
        tya
        pha
        jsr music_output_frame                              ; first thing in the vertical blank
        tsx                                                 ; cli, but only if the interrupted program had the interrupts on.
        lda $0104,x                                         ; Otherwise a sample interrupt is still running, and it would start twice
        and #4
        bne interrupts_stay_off
        cli                                                 ; the samples go on during the rest
interrupts_stay_off
        inc frame_has_started
        pla
        tay
        pla
        tax
        pla
        rti

        .align $100                                         ; the display list must not cross 1 KB
flag_display_list
        .byte $70,$70,$30,$4E,a(SCREEN_TOP_HALF)
        :99 .byte $0E
        .byte $4E,a(SCREEN_BOTTOM_HALF)
        :99 .byte $0E
        .byte $41,a(flag_display_list)
        icl 'sound_numbers.inc'
        icl 'hardbass_player.inc'
        icl 'hardbass_music.inc'
        icl 'draw_stars.inc'
        ert *>SCREEN_TOP_HALF
        run program_start
