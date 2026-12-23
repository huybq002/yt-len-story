# yt-len-story

Engine làm phim hoạt hình len (three.js + giọng đọc + nhạc tự phối). Người dùng nói tiếng Việt.

- Người dùng đưa một ý tưởng truyện/video → dùng skill `lam-phim`, làm trọn đến MP4, không hỏi lại những gì tự quyết được.
- Người dùng chỉ gõ `kinh-thánh` hoặc `kinh-thanh` (có thể kèm tên truyện) → dùng skill `kinh-thanh`: tự chọn truyện, research, viết kịch bản, dựng video.
- Truyện Kinh Thánh → skill `phim-kinh-thanh` (lớp riêng đặt trên `lam-phim`).
- **Trước khi viết và trước khi giao phim: đọc `docs/luat-tu-gop-y.md`** (các lỗi người dùng từng phải nhắc). Người dùng góp ý sửa thêm điều gì thì sửa xong ghi thêm luật vào đó, kèm kiểm tra tự động nếu máy kiểm được.
- Luôn research trước khi viết hay sửa kịch bản: ghi vào `phim/<slug>/nguon.md`, `tools/check.py` chặn phim chưa có.
- Mặc định: một người kể chuyện (edge-tts) và nhân vật nói lời của mình bằng VieNeu-TTS (thẻ `[id]` trong `vo`).
- Người dùng **duyệt** một video ("video OK") → viết tài liệu đăng YouTube theo `docs/dang-youtube.md`. Bản gửi lần đầu để góp ý thì chưa làm.
- `engine/` máy dựng hình · `tools/` lệnh · `phim/<slug>/` từng phim (nguồn, kịch bản, `phim.json`, MP4) · `build/` tạm, không commit · `docs/ngon-ngu-phim.md` cú pháp `phim.json`.
- **Không biết làm gì tiếp: `python3 tools/buoc.py <slug>`** (báo bước và lệnh kế tiếp). Các cửa kiểm tra (`check.py`, `duyet.py`) không được bỏ qua, nới ngưỡng hay điền cho có.
- Mọi cảnh bắt đầu từ công thức: `python3 tools/mau.py`; bảng tra: `docs/cach-dao-dien.md`.
- Lệnh: `bash tools/setup.sh`, `python3 tools/check.py <slug>`, `bash tools/soi.sh <slug>`, `bash tools/dung-phim.sh <slug> [rộng]`.
- Mọi ngẫu nhiên phải đi qua `rnd()`/`hash()` (nhiều tiến trình cùng dựng một cảnh, hình phải giống hệt nhau). Hình là hàm thuần của thời gian `t`, không tích lũy trạng thái.
- Thêm tên mới vào engine thì chạy `node tools/render.mjs catalog` và cập nhật docs.
