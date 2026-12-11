#!/bin/bash
set -euo pipefail
mkdir -p src/plates
node tools/print.cjs 1920 plates | ffmpeg -v error -f rawvideo -pix_fmt rgba -s 1920x1080 -framerate 24 -i - -vf vflip -c:v libwebp -quality 91 -compression_level 4 -f image2 -start_number 0 -y src/plates/%d.webp
du -h src/plates/*
