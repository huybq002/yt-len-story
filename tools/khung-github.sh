#!/bin/bash
# Chạy trên máy GitHub: dựng phần PHAN (vd 3/16) số khung của phim ghi trong .github/dung-phim.json → khung.tar
cd "$(dirname "$0")/.."; set -e
read -r P W < <(python3 -c "import json;d=json.load(open('.github/dung-phim.json'));print(d['phim'],d['rong'])")
mkdir -p "build/$P/frames"; cp "phim/$P/timeline.json" "build/$P/"
pids=(); for ((k=0;k<$(nproc);k++)); do node tools/render.mjs clip "$P" "$W" & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
tar cf khung.tar -C "build/$P" frames
