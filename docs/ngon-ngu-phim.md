# Cú pháp `phim/<slug>/phim.json`

Danh sách tên hợp lệ luôn mới nhất: `node tools/render.mjs catalog` (lưu ở `engine/catalog.json`). `python3 tools/check.py <slug>` bắt mọi tên sai.

## Không gian

Đơn vị: người lớn cao 2.0. `at: [x, z]` — x âm là bên trái khung hình, dương là bên phải; z dương là gần máy quay, âm là xa. Sân diễn tốt nhất: x −1.6…1.6, z −1.5…1. Mọi góc tính bằng độ.

## Phim

| khóa | ý nghĩa |
|---|---|
| `title` | tên phim, hiện to 3 giây đầu (`\n` để xuống dòng) |
| `ending` | chữ kết phim |
| `format` | `9:16` (mặc định), `16:9`, `1:1`, `4:5` |
| `narrator` | giọng người kể |
| `music` | nhạc chung; từng cảnh ghi đè bằng `music` riêng |
| `musicSeed` | đổi số để ra giai điệu khác |
| `mix` | `{"music":1,"sfx":1}` chỉnh to nhỏ (nhạc mặc định đã để nhỏ dưới giọng; `"music": 2` = to gấp đôi) |
| `chu` | `true` = in tên phim, phụ đề, chữ kết lên hình; mặc định không có chữ nào |
| `noi` | các cảnh diễn ra cùng một nơi: `{"chuong":["ra-doi","dang-le"]}`; `check.py` bắt chúng dùng cùng `set`, `seed`, `wall`, `floor` |
| `outro` | giây giữ hình kết (2.6) · `tag` hiện tên phim nhỏ ở góc (true) |
| `y-tuong`, `logline`, `moral` | ghi chú |

**Nhạc** (tự sáng tác bằng máy, không dính bản quyền): `am-ap` `vui` `buon` `hoi-hop` `phep-thuat` `phieu-luu` `ru-ngu` `dan-gian` `tet` `hung-trang` `bi-an` `hai-huoc` `giang-sinh` (Silent Night) `khong`; hoặc tệp riêng `{"file":"phim/<slug>/nhac.mp3"}`.

**Giọng nhân vật VieNeu**: `{"vieneu":"Mỹ Duyên","pitch":0,"speed":0.88}`; thêm `"luot": 1` để chọn hẳn một lượt đọc (đổi số ra lượt khác).

**Giọng**: `ke-chuyen-nu` `ke-chuyen-nam` `nu` `nam` `be-gai` `be-trai` `ba-cu` `ong-cu` `thu-nho` `thu-lon` `tien` `quai-vat` `thanh-nien`. Chỉnh thêm: `{"preset":"nam","rate":-10,"pitch":-20}` (%, Hz). Ngôn ngữ khác: dùng tên giọng Edge, ví dụ `"en-US-AriaNeural"`.

## `cast` — nhân vật

`"id": {"name", "type", "height", "voice", ...}`; `height` là tỉ lệ (trẻ con 0.7–0.8, người lớn 1). `shape` là dáng: `thuong cao beo lun gay nho` (nên cho mỗi người một dáng). `belly:true`: mang bầu.

- **Người** `type:"human"`.
- **Thú đứng hai chân, mặc áo, cầm được đồ**: `rabbit bear fox cat dog mouse pig tiger wolf lion frog monkey chick owl turtle`.
- **Thú bốn chân**: `horse cow buffalo deer goat sheep donkey camel`; và `dog cat fox wolf pig bear tiger lion rabbit mouse` khi thêm `"stand": false`.
- **Chim**: `chicken rooster duck bird crow penguin dove`. **Em bé quấn khăn**: `baby`.

