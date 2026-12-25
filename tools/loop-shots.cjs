// node tools/loop-shots.cjs <url> <outdir> [id,...] — chụp đoạn bình thường và từng điều lạ ở cùng chỗ đứng, đo phần ảnh khác nhau, kiểm trả về y như cũ.
const { chromium } = require(process.env.PW || 'playwright-core'), fs = require('fs'), [url, out, only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim(), LOOP = require('../game/loop.js');
const AT = { alley: 13, white: 17, legs: 18, stools: 30, seller_gone: 38, seller_road: 40, crowd: 26, banner: 44, prints: 45, door: 43, dogs: 46, poster: 66, twin: 80, fallen: 76, man_back: 90, giant: 82, shrine_big: 96, shrine_side: 96, green: 100, lamps_red: 20, lamps_off: 20, walker: 60, mirror_empty: 60, mirror_follow: 60 };
let bad = 0;
(async () => {
  const cdp = process.env.CDP, b = cdp ? await chromium.connectOverCDP(cdp) : await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = cdp ? await b.contexts()[0].newPage() : await b.newPage(); await p.setViewportSize({ width: 1280, height: 720 }); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && errs.push(m.text())); p.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
  await p.goto(url + '?manual&r=' + Date.now()); await p.waitForFunction(() => window.game && game.ready); await p.evaluate(() => game.ready); await p.evaluate(() => game.loop(5));
  const frame = (an, m) => p.evaluate(([an, m]) => {
    const S = game.state(), z = S.lz, c = document.getElementById('c'), gl = c.getContext('webgl2'); z.n = 1; z.tiles = { 0: { n: 0, step: 0, km: 5, an: null, plain: 1 }, 1: { n: 1, step: 1, km: 6, an, plain: 1 }, 2: { n: 2, step: 2, km: 7, an: null, plain: 1 } };
    S.s = 180 + m; S.v = 0; S.x = 1.5; S.mirror = /^mirror/.test(an || '') || an === 'M'; if (an === 'M') z.tiles[1].an = null; GFX.setClock(10); for (let i = 0; i < 26; i++) game.render(1 / 1e6 + (i < 25 ? 0.05 : 0)); const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a);
    const P = window.__p; window.__p = a; let d = 0; if (P) for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - P[i]) + Math.abs(a[i + 1] - P[i + 1]) + Math.abs(a[i + 2] - P[i + 2]) > 60) d++; return +(d / (a.length / 4) * 100).toFixed(2);
  }, [an, m]);
  for (const m of [4, 30, 60, 90]) { await frame(null, m); await p.screenshot({ path: `${out}/_binh-thuong-${m}.png`, timeout: 180000 }); }
  for (const a of LOOP.A.filter((q) => !only || only.split(',').includes(q.id))) {
    const m = AT[a.id], base = a.id.startsWith('mirror') ? 'M' : null; await frame(base, m); const noise = await frame(base, m), diff = await frame(a.id, m); await p.screenshot({ path: `${out}/${a.id}.png`, timeout: 180000 }); const back = await frame(base, m), again = await frame(base, m);
    const okk = diff > noise + 0.03 && again <= noise + 0.02; if (!okk) bad++; console.log(okk ? 'đạt ' : 'HỎNG', a.id.padEnd(14), 'khác', diff + '%', 'nhiễu', noise + '%', 'trả về', again + '%');
  }
  console.log('lỗi trang:', [...new Set(errs)].slice(0, 8)); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})();
