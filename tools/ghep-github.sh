#!/bin/bash
# Chạy trên máy GitHub: gom khung của mọi phần, ghép thành hình (chưa tiếng), đẩy lên nhánh dung-phim (ghi đè lần trước)
cd "$(dirname "$0")/.."; set -e
read -r P MR MA < <(python3 -c "import json;d=json.load(open('.github/dung-phim.json'));print(d['phim'],d['maxrate'],d['ma'])")
B=build/$P; mkdir -p "$B"; cp "phim/$P/timeline.json" "$B/"; [ ! -f "phim/$P/sub.ass" ] || cp "phim/$P/sub.ass" "$B/"
for t in khung/*/khung.tar; do tar xf "$t" -C "$B"; rm "$t"; done
[ ! -f "phim/$P/sub.ass" ] || npm ci --silent
MAXRATE=$MR python3 tools/mux.py "$P" --hinh
T=$(mktemp -d); cp "$B/hinh.mp4" "$T/"; echo "$MA" > "$T/ma.txt"; cd "$T"; git init -q -b dung-phim; git add .
git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com commit -q -m "Hình phim $P ($MA)"
AUTH=$(git -C "$OLDPWD" config --get http.https://github.com/.extraheader)
git -c http.https://github.com/.extraheader="$AUTH" push -q -f "https://github.com/$GITHUB_REPOSITORY" dung-phim