Trang phục (người và thú đứng): `robe` màu áo dài · `outfit:"pants"` + `pants` · `coat` · `sleeve` · `belt` · `sash` · `scarf` · `apron` · `buttons` · `cape` · `gloves` · `shoe` · `trim` · `hat` (`non-la santa gnome beanie crown turban straw wide witch bow flowers bang`; `bang` = băng vải quấn trán) + `hatColor`, `hatTrim` · `glasses` (true hoặc màu) · `veil` + `band` · `halo` · `wings`.
Khuôn mặt: `skin` · `hair` + `hairStyle` (`curly short long bun pigtails bald`) · `beard` + `longBeard` · `brow` `cheek` `nose` · `eyes` (màu tròng), `eyeSize`. Thú: `fur` đổi màu lông; thú bốn chân/chim: `color`.

## `scenes` — cảnh

**`vo` — lời kể cả cảnh (cách nên dùng)**: một chuỗi, dấu `|` ngăn các cú máy, số phần phải bằng số `shots`. Đọc liền một mạch, hình cắt đúng từ đầu của phần kế. Phần để trống = cú máy im lặng, cần `dur`. Ví dụ: `"| Bỗng trời bừng sáng. | Thiên sứ nói: Đừng sợ."`. Cú máy thêm được `pre`, `post` (giây chờ trước/sau), `break:true` (ngắt hơi). `musicGain` ở cảnh hoặc cú máy chỉnh nhạc to nhỏ; `hush:true` ở cú máy làm nhạc nín hẳn.

`{"id", "set", "time", "weather", "seed", "music", "actors", "props", "shots", "transition"}`

- `set`: `bethlehem` (phố đá đêm) `doorway` (cửa quán, `open:true` mở cửa) `village countryside meadow hill garden forest snow desert beach sea river mountain clouds underwater moon room stable cave`. **Xứ Do Thái thời Chúa Giê-su**: `stone-home` (trong nhà đá: hốc đèn dầu, chiếu cói, cửa vòm; nhận `wall`, `floor`, `bare:true`), `nazareth` (làng nhà đá mái bằng trên đồi, ô-liu), `jerusalem` (phố chợ, tường thành, Đền Thờ ở xa), `temple-gate` (cổng đồng, mười lăm bậc bán nguyệt), `temple` (sân Đền Thờ). `countryside` = làng quê Việt (nhà tranh, tre, lúa). `room` nhận thêm `wall`, `floor`, `curtain`, `bare:true`. `mountain` nhận `bare:true`: núi đá khô vùng Kinh Thánh, không tuyết, không thông; thêm `path:true`: đường mòn hai mép đá cuội chạy từ xa về phía máy (lòng đường x −1.2…1.2). `sea`: nhân vật cần đứng trên `boat` (đặt `y` 0.35).
- `time`: `day dawn sunset dusk night storm`. `weather`: `none dust snow rain leaves petals fireflies bubbles sparkle`.
- `jordan`: sông Gio-đan (bờ cát, lau sậy, đồi khô); `wade:true` cho nước tràn tới chân máy quay, người đứng `y` 0 là đang lội dưới sông.
- `hill` nhận `town:true`: thành phố xa trên đồi.
- `seed`: đổi số để bố cục cây cối khác đi. `transition:"cut"`: cắt thẳng sang cảnh *này*.
- `ambient`: tự chọn theo bối cảnh; ghi đè bằng `wind rain fire waves stream birds crickets bubbles drips rumble town` hoặc `[]`.
- `light`: chỉnh đèn `{"ki":2,"h":1,"f":0.8,"key":"#ffd2a0"}`. `sky`: `["đỉnh","giữa","chân trời"]`.

**`actors`**: `{"who","at":[x,z],"y":0,"do","mood","face","hold","ride","scale"}`
- `face`: `camera left right left-front right-front away`, id nhân vật/đạo cụ, hoặc số độ.
- `look`: hướng nhìn (mắt đi trước, đầu theo sau): id, `camera up down none` hoặc `[x,y,z]`.
- `hold`: `baby` (bế em bé, đi với `do:"cradle"`), `lamb` (chiên vắt qua hai vai), `jar` (bình dầu, rượu), `coins` (hai đồng bạc), tên đạo cụ hoặc `{"type":"flower","color":"#fff","scale":1}`; `"none"` để buông. `ride`: id con thú đang cưỡi.

