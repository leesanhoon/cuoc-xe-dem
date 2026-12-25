// Số liệu cân chỉnh. Đơn vị: mét, giây.
(function (root) {
  root.CFG = {
    DT: 1 / 60,
    VMAX: 15, ACC: 5.5, DRAG: 1.6, BRAKE: 11, STEER: 4.2, HALF: 3.1, // HALF: nửa bề rộng mặt đường chạy được
    PICK_LEN: [210, 280], RIDE_LEN: [430, 540],
    STOP_ZONE: 16, STOP_V: 0.6,       // dừng trong khoảng này quanh khách
    ASKS: 2, VIA: 3, STAR0: 5, STAR_MIN: 3,
    STAR_REFUSE: 0.8, STAR_HIT: 0.2, STAR_MISS: 0.4,
    HIT_V: 0.35, HIT_IFRAME: 2,
    KEEP_V: 8, KEEP_GRACE: 3, KEEP_LIMIT: 2.2, // luật "đừng giảm ga"
    CALL_T: 5, CALL_GRACE: 0.7,               // luật "đừng quay đầu"
    MONEY_T: 9,
    CHOICE_T: 12,
    GOI_T: 6,
    LOOP_T: 15, LOOP_HOLD: 3,
    LOOP_VMAX: 11, LOOP_STOP: 1.6, LOOP_DARK: 1.8, LOOP_AHEAD: 40, // chế độ đường lặp: giữ yên bao lâu, màn tối bao lâu, bao nhiêu mét cuối đoạn không tính
    TAIL_T: 13, TAIL_SWAP: 4.2, TAIL_GRACE: 1.6, TAIL_LIMIT: 1.4, TAIL_X: [0, 2.6], TAIL_W: 1.1,
    OB_GAP: [34, 58],
  };
  if (typeof module !== 'undefined') module.exports = root.CFG;
})(typeof window !== 'undefined' ? window : globalThis);
