# Hướng dẫn cho phiên mới (đọc trước khi làm video)

Dự án Remotion 4.0.549 làm MV hoạt hình dọc 1080x1920 cho TikTok từ bài hát người dùng gửi.
Trả lời người dùng bằng **tiếng Việt**. Đọc `STYLE_NOTES.md` trước khi dựng: đó là các bài học tích lũy.

## Cài đặt
```
npm install
pip install sherpa-onnx librosa soundfile scipy
```
Model nhận dạng giọng tiếng Việt (không có trong repo, ~70MB): `sherpa-onnx-zipformer-vi-int8-2025-04-20`
từ trang releases `asr-models` của k2-fsa/sherpa-onnx trên GitHub, giải nén vào scratchpad.

## Quy trình một bài
1. Chép mp3 vào `public/songN.mp3`; `ffmpeg -i public/songN.mp3 -ac 1 -ar 16000 sN.wav`.
2. Lời + mốc thời gian từng chữ: `python3 tools/tok.py <model_dir> sN.wav <start> <end>`.
3. Nhịp + độ mở miệng: xem đoạn python tạo `src/beats11.ts` / `src/env11.ts`
   (librosa beat_track; band-pass 300–3000Hz, RMS mỗi khung 30fps, chia phân vị 97, clip((x-0.25)/0.75), làm mượt 3).
4. Tạo `src/hookN.tsx` theo khuôn `src/hook11.tsx` (START/END, CUTS = [Scene, giây trong bài, kiểu chuyển]),
   đăng ký trong `src/Root.tsx`. Tái dùng nhân vật/bối cảnh đã export từ hook7–hook11.
5. Kiểm tra: `npx tsc --noEmit -p .` và ảnh tĩnh `node .stills.mjs <CompId> <thư_mục> 1.5 4 ...` (giây), ghép bảng bằng ffmpeg tile.
6. Render: `npx remotion render <CompId> out/x.mp4 --concurrency=1 --browser-executable=/opt/pw-browsers/chromium --log=error`
   (~25–30 phút / 90 giây video). Xem bảng ảnh của video rồi mới gửi.

## Các bài đã làm (composition id → file)
- Hook7 Thiên Thần Giáng Trần (hook7), HenGapEmDuoiAnhTrang (hook8, song8)
- AnhDaXungDangVoiEmChua v1 (hook9), AnhDaXungDangV2 + AnhDaXungDang60 (hook10, song9, 1:03→hết / bản 60s anime)
- MatKetNoi (hook11, song10, 2:00→hết, phong cách công nghệ, bản v2 có bối cảnh chi tiết)
- NgamPhaoHoa (hook12, song11 "Rồi Ta Sẽ Ngắm Pháo Hoa Cùng Nhau", 0:37→2:29, đêm giao thừa: pháo hoa `Firework`/`Show`, phản chiếu sông `River`, sân thượng `Roof`, đèn trời, lịch xé, đếm ngược theo beat). Bản NgamPhaoHoa45 = từ 1:22.8; khẩu hình `env12v.ts` mở theo từng chữ (mốc ASR), khép trong nhạc dạo
- Các bài cũ hơn: hook2–hook6 (Không Thể Say, Người Im Lặng, Đáng Lý, Thế Giới Của Anh, Exit Sign, Người Gieo Mầm Xanh).
  Ảnh riêng `public/school*` không đưa lên repo nên các bài đó cần ảnh gốc nếu muốn render lại.

## Quy tắc cứng
- Không gửi email/thông tin cá nhân người dùng ra dịch vụ ngoài; không tải ảnh của họ lên dịch vụ ngoài.
- Không vẽ người thật, logo/thương hiệu thật.
- Video .mp4 không lưu trong repo (quá lớn): gửi file cho người dùng ngay khi xong.
