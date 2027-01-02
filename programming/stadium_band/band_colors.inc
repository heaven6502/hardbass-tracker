* made by make_band.py
colors_of_row_1
        pha
        lda #>[CHARACTERS+0]
        sta WSYNC
        sta CHBASE
hue_0 = *+1
        lda #$88
        sta COLPF0
        sta NMIRES
        lda #<colors_of_row_2
        sta NMIVEC
        lda #>colors_of_row_2
        sta NMIVEC+1
        pla
        rti
colors_of_row_2
        pha
        lda #$02
        sta WSYNC
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_3
        sta NMIVEC
        lda #>colors_of_row_3
        sta NMIVEC+1
        pla
        rti
colors_of_row_3
        pha
hue_1 = *+1
        lda #$1C
        sta WSYNC
        sta COLPF3
hue_2 = *+1
        lda #$18
        sta COLPF0
hue_3 = *+1
        lda #$14
        sta COLPF2
hue_4 = *+1
        lda #$16
        sta COLPF1
        sta NMIRES
        lda #<colors_of_row_4
        sta NMIVEC
        lda #>colors_of_row_4
        sta NMIVEC+1
        pla
        rti
colors_of_row_4
        pha
hue_5 = *+1
        lda #$14
        sta WSYNC
        sta COLPF0
hue_6 = *+1
        lda #$10
        sta COLPF2
hue_7 = *+1
        lda #$12
        sta COLPF1
        sta NMIRES
        lda #<colors_of_row_5
        sta NMIVEC
        lda #>colors_of_row_5
        sta NMIVEC+1
        pla
        rti
colors_of_row_5
        pha
hue_8 = *+1
        lda #$8C
        sta WSYNC
        sta COLPF0
hue_9 = *+1
        lda #$2A
        sta COLPF2
        lda #$0A
        sta COLPF1
        sta NMIRES
        lda #<colors_of_row_6
        sta NMIVEC
        lda #>colors_of_row_6
        sta NMIVEC+1
        pla
        rti
colors_of_row_6
        pha
hue_10 = *+1
        lda #$8A
        sta WSYNC
        sta COLPF0
hue_11 = *+1
        lda #$28
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_7
        sta NMIVEC
        lda #>colors_of_row_7
        sta NMIVEC+1
        pla
        rti
colors_of_row_7
        pha
hue_12 = *+1
        lda #$26
        sta WSYNC
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_8
        sta NMIVEC
        lda #>colors_of_row_8
        sta NMIVEC+1
        pla
        rti
colors_of_row_8
        pha
hue_13 = *+1
        lda #$88
        sta WSYNC
        sta COLPF0
        sta NMIRES
        lda #<colors_of_row_9
        sta NMIVEC
        lda #>colors_of_row_9
        sta NMIVEC+1
        pla
        rti
colors_of_row_9
        pha
hue_14 = *+1
        lda #$24
        sta WSYNC
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_11
        sta NMIVEC
        lda #>colors_of_row_11
        sta NMIVEC+1
        pla
        rti
colors_of_row_11
        pha
hue_15 = *+1
        lda #$1E
        sta WSYNC
        sta COLPF3
hue_16 = *+1
        lda #$5C
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        sta NMIRES
        lda #<colors_of_row_12
        sta NMIVEC
        lda #>colors_of_row_12
        sta NMIVEC+1
        pla
        rti
colors_of_row_12
        pha
hue_17 = *+1
        lda #$22
        sta WSYNC
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_13
        sta NMIVEC
        lda #>colors_of_row_13
        sta NMIVEC+1
        pla
        rti
colors_of_row_13
        pha
hue_18 = *+1
        lda #$1C
        sta WSYNC
        sta COLPF3
hue_19 = *+1
        lda #$5A
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        sta NMIRES
        lda #<colors_of_row_14
        sta NMIVEC
        lda #>colors_of_row_14
        sta NMIVEC+1
        pla
        rti
colors_of_row_14
        pha
        lda #>[CHARACTERS+1024]
        sta WSYNC
        sta CHBASE
hue_20 = *+1
        lda #$24
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_15
        sta NMIVEC
        lda #>colors_of_row_15
        sta NMIVEC+1
        pla
        rti
colors_of_row_15
        pha
hue_21 = *+1
        lda #$1A
        sta WSYNC
        sta COLPF3
hue_22 = *+1
        lda #$58
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        sta NMIRES
        lda #<colors_of_row_16
        sta NMIVEC
        lda #>colors_of_row_16
        sta NMIVEC+1
        pla
        rti
