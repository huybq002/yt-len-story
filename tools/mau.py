"""Công thức cảnh lấy nguyên từ các phim người dùng đã duyệt. Chép rồi đổi nhân vật, lời, bối cảnh; giữ số đo vị trí và máy quay.
python3 tools/mau.py                 liệt kê tình huống
python3 tools/mau.py <tình huống>    in JSON của cảnh mẫu
python3 tools/mau.py kich-ban <phim> tạo khung phim/<phim>/kich-ban.md"""
import json, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
G, T, L, S = 'giang-sinh', 'tho-bong-so-bong-toi', 'con-chien-lac', 'nguoi-sa-ma-ri'
M = {
 'mo-dau-so-hai': (T, 'phong-ngu', 'mở phim: một nhân vật, một nỗi sợ, mặt đổi dần từ sợ sang quyết tâm'),
 'su-la-hien-ra': (G, 'truyen-tin', 'im lặng nín thở → nhân vật kỳ lạ hiện ra → sợ → nghe → đáp lời'),
 'bao-tin-trong-mo': (G, 'giac-mo', 'một người ngủ, tiếng nói trong mơ, rồi tỉnh dậy và quyết định'),
 'hai-nguoi-noi': (T, 'bac-cu', 'hai người đối thoại: cận người nghe, vừa người nói, cả hai, cận phản ứng'),
 'an-ui': (T, 'chim-non', 'gặp người đang khóc, lại gần, an ủi, cùng cười'),
 'ba-nguoi-noi': (G, 'he-rot', 'một người ở giữa phía sau, hai người hai bên phía trước, có mưu tính'),
 'ra-lenh-dam-dong': (G, 'chieu-chi', 'người có quyền tuyên bố, người dân nghe và lo lắng'),
 'di-duong-xa': (G, 'len-bet-le-hem', 'hai người đi bộ, kết bằng toàn cảnh rộng'),
 'chay-ca-nhom': (G, 'len-duong', 'cả nhóm chạy ngang, rồi chạy về phía máy'),
 'vao-noi-dang-so': (T, 'vao-rung', 'một người nhỏ bé bước vào nơi tối'),
 'go-cua-bi-tu-choi': (G, 'go-cua', 'cận tay gõ cửa → hai người chờ → mặt thất vọng'),
 'gap-con-vat': (G, 'chuong-chien', 'bước vào nơi có thú lớn, thú đứng cách người 1,8'),
 'quay-quan-mot-em-be': (G, 'mang-co', 'nhóm người quỳ quanh một vật nhỏ, rồi cận vật đó, rồi cận mẹ'),
 'ra-doi-khoanh-khac-lon': (G, 'ra-doi', 'im lặng → khoảnh khắc lớn → hạnh phúc → toàn cảnh'),
 'dam-dong-binh-yen': (G, 'canh-dong', 'mở cảnh toàn, một nhóm quanh đống lửa ban đêm'),
 'cao-trao-choang-ngop': (G, 'thien-su', 'im lặng → bùng sáng → cả nhóm sợ → mừng → cả hai bên trong một khung rộng'),
 'dong-ca': (G, 'thien-binh', 'năm nhân vật xếp hai hàng so le cùng hát'),
 'dang-qua': (G, 'dang-le', 'năm người quanh nhân vật chính, không ai che ai'),
 'nhin-len-troi': (G, 'sao-dan-duong', 'từ sau lưng nhìn lên, rồi thấy mặt ngước lên'),
 'giang-day-ngoai-troi': (L, 'hoi', 'người thầy đứng giữa sau, người ngồi nghe và người phản đối hai bên'),
 'tim-kiem': (L, 'tim', 'toàn cảnh nhỏ bé → cận mệt mỏi → im lặng, thấy thứ cần tìm → cận mừng rỡ'),
 'vac-ve-nha': (L, 'thay', 'quỳ xuống ôm, vác lên vai, đi về'),
 'xom-gieng-chung-vui': (L, 've', 'người về giữa phố, hai người hai bên ngạc nhiên rồi reo vui'),
 'bi-tan-cong': (S, 'cuop', 'kẻ xấu ập tới, chỉ thấy vẻ dữ chứ không thấy đánh, rồi nạn nhân nằm lại'),
 'thay-roi-lo-di': (S, 'te', 'có người đi tới, nhìn thấy người gặp nạn, rồi tránh sang bên kia đường'),
 'cham-soc-vet-thuong': (S, 'bang', 'quỳ xuống, xoa dầu, băng bó'),
 'cuoi-lua-ra-di': (S, 'cho', 'người yếu cưỡi lừa, người kia đi bộ, khuất dần'),
 'thuc-canh-giuong': (S, 'quan', 'người ngủ trên giường, người kia chăm sóc'),
 'ket-tran-day-hy-vong': (T, 'ngoi-sao', 'hai bạn cùng nhìn lên, máy nâng, reo vui'),
 'ket-am-ap': (G, 'em-ma-nu-en', 'cận → hai người → máy nâng dần lên bầu trời, chào người xem'),
}
KB = '''# <Tên phim>

**Một câu:** <ai> muốn <gì> nhưng <vướng gì>, cuối cùng <thay đổi thế nào>.
**Câu mở phim:** <cho thấy điều người ấy chờ, muốn hay sợ; chưa trả lời>
**Sợi chỉ xuyên suốt:** <hình ảnh hay ý trở lại ở đầu, giữa, cuối>
**Thông điệp:** <một câu, nói ra tối đa một lần ở cuối>
**Độ dài:** <giây> → <số từ = giây × 2,2>

## Nhân vật
| id | tên | là ai, muốn gì | dáng (`shape`) | màu áo, món nhận diện | giọng |
|---|---|---|---|---|---|

## Nơi chốn
Mỗi nơi trong truyện một khung cảnh cố định. Quay lại nơi cũ thì dùng đúng `set` + `seed` cũ và khai vào khóa `noi`.
| nơi (theo đường đi của chuyện) | set | seed, màu, giờ | một điều thấy, nghe hay chạm được ở đây | các cảnh ở đó |
|---|---|---|---|---|

## Nhịp phim
| phần | tỉ lệ | cảnh nào | khán giả cảm thấy gì |
|---|---|---|---|
| Móc | 0–8% | | tò mò, lo |
| Rắc rối | 8–30% | | |
| Thử, vấp, gặp người giúp | 30–65% | | |
| Cao trào (trước đó một cú `hush`) | 65–85% | | |
| Kết dư vị | 85–100% | | ấm lòng |

## Phân cảnh
| cảnh | công thức (`tools/mau.py`) | nối với cảnh trước: nhưng / vì thế / đúng lúc ấy | chuyện xảy ra | lời kể và lời thoại, `/` là chỗ cắt hình | nét mặt đổi từ → sang | tiếng |
|---|---|---|---|---|---|---|
'''
def gon(s):
    f = lambda x: json.dumps(x, ensure_ascii=False); o = ['{'] + [f'  {f(k)}: {f(v)},' for k, v in s.items() if k not in ('actors', 'props', 'shots')]
    for k in ('actors', 'props', 'shots'):
        if s.get(k): o += [f'  "{k}": ['] + ['    ' + f(x) + ',' for x in s[k]]; o[-1] = o[-1][:-1]; o.append('  ],')
    o[-1] = o[-1].rstrip(','); return '\n'.join(o + ['}'])
if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: [print(f'{k:26}{v[2]}') for k, v in M.items()]; sys.exit()
    if a[0] == 'kich-ban':
        p = f'{R}/phim/{a[1]}/kich-ban.md'
        if os.path.exists(p): sys.exit(f'đã có {p}')
        os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write(KB); print(p); sys.exit()
    if a[0] not in M: sys.exit(f'không có "{a[0]}". Có: ' + ', '.join(M))
    f, c, d = M[a[0]]; F = json.load(open(f'{R}/phim/{f}/phim.json')); s = next(s for s in F['scenes'] if s['id'] == c); print(f'// {d}  (phim {f}, cảnh {c})'); print(gon(s))
