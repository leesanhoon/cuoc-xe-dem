// node tools/campaign-test.cjs — chạy hết các đêm đã viết, kiểm dữ liệu, lưu/tải, chơi lại, và đo thời lượng.
const SIM = require('../game/sim.js'), T = require('../game/story.js'), C = require('../game/config.js'), CAMP = require('../game/campaign.js'), fs = require('fs'), path = require('path');
for (const f of fs.readdirSync(path.join(__dirname, '../game')).filter((f) => /^ch\d+\.js$/.test(f)).sort()) require('../game/' + f);
let bad = 0; const ends = new Set(); const fail = (m) => { bad++; console.log('HỎNG', m); }, HARD = ['noshadow', 'float'], words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;
const mem = {}, store = { getItem: (k) => mem[k] || null, setItem: (k, v) => { mem[k] = v; } };
function night(G, o) {
  const S = SIM.newState(G.night * 97 + 11, CAMP.start(G)); let k = 0, w = 0;
  while (S.phase !== 'end' && k++ < 60 * 3600) {
    const i = {}, j = SIM.job(S);
    if (S.phase === 'offer') i.accept = true;
    else if (S.phase === 'inspect') { if (S.asked.length < 2) i.ask = S.asked.length; else if (S.pt > 1) i[!j.ghost || o.ghosts || j.must ? 'take' : 'leave'] = true; }
    else if (S.phase === 'money') i.no = true;
    else {
      const d = S.target - S.s; i.gas = true; if (S.phase === 'pickup' && d < S.v * S.v / 22 + 3) { i.gas = false; i.brake = true; }
      let best = null; for (const x of [1.5, 2.9, 0.4, -0.6, -1.7, -2.9]) { let c = Math.abs(x - S.x) * 0.3 + Math.abs(x - 1.5) * 0.1; for (const q of S.obs) { if (q.s < S.s - 1 || q.s - S.s > (q.kind === 'car' ? 45 : 26)) continue; const tt = Math.max(0, q.s - S.s) / Math.max(4, S.v - q.v), qx = q.kind === 'dog' ? q.x + q.dir * 2.1 * tt : q.x; if (Math.abs(qx - x) < q.w + 0.35) c += 20 / (1 + tt); } if (!best || c < best.c) best = { x, c }; }
      i.left = best.x < S.x - 0.1; i.right = best.x > S.x + 0.1; if (S.rule && S.rule.k === 'tail' && !o.noblock) { const tx = C.TAIL_X[S.rule.side]; i.left = S.x > tx + 0.2; i.right = S.x < tx - 0.2; } if (S.rule && S.rule.k === 'loop' && !o.noblock) { i.gas = false; i.brake = true; } if (S.choice && S.choice.t > 1) { let a = Math.min(o.pick, S.choice.opts.length - 1); if (!o.sin && S.choice.opts[a].bad) a = S.choice.opts.findIndex((q) => !q.bad); i.ask = a; }
    }
    SIM.step(S, i); for (const e of S.events) w += words(e.type === 'choice' ? e.text + ' ' + e.opts.join(' ') : e.type === 'answer' ? e.a : 0); // thoại trên đường chạy song song với lái, chỉ tính phần phải dừng đọc
  }
  return { S, w };
}
for (const o of [{ ghosts: true, pick: 0 }, { ghosts: true, pick: 1 }, { ghosts: true, pick: 2 }, { ghosts: false, pick: 0 }, { ghosts: false, pick: 1 }]) {
  let G = CAMP.fresh(), total = 0; const line = [];
  while (G.night < CAMP.NIGHTS.length) {
    const N = CAMP.NIGHTS[G.night], js = N.jobs(G.flags);
    js.forEach((j, n) => { const h = j.looks.some((l) => HARD.includes(l)), at = `${N.id} cuốc ${n + 1}`; if (j.ghost !== h) fail(at + ': dấu hiệu chắc chắn không khớp'); if (!j.ans || ['name', 'dest', 'late'].some((q) => !j.ans[q])) fail(at + ': thiếu câu trả lời'); if (!j.ghost && j.rule.length) fail(at + ': người mà có luật ma'); if (!j.fare && j.g !== T.FINAL) fail(at + ': không có giá, lộ khách là ma'); if (j.looks.some((l) => !T.LOOKS[l])) fail(at + ': dấu hiệu lạ'); });
    const { S, w } = night(G, o); if (S.ending !== 'done') { fail(`${N.id}: kết ${S.ending}`); break; }
    const f = CAMP.finish(G, S), read = w + [...N.intro, ...f.outro, ...f.clues].reduce((a, s) => a + words(s), 0), min = S.t / 60 + read / 200 + js.length * 15 / 60;
    total += min; line.push(min.toFixed(1)); CAMP.save(store, G); G = CAMP.load(store);
  }
  const E = CAMP.ending(G); if (!E || E.text.some((x) => /undefined/.test(x))) fail('kết thúc lỗi'); ends.add(E.id); if (JSON.stringify(G).length > 1.5e6) fail('bản lưu quá lớn');
  console.log(E.title, Math.round(JSON.stringify(G).length / 1024) + ' KB'); if (!CAMP.rewind(G, 24) || G.night !== 24 || G.flags.ket) fail('chọn lại đêm sai');
  console.log(`${o.ghosts ? 'chở hết' : 'bỏ ma  '} chọn ${o.pick + 1}: ${line.join(' + ')} = ${total.toFixed(1)} phút, ${G.money} nghìn, ${G.clues.length} manh mối`);
}
if (ends.size !== 5) fail('cần đủ 5 kết thúc, có ' + [...ends]);
{ const G = CAMP.fresh(); G.night = 24; const r = night(G, { ghosts: true, pick: 0, sin: true }); if (r.S.flags.ve_khoa) fail('gọi sai tên mà vẫn tính là về'); if (r.S.via >= 3) fail('gọi sai tên không mất vía'); }
// luật phải có tác dụng: nói tên thì mất vía, không chắn xe bám đuôi thì mất vía; làm đúng thì còn đủ
for (const [n, o, want] of [[2, { ghosts: true, pick: 0 }, 3], [2, { ghosts: true, pick: 0, sin: true }, 2], [4, { ghosts: true, pick: 0 }, 3], [4, { ghosts: true, pick: 0, noblock: true }, 2], [12, { ghosts: true, pick: 0 }, 3], [12, { ghosts: true, pick: 0, noblock: true }, 2], [13, { ghosts: true, pick: 0 }, 3], [13, { ghosts: true, pick: 0, sin: true }, 0]]) { const G = CAMP.fresh(); G.night = n; const v = night(G, o).S.via; if (v !== want) fail(`đêm ${n + 1} ${JSON.stringify(o)}: vía ${v}, cần ${want}`); }
{ const G = CAMP.fresh(); G.money = 200; CAMP.start(G); G.money = 5; G.flags.x = 1; CAMP.retry(G); if (G.money !== 200 || G.flags.x) fail('chạy lại đêm không trả đúng trạng thái'); if (!CAMP.buy(G, 'via') || G.money !== 20 || CAMP.buy(G, 'via')) fail('mua đồ sai'); }
console.log(bad ? 'HỎNG ' + bad : 'ĐẠT'); process.exit(bad ? 1 : 0);
