"""Kiểm tra phim.json trước khi dựng: python3 tools/check.py <phim>  (lỗi → thoát mã 1)"""
import json, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); sys.path.insert(0, R + '/tools'); import music, sfx, re, difflib, nguon, dao_dien, bien_kich
C = json.load(open(R + '/engine/catalog.json')); E = []; W = []; name = sys.argv[1]; F = json.load(open(f'{R}/phim/{name}/phim.json'))
def has(v, L, at):
    if v not in L: g = difflib.get_close_matches(str(v), [str(x) for x in L], 3); E.append(f'{at}: "{v}" không hợp lệ' + (f' (gần đúng: {", ".join(g)})' if g else f'. Chọn: {", ".join(map(str, L))}' if len(L) < 30 else ''))
def keys(d, ok, at):
    for k in d:
        if k not in ok: has(k, ok, at + ' khóa')
SPEC = 'type stand shape belly name desc height voice subColor skin robe outfit pants coat belt sash scarf apron buttons cape sleeve gloves shoe trim hair hairStyle beard longBeard brow cheek nose noseSize eyes eyeSize glasses veil open band hat hatColor hatTrim halo wings fur color spirit face'.split()
MOOD = 'happy joy calm neutral sad cry angry scared surprised sleepy peaceful worried sly awe tender tired determined laugh'.split(); HAT = 'non-la santa gnome beanie crown turban straw wide witch bow flowers bang helmet'.split(); HAIR = 'curly short long bun pigtails bald part'.split(); VOICE = 'ke-chuyen-nu ke-chuyen-nam nu nam be-gai be-trai ba-cu ong-cu thu-nho thu-lon tien quai-vat thanh-nien'.split()
keys(F, 'chu title ending format narrator music musicSeed mix noi cast scenes outro tag logline y-tuong moral'.split(), 'phim')
for k in ('title', 'cast', 'scenes'):
    if k not in F: sys.exit(f'Thiếu "{k}"')
has(F.get('format', '9:16'), ['9:16', '16:9', '1:1', '4:5'], 'format')
def mus(m, at):
    if isinstance(m, dict): os.path.exists(os.path.join(R, m.get('file', '?'))) or E.append(f'{at}: không có tệp nhạc {m}')
    else: has(m, [*music.MOODS, 'khong'], at)
mus(F.get('music', 'am-ap'), 'music')
VNV = 'Adam bựa,Trúc Ly,Thiện Minh,Mai Anh,Hải Đăng,Thùy Dung,Thiền Tâm Đức,Ngọc Huyền,Quang Sơn,Ngọc Trân,Minh Đức,Phạm Tuyên,Thái Sơn,Xuân Vĩnh,Thanh Bình,Ngọc Linh,Đoan Trang,Thục Đoan,Minh Triết,Mỹ Duyên,Quỳnh Anh,Đức Trí,Kim Thanh,Adam,Quốc Tuấn'.split(',')   # giọng có sẵn của VieNeu-TTS
THE = re.compile(r'\[([^\]]*)\]')
def vo(v, at):
    if isinstance(v, dict) and 'vieneu' in v: has(v['vieneu'], VNV, at + '.vieneu'); keys(v, ['vieneu', 'pitch', 'speed', 'luot'], at); return
    v = v.get('preset') or v.get('name') if isinstance(v, dict) else v
    if not re.match(r'^[a-z]{2,3}-[A-Z]{2}-', v or ''): has(v, VOICE, at)
vo(F.get('narrator', 'ke-chuyen-nu'), 'narrator')
for w, d in F['cast'].items():
    a = f'cast.{w}'; w == 'narrator' and E.append('cast: "narrator" là tên dành riêng'); keys(d, SPEC, a); has(d.get('type', 'human'), C['actors'], a + '.type'); vo(d.get('voice', 'nu'), a + '.voice')
    if 'hat' in d: has(d['hat'], HAT, a + '.hat')
    if 'hairStyle' in d: has(d['hairStyle'], HAIR, a + '.hairStyle')
def prop(p, at):
    t = p if isinstance(p, str) else p.get('type'); has(t, C['props'] + ['baby'], at)
    if t == 'build' and not (isinstance(p, dict) and p.get('parts')): E.append(at + ': build cần "parts"')
