"""Tiếng động tổng hợp bằng numpy: tiếng một lần (sfx trong cú máy), tiếng nền theo bối cảnh, tiếng bước chân tự động."""
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
SR = 44100; rng = np.random.default_rng(5); T = lambda d: np.arange(int(d * SR)) / SR; dec = lambda q, k: np.exp(-q * k)
def noise(d, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.normal(size=int(d * SR)))
def fade(x, a=.4, r=.4): n = len(x); a, r = min(n // 2, int(a * SR)), min(n // 2, int(r * SR)); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[n - r:] *= np.linspace(1, 0, r); return x
sweep = lambda q, f0, f1, k=1: np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (q / q[-1]) ** k) / SR)
def seq(parts):   # [(giây, sóng, gain)]
    n = max(int(s * SR) + len(a) for s, a, _ in parts); o = np.zeros(n)
    for s, a, g in parts: i = int(s * SR); o[i:i + len(a)] += a * g
    return o
def bellt(f, d=1.6, k=3.2): q = T(d); return (np.sin(2 * np.pi * f * q) + .4 * np.sin(2 * np.pi * f * 2.76 * q) * dec(q, 5) + .2 * np.sin(2 * np.pi * f * 5.4 * q) * dec(q, 9)) * dec(q, k)
kn = lambda: (lambda q: (np.sin(2 * np.pi * 145 * q) * dec(q, 34) + .5 * np.sin(2 * np.pi * 310 * q) * dec(q, 50)) * .8 + noise(.22, 300, 1500)[:len(q)] * dec(q, 90) * .5)(T(.22))
mid = lambda n: 440 * 2 ** ((n - 69) / 12)
ONE = {
 'knock': (lambda: seq([(x, kn(), 1) for x in (0, .33, .66)]), .55), 'thunder': (lambda: fade(seq([(0, noise(3.2, 30, 220) * dec(T(3.2), 1.1), 4), (0, noise(.4, 200, 2500) * dec(T(.4), 9), 1)]), .01, .8), .5), 'whoosh': (lambda: noise(.6, 400, 3500) * np.sin(np.pi * T(.6) / .6) ** 2, .35),
 'pop': (lambda: sweep(T(.09), 300, 900) * dec(T(.09), 30), .5), 'boing': (lambda: np.sin(2 * np.pi * np.cumsum(180 + 90 * np.sin(2 * np.pi * 9 * T(.7)) * dec(T(.7), 3)) / SR) * dec(T(.7), 4.5), .35), 'splash': (lambda: noise(.9, 500, 6000) * dec(T(.9), 5), .4), 'thud': (lambda: np.sin(2 * np.pi * 70 * T(.35)) * dec(T(.35), 13) + noise(.35, 60, 400) * dec(T(.35), 20), .7),
 'bell': (lambda: seq([(0, bellt(880), 1), (.6, bellt(880), .8)]), .22), 'big-bell': (lambda: bellt(220, 3.5, 1.3), .4), 'shimmer': (lambda: seq([(k * .07, np.sin(2 * np.pi * mid(82 + [0, 4, 7, 11, 12, 16, 19, 24][k % 8] + 12 * (k > 7)) * T(1.4)) * dec(T(1.4), 3.4), 1 - k / 26) for k in range(14)]), .06), 'magic': (lambda: seq([(k * .045, np.sin(2 * np.pi * mid(72 + k * 2.4) * T(.9)) * dec(T(.9), 5), .8) for k in range(16)]), .07),
 'creak': (lambda: np.sign(np.sin(2 * np.pi * np.cumsum(38 + 30 * np.sin(T(1.1) * 4.5)) / SR)) * np.sin(np.pi * T(1.1) / 1.1) * .3 + noise(1.1, 500, 1300) * .1, .3), 'door-slam': (lambda: seq([(0, kn(), 1.4), (.02, noise(.4, 50, 500) * dec(T(.4), 12), 1.2)]), .6), 'heartbeat': (lambda: seq([(x, np.sin(2 * np.pi * 52 * T(.22)) * dec(T(.22), 16), g) for x, g in ((0, 1), (.24, .7), (.95, 1), (1.19, .7), (1.9, 1), (2.14, .7))]), .8), 'crash': (lambda: seq([(0, noise(1, 300, 9000) * dec(T(1), 5), 1)] + [(rng.uniform(0, .5), bellt(rng.uniform(1500, 4000), .3, 18), .3) for _ in range(8)]), .4),
 'chop': (lambda: seq([(x, kn() * .8 + noise(.22, 800, 4000)[:len(T(.22))] * dec(T(.22), 40), 1) for x in (0, .75, 1.5)]), .5), 'clap': (lambda: seq([(k * .19 + rng.uniform(0, .03), noise(.07, 900, 4500) * dec(T(.07), 50), rng.uniform(.6, 1)) for k in range(14)]), .4), 'chirp': (lambda: seq([(k * .16, sweep(T(.1), 2600 + 500 * (k % 2), 3900) * np.sin(np.pi * T(.1) / .1), 1) for k in range(5)]), .14), 'rooster': (lambda: seq([(0, buzz(520, 640, .18), .8), (.22, buzz(640, 700, .16), .8), (.42, buzz(700, 900, .3), 1), (.74, buzz(880, 480, .75), .9)]), .22),
 'croak': (lambda: seq([(x, buzz(120, 95, .2) * (1 + np.sin(2 * np.pi * 42 * T(.2))) / 2, 1) for x in (0, .32)]), .35), 'meow': (lambda: seq([(0, buzz(480, 800, .3), .8), (.29, buzz(800, 430, .4), .8)]), .2), 'bark': (lambda: seq([(x, buzz(330, 180, .15) + noise(.15, 300, 1800) * dec(T(.15), 18) * .8, 1) for x in (0, .3)]), .35), 'moo': (lambda: fade(buzz(140, 105, 1.4), .12, .5), .3), 'baa': (lambda: fade(buzz(340, 310, .8) * (1 + .5 * np.sin(2 * np.pi * 9 * T(.8))), .05, .2), .22), 'growl': (lambda: fade(buzz(75, 58, 1.3) * (1 + .7 * np.sin(2 * np.pi * 24 * T(1.3))), .15, .5), .4), 'howl': (lambda: fade(sweep(T(1.9), 330, 560, .3) + .3 * sweep(T(1.9), 660, 1120, .3), .25, .9), .16), 'neigh': (lambda: fade(buzz(900, 420, .95) * (1 + .6 * np.sin(2 * np.pi * 13 * T(.95))), .05, .3), .2), 'hoot': (lambda: seq([(x, fade(np.sin(2 * np.pi * 370 * T(d)), .06, .12), 1) for x, d in ((0, .22), (.42, .6))]), .22), 'quack': (lambda: seq([(x, buzz(300, 230, .16), 1) for x in (0, .26, .5)]), .3), 'squeak': (lambda: seq([(x, sweep(T(.1), 1500, 2300) * np.sin(np.pi * T(.1) / .1), 1) for x in (0, .15)]), .14), 'oink': (lambda: seq([(x, buzz(150, 210, .18) * (1 + np.sin(2 * np.pi * 34 * T(.18))) / 2 + noise(.18, 300, 1200) * .3, 1) for x in (0, .3)]), .35),
 'wind-gust': (lambda: noise(2.4, 200, 900) * np.sin(np.pi * T(2.4) / 2.4) ** 2, .35), 'coins': (lambda: seq([(k * .06 + rng.uniform(0, .03), bellt(rng.uniform(2800, 5200), .35, 14), .7) for k in range(12)]), .16), 'drum': (lambda: seq([(x, np.sin(2 * np.pi * np.cumsum(120 - 50 * T(.4) / .4) / SR) * dec(T(.4), 9), g) for x, g in ((0, 1), (.4, .7), (.6, .7), (.8, 1))]), .7), 'fireworks': (lambda: seq([(x, noise(1.2, 80, 3000) * dec(T(1.2), 5), g) for x, g in ((0, 1), (.7, .7), (1.2, .9))]), .5), 'slide-whistle': (lambda: fade(sweep(T(.8), 1500, 420), .03, .1), .14), 'ding': (lambda: bellt(1568, 1.4, 4), .2), 'suspense': (lambda: fade(sum(np.sin(2 * np.pi * f * T(1.8)) for f in (73, 110, 116)) * dec(T(1.8), 1.6), .01, .5), .3), 'laugh': (lambda: seq([(k * .17, fade(buzz(420 - k * 16, 330 - k * 14, .11), .01, .03), 1 - k * .1) for k in range(6)]), .18),
}
def buzz(f0, f1, d, k=1): q = T(d); ph = np.cumsum(f0 + (f1 - f0) * (q / d) ** k) / SR; x = sum(np.sin(2 * np.pi * ph * h) / h ** 1.1 for h in range(1, 12)); return x * np.sin(np.pi * np.clip(q / d, 0, 1)) ** .5 * .5
def soft(d, lo, hi, n=5):   # sột soạt: nhiều nhịp nhiễu ngắn
    o = np.zeros(int(d * SR))
    for _ in range(n): l = rng.uniform(.06, .2); a = noise(l, lo, hi) * np.sin(np.pi * np.linspace(0, 1, int(l * SR))) ** 2; i = int(rng.uniform(0, max(.01, d - l)) * SR); a = a[:len(o) - i]; o[i:i + len(a)] += a * rng.uniform(.4, 1)
    return o
