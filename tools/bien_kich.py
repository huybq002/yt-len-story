"""Soi lời kể: có đang đọc lại nguồn thay vì kể chuyện không, bối cảnh có lặp hay lạc xứ không. check.py tự gọi (chỉ nhắc, không chặn)."""
import re
THE = re.compile(r'\[([^\]]*)\]')
GIAO = re.compile(r'^\s*(vì |theo luật|luật|đến ngày|tám ngày|bấy giờ|hồi ấy|ngày xửa|ngày xưa|vào thời|thuở ấy)', re.I)
THAY = 'nhìn nghe chạm bước run tay mắt nắng gió đêm sáng tối tiếng lặng im ôm nắm đường phố cửa đèn lửa lạnh ấm bụi chân khóc cười nước mưa mùi thở nhỏ'.split()
NOI = re.compile(r'\b(nhưng|vì thế|thế rồi|rồi|bỗng|cho đến|đúng lúc|chính hôm|trong lúc|trong khi|vậy mà|từ đó|cũng chính|nay)\b', re.I)
AU = {'room', 'village', 'countryside', 'garden'}   # rèm cửa kính, mái ngói nhọn, tre: không phải xứ Do Thái
def ke(s):   # chỉ lời người kể, từng cú máy
    o = []
    for p in s.get('vo', '').split('|'):
        x = THE.split(p); o.append(' '.join([x[0]] + [t for w, t in zip(x[1::2], x[2::2]) if w == 'ke']).strip())
    return o
def kiem(F, nguon=''):
    S = [s for s in F['scenes'] if s.get('vo')]; W = []
    if len(S) < 4: return W
    K = [ke(s) for s in S]; dau = next((x for k in K for x in k if x), '')
    if GIAO.match(dau): W.append(f'lời: câu mở phim "{dau[:44]}…" là câu giới thiệu; mở bằng một người đang muốn, đang chờ hay đang sợ điều gì')
    kho = [s['id'] for s, k in zip(S, K) if len(' '.join(k).split()) > 14 and not set(re.findall(r'\w+', ' '.join(k).lower())) & set(THAY)]
    if len(kho) > len(S) * .3: W.append(f'lời: {len(kho)} cảnh chỉ có thông tin, không có gì để thấy, nghe hay chạm ({", ".join(kho[:6])}): thêm một chi tiết cụ thể đang có trên hình')
    roi = [s['id'] for s, k in zip(S[1:], K[1:]) if k and k[0] and not NOI.search(' '.join(k))]
    if len(roi) > len(S) * .55: W.append(f'lời: {len(roi)} cảnh không nối với cảnh trước (nhưng, vì thế, đúng lúc ấy…), nghe như gạch đầu dòng: {", ".join(roi[:6])}')
    if not any(not p.strip() for s in S for p in s['vo'].split('|')): W.append('lời: không có cú máy nào im lặng; để hình tự kể ở khoảnh khắc lớn nhất (ô trống trong "vo" kèm "dur")')
    G = [(s.get('set'), s.get('time', 'day')) for s in F['scenes']]; d = 1
    for i in range(1, len(G)):
        d = d + 1 if G[i] == G[i - 1] else 1
        if d == 5: W.append(f'bối cảnh: từ cảnh {F["scenes"][i - 4]["id"]} có từ 5 cảnh liền cùng {G[i][0]}/{G[i][1]}; đổi góc trong cùng nơi (cổng, sân, trong nhà), giờ giấc hoặc "fx"')
    if re.search(r'Lu-ca|Mát-thêu|Mác-cô|Gio-an|Sáng [Tt]hế|Xuất [Hh]ành|Sa-mu-ên|Kinh Thánh', nguon):
        la = [f'{s["id"]} ({s["set"]})' for s in F['scenes'] if s.get('set') in AU]
        if la: W.append(f'bối cảnh: nhà cửa không đúng xứ Do Thái ở {", ".join(la[:6])}; dùng stone-home, nazareth, jerusalem, temple-gate, bethlehem')
    return W