ids = set(); used = set()
for i, s in enumerate(F['scenes']):
    a = f'cảnh {s.get("id", i + 1)}'; 'fx' in s and has(s['fx'], ['holy', 'solemn', 'warm'], a + '.fx'); keys(s, 'id vo fx open town musicGain set time weather seed music ambient transition sky light wall floor curtain colors bare path wade lamps actors props shots note'.split(), a)
    if not re.match(r'^[a-z0-9-]+$', s.get('id', '')): E.append(f'{a}: id chỉ gồm chữ thường không dấu, số, gạch nối')
    if s.get('id') in ids: E.append(f'{a}: trùng id')
    ids.add(s.get('id')); has(s.get('set'), C['sets'], a + '.set'); has(s.get('time', 'day'), C['times'], a + '.time'); 'weather' in s and has(s['weather'], C['weather'], a + '.weather'); 'music' in s and mus(s['music'], a + '.music')
    for x in s.get('ambient', []): has(x, list(sfx.AMB), a + '.ambient')
    on = {x['who'] for x in s.get('actors', [])}; pid = {p['id'] for p in s.get('props', []) if isinstance(p, dict) and 'id' in p}; used |= on; tgt = on | pid; pos = {}
    for x in s.get('actors', []):
        b = f'{a}.{x["who"]}'; has(x['who'], list(F['cast']), a + '.actors'); keys(x, 'who at y look do mood face hold to ride on scale'.split(), b); has(x.get('do', 'idle'), C['actions'] + ['walk', 'run'], b + '.do'); has(x.get('mood', 'calm'), MOOD, b + '.mood'); x.get('hold') not in (None, 'none') and prop(x['hold'], b + '.hold')
        if isinstance(x.get('face'), str): has(x['face'], ['camera', 'left', 'right', 'away', 'left-front', 'right-front', *tgt], b + '.face')
        if x.get('do') in ('walk', 'run') and not x.get('to'): E.append(f'{b}: {x["do"]} cần "to": [x,z]')
        if 'ride' in x: has(x['ride'], list(on), b + '.ride')
        if 'at' in x and 'ride' not in x:
            for q, p in pos.items():
                if abs(p[0] - x['at'][0]) < .55 and abs(p[1] - x['at'][1]) < .45 and abs(p[2] - x.get('y', 0)) < .8: W.append(f'{a}: {x["who"]} và {q} đứng chồng lên nhau')
            pos[x['who']] = [*x['at'], x.get('y', 0)]
    for p in s.get('props', []):
        prop(p, a + '.props')
        if isinstance(p, str) or 'at' not in p: W.append(f'{a}: đạo cụ {p} chưa có "at"')
    if not s.get('shots'): E.append(a + ': chưa có shots'); continue
    for j, h in enumerate(s['shots']):
        b = f'{a} cú máy {j + 1}'; keys(h, 'break hush musicGain camera say act sfx dur pre post steps note'.split(), b); c = h.get('camera', {}); keys(c, 'fg size angle move on over side tilt shift fov dist blur fit'.split(), b + '.camera'); has(c.get('size', 'medium'), C['sizes'], b + '.size'); has(c.get('angle', 'eye'), C['angles'], b + '.angle'); has(c.get('move', 'push'), C['moves'], b + '.move')
        for o in ([c['on']] if isinstance(c.get('on'), str) else [q for q in c.get('on', []) if isinstance(q, str)]): o == 'all' or has(o.split('.')[0], list(tgt), b + '.on')
        if c.get('angle') == 'over': has(c.get('over'), list(on), b + '.over')
        for l in h.get('say', []): keys(l, 'who text mood wait gap gain'.split(), b + '.say'); has(l.get('who'), ['narrator', *on], b + '.say.who'); 'mood' in l and has(l['mood'], MOOD, b + '.mood'); len(l['text'].split()) > 32 and W.append(f'{b}: câu dài {len(l["text"].split())} từ, nên tách'); re.search(r'\w', l['text']) or E.append(b + ': câu rỗng')
        for x in h.get('act', []):
            keys(x, 'snap place who look do mood face hold to y at in'.split(), b + '.act'); has(x.get('who'), list(on), b + '.act.who'); 'do' in x and has(x['do'], C['actions'] + ['walk', 'run'], b + '.do'); 'mood' in x and has(x['mood'], MOOD, b + '.mood'); x.get('hold') not in (None, 'none') and prop(x['hold'], b + '.hold')
            if x.get('do') in ('walk', 'run') and not x.get('to'): E.append(f'{b}: {x["do"]} cần "to"')
            if isinstance(x.get('to'), str): has(x['to'], list(tgt), b + '.to')
            if isinstance(x.get('face'), str): has(x['face'], ['camera', 'left', 'right', 'away', 'left-front', 'right-front', *tgt], b + '.face')
        for x in h.get('sfx', []): has(x if isinstance(x, str) else x['name'], list(sfx.ONE), b + '.sfx')
        if not h.get('say') and 'dur' not in h and 'vo' not in s: W.append(f'{b}: không có lời và không có "dur" → chỉ dài 1,2 giây')
        n = sum(len(l['text'].split()) for l in h.get('say', [])); n > 36 and W.append(f'{b}: {n} từ trong một cú máy (~{n * .33:.0f} giây), nên cắt thêm cú máy')
    if 'vo' in s:
        for w in {w for q in THE.findall(s['vo']) for w in q.split('+')}: w == 'ke' or has(w, sorted(on), f'{a}: người nói [{w}]')
        V = THE.sub(' ', s['vo']).split('|')
        if len(V) != len(s['shots']): E.append(f'{a}: vo có {len(V)} phần (ngăn bằng |) nhưng có {len(s["shots"])} cú máy')
        else:
            for j, q in enumerate(V):
                k = len(q.split()); 0 < k < 3 and W.append(f'{a} cú máy {j + 1}: chỉ {k} từ, cắt sẽ quá nhanh'); k > 17 and W.append(f'{a} cú máy {j + 1}: {k} từ, nên chia thêm cú máy'); not k and 'dur' not in s['shots'][j] and W.append(f'{a} cú máy {j + 1}: im lặng mà chưa có dur')
        any(h.get('say') for h in s['shots']) and E.append(f'{a}: dùng "vo" hoặc "say", không dùng cả hai')
    z = [h.get('camera', {}).get('size', 'medium') for h in s['shots']]; any(z[k] == z[k + 1] and s['shots'][k].get('camera', {}).get('on') == s['shots'][k + 1].get('camera', {}).get('on') for k in range(len(z) - 1)) and W.append(f'{a}: hai cú máy liền nhau cùng cỡ, cùng chủ thể (dễ giật hình)')
