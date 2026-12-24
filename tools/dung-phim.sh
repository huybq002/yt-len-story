#!/bin/bash
# Dựng phim hoàn chỉnh: bash tools/dung-phim.sh <phim> [rộng=1080]   (dừng giữa chừng cứ chạy lại, khung đã có được giữ)
cd "$(dirname "$0")/.."; set -e; P=$1; W=${2:-1080}; B=build/$P; mkdir -p $B
python3 tools/check.py $P
[ $W -lt 1000 ] || python3 tools/duyet.py $P || { echo "Chưa duyệt hình: bash tools/soi.sh $P, mở ảnh ra xem và điền phim/$P/duyet.md (bản nháp thì thêm 540)"; exit 1; }
python3 tools/audio.py $P; [ $W -lt 1000 ] || bash tools/muot.sh $P; python3 tools/prep.py $P $W
rm -rf $B/lock; J=${JOBS:-$(n=$(nproc); echo $((n<6?n:6)))}; pids=(); for ((k=0;k<J;k++)); do WORKER=$((k*2)) node tools/render.mjs clip $P $W & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
python3 tools/mux.py $P
