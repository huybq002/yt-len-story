# Luật rút từ góp ý của người xem

Mỗi dòng là một lỗi đã từng bị chê và phải sửa. Đọc hết trước khi viết phim mới, soi lại trước khi giao. **Người dùng vừa góp ý sửa gì thì sửa xong phải thêm một dòng vào đây**, và nếu máy kiểm được thì thêm luôn vào `tools/check.py`, `tools/mux.py` hoặc engine.

| Đã bị chê | Luật | Ai canh |
|---|---|---|
| Có tên phim, phụ đề trên hình | Hình sạch, không chữ, trừ khi được yêu cầu | mặc định của engine (`chu`) |
| Kịch bản thiếu nhiều chi tiết của truyện gốc | Tra nguồn trước, viết sau; chi tiết bỏ phải có lý do | `check.py` chặn |
| Chỉ có người kể, nhân vật câm | Một người kể, nhân vật nói lời của mình bằng VieNeu | mặc định của skill |
| Giọng Đức Maria không hợp, phải đổi hai lần | Giọng hợp tuổi và tính cách (Đức Maria: nhẹ nhàng, dịu), mỗi vai một giọng; vai chính mới thì gửi 2 giọng đã trộn nhạc để người dùng chọn trước khi dựng | `check.py` nhắc khi trùng hoặc thiếu giọng |
| Nhạc nền lấn giọng | Nhạc luôn dưới giọng rõ rệt | mức mặc định trong `audio.py` |
| Mặt nhân vật bị che, tay dính vào miệng (Giô-sép trong chuồng) | Khung xem thử: thấy trọn mặt người chính, không ai hay con vật nào chắn mặt hay em bé | `render.mjs` cảnh báo + soi mắt |
| Đầu con lừa dính vào đầu Giô-sép ở cảnh cuối | Thú lớn (lừa, lạc đà) vươn cổ ra trước chừng 0,8: đặt cách người ít nhất 1,5, quay đầu ra chỗ trống; cảnh đông người thì để thú ngoài khung. Soi ở đầu và cuối mỗi cú máy (`U=.1,.9`) | `check.py` chặn khi quá gần, `soi.sh` báo "xuyên vào đầu" + soi mắt |
| (tự soi, phim Con chiên lạc) Đồ cầm ghép bằng nhiều khối trông rời từng mảnh | Đồ quan trọng của truyện phải là đạo cụ liền khối trong `engine/props.js`; chưa có thì báo người dùng, đừng ghép tạm cho khoảnh khắc chính | soi mắt |
| Người phụ nữ "mất chân" ở cảnh đầu phim Người Sa-ma-ri (ngồi bệt nên lún vào đất) | `sit` và `kneel` phải là tư thế thật (áo chùng xuống, xòe trên đất), không hạ cả người. Vẫn soi cột "chạm đất" | engine (`poseMorphs` trong `cast.js`) + soi mắt |
| Tên nhân vật sai: "Xa-chê" thay vì "Gia-kêu" | Truyện Kinh Thánh viết tên theo phiên âm Công giáo Việt Nam trong lời kể, lời thoại, tên phim và tài liệu đăng | `check.py` chặn các tên viết kiểu khác |
| Kịch bản chỉ tóm ý chính, thiếu tình tiết; Chúa Giê-su đi một mình | Tra đoạn trước, sau, sách song song và bối cảnh rồi kể chi tiết; có đủ mười hai tông đồ đi cùng | Bảng chi tiết trong `nguon.md` có cột nguồn |
| Mí mắt lồi, đốm trắng lúc mắt mở một nửa | Soi mắt ở lúc mở hẳn, mở nửa, chớp, cúi đầu mỗi khi đụng tới `engine/cast.js` | soi mắt |
| Cùng một nơi mà mỗi lúc một khung cảnh (chuồng lúc sinh, nhà lúc dâng lễ) | Lập danh sách nơi chốn trước; cùng nơi thì cùng `set`, `seed`, màu. Khai trong khóa `noi` | `check.py` chặn |
| Cỏ, hoa treo lơ lửng | Mọi thứ mọc hay đứng trên đất phải lấy độ cao từ `S.floor(x, z)`, gốc cắm dưới mặt đất; không gắn cây cỏ theo máy quay. Người và đồ có `y` mà không có cánh hay chỗ đỡ là lỗi | engine, `check.py` chặn + soi mắt ở cú máy thấp, cú có `rise`/`fall` |
| Video cũ gửi nhầm là bản mới | Chỉ gửi bản vừa dựng xong và đã kiểm tra | soi giờ tệp |
| Người phụ bị mép khung cắt ngang mặt | Người không phải chủ thể thì vào trọn hoặc ra hẳn; không thu khung làm cụt đầu chủ thể | engine (`fit` trong `stage.js`, tắt bằng `camera.fit: false`) + soi mắt |
| Khăn trùm che mặt khi nhìn nghiêng, đè lên em bé | Cửa khăn rộng ra từ ngang mặt trở xuống, thân khăn có nếp và viền gấu | engine (`cast.js`) + soi mắt |
| Kịch bản gần như đọc lại câu Kinh Thánh, thiếu cảm xúc và cảnh vật (người dùng: "cần cải thiện thêm ở phần viết kịch bản và bối cảnh") | Viết theo mục 8 "Từ nguồn thành chuyện" trong `cach-dao-dien.md`: mở bằng một người đang chờ, muốn hay sợ; cảnh nối nhau bằng nhưng / vì thế; mỗi nơi một chi tiết giác quan; khoảnh khắc lớn thì im | `check.py` nhắc (`tools/bien_kich.py`) |
| Bối cảnh lặp và lạc xứ: rèm đỏ, mái ngói nhọn ở xứ Do Thái, một cái sân cho gần hết phim | Mục 9 "Bối cảnh": đúng xứ đúng thời, 5–8 nơi hoặc giờ cho phim dài; thiếu nơi thì dựng thêm `set` | `check.py` nhắc (`tools/bien_kich.py`) |
| (tự soi, phim Dâng Chúa) Người đón em bé mà tay đưa lên trước mũi | `reach` là với lên cao; đón hay trao vật thì cả hai người dùng `give` | soi mắt |
| Sân Đền Thờ trông như đường sỏi | Nơi trang trọng thì lát đá phiến, không dùng đá cuội | engine (`sets.js`, `flags`) |
| "nhân vật cứ bị nhiễu hình ảnh do lông của len" | Sợi len không được mảnh hơn ~1.5 điểm ảnh (xa thì to ra và nhạt đi), chải cùng hướng, mặt trước lờ mờ, chỉ viền dáng mới bông; không cho đầu rung ngẫu nhiên theo từng nhịp | `fuzz()` và `rimmed()` trong `engine/felt.js` |
| (cùng lời góp ý, tự soi thấy thêm) viền đầu lấm tấm chấm sẫm | Da mặt (`soft`) không mọc sợi: lông ngắn 1–2 điểm ảnh chỉ thành hạt; giữ vân len là đủ | `felt()` trong `engine/felt.js` |
| (tự soi thấy) hàng đốm trắng nhấp nháy trên bậc thềm | Điểm sáng vô hạn phải chặn ngay ở vật liệu, không để tới bước xóa phông; soi phim thành phẩm ở **cỡ thật, nhiều khung liền nhau**, bảng ảnh thu nhỏ không thấy được | `rimmed()` trong `engine/felt.js`, `cmp` trong `engine/post.js` |
| "video bị giật giật" | Nhân vật và máy quay cùng đổi ở **mọi khung**, 30 hình/giây; không chốt dáng 12 lần/giây trong khi máy trượt đều. Động tác, hướng nhìn, thế cầm đồ luôn chuyển dần từ cái trước sang cái sau, không nhảy trong một khung | `tools/muot.sh` (tự chạy trước khi dựng, còn nhảy cóc thì không dựng) |
| (cùng lời góp ý) cả khung hình nhảy ở chỗ nối giữa hai máy dựng | Mọi thứ trong khung chỉ được tính từ thời điểm `t`, không từ khung đã vẽ trước đó; giá trị nhớ lại (cache) không được phụ thuộc `t` | `tools/muot.sh` trước khi dựng, `mux.py` đếm lại trên phim thành phẩm |
| "đang sáng, tự nhiên sang buổi chiều" | Cả phim giữ một giờ trong ngày. Chỉ đổi `time` khi lời kể của cảnh đó nói ra (sáng, chiều, tối, đêm…); không dùng `fx: "warm"` ngoài trời ban ngày vì trời ngả chiều | `check.py` chặn đổi `time` mà lời không nói; soi ảnh các cảnh cùng nơi |
| "cảnh cần hành động thì vội, thiếu chi tiết" (Chúa làm thợ mộc) | Việc nào lời kể nhắc thì diễn đủ bằng đạo cụ và động tác thật, mỗi bước một cú máy 2–3 giây (cưa, bào, đóng búa, lau trán, gác đồ, rời đi). Không gói cả nghề vào một dáng đứng. Thiếu động tác hay đạo cụ thì thêm vào engine, đừng thay bằng lời | soi `duyet.md`; `saw plane hammer wipe scoop untie` trong `engine/actions.js` |
| "1 cảnh giữ khá lâu" (người trong thành đổ ra đi tìm Gio-an) | Không cú máy nào quá 5 giây (cú cuối phim 6 giây). Đám đông "kéo đi" thì phải đi thật: có người chạy báo tin, bỏ đồ xuống, đi về phía máy quay, đoàn người đi trên đường, cắt 2–3 cú khác nhau | `audio.py` cảnh báo cú máy giữ quá 5 giây |
| Video xong mà chưa có ảnh bìa và tài liệu đăng đi kèm (25/12/2026) | Gửi video kèm ảnh bìa và tài liệu đăng ngay lần đầu, không đợi "video OK" | Bước 3 của skill `kinh-thanh`, `docs/dang-youtube.md` |

