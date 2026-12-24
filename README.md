# yt-len-story

Nhập một ý tưởng → AI tra cứu nguồn, viết kịch bản, phân cảnh, góc máy, nhân vật, lời kể → dựng ra phim hoạt hình **len chọc stop-motion** có giọng đọc, nhạc, tiếng động. Hình sạch, không chữ (muốn có tên phim và phụ đề thì thêm `"chu": true`).

## Dùng

**Trong Claude Code** (web hoặc máy của bạn), mở repo này rồi gõ:

```
/lam-phim Chú bé chăn trâu nhặt được chiếc lồng đèn biết nói đêm Trung thu
```

Truyện Kinh Thánh có skill riêng, biết tra đúng đoạn, dùng lại dàn nhân vật len và giọng đã thử:

```
/phim-kinh-thanh Người Sa-ma-ri nhân lành, 90 giây
```

hoặc chỉ cần nói "làm phim về …". Muốn khác mặc định thì ghi kèm: "16:9", "90 giây", "giọng nam", "không thoại, chỉ người kể".

**Từ terminal** (đã cài và đăng nhập Claude Code):

```bash
bash tao-phim.sh "Chú bé chăn trâu nhặt được chiếc lồng đèn biết nói"
```

Kết quả nằm ở `phim/<tên>/`: `nguon.md` (đã tra ở đâu, chi tiết nào chắc, chi tiết nào thêm vào), `kich-ban.md` (kịch bản), `phim.json` (bản chỉ đạo máy đọc được), `<tên>.mp4`.

## Tự sửa rồi dựng lại

```bash
bash tools/setup.sh                 # cài đồ, chạy 1 lần
python3 tools/buoc.py <tên>         # đang ở bước nào, làm gì tiếp
bash tools/soi.sh <tên>             # mỗi cú máy 3 ảnh để duyệt, ghi vào phim/<tên>/duyet.md
bash tools/muot.sh <tên>            # dò nhân vật nhảy cóc giữa hai khung hình
bash tools/dung-phim.sh <tên>       # phim 1080p; thêm 540 để ra bản nháp nhanh

# hoặc nhanh hơn nhiều: 16 máy GitHub cùng dựng hình (miễn phí với repo công khai)
bash tools/dung-github.sh <tên>     # đẩy lên, GitHub Actions tự chạy
bash tools/lay-github.sh <tên>      # Actions xong thì tải hình về, ghép tiếng thành MP4
```

Đổi một câu kể hay một góc máy trong `phim.json` thì chỉ những cảnh bị ảnh hưởng được dựng lại. Cú pháp: [docs/ngon-ngu-phim.md](docs/ngon-ngu-phim.md).

## Dùng với model nào

Quy trình không dựa vào model mạnh: hình, giọng, nhạc do máy dựng nên giống nhau; phần model tự quyết đã có công thức cảnh (`tools/mau.py`), bảng tra đạo diễn (`docs/cach-dao-dien.md`), kiểm tra tự động (`tools/check.py`) và cửa duyệt hình (`tools/duyet.py`). Chọn model trong Claude Code bằng `/model`.

## Có sẵn

18 bối cảnh · 6 thời điểm trong ngày · 8 kiểu thời tiết · hơn 35 loài nhân vật · hơn 80 đạo cụ · hơn 50 động tác · 13 nét mặt · 6 cỡ cảnh × 7 góc × 12 chuyển động máy · 13 giọng · 13 kiểu nhạc tự phối · hơn 40 tiếng động.

## Thời gian và giới hạn

- Máy không có GPU: khoảng 1,2–1,5 giây mỗi khung hình 1080p, phim 1 phút mất chừng 30–45 phút. Có GPU: đặt `GPU=1` trước lệnh dựng.
- Giọng người kể lấy từ dịch vụ giọng nói Microsoft Edge nên cần mạng. Giọng nhân vật tiếng Việt dùng VieNeu-TTS chạy ngay trên máy (25 giọng). Dịch vụ Edge không có cam kết bản quyền thương mại rõ ràng: kiểm tra điều khoản trước khi bật kiếm tiền, hoặc thay bằng giọng bạn thu.
- Nhạc và tiếng động do máy tạo; tiếng thú là mô phỏng đơn giản.
- MP4 trên 100 MB không push lên GitHub được (phim 1 phút thường 40–70 MB).

## Phim mẫu

- `phim/tho-bong-so-bong-toi`: chú thỏ sợ bóng tối phải vào rừng đêm cứu chim non.
- `phim/giang-sinh`: Chúa giáng sinh theo Lu-ca và Ma-thi-ơ.
- `phim/nguoi-sa-ma-ri`: người Sa-ma-ri nhân lành theo Lu-ca 10:25-37.
- `phim/gia-keu`: Gia-kêu trèo cây theo Lu-ca 19:1-10, kể cùng Nhóm Mười Hai.
- `phim/con-chien-lac`: dụ ngôn con chiên lạc theo Lu-ca 15:1-7.
- `phim/dang-chua`: Đức Mẹ dâng Chúa Giê-su trong Đền Thờ theo Lu-ca 2:21-40.

## Lệnh tắt

Gõ `kinh-thánh` (hoặc `/kinh-thanh`), có thể kèm tên truyện: tự research, viết kịch bản và dựng video.