**`mood`**: `happy joy calm neutral sad cry angry scared surprised sleepy peaceful worried sly awe tender tired determined laugh`.

**`do`**: `idle cradle belly comfort hand-heart refuse shield bless exhale talk wave point point-up think pray bow hold carry give cheer jump dance clap cry sad shiver nod shake sit kneel sit-chair sleep lie lie-sleep look-up look-down look-around look-left look-right knock eat drink surprised scared angry hands-hips shrug stretch hug push pull reach dig chop saw plane hammer wipe scoop untie stir sweep read play sing fly swim sneak hide fall spin`; `walk`, `run`, `sneak`, `fly`, `swim` đi kèm `to`. Đang nói mà không có động tác thì tự khoa tay; người nghe tự quay đầu nhìn người nói; miệng mở theo tiếng.

**`props`**: `{"type","at":[x,z],"y","scale","rot","color","id","float"}`
Cây: `tree`(`fruit`) `pine`(`snow`) `christmas-tree palm bamboo bush stump flower sunflower mushroom pumpkin rice-field`. Trời đất: `rock snow-pile star moon sun cloud rainbow` (trăng, sao, trời: đặt z −10…−16, y 5…9). Nhà: `house`(`roof open lit w h`) `hut tent castle fence well bridge sign grave`. Trong nhà: `table`(`cloth`) `chair bed shelf fireplace rug cradle clock`. Đèn lửa: `campfire lantern lamp-post paper-lantern candle`. Đồ: `chest`(`open`) `gift book letter basket`(`fill`) `bucket pot`(`fill`) `bowl stonejar cup saw plane hammer honeycomb cloak sandals bread cake apple egg carrot fish heart balloon umbrella kite sack stick crook broom axe sword wand fishing-rod flute drum bell boat`(`sail`) `cart snowman manger hay nest coral seaweed`.
Ánh sáng: `glory` (hào quang tỏa tia) `light` (`i` độ sáng 1–8, `d` tầm xa). Quà: `gold incense myrrh`. `stone-house town`. Khóa `only:[1,3]`: chỉ hiện ở cú máy 1 và 3.
Mặt bàn cao 0.77, mặt ghế 0.44, mặt giường 0.63.
Tự ghép: `{"type":"build","at":[1,0],"parts":[{"shape":"ball|box|capsule|cone|ring|cylinder|tube|glow|light","size":[..],"color":"#..","at":[x,y,z],"rot":[..rad],"scale":[..],"points":[[x,y,z],..]}]}`.

## `shots` — cú máy

`{"camera","say","act","sfx","dur","pre","post","steps"}`. Độ dài tự tính theo lời; `dur` là tối thiểu (bắt buộc nếu không có lời).

`do: "kneel"` (quỳ) và `"sit"` (ngồi bệt) là tư thế thật, áo xòe trên đất. Máy quay tự nới hoặc dịch khung để người phụ không bị cắt nửa mặt; tắt cho một cú máy bằng `camera.fit: false`.

`fx` của cảnh: ánh sáng theo cảm xúc. `holy` (vệt nắng, viền vàng: khoảnh khắc thiêng), `solemn` (tối, lạnh: lời báo trước, nỗi buồn), `warm` (ấm: nhà, cầu nguyện). Dùng ít thôi, để khoảnh khắc lớn còn nổi bật.

Khuỷu tay tự gập theo `do`; người phụ đứng yên tự nhìn quanh và quay sang người đang nói.

