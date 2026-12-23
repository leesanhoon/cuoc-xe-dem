// node tools/story-engine-test.cjs — khung đêm viết sẵn: thoại đủ, lựa chọn ghi cờ, cuốc bắt buộc, hết đêm.
const SIM = require('../game/sim.js'), T = require('../game/story.js'); let bad = 0; const ok = (c, m) => { console.log(c ? 'đạt ' : 'HỎNG', m); if (!c) bad++; };
const g = T.GUESTS, mk = (i, o) => Object.assign({ g: g[i], ghost: false, looks: [], ans: g[i].human, rule: [], fare: 30 }, o);
function run(pick) {
  const S = SIM.newState(5, { money: 100, flags: { cu: 1 }, jobs: [mk(0, { len: 900, must: 'Không bỏ được.', talk: ['a', 'b', { ask: 'hỏi', opts: [{ text: 'x', reply: 'rx', set: { chon: 'x' } }, { text: 'y', reply: 'ry', set: { chon: 'y' } }], quiet: 'im' }, { text: 'c', set: { nghe: 1 } }] }), mk(1, {})] });
  const E = []; let k = 0, tried = false;
  while (S.phase !== 'end' && k++ < 60 * 600) { const i = {}; S.star = 5; if (S.phase === 'offer') i.accept = true; else if (S.phase === 'inspect') { if (S.ji === 0 && !tried) { tried = true; i.leave = true; } else if (S.ji === 0) i.take = true; else i.leave = true; } else { const d = S.target - S.s; i.gas = true; if (S.phase === 'pickup' && d < S.v * S.v / 22 + 3) { i.gas = false; i.brake = true; } if (S.choice && pick != null && S.choice.t > 1) i.ask = pick; } SIM.step(S, i); E.push(...S.events); }
  return { S, E };
}
const a = run(1), b = run(null);
ok(a.S.ending === 'done', 'hết cuốc thì hết đêm'); ok(a.E.filter((e) => e.type === 'talk').map((e) => e.text).join('') === 'abc', 'thoại đủ, đúng thứ tự');
ok(a.S.flags.chon === 'y' && a.S.flags.nghe === 1 && a.S.flags.cu === 1, 'cờ lựa chọn được ghi, cờ cũ còn'); ok(b.S.flags.chon === undefined && b.E.some((e) => e.type === 'reply' && e.text === 'im'), 'im lặng cũng đi tiếp');
ok(a.E.some((e) => e.type === 'refuse'), 'cuốc bắt buộc không bỏ được'); ok(a.S.money === 130, 'tiền cộng dồn'); ok(a.S.done.map((d) => d.how).join() === 'rode,left', 'ghi lại từng cuốc');
console.log(bad ? 'HỎNG ' + bad : 'ĐẠT'); process.exit(bad ? 1 : 0);