Bước 7 của skill (`tools/soi.sh` + `duyet.md`) bắt soi từng cảnh theo các cột này trước khi dựng.

## Soi trước khi giao

1. Xếp ảnh các cảnh **cùng một nơi** cạnh nhau: nhà cửa, đồ vật, giờ giấc có khớp không?
2. Phóng to nửa dưới khung ở từng cảnh ngoài trời: chân người, cỏ, đá, thú có chạm đất không? có mảng đất trống bất thường không?
3. Phóng to mặt ở từng cú cận: mắt, miệng, tay, có gì che không?
4. Cho máy nghe lại lời thoại (`.claude/skills/phim-kinh-thanh/scripts/nghe-lai.sh <slug>`), xem đỉnh và độ to trong báo cáo của `mux.py`.

| Tay mất khi cầm đồ; hai nhân vật đè hình lúc ôm (Người cha vẫn đợi con) | Giữ vai/tay ngoài thân, điểm cầm đồ phía trước lòng bàn tay, reset mọi khung. Khi ôm, đứng cạnh nhau, chỉ tay phía đối phương hướng tới vai; không ép mặt/thân chồng nhau | `node --test tools/pose-regression.test.mjs` + soi ảnh thật ở mở phim, cảnh cầm đồ và cảnh ôm trước khi duyệt |
