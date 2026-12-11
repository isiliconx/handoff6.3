#!/bin/bash
# Run from the project root; requires Mesa EGL and ffmpeg on Linux.
set -euo pipefail
mkdir -p render
W=${1:-1920}
H=$((W*9/16))
node tools/print.cjs "$W" 0:1800 2>render/print.log | ffmpeg -hide_banner -loglevel error -f rawvideo -pix_fmt rgba -s "${W}x${H}" -framerate 24 -i - -vf 'vflip,scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p' -c:v libx264 -preset veryfast -crf 15 -threads 3 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -g 48 -movflags +frag_keyframe+empty_moov+default_base_moof -y render/film.mp4
tail -5 render/print.log
