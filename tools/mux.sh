#!/bin/bash
set -euo pipefail
mkdir -p dist
test "$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 render/film.mp4)" = 1800
ffmpeg -nostdin -hide_banner -loglevel error -i render/film.mp4 -i render/Madrigal-in-D.wav -map 0:v -map 1:a -vf 'hqdn3d=2.1:1.1:2.6:1.6,format=yuv420p' -c:v libx264 -preset fast -crf 19.8 -maxrate 3050k -bufsize 3800k -threads 7 -g 72 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart -metadata title="The Handoff" -metadata comment="Madrigal in D • Clarinet and string quartet" -y dist/The-Handoff.mp4
ffprobe -v error -show_format -show_streams -of json dist/The-Handoff.mp4 >proof/streams.json
ffmpeg -hide_banner -loglevel error -xerror -i dist/The-Handoff.mp4 -f null -
ls -lh dist/The-Handoff.mp4
