* ============================================================================
*  Five songs, one player
*  Atari XL/XE, 64 KB, PAL and NTSC.        mads five_songs.asm -o:five_songs.xex
*  Keys 1 to 5 = this song, SELECT or joystick down = next song, joystick up = the one before, START = from the start, OPTION = music off and on
* ============================================================================
RTCLOK                              = 20
SDMCTL                              = $022F
COLPF0                              = $D016
COLPF1                              = $D017
COLPF2                              = $D018
COLBK                               = $D01A
CONSOL                              = $D01F                 ; the player needs these four names ...
IRQEN                               = $D20E
VCOUNT                              = $D40B
IRQVEC                              = $FFFE
KBCODE                              = $D209
SKSTAT                              = $D20F
PORTA                               = $D300
PORTB                               = $D301
DMACTL                              = $D400
CHACTL                              = $D401
DLISTL                              = $D402
DLISTH                              = $D403
CHBASE                              = $D409
NMIEN                               = $D40E
NMIVEC                              = $FFFA
OS_FONT                             = $E000
SONG_COUNT                          = 5
METER_WIDTH                         = 15
* ... and the zero page from $40 to $47
frame_has_started                   = $80
song_number                         = $81                   ; 0 to 4
buttons_last_frame                  = $82                   ; bit 0 START, 1 SELECT, 2 joystick up, 3 joystick down; 0 = pressed
new_buttons                         = $83                   ; the same bits, 1 = just pressed
screen_pointer                      = $84                   ; word

        org $2000
FONT_COPY                                                   ; 1 KB, must start at a multiple of 1024. Filled by the program
        org $2400
program_start
        lda #0                                              ; screen off, and wait until the OS has done it
        sta SDMCTL
        lda RTCLOK
        cmp RTCLOK
        beq *-2
        sei                                                 ; all interrupts off
        lda #0
        sta NMIEN
        sta IRQEN
        sta DMACTL
        sta frame_has_started
        sta song_number
        lda #15
        sta buttons_last_frame
        ldx #0                                              ; keep the letters of the OS: its ROM is switched off next
copy_font_loop
        lda OS_FONT,x
        sta FONT_COPY,x
        lda OS_FONT+$100,x
        sta FONT_COPY+$100,x
        lda OS_FONT+$200,x
        sta FONT_COPY+$200,x
        lda OS_FONT+$300,x
        sta FONT_COPY+$300,x
        inx
        bne copy_font_loop
        lda #$FE
        sta PORTB
        lda #<vertical_blank_handler
        sta NMIVEC
        lda #>vertical_blank_handler
        sta NMIVEC+1
        lda #<display_list
        sta DLISTL
        lda #>display_list
        sta DLISTH
        lda #>FONT_COPY
        sta CHBASE
        lda #2
        sta CHACTL
        lda #$1A
        sta COLPF0
        lda #$0E
        sta COLPF1
        lda #$82
        sta COLPF2
        sta COLBK
        jsr start_song
        lda #$22
        sta DMACTL

main_loop
        lda frame_has_started                               ; once in every frame:
        beq main_loop
        lda #0
        sta frame_has_started
        jsr music_calculate_frame                           ; first the music: on NTSC it must be early
        jsr show_music
        jsr read_number_keys
        bcs store_song_number
        jsr read_buttons
        lda new_buttons
        lsr @                                               ; START
        bcs start_song_again
        lsr @                                               ; SELECT
        bcs choose_next_song
        lsr @                                               ; joystick up
        bcs choose_song_before
        lsr @                                               ; joystick down
        bcc main_loop
choose_next_song
        ldx song_number
        inx
        cpx #SONG_COUNT
        bcc store_song_number
        ldx #0
        beq store_song_number                               ; always
choose_song_before
        ldx song_number
        dex
        bpl store_song_number
        ldx #SONG_COUNT-1
store_song_number
        stx song_number
start_song_again
        jsr start_song
        jmp main_loop

* ---- start the song with this number. The same for the first start and for every change
start_song
        sei
        lda #0
        sta NMIEN                                           ; no vertical blank while the player changes its own code
        sta IRQEN
        lda song_number
        jsr music_initialize                                ; A = number of the song
        lda #4
        sta IRQEN
        cli
        lda #$40
        sta NMIEN
        ldx #SONG_COUNT-1                                   ; show the name of this song in inverse letters
mark_songs_loop
        lda song_line_low,x
        sta screen_pointer
        lda song_line_high,x
        sta screen_pointer+1
        ldy #39
mark_line_loop
        lda (screen_pointer),y
        and #$7F
        cpx song_number
        bne store_letter
        ora #$80
store_letter
        sta (screen_pointer),y
        dey
        bpl mark_line_loop
        dex
        bpl mark_songs_loop
        lda bars_of_this_song
        ldy #bar_count_text-bar_number_text
        jmp show_number

* ---- is one of the keys 1 to 5 down? Then carry = 1 and X = the number of its song.
* The keyboard interrupt is off, because the player needs IRQEN for itself. So look at the keyboard directly
read_number_keys
        lda SKSTAT                                          ; bit 2 = 0 while a key is down
        and #4
        bne no_number_key
        lda KBCODE
        and #$3F                                            ; without SHIFT and CONTROL
        ldx #SONG_COUNT-1