def choir(d=5.5, notes=(58, 62, 65, 70, 74, 77)):   # hợp xướng "a": răng cưa lệch tông + formant
    q = T(d); x = np.zeros(len(q))
    for n in notes:
        for dt in (-.11, 0, .09): f = mid(n + dt) * (1 + .004 * np.sin(2 * np.pi * 5.1 * q + n + dt * 40)); ph = np.cumsum(f) / SR; x += sum(np.sin(2 * np.pi * ph * h) / h ** 1.3 for h in range(1, 9))
    y = sum(sosfilt(butter(1, [f * .85, f * 1.18], 'band', fs=SR, output='sos'), x) * g for f, g in ((760, 1), (1180, .7), (2800, .35))) + x * .06; return y / np.abs(y).max() * np.minimum(1, q / 1.1) * np.minimum(1, (d - q) / 2.2)
def harp(up=1): N = [58, 62, 65, 67, 70, 74, 77, 79, 82, 86, 89, 94]; return seq([(k * .06, bellt(mid(n), 1.9, 2.8), .6) for k, n in enumerate(N[::up])])
ONE.update({
 'saw': (lambda: seq([(k * .39, noise(.34, 1400 if k % 2 else 900, 6000 if k % 2 else 4200) * np.sin(np.pi * T(.34) / .34) ** .6 * (1 + .6 * np.sin(2 * np.pi * 38 * T(.34))), .8 if k % 2 else 1) for k in range(5)]), .2),
 'plane': (lambda: seq([(k * .9, noise(.55, 2200, 8000) * np.sin(np.pi * T(.55) / .55) ** 1.5, 1) for k in range(2)]), .2),
 'cloth': (lambda: soft(.55, 1500, 7000, 5), .22), 'straw': (lambda: soft(.9, 2500, 11000, 14), .3), 'breath': (lambda: noise(1.0, 700, 4200) * np.sin(np.pi * T(1.0)) ** 2, .1), 'sigh': (lambda: noise(1.3, 400, 2600) * np.minimum(1, T(1.3) * 9) * dec(T(1.3), 2.6), .16), 'coo': (lambda: seq([(0, fade(buzz(560, 720, .32, .5), .05, .1), .8), (.42, fade(buzz(700, 520, .5), .05, .2), 1)]), .1),
 'bray': (lambda: seq([(x, fade(buzz(a, b, .34), .03, .08), 1) for x, a, b in ((0, 520, 610), (.36, 260, 210), (.78, 500, 580), (1.12, 240, 190))]), .15), 'choir': (choir, .3), 'harp': (harp, .1), 'harp-down': (lambda: harp(-1), .09), 'swell': (lambda: (noise(2.0, 500, 9000) * .5 + choir(2.0, (58, 65, 70)) * .8) * (T(2.0) / 2.0) ** 2.6, .3), 'boom': (lambda: np.sin(2 * np.pi * np.cumsum(62 - 26 * T(2.2) / 2.2) / SR) * dec(T(2.2), 2) + noise(2.2, 300, 6000) * dec(T(2.2), 4) * .25, .5), 'camel': (lambda: fade(buzz(170, 120, 1.1) * (1 + .5 * np.sin(2 * np.pi * 17 * T(1.1))), .1, .4), .16), 'door-open': (lambda: seq([(0, ONE['creak'][0](), 1), (.95, kn(), .35)]), .3), 'latch': (lambda: seq([(0, kn(), .7), (.12, bellt(1900, .2, 26), .25)]), .4), 'footstep': (lambda: noise(.09, 180, 1400) * dec(T(.09), 50), .3),
})
def wind(d): return fade(noise(d, 200, 700) * (1 + .5 * np.sin(T(d) * 1.3)))
def crackle(d): n = int(d * SR); return fade(lfilter([1], [1, -.93], (rng.random(n) < 9 / SR) * rng.uniform(.3, 1, n)))
def scatter(d, f, rate):
    o = np.zeros(int(d * SR) + SR * 2); x = rng.uniform(.2, 1.5)
    while x < d - .4: a = f(); i = int(x * SR); a = a[:len(o) - i]; o[i:i + len(a)] += a * rng.uniform(.5, 1); x += rng.exponential(1 / rate)
    return fade(o[:int(d * SR)])
