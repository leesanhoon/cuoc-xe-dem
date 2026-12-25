// node tools/loop-play.cjs <url> <outdir> — bấm vào chế độ Đường lặp như người chơi, đo FPS thật, rồi chơi hết lượt và chụp các màn hình.
const { chromium } = require(process.env.PW || 'playwright-core'), fs = require('fs'), [url, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.connectOverCDP(process.env.CDP), p = await b.contexts()[0].newPage(), errs = []; await p.setViewportSize({ width: 1920, height: 1080 });
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  const shot = (n) => p.screenshot({ path: `${out}/${n}.png` }), vis = (id) => p.evaluate((i) => { const e = document.getElementById(i), r = e.getBoundingClientRect(); return r.width > 0 && getComputedStyle(e).visibility !== 'hidden'; }, id);
  await p.goto(url + '?r=' + Date.now()); await p.evaluate(() => localStorage.removeItem('cxd_loop')); await p.reload(); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready); await p.waitForTimeout(800); await shot('1-title');
  await p.click('#bLoop'); await p.waitForTimeout(500); await shot('2-rules');
  const btn = await p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.id + ':' + e.textContent.trim())); console.log('nút trên màn thể lệ:', btn.join(' | '));
  await p.evaluate(() => { const v = [...document.querySelectorAll('button')].filter((e) => e.getBoundingClientRect().width > 0 && !/quay|đóng|về/i.test(e.textContent)); v[v.length - 1].click(); }); await p.waitForTimeout(500);
  console.log('vào đường lặp:', await p.evaluate(() => !!(game.state().lz && game.state().lz.endless)));
  await p.keyboard.down('KeyW'); const f = await p.evaluate(() => new Promise((r) => { const a = []; let l = performance.now(), t0 = l; (function k(n) { a.push(n - l); l = n; n - t0 < 15000 ? requestAnimationFrame(k) : r(a.slice(2)); })(l); })); await p.keyboard.up('KeyW');
  f.sort((x, y) => x - y); console.log('FPS', (1000 * f.length / f.reduce((a, c) => a + c, 0)).toFixed(0), 'khung p99', f[Math.floor(f.length * 0.99)].toFixed(1), 'ms, tệ nhất', f[f.length - 1].toFixed(1), 'ms'); await shot('3-hud');
  await p.keyboard.down('KeyS'); await p.waitForTimeout(3600); await shot('4-stop'); await p.keyboard.up('KeyS');
  // chơi nốt bằng luật đúng, tua nhanh
  const r = await p.evaluate(async () => { let n = 0; const S0 = game.state(); while (game.state().phase !== 'end' && n++ < 40000) { const S = game.state(), z = S.lz, t = z.tiles[z.n], pos = S.s - z.n * 180; game.set(t && t.an && pos > 60 && z.dark <= 0 ? { brake: true, KeyS: true, ArrowDown: true } : { gas: true, KeyW: true, ArrowUp: true }); game.tick(1 / 60); if (n % 240 === 0) await new Promise((q) => requestAnimationFrame(q)); } return { ending: game.state().ending, streak: game.state().lz && game.state().lz.streak, n }; });
  console.log('kết:', JSON.stringify(r)); await p.waitForTimeout(4500); await shot('5-end'); console.log('màn kết hiện:', await vis('end'), '| lưu:', await p.evaluate(() => localStorage.getItem('cxd_loop')));
  console.log('lỗi trang:', errs); await p.close(); process.exit(errs.length || r.ending !== 'loop' ? 1 : 0);
})().catch((e) => { console.log('LỖI', e.message); process.exit(1); });
