"""Ghép khung hình + phụ đề + âm thanh → phim/<phim>/<phim>.mp4, rồi tự kiểm tra chất lượng. python3 tools/mux.py <phim>
--hinh: chỉ ghép hình → build/<phim>/hinh.mp4 (GitHub dùng) · --tieng: lấy hinh.mp4 đó ghép tiếng, không nén lại hình"""
import json, math, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); n = sys.argv[1]; B = f'build/{n}'; T = json.load(open(B + '/timeline.json')); S = T['scenes']; F = json.load(open(f'phim/{n}/phim.json')); out = f'phim/{n}/{n}.mp4'
W, H = {'9:16': (1080, 1920), '16:9': (1920, 1080), '1:1': (1080, 1080), '4:5': (1080, 1350)}[F.get('format', '9:16')]
a = ['ffmpeg', '-v', 'error', '-y']; f = []; hinh = '--hinh' in sys.argv; tieng = '--tieng' in sys.argv
FPS = 30; moc = lambda x: math.floor(x * FPS + .5 + 1e-6)   # mốc khung tính trên cả phim, y hệt tools/render.mjs
for i, s in enumerate([] if tieng else S):
    k = moc(s['start'] + s['dur']) - moc(s['start']); d = f"{B}/frames/{s['id']}"; m = [q for q in range(k) if not os.path.exists(f'{d}/{q:05d}.jpg')]
    if m: sys.exit(f"Cảnh {s['id']} thiếu {len(m)}/{k} khung: chạy lại tools/dung-phim.sh {n}")
    a += ['-framerate', str(FPS), '-i', d + '/%05d.jpg']; f.append(f'[{i}]trim=end_frame={k},fps={FPS},format=yuv420p,setsar=1,settb=1/{FPS},setpts=N[v{i}]')
p = 'v0'
for i in range(1, len(S)):
    f.append(f"[{p}][v{i}]xfade=transition=fade:duration={(moc(S[i-1]['start'] + S[i-1]['dur']) - moc(S[i]['start'])) / FPS:.5f}:offset={moc(S[i]['start']) / FPS:.5f}[x{i}]" if S[i - 1]['xf'] else f'[{p}][v{i}]concat=n=2:v=1,settb=1/{FPS},setpts=N[x{i}]'); p = f'x{i}'
f.append(f"[{p}]scale={W}:{H}:flags=lanczos,hqdn3d=2:2:4:4,fade=in:0:8,fade=out:st={T['total'] - .8:.2f}:d=0.8" + (f",subtitles={B}/sub.ass:fontsdir=node_modules/@expo-google-fonts/eb-garamond" if F.get('chu') else '') + '[o]')   # mặc định không in chữ lên hình; "chu": true để có tên phim + phụ đề
X = ['-map', '[o]', '-c:v', 'libx264', '-crf', '21', '-maxrate', os.environ.get('MAXRATE', '8M'), '-bufsize', '16M', '-preset', 'medium', '-pix_fmt', 'yuv420p']; A = ['-c:a', 'aac', '-b:a', '256k']; Z = ['-movflags', '+faststart', '-t', str(T['total'])]
if hinh:
    crf = 21.; toi_da = 88e6   # GitHub chỉ nhận tệp < 100 MB (còn phải thêm tiếng ~6 MB): nặng quá thì nén lại từ khung, CRF +3,3 thì nhẹ đi một nửa (đo ở phim dang-chua)
    for lan in range(4):
        X[X.index('-crf') + 1] = f'{crf:.2f}'; subprocess.run(a + ['-filter_complex', ';'.join(f)] + X + Z + [B + '/hinh.mp4'], check=True); nang = os.path.getsize(B + '/hinh.mp4'); print(f'CRF {crf:.2f}: {nang / 1e6:.0f} MB', flush=True)
        if nang <= toi_da: break
        crf += max(.5, 3.5 * math.log2(nang / toi_da) + .2); X[X.index('-preset') + 1] = 'slow'
    else: sys.exit('Hình vẫn quá nặng sau 4 lần nén')
    print(B + '/hinh.mp4', os.path.getsize(B + '/hinh.mp4') // 10**6, 'MB'); sys.exit()
if tieng: subprocess.run(a + ['-i', B + '/hinh.mp4', '-i', B + '/audio.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy'] + A + Z + [out], check=True)
else: subprocess.run(a + ['-i', B + '/audio.wav', '-filter_complex', ';'.join(f)] + X + ['-map', f'{len(S)}:a'] + A + Z + [out], check=True)
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out, '-vf', 'scale=270:-2,blackdetect=d=.4:pix_th=.06,freezedetect=n=-60dB:d=1', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout); mb = os.path.getsize(out) / 1e6; L = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); P = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
bad = re.findall(r'black_start.*|freeze_start.*', r); print(f'{out}: {W}x{H}, {d:.1f} giây (dự kiến {T["total"]:.1f}), {mb:.0f} MB, {L[-1]} LUFS, đỉnh {P[-1]} dBFS'); print('Đen/đứng hình:', bad or 'không'); float(P[-1]) > -.5 and print('⚠️  Đỉnh âm thanh quá cao, có thể rè khi phát'); mb > 95 and print('⚠️  Vượt giới hạn 100 MB của GitHub: chạy lại với MAXRATE=5M')
# hình nhảy một khung mà không phải chỗ cắt cú máy = lỗi (vd hai máy dựng tính khác nhau ở chỗ nối khúc)
y = [float(v) for v in re.findall(r'YAVG=([\d.]+)', subprocess.run(['ffmpeg', '-v', 'error', '-i', out, '-vf', 'scale=270:-2,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-', '-an', '-f', 'null', '-'], capture_output=True, text=True).stdout)]
fr = len(y) / d; cat = [(s['start'] + h['t0']) * fr for s in S for h in s['shots']]; nhay = [f'{(i + 1) / fr:.2f}' for i in range(3, len(y) - 3) if y[i] > 4 and y[i] > 4 * max(y[i - 2], y[i + 2]) and not any(abs(i + 1 - c) < 2.5 for c in cat)]
print('Hình nhảy ngoài chỗ cắt cảnh:', ('⚠️  giây ' + ', '.join(nhay)) if nhay else 'không')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-vf', f'fps=20/{d:.3f},scale=270:-2,tile={"10x2" if H > W else "5x4"}', '-frames:v', '1', B + '/bang-phim.jpg'])
print('Bảng hình cuối:', B + '/bang-phim.jpg')
sys.path.insert(0, 'tools'); import duyet; open(B + '/xong.txt', 'w').write(duyet.ban(n))   # tools/buoc.py biết bản này đã dựng
