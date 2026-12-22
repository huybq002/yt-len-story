"""Ghép các ảnh xem thử thành bảng: python3 tools/xem.py <phim> [ra.jpg] [số cột] [lọc]"""
import glob, os, subprocess, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); n = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else f'{R}/build/{n}/bang-xem.jpg'; c = int(sys.argv[3]) if len(sys.argv) > 3 else 6; k = sys.argv[4] if len(sys.argv) > 4 else ''
f = [x for x in sorted(glob.glob(f'{R}/build/{n}/xem/*.jpg')) if any(q in os.path.basename(x) for q in k.split(','))]; r = -(-len(f) // c); a = ['ffmpeg', '-v', 'error', '-y']
for x in f: a += ['-i', x]
lay = '|'.join(f'{"+".join(["w0"] * (i % c)) or 0}_{"+".join(["h0"] * (i // c)) or 0}' for i in range(len(f)))
subprocess.run(a + (['-filter_complex', ''.join(f'[{i}]' for i in range(len(f))) + f'xstack=inputs={len(f)}:layout={lay}:fill=black'] if len(f) > 1 else []) + ['-frames:v', '1', '-q:v', '3', out], check=True); print(out); print('\n'.join(os.path.basename(x) for x in f))
