// Đường lặp: một đoạn phố 180 m lặp lại. Có gì lạ thì dừng hẳn xe, không thì chạy tiếp. Không đụng DOM, không đụng hình.
// Dùng ở hai chỗ: chế độ "Đường lặp" (cây số 5 tới 13) và ba lần gặp miếu trong cốt truyện.
(function (root) {
  const node = typeof module !== 'undefined';
  const L = 180, KM0 = 5, GOAL = 8, STORY_KM = 12;
  // lv: 1 dễ, 2 khó, 3 đặc biệt. camp: dùng được cho lần gặp miếu thứ hai (2) hoặc thứ ba (3) trong cốt truyện
  const A = [
    { id: 'banner', lv: 1, name: 'Tấm băng rôn viết câu khác', camp: 3 },
    { id: 'shrine_big', lv: 1, name: 'Cái miếu to gấp đôi', camp: 3 },
    { id: 'shrine_side', lv: 1, name: 'Cái miếu nằm bên trái đường', camp: 2 },
    { id: 'stools', lv: 1, name: 'Bàn ghế quán nước lơ lửng' },
    { id: 'seller_road', lv: 1, name: 'Bà bán nước đứng giữa đường' },
    { id: 'giant', lv: 1, name: 'Người đàn ông cao tới mái hiên', camp: 3 },
    { id: 'lamps_red', lv: 1, name: 'Đèn đường màu đỏ', camp: 3 },
    { id: 'lamps_off', lv: 1, name: 'Cả dãy đèn đường tắt' },
    { id: 'legs', lv: 1, name: 'Có chân người dưới dây phơi đồ' },
    { id: 'dogs', lv: 1, name: 'Bảy con chó ngồi thành hàng' },
    { id: 'poster', lv: 1, name: 'Tờ tìm người đổi chữ', camp: 2 },
    { id: 'door', lv: 1, name: 'Một căn nhà mở cửa, có người đứng trong', camp: 3 },
    { id: 'crowd', lv: 1, name: 'Cả xóm đứng dọc lề đường', camp: 3 },
    { id: 'alley', lv: 2, name: 'Biển hẻm đổi số', camp: 2 },
    { id: 'seller_gone', lv: 2, name: 'Quán nước không có ai', camp: 2 },
    { id: 'white', lv: 2, name: 'Đồ phơi trắng toát', camp: 2 },
    { id: 'green', lv: 2, name: 'Đèn miếu màu xanh', camp: 2 },
    { id: 'fallen', lv: 2, name: 'Chiếc xe dựng lề đường bị ngã', camp: 2 },
    { id: 'man_back', lv: 2, name: 'Người đàn ông quay mặt vào tường', camp: 2 },
    { id: 'prints', lv: 2, name: 'Dấu chân ướt băng qua đường' },
    { id: 'mirror_empty', lv: 3, name: 'Trong gương không có khách' },
    { id: 'mirror_follow', lv: 3, name: 'Trong gương có người bám theo' },
    { id: 'walker', lv: 3, name: 'Có người trôi ngang xe bạn' },
    { id: 'twin', lv: 3, name: 'Chiếc xe giống xe bạn đứng giữa đường' },
  ];
  const byId = (id) => A.find((a) => a.id === id);
  const any = (r, a) => a[Math.floor(r() * a.length) % a.length];

  function make(r, seen) { return { endless: true, base: 0, n: 0, streak: 0, tiles: {}, seen: (seen || []).slice(), got: [], hold: 0, armed: false, dark: 0, resets: 0 }; }
  function story(r, base) {
    const p2 = any(r, A.filter((a) => a.camp === 2)).id, p3 = any(r, A.filter((a) => a.camp === 3)).id;
    return { endless: false, base, count: 3, tiles: { 0: { n: 0, km: STORY_KM, an: null }, 1: { n: 1, km: STORY_KM, an: p2 }, 2: { n: 2, km: STORY_KM, an: p3 } } };
  }
  // prev: đoạn ngay trước. Chỉ dựa vào nó, để việc bốc lại sau mỗi lần dừng không làm lệch tỉ lệ
  function pick(r, z, step, prev) {
    if (!prev) return null; // đoạn đầu tiên luôn bình thường, để nhớ mặt con đường
    if (prev.plain < 3 && r() < 0.42) return null;
    const u = r(), lv = step >= 4 ? (u < 0.4 ? 1 : u < 0.7 ? 2 : 3) : u < 0.62 ? 1 : u < 0.84 ? 2 : 3;
    let c = A.filter((a) => a.lv === lv && a.id !== prev.an); const fresh = c.filter((a) => !z.seen.includes(a.id)); if (fresh.length) c = fresh;
    return any(r, c).id;
  }
  // Nội dung đoạn n, tính trước với giả định người chơi chạy thẳng qua đoạn n-1
  function tile(S, n) {
    const z = S.lz; if (n < 0 || (!z.endless && n >= z.count)) return null; if (z.tiles[n]) return z.tiles[n]; if (!z.endless) return null;
    const p = n > z.n ? tile(S, n - 1) : null, step = p ? (p.an ? 0 : p.step + 1) : z.streak;
    const prev = z.tiles[n - 1], an = step >= GOAL ? null : pick(S.r, z, step, prev);
    return (z.tiles[n] = { n, step, km: KM0 + Math.min(step, GOAL), an, plain: an ? 0 : (prev ? prev.plain : 0) + 1 });
  }
  const at = (S) => Math.floor((S.s - S.lz.base) / L);
  const LOOP = { L, KM0, GOAL, A, byId, make, story, tile, at };
  root.LOOP = LOOP; if (node) module.exports = LOOP;
})(typeof window !== 'undefined' ? window : globalThis);