AMB = {'wind': (wind, .05), 'rain': (lambda d: fade(noise(d, 900, 9000)), .1), 'fire': (crackle, .28), 'waves': (lambda d: fade(noise(d, 200, 2200) * (.35 + .65 * (np.sin(T(d) * 1.1) * .5 + .5) ** 2)), .13), 'stream': (lambda d: fade(noise(d, 700, 3800) * (1 + .3 * np.sin(T(d) * 7))), .045), 'birds': (lambda d: scatter(d, lambda: seq([(k * .13, sweep(T(.09), (b := rng.uniform(2400, 3600)), b * rng.uniform(1.1, 1.4)) * np.sin(np.pi * T(.09) / .09), 1) for k in range(rng.integers(2, 6))]), .55), .05), 'crickets': (lambda d: fade(np.sin(2 * np.pi * 4300 * T(d)) * (np.sin(2 * np.pi * 26 * T(d)) > 0) * (np.sin(2 * np.pi * .9 * T(d)) > -.2)), .011), 'bubbles': (lambda d: scatter(d, lambda: sweep(T(.12), 300, 800) * np.sin(np.pi * T(.12) / .12), 1.6), .1), 'drips': (lambda d: scatter(d, lambda: sweep(T(.07), 1400, 700) * dec(T(.07), 40), .5), .16), 'rumble': (lambda d: fade(noise(d, 40, 120)), .12), 'town': (lambda d: fade(noise(d, 150, 500)), .03)}
def ambient(s):
    if 'ambient' in s: return s['ambient']
    w, st, n = s.get('weather'), s['set'], s.get('time', 'day') in ('night', 'dusk'); out = []
    if w == 'rain': out.append('rain')
    if w == 'snow' or st in ('snow', 'mountain', 'desert', 'clouds'): out.append('wind')
    if st in ('beach', 'sea'): out.append('waves')
    if st == 'river': out.append('stream')
    if st == 'underwater': out.append('bubbles')
    if st == 'cave': out.append('drips')
    if st in ('meadow', 'forest', 'garden', 'countryside', 'hill', 'river', 'village') and w not in ('rain', 'snow') and s.get('time') != 'storm': out.append('crickets' if n else 'birds')
    if any((p if isinstance(p, str) else p['type']) in ('campfire', 'fireplace') for p in s.get('props', [])): out.append('fire')
    return out or ['town'] if st in ('village', 'bethlehem', 'doorway') else out
