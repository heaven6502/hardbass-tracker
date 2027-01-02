* Stand-alone program around the player. The tracker puts the tune into it (fixed addresses below).
RTCLOK                              = 20
COLDST                              = $0244
SDMCTL                              = $022F
CONSOL                              = $D01F
COLPF1                              = $D017
COLPF2                              = $D018
COLBK                               = $D01A
IRQEN                               = $D20E
PORTB                               = $D301
DMACTL                              = $D400
DLISTL                              = $D402
CHBASE                              = $D409
VCOUNT                              = $D40B
NMIEN                               = $D40E
NMIVEC                              = $FFFA
IRQVEC                              = $FFFE
FONT_COPY                           = $2800
INFO_SCREEN                         = $2C00                 ; 5 lines of 40: title, author, time and bar, two lines about the raster time. Filled by the tracker
STRIPE_LINES                        = INFO_SCREEN+200       ; three stripes, 40 each
LOOP_TIME                           = INFO_SCREEN+320       ; time of the bar where the loop starts: 4 figures, fraction of a second (2 bytes)
TIME_ON_SCREEN                      = INFO_SCREEN+87        ; mm:ss
WSYNC                               = $D40A
PLAYER_START_VCOUNT                 = 94                    ; line / 2: the player starts one step behind it, in the empty part of the screen and just after a sample
DIGI_RASTER_LINES                   = 17                    ; digi: 39 interrupts of 46 cycles in a frame, 105 free cycles in a line
DIGI_RASTER_LINES_WITH_PULSE        = 21                    ; with the SID pulse: 57 cycles, it has to ask which timer it was
VERTICAL_BLANK_RASTER_LINES         = 2                     ; music_output_frame and the way into the vertical blank
* ---- the tune, filled by the tracker
sound_first_frame                   = $3000
sound_frame_count                   = $3100
lead_period_low                     = $3200
lead_period_high                    = $3300
chord_notes                         = $3400
lead_event_note                     = $3500
lead_event_instrument               = $3600
instrument_volume_curve_low         = $3700
instrument_volume_curve_high        = $3730
instrument_arpeggio_or_glide        = $3760
instrument_vibrato_delay            = $3790
instrument_vibrato_table            = $37C0
instrument_release_position         = $2E00
instrument_pulse_movement           = $2E30
pulse_width_table                   = $2F00
instrument_filter_settings          = $2E30                 ; only with the filter bass: then there is no SID pulse
filter_pulse_distance               = $2F00
filter_square_distance              = $2F80
WITH_SID_PULSE                      = 0
WITH_CHANNEL_3_TONES                = 0
WITH_FILTER_BASS                    = 0
        .if WITH_CHANNEL_3_TONES
channel_3_event_start               = $2E60                 ; more of them: one for each pair of drum and note
        .else
channel_3_event_start               = $37F0
        .endif
channel_3_event_note                = $2EB0
vibrato_table                       = $3800
channel_3_pitch                     = $3900
channel_3_volume                    = $3A00
bar_bass_pattern                    = $3B00
bar_lead_pattern                    = $3C00
bar_drum_pattern                    = $3D00
pattern_address_low                 = $3E00
pattern_address_high                = $3F00
sample_frame_address_low            = $5000
sample_frame_address_high           = $5100
MUSIC_BAR_COUNT                     = 1
MUSIC_LOOP_BAR                      = 0
MUSIC_FRAMES_PER_STEP               = 6
SILENT_NOISE_POSITION               = 0
frame_has_started                   = $80
screen_temporary_value              = $81
stripe_heights                      = $82                   ; 3 bytes, height of the stripes
second_fraction                     = $85                   ; word, fraction of a second
previous_bar                        = $87                   ; bar before
most_raster_lines                   = $88                   ; most raster lines until now
sample_pointer                      = $8C                   ; word: a sample of this frame, for the stripe of the bass
raster_line_value                   = $89
PULSE_INTERRUPT_COUNTER             = $8B                   ; interrupts of the SID pulse in this frame
background_color_now                = $8A                   ; colour of the background now: black or yellow
INTERRUPT_COLOR                     = $38
BACKGROUND_COLOR                    = $00                   ; black: PAL mixes the colours of two lines, one line of red on blue would be grey
RASTER_BAR_START_DELAY              = 3                     ; where in the line the bars begin

        org $2000
