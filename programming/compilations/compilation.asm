* ============================================================================
*  A compilation: up to 21 packed songs in 64 KB, one player, raster bars
*  Atari XL/XE, 64 KB, PAL and NTSC.        mads compilation.asm -i:games -o:games.xex
*  Keys 1 to 9 and A ... = this song, SELECT or joystick down = next song, joystick up = the one before, START = from the start, OPTION = music off and on
*  A song is unpacked when it is chosen: its tables to TABLE_BUFFER, its samples to SAMPLE_BUFFER, the RAM under the OS ROM. pack_songs.py packs them
*
*  $0200-$047F  colors of the lines: the program, color_kernel.inc
*  $0110-$01AB  tables of the unpacker, below the stack        $1C00-$1FFF  letters, copied from the OS
*  $0480-$05FF  colors of the lines                            $2000-$23FF  this program
*  $0600-$10FF  tables of the song that plays                  $2400-$CFFF  all packed songs
*  $1100-$1BFF  screen, unpacker, player                       $D800-$FFF9  samples of the song that plays
*
*  The colors: a display list interrupt starts at the top of the screen and stays until the last line. It takes the colors of every second line
*  from two tables, by VCOUNT. No other interrupt may come meanwhile, because it would make a color late, and that flickers.
*  So color_kernel.inc looks after the timers of the player by itself, whenever there is time between two colors
* ============================================================================
RTCLOK                              = 20
SDMCTL                              = $022F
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
WSYNC                               = $D40A
AUDC1                               = $D201
NMIEN                               = $D40E
NMIST                               = $D40F
NMIVEC                              = $FFFA
OS_FONT                             = $E000
LOW_PART                            = $1100                 ; screen, unpacker and player run here ...
LOW_PART_PAGES                      = 11
KERNEL                              = $0200                 ; the colors of the lines: 2.5 pages, in the same way
KERNEL_PAGES                        = 3
FONT_COPY                           = $1C00                 ; 1 KB, must start at a multiple of 1024
* ---- the file is loaded while the OS ROM is on. So what belongs under it is loaded here first, and copied by copy_under_rom
LOAD_SONGS_PART_2                   = $2000
LOAD_LOW_PART                       = $3000
LOW_PART_UNDER_ROM                  = SAMPLE_BUFFER         ; ... but are under the ROM until the program starts, because DOS is still down there
* ---- zero page of this program; $40 to $47 belong to the player
frame_has_started                   = $80
song_number                         = $81
buttons_last_frame                  = $82                   ; bit 0 START, 1 SELECT, 2 joystick up, 3 joystick down; 0 = pressed
new_buttons                         = $83                   ; the same bits, 1 = just pressed
screen_pointer                      = $84                   ; word
half_byte_pointer                   = $86                   ; word: two samples in one byte
sample_pointer                      = $88                   ; word
which_half                          = $8A
sample_frames_to_do                 = $8B
colors_are_done                     = $8C                   ; 1 = the last line with colors is over
bar_hue                             = $8D
bar_number                          = $8E
bar_line                            = $90                   ; 3 bytes: where the bars are
bar_phase                           = $93                   ; 3 bytes: place in the movement
bar_level                           = $96                   ; 3 bytes: brightness, 0 to 3
* ---- only while the colors are shown. The unpacker uses $A7, $A8, $AE, $AF and $FC up
kernel_sample_page                  = $99                   ; word: page of the samples; its low byte is always 0
kernel_copies                       = $9A                   ; 9 numbers from the code of the player, in the order of place_in_player:
kernel_sample_index                 = $9B                   ; low byte of the address of the next sample
kernel_confirm_1                    = $9C
kernel_confirm_2                    = $9D
kernel_half_wave                    = $9E                   ; bit 7: which one is next
kernel_half_wave_pitches            = $9F                   ; 4 bytes
kernel_samples_left                 = $A3                   ; NTSC: until the next frame of the music
kernel_end                          = $A4
kernel_changes_left                 = $A5
kernel_tick_step                    = $A6                   ; NTSC: low byte of the address of the next step, 0 = nothing to do
kernel_place                        = $A9                   ; word
* ---- tables below the program
DECRUNCH_TABLE                      = $0110                 ; 156 bytes, only while unpacking. Not $0100: the unpacker reads from DECRUNCH_TABLE-1,x, and $FF,x would stay in the zero page
text_color                          = $0480                 ; for every value of VCOUNT: color of the letters ...
background_color                    = $0500                 ; ... and of the background, with the bars
background_without_bars             = $0580
FIRST_LIST_VCOUNT                   = 21                    ; the first song, 4 values for each
LAST_VCOUNT                         = 116
BAR_HEIGHT                          = 8                     ; 16 lines
BAR_COUNT                           = 3
        icl 'packed_songs.inc'
        .ifndef FIRST_HUE
