#!/bin/bash
set -euo pipefail
mkdir -p proof
node tools/print.cjs 352 matrix 2>proof/pair-render.log | ffmpeg -v error -f rawvideo -pix_fmt rgba -s 352x198 -framerate 24 -i - -vf "vflip,scale=280:158,tile=7x4" -q:v 2 -y proof/lead-%d.jpg
tail -3 proof/pair-render.log
