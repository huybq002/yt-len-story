"""Nhạc nền tự sáng tác theo tâm trạng (MIDI → fluidsynth). Không dùng bản ghi có bản quyền."""
import glob, os, subprocess, numpy as np
MA, MI, PE, PM = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10], [0, 2, 4, 7, 9], [0, 3, 5, 7, 10]
# thang âm, chủ âm, nhịp/phút, vòng hợp âm (bậc), kiểu đệm, nhạc cụ (đệm, nền, giai điệu, giai điệu 2), bộ gõ
MOODS = {
 'am-ap': (MA, 60, 76, [0, 4, 5, 3, 0, 3, 4, 0], 'arp', (0, 48, 73, 46), 0), 'vui': (MA, 62, 112, [0, 3, 4, 0, 5, 3, 4, 0], 'pluck', (45, 48, 75, 13), 1), 'buon': (MI, 57, 62, [0, 5, 2, 6, 0, 3, 4, 0], 'arp', (0, 49, 71, 42), 0),
 'hoi-hop': (MI, 50, 92, [0, 0, 5, 0, 3, 0, 4, 4], 'ost', (45, 44, 70, 48), 2), 'phep-thuat': (MA, 65, 80, [0, 2, 3, 3, 5, 2, 3, 4], 'arp', (10, 52, 73, 9), 0), 'phieu-luu': (MA, 62, 116, [0, 4, 5, 3, 0, 4, 3, 0], 'ost', (48, 60, 56, 61), 3),
 'ru-ngu': (MA, 65, 66, [0, 3, 0, 4, 0, 3, 4, 0], 'waltz', (10, 49, 11, 73), 0), 'dan-gian': (PE, 62, 84, [0, 3, 0, 4, 0, 1, 4, 0], 'pluck', (107, 49, 77, 107), 0), 'tet': (PE, 64, 118, [0, 0, 3, 4, 0, 3, 4, 0], 'pluck', (107, 48, 72, 105), 3), 'hung-trang': (MI, 55, 90, [0, 5, 2, 6, 0, 5, 6, 0], 'ost', (48, 61, 60, 56), 3), 'bi-an': (PM, 57, 70, [0, 0, 3, 0, 1, 1, 4, 0], 'arp', (11, 50, 79, 46), 0), 'hai-huoc': (MA, 60, 126, [0, 0, 3, 0, 4, 4, 0, 0], 'pluck', (45, 45, 70, 58), 1),
 'giang-sinh': (MA, 58, 84, None, 'waltz', (10, 49, 11, 52), 0) }
SILENT = 'G4 1.5 A4 .5 G4 1|E4 3|G4 1.5 A4 .5 G4 1|E4 3|D5 2 D5 1|B4 3|C5 2 C5 1|G4 3|A4 2 A4 1|C5 1.5 B4 .5 A4 1|G4 1.5 A4 .5 G4 1|E4 3|A4 2 A4 1|C5 1.5 B4 .5 A4 1|G4 1.5 A4 .5 G4 1|E4 3|D5 2 D5 1|F5 1.5 D5 .5 B4 1|C5 3|E5 3|C5 1 G4 1 E4 1|G4 1.5 F4 .5 D4 1|C4 3|C4 3'.split('|')
SCH = [dict(C=0, G=4, F=3)[c] for c in 'C C C C G G C C F F C C F F C C G G C C C G C C'.split()]
def sf2():
    for f in [os.environ.get('SF2', ''), '/usr/share/sounds/sf2/FluidR3_GM.sf2', *glob.glob('/usr/share/sounds/sf2/*.sf2'), *glob.glob('/usr/share/soundfonts/*.sf2'), *glob.glob('/opt/homebrew/share/**/*.sf2', recursive=True), *glob.glob('tools/*.sf2')]:
        if f and os.path.exists(f): return f
    raise SystemExit('Thiếu SoundFont .sf2: cài fluid-soundfont-gm hoặc đặt biến SF2=/đường/dẫn.sf2')
