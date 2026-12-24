# Bảng tra đạo diễn

Dùng khi viết `kich-ban.md` và `phim.json`. Số đo lấy từ các phim người dùng đã duyệt: cứ theo đúng rồi hãy đổi.

## 1. Chọn công thức cho từng cảnh

`python3 tools/mau.py` liệt kê tình huống, `python3 tools/mau.py <tình huống>` in JSON. **Mỗi cảnh bắt đầu từ một công thức**, không viết từ trang trắng: chép, đổi `who`, `set`, lời, đồ vật; giữ vị trí `at`, `place`, cỡ máy, `side`, `at` của nét mặt. Đổi số người hoặc vai thú lớn thì soi lại vị trí.

## 2. Nhịp phim theo độ dài

| Độ dài | Cảnh | Cú máy | Từ (kể + thoại) | Dùng khi |
|---|---|---|---|---|
| 45–60 giây | 5–7 | 16–22 | 100–130 | một ý, 1–3 nhân vật |
| 60–100 giây | 7–11 | 24–36 | 130–220 | truyện dân gian ngắn |
| 100–175 giây | 12–19 | 40–60 | 220–410 | truyện có nguồn, nhiều diễn biến |

Mỗi cú máy 1,5–4,5 giây. Quá 6 giây chỉ cho cú kết. Lời của một cú máy 5–12 từ.

## 3. Cảm xúc → diễn và quay

| Muốn khán giả thấy | `mood` | `do` | Máy | Tiếng |
|---|---|---|---|---|
| sợ | `scared`, trước đó `worried` | `scared shiver shield` | `close` + `handheld` | `heartbeat`, `suspense` |
| ngạc nhiên | `surprised` rồi `awe` | `surprised look-up` | `close` + `push` | `swell`, `breath` |
| buồn, thất vọng | `sad` | `exhale sad look-down` | `close` + `push` chậm | `sigh`, nhạc nhỏ (`musicGain` .5) |
| dịu dàng | `tender` rồi `happy` | `hand-heart comfort cradle hug` | `medium`/`close` + `push` | `coo`, `harp` |
| quyết tâm | `worried` rồi `determined` | `nod`, bước đi | `close`, hoặc `low` | `footstep` |
| vui vỡ òa | `joy laugh` | `cheer clap jump dance` | `full` + `rise`/`pull` | `choir`, `chirp` |
| choáng ngợp | `awe` | `kneel look-up` | người từ sau lưng, `wide`/`epic` | `choir`, `boom` |
| mưu mô, bất an | `sly` | `idle`, liếc bằng `look` | `close`, ít `dutch` | `suspense` |
| bình yên, kết | `peaceful` | `pray idle` | `epic` + `rise` | `bell` |

Nét mặt phải **đổi trong lúc máy đang quay**: đầu cú máy một `mood`, rồi `{"who":…,"mood":…,"at":0.4}`. Người đang nói mắt mở; nhắm mắt sau khi lời xong.

## 4. Chỗ đứng trong khung dọc

| Cảnh có | Vị trí `at` (x, z) | `face` | Máy |
|---|---|---|---|
| 1 người | (0, 0.2) | ±10 | `close`/`medium`, `side` 6 |
| 2 người nói | (−0.72, 0.35) và (0.72, −0.05) | 16 và −14 | `full`, `side` 4 |
| 1 trên cao, 1 dưới | (−0.55, 0.25) và (0.75, −0.45) `y` 0.5 (có cánh) | 20 và −14 | `full`, `side` 0 |
| 3 người | giữa sau (0.1, −1.2), hai bên trước (±1.05, −0.1) | 2, 38, −38 | `full`, `side` 0 |
| 5 người quanh một người | giữa (0, −0.3); sau (−0.82, −0.7), (0.95, −1.05); trước quỳ (1.6, 0.5), (−1.75, 0.6) | xoay vào giữa | `full`, `fg:false` |
| có thú lớn (lừa, ngựa, bò, lạc đà) | thú cách người **từ 1.5**, ví dụ (−1.75, −0.45) với người ở (0, 0.2) | 30 | `full`; cảnh đông thì để thú ngoài khung |
| thú nhỏ | trước và chếch bên, (1.6, 0.5) | xoay vào giữa | không chắn mặt, không chắn em bé |

**Người nằm** (`lie`, `lie-sleep`): `at` là chỗ bàn chân, đầu vươn ra chừng 1,4 về phía ngược hướng `face`. `face: 70` = đầu bên trái, `-70` = đầu bên phải; `face: 0` chỉ thấy đế giày. Cận mặt người nằm dùng `"angle": "top"`. Trên giường: giường `rot` bằng `face`, người `y` 0.34.

**Cưỡi lừa**: xoay lừa 60–65°, người cưỡi `face` 14, để tai lừa không che mặt; đi xa thì quay từ sau lưng (`face: 180`).

**Người đi ngang qua, tránh đi**: đường chạy dọc khung (`path:true`), người đi từ xa về phía máy để luôn thấy mặt.

Người quay nghiêng để nói với nhau thì cú cận dời máy theo (`side` cùng phía mắt nhìn, chừng 25) để thấy đủ hai mắt.

Gậy, chổi, đồ dài cầm tay chắn ngang mắt ở cú `close`/`medium`: đặt `"hold":"none"` cho cú đó.