program_start
        lda #0
        sta SDMCTL
        lda RTCLOK
        cmp RTCLOK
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
        inx
        bne copy_font_loop
        lda #$FE
        sta PORTB
        lda #<vertical_blank_handler
        sta NMIVEC
        lda #>vertical_blank_handler
        sta NMIVEC+1
        lda #0
        sta frame_has_started
        sta stripe_heights
        sta stripe_heights+1
        sta stripe_heights+2
        sta second_fraction
        sta second_fraction+1
        sta most_raster_lines
        lda #$FF
        sta previous_bar
        .if WITH_SID_PULSE
        lda #0
        sta PULSE_INTERRUPT_COUNTER
        lda #DIGI_RASTER_LINES_WITH_PULSE
        ldy #176
        .else
        lda #DIGI_RASTER_LINES
        ldy #178
        .endif
        jsr show_two_digits
        lda #<info_display_list
        sta DLISTL
        lda #>info_display_list
        sta DLISTL+1
        lda #>FONT_COPY
        sta CHBASE
        lda #$0E
        sta COLPF1
        lda #BACKGROUND_COLOR
        sta COLPF2
        sta COLBK
        lda #8
        sta CONSOL
        lda #BACKGROUND_COLOR
        sta background_color_now
        jsr music_initialize
        lda music_runs_on_ntsc
        beq show_number_of_lines_is_done
        ldx #2                                              ; NTSC: raster time in lines, of 262
show_number_of_lines_loop
        lda ntsc_line_count,x
        sta INFO_SCREEN+151,x
        dex
        bpl show_number_of_lines_loop
show_number_of_lines_is_done
* ---- the samples as raster bars: the second half of the interrupt goes to colored_sample_interrupt
        lda #$4C
        sta sample_interrupt+4
        lda #<colored_sample_interrupt
        sta sample_interrupt+5
        lda #>colored_sample_interrupt
        sta sample_interrupt+6
        lda #125                                            ; timer 4 starts again at a fixed place of the line, so that the bars stand still
        cmp VCOUNT
        bne *-3
        cmp VCOUNT
        beq *-3
        sta WSYNC
        ldx #RASTER_BAR_START_DELAY
        dex
        bne *-1
        sta STIMER
        lda #SAMPLE_TIMER_INTERRUPT
        sta IRQEN
        cli
        lda VCOUNT
        cmp #124
        bne *-5
        lda #$22
        sta DMACTL
        lda #$C0
        sta NMIEN

main_loop
        lda frame_has_started
        beq main_loop
        lda #0
        sta frame_has_started
        ldy #20                                             ; distance from the middle = loudness of the bass
        lda sample_address
        sta sample_pointer
        lda sample_address+1
        sta sample_pointer+1
        lda (sample_pointer),y
        and #15
        sec
        sbc #8
        bcs *+6
        eor #$FF
        adc #1
        asl @
        ldx #0
        jsr update_stripe
        lda pokey_values_next_frame+3
        ldx #1
        jsr update_stripe
        lda pokey_values_next_frame+5
        ldx #2
        jsr update_stripe
        lda current_bar
        clc
        adc #1
        jsr show_three_digits

