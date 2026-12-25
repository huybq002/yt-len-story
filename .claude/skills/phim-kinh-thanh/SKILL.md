---
name: phim-kinh-thanh
description: Làm phim hoạt hình búp bê len kể truyện Kinh Thánh (Giáng sinh, Phục sinh, Nô-ê, Đa-vít, Giô-na, dụ ngôn, các thánh…) hoàn chỉnh từ một ý tưởng, đúng theo bản văn, có người kể chuyện và giọng nhân vật VieNeu. Dùng ngay khi ý tưởng phim/video/Shorts/TikTok có liên quan đến Kinh Thánh, Chúa Giê-su/Giêsu, Đức Mẹ, thiên sứ, Tin Mừng, giáo lý thiếu nhi, trường Chúa nhật, lễ Giáng sinh hay Phục sinh, kể cả khi người dùng chỉ nói "làm video như phim Giáng sinh". Truyện không liên quan Kinh Thánh thì dùng lam-phim.
---

# Phim truyện Kinh Thánh bằng búp bê len

Skill này là lớp riêng cho thể loại, đặt trên skill `lam-phim`. **Đọc `.claude/skills/lam-phim/SKILL.md` trước và làm đủ các bước ở đó**; bên dưới chỉ ghi phần khác hoặc thêm. Chỗ nào hai bên khác nhau thì theo file này.

Phần lớn công thức trong `python3 tools/mau.py` lấy từ phim Giáng sinh nên dùng được ngay cho thể loại này.

Mẫu đã hoàn chỉnh của thể loại: `phim/giang-sinh/` (nguồn, kịch bản, `phim.json`). Mở ra xem trước khi viết.

## Mặc định của thể loại

| Mục | Mặc định | Vì sao |
|---|---|---|
| Khung, độ dài | 9:16, 90–175 giây | Đủ diễn biến. Shorts và nhiều nơi giới hạn 3 phút, nên giữ dưới 180 giây tính cả đoạn kết |
| Chữ | không tên phim, không phụ đề | hình sạch; chỉ bật `"chu": true` khi được yêu cầu |
| Tiếng | một người kể (nữ) + nhân vật nói lời mình bằng VieNeu | |
| Cảnh | 12–19 cảnh, 2–4 cú máy một cảnh | |
| Kể chi tiết | kể trọn câu chuyện, không tóm ý chính: chuyện xảy ra trước và sau, nơi chốn, thời điểm, từng nhân vật, lời đối đáp, phong tục cần biết; Chúa Giê-su đi đâu thì Nhóm Mười Hai theo đó | luật của người dùng. Đọc cả đoạn liền trước, liền sau và các sách song song; mỗi dữ kiện thêm vào có một dòng trong `nguon.md` |
| Tên riêng | **phiên âm Công giáo Việt Nam**: Giê-su, Ma-ri-a, Giu-se, Bê-lem, Na-da-rét, Gáp-ri-en, Hê-rô-đê, Giê-ri-khô, Gia-kêu, Gio-an, Mát-thêu, Mác-cô, Chúa Thánh Thần | luật của người dùng; tên chưa có ở đây thì tra https://ktcgkpv.org/bible/names-transliteration (riêng Gia-kêu viết theo người dùng, bảng ghi Da-kêu) |

## 1. Tra bản văn

Người xem thể loại này thuộc truyện; thiếu hay sai một chi tiết là họ nhận ra ngay. Đây là lỗi đã từng bị chê ở phim đầu tiên.

1. Xác định **mọi đoạn** kể chuyện đó, kể cả bản song song (Giáng sinh nằm ở cả Lu-ca lẫn Mát-thêu, mỗi sách kể một nửa). Đọc trọn đoạn, thêm vài câu trước và sau.
2. Đọc ít nhất hai bản dịch:
   - Tiếng Việt: `https://www.biblegateway.com/passage/?search=Luke+2%3A1-20&version=VIET` (Bản Phổ Thông).
   - Tiếng Anh, tải được bằng lệnh: `curl -s "https://bible-api.com/luke%202:1-20"` (World English Bible, không bản quyền). Sách có số thì cách ra: `1%20samuel%2017:40`. Gọi dồn dập sẽ bị chặn, để cách nhau 2 giây.
