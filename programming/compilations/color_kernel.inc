* ============================================================================
*  The colors of all lines: a display list interrupt that stays from the top of the screen to the last line.
*  A color that comes late flickers. So all other interrupts are off here, and this routine does their work itself:
*  between two changes of the color (two lines) it asks POKEY which timer has run out.
*     timer 2 = half wave of the SID pulse: the next one has to be loaded in 263 cycles or more. It is asked for once or twice in two lines
*     timer 4 = sample, every 8 lines: not in the first two lines of a row of letters, there ANTIC takes too many cycles
*  X = VCOUNT of the next change; a color for X begins in line 2*X+1
* ============================================================================
* ---- NTSC: a new frame of the music begins while the colors are shown. The same as music_output_frame, but in small steps, one between two colors
do_tick_step
        ldy kernel_changes_left                             ; not in the last lines before a new row: there the time is short
        dey
        beq no_time_for_step
        sta jump_to_tick_step+1
jump_to_tick_step
        jmp tick_step_1
no_time_for_step
        jmp wait_for_change
tick_step_1                                                 ; the samples: the next one is due in 8 lines. Clock of channel 3
        lda next_sample_address_low
        sta kernel_sample_index
        lda next_sample_address_high
        sta kernel_sample_page+1
        lda #39
        sta kernel_samples_left
        lda #<tick_step_1b
        bne store_tick_step                                 ; always
tick_step_1b
        lda pokey_values_next_frame+5
        and #$20
        eor #$71
        sta AUDCTL
        lda #<tick_step_2
        bne store_tick_step                                 ; always
tick_step_2
        lda pokey_values_next_frame+3
        sta AUDF1+3
        lda pokey_values_next_frame+4
        sta AUDF1+4
        lda pokey_values_next_frame+5
        sta AUDF1+5
        ldy #<tick_step_3
        lda next_half_waves+1
        cmp #$FF
        bne *+4
        ldy #<tick_step_without_pulse
        sty kernel_tick_step
        jmp wait_for_change
tick_step_3                                                 ; both half waves
        lda next_half_waves
        sta kernel_half_wave_pitches
        lda next_half_waves+1
        sta kernel_half_wave_pitches+1
        lda next_half_waves+2
        sta kernel_half_wave_pitches+2
        lda next_half_waves+3
        sta kernel_half_wave_pitches+3
        lda #<tick_step_4
        bne store_tick_step                                 ; always
tick_step_4
        lda kernel_confirm_2
        cmp #6
        beq pulse_goes_on
        lda kernel_half_wave_pitches                        ; the pulse begins
        sta AUDF1
        lda kernel_half_wave_pitches+1
        sta AUDF1+2
        lda #0
        sta kernel_half_wave
        lda #2
        sta kernel_confirm_1
        lda #6
        sta kernel_confirm_2
        sta IRQEN
pulse_goes_on
        lda #<tick_step_5
store_tick_step
        sta kernel_tick_step
        jmp wait_for_change
tick_step_without_pulse
        lda #0
        sta kernel_confirm_1
        lda #4
        sta kernel_confirm_2
        sta IRQEN
        lda #<tick_step_without_pulse_2
        bne store_tick_step                                 ; always
tick_step_without_pulse_2
        lda pokey_values_next_frame
        sta AUDF1
        lda pokey_values_next_frame+1
        sta AUDF1+1
        lda pokey_values_next_frame+2
        sta AUDF1+2
        jmp pulse_goes_on
tick_step_5
        inc ticks_to_calculate
        lda #0
        beq store_tick_step                                 ; always
        ert >tick_step_1<>>tick_step_5

STATUS_VCOUNT                       = FIRST_LIST_VCOUNT+22*4+2
* ---- a 6502 that starts an IRQ in cycle 4 of a line misses the vertical blank interrupt completely. That would cost a frame of the music.
*      So no IRQ may start there: the interrupt of the last line before it waits for the vertical blank
wait_for_vertical_blank
        lda VCOUNT
        cmp #124                                            ; line 248
        bcc wait_for_vertical_blank
        pla
        rti
line_colors_handler
        pha
        lda VCOUNT
        cmp #LAST_VCOUNT+1
        bcs wait_for_vertical_blank
        txa
        pha
        tya
        pha
        tsx
        lda $0104,x
        and #4                                              ; has it hit a sample interrupt? Then that one must end first: wait for the next line with an interrupt
        beq *+5
        jmp line_colors_are_done
        lda #$40                                            ; no more of them in this frame
        sta NMIEN
        jsr take_over_from_player
        lda #FIRST_LIST_VCOUNT+22*4                         ; 21 songs and the credits
        sta kernel_end
        ldx VCOUNT
        inx
        stx kernel_changes_left
        lda #FIRST_LIST_VCOUNT                              ; first the title
        sec
        sbc kernel_changes_left
        sta kernel_changes_left
        lda text_color,x
        ldy background_color,x
        jmp two_lines

pulse_only
        lda #4
        sta IRQEN
        lda #6
        sta IRQEN
        .ifdef PULSE_INTERRUPT_COUNTER
        inc PULSE_INTERRUPT_COUNTER
        .endif
        lda kernel_half_wave                                ; load the next half wave
        eor #$80
        sta kernel_half_wave
        bmi second_pulse_is_loaded
        lda kernel_half_wave_pitches
        sta AUDF1
        lda kernel_half_wave_pitches+1
        sta AUDF1+2
        jmp wait_for_change