* ---- the player, in the visible part: the yellow bar is the time it needs
        lda #PLAYER_START_VCOUNT
        cmp VCOUNT
        bne *-3
        cmp VCOUNT
        beq *-3
        lda #$1C
        sta background_color_now
        sta COLBK
        jsr music_calculate_frame
        ldx VCOUNT
        sta WSYNC
        lda #BACKGROUND_COLOR
        sta background_color_now
        sta COLBK
        lda VCOUNT                                          ; ended in the first or second line of the pair?
        sta screen_temporary_value
        lda #1+VERTICAL_BLANK_RASTER_LINES
        cpx screen_temporary_value
        beq *+4
        lda #2+VERTICAL_BLANK_RASTER_LINES
        sta raster_line_value
        txa
        sec
        sbc #PLAYER_START_VCOUNT+1
        asl @
        clc
        adc raster_line_value
        pha
        ldy #168
        jsr show_two_digits
        .if WITH_SID_PULSE
        lda PULSE_INTERRUPT_COUNTER                         ; interrupts of the pulse in this frame, 64 cycles each
        ldx #0
        stx PULSE_INTERRUPT_COUNTER
        sta raster_line_value
        asl @
        asl @
        adc raster_line_value
        lsr @
        lsr @
        lsr @
        sta raster_line_value
        ldy #183
        jsr show_two_digits
        pla
        clc
        adc raster_line_value
        adc #DIGI_RASTER_LINES_WITH_PULSE
        cmp most_raster_lines
        bcc *+4
        sta most_raster_lines
        ldy #190
        jsr show_two_digits
        lda most_raster_lines
        ldy #198
        .else
        pla
        clc
        adc #DIGI_RASTER_LINES
        cmp most_raster_lines
        bcc *+4
        sta most_raster_lines
        ldy #187
        jsr show_two_digits
        lda most_raster_lines
        ldy #197
        .endif
        jsr show_two_digits

* ---- time: 1314 / 65536 seconds for each frame of the music
        lda music_is_on
        beq time_is_updated
        lda music_has_moved                                 ; NTSC: the music does not move in every frame
        beq time_is_updated
        lda current_step                                    ; a new bar?
        bne add_frame_time
        lda step_frames_left
        cmp screen_frames_per_step
        bne add_frame_time
        ldx previous_bar
        inx
        cpx screen_bar_count                                ; behind the last one: the time of the loop
        bne store_new_bar
        ldx #3
copy_loop_time_loop
        lda LOOP_TIME,x
        ldy time_digit_position,x
        sta TIME_ON_SCREEN,y
        dex
        bpl copy_loop_time_loop
        lda LOOP_TIME+4
        sta second_fraction
        lda LOOP_TIME+5
        sta second_fraction+1
store_new_bar
        lda current_bar
        sta previous_bar
add_frame_time
        lda second_fraction
        clc
        adc #<1314
        sta second_fraction
        lda second_fraction+1
        adc #>1314
        sta second_fraction+1
        bcc time_is_updated
        ldx #3                                              ; next second
add_second_loop
        ldy time_digit_position,x
        lda TIME_ON_SCREEN,y
        clc
        adc #1
        cmp time_digit_limit,x
        bcc store_time_digit
        lda #$10
        sta TIME_ON_SCREEN,y
        dex
        bpl add_second_loop
        bmi time_is_updated
store_time_digit
        sta TIME_ON_SCREEN,y
time_is_updated
        jmp main_loop
ntsc_line_count                     .byte $12,$16,$12       ; 262
time_digit_position                 .byte 0,1,3,4
time_digit_limit                    .byte $1A,$1A,$16,$1A
screen_bar_count                    .byte MUSIC_BAR_COUNT
screen_frames_per_step              .byte MUSIC_FRAMES_PER_STEP

show_two_digits
        ldx #$10                                            ; A = 0-99 as two figures at INFO_SCREEN+Y
count_tens_loop
        cmp #10
        bcc write_two_digits
        sbc #10
        inx
        bne count_tens_loop
write_two_digits
        ora #$10
        sta INFO_SCREEN+1,y
        txa
        sta INFO_SCREEN,y
        rts

update_stripe
        and #15                                             ; X = 0-2, A = 0-15: up at once, down slowly
        cmp stripe_heights,x
        bcs store_stripe_height
        lda stripe_heights,x
        beq store_stripe_height
        sec
        sbc #1