FIRST_HUE                           = $20
        .endif

* ============================================================================
*  First part of the file: everything that goes under the ROM
* ============================================================================
        org LOAD_SONGS_PART_2
        ins 'packed_songs_2.bin'
        ert *>LOAD_LOW_PART

        org LOW_PART,LOAD_LOW_PART
display_list
        .byte $90,$90,$90,$90                               ; interrupt at one of these four: if a sample interrupt is running, the next one is taken
        .byte $00,$30,$47,<title_line,>title_line,$50                    ; the list starts here so that on PAL a sample interrupt never falls on a change of the background
        .byte $42,<song_lines,>song_lines
        :SONG_COUNT-1 .byte $02
        :21-SONG_COUNT .byte $42,<empty_line,>empty_line    ; not just empty lines: every row has to take the same time from the color routine
        .byte $42,<credit_line,>credit_line
        .byte $30,$42,<status_line,>status_line
        .byte $70,$70,$C1,<display_list,>display_list       ; the last line before the vertical blank has an interrupt, too: see wait_for_vertical_blank
        ert >display_list<>>[*-1]
title_line
        icl 'title.inc'
song_lines
        icl 'song_names.inc'
empty_line
        :36 .byte 0                                         ; the other 4 are the spaces at the start of the next line
credit_line
        dta d'    made with AI in Hardbass Tracker    '
        ert *-credit_line<>40
status_line
        dta d'  key, SELECT or stick  bar '
bar_number_text
        dta d'000 of '
bar_count_text
        dta d'000  '
        ert *-status_line<>40
        .local unpacker
        icl 'exodecrunch3.inc'
        .endl
bar_shades                          .byte 0,0,0,2,2,0,0,0, 0,0,2,4,4,2,0,0, 0,2,4,6,6,4,2,0, 2,4,6,8,8,6,4,2
bar_movement                        .byte sin(57,48,128)

* ---- the color routine has its own copies of the numbers that change in the code of the player
take_over_from_player
        ldx #8
take_over_loop
        jsr find_place_in_player
        lda (kernel_place),y
        sta kernel_copies,x
        dex
        bpl take_over_loop
        sty kernel_sample_page
        sty kernel_tick_step
        lda samples_until_next_tick
        ldy music_runs_on_ntsc
        bne *+4
        lda #$FF                                            ; PAL: the vertical blank counts
        sta kernel_samples_left
        rts
give_back_to_player
        ldx #8
give_back_loop
        jsr find_place_in_player
        lda kernel_copies,x
        sta (kernel_place),y
        dex
        bpl give_back_loop
        lda kernel_samples_left                             ; PAL: nobody needs it
        sta samples_until_next_tick
        rts
find_place_in_player
        lda place_in_player_low,x
        sta kernel_place
        lda place_in_player_high,x
        sta kernel_place+1
        ldy #0
        rts
