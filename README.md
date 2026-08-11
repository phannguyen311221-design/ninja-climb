# Leo Núi Ninja

**Chơi ngay: <https://phannguyen311221-design.github.io/ninja-climb/>**

Game leo núi kiểu *Getting Over It with Bennett Foddy*, có màn chọn nhân vật lấy cảm hứng từ Naruto.
Chạy thẳng trên trình duyệt, không cần cài gì.

## Chạy khi đang sửa code

```bash
python3 /Users/vjppro/Documents/game/serve.py
```

Rồi mở <http://localhost:8777>. Server này tắt cache, sửa file xong tải lại là thấy ngay.
(Mở thẳng `index.html` bằng `file://` cũng được nhưng một số trình duyệt chặn `localStorage`
nên sẽ mất tính năng lưu kỷ lục.)

## Đóng gói để chia sẻ

```bash
python3 /Users/vjppro/Documents/game/build.py
```

Gộp toàn bộ CSS + 5 file JS vào một file HTML duy nhất (~71 KB), sinh ra 2 bản trong `dist/`:

| File | Dùng làm gì |
|---|---|
| `leo-nui-ninja.html` | Bản đầy đủ. Gửi thẳng cho bạn bè, hoặc up lên bất kỳ host tĩnh nào. Mở bằng trình duyệt là chơi. |
| `artifact-fragment.html` | Bản bỏ khung `<html>/<head>/<body>`, dùng cho Artifact trên claude.ai. |

Sửa code xong nhớ chạy lại `build.py` — bản trong `dist/` không tự cập nhật.

## Cập nhật trang đã đăng

Trang chạy trên GitHub Pages, nhánh `main`, thư mục gốc. Quy trình:

```bash
python3 /Users/vjppro/Documents/game/build.py
git add -A && git commit -m "..." && git push
```

`build.py` tự gắn `?v=<băm nội dung>` vào từng link CSS/JS trong `index.html`. **Đừng bỏ bước này** —
GitHub Pages cache asset 10 phút, không đổi URL thì người đã ghé trang vẫn chạy code cũ. GitHub mất
khoảng 30–60 giây để build lại; bản HTML gốc cũng bị cache tối đa 10 phút nên người cũ sẽ thấy bản
mới chậm hơn người mới.

## Cách chơi

- Di chuyển **chuột** (hoặc kéo ngón tay trên điện thoại) — cây búa bám theo con trỏ.
- Móc đầu búa vào đá rồi **đẩy / kéo** để hất mình lên. Không có nút nhảy.
- Búa có tầm với giới hạn: đưa chuột ra xa thì búa duỗi hết cỡ, đưa lại gần thì búa co.
- Đích: chạm lá cờ trên đỉnh, cao **57.1 m**.
- `R` chơi lại · `ESC` về menu · `M` tắt/bật tiếng (nhớ lựa chọn cho lần sau).

Hai chế độ: **Cổ điển** (rơi là mất hết, đúng bản gốc) và **Dễ** (6 mốc checkpoint, rơi quá sâu
thì được đưa về mốc gần nhất).

## Bảng xếp hạng

Menu có bảng xếp hạng thời gian leo, **tách riêng hai chế độ** (Cổ điển / Dễ — kỷ lục chế độ Dễ
không trộn vào Cổ điển). Mỗi nhân vật ghi:

- **Thời gian** lên tới đỉnh nhanh nhất — chỉ tính lượt thật sự chạm cờ
- **Độ cao xa nhất** — dành cho các lượt chưa lên tới đỉnh
- Số lượt đã chơi và ngày lập kỷ lục

Xếp hạng: ai đã lên đỉnh xếp trước theo thời gian tăng dần; chưa lên đỉnh xếp sau theo độ cao giảm dần.
Màn thắng hiện luôn "Kỷ lục mới, nhanh hơn lần trước bao nhiêu" và thứ hạng.

### Tranh giành kỷ lục

Người chơi nhập tên trước khi leo. Mỗi kỷ lục mang tên người đang giữ nó:

- Lên đỉnh nhanh hơn người đang giữ → **soán ngôi**, màn thắng báo thẳng *"⚔️ Minh vừa soán ngôi
  của Phong, nhanh hơn 0:25.0!"*
- Chậm hơn → *"Phong vẫn giữ kỷ lục 3:05.0 — chưa soán được."*
- Đầu bảng có dòng đếm **ai đang nắm bao nhiêu kỷ lục** trên tất cả màn và chế độ, có phát hiện hoà.

Nhiều người chơi chung một máy thì đổi tên trước mỗi lượt — đây là cách "chơi chung" duy nhất
không cần máy chủ.

Dữ liệu nằm trong `localStorage` của máy đó, **không gửi đi đâu cả** — nghĩa là **không có bảng
xếp hạng chung qua mạng**. Muốn so kè với người ở máy khác thì bấm *Sao chép kỷ lục để khoe*
rồi dán vào nhóm chat. Nút *Xoá toàn bộ kỷ lục* ở cuối bảng (có hỏi lại trước khi xoá).

