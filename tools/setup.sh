#!/bin/bash
# Cài mọi thứ cần thiết (Ubuntu/Debian; máy Mac: brew install ffmpeg fluid-synth node python, rồi đặt SF2=/đường/dẫn.sf2)
cd "$(dirname "$0")/.."; S=$([ "$(id -u)" = 0 ] || echo sudo)
if command -v apt-get >/dev/null; then N=(); command -v ffmpeg >/dev/null || N+=(ffmpeg); command -v fluidsynth >/dev/null || N+=(fluidsynth); ls /usr/share/sounds/sf2/*.sf2 >/dev/null 2>&1 || N+=(fluid-soundfont-gm); [ ${#N[@]} = 0 ] || { $S apt-get update -qq; $S apt-get install -y -qq "${N[@]}"; }; fi
python3 -c 'import edge_tts,mido,numpy,scipy,soundfile' 2>/dev/null || python3 -m pip install -q edge-tts mido numpy scipy soundfile certifi || python3 -m pip install -q --break-system-packages edge-tts mido numpy scipy soundfile certifi
[ -d node_modules/three ] || npm i --silent
node -e "const{createRequire}=require('module');let ok;for(const r of [process.cwd()+'/','/'])try{createRequire(r)('playwright');ok=1}catch{};process.exit(ok?0:1)" || { npm i --no-save --silent playwright && npx playwright install --with-deps chromium; }
# giọng nhân vật: VieNeu-TTS, để riêng một môi trường (tokenizers 1.x làm hỏng VieNeu 3.9)
[ -x .venv-vieneu/bin/python ] && .venv-vieneu/bin/python -c 'import vieneu' 2>/dev/null || { python3 -m venv .venv-vieneu && .venv-vieneu/bin/pip install -q 'vieneu==3.9.0' 'tokenizers==0.22.2'; }
echo "Sẵn sàng."
