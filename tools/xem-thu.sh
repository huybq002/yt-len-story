#!/bin/bash
# Xem thử nhanh, chưa dựng phim: kiểm tra kịch bản + mỗi cú máy 1 ảnh → build/<phim>/bang-xem.jpg
# bash tools/xem-thu.sh <phim> [rộng=360] [cảnh,cảnh]
cd "$(dirname "$0")/.."; set -e; P=$1; W=${2:-360}
python3 tools/check.py $P; [ -f build/$P/audio.wav ] && [ build/$P/timeline.json -nt phim/$P/phim.json ] || python3 tools/audio.py $P --im
if [ -n "$3" ]; then node tools/render.mjs still $P $W $3; else
rm -rf build/$P/xem; mapfile -t A < <(python3 -c "import json;[print(s['id']) for s in json.load(open('phim/$P/phim.json'))['scenes']]"); J=${JOBS:-3}; pids=()
for ((k=0;k<J;k++)); do g=""; for ((i=k;i<${#A[@]};i+=J)); do g+="${A[i]},"; done; [ -n "$g" ] && { node tools/render.mjs still $P $W ${g%,} & pids+=($!); }; done; for p in "${pids[@]}"; do wait $p; done; fi
python3 tools/xem.py $P
