#!/bin/bash
# Dò nhân vật nhảy cóc giữa hai khung hình ở cả phim (không vẽ hình, chừng 15 giây): bash tools/muot.sh <phim>
# Cần build/<phim>/timeline.json (tools/audio.py). Có lỗi thì thoát mã 1; dung-phim.sh và dung-github.sh tự gọi.
cd "$(dirname "$0")/.."; P=$1; mapfile -t A < <(python3 -c "import json;[print(s['id']) for s in json.load(open('build/$P/timeline.json'))['scenes']]")
[ ${#A[@]} -gt 0 ] || exit 1
J=${JOBS:-4}; pids=(); for ((k=0;k<J;k++)); do g=""; for ((i=k;i<${#A[@]};i+=J)); do g+="${A[i]},"; done; [ -n "$g" ] && { node tools/render.mjs muot $P 180 ${g%,} & pids+=($!); }; done
r=0; for p in "${pids[@]}"; do wait $p || r=1; done; [ $r = 0 ] && echo "Chuyển động: ĐẠT" || echo "❌ Còn chỗ nhân vật nhảy cóc: sửa act ở giây đó (hoặc engine/stage.js), hai lệnh \"do\"/\"place\" nên cách nhau ít nhất 0,4 giây"; exit $r
