#!/bin/bash
# Soi hình trước khi dựng: mỗi cú máy 3 ảnh (đầu, giữa, cuối) → build/<phim>/soi/<cảnh>.jpg, rồi cập nhật phim/<phim>/duyet.md
# bash tools/soi.sh <phim> [cảnh cảnh]     không ghi cảnh = mọi cảnh chưa duyệt
cd "$(dirname "$0")/.."; set -e; P=$1; C="${*:2}"; C="${C// /,}"; B=build/$P; mkdir -p $B/xem $B/soi
python3 tools/check.py $P; python3 tools/audio.py $P
mapfile -t A < <(CANH="$C" python3 - $P <<'P'
import json, os, sys
sys.path.insert(0, 'tools'); import duyet
n = sys.argv[1]; F = json.load(open(f'phim/{n}/phim.json')); D = duyet.doc(n); c = os.environ['CANH'].split(',') if os.environ['CANH'] else None
for s in F['scenes']:
    r = D.get(s['id'])
    if s['id'] in c if c else not (r and r[1] == duyet.dau(F, s) and r[2]): print(s['id'])
P
)
[ ${#A[@]} = 0 ] && { echo "Mọi cảnh đã duyệt"; exit 0; }
for s in "${A[@]}"; do rm -f $B/xem/*_${s}_*.jpg; done   # ảnh của lần soi trước mà còn thì tấm ghép có cả cú máy đã bỏ
J=${JOBS:-4}; pids=(); for ((k=0;k<J;k++)); do g=""; for ((i=k;i<${#A[@]};i+=J)); do g+="${A[i]},"; done; [ -n "$g" ] && { U=.08,.5,.92 node tools/render.mjs still $P ${RONG:-400} ${g%,} & pids+=($!); }; done; for p in "${pids[@]}"; do wait $p; done
STT=$(python3 -c "import json;[print('%02d_%s_'%(i+1,s['id'])) for i,s in enumerate(json.load(open('phim/$P/phim.json'))['scenes'])]")
for s in "${A[@]}"; do t=$(grep -E "^[0-9]+_${s}_$" <<< "$STT"); python3 tools/xem.py $P $B/soi/$s.jpg 3 "$t" _0.08.jpg,_0.5.jpg,_0.92.jpg | sed -n 1p; [ -s $B/xem/$s.txt ] && sed 's/^/   CẢNH BÁO: /' $B/xem/$s.txt; done
python3 tools/duyet.py $P --mau
