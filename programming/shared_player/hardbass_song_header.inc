* The header of a song for hardbass_shared_player.inc. Made by make_shared_player.py
* Behind every tune, in the same .local block:   icl 'hardbass_music.inc'   icl 'hardbass_song_header.inc'
        .ifdef instrument_filter_settings
        ert 1                                               ; this song has the filter bass: only the player for one song can play it
        .endif
        .ifdef instrument_pulse_movement
        ert WITH_SID_PULSE=0                                ; this song needs the player with WITH_SID_PULSE = 1
        .else
no_pulse_movement
        :[instrument_volume_curve_high-instrument_volume_curve_low] .byte 0    ; no instrument of this song has a pulse
        .endif
        .ifdef channel_3_event_note
        ert WITH_CHANNEL_3_TONES=0                          ; this song needs the player with WITH_CHANNEL_3_TONES = 1
        .endif
song_header
        .byte MUSIC_BAR_COUNT,MUSIC_LOOP_BAR,MUSIC_FRAMES_PER_STEP,SILENT_NOISE_POSITION
        .word sound_first_frame
        .word sound_frame_count
        .word lead_period_low
        .word lead_period_high
        .word chord_notes
        .word lead_event_note-1
        .word lead_event_instrument-1
        .word instrument_volume_curve_low
        .word instrument_volume_curve_high
        .word instrument_arpeggio_or_glide
        .word instrument_vibrato_delay
        .word instrument_vibrato_table
        .word instrument_release_position
        .word vibrato_table
        .word channel_3_event_start
        .word channel_3_pitch
        .word channel_3_volume
        .word bar_bass_pattern
        .word bar_lead_pattern
        .word bar_drum_pattern
        .word pattern_address_low
        .word pattern_address_high
        .word sample_frame_address_low
        .word sample_frame_address_high
        .ifdef channel_3_event_note
        .word channel_3_event_note
        .else
        .word 0
        .endif
        .ifdef instrument_pulse_movement
        .word instrument_pulse_movement
        .else
        .word no_pulse_movement
        .endif
        .ifdef pulse_width_table
        .word pulse_width_table
        .else
        .word 0
        .endif
