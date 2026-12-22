"""Giọng nhân vật bằng VieNeu-TTS (chạy trên máy, không cần mạng sau lần tải đầu). audio.py tự gọi, không cần chạy tay.
.venv-vieneu/bin/python tools/vieneu_tts.py viec.json   viec.json = [{"text","voice","out","luot"?}]  luot = số lượt đọc đã chọn sẵn
.venv-vieneu/bin/python tools/vieneu_tts.py --giong     liệt kê giọng có sẵn"""
import json, re, sys
import numpy as np
from vieneu import Vieneu
v = Vieneu()
if sys.argv[1] == '--giong':
    for a, b in v.list_preset_voices(): print(b, '|', a)
    sys.exit()
for j in json.load(open(sys.argv[1])):
    n = len(re.findall(r'\w+', j['text'])); best = None
    if j.get('luot'): np.random.seed(j['luot']); best = (0, np.asarray(v.infer(j['text'], voice=j['voice'], temperature=.6), np.float32).ravel())
    for k in range(0 if best else 4):   # mô hình lấy mẫu ngẫu nhiên: bỏ bản đọc hụt hoặc ngân quá dài
        np.random.seed(k + 1); a = np.asarray(v.infer(j['text'], voice=j['voice'], temperature=.7), np.float32).ravel(); on = np.flatnonzero(np.abs(a) > .02); d = (on[-1] - on[0]) / 48000 if len(on) else 0; e = abs(np.log(max(d, .01) / (n * .27 + .15)))
        if best is None or e < best[0]: best = (e, a)
        if e < .4: break
    v.save(best[1], j['out']); print(f"  {j['voice']}: {j['text']} ({len(best[1]) / 48000:.1f}s)", flush=True)
