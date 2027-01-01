* ============================================================================
*  The smallest program that plays a tune of the Hardbass tracker
*  Atari XL/XE, 64 KB, PAL and NTSC.        mads minimal.asm -o:minimal.xex
* ============================================================================
RTCLOK                              = 20
SDMCTL                              = $022F
COLBK                               = $D01A
CONSOL                              = $D01F                 ; the player needs these four names ...
IRQEN                               = $D20E
VCOUNT                              = $D40B
IRQVEC                              = $FFFE
PORTB                               = $D301
DMACTL                              = $D400
NMIEN                               = $D40E
NMIVEC                              = $FFFA
frame_has_started                   = $80                   ; ... and the zero page from $40 to $47

        org $2000
program_start
        lda #0                                              ; 1. screen off, and wait until the OS has done it
        sta SDMCTL
        lda RTCLOK
        cmp RTCLOK
        beq *-2
        sei                                                 ; 2. all interrupts off, OS ROM off: the vectors are RAM now
        lda #0
        sta NMIEN
        sta IRQEN
        sta DMACTL
        sta frame_has_started
        lda #$FE
        sta PORTB
        lda #<vertical_blank_handler
        sta NMIVEC
        lda #>vertical_blank_handler
        sta NMIVEC+1
        jsr music_initialize                                ; 3. sets IRQVEC and POKEY, starts the timers
        lda #SAMPLE_TIMER_INTERRUPT                         ; 4. the timer of the samples may interrupt
        sta IRQEN
        cli
        lda #$40                                            ; 5. vertical blank on
        sta NMIEN

main_loop
        lda frame_has_started                               ; once in every frame:
        beq main_loop
        lda #0
        sta frame_has_started
        jsr music_calculate_frame                           ; 6. calculate what the next vertical blank writes
        lda pokey_values_next_frame+3                       ; the border follows the volume of the lead
        and #15
        sta COLBK
        jmp main_loop

vertical_blank_handler
        pha
        txa
        pha
        tya
        pha
        jsr music_output_frame                              ; 7. first thing in the vertical blank
        tsx                                                 ; 8. cli at once, but only if the interrupted program had the interrupts on.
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

        icl '../eu_flag/hardbass_player.inc'
        icl '../eu_flag/hardbass_music.inc'
        ert *>$CFFF                                         ; $D000-$D7FF is hardware
        run program_start
