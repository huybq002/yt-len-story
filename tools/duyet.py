"""Cửa duyệt trước khi dựng: từng cảnh phải được mở ảnh ra xem và ghi lại điều đã thấy.
python3 tools/duyet.py <phim> --mau   tạo/cập nhật phim/<phim>/duyet.md (giữ dòng đã duyệt, cảnh vừa sửa phải duyệt lại)
python3 tools/duyet.py <phim>         kiểm tra (dung-phim.sh tự gọi khi dựng bản đầy đủ)"""
import hashlib, json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
COT = ['Cảnh', 'Dấu', 'Thấy gì ở từng cú máy', 'Mặt rõ, không ai che', 'Không dính, xuyên, chồng', 'Chân, cỏ, đồ chạm đất', 'Cảm xúc đọc được khi tắt tiếng', 'Khớp nơi chốn và trang phục', 'Cảnh báo máy']
DAU = '''# Duyệt hình: {}

Mở `build/{}/soi/<cảnh>.jpg` (mỗi hàng một cú máy: đầu, giữa, cuối) rồi mới điền. Cột 3: tả đúng điều nhìn thấy ở từng cú máy, cách nhau bằng `/`. Năm cột sau: `đạt`, hoặc `sửa: …` (còn chữ "sửa" thì chưa dựng được: sửa `phim.json`, soi lại). Cột cuối: `không`, hoặc `chấp nhận: lý do`.
'''
def dau(F, s): who = {a['who'] for a in s.get('actors', [])}; return hashlib.md5(json.dumps([s, {k: {a: b for a, b in v.items() if a != 'voice'} for k, v in F['cast'].items() if k in who}], sort_keys=True).encode()).hexdigest()[:8]
def doc(n):
    p = f'{R}/phim/{n}/duyet.md'
    if not os.path.exists(p): return {}
    L = [[c.strip() for c in re.split(r'(?<!\\)\|', l.strip()[1:-1])] for l in open(p) if l.startswith('| ')]; return {r[0]: r for r in L if r[0] != 'Cảnh' and len(r) == len(COT)}
def bao(n, i): p = f'{R}/build/{n}/xem/{i}.txt'; return open(p).read().strip() if os.path.exists(p) else None
def kiem(n):
    F = json.load(open(f'{R}/phim/{n}/phim.json')); D = doc(n); E = []
    for s in F['scenes']:
        i = s['id']; r = D.get(i); w = bao(n, i)
        if not r or r[1] != dau(F, s): E.append(f'{i}: chưa duyệt' + (' lại sau khi sửa' if r else '')); continue
        k = len(s['shots']); t = [x for x in r[2].split('/') if len(x.split()) >= 4]
        if len(t) < k: E.append(f'{i}: cột "Thấy gì" mới tả {len(t)}/{k} cú máy (mỗi cú ít nhất 4 từ)')
        for c, v in zip(COT[3:8], r[3:8]):
            if not v.startswith('đạt'): E.append(f'{i}: "{c}" = "{v or "trống"}"')
        if w and not re.match(r'chấp nhận:\s*\S+\s+\S+', r[8]): E.append(f'{i}: máy còn cảnh báo "{w}" (sửa, hoặc ghi "chấp nhận: lý do")')
    return E
def ban(n):   # dấu của nội dung phim: cảnh, nhân vật, mốc tiếng. mux.py ghi lại khi ghép xong
    F = json.load(open(f'{R}/phim/{n}/phim.json')); return hashlib.md5(json.dumps([F['cast'], F['scenes'], F.get('narrator'), F.get('music'), F.get('mix'), json.load(open(f'{R}/build/{n}/timeline.json'))], sort_keys=True).encode()).hexdigest()
if __name__ == '__main__':
    n = sys.argv[1]; F = json.load(open(f'{R}/phim/{n}/phim.json'))
    if '--mau' in sys.argv:
        D = doc(n); o = [DAU.format(F['title'].replace('\n', ' '), n), '| ' + ' | '.join(COT) + ' |', '|' + '---|' * len(COT)]; moi = 0
        for s in F['scenes']:
            i, h = s['id'], dau(F, s); r = D.get(i)
            if not r or r[1] != h: r = [i, h] + [''] * 6 + ['không' if not bao(n, i) else '']
            moi += not r[2]
            o.append('| ' + ' | '.join(r) + ' |')
        open(f'{R}/phim/{n}/duyet.md', 'w').write('\n'.join(o) + '\n'); print(f'phim/{n}/duyet.md: {moi} cảnh cần duyệt'); sys.exit()
    E = kiem(n); [print('❌', e) for e in E]; print('Duyệt hình:', f'CHƯA XONG ({len(E)} mục)' if E else 'ĐẠT'); sys.exit(bool(E))
