// node tools/camp-check.cjs <url> <outdir> — chiến dịch trên trình duyệt: đêm 1 bằng phím, lưu, tải lại trang, mua đồ, thua thì chạy lại.
const { chromium } = require(process.env.PW || 'playwright-core');
const [url, out] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim();
let bad = 0; const ok = (c, m) => { console.log(c ? 'đạt ' : 'HỎNG', m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  const open = async () => { await p.goto(url + '?manual&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready); };
  const vis = (id) => p.evaluate((i) => !document.getElementById(i).hidden, id), shot = (n) => p.screenshot({ path: `${out}/${n}.png`, timeout: 180000 });
  await open(); await p.keyboard.press('Enter'); ok(await vis('how'), 'bắt đầu mở nội quy'); await p.keyboard.press('Enter'); ok(await vis('page'), 'trang mở đầu đêm 1'); await shot('intro'); await p.keyboard.press('Enter'); ok(await vis('offer'), 'vào ca');
  // lái giao cho bot trong trang; nhận cuốc, trả lời, chở bằng phím thật
  let choice = 0, t0 = Date.now();
  while (Date.now() - t0 < 300000) {
    const s = await p.evaluate(() => { const S = game.state(); for (let i = 0; i < 20 && S.phase !== 'end'; i++) { S.obs = []; S.obNext = 1e9; const d = S.target - S.s, st = S.phase === 'pickup' && d < S.v * S.v / 22 + 3; game.set({ gas: !st, brake: st }); game.tick(1 / 60); if (S.choice) break; } return { ph: S.phase, pt: S.pt, c: !!S.choice }; });
    if (s.ph === 'end') break; if (s.ph === 'offer' && s.pt > 0.5) await p.keyboard.press('Enter'); if (s.ph === 'inspect' && s.pt > 0.5) await p.keyboard.press('KeyE'); if (s.ph === 'money') await p.keyboard.press('KeyX');
    if (s.c) { if (!choice++) { ok(await vis('choice'), 'hiện bảng trả lời khách'); await p.evaluate(() => game.render(1 / 30)); await shot('choice'); } await p.keyboard.press('Digit1'); }
  }
  await p.evaluate(() => { game.set({}); for (let i = 0; i < 180; i++) game.tick(1 / 30); }); ok(choice === 3, 'gặp đủ 3 lựa chọn: ' + choice); ok(await vis('page'), 'trang hết ca'); await shot('outro');
  await p.click('#bPage'); ok(await vis('day'), 'màn ban ngày'); ok((await p.evaluate(() => game.camp().night)) === 1 && (await p.evaluate(() => game.camp().flags.noithat_tu)) === 1, 'lưu đêm và lựa chọn'); await p.click('#bBook'); await shot('book'); await p.click('#bBookX'); await shot('day');
  await open(); ok((await p.textContent('#bPlay')).includes('đêm 2'), 'tải lại trang còn tiến trình'); await p.evaluate(() => { game.camp().money = 200; }); await p.click('#bPlay'); await p.click('#dShop div:nth-child(1) button'); ok((await p.evaluate(() => game.camp().money)) === 20, 'mua bùa');
  await p.click('#bNight'); await p.click('#bPage'); ok((await p.evaluate(() => game.state().via)) === 4, 'bùa cho thêm vía');
  await p.evaluate(() => { const S = game.state(); S.star = 3.1; S.ji = 0; S.phase = 'inspect'; S.target = S.s + 3; game.press('leave'); for (let i = 0; i < 180; i++) game.tick(1 / 30); }); ok(await vis('page'), 'thua thì hiện trang'); await p.click('#bPage'); ok(await vis('day') && (await p.evaluate(() => game.camp().night)) === 1, 'chạy lại đúng đêm 2');
  ok(!errs.length, 'không lỗi trang ' + JSON.stringify(errs.slice(0, 5))); await b.close(); console.log(bad ? 'HỎNG ' + bad : 'ĐẠT'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
