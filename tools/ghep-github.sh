#!/bin/bash
# Chạy trên máy GitHub: gom khung của mọi phần, ghép thành hình (chưa tiếng), đẩy lên nhánh dung-phim (ghi đè lần trước)
cd "$(dirname "$0")/.."; set -e
read -r P MR MA < <(python3 -c "import json;d=json.load(open('.github/dung-phim.json'));print(d['phim'],d['maxrate'],d['ma'])")
B=build/$P; mkdir -p "$B"; cp "phim/$P/timeline.json" "$B/"; [ ! -f "phim/$P/sub.ass" ] || cp "phim/$P/sub.ass" "$B/"
for t in khung/*/khung.tar; do tar xf "$t" -C "$B"; rm "$t"; done
[ ! -f "phim/$P/sub.ass" ] || npm ci --silent
MAXRATE=$MR python3 tools/mux.py "$P" --hinh
T=$(mktemp -d); cp "$B/hinh.mp4" "$T/"; echo "$MA" > "$T/ma.txt"
# Nếu phim đã có bản tiếng được khóa theo timeline, ghép bản MP4 hoàn chỉnh và báo cáo
# trên nhánh dựng để duyệt trước khi đưa bản cuối lên main.
if [ -f "phim/$P/audio.m4a" ]; then
  set -o pipefail
  ffmpeg -v error -y -i "phim/$P/audio.m4a" -ar 48000 "$B/audio.wav"
  python3 tools/mux.py "$P" --tieng | tee "$T/kiem-tra.txt"
  ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate:format=duration,size -of json "phim/$P/$P.mp4" > "$T/ffprobe.json"
  ffmpeg -v error -y -ss 1.4 -i "phim/$P/$P.mp4" -frames:v 1 -q:v 2 "$T/anh-bia-$P.jpg"
  cp "phim/$P/$P.mp4" "$T/$P.mp4"
  cp "$B/bang-phim.jpg" "$T/bang-phim.jpg"
fi
cd "$T"; git init -q -b dung-phim; git add .
git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com commit -q -m "Hình phim $P ($MA)"
AUTH=$(git -C "$OLDPWD" config --get http.https://github.com/.extraheader)
git -c http.https://github.com/.extraheader="$AUTH" push -q -f "https://github.com/$GITHUB_REPOSITORY" dung-phim
