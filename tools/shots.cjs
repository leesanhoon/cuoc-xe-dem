// node tools/shots.cjs <url> <outdir> [tên cảnh,...] — chụp từng cảnh bằng đồng hồ giả
const { chromium } = require(process.env.PW || 'playwright-core');
const [url, out, only] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim();
(async () => {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && errs.push(m.text())); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  await p.goto(url + '?manual&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready);
  const run = (sec, draw) => p.evaluate(([sec, draw]) => { for (let i = 0; i < sec * 30; i++) { game.tick(1 / 30); if (i % draw === 0) game.render(draw / 30); } game.render(1 / 30); }, [sec, draw || 8]);
  // đi thẳng tới một cuốc có điều kiện cho trước
  const find = (w) => p.evaluate((w) => { for (let n = 1; n < 4000; n++) { const js = SIM.makeNight(n), i = js.findIndex((j, k) => k < 5 && (w.id ? j.g.id === w.id : true) && (w.ghost == null || j.ghost === w.ghost) && (!w.look || j.looks.includes(w.look)) && (!w.rule || j.rule.includes(w.rule))); if (i >= 0) { game.start(n); game.state().ji = i; return [n, i]; } } }, w);
  const toGuest = async () => { await p.evaluate(() => { game.press('accept'); }); await run(0.6); await p.evaluate(() => { game.press('accept'); }); await run(0.2); await p.evaluate(() => { const S = game.state(); S.s = S.target - 6; S.v = 0; S.obs = []; }); await run(2.2, 6); };
  const ride = async (k) => { await p.evaluate(() => game.press('take')); await run(0.3); await p.evaluate((k) => { const S = game.state(); game.set({ gas: true }); const r = S.plan.find((q) => q.k === k); S.v = 13; S.obs = []; S.obNext = S.target; if (r) { S.s = r.at - 4; S.plan = [r]; } }, k); await run(1.6, 6); };
  const shots = {
    title: async () => { await run(2); },
    offer: async () => { await p.evaluate(() => game.start(7)); await run(1); },
    town: async () => { await p.evaluate(() => { game.start(7); }); await run(0.6); await p.evaluate(() => game.press('accept')); await run(0.1); await p.evaluate(() => { game.set({ gas: true }); }); await run(5); },
    field: async () => { await p.evaluate(() => { game.start(7); game.state().ji = 1; for (let k = 6; k < 90; k++) { const h = Math.sin(Math.floor(k / 3) * 127.1 + 91 * 311.7 + 7.3) * 43758.5453, q = h - Math.floor(h); if (q > 0.45 && q < 0.75) { game.state().s = k * 60; break; } } }); await run(0.6); await p.evaluate(() => game.press('accept')); await run(0.1); await p.evaluate(() => game.set({ gas: true })); await run(3); },
    bamboo: async () => { await p.evaluate(() => { game.start(9); for (let k = 6; k < 90; k++) { const h = Math.sin(Math.floor(k / 3) * 127.1 + 91 * 311.7 + 7.3) * 43758.5453, q = h - Math.floor(h); if (q > 0.75) { game.state().s = k * 60; break; } } }); await run(0.6); await p.evaluate(() => game.press('accept')); await run(0.1); await p.evaluate(() => game.set({ gas: true })); await run(3); },
    human: async () => { await find({ ghost: false, id: 'yta' }); await toGuest(); },
    noshadow: async () => { await find({ ghost: true, look: 'noshadow', id: 'baba' }); await toGuest(); await p.evaluate(() => { game.press('ask', 0); }); await run(0.5); },
    float: async () => { await find({ ghost: true, look: 'float', id: 'hatcheo' }); await toGuest(); await p.evaluate(() => GFX.look(0.1, 0.8)); await run(1); },
    wet: async () => { await find({ ghost: true, look: 'wet', id: 'nhau' }); await toGuest(); },
    mirror: async () => { await p.evaluate(() => GFX.look(0, 0)); await find({ ghost: false, id: 'sinhvien' }); await toGuest(); await ride('talk'); await p.evaluate(() => game.set({ gas: true, mirror: true })); await run(1.5, 6); },
    scare: async () => { await find({ ghost: true, rule: 'call', id: 'hatcheo' }); await toGuest(); await ride('call'); await p.evaluate(() => game.set({ gas: true, mirror: true })); for (let i = 0; i < 40 && !(await p.evaluate(() => GFX.scaring())); i++) await run(0.1, 1); await run(0.35, 1); },
    keep: async () => { await find({ ghost: true, rule: 'keep', id: 'yta' }); await toGuest(); await ride('keep'); await p.evaluate(() => { game.set({}); game.state().rule.t = 5; game.state().rule.bad = 2.1; game.state().v = 5; }); for (let i = 0; i < 40 && !(await p.evaluate(() => GFX.scaring())); i++) await run(0.1, 1); await run(0.35, 1); },
    gate: async () => { await find({ ghost: true, rule: 'keep', id: 'yta' }); await toGuest(); await ride('keep'); await p.evaluate(() => { game.state().s = game.state().gateS - 26; }); await run(0.4, 4); },
    car: async () => { await p.evaluate(() => game.start(7)); await run(0.6); await p.evaluate(() => game.press('accept')); await run(0.1); await p.evaluate(() => { const S = game.state(); S.v = 8; S.obNext = 1e9; S.obs = [{ kind: 'car', s: S.s + 26, x: -1.7, v: -9, w: 1.5, l: 2.6 }, { kind: 'hole', s: S.s + 13, x: 1.3, v: 0, w: 0.8, l: 0.8 }, { kind: 'dog', s: S.s + 17, x: 3, dir: -1, v: 0, w: 0.75, l: 0.9 }]; }); await run(0.4, 3); },
    money: async () => { await find({ ghost: true, rule: 'money' }); await toGuest(); await ride('talk'); await p.evaluate(() => { const S = game.state(); S.rule = null; S.plan = []; S.s = S.target - 2; }); await run(1.5); },
    end: async () => { await p.evaluate(() => { game.start(7); const S = game.state(); S.ji = 5; }); await toGuest(); await p.evaluate(() => { game.press('take'); }); await run(0.2); await p.evaluate(() => { const S = game.state(); S.plan = []; S.rule = null; S.v = 10; S.s = S.target - 1; }); await run(3); },
  };
  for (const n of only ? only.split(',') : Object.keys(shots)) { try { await p.evaluate(() => GFX.look(0, 0)); await shots[n](); await p.screenshot({ path: `${out}/${n}.png`, timeout: 180000 }); const i = await p.evaluate(() => ({ c: GFX.info().calls, t: GFX.info().triangles, ph: game.state().phase })); console.log(n, JSON.stringify(i)); } catch (e) { console.log(n, 'HỎNG', e.message.split('\n')[0]); } await p.evaluate(() => { game.set({}); }); }
  console.log('lỗi trang:', [...new Set(errs)].slice(0, 12)); await b.close();
})();