place_in_player_low                 .byte <[sample_address+1],<[sample_address],<[timer_4_confirm_value_1],<[timer_4_confirm_value_2],<[switch_half_wave+1],<[load_first_half_wave_low+1],<[load_first_half_wave_high+1],<[load_second_half_wave_low+1],<[load_second_half_wave_high+1]
place_in_player_high                .byte >[sample_address+1],>[sample_address],>[timer_4_confirm_value_1],>[timer_4_confirm_value_2],>[switch_half_wave+1],>[load_first_half_wave_low+1],>[load_first_half_wave_high+1],>[load_second_half_wave_low+1],>[load_second_half_wave_high+1]
copy_kernel_down
        ldx #0                                              ; the ROM and the variables of the OS are not needed any more
copy_kernel_loop
        .rept KERNEL_PAGES,#
        lda LOW_PART_UNDER_ROM+[LOW_PART_PAGES+:1]*256,x
        sta KERNEL+:1*256,x
        .endr
        inx
        bne copy_kernel_loop
        rts

* ---- the player, and its list with only one song: the one in the buffers
music_song_list
        .word 0
        icl '../shared_player/hardbass_shared_player.inc'
bars_of_this_song                   = compare_with_bar_count+1
        ert *>LOW_PART+LOW_PART_PAGES*256
        ert *>FONT_COPY

        org KERNEL,LOAD_LOW_PART+LOW_PART_PAGES*256
        icl 'color_kernel.inc'
        ert *>text_color

        org LOAD_LOW_PART+[LOW_PART_PAGES+KERNEL_PAGES]*256
copy_under_rom
        lda #0                                              ; screen off: the rest of the file is loaded over the screen of the OS
        sta SDMCTL
        lda RTCLOK
        cmp RTCLOK
        beq *-2
        sei
        lda #0
        sta NMIEN
        lda PORTB
        ora #2                                              ; BASIC off, OS ROM off
        and #$FE
        sta PORTB
        ldy #0
        ldx #>[SONGS_PART_2_END-PACKED_SONGS_PART_2]
copy_songs_loop
        lda LOAD_SONGS_PART_2,y
        sta PACKED_SONGS_PART_2,y
        iny
        bne copy_songs_loop
        inc copy_songs_loop+2
        inc copy_songs_loop+5
        dex
        bne copy_songs_loop
        ldx #LOW_PART_PAGES+KERNEL_PAGES
copy_low_part_loop
        lda LOAD_LOW_PART,y
        sta LOW_PART_UNDER_ROM,y
        iny
        bne copy_low_part_loop
        inc copy_low_part_loop+2
        inc copy_low_part_loop+5
        dex
        bne copy_low_part_loop
        lda PORTB
        ora #1                                              ; the OS goes on loading
        sta PORTB
        lda #$40
        sta NMIEN
        cli
        rts
SONGS_PART_2_END                    = $D000
        ini copy_under_rom

* ============================================================================
*  Second part: the program and the packed songs
* ============================================================================
        org $2000
program_start
        lda RTCLOK                                          ; the screen is off already
        cmp RTCLOK
        beq *-2
        sei                                                 ; all interrupts off
        ldx #0
        stx NMIEN
        stx IRQEN
        stx DMACTL
        stx frame_has_started
        stx song_number
        lda #15
        sta buttons_last_frame
copy_font_loop
        lda OS_FONT,x                                       ; keep the letters of the OS: its ROM is switched off next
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
        ldy #LOW_PART_PAGES
copy_down_loop
        lda LOW_PART_UNDER_ROM,x                            ; DOS is not needed any more
        sta LOW_PART,x
        inx
        bne copy_down_loop
        inc copy_down_loop+2
        inc copy_down_loop+5
        dey
        bne copy_down_loop
        jsr copy_kernel_down
        lda #<interrupt_handler
        sta NMIVEC
        lda #>interrupt_handler
        sta NMIVEC+1
        lda #<display_list
        sta DLISTL
        lda #>display_list
        sta DLISTH
        lda #>FONT_COPY
        sta CHBASE
        lda #2
        sta CHACTL
        ldx #BAR_COUNT-1
place_bars_loop
        txa
        asl @
        asl @
        asl @
        asl @
        sta bar_phase,x
        lda #30
        sta bar_line,x
        dex
        bpl place_bars_loop
        lda #$22
        sta DMACTL
        jsr start_song

