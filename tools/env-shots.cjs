// node tools/env-shots.cjs <url> <outdir> — mưa, sương, xe bám đuôi (nhìn thẳng và nhìn gương).
const { chromium } = require(process.env.PW || 'playwright-core');
const [url, out] = process.argv.slice(2), fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim();
(async () => {
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => console.log('LỖI', e.message));
  await p.goto(url + '?manual&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready);
  for (const [name, env, k, mirror] of [['rain', 'rain'], ['fog', 'fog'], ['tail', 'rain', 'tail'], ['tailmirror', 'rain', 'tail', true]]) {
    await p.evaluate(([env, k, mirror]) => {
      const j = CAMP.NIGHTS[4].jobs({}).find((q) => q.event === 'tail'); game.start(5, { env, jobs: [j] }); const go = (n, i) => { game.set(i); for (let q = 0; q < n; q++) game.tick(1 / 60); };
      go(40, {}); game.press('accept'); let n = 0; while (game.state().phase !== 'inspect' && n++ < 9000) { const S = game.state(), d = S.target - S.s, st = S.phase === 'pickup' && d < S.v * S.v / 16 + 3; S.obs = []; S.obNext = 1e9; go(1, { gas: !st, brake: st }); }
      go(40, {}); game.press('take'); n = 0; while (n++ < 9000) { const S = game.state(); S.obs = []; S.obNext = 1e9; go(1, { gas: true }); if (k ? S.rule && S.rule.k === k : S.s - S.legStart > 160) break; }
      go(50, { gas: true, mirror: !!mirror }); for (let i = 0; i < 4; i++) game.render(0.3);
    }, [env, k, mirror]);
    await p.screenshot({ path: `${out}/${name}.png`, timeout: 180000 }); console.log(name, await p.evaluate(() => { const S = game.state(); return [S.phase, S.env, S.rule && S.rule.k + S.rule.side, S.via].join(' '); }));
  }
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
