# Trạng thái dựng — 30/12/2026

## Đã hoàn thành
- Nguồn và kịch bản; `tools/check.py` ĐẠT: 17 cảnh, 51 cú máy, 412 từ.
- Hai ID con thứ trước/sau đổi trang phục dùng chung giọng Minh Đức có chủ ý.
- Đã tạo thoại, nhạc và phối bản tiếng theo engine repo; `audio.m4a` (AAC stereo 48 kHz, 3,366,090 byte), 160,833 giây. `timeline.json` là timeline khóa theo tiếng thật.
- ASR faster-whisper trên 24 câu: 0 câu nghi ngờ (xem `kiem-tra-giong.txt`); có một số lỗi nhận dạng âm gần nhau, chưa thay thế cho nghe thủ công.
- Đã điều chỉnh bố trí nhân vật và góc máy ở cảnh chia gia tài, chăn heo, thú lỗi, đón con, tiệc.

## Chưa hoàn thành
- Duyệt hình toàn bộ 51 cú máy chưa đạt cổng: một số ảnh thử còn cảnh báo che mặt; quá trình thử chuyển động gặp lỗi Chromium Target crashed do môi trường dựng. Không ghi đạt giả trong `duyet.md`.
- Chưa chạy render thành phẩm GitHub Actions, chưa có MP4 và thumbnail cuối.
- `tools/ghep-github.sh` đã bổ sung ghép bản tiếng khóa, xuất MP4, ảnh bìa ở giây 1,4, bảng hình và báo cáo kiểm tra trên nhánh `dung-phim` khi có `audio.m4a`. Đây là thay đổi chuẩn bị, chưa kiểm chứng qua render hoàn chỉnh.

## Các bước còn lại
1. Sao chép `timeline.json` vào `build/nguoi-cha-van-doi-con/`, chạy soi hình 3 mẫu mỗi cú máy, sửa cảnh lỗi rồi điền biên bản duyệt sau khi xem thật.
2. Chạy `python3 tools/duyet.py nguoi-cha-van-doi-con`, `JOBS=1 bash tools/muot.sh nguoi-cha-van-doi-con`; kiểm tra tiếng bằng tai.
3. Khi các cửa duyệt đạt, gửi cấu hình dựng Full HD 1080 × 1920, 30 FPS, maxrate 3800k theo quy trình GitHub.
4. Duyệt MP4, báo cáo ffprobe/mux, bảng hình, thumbnail thật từ nhánh dựng; chỉ đưa lên main sau khi thành phẩm đạt.
