// node tools/loop-test.cjs [số lượt] — luật chế độ đường lặp: chơi đúng luôn thắng, chơi bừa thì khó thắng, mỗi điều lạ đều xuất hiện.
const SIM = require('../game/sim.js'), LOOP = require('../game/loop.js'), C = require('../game/config.js'), N = +process.argv[2] || 300;
let bad = 0; const fail = (m) => { if (bad++ < 12) console.log('HỎNG', m); };
function play(seed, see, o) { // see(an, n) → người chơi có nghĩ là lạ không
  const S = SIM.newState(seed, { loop: true, seen: o.seen }); let k = 0, first = LOOP.tile(S, 0).an; const log = { stop: 0, wrong: 0, miss: 0, plain: 0, run: 0, tiles: 0, ids: {} }; let lastN = -1, near = -1;
  while (!S.ending && k++ < 60 * (o.max || 1200)) {
    const z = S.lz, t = LOOP.tile(S, z.n), pos = S.s - z.n * LOOP.L; if (z.n !== lastN && z.dark <= 0) { lastN = z.n; log.tiles++; if (t.an) { log.ids[t.an] = 1; log.run = 0; } else { log.plain++; if (++log.run > 3 && z.streak < LOOP.GOAL) fail('quá 3 đoạn bình thường liền nhau'); } if (t.km !== LOOP.KM0 + z.streak) fail(`biển ghi ${t.km}, chuỗi ${z.streak}`); }
    const next = LOOP.tile(S, z.n + 1), stop = o.early ? (!t.an && next.an && pos > LOOP.L - 28 && near !== z.n) || (t.an && pos > 20) : pos > 95 && see(t.an, z.n);
    SIM.step(S, stop && z.dark <= 0 ? { brake: true } : { gas: true });
    for (const e of S.events) { if (e.type === 'loopstop') { log.stop++; if (!e.ok) log.wrong++; } if (e.type === 'loopnear') near = z.n; if (e.type === 'looppass' && !e.ok) log.miss++; if (e.type === 'hit' || e.type === 'via') fail('có va chạm trong đường lặp'); }
  }
  return { S, log, first };
}
const all = {}; let t = 0, tiles = 0, plain = 0;
for (let n = 0; n < N; n++) { const { S, log, first } = play(n, (an) => !!an, {}); if (first) fail('đoạn đầu có điều lạ'); if (S.ending !== 'loop' || log.wrong || log.miss) fail(`lượt ${n}: chơi đúng mà ${S.ending} sai ${log.wrong} sót ${log.miss}`); Object.assign(all, log.ids); t += S.t; tiles += log.tiles; plain += log.plain; }
console.log('chơi đúng: thắng', N, 'lượt, TB', (t / N / 60).toFixed(1), 'phút; đoạn bình thường', Math.round(plain / tiles * 100) + '%; điều lạ đã gặp', Object.keys(all).length + '/' + LOOP.A.length);
if (Object.keys(all).length !== LOOP.A.length) fail('có điều lạ không bao giờ xuất hiện');
for (let n = 0; n < N; n++) { const { S, log } = play(n, null, { early: true }); if (S.ending !== 'loop' || log.wrong || log.miss) fail(`lượt ${n}: dừng sát biển mà bị tính (${log.wrong}/${log.miss})`); }
for (const [name, f] of [['luôn chạy', () => false], ['luôn dừng', () => true], ['tung đồng xu', (an, n) => (Math.sin(n * 91.7) * 1e4 % 1 + 1) % 1 < 0.5]]) { let w = 0; for (let n = 0; n < N; n++) if (play(n, f, { max: 300 }).S.ending) w++; console.log(name.padEnd(13), 'thắng', w + '/' + N, 'trong 5 phút'); if (w > N * 0.12) fail(name + ' thắng quá dễ'); }
{ let G = [], r = 0; while (G.length < LOOP.A.length && r++ < 40) G = play(r, (an) => !!an, { seen: G }).S.lz.seen; console.log('gặp đủ', G.length, 'điều lạ sau', r, 'lượt chơi đúng'); if (r > 12) fail('gom đủ quá lâu'); }
console.log(bad ? 'HỎNG ' + bad : 'ĐẠT'); process.exit(bad ? 1 : 0);
