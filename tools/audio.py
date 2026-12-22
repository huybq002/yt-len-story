"""Lời đọc + lời thoại (edge-tts), nhạc nền tự phối, tiếng động → build/<phim>/{timeline.json,audio.wav,sub.ass}
python3 tools/audio.py <phim> [--im]     (--im: không gọi mạng, ước lượng thời lượng để xem thử hình)"""
import asyncio, hashlib, json, os, re, subprocess, sys
if os.path.exists('/root/.ccr/ca-bundle.crt'):
    import certifi; certifi.where = lambda: '/root/.ccr/ca-bundle.crt'   # máy Claude Code trên web đi qua proxy
import numpy as np
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import time; import music, sfx
name = sys.argv[1]; MUTE = '--im' in sys.argv; F = json.load(open(f'phim/{name}/phim.json')); B = f'build/{name}'; os.makedirs(B + '/vo', exist_ok=True); SR = 44100; XF = .5
HM, NM = 'vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural'
VOICES = {'ke-chuyen-nu': (HM, -12, -2), 'ke-chuyen-nam': (NM, -10, -2), 'nu': (HM, -4, 0), 'nam': (NM, -4, 0), 'be-gai': (HM, 4, 38), 'be-trai': (HM, 6, 22), 'ba-cu': (HM, -22, -26), 'ong-cu': (NM, -22, -18), 'thu-nho': (HM, 10, 60), 'thu-lon': (NM, -14, -34), 'tien': (HM, -14, 10), 'quai-vat': (NM, -20, -45), 'thanh-nien': (NM, 2, 14)}
def voice(who):
    v = F.get('narrator', 'ke-chuyen-nu') if who == 'narrator' else F['cast'][who].get('voice', 'nu'); v = {'preset': v} if isinstance(v, str) else v
    n, r, p = VOICES.get(v.get('preset', 'nu')) or (v['preset'], 0, 0); return v.get('name', n), v.get('rate', r), v.get('pitch', p)
async def tts(text, who, sem):
    import edge_tts
    n, r, p = voice(who); h = hashlib.md5(json.dumps([text, n, r, p]).encode()).hexdigest()[:14]; f = f'{B}/vo/{h}'
    if os.path.exists(f + '.json'): return h
    async with sem:
        for k in range(4):
            try:
                W = []; buf = b''
                async for m in edge_tts.Communicate(text, n, rate=f'{r:+d}%', pitch=f'{p:+d}Hz', boundary='WordBoundary').stream():
                    if m['type'] == 'audio': buf += m['data']
                    elif m['type'] == 'WordBoundary': W.append([m['offset'] / 1e7, m['duration'] / 1e7, m['text']])
                assert W and buf; open(f + '.mp3', 'wb').write(buf); json.dump(W, open(f + '.json', 'w'), ensure_ascii=False); return h
            except Exception as e:
                if k == 3: raise SystemExit(f'Không tạo được giọng cho: {text!r}: {e}')
                await asyncio.sleep(2 ** k)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
# "vo" của cảnh: một mạch lời kể, dấu | là chỗ cắt sang cú máy kế tiếp; phần rỗng = cú máy im lặng (dài theo "dur")
def groups(s):
    P = [x.strip() for x in s['vo'].split('|')]; assert len(P) == len(s['shots']), f"cảnh {s['id']}: vo có {len(P)} phần nhưng có {len(s['shots'])} cú máy"; g = []
    for k, p in enumerate(P):
        if p and g and g[-1][-1][0] == k - 1 and not s['shots'][k].get('break'): g[-1].append((k, p))
        elif p: g.append([(k, p)])
    return g