colors_of_row_16
        pha
        lda #>[CHARACTERS+2048]
        sta WSYNC
        sta CHBASE
        sta NMIRES
        lda #<colors_of_row_17
        sta NMIVEC
        lda #>colors_of_row_17
        sta NMIVEC+1
        pla
        rti
colors_of_row_17
        pha
hue_23 = *+1
        lda #$18
        sta WSYNC
        sta COLPF3
hue_24 = *+1
        lda #$56
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        sta NMIRES
        lda #<colors_of_row_18
        sta NMIVEC
        lda #>colors_of_row_18
        sta NMIVEC+1
        pla
        rti
colors_of_row_18
        pha
        lda #>[CHARACTERS+3072]
        sta WSYNC
        sta CHBASE
hue_25 = *+1
        lda #$86
        sta COLPF0
        sta NMIRES
        lda #<colors_of_row_19
        sta NMIVEC
        lda #>colors_of_row_19
        sta NMIVEC+1
        pla
        rti
colors_of_row_19
        pha
hue_26 = *+1
        lda #$16
        sta WSYNC
        sta COLPF3
hue_27 = *+1
        lda #$54
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        sta NMIRES
        lda #<colors_of_row_21
        sta NMIVEC
        lda #>colors_of_row_21
        sta NMIVEC+1
        pla
        rti
colors_of_row_21
        pha
hue_28 = *+1
        lda #$84
        sta WSYNC
        sta COLPF3
hue_29 = *+1
        lda #$88
        sta COLPF0
hue_30 = *+1
        lda #$82
        sta COLPF2
hue_31 = *+1
        lda #$58
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        sta NMIRES
        lda #<colors_of_row_23
        sta NMIVEC
        lda #>colors_of_row_23
        sta NMIVEC+1
        pla
        rti
colors_of_row_23
        pha
        lda #>FONT_COPY
        sta WSYNC
        sta CHBASE
hue_32 = *+1
        lda #$1C
        sta COLPF3
hue_33 = *+1
        lda #$BA
        sta COLPF0
hue_34 = *+1
        lda #$24
        sta COLPF2
        sta NMIRES
        lda #<colors_of_row_24
        sta NMIVEC
        lda #>colors_of_row_24
        sta NMIVEC+1
        pla
        rti
colors_of_row_24
        pha
hue_35 = *+1
        lda #$88
        sta WSYNC
        sta COLPF0
        lda #$00
        sta COLPF2
        sta NMIRES
        lda #<wait_for_vertical_blank
        sta NMIVEC
        lda #>wait_for_vertical_blank
        sta NMIVEC+1
        pla
        rti
set_colors_of_first_row
        lda #>FONT_COPY
        sta CHBASE
hue_36 = *+1
        lda #$1E
        sta COLPF3
hue_37 = *+1
        lda #$1C
        sta COLPF0
        lda #$04
        sta COLPF2
        lda #$0A
        sta COLPF1
hue_38 = *+1
        lda #$58
        sta COLPM0
        sta COLPM0+1
        sta COLPM0+2
        sta COLPM0+3
        lda #<colors_of_row_1
        sta NMIVEC
        lda #>colors_of_row_1
        sta NMIVEC+1
        rts
HUE_COUNT = 39
hue_address_low         .byte <[hue_0],<[hue_1],<[hue_2],<[hue_3],<[hue_4],<[hue_5],<[hue_6],<[hue_7],<[hue_8],<[hue_9],<[hue_10],<[hue_11],<[hue_12],<[hue_13],<[hue_14],<[hue_15],<[hue_16],<[hue_17],<[hue_18],<[hue_19],<[hue_20],<[hue_21],<[hue_22],<[hue_23]
                        .byte <[hue_24],<[hue_25],<[hue_26],<[hue_27],<[hue_28],<[hue_29],<[hue_30],<[hue_31],<[hue_32],<[hue_33],<[hue_34],<[hue_35],<[hue_36],<[hue_37],<[hue_38]
hue_address_high        .byte >[hue_0],>[hue_1],>[hue_2],>[hue_3],>[hue_4],>[hue_5],>[hue_6],>[hue_7],>[hue_8],>[hue_9],>[hue_10],>[hue_11],>[hue_12],>[hue_13],>[hue_14],>[hue_15],>[hue_16],>[hue_17],>[hue_18],>[hue_19],>[hue_20],>[hue_21],>[hue_22],>[hue_23]
                        .byte >[hue_24],>[hue_25],>[hue_26],>[hue_27],>[hue_28],>[hue_29],>[hue_30],>[hue_31],>[hue_32],>[hue_33],>[hue_34],>[hue_35],>[hue_36],>[hue_37],>[hue_38]