Cú cận một người trong cảnh đông: `place` người khác ra (3.4, −3) với `"snap": true`, cú sau đặt lại.

## 5. Ánh sáng

- Đêm trong nhà hay ngoài đồng: `{"type":"light","at":[0,1.6],"y":1.7,"i":3,"d":7,"color":"#ffd9a0"}` để thấy mặt. Đêm ngoài trời rộng: `i` 7, `d` 9.
- Khoảnh khắc thiêng liêng: thêm `glory` phía sau nhân vật, `weather":"sparkle"`.
- Đèn hay đồ chỉ cần ở vài cú máy: khóa `only`.

## 6. Giọng

Một người kể (mặc định). Mỗi vai một giọng VieNeu riêng, hợp tuổi và tính cách:

| Vai | Giọng | speed |
|---|---|---|
| phụ nữ dịu dàng | Mỹ Duyên | .88 |
| phụ nữ trẻ, trong | Trúc Ly, Quỳnh Anh | .88 |
| đàn ông | Quốc Tuấn, Minh Đức | .92 |
| ông già, vai uy nghi | Phạm Tuyên (pitch −1.5), Thiền Tâm Đức | .93, 1 |
| trẻ con | Đoan Trang (pitch +3), Trúc Ly (pitch +4) | .92 |

## 7. Lời kể: sai và đúng

| Đừng | Nên |
|---|---|
| "Ngày xửa ngày xưa, có một chú thỏ sống trong khu rừng rất đẹp." | "Suỵt! Thỏ Bông sợ nhất là bóng tối." |
| "Thỏ cảm thấy rất sợ hãi và lo lắng." (hình đã cho thấy) | "Ngoài kia, có tiếng ai khóc." (điều hình chưa cho thấy) |
| Bác Cú nói với Thỏ rằng đừng sợ. | "[cu] Đừng sợ, cháu à." |
| "Bài học là chúng ta phải can đảm." | "Can đảm là vẫn bước đi, dù đang sợ." |
| "Bấy giờ ở Giê-ru-sa-lem có một người tên là Si-mê-ôn." (đọc lại câu nguồn) | "Có một cụ già đang chờ một người chưa từng gặp." (người xem muốn biết: chờ ai?) |

## 8. Từ nguồn thành chuyện

Nguồn cho biết **điều gì xảy ra**. Kịch bản phải làm người xem **muốn biết chuyện gì xảy ra tiếp**. Viết theo thứ tự này:

1. **Ai đang chờ, muốn hay sợ điều gì?** Chọn một người để người xem đi cùng (không nhất thiết là nhân vật nổi tiếng nhất), viết vào "Một câu". Câu đầu phim cho thấy điều đó mà chưa trả lời. Được đảo thứ tự kể để có câu mở hay, miễn không đổi sự việc; ghi chỗ đảo vào `nguon.md`.
2. **Sợi chỉ xuyên suốt**: một hình ảnh hay một ý trở lại ở đầu, giữa, cuối (phim Dâng Chúa: chờ đợi → gặp → ánh sáng). Câu cuối phim gọi lại câu đầu.
3. **Mỗi cảnh nối với cảnh trước bằng "nhưng", "vì thế" hoặc "đúng lúc ấy"**, không phải "và rồi". Cột *Nối với cảnh trước* trong `kich-ban.md` không điền được thì bỏ hay gộp cảnh đó.
4. **Mỗi nơi mới một chi tiết giác quan** (tiếng rao, nắng, ánh đèn, bàn tay run), chọn thứ đang có trên hình. Chi tiết nguồn không nói thì ghi "thêm vào". Không thêm lời thoại, phép lạ hay ý nghĩa mà nguồn không có.
5. **Khoảnh khắc lớn nhất thì im**: một ô `vo` trống, `dur` 1,8–2,2, `hush`.
6. **Đọc thành tiếng**: câu dài câu ngắn xen nhau; không ba câu liền mở đầu giống nhau; bỏ tên gọi lặp lại khi hình đã rõ.

`check.py` nhắc khi câu mở là câu giới thiệu, khi nhiều cảnh không có gì để thấy hay nghe, khi các cảnh rời nhau, khi không có chỗ im. Đó là lời nhắc, không phải điểm số: đừng nhét từ cho hết cảnh báo.

## 9. Bối cảnh

- Lập bảng nơi chốn **theo đường đi của câu chuyện** trước khi viết cảnh. Phim 100–175 giây nên có 5–8 nơi hoặc giờ khác nhau. Năm cảnh liền cùng nơi cùng giờ thì đổi: ra cổng, vào nhà, sang chiều, hay một `fx` khác.
- Nơi mới: cú đầu `wide` hoặc `full` cho thấy đang ở đâu, rồi mới vào gần.
- Nhà cửa, đồ đạc đúng **xứ và thời** của truyện. Thời Chúa Giê-su: `stone-home` (trong nhà), `nazareth` (làng trên đồi), `jerusalem` (phố, Đền Thờ ở xa), `temple-gate` (cổng, bậc bán nguyệt), `temple` (sân), `bethlehem`, `stable`, `desert`, `mountain` + `bare`. Không dùng `room` (rèm, cửa kính), `village` (mái ngói nhọn), `countryside` (làng quê Việt) cho truyện này.
- Ánh sáng theo cảm xúc: `fx` `holy`, `solemn`, `warm`; đổi giờ (`dawn`, `sunset`, `night`) khi tâm trạng đổi.