def compose(mood, dur, seed, out, SR):
    from mido import Message, MetaMessage, MidiFile, MidiTrack
    sc, root, bpm, prog, style, ins, drum = MOODS[mood]; r = np.random.default_rng(seed); ev = []; silent = prog is None; prog = prog or SCH; bar = 3 if style == 'waltz' else 4; nb = max(2, round(dur * bpm / 60 / bar)); bpm = 60 * nb * bar / dur; L = len(sc)
    note = lambda c, n, s, d, v: (ev.append((s, 1, c, int(n), int(np.clip(v, 1, 120)))), ev.append((s + d, 0, c, int(n), 0)))
    deg = lambda d: root + 12 * (d // L) + sc[d % L]
    def chord(d):
        if L == 5: b = sc[d % 5]; return [root + b, root + b + 7, root + b + 12]
        return [deg(d), deg(d + 2), deg(d + 4)]
    # mô-típ 2 ô nhịp, phát triển kiểu A A' B A
    rh = {3: [[2, 1], [1.5, .5, 1], [3], [1, 1, 1]], 4: [[1, 1, 2], [1.5, .5, 1, 1], [2, 1, 1], [1, .5, .5, 2], [3, 1]]}[bar]; mot = {k: [(x := rh[r.integers(len(rh))], [int(r.integers(-1, 3)) for _ in x]) for _ in range(2)] for k in 'AB'}; pos = L if L == 7 else 5
    for b in range(nb):
        d = (0 if silent and (b < 2 or (b - 2) % 26 > 23) else prog[(b - 2) % 26] if silent else prog[b % len(prog)]) if b < nb - 1 else 0; C = chord(d); s = b * bar; grow = min(1, b / max(1, nb - 1)); h = lambda: r.uniform(-4, 4); lo = [c - 12 for c in C]
        if style == 'arp':
            for k, n in enumerate([lo[0], lo[2], C[0], C[1], C[2], C[1], C[0], lo[2]]): note(0, n, s + k * .5 + r.uniform(0, .02), 1.3, 46 + 8 * (k == 0) + 8 * grow + h())
        elif style == 'waltz':
            for k, n in enumerate([lo[0], C[0], C[2], C[1] + 12, C[2], C[0]]): note(0, n + (12 if ins[0] == 10 else 0), s + k * .5, 1.2, 44 + 8 * (k == 0) + h())
        elif style == 'pluck':
            note(0, lo[0], s, .7, 66); note(0, lo[-1], s + 2, .7, 58)
            for k in (1, 3): [note(0, n, s + k, .4, 46 + h()) for n in C]
            if b % 2: note(0, C[0] + 12, s + 3.5, .4, 44)
        else:
            for k in range(8): note(0, [lo[0], lo[0], lo[-1], lo[0], C[0], lo[0], lo[-1], lo[0]][k], s + k * .5, .42, 50 + 14 * (k % 4 == 0) + 10 * grow + h())
        for n in C + [lo[0] - (12 if lo[0] > 43 else 0)]: note(1, n, s, bar * 1.02, 34 + 14 * grow)
        if silent and b >= 2 and b < nb - 1 and (b - 2) % 26 < len(SILENT):
            q = SILENT[(b - 2) % 26].split(); k = 0
            for n, dd in zip(q[::2], q[1::2]): note(2, root + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + 12 * (int(n[1]) - 4) + 12, s + k, float(dd), 58 + h()), (note(3, root + {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + 12 * (int(n[1]) - 4), s + k, float(dd) * 1.02, 30 + 40 * grow) if b > nb * .4 else 0); k += float(dd)
        elif not silent and (b >= 2 or nb < 6):
            ph = (b // 2) % 4; X = mot['B' if ph == 2 else 'A'][b % 2]; k = 0; base = d + (L if d < 4 else 0); end = b == nb - 1 or b % 8 == 7
            if end: note(2, deg(prog[b % len(prog)] if b < nb - 1 else L), s, bar * .9, 60)
            elif not (ph == 1 and r.random() < .25):
                for dd, st in zip(*X):
                    tgt = base + (0 if k == 0 else st) + (2 if ph == 2 else 0); near = [tgt - L, tgt, tgt + L]; tgt = min(near, key=lambda q: abs(q - pos)); pos = int(np.clip(tgt, 2, 2 * L)); note(2, deg(pos), s + k, dd * .92, 56 + 12 * grow + h())
                    if b >= nb // 2: note(3, deg(pos) + (12 if ins[3] in (9, 13, 46) else 0), s + k, dd * .9, 34 + 12 * grow)
                    k += dd
        if drum and b < nb - 1:
            for k, n, v in {1: [(0, 36, 40), (1, 42, 30), (2, 37, 34), (3, 42, 30), (3.5, 42, 24)], 2: [(0, 41, 50), (1.5, 41, 34), (3, 43, 40)], 3: [(0, 36, 56), (1, 54, 30), (2, 41, 44), (2.5, 41, 36), (3, 54, 34)]}[drum]: note(9, n, s + k, .3, v + 8 * grow)
    mf = MidiFile(ticks_per_beat=480); tr = MidiTrack(); mf.tracks.append(tr); tr.append(MetaMessage('set_tempo', tempo=int(6e7 / bpm)))
    for c, p, v, pan in [(0, ins[0], 90, 52), (1, ins[1], 66, 70), (2, ins[2], 82, 64), (3, ins[3], 60, 82)]: tr += [Message('program_change', channel=c, program=p), Message('control_change', channel=c, control=7, value=v), Message('control_change', channel=c, control=10, value=pan), Message('control_change', channel=c, control=91, value=85)]
    last = 0
    for e in sorted(ev, key=lambda e: (e[0], e[1])): T = max(0, int(e[0] * 480)); tr.append(Message('note_on' if e[1] else 'note_off', channel=e[2], note=e[3], velocity=e[4], time=max(0, T - last))); last = max(last, T)
    mf.save(out + '.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.8', '-r', str(SR), '-o', 'synth.reverb.room-size=.75', '-o', 'synth.reverb.level=.6', '-F', out + '.wav', sf2(), out + '.mid'], check=True, stdout=subprocess.DEVNULL)
    import soundfile as sf; return sf.read(out + '.wav')[0]
def score(F, scenes, total, SR, B):
    from scipy.ndimage import uniform_filter1d
    N = int(total * SR); mu = np.zeros((N, 2)); g = []; cur = F.get('music', 'am-ap')
    for s, t in zip(F['scenes'], scenes):   # các cảnh liền nhau cùng nhạc thì gộp
        cur = s.get('music', cur)
        if g and g[-1][0] == cur: continue
        g.append((cur, t['start']))
    for k, (m, a) in enumerate(g):
        if m in ('khong', None): continue
        b = g[k + 1][1] if k + 1 < len(g) else total; d = b - a + (1 if k + 1 < len(g) else 0)
        if isinstance(m, dict) or m not in MOODS: # tệp nhạc riêng: {"file": "phim/<phim>/nhac.mp3"}
            f = m['file'] if isinstance(m, dict) else m; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-stream_loop', '-1', '-i', f, '-t', str(d), '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
        else: x = compose(m, d, F.get('musicSeed', 3) + k * 7, f'{B}/music{k}', SR)
        n = min(len(x), int(d * SR), N - int(a * SR)); x = x[:n].copy(); lv = np.sqrt(uniform_filter1d((x ** 2).mean(1), int(4 * SR)) + 1e-9); x /= (lv / np.median(lv))[:, None] ** .6; x /= np.sqrt((x ** 2).mean()) + 1e-9
        e = min(int(SR), n // 3); 
        if k: x[:e] *= np.linspace(0, 1, e)[:, None]
        if k + 1 < len(g): x[-e:] *= np.linspace(1, 0, e)[:, None]
        i = int(a * SR); mu[i:i + n] += x
    return mu
