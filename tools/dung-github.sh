#!/bin/bash
# Dựng phim trên GitHub Actions (16 máy cùng lúc): bash tools/dung-github.sh <phim> [rộng=1080]
# Soi, duyệt và làm tiếng ở máy này như thường; GitHub chỉ dựng hình. Xong thì: bash tools/lay-github.sh <phim>
cd "$(dirname "$0")/.."; set -e; P=$1; W=${2:-1080}; B=build/$P
python3 tools/check.py $P
[ $W -lt 1000 ] || python3 tools/duyet.py $P || { echo "Chưa duyệt hình: bash tools/soi.sh $P rồi điền phim/$P/duyet.md"; exit 1; }
python3 tools/audio.py $P
bash tools/muot.sh $P
[ -z "$(git status --porcelain engine tools .github/workflows package.json package-lock.json)" ] || { echo "Commit engine/ và tools/ trước: GitHub dựng bằng mã trên main"; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo "Phải ở nhánh main"; exit 1; }
cp $B/timeline.json phim/$P/; A=(phim/$P/phim.json phim/$P/duyet.md phim/$P/timeline.json .github/dung-phim.json)
if python3 -c "import json,sys;sys.exit(not json.load(open('phim/$P/phim.json')).get('chu'))"; then cp $B/sub.ass phim/$P/; A+=(phim/$P/sub.ass); fi
MA=$P-$(date +%s); echo "{\"phim\": \"$P\", \"rong\": $W, \"maxrate\": \"${MAXRATE:-8M}\", \"ma\": \"$MA\"}" > .github/dung-phim.json; echo $MA > $B/ma-github.txt
git add "${A[@]}"; git commit -q -m "Dựng phim $P trên GitHub${DUOI:+

$DUOI}" -- "${A[@]}"; git push -q origin main; echo "Đã gửi ($MA). Xem ở tab Actions của repo; xong thì chạy: bash tools/lay-github.sh $P"