BYID = {s.get('id'): s for s in F['scenes']}
for a, b in zip(F['scenes'], F['scenes'][1:]):   # đang sáng tự nhiên sang chiều: người xem tưởng lỗi
    x, y = a.get('time', 'day'), b.get('time', 'day')
    if x != y and not re.search(r'sáng|trưa|chiều|tối|đêm|khuya|hôm sau|rạng đông|bình minh|hoàng hôn|mặt trời', b.get('vo', '') + ' '.join(l.get('text', '') for h in b.get('shots', []) for l in h.get('say', [])), re.I): E.append(f'cảnh {b.get("id")}: đổi buổi từ "{x}" sang "{y}" mà lời không nói tới; giữ cùng "time" với cảnh trước, hoặc thêm lời báo đổi buổi')
for k, L in F.get('noi', {}).items():   # cùng một nơi trong truyện thì phải cùng một khung cảnh
    [E.append(f'noi.{k}: không có cảnh "{x}"') for x in L if x not in BYID]; Z = {x: (BYID[x].get('set'), BYID[x].get('seed', 1), BYID[x].get('wall'), BYID[x].get('floor')) for x in L if x in BYID}
    if len(set(Z.values())) > 1: E.append(f'noi.{k}: cùng một nơi mà khung cảnh khác nhau (set, seed, wall, floor phải giống): ' + '; '.join(f'{x}={v[0]}/{v[1]}' for x, v in Z.items()))
GV = {}   # mỗi vai có lời một giọng riêng
for w in {w for s in F['scenes'] for q in THE.findall(s.get('vo', '')) for w in q.split('+') if w != 'ke'} & set(F['cast']):
    v = F['cast'][w].get('voice'); v or W.append(f'nhân vật {w} có lời thoại mà chưa chọn giọng'); GV.setdefault(json.dumps(v, sort_keys=True, ensure_ascii=False), []).append(w)
for v, L in GV.items(): v != 'null' and len(L) > 1 and W.append(f'{", ".join(sorted(L))} dùng chung một giọng')
if not E: e, w0 = dao_dien.kiem(F); E += e; W += w0
TL = {'Giê-xu': 'Giê-su', 'Xa-chê': 'Gia-kêu', 'Giê-ri-cô': 'Giê-ri-khô', 'Giô-sép': 'Giu-se', 'Bết-lê-hem': 'Bê-lem', 'Na-xa-rét': 'Na-da-rét', 'Gáp-ri-ên': 'Gáp-ri-en', 'Em-ma-nu-ên': 'Em-ma-nu-en', 'Au-gút-tơ': 'Au-gút-tô', 'Hê-rốt': 'Hê-rô-đê', 'Ma-thi-ơ': 'Mát-thêu', 'Giăng': 'Gio-an', 'Thánh Linh': 'Thánh Thần', r'(?<![\w-])Ma-ri(?![\w-])': 'Ma-ri-a'}
for chu in [F.get('title', ''), *[str(q.get('vo', '')) for q in F.get('scenes', [])]]:
    for a, b in TL.items():
        if re.search(a, chu): E.append(f'tên phải viết theo Công giáo: "{b}" (đang viết kiểu khác trong: {chu[:40]}…)')
os.path.exists(f'{R}/phim/{name}/kich-ban.md') or E.append(f'thiếu phim/{name}/kich-ban.md: viết kịch bản trước (mẫu: python3 tools/mau.py kich-ban {name})')
_n = f'{R}/phim/{name}/nguon.md'; W += bien_kich.kiem(F, open(_n).read() if os.path.exists(_n) else '')
e, w0 = nguon.kiem(name, [s.get('id') for s in F['scenes']]); E += e; W += w0
for w in F['cast']: w in used or W.append(f'nhân vật {w} không xuất hiện')
n = sum(len(l['text'].split()) for s in F['scenes'] for h in s.get('shots', []) for l in h.get('say', [])) + sum(len(THE.sub(' ', s.get('vo', '')).replace('|', ' ').split()) for s in F['scenes'])
for x in W: print('⚠️ ', x)
for x in E: print('❌', x)
print(f'{"KHÔNG ĐẠT" if E else "ĐẠT"}: {len(F["scenes"])} cảnh, {sum(len(s.get("shots", [])) for s in F["scenes"])} cú máy, {n} từ, ước chừng {n * .33 + 1.2 * len(F["scenes"]) + 3:.0f} giây'); sys.exit(bool(E))
