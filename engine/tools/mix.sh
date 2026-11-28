#!/bin/sh
# usage: mix.sh voice.wav sfx.wav music.wav out.wav   (voice loudnorm -16 LUFS, music ducked under voice)
ffmpeg -hide_banner -loglevel error -y -i "$1" -i "$2" -i "$3" -filter_complex "[0:a]aresample=44100,pan=mono|c0=c0,loudnorm=I=-16:TP=-1.5:LRA=11,asplit=2[v][vsc];[2:a]volume=0.22[m];[m][vsc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];[1:a]volume=0.42[s];[v][s][md]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95[out]" -map "[out]" -ar 44100 -ac 2 -c:a pcm_s16le "$4"
