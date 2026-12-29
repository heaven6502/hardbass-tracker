* ============================================================================
*  Hardbass player. The tune (hardbass_music.inc) is made by hardbass_tracker.html
*  Channel 4 = kick and bass: 4 bit samples, one every 8 scanlines (39 in a frame), written by a timer interrupt
*  Channels 1+2 joined, 16 bit = lead: instruments with volume curve, waveform, arpeggio, glide, vibrato. Channel 3 = noise
*  MSID = 1 before this file: with the SID pulse (a second timer interrupt for every half wave of the lead). 0 = without, no byte more
*  MTONE = 1 before this file: channel 3 also plays tones, with the 15.6 kHz clock. 0 = noise only, no byte more
*  minit once; then in every vertical blank first mout, cli, and later mplay
* ============================================================================
AUDF1   = $D200
AUDC4   = $D207
AUDCTL  = $D208
STIMER  = $D209
SKCTL   = $D20F
MSYNC   = 126           ; line / 2 where timer 4 starts
* ---- zero page, the OS is off
irqz    = $40           ; the interrupt routine runs here: the shortest way
smpa    = irqz+2        ; word inside of it: address of the next sample
mvt     = $5F           ; frames since the note started
mcnt    = $60           ; frames left in this step
mstp    = $61           ; step 0-15
mbar    = $62
mleft   = $63           ; frames of samples left ...
mch     = $64           ; ... and the next one
mnote   = $65           ; place in the pitch table, or in the chords
mle     = $66           ; place in the volume curve
mni     = $67           ; place in the noise table
mpb     = $68           ; words: the three patterns of this bar
mpl     = $6A
mpd     = $6C
mreg    = $6E           ; 6 values for AUDF1..AUDC3 in the next frame
nsl     = $74           ; samples of the next frame
nsh     = $75
mon     = $76           ; 1 = music on
mkey    = $77           ; OPTION in the last frame
mins    = $78           ; instrument of the lead
mev     = $79           ; word: its volume curve
mcur    = $7B           ; word: pitch now, for the glide
mtmp    = $7D

irqcode pha                     ; every 8 scanlines, about 46 cycles
        lda $FFFF               ; the address changes all the time
        sta AUDC4               ; volume only: the value goes straight to the loudspeaker
        inc smpa                ; the 39 samples of a frame never cross a page
        lda #0                  ; confirm the interrupt
        sta IRQEN
        lda #4
        sta IRQEN
        pla
        rti
IRQLEN  = *-irqcode
        .if MSID
IRQST   = $D20E
ien1    = irqz+10               ; the two values that confirm timer 4: 0, 4 or with the pulse on 2, 6
ien2    = irqz+15
sidirq  pha                     ; which timer?
        lda IRQST
        and #2
        beq pulse
        jmp irqz+1
pulse   lda #4                  ; timer 2 = a half wave of the lead has ended. The next one is already loaded, set the one after it
        sta IRQEN
        lda #6
        sta IRQEN
        .ifdef PCOUNT
        inc PCOUNT
        .endif
phs     lda #0
        eor #$80
        sta phs+1
        bmi pl2
pl1l    lda #0
        sta AUDF1
pl1h    lda #0
        sta AUDF1+2
        pla
        rti
pl2     lda #0
        sta AUDF1
pl2h    lda #0
        sta AUDF1+2
        pla
        rti
pn      .byte 0,$FF,0,0         ; the two half waves of the next frame; $FF = no pulse
mpw     .byte 0                 ; place in the movement of the width
pwl     .byte 0,0
        .endif

minit   ldx #IRQLEN-1
mi1     lda irqcode,x
        sta irqz,x
        dex
        bpl mi1
        .if MSID
        lda #<sidirq
        sta IRQVEC
        lda #>sidirq
        sta IRQVEC+1
        .else
        lda #<irqz
        sta IRQVEC
        lda #>irqz
        sta IRQVEC+1
        .endif
        ldx #mtmp-mvt
        lda #0
mi2     sta mvt,x
        dex
        bpl mi2
        inc mcnt
        inc mon
        lda #15                 ; the first step begins with a new bar: number 0
        sta mstp
        lda #$FF                ; one before bar 0, also when the loop starts later
        sta mbar
