"""Bỏ khung hình của những cảnh đã đổi (cảnh nào không đổi thì giữ lại, khỏi dựng lại)."""
import glob, hashlib, json, os, shutil, sys
n, w = sys.argv[1:3]; B = f'build/{n}'; F = json.load(open(f'phim/{n}/phim.json')); T = {s['id']: s for s in json.load(open(B + '/timeline.json'))['scenes']}; E = ''.join(open(f).read() for f in sorted(glob.glob('engine/*.js'))); keep = 0
for s in F['scenes']:
    who = {a['who'] for a in s.get('actors', [])}; t = {k: v for k, v in T[s['id']].items() if k not in ('start', 'xf')}; h = hashlib.md5(json.dumps([E, w, F.get('format'), s, {k: {a: b for a, b in v.items() if a != 'voice'} for k, v in F['cast'].items() if k in who}, t], sort_keys=True).encode()).hexdigest(); d = f"{B}/frames/{s['id']}"; m = d + '.ban'
    if os.path.exists(m) and open(m).read() == h: keep += 1; continue
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d); open(m, 'w').write(h)
print(f'Cần dựng {len(F["scenes"]) - keep}/{len(F["scenes"])} cảnh')
