* 32 bytes for every frame, 256 frames from TEST_LOG on: VCOUNT, sample address, stroke, 10 poses, step, volume of the lead, VCOUNT after every part (255 = not drawn). $0600 = number of frames, word
write_test_log
        lda VCOUNT
        pha
        lda #0
        sta $8F
        lda $0600
        asl @
        rol $8F
        asl @
        rol $8F
        asl @
        rol $8F
        asl @
        rol $8F
        asl @
        rol $8F
        sta $8E
        lda $8F
        clc
        adc #>TEST_LOG
        sta $8F
        ldy #0
        pla
        sta ($8E),y
        iny
        lda sample_address
        sta ($8E),y
        iny
        lda sample_address+1
        sta ($8E),y
        iny
        lda guitar_stroke
        sta ($8E),y
        iny
        ldx #0
copy_poses_to_log_loop
        lda shown_pose,x
        sta ($8E),y
        iny
        inx
        cpx #10
        bne copy_poses_to_log_loop
        lda heard_beat
        sta ($8E),y
        iny
        lda heard_lead_volume
        sta ($8E),y
        iny
        ldx #0
copy_ends_to_log_loop
        lda $0610,x
        sta ($8E),y
        lda #255
        sta $0610,x
        iny
        inx
        cpx #10
        bne copy_ends_to_log_loop
        inc $0600
        bne *+5
        inc $0601
        rts
