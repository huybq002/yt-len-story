"""Soi cách dàn cảnh bằng số đo (ngưỡng lấy từ các phim người dùng đã duyệt). check.py tự gọi."""
import math, re
THE = re.compile(r'\[([^\]]*)\]')
TO = {'horse', 'cow', 'buffalo', 'deer', 'donkey', 'camel'}   # thú lớn, cổ vươn ra trước chừng 0,8
THU = TO | {'goat', 'sheep'}; NHO = {'chicken', 'rooster', 'duck', 'bird', 'crow', 'penguin', 'dove', 'baby'}
def nguoi(d): t = d.get('type', 'human'); return t not in THU and t not in NHO and d.get('stand') is not False
def noi(s):   # mỗi cú máy: ai nói
    out = []
    for p in s.get('vo', '').split('|'): out.append({w for q in THE.findall(p) for w in q.split('+') if w != 'ke'})
    return out
def cho(s):   # chỗ đứng của từng người ở mỗi cú máy, theo place/to
    P = {a['who']: [*a.get('at', [0, 0]), a.get('y', 0)] for a in s.get('actors', []) if 'ride' not in a}; out = []
    for h in s.get('shots', []):
        muon = []
        for x in h.get('act', []):
            w = x.get('who')
            if w not in P: continue
            if isinstance(x.get('place'), list): P[w] = [*x['place'], x.get('y', P[w][2])]
            elif isinstance(x.get('to'), list): muon.append((w, x))
        out.append({k: list(v) for k, v in P.items()})
        for w, x in muon: P[w] = [*x['to'], x.get('y', P[w][2])]
    return out
