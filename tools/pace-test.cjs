// node tools/pace-test.cjs — kiểm phần tự chỉnh độ nét với các kiểu máy giả
const PACE = require('../game/pace.js'), A = require('assert');
const run = (ms, sec, k = 1.6) => { let c = 0; const P = PACE({ get: () => k, set: (v) => { k = v; c++; }, max: 1.6 }); for (let t = 0; t < sec;) { const d = Math.max(1 / 60, ms(k, t) / 1000); P.tick(d); t += d; } return { k, c, fps: P.fps }; };
let r = run(() => 5, 60); A(r.k === 1.6 && r.c === 0, 'máy khỏe giữ nguyên');
r = run((k) => 4 + 14 * k * k, 120); A(r.k < 1.2 && r.fps >= 50, 'card yếu phải giảm: ' + JSON.stringify(r));
r = run((k, t) => (t < 30 ? 4 + 14 * k * k : 5), 240); A(r.k > 1.55, 'hết nặng thì nét lại: ' + JSON.stringify(r));
r = run(() => 33.4, 120); A(r.k === 1.6 && r.c <= 10, 'khóa 30 hình/giây thì giữ nét: ' + JSON.stringify(r));
r = run((k) => 3 + 9 * k * k, 600); A(r.c < 30, 'không nhảy qua lại liên tục: ' + JSON.stringify(r));
r = run((k) => 900 * k, 30); A(r.k === 0.6, 'máy cực yếu xuống mức thấp nhất: ' + JSON.stringify(r));
console.log('pace: đạt 6/6');