Tên do người chơi tự gõ và được nhét vào `innerHTML`, nên **bắt buộc đi qua `esc()`** trong
`js/game.js` — trang này công khai, không escape là ai đó đặt tên chứa thẻ HTML sẽ hỏng trang.

## Nhân vật

8 nhân vật, khác nhau ở 3 chỉ số ảnh hưởng thật tới vật lý:

| Nhân vật | Tầm với búa | Độ bám | Trọng lượng |
|---|---|---|---|
| Naruto | 171 px | vừa | vừa |
| Sasuke | 194 px | thấp | vừa |
| Sakura | 155 px | cao | vừa |
| Kakashi | 179 px | vừa | nhẹ |
| Gaara | 167 px | cao | nặng nhất |
| Rock Lee | 152 px | cao | nhẹ nhất |
| Itachi | 206 px | thấp nhất | vừa |
| Hinata | 159 px | cao nhất | nhẹ |

Đã kiểm chứng bằng script: **cả 8 nhân vật đều leo qua được toàn bộ 44 khe đá**, kể cả Rock Lee
(tầm với ngắn nhất).

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Khung trang: canvas, HUD, menu, màn thắng |
| `css/style.css` | Toàn bộ giao diện |
| `js/audio.js` | Nhạc nền và toàn bộ hiệu ứng âm thanh, tổng hợp bằng WebAudio |
| `js/records.js` | Kỷ lục thời gian/độ cao theo từng nhân vật và từng chế độ |
| `js/characters.js` | Dữ liệu 8 nhân vật + hàm vẽ nhân vật/búa bằng canvas |
| `js/terrain.js` | Địa hình (46 hình), va chạm, vẽ núi và nền trời |
| `js/game.js` | Vòng lặp game, vật lý, camera, input, âm thanh |
| `serve.py` | Server tĩnh để chạy thử |

### Vật lý hoạt động thế nào

Verlet: vận tốc suy ra từ `vị trí – vị trí trước`. Cây búa là một thanh cứng nối tâm vại tới đầu búa.
Khi đầu búa đâm vào đá, code **không dời đầu búa mà dời cả người** (`solveHammer()` trong `js/game.js`)
— đúng cảm giác chống búa hất mình lên của bản gốc.

Hai hằng số quan trọng, đừng tăng bừa:

- `MAX_STEP = 14` — vận tốc tối đa mỗi bước vật lý. Phải nhỏ hơn nửa bề dày mỏm đá mỏng nhất
  (r = 18 ⇒ dày 36 px), nếu không nhân vật sẽ **xuyên qua địa hình và rơi vô tận**.
- `MAX_CORR = 10` — lực đẩy tối đa của búa mỗi lần lặp. Để cao thì búa biến thành súng cao su.

### Âm thanh

Không có file nhạc nào — tất cả sinh bằng WebAudio lúc chạy (`js/audio.js`):

- **Nhạc nền**: một bản nhạc **gốc** dài 87 phách (~40 giây một vòng), thang ngũ cung "yo" kiểu
  Nhật, nhịp chậm, âm sắc gảy như đàn koto (`SND.MELODY` trong `js/audio.js`). Bên dưới là nền
  trầm 3 dao động và hợp âm rải mỗi 16 phách, tất cả đi qua reverb tự sinh. Càng lên cao tiếng
  càng nhỏ và mỏng dần (`SND.setHeight()` nhận độ cao 0..1).

  Đây là nhạc tự soạn, **không phải và không chép từ bản nhạc phim nào** — nhạc phim Naruto có
  bản quyền, nhúng vào một trang công khai là vi phạm.
- **Tiếng gió khi rơi**: nhiễu trắng lặp qua bộ lọc bandpass; âm lượng và tần số bám theo tốc độ rơi.
- **Tiếng tiếp đất**: cú thụp trầm + tiếng va; rơi càng mạnh càng nặng, quá ngưỡng thì thêm tiếng vọng.
- **Rơi mất nhiều mét**: 3 nốt chuông đi xuống, phát kèm dòng chữ "rơi mất X m".
- **Lên đỉnh**: một chuỗi hợp âm đi lên.

Lưu ý kỹ thuật: bộ lập lịch nhạc phải **đồng bộ lại `nextTime`** khi tab bị ẩn — trình duyệt bóp
`setInterval` khiến đồng hồ tụt lại hàng chục giây, quay lại tab sẽ dội một tràng nốt cùng lúc.

## Bản quyền

Fan game **phi thương mại**, làm cho vui. Toàn bộ hình ảnh nhân vật được vẽ bằng code canvas,
không dùng bất kỳ ảnh gốc nào. Nhân vật thuộc bản quyền của tác giả Naruto — dùng cá nhân thì ổn,
**đừng đem bán hay publish công khai**.