3. Chép danh sách diễn biến vào `nguon.md` theo thứ tự, ghi câu ở cột "Chỗ ghi". Chi tiết bỏ phải có lý do, ví dụ quá nặng cho trẻ em hay mở nhánh không kể tiếp.
4. Đọc `references/de-ke-sai.md`: gợi ý truyện hợp bộ dựng hình và chỗ dân gian hay kể khác bản văn. Truyện không có trong đó thì tự tra.

Bản dịch tiếng Việt hiện đại còn bản quyền: diễn lại bằng câu của mình. Không thêm điều dạy riêng của một giáo phái; người dùng nêu truyền thống của họ thì theo đó.

## 2. Viết lời

- **Người kể** lo việc xảy ra, thời gian, nơi chốn. **Nhân vật** chỉ nói câu mà bản văn cho họ nói, rút ngắn, giữ ý. Câu tự nghĩ ra ghi "thêm vào" trong `nguon.md`.
- Bản văn không ghi lời thì để im lặng và diễn bằng mặt (Giô-sép không có câu nói nào trong Kinh Thánh).
- Lời của Thiên Chúa hay Chúa Giê-su: chỉ câu có trong bản văn, đừng biến tấu cho vui.
- 90 giây ≈ 200 từ, 175 giây ≈ 410 từ, tính cả lời thoại. Chạy `python3 tools/audio.py <slug>` để biết độ dài thật rồi mới chỉnh cú máy.
- Câu kết: một ý lấy từ chính bản văn (phim Giáng sinh kết bằng nghĩa của tên Em-ma-nu-ên), không giảng thêm.
- Cảnh bạo lực (thập giá, Gô-li-át, bầy sư tử): kể bằng bóng, bầu trời, nét mặt người chứng kiến. Người xem gồm trẻ nhỏ, và búp bê bị thương trông rất nặng nề.

## 3. Nhân vật và giọng

Lấy sẵn từ `assets/nhan-vat.json` (chép khối cần dùng vào `cast`). Đây là dàn đã dựng thành phim; dùng lại để Ma-ri của phim này trông giống Ma-ri của phim khác.

`maria`/`maria0` (đang mang thai), `giuse`, `be`, `thiensu`, `ts2`–`ts5` (thiên sứ nhỏ), `muc1`–`muc3` (người chăn chiên: cao, già, cậu bé), `nha1`–`nha3` (nhà thông thái), `herot` (vua), `sugia` (sứ giả), `lua`, `cuu1`, `cuu2`, `lacda`, `giesu` (Chúa Giê-su người lớn), `thayluat`, `nguoinghe`, `nan` và `nan_bang` (người bị nạn, trước và sau khi băng), `cuop1`, `cuop2`, `thayte`, `levi`, `sama`, `chuquan`.

Người chăn vác chiên: `"hold": "lamb"` (chiên vắt qua hai vai), đừng tự ghép bằng `build`; người đứng cạnh cách ít nhất 1.5 vì đầu chiên ló ra; cú `medium` đặt `"dist": 1.42` để không cắt mất đầu chiên.

Vai mới: đổi `shape`, màu áo, râu tóc, một món nhận diện; da ngăm và nâu như người vùng Trung Đông. Hào quang (`halo`) chỉ dành cho thiên sứ, trừ khi người dùng muốn khác.

Giọng VieNeu đã thử với tên Kinh Thánh:

| Vai | Giọng | speed |
|---|---|---|
| thiên sứ, vai uy nghi | Thiền Tâm Đức | 1 (vốn đã chậm) |
| Đức Maria (người dùng đã nghe và chọn, giữ cho mọi phim) | Mỹ Duyên | .88 |
| phụ nữ khác | Trúc Ly, Quỳnh Anh, Ngọc Linh | .86 |
| Chúa Giê-su (người dùng đã nghe và chọn, giữ cho mọi phim) | Đức Trí | .9 |
| đàn ông | Quốc Tuấn | .92 |
| ông già | Phạm Tuyên, pitch −1.5 | .93 |
| cậu bé | Đoan Trang, pitch +3 | .92 |
| thiên sứ nhỏ | Ngọc Huyền; Đoan Trang, pitch +1 | .86 |

Tung hô đồng thanh: `[ts2+thiensu+ts4] Vinh danh Thiên Chúa…`, id đứng đầu là giọng chính (to nhất, quyết định nhịp), nên để vai đọc rõ nhất lên trước.

**Nghe lại bằng máy** sau mỗi lần đổi lời hay giọng, vì VieNeu đôi khi đọc sai tên riêng:

```bash
bash .claude/skills/phim-kinh-thanh/scripts/nghe-lai.sh <slug>                  # thêm id cảnh để chỉ nghe cảnh đó
```

Công cụ này cho máy chép lời từng câu thoại rồi so với kịch bản. Câu `NGHỜ` thì đổi giọng hoặc viết lại câu; câu `ổn` vẫn đọc dòng `lệch`, vì câu dài sai một từ vẫn được điểm cao. Lần đầu nó tự cài mô hình nghe (vài trăm MB đến 1,5 GB); chạy lúc máy đang dựng phim thì rất chậm, nên nghe xong rồi mới dựng. Máy hay chép tên riêng sang tiếng Anh ("Mary", "Gesu"): điều đó không có nghĩa là đọc sai. Điểm số chỉ để lọc; bạn không nghe được thì nói thật với người dùng và nhờ họ nghe các tên riêng.

## 4. Hình

- Đọc bảng "Truyện và bối cảnh" trong `references/de-ke-sai.md` để chọn `set`. Truyện thời Chúa Giê-su dùng `stone-home`, `nazareth`, `jerusalem`, `temple-gate`, `temple`, `bethlehem`; không dùng `room`, `village`, `countryside`.
- Khung cảnh liền mạch: chuồng lúc sắp sinh, lúc sinh, người chăn chiên đến và lúc các nhà thông thái dâng lễ là **cùng một chuồng** (`stable`, cùng `seed`). Mát-thêu 2:11 ghi là "nhà", nhưng người dùng muốn liền một nơi như hang đá quen thuộc; lời kể chỉ nói "đến nơi", và ghi "thêm vào" trong `nguon.md`.
- Thiên sứ hiện ra: `weather: "sparkle"`, đạo cụ `glory`, cú trước để `hush`. Người thấy thiên sứ phải **sợ trước, mừng sau**, đúng như bản văn.
- Khăn trùm che mặt khi xoay quá 45°: người đội khăn quay về phía máy nhiều hơn người đối diện.
- Ai đang nói thì cú máy phải thấy miệng người đó. Thiên sứ nói trong mơ mà cú máy ở mặt người ngủ thì giữ mắt nhắm đến hết lời, rồi mới đổi nét mặt bằng `at`.
- Một giờ trong ngày cho cả phim; chỉ đổi `time` khi lời kể nói ra (`check.py` chặn). Không dùng `fx: "warm"` ngoài trời ban ngày.
- Việc lời kể nhắc thì diễn đủ bằng đạo cụ và động tác, mỗi bước một cú máy 2–3 giây (thợ mộc: cưa → bào → đóng búa → lau trán → rời đi). Thiếu động tác, đạo cụ thì thêm vào engine.
- Không cú máy nào quá 5 giây (`audio.py` cảnh báo). Đoàn người, đám đông thì cho đi thật, cắt 2–3 cú.
- Mắt mở to (`awe`, `surprised`) chỉ dùng cho khoảnh khắc lớn; mắt khép nửa cho lúc cầu nguyện, dịu dàng.
- Nhân vật đổi vai (Ma-ri trước và sau khi sinh) dùng hai id, giữ nguyên màu áo.

## 5. Trước khi giao

Ngoài danh sách của `lam-phim`, soi thêm:

- [ ] Đã làm mục "Soi trước khi giao" trong `docs/luat-tu-gop-y.md`.
- [ ] Từng câu kể và câu thoại dò được về một dòng trong `nguon.md`.
- [ ] Hình không nói điều bản văn không nói (số người, đồ vật, con vật); thứ thêm vào đã ghi rõ.
- [ ] Tên riêng viết một kiểu trong cả phim.
- [ ] `nghe-lai.sh` không còn câu `NGHỜ` chưa xem.
- [ ] Tổng dưới 180 giây, file dưới 100 MB. Phim gần 3 phút thì dựng với `MAXRATE=3800k bash tools/dung-phim.sh <slug>`. Không có GPU mất khoảng 2 giờ; chạy nền, bị ngắt thì chạy lại đúng lệnh.
- [ ] Trong tin gửi người dùng: đoạn Kinh Thánh đã dùng, chi tiết bỏ, chi tiết thêm vào.

## Sau khi người dùng duyệt

Người dùng nói video OK → làm tài liệu đăng YouTube theo `docs/dang-youtube.md`. Video gửi lần đầu để xem và góp ý thì chưa làm.
