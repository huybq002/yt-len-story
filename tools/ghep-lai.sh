#!/bin/bash
# Bước ghép trên GitHub lỗi nhưng 16 máy đã vẽ xong khung: ghép lại, không vẽ lại. bash tools/ghep-lai.sh <số lần chạy Dựng phim>
cd "$(dirname "$0")/.."; set -e; [[ "$1" =~ ^[0-9]+$ ]] || { echo "Cần số của lần chạy Dựng phim"; exit 1; }
echo "{\"lan\": \"$1\", \"luc\": \"$(date +%s)\"}" > .github/ghep-lai.json
