// node tools/guest-shots.cjs <url> <outdir> — chụp từng khách trong chiến dịch lúc soi, mỗi khách một ảnh.
const { chromium } = require(process.env.PW || 'playwright-core');
const [url, out] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim();
(async () => {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => console.log('LỖI', e.message));
  await p.goto(url + '?manual&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready);
  const ids = await p.evaluate(() => { window.__j = {}; for (const N of CAMP.NIGHTS) for (const j of N.jobs({})) if (!__j[j.g.id]) __j[j.g.id] = j; return Object.keys(__j); });
  for (const id of ids) {
    await p.evaluate((id) => { game.start(5, { jobs: [__j[id]] }); for (let i = 0; i < 40; i++) game.tick(1 / 60); game.press('accept'); let n = 0; while (game.state().phase !== 'inspect' && n++ < 9000) { const S = game.state(), d = S.target - S.s, st = S.phase === 'pickup' && d < S.v * S.v / 22 + 3; S.obs = []; S.obNext = 1e9; game.set({ gas: !st, brake: st }); game.tick(1 / 60); } game.set({}); for (let i = 0; i < 40; i++) game.tick(1 / 30); for (let i = 0; i < 4; i++) game.render(0.3); }, id);
    await p.screenshot({ path: `${out}/${id}.png`, timeout: 180000 }); console.log(id, await p.evaluate(() => game.state().phase));
  }
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