**`camera`**
- `size`: `epic` (người bé giữa cảnh) `wide` `full` (cả người) `medium` (nửa người) `close` (mặt) `extreme` (mắt).
- `angle`: `eye low high top dutch ground over` (`over` cần thêm `"over": id` — quay qua vai).
- `move`: `static push pull pan-left pan-right orbit-left orbit-right rise fall follow zoom-in handheld`.
- `on`: `"id.hand"` (cận bàn tay), tọa độ `[[x,y,z]]`, id, mảng id, đạo cụ có `id`, tọa độ `[[x,z]]`, hoặc `"all"`.
- `fg`: tiền cảnh mờ; tự có cỏ ở cảnh ngoài trời, `false` để bỏ, hoặc tên đạo cụ (`grass fern pine-branch dry-grass`).
- Tinh chỉnh: `side` (độ, âm = máy lệch trái), `tilt`, `shift:[x,y]`, `dist` (nhân khoảng cách), `fov`, `blur` (0 = nét hết, 1 = mặc định).

**`say`**: `[{"who":"narrator"|id,"text","mood","wait":giây chờ trước,"gap":giây nghỉ sau,"gain"}]` nói lần lượt.

**`act`**: `[{"who","at":0–1 thời điểm trong cú máy,"do","mood","face","hold","to":[x,z]|id,"in":giây đi,"y","look","place":[x,z] (nhảy tới ngay),"snap":true (xoay `face` tức thì)}]`. Trạng thái giữ nguyên sang cú máy sau trong cùng cảnh; sang cảnh mới phải đặt lại.

**`sfx`**: `["knock", {"name":"thunder","at":0.5,"gain":0.8}]` — `knock thunder whoosh pop boing splash thud bell big-bell shimmer magic creak door-slam heartbeat crash chop saw plane clap chirp rooster croak meow bark moo baa growl howl neigh hoot quack squeak oink wind-gust coins drum fireworks slide-whistle ding suspense laugh cloth straw breath sigh coo bray choir harp harp-down swell boom camel door-open latch footstep`. Bước chân và tiếng nền tự thêm.
- Đổ nước (phép rửa): cho người đổ `"hold": {"type":"bowl","pour":true,"two":false,"yaw":<hướng mặt + 10>}` rồi `"do":"pour"`; người chịu phép rửa `"do":"kneel"` kèm `"to"`, `"y": -0.45`, `"in": 1.4` để ngập dần xuống nước (bối cảnh `wade`), sau đó `"to"` về `"y": 0` để lên khỏi nước.
- Chum đá, chén (tiệc cưới): `{"type":"stonejar","fill":"water"|"wine","level":0..1}`; chén cầm một tay `{"type":"cup","two":false,"fill":...}`. Muốn thấy mực nước trong chum: `"angle":"high","tilt":18`. Đổ từ bát vào chum: người đổ đứng cách tâm chum ~0.6, `yaw` theo hướng tới chum, `arc` ~0.2–0.3, `fall` ~0.3–0.4.
- `stone-home` hở mái: cú `full`/`wide` gom người cách nhau xa sẽ lộ mái và trời. Dùng `medium` với điểm `on` hẹp (bề ngang dưới ~3), đừng `top` (khung đen).
- Đổi chỗ (`place`) phải nằm đầu cú máy; đi chung một lệnh có `at` thì nhân vật nhảy cóc giữa cú.
- Thợ mộc: bàn thợ tự ghép bằng `build`, cao ~0.65; `"hold": {"type":"saw","two":false}` rồi `"do":"saw"` (tương tự `plane`, `hammer`). `wipe` lau trán, `scoop` cúi múc nước (kèm `"y"` âm khi đứng dưới sông), `untie` ngồi xổm cởi quai dép hay nhặt đồ dưới đất. Chia áo, chia bánh: `cloak` / `bread` + `"do":"give"`, người nhận đổi `hold`.
- Bồ câu Thánh Thần: `{"type":"dove","spirit":true}` (giấu chân, sải cánh chữ V, có quầng sáng). Lính La Mã đội `"hat":"helmet"`.
- Người tóc dài quay nghiêng quá 30° là tóc che mặt: để `face` trong khoảng ±28 và lệch máy (`side`) về phía mắt nhìn.

