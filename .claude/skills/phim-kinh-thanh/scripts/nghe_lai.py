"""So lời thoại VieNeu với bản máy chép lại. python nghe_lai.py <phim> [id-cảnh ...] [--tat-ca] (--tat-ca: cả người kể). LUONG=số luồng CPU, ASR=cỡ mô hình"""
import sys, os, re, json, subprocess, difflib, unicodedata
import numpy as np
from faster_whisper import WhisperModel
ten = sys.argv[1]; tat = '--tat-ca' in sys.argv; chon = [a for a in sys.argv[2:] if not a.startswith('--')]
B = f'build/{ten}'; P = f'phim/{ten}/phim.json'
for f in (P, f'{B}/timeline.json', f'{B}/audio.wav'):
    if not os.path.exists(f): sys.exit(f'Thiếu {f}. Chạy trước: python3 tools/audio.py {ten}')
if os.path.getmtime(P) > os.path.getmtime(f'{B}/timeline.json'): print('⚠️  phim.json mới hơn bản tiếng: chạy lại python3 tools/audio.py', ten)
def loi(vo):
    """[(người nói, lời)] theo đúng thứ tự; gộp phần liền nhau cùng người, như tools/audio.py"""
    out = []
    for p in vo.split('|'):
        who = 'narrator'
        for q in re.split(r'(\[[^\]]+\])', p):
            if re.fullmatch(r'\[[^\]]+\]', q): who = 'narrator' if q == '[ke]' else '+'.join(w.strip() for w in q[1:-1].split('+')); continue
            if not q.strip(): continue
            if out and out[-1][0] == who: out[-1][1] += ' ' + q.strip()
            else: out.append([who, q.strip()])
    return out
def gon(s): return re.sub(r'[^\w ]', '', unicodedata.normalize('NFC', s).lower().replace('-', ' '))
M = WhisperModel(os.environ.get('ASR', 'medium'), device='cpu', compute_type='int8', cpu_threads=int(os.environ.get('LUONG', 4)))
T = json.load(open(f'{B}/timeline.json')); F = json.load(open(P)); n = xau = 0
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{B}/audio.wav', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
vo = {s['id']: s.get('vo', '') for s in F['scenes']}
for s in T['scenes']:
    if chon and s['id'] not in chon: continue
    L, K = s['lines'], loi(vo.get(s['id'], '')); t0 = s['start']
    khop = [l['who'] for l in L] == [w for k, _ in K for w in k.split('+')]  # đồng thanh: mỗi người một dòng, chỉ nghe một lần
    if L and not khop: print(f"⚠️  {s['id']}: không ghép được lời với tiếng, bỏ qua"); xau += 1; continue
    i = 0
    for who, chu in K:
        l = L[i]; i += who.count('+') + 1
        if who == 'narrator' and not tat: continue
        a = x[max(0, int((t0 + l['t0'] - .15) * 16000)):int((t0 + l['t1'] + .25) * 16000)]
        r = ' '.join(q.text.strip() for q in M.transcribe(a, language='vi', beam_size=3)[0]); d = difflib.SequenceMatcher(None, gon(chu), gon(r)).ratio(); n += 1; xau += d < .85
        A, C = gon(chu).split(), gon(r).split(); lech = [f"{' '.join(A[i:j]) or '∅'} → {' '.join(C[k:m]) or '∅'}" for o, i, j, k, m in difflib.SequenceMatcher(None, A, C).get_opcodes() if o != 'equal']
        print(f"{'NGHỜ' if d < .85 else 'ổn  '} {d:.2f} {s['id']} [{who}] {chu}\n          máy nghe: {r}" + (f"\n          lệch: {' · '.join(lech)}" if lech else ''), flush=True)
print(f'{n} câu, {xau} câu cần xem lại')
if not chon:   # dấu cho tools/buoc.py: lời và giọng này đã được nghe lại
    import hashlib; h = ' '.join(s.get('vo', '') for s in F['scenes']) + json.dumps({k: v.get('voice') for k, v in F['cast'].items()}, ensure_ascii=False); open(f'{B}/nghe.txt', 'w').write(hashlib.md5(h.encode()).hexdigest() + f'\n{n} câu, {xau} nghi ngờ\n')
sys.exit(0)