store_stripe_height
        sta stripe_heights,x
        asl @
        sta screen_temporary_value
        ldy stripe_screen_offset,x
        ldx #0
draw_stripe_loop
        cpx screen_temporary_value
        lda #0
        bcs *+4
        lda #$80
        sta STRIPE_LINES+4,y
        iny
        inx
        cpx #30
        bne draw_stripe_loop
        rts
stripe_screen_offset                .byte 0,40,80

show_three_digits
        ldx #$10                                            ; A = 0-255 as three figures
count_hundreds_loop
        cmp #100
        bcc write_hundreds
        sbc #100
        inx
        bne count_hundreds_loop
write_hundreds
        stx INFO_SCREEN+108
        ldx #$10
count_bar_tens_loop
        cmp #10
        bcc write_tens_and_ones
        sbc #10
        inx
        bne count_bar_tens_loop
write_tens_and_ones
        stx INFO_SCREEN+109
        ora #$10
        sta INFO_SCREEN+110
        rts

* red for 46 cycles, as long as the interrupt of the player takes without the colours
colored_sample_interrupt
        sta SAMPLE_OUTPUT
        lda #INTERRUPT_COLOR
        sta COLBK
        sta COLPF2
        inc sample_address
        .if WITH_SID_PULSE
        lda timer_4_confirm_value_1
        sta IRQEN
        lda timer_4_confirm_value_2
        .else
        lda #0
        sta IRQEN
        lda #SAMPLE_TIMER_INTERRUPT
        .endif
        sta IRQEN
        jsr wait_17_cycles                                  ; 17 cycles
        bit background_color_now
        nop
        lda background_color_now
        sta COLBK
        lda #BACKGROUND_COLOR
        sta COLPF2
        jmp end_of_sample_interrupt                         ; NTSC counts the samples there
wait_17_cycles
        rts

* ---- a 6502 that starts an IRQ in cycle 4 of a line misses the vertical blank interrupt completely: the music would rest for a frame.
*      So no IRQ may start there: a display list interrupt in the last line before it waits for the vertical blank
wait_for_vertical_blank
        lda VCOUNT
        cmp #124                                            ; line 248
        bcc wait_for_vertical_blank
        pla
        rti
vertical_blank_handler
        pha
        lda VCOUNT
        cmp #124
        bcc wait_for_vertical_blank                         ; not yet: it is the display list interrupt
        txa
        pha
        tya
        pha
        jsr music_output_frame
        tsx                                                 ; cli, but only if the interrupted program had the interrupts on.
        lda $0104,x                                         ; Otherwise a sample interrupt is still running, and it would start twice
        and #4
        bne interrupts_stay_off
        cli                                                 ; the samples go on during the rest
interrupts_stay_off
        inc frame_has_started                               ; music_calculate_frame follows in the main loop
        pla
        tay
        pla
        tax
        pla
        rti

info_display_list
        .byte $70,$50,$42,a(INFO_SCREEN),$42,a(INFO_SCREEN+40),$70,$42,a(INFO_SCREEN+80),$70
        .byte $42,a(STRIPE_LINES),$42,a(STRIPE_LINES),$42,a(STRIPE_LINES),$70
        .byte $42,a(STRIPE_LINES+40),$42,a(STRIPE_LINES+40),$42,a(STRIPE_LINES+40),$70
        .byte $42,a(STRIPE_LINES+80),$42,a(STRIPE_LINES+80),$42,a(STRIPE_LINES+80),$70
        .byte $42,a(INFO_SCREEN+120),$42,a(INFO_SCREEN+160),$70,$70,$70,$70,$70
        .byte $70,$70,$70,$70,$00,$C1,a(info_display_list)  ; the jump is in line 247 and has an interrupt: see wait_for_vertical_blank
        icl 'player.inc'
PROGRAM_END                         = *
        ert *>FONT_COPY
        run program_start
