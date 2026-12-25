// Luật chơi, không đụng DOM. step(S, input) chạy đúng 1/60 giây; S.events là sự kiện của bước đó.
// input: gas brake left right mirror (giữ) · accept ask(0-2) take leave yes no (bấm)
(function (root) {
  const node = typeof module !== 'undefined';
  const C = node ? require('./config.js') : root.CFG, T = node ? require('./story.js') : root.STORY, LOOP = node ? require('./loop.js') : root.LOOP;
  function rngOf(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const span = (r, a) => a[0] + r() * (a[1] - a[0]);
  function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function makeNight(seed) {
    const r = rngOf(seed), gs = shuffle(r, T.GUESTS).slice(0, 5);
    // cuốc 1 luôn là người; trong 4 cuốc giữa có 2 hoặc 3 ma
    const mid = shuffle(r, r() < 0.5 ? [1, 1, 0, 0] : [1, 1, 1, 0]);
    const jobs = gs.map((g, i) => {
      const ghost = i > 0 && !!mid[i - 1], hard = shuffle(r, ['noshadow', 'float']), soft = shuffle(r, ['wet', 'pale', 'still']);
      const looks = ghost ? [hard[0], soft[0]] : (i > 0 && r() < 0.6 ? [soft[0]] : []);
      const ans = Object.assign({}, g.human);
      // ma: 2 trong 3 câu trả lời lộ, nên hỏi 2 câu luôn trúng ít nhất 1
      if (ghost) shuffle(r, ['name', 'dest', 'late']).slice(0, 2).forEach((k) => { ans[k] = g.ghost[k]; });
      else if (looks[0]) ans.late = T.EXCUSE[looks[0]];
      return { g, ghost, looks, ans, rule: ghost ? shuffle(r, ['keep', 'call', 'money']).slice(0, 2) : [], fare: 20 + Math.floor(r() * 6) * 5 };
    });
    jobs.push({ g: T.FINAL, ghost: true, final: true, looks: ['noshadow', 'still'], ans: T.FINAL.ghost, rule: ['call', 'keep'], fare: 0 });
    return jobs;
  }

  // opt (chiến dịch): jobs viết sẵn, via, star, money, flags. Không có opt = chế độ một đêm.
  // Cuốc viết sẵn: { g, ghost, looks, ans, rule, fare, len?, talk: [chuỗi | {who?, text, set?} | {ask, opts: [{text, reply, set?}]}], must? }
  function newState(seed, opt) {
    opt = opt || {};
    const S = { seed: seed >>> 0, r: rngOf((seed ^ 0x9e3779b9) >>> 0), jobs: opt.jobs || makeNight(seed), story: !!opt.jobs, flags: Object.assign({}, opt.flags), up: opt.up || {}, env: opt.env || 'clear', choice: null, done: [], ji: 0, phase: 'offer', t: 0, pt: 0,
      s: 0, x: 1.5, v: 0, legStart: 0, target: 0, gateS: null, obs: [], obNext: 0, hitT: 0, mirror: false,
      via: C.VIA, star: C.STAR0, money: 0, asked: [], heard: [], rule: null, plan: [], talkI: 0, log: [], events: [], ending: null };
    for (const k of ['via', 'star', 'money']) if (opt[k] != null) S[k] = opt[k];
    if (opt.loop) { const g = T.GUESTS.find((q) => q.id === 'yta'); S.jobs = [{ g, ghost: false, looks: [], ans: g.human, rule: [], fare: 0 }]; S.lz = LOOP.make(S.r, opt.seen); S.phase = 'ride'; S.s = 2; S.target = 1e9; S.obNext = Infinity; }
    return S;
  }
  const job = (S) => S.jobs[S.ji];
  function ev(S, type, o) { S.events.push(Object.assign({ type }, o)); }
  function setPhase(S, p) { S.phase = p; S.pt = 0; ev(S, 'phase', { p }); }
  function leg(S, len) { S.legStart = S.s; S.target = S.s + len; S.obs = S.obs.filter((o) => o.s > S.s - 20 && o.s < S.s + 5); S.obNext = S.s + 45; }
  function loseVia(S, why) { S.via--; S.log.push(why); ev(S, 'via', { why }); if (S.via <= 0) finish(S, 'lost'); }
  function star(S, d) { S.star = Math.max(0, Math.round((S.star - d) * 10) / 10); ev(S, 'star', { d }); if (S.star < C.STAR_MIN) finish(S, 'banned'); }
  function finish(S, e) { if (S.ending) return; S.ending = e; S.rule = null; setPhase(S, 'end'); }
  function nextJob(S, how) {
    if (S.ending) return; S.choice = null; S.done.push({ id: job(S).g.id, ghost: job(S).ghost, how: how || 'rode' }); ev(S, 'jobdone', { ji: S.ji, how: how || 'rode' });
    if (S.ji + 1 >= S.jobs.length) { finish(S, 'done'); return; }
    S.ji++; S.asked = []; S.heard = []; S.rule = null; S.plan = []; S.talkI = 0; S.gateS = null; S.goi = 0; S.lz = null; setPhase(S, 'offer'); }

  // ---------- chế độ đường lặp
  function loopStep(S, i) {
    const z = S.lz, dt = C.DT;
    if (z.dark > 0) { // màn hình tối: đưa xe về đầu đoạn kế
      const b = z.dark; z.dark -= dt; S.v = 0;
      if (b > C.LOOP_DARK / 2 && z.dark <= C.LOOP_DARK / 2) { for (const k in z.tiles) if (+k > z.n) delete z.tiles[k]; z.n++; S.s = z.base + z.n * LOOP.L + 2; S.x = 1.5; LOOP.tile(S, z.n); ev(S, 'loopkm', { km: LOOP.tile(S, z.n).km }); }
      return;
    }
    drive(S, i); S.v = Math.min(S.v, C.LOOP_VMAX); const n = LOOP.at(S);
    if (n > z.n) pass(S);
    const pos = S.s - z.base - z.n * LOOP.L;
    const out = z.streak >= LOOP.GOAL ? 0 : LOOP.tile(S, z.n + 1).step >= LOOP.GOAL ? 1 : -1; S.gateS = out < 0 ? null : z.base + (z.n + out) * LOOP.L + 70; // cổng chùa ở cây số 13
    if (!out) { if (pos > 80) finish(S, 'loop'); return; }
    if (S.v > 3) z.armed = true; z.hold = z.armed && S.v < C.STOP_V ? z.hold + dt : 0;
    if (z.hold < C.LOOP_STOP) return;
    // sát biển cây số kế thì không tính, bất kể có gì lạ hay không: không lộ đáp án, không lợi dụng được đoạn sau
    if (pos > LOOP.L - C.LOOP_AHEAD) { z.hold = 0; z.armed = false; ev(S, 'loopnear'); return; }
    const an = LOOP.tile(S, z.n).an; z.hold = 0; z.armed = false; z.dark = C.LOOP_DARK;
    if (an) { z.streak++; z.got.push(an); if (!z.seen.includes(an)) z.seen.push(an); } else { z.streak = 0; z.resets++; }
    ev(S, 'loopstop', { ok: !!an, an });
  }
  function pass(S) {
    const z = S.lz, t = LOOP.tile(S, z.n), next = LOOP.tile(S, z.n + 1);
    if (t.an) { z.streak = 0; z.resets++; } else z.streak++;
    z.n++; delete z.tiles[z.n - 3]; ev(S, 'looppass', { ok: !t.an, an: t.an, km: next.km });
  }

  function spawn(S) {
    while (S.obNext < Math.min(S.s + 170, S.target - 30)) {
      if (S.lz && S.obNext > S.lz.base - 90 && S.obNext < S.lz.base + LOOP.L * 3) { S.obNext = S.lz.base + LOOP.L * 3 + 20; continue; } // đường lặp: để trống cho người chơi nhìn
      const k = S.r(), kind = k < 0.45 ? 'hole' : k < 0.65 ? 'dog' : 'car', y = S.obNext;
      // xe ngược chiều luôn bên trái; ổ gà, chó ở bất kỳ làn nào; luôn chừa một lối đi
      if (kind === 'car') S.obs.push({ kind, s: y + 60, x: -1.7, v: -9, w: 1.5, l: 2.6 });
      else if (kind === 'dog') { const d = S.r() < 0.5 ? 1 : -1; S.obs.push({ kind, s: y, x: 3.4 * d, dir: -d, v: 0, w: 0.75, l: 0.9 }); }
      else S.obs.push({ kind, s: y, x: S.r() < 0.6 ? 1.5 : -0.6, v: 0, w: 0.8, l: 0.8 });
      S.obNext += span(S.r, C.OB_GAP);
    }
  }
  function drive(S, i) {
    const dt = C.DT;
    if (i.gas) S.v += C.ACC * dt * (1 - S.v / (C.VMAX * 1.25)); else S.v -= C.DRAG * dt;
    if (i.brake) S.v -= C.BRAKE * (S.env === 'rain' && !S.up.lop ? 0.75 : 1) * (1 + 0.25 * (S.up.phanh || 0)) * dt;
    S.v = Math.max(0, Math.min(C.VMAX, S.v));
    S.steer = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    S.x += S.steer * C.STEER * dt * Math.min(1, S.v / 4);
    S.x = Math.max(-C.HALF, Math.min(C.HALF, S.x));
    S.s += S.v * dt; S.hitT -= dt;
    spawn(S);
    for (const o of S.obs) {
      o.s += o.v * dt;
      if (o.kind === 'dog' && o.s - S.s < 24) { if (!o.run) { o.run = true; ev(S, 'bark', { x: o.x }); } o.x += o.dir * 2.1 * dt; }
      if (o.kind === 'car' && !o.horn && o.s - S.s < 32) { o.horn = true; ev(S, 'horn', { x: o.x }); }
      if (S.hitT <= 0 && !o.hit && Math.abs(o.s - S.s) < o.l && Math.abs(o.x - S.x) < o.w && S.v > 3) {
        o.hit = true; S.hitT = C.HIT_IFRAME; S.v *= C.HIT_V; ev(S, 'hit', { kind: o.kind }); star(S, C.STAR_HIT * (S.up.giap ? 0.5 : 1));
        if (S.ending) return;
      }
    }
    S.obs = S.obs.filter((o) => o.s > S.s - 25);
  }
  function startRide(S) {
    const j = job(S), len = j.len || span(S.r, C.RIDE_LEN);
    leg(S, len);
    if (j.ghost) {
      S.gateS = S.s + len * 0.74;
      // thứ tự trên đường: gọi tên → giữ ga → tới nơi mới đưa tiền
      if (j.rule.includes('call')) S.plan.push({ k: 'call', at: S.s + len * 0.2 });
      if (j.rule.includes('keep')) S.plan.push({ k: 'keep', at: S.s + len * 0.42 });
    }
    if (j.event === 'loop') { // đoạn lặp thật: miếu hiện ra ba lần, luật bắt đầu khi tới gần cái miếu thứ ba
      const base = Math.ceil((S.s + len * 0.42) / 60) * 60, n = j.talk ? j.talk.length : 1; S.lz = LOOP.story(S.r, base);
      S.plan.push({ k: 'loop', at: Math.max(base + 405, S.s + len * (0.05 + 0.87 * (n - 1) / n) + 32) });
    } else if (j.event) S.plan.push({ k: j.event, at: S.s + len * 0.5 }); // sự kiện trên đường, khách người cũng gặp: 'tail'
    if (j.talk) j.talk.forEach((line, n) => S.plan.push({ k: 'line', line, at: S.s + len * (0.05 + 0.87 * n / j.talk.length) }));
    else S.plan.push({ k: 'talk', at: S.s + len * 0.1 }, { k: 'talk', at: S.s + len * 0.82 });
    S.plan.sort((a, b) => a.at - b.at);
    setPhase(S, 'ride');
  }
  function answer(S, i) { // trả lời khách: bấm 1-3; im lặng quá lâu thì khách tự nói tiếp (trừ lúc đã dừng xe gọi tên)
      S.choice.t += C.DT; const o = i.ask != null ? S.choice.opts[i.ask] : null;
      if (o) { if (o.set) Object.assign(S.flags, o.set); ev(S, 'reply', { said: o.text, text: o.reply }); S.choice = null; if (o.bad) { ev(S, 'scare', { k: o.bad }); loseVia(S, o.bad); if (S.ending) return; } }
      else if (!S.goi && S.choice.t > C.CHOICE_T) { ev(S, 'reply', { said: '', text: S.choice.quiet || '' }); S.choice = null; }
  }
  function rideRules(S, i) {
    const j = job(S);
    if (S.choice) { answer(S, i); if (S.ending) return; }
    while (S.plan.length && S.s >= S.plan[0].at && !S.rule && !S.choice) {
      const p = S.plan.shift();
      if (p.k === 'line') {
        const l = typeof p.line === 'string' ? { text: p.line } : p.line;
        if (l.set) Object.assign(S.flags, l.set);
        if (l.ask) { S.choice = { t: 0, opts: l.opts, quiet: l.quiet }; ev(S, 'choice', { text: l.ask, opts: l.opts.map((o) => o.text) }); } else ev(S, 'talk', { text: l.text, who: l.who });
        continue;
      }
      if (p.k === 'talk') { ev(S, 'talk', { text: j.g.talk[S.talkI++ % j.g.talk.length] }); continue; }
      S.rule = { k: p.k, t: 0, bad: 0, text: p.k === 'call' ? T.CALLS[Math.floor(S.r() * T.CALLS.length)] : '' };
      // xe không đèn bám sau: nó lách bên nào thì phải chắn bên đó. Dọn chướng ngại để không ép người chơi vào thế chết.
      if (p.k === 'tail') { S.rule.side = S.r() < 0.5 ? 0 : 1; S.rule.st = 0; S.obs = S.obs.filter((o) => o.s < S.s); S.obNext = S.s + C.VMAX * C.TAIL_T + 40; }
      ev(S, 'rule', { k: p.k, text: S.rule.text, side: S.rule.side });
    }
    const R = S.rule; if (!R) return;
    R.t += C.DT;
    if (R.k === 'call') {
      if (i.mirror && R.t > C.CALL_GRACE) { S.rule = null; ev(S, 'scare', { k: 'call' }); loseVia(S, 'call'); }
      else if (R.t > C.CALL_T * (S.up.chuong ? 0.5 : 1)) { S.rule = null; ev(S, 'ruleok', { k: 'call' }); }
    } else if (R.k === 'loop') { // đường lặp: dừng hẳn, giữ yên vài giây
      R.bad = S.v < C.STOP_V ? R.bad + C.DT : 0;
      if (R.bad > C.LOOP_HOLD) { S.rule = null; ev(S, 'ruleok', { k: 'loop' }); }
      else if (R.t > C.LOOP_T) { S.rule = null; ev(S, 'scare', { k: 'loop' }); loseVia(S, 'loop'); }
    } else if (R.k === 'tail') {
      R.st += C.DT;
      if (R.t > C.TAIL_T) { S.rule = null; ev(S, 'ruleok', { k: 'tail' }); return; }
      if (R.st > C.TAIL_SWAP) { R.st = 0; R.side = 1 - R.side; ev(S, 'tailswap', { side: R.side }); }
      if (R.st > C.TAIL_GRACE) { const open = Math.abs(S.x - C.TAIL_X[R.side]) > C.TAIL_W; R.bad = open ? R.bad + C.DT : Math.max(0, R.bad - C.DT * 0.5); if (R.bad > C.TAIL_LIMIT) { S.rule = null; ev(S, 'scare', { k: 'tail' }); loseVia(S, 'tail'); } }
    } else if (R.k === 'keep') {
      if (S.s >= S.gateS) { S.rule = null; ev(S, 'ruleok', { k: 'keep' }); return; }
      if (R.t > C.KEEP_GRACE) { R.bad = S.v < C.KEEP_V ? R.bad + C.DT : Math.max(0, R.bad - C.DT * 0.5); if (R.bad > C.KEEP_LIMIT) { S.rule = null; ev(S, 'scare', { k: 'keep' }); loseVia(S, 'keep'); } }
    }
  }
  function arrive(S) {
    const j = job(S);
    if (j.final) { finish(S, 'home'); return; }
    if (j.goi && !S.goi) { S.goi = C.GOI_T; S.rule = null; S.obs = []; S.choice = { t: 0, opts: j.goi.opts }; ev(S, 'choice', { hold: true, text: j.goi.ask, opts: j.goi.opts.map((o) => o.text) }); return; }
    S.choice = null;
    if (j.rule.includes('money')) { setPhase(S, 'money'); return; }
    if (!j.ghost) S.money += j.fare;
    const ve = j.goi && j.goi.flag ? !!S.flags[j.goi.flag] : null; ev(S, 'paid', { fare: j.ghost ? 0 : j.fare, ve }); nextJob(S);
  }

  function step(S, i) {
    S.events = []; S.t += C.DT; S.pt += C.DT; S.mirror = !!i.mirror;
    const j = job(S);
    if (S.lz && S.lz.endless) { if (S.phase === 'ride') loopStep(S, i); return; }
    if (S.phase === 'offer') { S.v = Math.max(0, S.v - 6 * C.DT); S.s += S.v * C.DT; if (i.accept && S.pt > 0.4) { leg(S, span(S.r, C.PICK_LEN)); setPhase(S, 'pickup'); } }
    else if (S.phase === 'pickup') {
      drive(S, i); if (S.ending) return;
      const d = S.target - S.s;
      if (Math.abs(d) < C.STOP_ZONE && S.v < C.STOP_V) { S.v = 0; S.obs = []; setPhase(S, 'inspect'); }
      else if (d < -C.STOP_ZONE) { // chạy lố: quay lại
        S.s = S.target - 60; S.v = 0; S.obs = []; ev(S, 'missed'); star(S, C.STAR_MISS);
      }
    } else if (S.phase === 'inspect') {
      const k = 1 - Math.exp(-4 * C.DT); S.s += (S.target - 3.3 - S.s) * k; S.x += (0.7 - S.x) * k; // trườn tới sát khách
      if (i.ask != null && S.asked.length < C.ASKS + (S.up.tra || 0)) {
        const q = T.QUESTIONS[i.ask];
        if (q && !S.asked.includes(q.id)) { S.asked.push(q.id); const a = j.ans[q.id]; S.heard.push({ q: q.text, a }); ev(S, 'answer', { q: q.text, a }); }
      }
      if (i.take) { ev(S, 'take'); startRide(S); }
      else if (i.leave) {
        if (j.final) { finish(S, 'alone'); return; }
        if (j.must) { ev(S, 'refuse', { text: j.must }); return; } // cuốc cốt truyện: không bỏ được
        ev(S, 'leave', { ghost: j.ghost });
        if (j.ghost) { S.log.push('spotted'); ev(S, 'spotted'); } else { S.log.push('refused'); star(S, C.STAR_REFUSE); }
        nextJob(S, 'left');
      }
    } else if (S.phase === 'ride' && S.goi) { // xe đã dừng trước cửa: chọn tên để gọi, rồi nghe trả lời xong mới đi tiếp
      S.v = Math.max(0, S.v - 12 * C.DT); S.s += S.v * C.DT;
      if (S.choice) answer(S, i); else if ((S.goi -= C.DT) <= 0) { S.goi = 1; arrive(S); }
    } else if (S.phase === 'ride') {
      drive(S, i); if (S.ending) return;
      rideRules(S, i); if (S.ending) return;
      if (S.s >= S.target) arrive(S);
    } else if (S.phase === 'money') {
      S.v = Math.max(0, S.v - 9 * C.DT); S.s += S.v * C.DT;
      if (i.yes) { ev(S, 'scare', { k: 'money' }); loseVia(S, 'money'); nextJob(S); }
      else if (i.no || S.pt > C.MONEY_T) { ev(S, 'ruleok', { k: 'money' }); nextJob(S); }
    }
  }
  const SIM = { newState, step, makeNight, job };
  root.SIM = SIM; if (node) module.exports = SIM;
})(typeof window !== 'undefined' ? window : globalThis);
