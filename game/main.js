// Vòng lặp chính, bàn phím, màn hình, phụ đề, gợi ý phím hiện một lần.
(function () {
  const C = window.CFG, T = window.STORY, $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search);
  let S = SIM.newState(1), started = false, paused = false, ready = false, manual = Q.has('manual'), acc = 0, last = 0, keys = {}, press = {}, howFrom = 'title', subT = 0, toastT = 0, queue = [], endT = 0, wasPhase = '';
  const seen = new Set(JSON.parse(localStorage.getItem('cxd_hints') || '[]'));
  const show = (id, on) => { $(id).hidden = !on; };
  const li = (a) => a.map((r) => `<li>${r}</li>`).join('');
  let G = CAMP.load(localStorage), camp = false, pageNext = null; // G: tiến trình chiến dịch; camp: đang chơi chiến dịch
  // chế độ đường lặp: nhớ các điều lạ đã thấy
  const LK = 'cxd_loop'; let looping = false, LP = { seen: [], wins: 0, told: 0 }; try { LP = Object.assign(LP, JSON.parse(localStorage.getItem(LK))); } catch (e) { console.warn('đường lặp', e.message); } const saveLoop = () => localStorage.setItem(LK, JSON.stringify(LP));
  const LOOP_RULES = ['Đoạn phố này lặp lại. Đoạn đầu tiên luôn bình thường, hãy nhớ kỹ nó.', 'Thấy có gì lạ: giữ S cho xe đứng hẳn.', 'Không có gì lạ: chạy tiếp qua biển cây số.', 'Nhớ nhìn gương. Có thứ chỉ hiện trong gương.', 'Đoán sai thì về lại cây số 5. Tới cây số 13 là thoát.'];
  const setRules = () => { $('rules').innerHTML = looping ? li(LOOP_RULES) : li(camp && G ? CAMP.rules(G.night) : T.RULES); }; setRules();

  // ---------- phím
  const HOLD = { KeyW: 'gas', ArrowUp: 'gas', KeyS: 'brake', ArrowDown: 'brake', Space: 'brake', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyQ: 'mirror' };
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyM') { AUDIO.setMute(!AUDIO.muted); sync(); return; }
    if (e.code === 'Escape') { if (!$('how').hidden && howFrom === 'pause') closeHow(); else if (started && S.phase !== 'end') setPause(!paused); e.preventDefault(); return; }
    if (!started || paused) { if (e.code === 'Enter' && document.activeElement.tagName !== 'BUTTON' && !e.repeat) { if (!$('how').hidden) $('bGo').click(); else if (!$('title').hidden) $('bPlay').click(); else if (!$('page').hidden) $('bPage').click(); } return; }
    if (HOLD[e.code]) { keys[HOLD[e.code]] = true; e.preventDefault(); }
    if (e.repeat) return;
    if (S.phase === 'offer' && e.code === 'Enter') { press.accept = true; e.preventDefault(); }
    if (S.phase === 'inspect') { const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0) press.ask = n; if (e.code === 'KeyE') press.take = true; if (e.code === 'KeyX') press.leave = true; }
    if (S.phase === 'ride' && S.choice) { const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0) press.ask = n; }
    if (S.phase === 'money') { if (e.code === 'KeyE') press.yes = true; if (e.code === 'KeyX') press.no = true; }
  });
  addEventListener('keyup', (e) => { if (HOLD[e.code]) keys[HOLD[e.code]] = false; });
  addEventListener('blur', () => { keys = {}; if (started && S.phase !== 'end' && !manual) setPause(true); });
  addEventListener('mousemove', (e) => { if (ready) GFX.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); });
  const btn = (id, k) => { $(id).onclick = () => { press[k] = true; $(id).blur(); }; };
  btn('bAccept', 'accept'); btn('bTake', 'take'); btn('bLeave', 'leave'); btn('bYes', 'yes'); btn('bNo', 'no');

  // ---------- chữ
  function sub(who, text, t) { queue.push([who, text, t || Math.max(2.6, text.length * 0.065)]); }
  function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); toastT = 4.2; }
  function hint(id, html) { if (seen.has(id)) return; seen.add(id); localStorage.setItem('cxd_hints', JSON.stringify([...seen])); $('hint').innerHTML = html; $('hint').classList.add('on'); clearTimeout(hint.t); hint.t = setTimeout(() => $('hint').classList.remove('on'), 5500); }
  const num = (n) => n.toFixed(1).replace('.', ',');
  const TAIL = ['Tiếng máy áp sát bên trái. Chắn bên trái!', 'Tiếng máy áp sát bên phải. Chắn bên phải!'];
  const HIT = { hole: 'Sụp ổ gà.', dog: 'Suýt tông con chó.', car: 'Quẹt xe ngược chiều!' };
  function clues(j) { return j.looks.map((l) => T.LOOKS[l].note.toLowerCase()).join(', '); }

  function onEvents() {
    const j = SIM.job(S);
    for (const e of S.events) switch (e.type) {
      case 'answer': queue = []; subT = 0; sub(j.g.name, e.a, 5); break;
      case 'talk': sub(e.who || j.g.name, e.text); break;
      case 'choice': queue = []; subT = 0; sub(e.hold ? '' : j.g.name, e.text, 6); $('cAsk').textContent = e.text; $('cs').replaceChildren(...e.opts.map((o, i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd>${o}`; b.onclick = () => { press.ask = i; b.blur(); }; return b; })); show('choice', true); break;
      case 'reply': show('choice', false); queue = []; subT = 0; if (e.text) sub(j.g.name, e.text); break;
      case 'refuse': toast(e.text); break;
      case 'take': if (j.ghost) sub('', T.GHOST_RIDE[0]); break;
      case 'rule': queue = []; subT = 0; if (e.k === 'call') sub('Phía sau', e.text, 4.6); else if (e.k === 'tail') { hint('tail', 'Nó lách bên nào, chắn bên đó bằng <kbd>A</kbd><kbd>D</kbd>'); sub('', TAIL[e.side], 4); } else if (e.k === 'loop') { hint('loop', 'Giữ <kbd>S</kbd> tới khi xe đứng hẳn, đợi ba giây'); sub('', 'Lại cái miếu đó. Lần này là lần thứ ba.', 6); } else sub('', 'Phía sau im bặt. Yên xe vẫn trĩu nặng.', 4.5); $('red').style.opacity = 0.7; break;
      case 'tailswap': queue = []; subT = 0; sub('', TAIL[e.side], 4); break;
      case 'ruleok': queue = []; subT = 0; $('red').style.opacity = 0; if (e.k === 'call') sub('', 'Tiếng gọi tắt dần.'); if (e.k === 'loop') sub('', 'Bạn đếm tới ba. Con đường phía trước đổi khác.'); if (e.k === 'tail') sub('', 'Nó tụt lại, rẽ vào chỗ không có đường.'); if (e.k === 'keep') sub('', 'Qua cổng chùa. Yên xe nhẹ hẳn.'); if (e.k === 'money') toast('Bạn chạy thẳng. Trong gương, xấp tiền bay lả tả rồi tan thành tro.'); break;
      case 'scare': queue = []; subT = 0; $('red').style.opacity = 1; GFX.scare(e.k); setTimeout(() => { $('red').style.opacity = 0; }, 1400); break;
      case 'via': toast({ wrong: 'Bạn đã gọi sai. Mất một vía.', fake: 'Bạn đã làm theo điều giả. Mất một vía.', year: 'Bạn đã nói chuyện chưa xảy ra. Mất một vía.', loop: 'Bạn cứ chạy, và đường cứ dài ra. Mất một vía.', dest: 'Bạn đã đổi đường theo lời nó. Mất một vía.', name: 'Bạn đã gọi tên người khuất. Mất một vía.', tail: 'Nó vượt qua sát bên. Yên xe trống không. Mất một vía.', call: 'Bạn đã nhìn lại. Mất một vía.', keep: 'Bạn đã giảm ga. Mất một vía.', money: 'Tiền ướt lạnh, tan thành tro trong tay. Mất một vía.' }[e.why]); break;
      case 'spotted': toast(`Thoát rồi. Vị khách đó ${clues(S.jobs[S.ji - 1] || j)}.`); break;
      case 'leave': if (!e.ghost) toast('Khách la với theo. Đó là người thật, bạn bị trừ 0,8 sao.'); break;
      case 'missed': toast('Chạy lố rồi, bạn phải vòng lại. Trừ 0,4 sao.'); break;
      case 'hit': GFX.hit(); toast(HIT[e.kind] + ' Trừ 0,2 sao.'); break;
      case 'paid': toast(e.ve ? 'Một cuốc tồn đọng đã hoàn thành.' : e.ve === false ? 'Cuốc này vẫn chưa hoàn thành.' : e.fare ? `Khách trả ${e.fare} nghìn đồng, cảm ơn rồi vào nhà.` : 'Bạn quay lại nhìn. Yên sau trống không, chỉ còn vệt nước.'); break;
      case 'phase': enter(e.p); break;
      case 'loopstop': LP.seen = S.lz.seen.slice(); saveLoop(); $('fade').style.opacity = 1; setTimeout(() => { $('fade').style.opacity = 0; }, 1000); toast(e.ok ? LOOP.byId(e.an).name + '. Bạn dừng đúng lúc.' : 'Đoạn này không có gì lạ. Bạn về lại cây số 5.'); break;
      case 'looppass': if (!e.ok) { toast('Có thứ đã khác đi mà bạn không thấy. Bạn về lại cây số 5.'); $('red').style.opacity = 0.8; setTimeout(() => { $('red').style.opacity = 0; }, 1200); if (e.an === 'mirror_follow') GFX.scare('call'); } break;
      case 'loopnear': toast('Sát biển rồi, dừng ở đây không tính. Chạy qua biển đi.'); break;
    }
  }
  function enter(p) {
    const j = SIM.job(S), g = j.g;
    show('offer', p === 'offer'); show('inspect', p === 'inspect'); show('money', p === 'money'); if (p !== 'ride') show('choice', false);
    if (p === 'offer') { $('oName').textContent = g.name; $('oLook').textContent = g.look; $('oFrom').textContent = g.from; $('oTo').textContent = g.to; $('oFare').textContent = j.fare ? j.fare + ' nghìn đồng' : 'Không hiện'; queue = []; }
    if (p === 'pickup') { hint('drive', '<kbd>W</kbd>Ga <kbd>S</kbd>Phanh <kbd>A</kbd><kbd>D</kbd>Lách'); }
    if (p === 'inspect') { $('iName').textContent = g.name; $('iLook').textContent = g.look; $('iTo').textContent = g.to; hint('inspect', 'Đưa chuột để soi khách từ đầu đến chân'); asks(); }
    if (p === 'ride' && !looping) hint('mirror', 'Giữ <kbd>Q</kbd> để nhìn gương'); 
    if (p === 'money') { $('mText').textContent = S.ji % 2 ? 'Khách chìa ra mấy tờ tiền ướt sũng, nước nhỏ xuống giày bạn.' : 'Khách chìa ra xấp tiền mới tinh. Hình in trên đó không phải tờ nào bạn từng thấy.'; }
    if (p === 'end') { queue = []; endT = GFX.scaring() ? 2.4 : 1.2; }
  }
  function asks() {
    const left = C.ASKS + (S.up.tra || 0) - S.asked.length; $('iLeft').textContent = left ? `Hỏi khách (còn ${left} câu)` : 'Hết câu hỏi. Quyết định đi.';
    $('qs').replaceChildren(...T.QUESTIONS.map((q, i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd>${q.text}`; b.disabled = !left || S.asked.includes(q.id); b.onclick = () => { press.ask = i; }; return b; }));
  }
  function hud(dt) {
    const m = 23 * 60 + Math.min(299, (S.ji + (S.phase === 'offer' ? 0 : Math.min(0.95, S.pt / 80))) * 240 / S.jobs.length), h = Math.floor(m / 60) % 24;
    $('hTime').textContent = `${String(h).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}  Cuốc ${S.ji + 1}/${S.jobs.length}`; $('hStar').textContent = `${num(S.star)} sao`; $('hVia').textContent = `${S.via} vía`; $('hMoney').textContent = `${S.money} nghìn`;
    if (looping) { $('hTime').textContent = `Cây số ${LOOP.KM0 + S.lz.streak}`; $('hStar').textContent = `Đã thấy ${S.lz.seen.length}/${LOOP.A.length}`; $('hVia').textContent = $('hMoney').textContent = ''; }
    const d = Math.max(0, Math.round(S.target - S.s)), g = SIM.job(S).g, mv = S.phase === 'pickup' || S.phase === 'ride';
    $('dist').textContent = mv && !looping ? (S.phase === 'pickup' ? (d < 45 ? 'Phanh lại, khách bên phải' : `Đón khách: ${d} m`) : `${g.to}: ${d} m`) : '';
    GFX.phone(looping ? ['KM ' + (LOOP.KM0 + S.lz.streak), 'Mất sóng'] : mv ? [d + ' m', S.phase === 'pickup' ? 'Đến đón' : 'Đang chở'] : ['--', 'Ca đêm']);
    subT -= dt; if (subT <= 0) { const q = queue.shift(); if (q) { $('subWho').textContent = q[0]; $('subText').textContent = q[1]; subT = q[2]; $('sub').classList.add('on'); } else $('sub').classList.remove('on'); }
    toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on');
  }
  const END = {
    loop: ['Thoát khỏi đường lặp', 'Cổng chùa hiện ra sau biển cây số 13. Phía sau bạn, con phố vẫn sáng đèn, chờ chiếc xe kế tiếp.'],
    home: ['Về tới nhà', 'Qua cổng chùa, yên sau nhẹ tênh. Trên ghi đông có thêm chiếc găng tay cũ, còn ấm. Người tài xế trước đã chạy xong cuốc cuối của mình.'],
    alone: ['Về một mình', 'Bạn bỏ người đàn ông ở cây số 13 lại phía sau. Đêm mai, app lại báo một cuốc không tên, cũng ở chỗ đó.'],
    lost: ['Mất hết vía', 'Sáng ra người ta thấy chiếc xe dựng ngay ngắn bên đường, máy còn nổ. Trên app, tài khoản của bạn vẫn đang nhận cuốc.'],
    banned: ['Bị khoá app', 'Dưới 3 sao, tài khoản bị khoá lúc nửa đêm. Đường về nhà còn xa, và lần này bạn là người đứng vẫy xe.'],
  };
  // ---------- chiến dịch
  function page(title, paras, next) { $('pTitle').textContent = title; $('pText').replaceChildren(...paras.map((t) => { const p = document.createElement('p'); p.textContent = t; return p; })); pageNext = next; show('page', true); }
  $('bPage').onclick = () => { $('bPage').blur(); show('page', false); const f = pageNext; pageNext = null; if (f) f(); };
  function day() {
    if (G.night >= CAMP.NIGHTS.length) { const e = CAMP.ending(G); page(e.title, e.text, home); return; }
    const N = CAMP.NIGHTS[G.night]; $('dTitle').textContent = N.title; $('dStat').textContent = `${G.money} nghìn đồng, ${num(G.star)} sao`; $('bNight').textContent = 'Vào ca';
    $('dShop').replaceChildren(...CAMP.SHOP.map((it) => { const n = G.up[it.id] || 0, d = document.createElement('div'), b = document.createElement('button'); d.innerHTML = `<b>${it.name}</b><span>${it.desc}</span>`; b.textContent = n >= it.cost.length ? 'Đã có' : `Mua ${it.cost[n]} nghìn`; b.disabled = n >= it.cost.length || G.money < it.cost[n]; b.onclick = () => { if (CAMP.buy(G, it.id)) { CAMP.save(localStorage, G); day(); } }; d.append(b); return d; })); show('day', true);
  }
  function night() { show('day', false); const N = CAMP.NIGHTS[G.night], go = () => { const o = CAMP.start(G); CAMP.save(localStorage, G); setRules(); begin(G.night * 97 + 11, o); }; page(N.title, N.intro.concat((N.rules || []).map((r) => 'Nội quy mới: ' + r)), go); }
  function home() { started = false; camp = looping = false; for (const id of ['day', 'page', 'end', 'hud']) show(id, false); S = SIM.newState(1); GFX.reset(); titleBtns(); show('title', true); }
  function titleBtns() { $('bPlay').textContent = !G ? 'Bắt đầu' : G.night >= CAMP.NIGHTS.length ? 'Xem lại kết thúc' : `Chơi tiếp đêm ${G.night + 1}`; show('bNew', !!G); show('bNights', !!G && Object.keys(G.hist).length > 0); }
  $('bNight').onclick = () => { $('bNight').blur(); night(); }; $('bHome').onclick = home; $('bBookX').onclick = () => { show('book', false); if (G.night >= CAMP.NIGHTS.length) home(); else day(); };
  $('bNights').onclick = () => { if (!ready) return; camp = true; show('title', false); $('bBook').click(); $('kNights').scrollIntoView(); };
  function nights() { // chạy lại từ một đêm đã qua, để đổi lựa chọn
    const ns = Object.keys(G.hist).map(Number).filter((n) => n < G.night).sort((a, b) => a - b); show('kBack', ns.length > 0);
    $('kNights').replaceChildren(...ns.map((n) => { const b = document.createElement('button'); b.textContent = `Đêm ${n + 1}`; b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa'; return; } CAMP.rewind(G, n); CAMP.save(localStorage, G); show('book', false); day(); }; return b; }));
  }
  $('bBook').onclick = () => { nights(); $('kClues').innerHTML = li(G.clues.length ? G.clues : ['Chưa có gì.']); $('kRules').innerHTML = li(CAMP.rules(G.night)); show('day', false); show('book', true); };
  function campEnd() {
    show('hud', false); started = false; const N = CAMP.NIGHTS[G.night];
    if (S.ending !== 'done') { CAMP.retry(G); CAMP.save(localStorage, G); const e = END[S.ending]; page(e[0], [e[1], 'Bạn sẽ chạy lại đêm này từ đầu.'], day); return; }
    const f = CAMP.finish(G, S); CAMP.save(localStorage, G); page('Hết ca', f.outro.concat(f.clues.map((c) => 'Ghi vào sổ tay: ' + c)), day);
  }
  function showEnd() {
    if (camp) { campEnd(); return; }
    if (looping) {
      LP.wins++; LP.seen = S.lz.seen.slice(); saveLoop(); $('eTitle').textContent = END.loop[0]; $('eText').textContent = END.loop[1]; $('eList').innerHTML = '';
      const left = LOOP.A.length - LP.seen.length, m = Math.floor(S.t / 60), s = Math.floor(S.t % 60); $('eStat').textContent = `Mất ${m} phút ${s} giây${S.lz.resets ? `, bị đưa về cây số 5 ${S.lz.resets} lần` : ', không sai lần nào'}. ` + (left ? `Còn ${left} điều lạ bạn chưa thấy.` : 'Bạn đã thấy hết mọi điều lạ.'); $('bAgain').textContent = 'Chạy lại đường lặp'; show('end', true); show('hud', false); return;
    }
    $('bAgain').textContent = 'Chạy đêm khác';
    const e = END[S.ending]; $('eTitle').textContent = e[0]; $('eText').textContent = e[1]; const n = S.ending === 'home' || S.ending === 'alone' ? 6 : S.ji + 1;
    $('eList').innerHTML = S.jobs.slice(0, n).map((j) => `<li><b>${j.g.name}</b><span class="${j.ghost ? 'g' : 'p'}">${j.ghost ? 'Ma' : 'Người'}</span><span>${j.looks.length ? clues(j) : 'không có gì lạ'}</span></li>`).join('');
    $('eStat').textContent = `Kiếm được ${S.money} nghìn đồng, còn ${num(S.star)} sao và ${S.via} vía.`; show('end', true); show('hud', false);
  }

  // ---------- màn hình
  function begin(seed, opt) {
    looping = !!(opt && opt.loop); S = SIM.newState(seed == null ? (Q.has('seed') ? +Q.get('seed') : (Math.random() * 1e9) | 0) : seed, opt); GFX.reset(); queue = []; subT = toastT = 0; press = {}; keys = {}; endT = 0; acc = 0;
    for (const id of ['title', 'how', 'pause', 'end', 'page', 'day', 'book', 'choice']) show(id, false); show('hud', true); $('red').style.opacity = 0; started = true; paused = false; AUDIO.init().then(AUDIO.resume); AUDIO.resume(); enter(looping ? 'ride' : 'offer');
  }
  function setPause(p) { paused = p; show('pause', p); show('how', false); if (p) AUDIO.suspend(); else AUDIO.resume(); for (const id of ['offer', 'inspect', 'money']) show(id, !p && S.phase === id); show('choice', !p && !!S.choice); }
  function openHow(from) { howFrom = from; show('title', false); show('pause', false); show('how', true); show('howNote', !looping); show('howLoop', !looping && from === 'info'); $('bGo').textContent = from === 'title' ? 'Nổ máy' : 'Quay lại'; setRules(); }
  function closeHow() { show('how', false); show('pause', true); }
  $('bPlay').onclick = () => { if (!ready) return; camp = true; if (G) { show('title', false); day(); } else openHow('title'); };
  $('bNew').onclick = () => { if (!ready) return; const b = $('bNew'); if (b.dataset.sure) { delete b.dataset.sure; b.textContent = 'Chơi lại từ đầu'; G = null; camp = true; openHow('title'); } else { b.dataset.sure = 1; b.textContent = 'Bấm lần nữa để xoá tiến trình'; } };
  $('bOne').onclick = () => { if (ready) { camp = false; openHow('title'); } }; $('bHow').onclick = () => { if (ready) { camp = false; openHow('info'); } };
  // Thể lệ hiện đủ một lần đầu; sau đó vào thẳng, xem lại trong Tạm dừng
  const beginLoop = () => begin(null, { loop: true, seen: LP.seen }); $('bLoop').onclick = () => { if (!ready) return; $('bLoop').blur(); camp = false; if (LP.told) { beginLoop(); return; } show('title', false); page('Đường lặp', LOOP_RULES, () => { LP.told = 1; saveLoop(); beginLoop(); }); };
  $('bGo').onclick = () => { $('bGo').blur(); if (howFrom === 'pause') closeHow(); else if (howFrom === 'info') { show('how', false); show('title', true); } else if (camp) { if (!G) { G = CAMP.fresh(); CAMP.save(localStorage, G); } show('how', false); night(); } else begin(); };
  $('bResume').onclick = () => { $('bResume').blur(); setPause(false); }; $('bRules').onclick = () => openHow('pause'); $('bQuit').onclick = () => { setPause(false); for (const id of ['offer', 'inspect', 'money', 'choice']) show(id, false); if (camp && G) { CAMP.retry(G); CAMP.save(localStorage, G); } home(); };
  $('bAgain').onclick = () => { $('bAgain').blur(); if (looping) beginLoop(); else begin(); }; $('bMute').onclick = () => { AUDIO.setMute(!AUDIO.muted); sync(); }; $('vol').oninput = (e) => AUDIO.setVol(+e.target.value);
  function sync() { $('bMute').textContent = AUDIO.muted ? 'Bật tiếng' : 'Tắt tiếng'; $('vol').value = AUDIO.vol; } sync();

  // ---------- vòng lặp
  function tick(dt) {
    let ev = [];
    if (started && !paused && S.phase !== 'end') {
      acc += dt; let n = 0;
      while (acc >= C.DT && n++ < 8) { const i = Object.assign({}, keys, press); press = {}; SIM.step(S, i); acc -= C.DT; const e = S.events; ev = ev.concat(e); S.events = e; if (e.length) { onEvents(); if (e.some((x) => x.type === 'answer')) asks(); } }
      if (n > 8) acc = 0;
    } else if (!started) { S.s += dt * 5; S.v = 5; S.obs = []; }
    S.events = ev; if (started) hud(dt);
    if (S.phase === 'end' && endT > 0) { S.v = Math.max(0, S.v - dt * 5); S.s += S.v * dt; endT -= dt; $('fade').style.opacity = endT < 0.8 ? 0.85 : 0; if (endT <= 0) { $('fade').style.opacity = 0; showEnd(); } }
    AUDIO.update(S, !started);
  }
  function frame(now) { const real = (now - last) / 1000 || 0, dt = Math.min(0.1, real); last = now; if (!manual) { if (!paused) { tick(dt); GFX.render(S, dt); GFX.pace.tick(document.hidden ? 1 : real); } } requestAnimationFrame(frame); }
  const g = window.game = { state: () => S, start: begin, loop: (seed, seen) => begin(seed, { loop: true, seen: seen || [] }), camp: () => G, keys, set: (k) => { keys = k; }, press: (k, v) => { press[k] = v == null ? true : v; }, tick, render: (dt) => GFX.render(S, dt), ready: null };
  if (Q.has('noscene')) { // chỉ để quét giao diện
    GFX.render = GFX.reset = GFX.phone = GFX.look = () => {}; ready = true; $('bPlay').disabled = false; $('bPlay').textContent = 'Bắt đầu ca đêm'; const s = Q.get('screen'); S = SIM.newState(5); manual = true; started = !!s;
    if (s) show('title', false); if (s === 'offer') { show('hud', true); enter('offer'); hud(0); } if (s === 'inspect') { S.phase = 'inspect'; show('hud', true); enter('inspect'); hud(0); } if (s === 'money') enter('money'); if (s === 'how') openHow('title'); if (s === 'pause') show('pause', true); if (s === 'day' || s === 'book') { G = CAMP.fresh(); G.money = 200; G.clues = ['Chủ cũ của xe chạy đêm rất giỏi.']; day(); if (s === 'book') $('bBook').click(); } if (s === 'page') page(CAMP.NIGHTS[0].title, CAMP.NIGHTS[0].intro, null); if (s === 'loop') page('Đường lặp', LOOP_RULES, null); if (s === 'loopend') { looping = true; S = SIM.newState(5, { loop: true }); S.ending = 'loop'; S.t = 133; LP = { seen: [], wins: 0, told: 0 }; showEnd(); } if (s === 'end') { S.ending = 'home'; S.ji = 5; showEnd(); }
    return;
  }
  let failed = false;
  g.ready = document.fonts.load('800 23px "Be Vietnam Pro"', 'Ạ').catch((e) => console.warn('font', e.message)).then(() => GFX.init($('c'), (p) => { if (!failed) $('bPlay').textContent = p > 1 ? 'Đang dựng cảnh' : `Đang tải ${Math.round(p * 100)}%`; })).then(() => { ready = true; $('bPlay').disabled = false; titleBtns(); requestAnimationFrame((t) => { last = t; frame(t); }); return true; }).catch((e) => { console.error(e); failed = true; const m = String(e && e.message || e);
    $('loadErr').textContent = /WebGL/i.test(m) ? 'Trình duyệt chưa mở được đồ họa 3D (WebGL). Hãy thoát hẳn trình duyệt rồi mở lại, bật "Tăng tốc phần cứng" (hardware acceleration) trong phần cài đặt, hoặc thử trình duyệt khác.' : /^MODEL/.test(m) ? 'Mạng bị rớt khi tải mô hình. Hãy kiểm tra mạng rồi tải lại trang.' : 'Game gặp lỗi khi khởi động. Hãy chụp màn hình này gửi lại nhé.';
    $('loadErr').append(document.createElement('br'), 'Mã lỗi: ' + m.slice(0, 160)); show('loadErr', true); show('bOne', false); show('bLoop', false); show('bHow', false);
    $('bPlay').textContent = 'Tải lại trang'; $('bPlay').disabled = false; $('bPlay').onclick = () => location.reload(); });
})();
