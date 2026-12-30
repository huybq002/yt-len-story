# Trạng thái dựng

- Nguồn và kịch bản đã viết; `tools/nguon.py` và `tools/check.py` đã ĐẠT.
- 17 cảnh, 49 cú máy, 412 từ. Timeline im lặng ước lượng 146 giây (chưa phải thời lượng phim); dùng tiếng thật để cân chỉnh về mục tiêu 165–175 giây.
- Cảnh con thứ đổi trang phục dùng hai ID chung giọng Minh Đức có chủ ý.
- Chưa có âm thanh hoàn chỉnh, chưa nghe lại, chưa duyệt hình đầy đủ và chưa có MP4. `duyet.md` là mẫu chưa chấm, không phải biên bản đạt.
- Giữ nguyên engine và pipeline của repo. Không kích hoạt GitHub Actions dựng hình khi chưa hoàn thành các cửa duyệt.

## Tiếp tục trên máy có đầy đủ môi trường repo
```bash
P=nguoi-cha-van-doi-con
bash tools/setup.sh
python3 tools/check.py "$P"
python3 tools/audio.py "$P"
bash .claude/skills/phim-kinh-thanh/scripts/nghe-lai.sh "$P"
bash tools/soi.sh "$P"
# Mở ảnh từng cảnh, sửa và điền duyet.md theo đúng kết quả thật.
python3 tools/duyet.py "$P"
bash tools/muot.sh "$P"
MAXRATE=3800k bash tools/dung-phim.sh "$P"
# Hoặc theo quy trình dựng GitHub sau khi đã duyệt.
```
Trích ảnh bìa từ phim hoàn chỉnh, kiểm video và cập nhật tài liệu YouTube trước khi giao.