find_number_key_loop
        cmp number_key_codes,x
        beq number_key_is_down
        dex
        bpl find_number_key_loop
no_number_key
        clc
        rts
number_key_is_down
        cpx song_number                                     ; this song is already playing: do nothing, or it would start again and again while the key is down
        beq no_number_key
        sec
        rts
number_key_codes                    .byte $1F,$1E,$1A,$18,$1D       ; 1 2 3 4 5

* ---- which buttons were just pressed?
read_buttons
        lda PORTA
        asl @
        asl @
        ora #3
        and #15
        sta new_buttons
        lda CONSOL
        ora #$FC
        and new_buttons
        tax
        eor #15
        and buttons_last_frame
        sta new_buttons
        stx buttons_last_frame
        rts

* ---- number of the bar, and three meters
show_music
        ldx current_bar
        inx                                                 ; the player counts from 0; $FF = the song has just started
        txa
        ldy #0
        jsr show_number
        lda pokey_values_next_frame+3                       ; volume of the lead
        and #15
        ldx #<lead_meter
        ldy #>lead_meter
        jsr show_meter
        lda pokey_values_next_frame+5                       ; volume of channel 3
        and #15
        ldx #<channel_3_meter
        ldy #>channel_3_meter
        jsr show_meter
        lda sample_frames_left                              ; how long the kick or bass still sounds
        cmp #METER_WIDTH
        bcc *+4
        lda #METER_WIDTH
        ldx #<sample_meter
        ldy #>sample_meter
show_meter
        stx screen_pointer
        sty screen_pointer+1
        tax                                                 ; X = length
        ldy #0
show_meter_loop
        lda #0                                              ; space
        dex
        bmi *+4
        lda #$80                                            ; inverse space
        sta (screen_pointer),y
        iny
        cpy #METER_WIDTH
        bcc show_meter_loop
        rts

* ---- A = number, Y = place behind bar_number_text: three digits
show_number
        ldx #$10                                            ; screen code of 0
hundreds_loop
        cmp #100
        bcc show_hundreds
        sbc #100
        inx
        bne hundreds_loop
show_hundreds
        pha
        txa
        sta bar_number_text,y
        pla
        ldx #$10
tens_loop
        cmp #10
        bcc show_tens
        sbc #10
        inx
        bne tens_loop
show_tens
        pha
        txa
        sta bar_number_text+1,y
        pla
        ora #$10
        sta bar_number_text+2,y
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
        cli
interrupts_stay_off
        inc frame_has_started
        pla
        tay
        pla
        tax
        pla
        rti

display_list
        .byte $70,$70,$70,$47,<screen_text,>screen_text
        .byte $70,$70,$02,$30,$02,$30,$02,$30,$02,$30,$02
        .byte $70,$70,$02,$70,$02,$30,$02,$30,$02
        .byte $70,$70,$02,$02,$02,$41,<display_list,>display_list
screen_text
        dta d'FIVE SONGS, 1 PLAYER'
song_lines
        dta d'  1  Night train along the coast        '
        dta d'  2  Ode an die Freude (Hardcore)       '
        dta d'  3  Breadbin heroes (SID)              '
        dta d'  4  Iron planet (Turrican style)       '
        dta d'  5  Above the clouds (dream trance)    '
        dta d'  bar '
bar_number_text
        dta d'000 of '
bar_count_text
        dta d'000                        '
        dta d'  lead         '
lead_meter
        dta d'                         '
        dta d'  channel 3    '
channel_3_meter
        dta d'                         '
        dta d'  kick, bass   '
sample_meter
        dta d'                         '
        dta d'  1-5, SELECT, stick another song       '
        dta d'  START              from the start     '
        dta d'  OPTION             music off, on      '
song_line_low
        :SONG_COUNT .byte <[song_lines+#*40]
song_line_high
        :SONG_COUNT .byte >[song_lines+#*40]

* ---- one player ...
WITH_CHANNEL_3_TONES                = 0                     ; none of these five songs has tones on channel 3
        icl '../shared_player/hardbass_shared_player.inc'
bars_of_this_song                   = compare_with_bar_count+1
* ---- ... and the songs: each one in a block of its own, because all tunes have the same labels
music_song_list
        .word night_train.song_header,ode_an_die_freude.song_header,breadbin_heroes.song_header,iron_planet.song_header,above_the_clouds.song_header

        .local night_train
        icl 'night_train_music.inc'
        icl '../shared_player/hardbass_song_header.inc'
        .endl
        .local ode_an_die_freude
        icl 'ode_an_die_freude_music.inc'
        icl '../shared_player/hardbass_song_header.inc'
        .endl
        .local breadbin_heroes
        icl 'breadbin_heroes_music.inc'
        icl '../shared_player/hardbass_song_header.inc'
        .endl
        .local iron_planet
        icl 'iron_planet_music.inc'
        icl '../shared_player/hardbass_song_header.inc'
        .endl
        .local above_the_clouds
        icl 'above_the_clouds_music.inc'
        icl '../shared_player/hardbass_song_header.inc'
        .endl
end_of_songs
        ert *>$BFFF
        run program_start
