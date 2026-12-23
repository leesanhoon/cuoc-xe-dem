// node tools/sim-test.cjs [số đêm] — kiểm tính công bằng và chạy các kiểu người chơi.
const SIM = require('../game/sim.js'), T = require('../game/story.js'), C = require('../game/config.js');
const N = +process.argv[2] || 500, HARD = ['noshadow', 'float'];
let bad = 0; const fail = (m) => { if (bad++ < 10) console.log('LỖI', m); };
for (let n = 0; n < N; n++) SIM.makeNight(n).forEach((j, i) => {
  const hard = j.looks.filter((l) => HARD.includes(l)).length;
  const tells = ['name', 'dest', 'late'].filter((k) => j.ans[k] === j.g.ghost[k]).length;
  if (j.ghost && (hard < 1 || tells < 2)) fail(`đêm ${n} cuốc ${i}: ma thiếu dấu hiệu`);
  if (!j.ghost && (hard || tells)) fail(`đêm ${n} cuốc ${i}: người mang dấu hiệu ma`);
  if (i === 0 && j.ghost) fail('cuốc 1 là ma');
});
// o.decide(job, r) → chở?; o.obey: làm đúng nội quy; o.dodge: biết né
function play(seed, o) {
  const S = SIM.newState(seed); let k = 0;
  while (S.phase !== 'end' && k++ < 60 * 1800) {
    const i = {}, j = SIM.job(S);
    if (S.phase === 'offer') i.accept = true;
    else if (S.phase === 'inspect') { if (S.pt > 6) (o.decide(j) ? (i.take = true) : (i.leave = true)); }
    else if (S.phase === 'money') { if (S.pt > 2) (o.obey ? (i.no = true) : (i.yes = true)); }
    else {
      const d = S.target - S.s; i.gas = true;
      if (S.phase === 'pickup' && d < S.v * S.v / (2 * C.BRAKE) + 3) { i.gas = false; i.brake = true; }
      if (o.dodge) {
        const near = S.obs.filter((q) => q.s > S.s - 1 && q.s - S.s < (q.kind === 'car' ? 45 : 26));
        let best = null;
        for (const x of [1.5, 2.9, 0.4, -0.6, -1.7, -2.9]) {
          let c = Math.abs(x - S.x) * 0.3 + Math.abs(x - 1.5) * 0.1;
          for (const q of near) { const tt = Math.max(0, q.s - S.s) / Math.max(4, S.v - q.v), qx = q.kind === 'dog' ? q.x + q.dir * 2.1 * tt : q.x; if (Math.abs(qx - x) < q.w + 0.35) c += 20 / (1 + tt); }
          if (!best || c < best.c) best = { x, c };
        }
        i.left = best.x < S.x - 0.1; i.right = best.x > S.x + 0.1;
      }
      if (S.rule && !o.obey) { if (S.rule.k === 'call') i.mirror = true; else { i.gas = false; } }
    }
    SIM.step(S, i);
  }
  return S;
}
const kinds = {
  'đoán đúng, né tốt': { decide: (j) => !j.ghost || j.final, obey: true, dodge: true },
  'chở hết, đúng luật': { decide: () => true, obey: true, dodge: true },
  'chở hết, phạm luật': { decide: () => true, obey: false, dodge: true },
  'bỏ hết khách': { decide: () => false, obey: true, dodge: true },
  'đoán đúng, không né': { decide: (j) => !j.ghost || j.final, obey: true, dodge: false },
};
for (const [name, o] of Object.entries(kinds)) {
  const e = {}; let t = 0, st = 0, stuck = 0;
  for (let n = 0; n < N; n++) { const S = play(n, o); e[S.ending] = (e[S.ending] || 0) + 1; t += S.t; st += S.star; if (!S.ending) stuck++; }
  console.log(name.padEnd(22), JSON.stringify(e), 'TB', (t / N / 60).toFixed(1), 'phút, sao', (st / N).toFixed(2), stuck ? 'KẸT ' + stuck : '');
  if (stuck) fail(name + ' kẹt');
  if (name === 'đoán đúng, né tốt' && (e.home || 0) < N) fail(`chỉ ${e.home || 0}/${N} đêm thắng được`);
}
console.log(bad ? `HỎNG ${bad}` : 'ĐẠT'); process.exit(bad ? 1 : 0);