main_loop
        lda frame_has_started                               ; once in every frame:
        beq main_loop
        lda #0
        sta frame_has_started
        jsr music_calculate_frame                           ; first the music: on NTSC it must be early
wait_for_colors_loop
        lda frame_has_started                               ; all the rest after the last line with colors
        bne colors_are_over
        lda colors_are_done
        beq wait_for_colors_loop
colors_are_over
        lda #0
        sta colors_are_done
        jsr move_bars
        ldx current_bar
        inx                                                 ; the player counts from 0; $FF = the song has just started
        txa
        ldy #0
        jsr show_number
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

* ---- unpack the song with this number and start it. No music while it unpacks
start_song
        sei
        lda #0
        sta NMIEN
        sta IRQEN
        ldx #6
silence_loop
        sta AUDC1,x
        dex
        dex
        bpl silence_loop
        sta COLPF2                                          ; plain colors while it unpacks
        sta COLBK
        lda #$0C
        sta COLPF1
        lda #<song_lines                                    ; an arrow in front of this song
        sta screen_pointer
        lda #>song_lines
        sta screen_pointer+1
        ldx #0
mark_songs_loop
        ldy #1
        lda #0
        cpx song_number
        bne store_arrow
        lda #$1E                                            ; >
store_arrow
        sta (screen_pointer),y
        lda screen_pointer
        clc
        adc #40
        sta screen_pointer
        bcc *+4
        inc screen_pointer+1
        inx
        cpx #SONG_COUNT
        bcc mark_songs_loop
        jsr make_colors
        jsr unpack_song
        lda #0                                              ; the only song in the list
        jsr music_initialize
        lda #4
        sta IRQEN
        cli
        lda #$40
        sta NMIEN
        lda bars_of_this_song
        ldy #bar_count_text-bar_number_text
        jmp show_number

* ---- unpack the song with this number into the two buffers
unpack_song
        ldx song_number
        lda header_address_low,x                            ; where the player finds it
        sta music_song_list
        lda header_address_high,x
        sta music_song_list+1
        lda packed_song_end_low,x
        sta unpacker.input_pointer
        lda packed_song_end_high,x
        sta unpacker.input_pointer+1
        jsr unpacker.decrunch                               ; the tables; the address is in the packed data
        jsr unpacker.decrunch                               ; the samples, to the end of the buffer ...
        ldx song_number
        lda half_bytes_low,x
        sta half_byte_pointer
        lda half_bytes_high,x
        sta half_byte_pointer+1
        lda sample_frame_count,x
        sta sample_frames_to_do
        ldx #0                                              ; ... and spread them out from its start: 39 samples in a frame, 6 frames in a page
        stx which_half
        stx sample_pointer
        lda #>SAMPLE_BUFFER
        sta sample_pointer+1
spread_frame_loop
        ldy #0
spread_sample_loop
        lda which_half
        eor #1
        sta which_half
        beq second_half
        lda (half_byte_pointer,x)
        :4 lsr @
        bpl store_sample                                    ; always
second_half
        lda (half_byte_pointer,x)
        and #15
        inc half_byte_pointer
        bne store_sample
        inc half_byte_pointer+1
store_sample
        ora #$10                                            ; volume only
        sta (sample_pointer),y
        iny
        cpy #39
        bcc spread_sample_loop
        tya
        clc
        adc sample_pointer
        cmp #6*39
        bcc same_page
        inc sample_pointer+1
        txa
same_page
        sta sample_pointer
        dec sample_frames_to_do
        bne spread_frame_loop
        rts

* ---- is one of the keys of the songs down? Then carry = 1 and X = the number of its song.
* The keyboard interrupt is off, because the player needs IRQEN for itself. So look at the keyboard directly
read_number_keys
        lda SKSTAT                                          ; bit 2 = 0 while a key is down
        and #4
        bne no_number_key
        lda KBCODE
        and #$3F                                            ; without SHIFT and CONTROL
        ldx #SONG_COUNT-1
find_number_key_loop
        cmp song_key_codes,x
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

