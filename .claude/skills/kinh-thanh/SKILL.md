---
name: kinh-thanh
description: Lệnh tắt. Người dùng chỉ gõ "kinh-thánh", "kinh-thanh" hoặc "/kinh-thanh" (có thể kèm tên truyện) thì tự chọn truyện, research, viết kịch bản, dựng video hoàn chỉnh rồi gửi để duyệt.
---

# kinh-thánh

Làm trọn một phim truyện Kinh Thánh, không hỏi lại những gì tự quyết được.

1. **Chọn truyện.** Người dùng gõ kèm tên (`kinh-thánh Giô-na`) thì làm truyện đó. Không kèm thì xem `ls phim/` và `git log`, chọn một truyện chưa làm, hợp bộ dựng hình (gợi ý trong `../phim-kinh-thanh/references/de-ke-sai.md`). Báo một câu đã chọn truyện nào rồi làm luôn.
2. **Làm phim** theo `../phim-kinh-thanh/SKILL.md` (đọc cả `../lam-phim/SKILL.md` và `docs/luat-tu-gop-y.md`): research vào `nguon.md` → kịch bản (mục 8, 9 của `docs/cach-dao-dien.md`: kể chuyện, không đọc lại câu Kinh Thánh) → `check.py` → `soi.sh` và xem hình thật → `duyet.md` → dựng 1080p → kiểm bản cuối.
3. **Gửi video kèm ảnh bìa và tài liệu đăng** (làm theo `docs/dang-youtube.md` trước khi gửi). Nói đoạn Kinh Thánh đã dùng, chi tiết đã bỏ hoặc thêm, và chỗ nào cần tai người nghe. Commit và push kịch bản lên `main`.
4. **Chờ duyệt.** Khi người dùng nói OK: push MP4, ảnh bìa và tài liệu đăng lên `main`.
