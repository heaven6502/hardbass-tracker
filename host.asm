* Stand-alone program around the player. The tracker puts the tune into it (fixed addresses below).
RTCLOK  = 20
COLDST  = $0244
SDMCTL  = $022F
CONSOL  = $D01F
COLPF1  = $D017
COLPF2  = $D018
COLBK   = $D01A
IRQEN   = $D20E
PORTB   = $D301
DMACTL  = $D400
DLISTL  = $D402
CHBASE  = $D409
VCOUNT  = $D40B
NMIEN   = $D40E
NMIVEC  = $FFFA
IRQVEC  = $FFFE
FONT    = $2800
SCR     = $2C00                 ; 5 lines of 40: title, author, time and bar, two lines about the raster time. Filled by the tracker
BARS    = SCR+200               ; three stripes, 40 each
LPT     = SCR+320               ; time of the bar where the loop starts: 4 figures, fraction of a second (2 bytes)
TIME    = SCR+87                ; mm:ss
WSYNC   = $D40A
ZONE    = 94                    ; line / 2: the player starts one step behind it, in the empty part of the screen and just after a sample
DIGIL   = 17                    ; digi: 39 interrupts of 45 cycles in a frame, 105 free cycles in a line
DIGIS   = 21                    ; with the SID pulse: 56 cycles, it has to ask which timer it was
VBLL    = 2                     ; mout and the way into the vertical blank
* ---- the tune, filled by the tracker
sfirst  = $3000
slen    = $3100
nlo     = $3200
nhi     = $3300
chords  = $3400
evn     = $3500
evi     = $3600
ienl    = $3700
ienh    = $3730
ifl     = $3760
ivd     = $3790
ivo     = $37C0
irel    = $2E00
ipw     = $2E30
pwt     = $2F00
MSID    = 0
MTONE   = 0
        .if MTONE
nst     = $2E60                 ; more of them: one for each pair of drum and note
        .else
nst     = $37F0
        .endif
ndn     = $2EB0
vib     = $3800
nsf     = $3900
nsc     = $3A00
ordb    = $3B00
ordl    = $3C00
ordd    = $3D00
patl    = $3E00
path    = $3F00
chl     = $5000
chh     = $5100
MBARS   = 1
MLOOP   = 0
MSTEP   = 6
NOISEND = 0
tick    = $80
t1      = $81
pk      = $82                   ; 3 bytes, height of the stripes
frac    = $85                   ; word, fraction of a second
pbar    = $87                   ; bar before
most    = $88                   ; most raster lines until now
t2      = $89
PCOUNT  = $8B                   ; interrupts of the SID pulse in this frame
bg      = $8A                   ; colour of the background now: black or yellow
RED     = $38
BACK    = $00                   ; black: PAL mixes the colours of two lines, one line of red on blue would be grey
HPOS    = 3                     ; where in the line the bars begin

        org $2000
start   lda #0
        sta SDMCTL
        lda RTCLOK
        cmp RTCLOK
        beq *-2
        lda #1                  ; RESET = cold start
        sta COLDST
        sei
        lda #0
        sta NMIEN
        sta IRQEN
        sta DMACTL
        tax
cp1     lda $E000,x             ; the letters, before the ROM goes
        sta FONT,x
        lda $E100,x
        sta FONT+$100,x
        lda $E200,x
        sta FONT+$200,x
        lda $E300,x
        sta FONT+$300,x
        inx
        bne cp1
        lda #$FE
        sta PORTB
        lda #<nmi
        sta NMIVEC
        lda #>nmi
        sta NMIVEC+1
        lda #0
        sta tick
        sta pk
        sta pk+1
        sta pk+2
        sta frac
        sta frac+1
        sta most
        lda #$FF
        sta pbar
        .if MSID
        lda #0
        sta PCOUNT
        lda #DIGIS
        ldy #176
        .else
        lda #DIGIL
        ldy #178
        .endif
        jsr put2
        lda #<dl
        sta DLISTL
        lda #>dl
        sta DLISTL+1
        lda #>FONT
        sta CHBASE
        lda #$0E
        sta COLPF1
        lda #BACK
        sta COLPF2
        sta COLBK
        lda #8
        sta CONSOL
        lda #BACK
        sta bg
        jsr minit
* ---- the samples as raster bars: the second half of the interrupt goes to hirq
        lda #$4C
        sta irqz+4
        lda #<hirq
        sta irqz+5
        lda #>hirq
        sta irqz+6
        lda #125                ; timer 4 starts again at a fixed place of the line, so that the bars stand still
        cmp VCOUNT
        bne *-3
        cmp VCOUNT
        beq *-3
        sta WSYNC
        ldx #HPOS
        dex
        bne *-1
        sta STIMER
        lda #4
        sta IRQEN
        cli
        lda VCOUNT
        cmp #124
        bne *-5
        lda #$22
        sta DMACTL
        lda #$40
        sta NMIEN

main    lda tick
        beq main
        lda #0
        sta tick
        ldy #20                 ; distance from the middle = loudness of the bass
        lda (smpa),y
        and #15
        sec
        sbc #8
        bcs *+6
        eor #$FF
        adc #1
        asl @
        ldx #0
        jsr stripe
        lda mreg+3
        ldx #1
        jsr stripe
        lda mreg+5
        ldx #2
        jsr stripe
        lda mbar
        clc
        adc #1
        jsr digit

