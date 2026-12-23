// Chiến dịch: lưu, tiền, đồ mua, sổ tay. Không đụng DOM.
// Đêm: { id, title, intro: [đoạn], rules: [câu mới], jobs(F) -> [cuốc], outro(F) -> [đoạn], clues(F) -> [chuỗi] }. F là cờ lựa chọn.
(function (root) {
  const node = typeof module !== 'undefined', KEY = 'cxd_save';
  const T = node ? require('./story.js') : root.STORY;
  const NIGHTS = root.NIGHTS = root.NIGHTS || [];
  const SHOP = [
    { id: 'via', name: 'Bùa giữ vía', desc: 'Thêm một vía mỗi đêm.', cost: [180, 420, 900] },
    { id: 'phanh', name: 'Bố phanh mới', desc: 'Phanh ăn hơn.', cost: [120, 260] },
    { id: 'giap', name: 'Giảm xóc tốt', desc: 'Va quẹt chỉ trừ nửa số sao.', cost: [220] },
    { id: 'tra', name: 'Bình trà gừng', desc: 'Hỏi khách thêm một câu.', cost: [300] },
    { id: 'lop', name: 'Lốp đi mưa', desc: 'Trời mưa phanh vẫn ăn.', cost: [350] },
    { id: 'chuong', name: 'Chuông chùa nhỏ', desc: 'Tiếng gọi sau lưng tắt nhanh hơn.', cost: [500] },
  ];
  const fresh = () => ({ v: 1, night: 0, max: 0, money: 0, star: 5, flags: {}, up: {}, met: [], clues: [], snap: null, hist: {} });
  function load(store) { try { const s = JSON.parse(store.getItem(KEY)); return s && s.v === 1 ? Object.assign(fresh(), s) : null; } catch (e) { return null; } }
  const save = (store, G) => store.setItem(KEY, JSON.stringify(G));
  // drop: những điều bị gạch bỏ kể từ đêm đó (nội quy giả của chương 4)
  const rules = (n) => { const a = NIGHTS.slice(0, n + 1), out = [].concat(...a.map((x) => x.drop || [])); return T.RULES.concat(...a.map((x) => x.rules || [])).filter((r) => !out.includes(r)); };
  // Bắt đầu một đêm: chụp lại trạng thái để thua thì chạy lại đúng đêm đó
  function start(G) {
    G.snap = JSON.parse(JSON.stringify({ money: G.money, star: G.star, flags: G.flags, met: G.met, clues: G.clues }));
    (G.hist = G.hist || {})[G.night] = Object.assign({ up: Object.assign({}, G.up) }, G.snap);
    return { env: NIGHTS[G.night].env, jobs: NIGHTS[G.night].jobs(G.flags), via: 3 + (G.up.via || 0), star: Math.max(4, G.star), money: G.money, flags: G.flags, up: G.up };
  }
  function retry(G) { if (G.snap) Object.assign(G, JSON.parse(JSON.stringify(G.snap))); }
  function rewind(G, n) { if (!G.hist[n]) return false; Object.assign(G, JSON.parse(JSON.stringify(G.hist[n])), { night: n, snap: null }); return true; }
  const ending = (G) => { const N = NIGHTS[NIGHTS.length - 1]; return N.ending ? N.ending(G.flags) : null; };
  function finish(G, S) {
    const N = NIGHTS[G.night]; G.money = S.money; G.star = S.star; Object.assign(G.flags, S.flags);
    for (const d of S.done) { G.flags[(d.how === 'left' ? 'bo_' : 'cho_') + d.id] = (G.flags[(d.how === 'left' ? 'bo_' : 'cho_') + d.id] || 0) + 1; if (!G.met.includes(d.id)) G.met.push(d.id); }
    const c = (N.clues ? N.clues(G.flags) : []).filter((x) => !G.clues.includes(x)); G.clues.push(...c);
    const out = N.outro ? N.outro(G.flags) : []; G.night++; G.max = Math.max(G.max, G.night); G.snap = null;
    return { outro: out, clues: c, last: G.night >= NIGHTS.length };
  }
  function buy(G, id) { const it = SHOP.find((x) => x.id === id), n = G.up[id] || 0; if (!it || n >= it.cost.length || G.money < it.cost[n]) return false; G.money -= it.cost[n]; G.up[id] = n + 1; return true; }
  const CAMP = { NIGHTS, SHOP, fresh, load, save, rules, start, retry, rewind, ending, finish, buy };
  root.CAMP = CAMP; if (node) module.exports = CAMP;
})(typeof window !== 'undefined' ? window : globalThis);
