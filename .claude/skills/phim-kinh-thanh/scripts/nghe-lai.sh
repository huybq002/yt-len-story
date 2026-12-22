#!/bin/bash
# Máy chép lại lời thoại nhân vật rồi so với kịch bản. Dùng: nghe-lai.sh <phim> (sau tools/audio.py hoặc dung-phim.sh)
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../../../.."; V=${ASR_VENV:-.venv-nghe}
[ -x "$V/bin/python" ] && "$V/bin/python" -c 'import faster_whisper' 2>/dev/null || { python3 -m venv "$V" && "$V/bin/pip" install -q faster-whisper; } || exit 1
exec "$V/bin/python" "$D/nghe_lai.py" "$@"
