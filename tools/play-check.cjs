// node tools/play-check.cjs <url> <outdir> — chơi trọn một đêm bằng phím thật, từ tiêu đề tới kết, và kiểm tạm dừng.
// Đồng hồ giả (manual) để chạy nhanh hơn thật; phím đi qua đúng đường bàn phím của trình duyệt.
const { chromium } = require(process.env.PW || 'playwright-core');
const [url, out] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim();
let bad = 0; const ok = (c, m) => { console.log(c ? 'đạt ' : 'HỎNG', m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1000, height: 600 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && errs.push(m.text())); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  await p.goto(url + '?manual&seed=21&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready);
  const vis = (id) => p.evaluate((i) => !document.getElementById(i).hidden, id);
  await p.keyboard.press('Enter'); ok(await vis('how'), 'Enter ở tiêu đề mở nội quy'); await p.screenshot({ path: out + '/how.png', timeout: 180000 });
  await p.keyboard.press('Enter'); ok(await vis('offer'), 'Enter ở nội quy bắt đầu ca, hiện cuốc đầu');
  await p.keyboard.press('Escape'); ok(await vis('pause') && !(await vis('offer')), 'Esc tạm dừng'); await p.click('#bRules'); ok(await vis('how'), 'xem lại nội quy khi tạm dừng'); await p.keyboard.press('Escape'); ok(await vis('pause'), 'Esc quay lại tạm dừng'); await p.click('#bResume'); ok(await vis('offer') && !(await vis('pause')), 'chạy tiếp');
  const down = new Set(); const hold = async (k, on) => { if (on && !down.has(k)) { down.add(k); await p.keyboard.down(k); } if (!on && down.has(k)) { down.delete(k); await p.keyboard.up(k); } };
  const st = () => p.evaluate(() => { const S = game.state(), j = SIM.job(S); return { ph: S.phase, pt: S.pt, d: S.target - S.s, v: S.v, x: S.x, s: S.s, ji: S.ji, ghost: j.ghost, final: !!j.final, rule: S.rule && S.rule.k, asked: S.asked.length, ending: S.ending, via: S.via, star: S.star, t: S.t, obs: S.obs.map((o) => ({ kind: o.kind, s: o.s, x: o.x, v: o.v, w: o.w, dir: o.dir })) }; });
  let last = '', took = false, t0 = Date.now(), log = [];
  while (Date.now() - t0 < 420000) {
    const S = await st(); if (S.ph === 'end') break; const tag = S.ji + S.ph; if (tag !== last) { log.push(tag); last = tag; }
    if (S.ph === 'offer') { for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) await hold(k, false); if (S.pt > 0.5) await p.keyboard.press('Enter'); }
    else if (S.ph === 'inspect') { await hold('KeyS', false); await hold('KeyW', false); if (S.asked < 2) await p.keyboard.press(S.asked ? 'Digit2' : 'Digit1'); else if (S.pt > 1) { const take = !S.ghost || S.final || !took; if (S.ghost && !S.final && take) took = true; await p.keyboard.press(take ? 'KeyE' : 'KeyX'); } } // chở thử một ma và làm đúng luật
    else if (S.ph === 'money') await p.keyboard.press('KeyX');
    else {
      const stop = S.ph === 'pickup' && S.d < S.v * S.v / 20 + 4; let best = null;
      for (const x of [1.5, 2.9, 0.4, -0.6, -1.7, -2.9]) { let c = Math.abs(x - S.x) * 0.3 + Math.abs(x - 1.5) * 0.1; for (const q of S.obs) { if (q.s < S.s - 1 || q.s - S.s > (q.kind === 'car' ? 50 : 30)) continue; const tt = Math.max(0, q.s - S.s) / Math.max(4, S.v - q.v), qx = q.kind === 'dog' ? q.x + q.dir * 2.1 * tt : q.x; if (Math.abs(qx - x) < q.w + 0.4) c += 20 / (1 + tt); } if (!best || c < best.c) best = { x, c }; }
      await hold('KeyW', !stop && S.v < 13); await hold('KeyS', stop); await hold('KeyA', best.x < S.x - 0.15); await hold('KeyD', best.x > S.x + 0.15);
    }
    await p.evaluate(() => { for (let i = 0; i < 4; i++) game.tick(1 / 60); });
  }
  const E = await st(); console.log(log.join(' > ')); console.log('kết', E.ending, 'vía', E.via, 'sao', E.star, 'giờ chơi', (E.t / 60).toFixed(1), 'phút');
  ok(E.ending === 'home', 'về tới nhà bằng phím thật'); ok(E.via === 3, 'chở nhầm ma mà làm đúng nội quy thì không mất vía');
  await p.evaluate(() => { for (let i = 0; i < 180; i++) game.tick(1 / 30); game.render(1 / 30); }); ok(await vis('end'), 'hiện bảng kết'); await p.screenshot({ path: out + '/end.png', timeout: 180000 });
  await p.click('#bAgain'); ok(await vis('offer') && !(await vis('end')), 'chạy đêm khác'); ok((await p.evaluate(() => { AUDIO.init(); return new Promise((r) => { const i = setInterval(() => { if (AUDIO.ready) { clearInterval(i); r(true); } }, 100); setTimeout(() => r(false), 20000); }); })), 'âm thanh tải xong');
  for (const [name, f] of [['lost', () => { const S = game.state(); S.via = 1; S.phase = 'money'; game.press('yes'); }], ['banned', () => { const S = game.state(); S.star = 3.1; S.ji = 0; S.phase = 'inspect'; S.target = S.s + 3; game.press('leave'); }]]) { await p.evaluate(() => game.start(3)); await p.evaluate(f); await p.evaluate(() => { for (let i = 0; i < 180; i++) game.tick(1 / 30); }); ok(await vis('end') && (await p.evaluate(() => game.state().ending)) === name, 'kết thua: ' + name); }
  ok(!errs.length, 'không lỗi trang ' + JSON.stringify([...new Set(errs)].slice(0, 5))); await b.close(); console.log(bad ? 'HỎNG ' + bad : 'ĐẠT'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