hb_pnoise lda #NOISEND            ; silence
        sta mni
        lda ienl                ; curve 0 = silence
        sta mev
        lda ienh
        sta mev+1
        lda chl
        sta nsl
        sta smpa
        lda chh
        sta nsh
        sta smpa+1
        lda #0
        sta SKCTL
        ldx #7
mi3     sta AUDF1,x
        dex
        bpl mi3
        lda #3
        sta SKCTL
        lda #$71                ; 1 and 3 with 1.77 MHz, 1+2 joined, 4 with 15.6 kHz = one step per scanline
        sta AUDCTL
        lda #7                  ; timer 4: 8 scanlines
        sta AUDF1+6
        lda #MSYNC              ; it starts at a fixed line, so it never meets the color changes
        cmp VCOUNT
        bne *-3
        sta STIMER
        rts

* ---- once per frame, first thing in the vertical blank: everything that was prepared one frame ago
        .if MTONE
mdn     .byte 0                 ; pitch of the note on channel 3
        .endif
mout
        .if MTONE
        lda mreg+5              ; tone = slow clock for channel 3, noise = fast clock
        and #$20
        eor #$71
        sta AUDCTL
        .endif
        lda nsl
        sta smpa
        lda nsh
        sta smpa+1
        .if MSID
        lda pn+1
        cmp #$FF
        beq mo_2
        sta pl1h+1
        lda pn
        sta pl1l+1
        lda pn+2
        sta pl2+1
        lda pn+3
        sta pl2h+1
        ldx #2                  ; the pitch is set by the interrupt
mo_3    lda mreg+3,x
        sta AUDF1+3,x
        dex
        bpl mo_3
        lda ien2
        cmp #6
        beq mo_4
        lda pn                  ; the pulse begins
        sta AUDF1
        lda pn+1
        sta AUDF1+2
        lda #0
        sta phs+1
        lda #2
        sta ien1
        lda #6
        sta ien2
        sta IRQEN
mo_4    rts
mo_2    lda #0
        sta ien1
        lda #4
        sta ien2
        sta IRQEN
        .endif
        ldx #5
mo_1    lda mreg,x
        sta AUDF1,x
        dex
        bpl mo_1
        rts

* ---- and then calculate the next frame
mplay   lda CONSOL              ; OPTION: music on, off
        and #4
        cmp mkey
        sta mkey
        beq mp0
        tax
        bne mp0
        lda mon
        eor #1
        sta mon
mp0     lda mon
        bne mp1
        sta mreg+3              ; off
        sta mreg+5
        .if MSID
        lda #$FF
        sta pn+1
        .endif
        lda chl
        sta nsl
        lda chh
        sta nsh
        rts
mp1     dec mcnt
        beq *+5
        jmp mp5
hb_pstep lda #MSTEP              ; next step
        sta mcnt
        ldy mstp
        iny
        cpy #16
        bcc mp2
        ldx mbar                ; next bar: three patterns
        inx
hb_pbars cpx #MBARS
        bcc *+4
hb_ploop ldx #MLOOP              ; after the last bar
        stx mbar
        ldy ordb,x
        lda patl,y
        sta mpb
        lda path,y
        sta mpb+1
        ldy ordl,x
        lda patl,y
        sta mpl
        lda path,y
        sta mpl+1
        ldy ordd,x
        lda patl,y
        sta mpd
        lda path,y
        sta mpd+1
        ldy #0
mp2     sty mstp
        lda (mpb),y             ; kick or bass
        beq mp3
        tax
        lda sfirst,x
        sta mch
        lda slen,x
        sta mleft
mp3     lda (mpl),y             ; lead
        beq mp4
        tax
        dex
        beq mpr                 ; 1 = note off
        ldy #0
        sty mle
        sty mvt
        .if MSID
        sty mpw
        .endif
        lda evn-1,x
        sta mnote
        ldy evi-1,x
        sty mins
        lda ienl,y
        sta mev
        lda ienh,y
        sta mev+1
        bne mpr3                ; always
mpr     ldx mins                ; note off: on to the release, or to the end of the curve
        ldy irel,x
        lda mreg+3              ; from the volume it has now
mpr1    cmp (mev),y
        bcs mpr2
        iny
        bne mpr1
mpr2    sty mle
mpr3    ldy mstp
mp4     lda (mpd),y             ; hi-hat or clap
        beq mp5
        tax
        lda nst,x
        sta mni
        .if MTONE
        lda ndn,x
        sta mdn
        .endif