* ---- the player, in the visible part: the yellow bar is the time it needs
        lda #ZONE
        cmp VCOUNT
        bne *-3
        cmp VCOUNT
        beq *-3
        lda #$1C
        sta bg
        sta COLBK
        jsr mplay
        ldx VCOUNT
        sta WSYNC
        lda #BACK
        sta bg
        sta COLBK
        lda VCOUNT              ; ended in the first or second line of the pair?
        sta t1
        lda #1+VBLL
        cpx t1
        beq *+4
        lda #2+VBLL
        sta t2
        txa
        sec
        sbc #ZONE+1
        asl @
        clc
        adc t2
        pha
        ldy #168
        jsr put2
        .if MSID
        lda PCOUNT              ; interrupts of the pulse in this frame, 64 cycles each
        ldx #0
        stx PCOUNT
        sta t2
        asl @
        asl @
        adc t2
        lsr @
        lsr @
        lsr @
        sta t2
        ldy #183
        jsr put2
        pla
        clc
        adc t2
        adc #DIGIS
        cmp most
        bcc *+4
        sta most
        ldy #190
        jsr put2
        lda most
        ldy #198
        .else
        pla
        clc
        adc #DIGIL
        cmp most
        bcc *+4
        sta most
        ldy #187
        jsr put2
        lda most
        ldy #197
        .endif
        jsr put2

* ---- time: 1314 / 65536 seconds for each frame
        lda mon
        beq tm9
        lda mstp                ; a new bar?
        bne tm2
        lda mcnt
        cmp hstep
        bne tm2
        ldx pbar
        inx
        cpx hbars               ; behind the last one: the time of the loop
        bne tm1
        ldx #3
tm0     lda LPT,x
        ldy tofs,x
        sta TIME,y
        dex
        bpl tm0
        lda LPT+4
        sta frac
        lda LPT+5
        sta frac+1
tm1     lda mbar
        sta pbar
tm2     lda frac
        clc
        adc #<1314
        sta frac
        lda frac+1
        adc #>1314
        sta frac+1
        bcc tm9
        ldx #3                  ; next second
tm3     ldy tofs,x
        lda TIME,y
        clc
        adc #1
        cmp tend,x
        bcc tm4
        lda #$10
        sta TIME,y
        dex
        bpl tm3
        bmi tm9
tm4     sta TIME,y
tm9     jmp main
tofs    .byte 0,1,3,4
tend    .byte $1A,$1A,$16,$1A
hbars   .byte MBARS
hstep   .byte MSTEP

put2    ldx #$10                ; A = 0-99 as two figures at SCR+Y
pt1     cmp #10
        bcc pt2
        sbc #10
        inx
        bne pt1
pt2     ora #$10
        sta SCR+1,y
        txa
        sta SCR,y
        rts

stripe  and #15                 ; X = 0-2, A = 0-15: up at once, down slowly
        cmp pk,x
        bcs st1
        lda pk,x
        beq st1
        sec
        sbc #1
st1     sta pk,x
        asl @
        sta t1
        ldy stofs,x
        ldx #0
st2     cpx t1
        lda #0
        bcs *+4
        lda #$80
        sta BARS+4,y
        iny
        inx
        cpx #30
        bne st2
        rts
stofs   .byte 0,40,80

digit   ldx #$10                ; A = 0-255 as three figures
dg1     cmp #100
        bcc dg2
        sbc #100
        inx
        bne dg1
dg2     stx SCR+108
        ldx #$10
dg3     cmp #10
        bcc dg4
        sbc #10
        inx
        bne dg3
dg4     stx SCR+109
        ora #$10
        sta SCR+110
        rts

* red for 45 cycles, as long as the interrupt of the player takes without the colours
hirq    sta AUDC4
        lda #RED
        sta COLBK
        sta COLPF2
        inc smpa
        .if MSID
        lda ien1
        sta IRQEN
        lda ien2
        .else
        lda #0
        sta IRQEN
        lda #4
        .endif
        sta IRQEN
        jsr hi9                 ; 17 cycles
        bit bg
        nop
        lda bg
        sta COLBK
        lda #BACK
        sta COLPF2
        pla
        rti
hi9     rts

nmi     pha
        txa
        pha
        tya
        pha
        jsr mout
        cli                     ; the samples go on during the rest
        inc tick                ; mplay follows in the main loop
        pla
        tay
        pla
        tax
        pla
        rti

dl      .byte $70,$50,$42,a(SCR),$42,a(SCR+40),$70,$42,a(SCR+80),$70
        .byte $42,a(BARS),$42,a(BARS),$42,a(BARS),$70
        .byte $42,a(BARS+40),$42,a(BARS+40),$42,a(BARS+40),$70
        .byte $42,a(BARS+80),$42,a(BARS+80),$42,a(BARS+80),$70
        .byte $42,a(SCR+120),$42,a(SCR+160),$70,$70,$70,$70,$70,$41,a(dl)
        icl 'player.inc'
HOSTEND = *
        ert *>FONT
        run start
