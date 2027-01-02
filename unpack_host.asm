* Start of an exported program: unpacks it and starts it. exo.js packs it; the packed data follows behind this program. The tracker fills in four numbers, see selfUnpacking in exo.js
        opt h-                                              ; only the bytes, without the header of a file
SDMCTL                              = $022F
PORTB                               = $D301
DMACTL                              = $D400
NMIEN                               = $D40E
PROGRAM                             = $2000                 ; here the unpacked program starts
UNPACKER                            = $0480                 ; free as soon as no disk is needed: 512 bytes
DECRUNCH_TABLE                      = $0110                 ; 156 bytes, below the stack

        org PROGRAM
start_unpacking
        sei                                                 ; the program and the packed data need nearly the whole memory: no interrupts, no picture
        lda #0
        sta SDMCTL
        sta NMIEN
        sta DMACTL
        lda PORTB                                           ; BASIC off: there is RAM under it
        ora #2
        sta PORTB
        ldx #0
copy_unpacker_loop
        lda unpacker_in_file,x
        sta UNPACKER,x
        lda unpacker_in_file+$100,x
        sta UNPACKER+$100,x
        inx
        bne copy_unpacker_loop
        jmp move_packed_data
unpacker_in_file
        org UNPACKER,*
move_packed_data                                            ; down, so that the unpacked program never runs into it
        ldy #0                                              ; number of pages, from the tracker
move_page_loop
move_from                           = *+1
        lda unpacker_in_file+unpacker_end-UNPACKER,x
move_to                             = *+1
        sta $FFFF,x                                         ; from the tracker
        inx
        bne move_page_loop
        inc move_from+1
        inc move_to+1
        dey
        bne move_page_loop
        jsr decrunch                                        ; input_pointer: end of the packed data, from the tracker
        lda #$40
        sta NMIEN
        cli
        jmp PROGRAM
        icl 'exodecrunch3.inc'
unpacker_end
        ert *>UNPACKER+$200