def kiem(F):
    E, W, C, S = [], [], F['cast'], F['scenes']; doc = F.get('format', '9:16') in ('9:16', '4:5'); moves, angles, hush, nsfx = set(), set(), 0, 0
    for i, s in enumerate(S):
        a = f'cảnh {s.get("id")}'; H = s.get('shots', []); N = noi(s); ai = [x['who'] for x in s.get('actors', []) if x['who'] in C]; ng = [w for w in ai if nguoi(C[w])]
        doi = [sum('mood' in x for x in h.get('act', [])) for h in H]; co = [h.get('camera', {}).get('size', 'medium') for h in H]
        look = sum('look' in x for x in s.get('actors', [])) + sum('look' in x for h in H for x in h.get('act', []))
        if len(H) >= 3 and ng:
            sum(doi) or W.append(f'{a}: không ai đổi nét mặt (thêm act có "mood" và "at" 0.3–0.6 ở cú cận)')
            {'close', 'medium', 'extreme'} & set(co) or W.append(f'{a}: không có cú máy gần nào, người xem không thấy mặt')
        if len(ng) >= 2 and len(H) >= 3 and look < 1: W.append(f'{a}: {len(ng)} người mà không ai có "look" (ánh mắt không biết nhìn đâu)')
        if s.get('time') in ('night', 'storm') and s.get('set') not in ('stable', 'bethlehem', 'doorway', 'clouds') and not any((p if isinstance(p, str) else p.get('type')) in ('light', 'campfire', 'lantern', 'candle', 'glory', 'lamp-post', 'fireplace') for p in s.get('props', [])) and 'lantern' not in str(s.get('actors')): W.append(f'{a}: cảnh tối mà không có đèn soi mặt (thêm {{"type":"light","at":[0,1.6],"y":1.7,"i":3,"color":"#ffd9a0"}})')
        P = cho(s)
        for j, h in enumerate(H):
            b = f'{a} cú máy {j + 1}'; c = h.get('camera', {}); on = c.get('on', 'all'); on = ai if on == 'all' else [str(q).split('.')[0] for q in ([on] if isinstance(on, str) else on) if isinstance(q, str)]
            moves.add(c.get('move', 'push')); angles.add(c.get('angle', 'eye')); hush += bool(h.get('hush')); nsfx += len(h.get('sfx', []))
            if j < len(N) and N[j] and on and not N[j] & set(on): W.append(f'{b}: {", ".join(sorted(N[j]))} đang nói mà máy quay {", ".join(on)} (chỉ giữ nếu cố ý quay phản ứng người nghe hoặc nói trong mơ)')
            if doc and co[j] in ('close', 'extreme') and len([w for w in on if w in ng]) >= 2: W.append(f'{b}: khung dọc quay {co[j]} hai người trở lên sẽ mất mặt, dùng medium hoặc full')
            p = P[j]; gan = {w: v for w, v in p.items() if abs(v[0]) < 3 and -3 < v[1] < 2.4}
            for t in [w for w in gan if C.get(w, {}).get('type') in TO]:
                for w in [w for w in gan if w in C and nguoi(C[w])]:
                    d = math.dist(gan[t][:2], gan[w][:2]); d < 1.35 and not any(x['who'] == w and x.get('ride') for x in s['actors']) and (E if d < 1 else W).append(f'{b}: {t} (thú lớn) cách {w} chỉ {d:.1f}, đầu dễ xuyên vào nhau (cần từ 1.5, hoặc đưa thú ra ngoài khung)')
            q = [w for w in on if w in gan and w in ng]
            if len(q) >= 3 and co[j] in ('full', 'medium') and max(gan[w][1] for w in q) - min(gan[w][1] for w in q) < .15: W.append(f'{b}: {len(q)} người đứng thành hàng ngang, đẩy một người lên trước hoặc lùi sau 0.4–0.6')
            for w, v in gan.items():
                if v[2] > .15 and w in C and not C[w].get('wings') and C[w].get('type') not in NHO and s.get('set') not in ('clouds', 'sea', 'underwater', 'moon') and not any(x['who'] == w and x.get('do') in ('fly', 'swim', 'sleep', 'lie', 'lie-sleep', 'sit-chair') for x in s['actors']) and not any(q.get('type') == 'sycamore' and abs(v[2] - 1.14) < .06 and .4 <= v[0] - q['at'][0] <= 1.3 and abs(v[1] - q['at'][1] - .22) < .25 for q in s.get('props', [])): E.append(f'{b}: {w} ở độ cao y={v[2]} mà không có cánh hay chỗ ngồi, sẽ treo lơ lửng')
        for x in s.get('actors', []):
            d = C.get(x['who'], {})
            if d.get('veil') and isinstance(x.get('face'), (int, float)) and 60 < abs(x['face']) < 120 and x.get('do') != 'knock': W.append(f'{a}: {x["who"]} đội khăn mà xoay {x["face"]}°, khăn che mất mặt (nên trong ±45)')
        for x in [*s.get('actors', []), *[y for h in H for y in h.get('act', [])]]:
            if x.get('do') == 'sit' and not x.get('y'): W.append(f'{a}: {x["who"]} ngồi bệt ("sit") sẽ lún xuống đất, mất nửa người dưới; cho đứng, hoặc đặt lên ghế đá có "y" rồi soi lại')
        for p in s.get('props', []):
            if isinstance(p, dict) and p.get('type') in ('tree', 'pine', 'palm', 'bush', 'stump', 'flower', 'house', 'table', 'chair', 'rock', 'grass', 'fern', 'campfire', 'well', 'fence', 'manger') and p.get('y', 0) > .1 and not p.get('float'): E.append(f'{a}: đạo cụ {p["type"]} có y={p["y"]}, sẽ treo khỏi mặt đất')
    if S:
        h = S[0].get('shots', [{}])[0]; (h.get('sfx') and (h.get('act') or S[0].get('actors', [{}])[0].get('mood') not in (None, 'calm', 'neutral'))) or W.append('cú máy đầu phim chưa có móc: cần một cảm xúc rõ hoặc một thay đổi, kèm hiệu ứng tiếng')
    if len(S) >= 4:
        hush or W.append('cả phim không có khoảng lặng nào: đặt "hush": true, "dur" 1.5–2.2 ngay trước khoảnh khắc lớn nhất')
        len(moves) >= 3 or W.append(f'cả phim chỉ có {len(moves)} kiểu chuyển động máy, nên 3–5'); len(angles) >= 2 or W.append('cả phim chỉ quay ngang tầm mắt, thêm low/high ở chỗ có lý do')
        nsfx >= len(S) or W.append(f'mới có {nsfx} hiệu ứng tiếng cho {len(S)} cảnh, nên ít nhất mỗi cảnh một tiếng')
        F.get('noi') is None and E.append('thiếu khóa "noi": liệt kê các cảnh diễn ra cùng một nơi, ví dụ "noi": {"nha": ["mo-dau", "ket"]}; không cảnh nào trùng nơi thì ghi "noi": {}')
        chung = {x for L in F.get('noi', {}).values() for x in L}; K = {}
        for s in S: K.setdefault((s.get('set'), s.get('seed')), []).append(s.get('id'))
        for (st, sd), L in K.items():
            if len(L) > 1 and not set(L) <= chung: W.append(f'{", ".join(L)} dùng chung khung cảnh {st}/{sd} nhưng chưa khai trong "noi" (cùng nơi thì khai, khác nơi thì đổi seed)')
    return list(dict.fromkeys(E)), list(dict.fromkeys(W))
