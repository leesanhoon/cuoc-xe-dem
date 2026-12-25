# Cuốc Xe Đêm

Game kinh dị 3D trên web (three.js): chạy xe ôm ca khuya, soi dấu hiệu để biết khách nào không phải người.
Chơi: https://cuocxedem.tanninh.id.vn (máy tính, bàn phím + chuột)

- `game/sim.js` luật chơi, `story.js` khách và lời thoại, `config.js` số liệu, `gfx.js` hình, `audio.js` tiếng, `main.js` màn hình và phím
- `node tools/sim-test.cjs 500` kiểm luật; `tools/play-check.cjs` chơi trọn một đêm bằng phím; `tools/shots.cjs` chụp từng cảnh
- Chế độ Đường lặp: `game/loop.js` luật và danh sách 24 điều lạ, `game/gfx-loop.js` hình của từng điều lạ. Kiểm: `node tools/loop-test.cjs`, `tools/loop-story.cjs` (đoạn miếu trong cốt truyện), `tools/loop-shots.cjs` (ảnh từng điều lạ). Bản vẽ chạy bằng card đồ hoạ: `tools/rtx.sh <cổng> <lệnh>`
- Nguồn model: `game/models/CREDITS.txt`; nguồn âm thanh: `game/audio/CREDITS.md`
