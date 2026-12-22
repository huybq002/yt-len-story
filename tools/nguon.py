"""Kiểm tra bước research: phim/<phim>/nguon.md phải có TRƯỚC kịch bản. Chạy riêng: python3 tools/nguon.py <phim> · tạo mẫu: python3 tools/nguon.py <phim> --mau"""
import os, re, sys, json
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MUC = {'đã đọc': 'mở tận trang nguồn và đọc', 'tóm tắt': 'mới thấy qua kết quả tìm kiếm', 'chưa rõ': 'chưa xác nhận được', 'thêm vào': 'người viết thêm, nguồn gốc không có'}
MAU = '''# Nguồn: <tên phim>

Loại: dựa trên nguồn        <!-- hoặc: hư cấu -->

## Nguồn đã tra
<!-- Đọc: "đã đọc" nếu mở tận trang, "tóm tắt" nếu chỉ thấy qua kết quả tìm kiếm -->
- [N1] Tên nguồn — https://... — đã đọc

## Chi tiết
<!-- Mỗi chi tiết một dòng, theo đúng thứ tự câu chuyện gốc. Mức: đã đọc / tóm tắt / chưa rõ / thêm vào. Cảnh: id cảnh, hoặc "bỏ: lý do" -->
| Chi tiết | Chỗ ghi | Nguồn | Mức | Cảnh |
|---|---|---|---|---|
| ... | ... | N1 | đã đọc | id-canh |

## Dễ kể sai
<!-- Điều nhiều người tưởng là đúng nhưng nguồn gốc không nói -->
- ...
'''
def kiem(name, scenes):
    E, W, p = [], [], f'{R}/phim/{name}/nguon.md'
    if not os.path.exists(p): return [f'chưa research: thiếu phim/{name}/nguon.md (tạo mẫu: python3 tools/nguon.py {name} --mau)'], W
    t = re.sub(r'<!--.*?-->', '', open(p).read(), flags=re.S); m = re.search(r'^Loại:\s*(dựa trên nguồn|hư cấu)', t, re.M)
    if not m: return ['nguon.md: thiếu dòng "Loại: dựa trên nguồn" hoặc "Loại: hư cấu"'], W
    that = m[1] != 'hư cấu'; N = {}
    for k, l in re.findall(r'^- \[(N\d+)\](.*)$', t, re.M):
        N[k] = l.strip().split('—')[-1].strip(); re.search(r'https?://\S+\.\S', l) or E.append(f'nguon.md {k}: thiếu đường dẫn'); N[k] in ('đã đọc', 'tóm tắt') or E.append(f'nguon.md {k}: cuối dòng phải ghi "đã đọc" hoặc "tóm tắt"')
    need = 2 if that else 1; len(N) >= need or E.append(f'nguon.md: mới có {len(N)} nguồn, cần ít nhất {need}')
    rows = [[c.strip() for c in l.strip().strip('|').split('|')] for l in t.splitlines() if l.startswith('|')]; rows = [r for r in rows if not re.match(r'^[-: ]+$', r[0]) and r[0] != 'Chi tiết']
    need = 6 if that else 3; len(rows) >= need or E.append(f'nguon.md: mới có {len(rows)} chi tiết, cần ít nhất {need}'); seen = set()
    for r in rows:
        if len(r) != 5: E.append(f'nguon.md: dòng "{r[0][:40]}" phải có 5 cột'); continue
        d, _, src, muc, canh = r; a = f'nguon.md "{d[:45]}"'
        if muc not in MUC: E.append(f'{a}: mức "{muc}" không hợp lệ ({", ".join(MUC)})')
        S = re.findall(r'N\d+', src); [E.append(f'{a}: không có nguồn {k}') for k in S if k not in N]
        if muc in ('đã đọc', 'tóm tắt') and not S: E.append(f'{a}: thiếu nguồn')
        if muc == 'đã đọc' and S and not any(N.get(k) == 'đã đọc' for k in S): E.append(f'{a}: ghi "đã đọc" nhưng nguồn chỉ mới xem tóm tắt')
        if re.match(r'^bỏ:\s*\S', canh): continue
        ids = [x.strip() for x in canh.split(',') if x.strip()]; ids or E.append(f'{a}: cột Cảnh trống (ghi id cảnh, hoặc "bỏ: lý do")')
        for x in ids: x in scenes or E.append(f'{a}: không có cảnh "{x}"')
        seen |= set(ids)
        if ids and muc == 'chưa rõ': W.append(f'{a}: chưa xác nhận mà đã đưa vào phim')
    if that: [W.append(f'cảnh {s}: không có chi tiết nào trong nguon.md') for s in scenes if s not in seen]
    n = sum(len(r) == 5 and r[3] == 'tóm tắt' for r in rows); n and W.append(f'nguon.md: {n}/{len(rows)} chi tiết mới xem qua tóm tắt tìm kiếm, chưa mở trang gốc')
    return E, W
if __name__ == '__main__':
    name = sys.argv[1]; p = f'{R}/phim/{name}/nguon.md'
    if '--mau' in sys.argv:
        if os.path.exists(p): sys.exit(f'đã có {p}')
        os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write(MAU); print(p); sys.exit()
    j = f'{R}/phim/{name}/phim.json'; E, W = kiem(name, [s.get('id') for s in json.load(open(j))['scenes']] if os.path.exists(j) else [])
    if not os.path.exists(j): E = [e for e in E if 'không có cảnh' not in e]
    [print('⚠️ ', w) for w in W]; [print('❌', e) for e in E]; print('Research:', 'KHÔNG ĐẠT' if E else 'ĐẠT'); sys.exit(bool(E))
