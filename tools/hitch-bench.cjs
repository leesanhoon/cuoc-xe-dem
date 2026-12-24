// node tools/hitch-bench.cjs <url> [out.json] — đo khung hình đầu tiên khi từng thứ xuất hiện (ms, đợi card vẽ xong).
// CDP=http://127.0.0.1:19333 để đo trên Chrome của máy nhà; không có thì chạy Chromium tại chỗ (vẽ bằng CPU, số chỉ để so trước/sau).
const { chromium } = require(process.env.PW || 'playwright-core'), fs = require('fs');
const [url, out] = process.argv.slice(2);
(async () => {
  let b, p;
  if (process.env.CDP) { b = await chromium.connectOverCDP(process.env.CDP); p = b.contexts()[0].pages()[0] || await b.contexts()[0].newPage(); await p.setViewportSize({ width: 1920, height: 1080 }); }
  else { const exe = require('child_process').execSync('ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1').toString().trim(); b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); p = await b.newPage({ viewport: { width: 640, height: 360 } }); }
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  // mã đổ bóng được Chrome nhớ trên đĩa: thêm một dòng ngẫu nhiên để lần đo nào cũng như người chơi mới
  await p.addInitScript(() => { const o = WebGL2RenderingContext.prototype.shaderSource, salt = Math.random().toString(36).slice(2); WebGL2RenderingContext.prototype.shaderSource = function (s, t) { return o.call(this, s, t + '\n#define SALT_' + salt + ' 1\n'); }; });
  const t0 = Date.now(); await p.goto(url + '?manual&r=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
  await p.waitForFunction(() => window.game && game.ready, null, { timeout: 90000 }); await p.evaluate(() => game.ready); const loadMs = Date.now() - t0;
  const res = await p.evaluate(() => {
    const gl = document.getElementById('c').getContext('webgl2'), px = new Uint8Array(4), R = {};
    const draw = () => { const a = performance.now(); game.render(1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; };
    const rec = (n) => { const first = draw(), rest = []; for (let i = 0; i < 12; i++) rest.push(draw()); rest.sort((x, y) => x - y); R[n] = { first: +first.toFixed(1), usual: +rest[6].toFixed(1) }; };
    const find = (w) => { for (let n = 1; n < 4000; n++) { const js = SIM.makeNight(n), i = js.findIndex((j, k) => k < 5 && j.ghost === w.ghost && (!w.look || j.looks.includes(w.look)) && (!w.rule || j.rule.includes(w.rule))); if (i >= 0) { game.start(n); game.state().ji = i; return; } } throw new Error('không tìm thấy khách'); };
    rec('menu'); game.start(7); game.tick(1 / 60); rec('vào ca');
    find({ ghost: true, look: 'wet' }); let S = game.state(); S.phase = 'pickup'; S.target = S.s + 6; S.obs = []; rec('khách ướt');
    S.phase = 'ride'; S.target = S.s + 400; rec('chở khách');
    S.mirror = true; for (let i = 0; i < 1; i++) rec('nhìn gương'); S.mirror = false; for (let i = 0; i < 40; i++) draw();
    S.obs = [{ kind: 'dog', s: S.s + 12, x: 1, dir: -1, v: 0, w: 0.75, l: 0.9 }]; rec('chó'); S.obs = [{ kind: 'hole', s: S.s + 12, x: 1, v: 0, w: 0.8, l: 0.8 }]; rec('ổ gà');
    const s0 = S.s; for (let i = 0; i < 5; i++) S.obs.push({ kind: 'car', s: s0 + 15 + i * 7, x: -1.7, v: -9, w: 1.5, l: 2.6 }); rec('xe ngược chiều'); S.obs = [];
    S.env = 'rain'; rec('mưa'); S.env = 'fog'; rec('sương'); S.env = 'clear'; rec('trời quang');
    S.rule = { k: 'tail', side: Object.keys(CFG.TAIL_X)[0], bad: 0, t: 5 }; S.mirror = true; rec('xe bám đuôi'); S.rule = null; S.mirror = false; for (let i = 0; i < 40; i++) draw();
    S.gateS = S.s + 30; rec('cổng chùa'); S.gateS = null; GFX.scare('near'); rec('hù dọa');
    return R;
  });
  const v = Object.values(res), r = { loadMs, worst: Math.max(...v.map((x) => x.first)), over33: v.filter((x) => x.first > 33).length, res, errs: errs.slice(0, 8) };
  console.log(JSON.stringify(r, null, 1)); if (out) fs.writeFileSync(out, JSON.stringify(r, null, 1)); await b.close();
})().catch((e) => { console.error('LỖI', e.message); process.exit(1); });
