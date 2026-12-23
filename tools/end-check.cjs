// node tools/end-check.cjs <url> <outdir> — trình duyệt: gọi tên trước cửa (đêm 25), đêm 30 tới kết thúc, chọn lại đêm.
const { chromium } = require(process.env.PW || 'playwright-core');
const [url, out] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim();
let bad = 0; const ok = (c, m) => { console.log(c ? 'đạt ' : 'HỎNG', m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  const open = async () => { await p.goto(url + '?manual&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready); };
  const vis = (id) => p.evaluate((i) => !document.getElementById(i).hidden, id), shot = (n) => p.screenshot({ path: `${out}/${n}.png`, timeout: 180000 });
  const seed = (night, flags) => p.evaluate(([n, f]) => { const G = CAMP.fresh(); G.night = n; G.flags = f; G.money = 900; for (let i = 0; i < n; i++) G.hist[i] = { money: 0, star: 5, flags: {}, met: [], clues: [], up: {} }; localStorage.setItem('cxd_save', JSON.stringify(G)); }, [night, flags]);
  // chạy hết đêm; pick(ask) trả về chữ cần chọn, không có thì chọn câu đầu không phạm luật
  async function play(want, tag) {
    const t0 = Date.now(), seen = {};
    while (Date.now() - t0 < 240000) {
      const s = await p.evaluate(() => { const S = game.state(); const ph0 = S.phase; for (let i = 0; i < 900 && S.phase !== 'end'; i++) { if ((S.choice && i > 0) || (S.phase !== ph0) || (S.phase !== 'pickup' && S.phase !== 'ride' && i > 40)) break; S.obs = []; S.obNext = 1e9; const d = S.target - S.s, st = (S.phase === 'pickup' && d < S.v * S.v / 22 + 3) || (S.rule && S.rule.k === 'loop'), r = S.rule && S.rule.k === 'tail' ? CFG.TAIL_X[S.rule.side] : S.x; game.set({ gas: !st, brake: st, left: S.x > r + 0.2, right: S.x < r - 0.2 }); game.tick(1 / 60); } return { ph: S.phase, pt: S.pt, goi: !!S.goi, id: SIM.job(S).g.id, c: S.choice && S.choice.opts.map((o) => [o.text, !!o.bad]) }; });
      if (s.ph === 'end') break;
      if (s.ph === 'offer' && s.pt > 0.5) await p.keyboard.press('Enter'); if (s.ph === 'inspect' && s.pt > 0.5) { if (s.id === 'khongten' && !seen.k) { seen.k = 1; await p.evaluate(() => { for (let i = 0; i < 60; i++) game.tick(1 / 60); game.render(1 / 30); }); await shot(tag + '-khongten'); } await p.keyboard.press('KeyE'); } if (s.ph === 'money') await p.keyboard.press('KeyX');
      if (s.c) { let i = s.c.findIndex((x) => x[0].includes(want)); if (i < 0) i = s.c.findIndex((x) => !x[1]); if (s.goi && !seen[s.id]) { seen[s.id] = 1; ok(await vis('choice'), 'bảng gọi tên: ' + s.id); await p.evaluate(() => { game.tick(1 / 30); game.render(1 / 30); }); await shot(`${tag}-goi-${s.id}`); } await p.keyboard.press('Digit' + (i + 1)); }
    }
    console.log(tag, 'mất', Math.round((Date.now() - t0) / 1000) + 's, dừng ở', await p.evaluate(() => { const S = game.state(); return [S.ji, S.phase, S.goi, S.via, S.ending].join(' '); }));
    await p.evaluate(() => { game.set({}); for (let i = 0; i < 180; i++) game.tick(1 / 30); });
  }
  await open(); await seed(24, {}); await open(); await p.click('#bPlay'); await shot('shop'); await p.click('#bNight'); await shot('d25'); await p.click('#bPage'); await play('Tèo', 'd25'); ok(await vis('page'), 'hết đêm 25'); await p.click('#bPage'); ok((await p.evaluate(() => game.camp().flags.ve_khoa)) === 1, 'Khoa đã về');
  await seed(29, { ve_khoa: 1, ve_baba: 1, ve_codau: 1, ve_hatcheo: 1, ve_benhi: 1 }); await open(); await p.click('#bPlay'); await p.click('#bNight'); await p.click('#bPage'); await play('Đặt cho nó', 'd30'); ok(await vis('page'), 'hết đêm 30'); await shot('outro30'); await p.click('#bPage'); ok((await p.textContent('#pTitle')).startsWith('Kết thúc'), 'hiện kết thúc: ' + await p.textContent('#pTitle')); await shot('ket'); await p.click('#bPage'); ok((await p.textContent('#bPlay')).includes('kết thúc'), 'về màn hình chính'); await shot('title');
  await p.click('#bNights'); ok(await vis('book'), 'mở chọn đêm'); await shot('book'); const nb = p.locator('#kNights button'); ok(await nb.count() === 30, '30 đêm để chọn: ' + await nb.count()); await nb.nth(4).click(); await nb.nth(4).click(); ok(await vis('day') && (await p.evaluate(() => game.camp().night)) === 4, 'quay lại đêm 5');
  ok(!errs.length, 'không lỗi trang ' + JSON.stringify(errs.slice(0, 5))); await b.close(); console.log(bad ? 'HỎNG ' + bad : 'ĐẠT'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