says = [x for s in F['scenes'] for x in ([('narrator', ' '.join(p for _, p in g), {}) for g in groups(s)] if 'vo' in s else [(l['who'], l['text'], l) for h in s['shots'] for l in h.get('say', [])])]
async def every(): sem = asyncio.Semaphore(6); return await asyncio.gather(*[tts(t, w, sem) for w, t, _ in says])
ids = ['im'] * len(says) if MUTE else asyncio.run(every())
nw = lambda s: len([w for w in re.split(r'[\s\-–—/]+', s) if re.search(r'\w', w)])
def pieces(text, lim):   # cắt phụ đề theo dấu câu rồi theo độ dài
    out = []
    for p in re.findall(r'[^,.;:!?…]+[,.;:!?…"”’)]*\s*', text) or [text]:
        w = p.split(); n = max(1, -(-len(p.strip()) // lim)); k = -(-len(w) // n)
        q = [' '.join(w[i:i + k]) for i in range(0, len(w), k)]
        if out and len(out[-1]) + len(q[0]) + 1 <= lim * .72 and not re.search(r'[.!?…]["”’)]*$', out[-1]): out[-1] += ' ' + q.pop(0)
        out += q
    return [x for x in out if x]
R24 = lambda x: round(x * 12) / 12
def clip(text, i):
    if MUTE: n = nw(text); a = None; W = [[k * .3, .28, w] for k, w in enumerate(re.findall(r'[\w]+', text))]; env = [round(abs(np.sin(k * .9)), 2) for k in range(int(n * .3 * 24) + 1)]
    else:
        a = load(f'{B}/vo/{ids[i]}.mp3'); W = json.load(open(f'{B}/vo/{ids[i]}.json')); a = a / (np.sqrt((a[np.abs(a) > .02] ** 2).mean()) + 1e-6) * .12
        e = np.sqrt(np.maximum(0, uniform_filter1d(a ** 2, int(.05 * SR)))); env = [round(float(min(1, x / .2)), 2) for x in e[::SR // 24]]
    return a, W, env
def subtitle(text, W, at, who):   # canh từng mảnh phụ đề theo mốc từ
    k = 0; cum = np.cumsum([0] + [max(1, nw(w[2])) for w in W])
    for p in pieces(text, 25 if port else 42):
        n = nw(p); a0 = min(len(W) - 1, int(np.searchsorted(cum, k, 'right')) - 1); a1 = min(len(W) - 1, max(a0, int(np.searchsorted(cum, k + n, 'left')) - 1)); subs.append([at + W[a0][0] - .06, at + W[a1][0] + W[a1][1] + .3, p, who]); k += n
t = 0; scenes = []; voices = []; subs = []; i = 0; port = F.get('format', '9:16') != '16:9'
for si, s in enumerate(F['scenes']):
    c = 0; shots = []; lines = []
    if 'vo' in s:
        S = s['shots']; T0 = [None] * len(S); T1 = [None] * len(S); gs = {g[0][0]: g for g in groups(s)}; k = 0
        while k < len(S):
            T0[k] = c
            if k not in gs: c = R24(c + S[k].get('dur', 1.6)); T1[k] = c; k += 1; continue
            g = gs[k]; c += S[k].get('pre', .5 if k == 0 else .3); text = ' '.join(p for _, p in g); a, W, env = clip(text, i); i += 1
            if a is not None: voices.append((t + c, a))
            end = W[-1][0] + W[-1][1]; lines.append({'who': 'narrator', 't0': c, 't1': c + end, 'env': []}); subtitle(text, W, t + c, 'narrator'); cum = np.cumsum([0] + [max(1, nw(w[2])) for w in W]); q = 0
            for j, (m, p) in enumerate(g):   # cắt hình ngay trước từ đầu tiên của phần kế
                q += nw(p)
                if j < len(g) - 1: x = W[min(len(W) - 1, int(np.searchsorted(cum, q, 'right')) - 1)][0]; T1[m] = R24(c + x - .1); T0[m + 1] = T1[m]
            m = g[-1][0]; c = R24(max(c + end + S[m].get('post', .5), T0[m] + S[m].get('dur', 1.2))); T1[m] = c; k = m + 1
        shots = [{'t0': a, 't1': b} for a, b in zip(T0, T1)]
    for hi, h in enumerate(s['shots'] if 'vo' not in s else []):
        t0 = c; c += h.get('pre', .55 if hi == 0 else .2)
        for l in h.get('say', []):
            who = l['who']; c += l.get('wait', 0)
            a, W, env = clip(l['text'], i)
            end = W[-1][0] + W[-1][1]; i += 1
            if a is not None: voices.append((t + c, a * l.get('gain', 1)))
            lines.append({'who': who, 't0': c, 't1': c + end, 'env': env, **({'mood': l['mood']} if 'mood' in l else {})})
            subtitle(l['text'], W, t + c, who)
            c += end + l.get('gap', .32)
        c = max(c + h.get('post', .3), t0 + h.get('dur', 1.2)); c = R24(c); shots.append({'t0': t0, 't1': c})
    last = si == len(F['scenes']) - 1
    if last: c = R24(c + F.get('outro', 2.6)); shots[-1]['t1'] = c
    xf = 0 if last or F['scenes'][si + 1].get('transition') == 'cut' else XF
    if xf: shots[-1]['t1'] = c + xf
    scenes.append({'id': s['id'], 'start': t, 'dur': c + xf, 'xf': xf, 'shots': shots, 'lines': lines}); t += c
total = t; N = int(total * SR)
for a, b in zip(subs, subs[1:]): a[1] = min(a[1], b[0]) if b[0] > a[0] else a[1]
json.dump({'total': total, 'scenes': scenes}, open(B + '/timeline.json', 'w'), ensure_ascii=False)
print(f'{len(scenes)} cảnh, {sum(len(s["shots"]) for s in scenes)} cú máy, {total:.1f} giây')
# ---------- phụ đề
tc = lambda s: '%d:%02d:%05.2f' % (s // 3600, s // 60 % 60, s % 60); PW, PH = {'9:16': (1080, 1920), '16:9': (1920, 1080), '1:1': (1080, 1080), '4:5': (1080, 1350)}[F.get('format', '9:16')]; z = 1 if port else .8
bgr = lambda h: '&H00' + h[5:7] + h[3:5] + h[1:3]; esc = lambda x: x.replace('{', '(').replace('}', ')').replace('\n', '\\N')
sty = lambda n, f, s, c, al, mv, ol: f'Style: {n},{f},{int(s * z)},{c},&H00182038,&H80000000,0,0,1,{ol},3,{al},{80},{80},{int(mv)},0\n'
A = f'[Script Info]\nPlayResX: {PW}\nPlayResY: {PH}\nWrapStyle: 0\nScaledBorderAndShadow: yes\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Spacing\n'
mv = PH * (.215 if PH > PW else .07); A += sty('narrator', 'EB Garamond SemiBold', 82, '&H00F2FAFF', 2, mv, 4); PAL = ['#ffe08a', '#a8e6ff', '#ffb8c4', '#c4f0a8', '#e0c4ff', '#ffc896']
for k, (w, d) in enumerate(F['cast'].items()): A += sty(w, 'EB Garamond SemiBold', 82, bgr(d.get('subColor', PAL[k % 6])), 2, mv, 4)
A += sty('Title', 'EB Garamond SemiBold', 118, '&H00F2FAFF', 8, PH * .13, 5) + sty('Tag', 'EB Garamond Medium', 52, '&H00FFFFFF', 7, PH * .058, 2.5) + sty('End', 'EB Garamond SemiBold', 104, '&H00C8ECFF', 8, PH * .16, 4) + '[Events]\nFormat: Layer, Start, End, Style, Text\n'
te = min(3.2, total * .2); fin = F.get('ending'); hv = total - F.get('outro', 2.6) - .2
A += f'Dialogue: 0,{tc(.15)},{tc(te)},Title,{{\\fad(350,450)}}{esc(F["title"])}\n' + (f'Dialogue: 0,{tc(te + .2)},{tc(hv)},Tag,{{\\fad(500,400)}}{esc(F["title"].replace(chr(10), " "))}\n' if F.get('tag', True) else '') + (f'Dialogue: 0,{tc(hv)},{tc(total)},End,{{\\fad(600,300)}}{esc(fin)}\n' if fin else '')
for a, b, x, w in subs: A += f'Dialogue: 1,{tc(max(0, a))},{tc(b)},{w},{{\\fad(110,110)}}{esc(x)}\n'
open(B + '/sub.ass', 'w').write(A)
if MUTE: raise SystemExit
# ---------- trộn âm
mu = music.score(F, scenes, total, SR, B); fx = sfx.track(F, scenes, total, SR); v = np.zeros(N)
for s, a in voices: k = int(s * SR); a = a[:max(0, N - k)]; v[k:k + len(a)] += a
hp = lambda x, f, k=2: sosfilt(butter(k, f, 'high', fs=SR, output='sos'), x, axis=0); bp = lambda x, a, b: sosfilt(butter(1, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
v = hp(v, 95); v = v - .35 * bp(v, 180, 420) + .55 * bp(v, 2200, 5200) + 1.0 * hp(v, 5500); pk = np.abs(v).max() or 1; v /= pk; v = np.tanh(v * 1.5) / np.tanh(1.5)   # bớt ù, thêm độ rõ và hơi
mu = mu + 1.1 * hp(mu, 2500) + .8 * hp(mu, 6000)
gn = np.ones(N)   # musicGain theo cảnh/cú máy; hush = nhạc nín hẳn
for s, x in zip(F['scenes'], scenes):
    for h, q in zip(s['shots'], x['shots']): gn[int((x['start'] + q['t0']) * SR):int((x['start'] + q['t1']) * SR)] = 0 if h.get('hush') else h.get('musicGain', s.get('musicGain', 1))
gn = uniform_filter1d(uniform_filter1d(gn, int(.5 * SR)), int(.35 * SR))
duck = 1 - .45 * np.clip(uniform_filter1d(np.abs(v), int(.35 * SR)) / .06, 0, 1); ir = np.random.default_rng(1).normal(size=int(.9 * SR)) * np.exp(-np.arange(int(.9 * SR)) / SR * 6); wet = fftconvolve(bp(v, 500, 7000), ir)[:N]; wet /= np.abs(wet).max() or 1
g = F.get('mix', {}); mix = (v * .9 + wet * .035)[:, None] + mu * .1 * g.get('music', 1) * (duck * gn)[:, None] + fx * .55 * g.get('sfx', 1); k = int(1.5 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.3
import soundfile as sf
sf.write(B + '/mix.wav', mix / np.abs(mix).max() * .9, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', B + '/mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', B + '/audio.wav'], check=True)