def track(F, scenes, total, sr):
    N = int(total * SR); fx = np.zeros((N, 2))
    def put(a, s, g=1, pan=0): i = max(0, int(s * SR)); a = a[:max(0, N - i)]; fx[i:i + len(a), 0] += a * g * (1 - max(0, pan)); fx[i:i + len(a), 1] += a * g * (1 + min(0, pan))
    for s, t in zip(F['scenes'], scenes):
        for n in ambient(s): f, g = AMB[n]; put(f(t['dur']), t['start'], g)
        soft = s['set'] not in ('village', 'room', 'cave', 'bethlehem', 'doorway', 'temple', 'temple-gate', 'jerusalem')
        for h, q in zip(s['shots'], t['shots']):
            for x in h.get('sfx', []): x = {'name': x} if isinstance(x, str) else x; f, g = ONE[x['name']]; put(f(), t['start'] + q['t0'] + x.get('at', 0) * (q['t1'] - q['t0']), g * x.get('gain', 1))
            for c in h.get('act', []):   # tiếng vải khi nhân vật cử động
                if c.get('do') and not c.get('to') and c['do'] not in ('idle', 'sleep', 'look-up', 'look-down'): put(ONE['cloth'][0](), t['start'] + q['t0'] + c.get('at', 0) * (q['t1'] - q['t0']), .16, rng.uniform(-.3, .3))
            if 'steps' in h and not h['steps']: continue
            mv = [c for c in h.get('act', []) if c.get('to') and c.get('do', 'walk') in ('walk', 'run', 'sneak')] + ([a for a in s.get('actors', []) if a.get('to')] if h is s['shots'][0] else [])
            for c in mv[:2]:
                r = 3.4 if c.get('do') == 'run' else 2.05; a = q['t0'] + c.get('at', 0) * (q['t1'] - q['t0']) if 'do' in c and not isinstance(c.get('at'), list) else q['t0']; e = min(q['t1'], a + c.get('in', 9)); k = a + .1
                while k < e - .2: put(noise(.09, 300 if soft else 180, 2200 if soft else 900) * dec(T(.09), 55), t['start'] + k, .15 if soft else .24, rng.uniform(-.3, .3)); k += 1 / r
    return fx