* ---- colors of all lines without the bars: every song has four values of VCOUNT, light in the middle. The song that plays gets a golden bar
make_colors
        ldx #127
        lda #0
clear_colors_loop
        sta background_without_bars,x
        sta background_color,x
        sta text_color,x
        dex
        bpl clear_colors_loop
        ldx #7
title_colors_loop
        lda title_colors,x
        sta text_color+10,x
        dex
        bpl title_colors_loop
        ldx #FIRST_LIST_VCOUNT
song_colors_loop
        txa
        sec
        sbc #FIRST_LIST_VCOUNT
        sta bar_number
        and #3
        tay
        lda bar_number                                      ; another hue after every second song
        asl @
        and #$F0
        clc
        adc #FIRST_HUE
        ora background_shades,y
        sta background_without_bars,x
        sta background_color,x
        lda text_shades,y
        sta text_color,x
        inx
        cpx #LAST_VCOUNT
        bcc song_colors_loop
        lda song_number
        asl @
        asl @
        tax
        ldy #3
gold_colors_loop
        lda gold_shades,y
        sta background_without_bars+FIRST_LIST_VCOUNT,x
        sta background_color+FIRST_LIST_VCOUNT,x
        lda #0
        sta text_color+FIRST_LIST_VCOUNT,x
        inx
        dey
        bpl gold_colors_loop
        rts
background_shades                   .byte 0,2,2,0
text_shades                         .byte $08,$0E,$0C,$06
gold_shades                         .byte $F4,$F8,$FA,$F6
title_colors                        .byte $36,$38,$3A,$3E,$9E,$9A,$98,$96

* ---- three bars, one for each voice: lead, channel 3, kick and bass. The louder the voice, the brighter its bar
move_bars
        lda pokey_values_next_frame+3
        and #15
        lsr @
        lsr @
        sta bar_level
        lda pokey_values_next_frame+5
        and #15
        lsr @
        lsr @
        sta bar_level+1
        lda sample_frames_left                              ; how long the kick or bass still sounds
        cmp #3
        bcc *+4
        lda #3
        sta bar_level+2
        ldy #BAR_COUNT-1
remove_bars_loop
        ldx bar_line,y                                      ; first all old bars away ...
        .rept BAR_HEIGHT,#
        lda background_without_bars+:1,x
        sta background_color+:1,x
        .endr
        dey
        bpl remove_bars_loop
        ldx #BAR_COUNT-1
draw_bars_loop
        stx bar_number                                      ; ... then the new ones
        lda bar_hues,x
        sta bar_hue
        lda bar_phase,x
        clc
        adc bar_speeds,x
        and #127
        sta bar_phase,x
        tay
        lda bar_movement,y
        sta bar_line,x
        lda bar_level,x
        asl @
        asl @
        asl @
        tay
        lda bar_line,x
        tax
draw_bar_loop
        lda bar_shades,y
        ora bar_hue
        sta background_color,x
        inx
        iny
        tya
        and #BAR_HEIGHT-1
        bne draw_bar_loop
        ldx bar_number
        dex
        bpl draw_bars_loop
        lda song_number                                     ; the golden bar is always in front
        asl @
        asl @
        tax
        .rept 4,#
        lda background_without_bars+FIRST_LIST_VCOUNT+:1,x
        sta background_color+FIRST_LIST_VCOUNT+:1,x
        .endr
        rts
bar_hues                            .byte $40,$B0,$80
bar_speeds                          .byte 1,2,1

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

interrupt_handler
        bit NMIST                                           ; bit 7 = display list interrupt
        bpl vertical_blank_handler
        jmp line_colors_handler
vertical_blank_handler
        pha
        txa
        pha
        tya
        pha
        jsr music_output_frame                              ; first thing in the vertical blank
        lda #$C0
        sta NMIEN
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

        icl 'packed_song_tables.inc'
        ert *>PACKED_SONGS_START
        org PACKED_SONGS_START
        ins 'packed_songs_1.bin'
        run program_start