mp5     ldx #0                  ; samples of the next frame, 0 = silence
        lda mleft
        beq mp6
        dec mleft
        ldx mch
        inc mch
mp6     lda chl,x
        sta nsl
        lda chh,x
        sta nsh
        ldy mle
        lda (mev),y             ; waveform and volume, 0 = end, 1 = hold the one before until note off
        cmp #1
        beq mph1
        bcc mph2
        inc mle
        bcs mph2
mph1    dey
        lda (mev),y
mph2    sta mreg+3
        ldy mins
        ldx mnote
        lda ifl,y
        bpl mp7
        lsr @                   ; arpeggio: another one of four notes in every frame, or every second
        lda mvt
        bcc *+3
        lsr @
        and #3
        ora mnote
        tax
        lda chords,x
        tax
        jmp mp10
mp7     and #$3F
        beq mp10
        tay                     ; glide: a part of the way in every frame, 1/2 to 1/32
        lda nlo,x
        sec
        sbc mcur
        sta mtmp
        lda nhi,x
        sbc mcur+1
mp12    cmp #$80
        ror @
        ror mtmp
        dey
        bne mp12
        tay
        ora mtmp
        beq mp10                ; close enough
        lda mtmp
        clc
        adc mcur
        sta mcur
        tya
        adc mcur+1
        sta mcur+1
        jmp mp13
mp10    lda nlo,x
        sta mcur
        lda nhi,x
        sta mcur+1
mp13    ldy mins                ; vibrato
        lda mvt
        cmp ivd,y
        lda #128
        bcc mp8
        lda mvt
        and #15
        ora ivo,y
        tay
        lda vib,y
mp8     clc
        adc mcur
        sta mreg
        lda mcur+1
        adc #0
        sta mreg+2
        lda mreg                ; the table is 128 too high
        sec
        sbc #128
        sta mreg
        bcs *+4
        dec mreg+2
        .if MSID
        ldy mins
        lda ipw,y               ; 0 = no pulse, else 32 + speed + 64 * table
        beq pw9
        lda mreg+3
        beq pw9
        lda mreg+2              ; from D-6 on a plain square: too many interrupts
        cmp #3
        bcs pw0
pw9     lda #$FF
        sta pn+1
        jmp pw8
pw0     lda ipw,y
        and #$1F
        clc
        adc mpw
        sta mpw
        lsr @
        lsr @
        sta mtmp
        lda ipw,y
        and #$C0
        ora mtmp
        tax
        lda pwt,x               ; 0 = 50 percent, 128 = 25, 240 = 3
        sta mtmp
        lda #0                  ; half wave * this / 256
        sta pwl
        ldx #8
pw1     lsr mtmp
        bcc pw2
        tay
        lda pwl
        clc
        adc mreg
        sta pwl
        tya
        adc mreg+2
pw2     ror @
        ror pwl
        dex
        bne pw1
        sta pwl+1
        lda mreg                ; one half wave shorter ...
        sec
        sbc pwl
        sta pn
        lda mreg+2
        sbc pwl+1
        bne pw3
        sta pn                  ; not under 256 cycles, the interrupt needs time
        lda #1
pw3     sta pn+1
        lda mreg                ; ... the other one longer: the pitch stays
        asl @
        sta pn+2
        lda mreg+2
        rol @
        sta pn+3
        lda pn+2
        sec
        sbc pn
        sta pn+2
        lda pn+3
        sbc pn+1
        sta pn+3
pw8
        .endif
        inc mvt
        lda mvt
        cmp #248
        bne *+6
        lda #232
        sta mvt
        ldx mni
        .if MTONE
        lda nsc,x
        and #$20
        beq mt1
        lda nsf,x               ; tone: own pitch, or 0 = pitch of the note
        bne mt2
        lda mdn
        jmp mt2
mt1     lda nsf,x
mt2     sta mreg+4
        lda nsc,x
        and #$EF
        sta mreg+5
        beq mt3
        eor nsc,x               ; bit 4 = hold until the next one
        bne mt3
        inc mni
mt3     rts
        .else
        lda nsf,x
        sta mreg+4
        lda nsc,x
        sta mreg+5
        beq *+4
        inc mni
        rts
        .endif
