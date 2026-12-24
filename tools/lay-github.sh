#!/bin/bash
# Lấy hình GitHub vừa dựng, ghép tiếng ở máy này → phim/<phim>/<phim>.mp4: bash tools/lay-github.sh <phim>
cd "$(dirname "$0")/.."; set -e; P=$1; B=build/$P
git fetch -q --depth 1 origin dung-phim; [ "$(git show FETCH_HEAD:ma.txt)" = "$(cat $B/ma-github.txt)" ] || { echo "GitHub chưa dựng xong bản này (nhánh dung-phim đang là: $(git show FETCH_HEAD:ma.txt))"; exit 1; }
cmp -s $B/timeline.json phim/$P/timeline.json || { echo "Tiếng đã đổi sau khi gửi dựng: chạy lại tools/dung-github.sh $P"; exit 1; }
git show FETCH_HEAD:hinh.mp4 > $B/hinh.mp4; python3 tools/mux.py $P --tieng
