# Trạng thái dựng — 30/12/2026

- Kịch bản: 17 cảnh, 51 cú máy, 412 từ; check.py ĐẠT. Hai ID con thứ dùng chung giọng có chủ ý.
- Tiếng khóa theo timeline: AAC 48 kHz stereo, 160,833 giây. ASR 24 câu, 0 câu nghi ngờ; đã giảm gain 0,9 dB, đo -15,0 LUFS, đỉnh -1,5 dBFS. ASR không thay thế cho nghe thủ công.
- Cảnh chia gia tài, chi tiết nhẫn, cảnh tiệc và anh cả đã chỉnh bố cục; xem biên bản duyệt `duyet.md`. Chuyển động kiểm tra toàn bộ, chạy lại các cảnh đổi và sửa điểm khựng gia nhân ở cảnh tiệc.
- Cấu hình dựng GitHub Actions: 1080 × 1920, 30 FPS, maxrate 3800k, 16 phần song song. Khi workflow thành công, nhánh `dung-phim` có MP4 ghép tiếng, ảnh bìa từ giây 1,4, bảng ảnh cuối và báo cáo ffprobe/mux.
- Chưa kiểm chứng thành phẩm cho tới khi workflow hoàn tất: cần xem MP4, hình cỡ thật, nghe tiếng, kiểm tra thời lượng, không đen/đứng/nhảy ngoài chỗ cắt và dung lượng. Chỉ đưa bản đã duyệt lên main.

- Đã duyệt 3 ảnh cho mỗi cú máy (153 ảnh mẫu), không còn cảnh báo che mặt/lệch khung. Biên bản trên là duyệt trước render, không phải duyệt MP4.
