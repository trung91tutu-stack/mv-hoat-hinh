# Ghi nhớ phong cách video nhạc (rút ra qua các clip)

- Khung 1080x1920, 30fps, Remotion; mỗi bài một file `src/hookN.tsx`, tái dùng set pieces export từ `hook7.tsx` và nhân vật trong `rig.tsx`.
- Bắt đầu đúng đầu câu hát (hoặc đoạn nhạc dạo ngắn làm tiêu đề) — không cắt giữa chữ. Kết thúc ở cuối một câu trọn ý.
- Tách lời bằng ASR (sherpa-onnx zipformer vi) để lấy mốc thời gian từng chữ; cắt cảnh theo đầu câu.
- Không chạy chữ lời bài hát; thay bằng ~30+ cảnh ngắn 2–4s, minh hoạ sát nghĩa từng câu.
- Xen kẽ cỡ cảnh: toàn (nhân vật nhỏ trong khung cảnh lớn) / trung / cận mặt / cận chi tiết (điện thoại, tay, giày).
- Nhân vật cử động liên tục: đi, chạy, xoay, nhảy, ôm, nắm tay; mắt anime lấp lánh (outfit `eyes: true`).
- Khẩu hình theo giọng hát (ENV từ dải 300–3000Hz); camera giật nhẹ theo beat, mạnh hơn ở điệp khúc.
- Bối cảnh phải chi tiết: nhà nhiều lớp, đèn, neon, cây, đồ đạc trong phòng, phản chiếu nước, đom đóm, cánh hoa.
- Chỉ một mặt trăng mỗi khung (dùng `Stars moon={false}` khi cảnh đã có Moon riêng).
- Kiểm tra bằng contact sheet ảnh tĩnh trước khi xuất, và contact sheet video sau khi xuất.
- Không vẽ logo/thương hiệu thật, không mô phỏng người thật.
- Linh hồn bài hát trước, cảnh đẹp sau: tìm câu chuyện xuyên suốt (vd. ca sĩ đi lên từ vỉa hè, cô gái luôn đồng hành phía sau) rồi mới minh hoạ từng câu theo mạch đó; đổi trang phục theo từng chặng để thấy thời gian trôi.
- Chuyển động đa dạng: chia đôi khung hình, máy quay leo theo cầu thang, lightstick sáng lần lượt, đóng băng thời gian, cuộn phim, bản đồ hành trình, sóng âm nhảy theo giọng.
- Nhân vật đều: mỗi người một bộ đồ suốt video; cô gái luôn = 0.95× tỉ lệ chàng trai, đứng cùng một đường chân (GY) trong cảnh hai người. Tránh dáng ngồi sau ghế (lưng ghế che mặt) — cho đứng trước ghế.
- Bối cảnh không thừa: nền gradient + 1 điểm nhấn mỗi cảnh; ô dù phải gắn vào tay (rHold), không để lơ lửng.
- Bối cảnh "quao" nhưng không rối: mỗi cảnh một set lớn có chiều sâu (3 lớp parallax: phố neon, ga tàu, cầu vượt, núi tuyết, biển, đồng hoa), mưa 3 lớp + giọt trên ống kính, mặt đường ướt phản chiếu đèn, viền sáng nhân vật (drop-shadow), máy quay Cam đẩy/nâng/xoay chậm.
- Một motif xuyên suốt làm mạch nối (vd. chim hạc giấy gấp từ lá thư) để video có "linh hồn".

## Lyric-to-image (learned on "Anh Đã Xứng Đáng" 60s cut)
- Every sung line must be "picturable": turn the verb into an action the viewer can read in 1s
  (strive → studying at 3 a.m., night-shift lifting, bandaged hands; search → "TÌM EM" posters, map with red string
  and crossed-out cities, desert / blizzard / four seasons walking). Pure scenery (crane over sea) only in instrumentals.
- Spin(front, back): front shows at t=0 — to make someone turn TOWARD camera, pass the back view as `front`.

## Anime touch (hook10: Speed, Streaks, Kira, Cumulus, Kan, N8 close-up)
- Action beats get focus lines (Speed) / speed streaks; one shouted caption (Kan) per key verb ("CỐ LÊN!", "TÌM EM!").
- One extreme face close-up at the decision line (Him s≈5.4, y≈4060), wind + focus lines.
- Never put a bloom/flare where the sun sits behind a character — it greys him out.
- A held prop goes ABOVE the head with arms already up; never let it cross the face mid-move.

## Tech / "mất kết nối" look (hook11)
- Kit: Grid (synthwave floor), DigiRain, Glitch (RGB split + slice shift), Holo (cyan hologram), Dissolve (pixels fly up),
  Wifi motif (3 bars → 0 → one last flicker), Phone + Bubble ("Đã xem", "Không gửi được"), Toast, Tower, GTitle, Noise, Scan.
- Story beats as UI states: seen-no-reply, send fails at 99%, retry ×3, draft never sent, "Đang kết nối lại…" forever.
- Never put a glow circle on a face/head; props in a hand must sit ON the palm (check stills).

## Wedding / "một đời" look (hook12)
- rig outfit flags: `gown` (floor-length skirt; left arm redrawn on top), `veil` (veil + pearl tiara), `bow` (bow tie + boutonniere).
- Kit: Arch (flower arch, `sil` for silhouette), Petals, Bouquet (BQ pose), Ring (glint), Bulbs, Chairs + Aisle, Mirror, House, Frame, Mini (a whole scene shrunk into a box: polaroid, season panels, film strip, photo frames).
- A lifetime arc = three outfit stages (wed / life / old: grey hair); the aging walk switches stage with a white flash mid-stride.
- Kiss = ManSide(nod=1) + WomanSide(dir=-1) as silhouettes (brightness 0.18) against a big sun.
- "Rối mắt" fix (hook12 v2): one particle type per scene at half count (petals/hearts only on key beats); no drifting light leak
  (Polish12 = grain + soft vignette); thin rim light; hard cuts inside a chapter, fades only between chapters; one camera move per
  scene, beat punch only in the chorus; fewer, bigger arch flowers; half the guests. Background life instead: Clouds, Birds, Smoke,
  Curtains, flickering windows, swaying lamp, shooting star.