second_pulse_is_loaded
        lda kernel_half_wave_pitches+2
        sta AUDF1
        lda kernel_half_wave_pitches+3
        sta AUDF1+2
        jmp wait_for_change

sample_only
        lda kernel_confirm_1
        sta IRQEN
        lda kernel_confirm_2
        sta IRQEN
        ldy kernel_sample_index
        lda (kernel_sample_page),y
        sta SAMPLE_OUTPUT
        inc kernel_sample_index
        dec kernel_samples_left
        bne *+6
        lda #<tick_step_1                                   ; NTSC: a new frame of the music begins, see below
        sta kernel_tick_step
        jmp wait_for_change

* ---- one change in lines with enough time. A, Y = the colors for X
two_lines
        sta WSYNC
        sty COLBK
        sty COLPF2
        sta COLPF1
two_lines_go_on
        inx
        lda IRQST                                           ; 0 = this timer has run out
        lsr @
        lsr @
        bcs no_pulse_now
        lsr @
        bcc both_timers
        bcs pulse_only                                      ; always
no_pulse_now
        lsr @
        bcc sample_only
        lda kernel_tick_step
        jne do_tick_step
        lda IRQST                                           ; the pulse cannot wait long. Later than this it would be too late for the next color
        and #2
        beq pulse_only

wait_for_change
        cpx VCOUNT
        beq next_change
        bcs wait_for_change
next_change
        dec kernel_changes_left
        beq end_of_row
        lda text_color,x
        ldy background_color,x
        jmp two_lines
both_timers                                                 ; one confirmation for two: saves time
        lda #0
        sta IRQEN
        lda #6
        sta IRQEN
        .ifdef PULSE_INTERRUPT_COUNTER
        inc PULSE_INTERRUPT_COUNTER
        .endif
        lda kernel_half_wave                                ; load the next half wave
        eor #$80
        sta kernel_half_wave
        bmi second_both_are_done
        lda kernel_half_wave_pitches
        sta AUDF1
        lda kernel_half_wave_pitches+1
        sta AUDF1+2
        jmp both_are_done
second_both_are_done
        lda kernel_half_wave_pitches+2
        sta AUDF1
        lda kernel_half_wave_pitches+3
        sta AUDF1+2
both_are_done
        ldy kernel_sample_index
        lda (kernel_sample_page),y
        sta SAMPLE_OUTPUT
        inc kernel_sample_index
        dec kernel_samples_left
        bne *+6
        lda #<tick_step_1                                   ; NTSC: a new frame of the music begins, see below
        sta kernel_tick_step
        dec kernel_changes_left                             ; the time is over now: no waiting
        beq end_of_row
        lda text_color,x
        ldy background_color,x
        jmp two_lines
end_of_row
        cpx kernel_end
        jcs end_of_rows
        lda text_color,x
        ldy background_color,x

* ---- the change at the first line of a row of letters: only the pulse, a sample waits for two lines
        sta WSYNC
        sty COLBK
        sty COLPF2
        sta COLPF1
        inx
        lda IRQST                                           ; only once: later there is no time
        and #2
        beq pulse_in_first_lines
        lda #3                                              ; changes until the next row
        sta kernel_changes_left

wait_in_first_lines
        cpx VCOUNT
        beq *+4
        bcs wait_in_first_lines
        lda text_color,x
        ldy background_color,x
        jmp two_lines
pulse_in_first_lines
        lda #4
        sta IRQEN
        lda #6
        sta IRQEN
        .ifdef PULSE_INTERRUPT_COUNTER
        inc PULSE_INTERRUPT_COUNTER
        .endif
        lda kernel_half_wave                                ; load the next half wave
        eor #$80
        sta kernel_half_wave
        bmi second_first_pulse_is_loaded
        lda kernel_half_wave_pitches
        sta AUDF1
        lda kernel_half_wave_pitches+1
        sta AUDF1+2
        jmp first_pulse_is_loaded
second_first_pulse_is_loaded
        lda kernel_half_wave_pitches+2
        sta AUDF1
        lda kernel_half_wave_pitches+3
        sta AUDF1+2
first_pulse_is_loaded
        lda #3
        sta kernel_changes_left
        lda text_color,x                                    ; the time is over now: no waiting
        ldy background_color,x
        jmp two_lines


* ---- behind the rows: credits, two changes without letters, status, two changes, end
end_of_rows
        lda text_color,x                                    ; the color first, then the numbers: there are no letters in the next lines
        ldy background_color,x
        sta WSYNC
        sty COLBK
        sty COLPF2
        sta COLPF1
        cpx #STATUS_VCOUNT+6
        bcs colors_end
        lda kernel_end
        beq colors_end
        lda #2
        sta kernel_changes_left
        cpx #STATUS_VCOUNT
        lda #STATUS_VCOUNT+4
        bcc *+4
        lda #STATUS_VCOUNT+6
        sta kernel_end
        jmp two_lines_go_on
colors_end
        lda kernel_tick_step                                ; finish what has begun: some more black lines
        beq tick_is_finished
        ldx #0                                              ; X is below VCOUNT: one step in every line, without waiting
        stx kernel_end
        lda #4
        sta kernel_changes_left
        jmp two_lines_go_on
tick_is_finished
        jsr give_back_to_player
        lda #$C0                                            ; for the last line before the vertical blank, and for the next frame
        sta NMIEN
        inc colors_are_done
line_colors_are_done
        pla
        tay
        pla
        tax
        pla
        rti

