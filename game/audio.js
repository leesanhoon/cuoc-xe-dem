// Âm thanh thật CC0 (audio/CREDITS.md): nền lặp + tiếng theo sự kiện.
(function () {
  const A = { ready: false, muted: localStorage.getItem('cxd_mute') === '1', vol: +(localStorage.getItem('cxd_vol') || 0.8) };
  const LOOPS = ['loop_engine', 'loop_idle', 'amb_night_crickets', 'amb_night_frogs', 'amb_house_wind', 'amb_rain_roof', 'mus_dread_1', 'mus_dread_2', 'loop_heartbeat'];
  const ONE = ['sfx_start', 'sfx_horn', 'sfx_skid', 'sfx_app', 'sfx_cry', 'sfx_giggle', 'sfx_breath', 'sfx_dog_bark', 'sfx_whisper_1', 'sfx_whisper_2', 'sfx_knock3', 'sfx_sigh', 'sfx_bell', 'sfx_gong', 'sfx_pickup', 'sfx_step_dirt_1', 'sfx_step_dirt_2'];
  let ctx, master, boot, buf = {}, loops = {};
  A.init = function () {
    if (boot) return boot;
    ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = A.muted ? 0 : A.vol; master.connect(ctx.destination);
    boot = Promise.all(LOOPS.concat(ONE).map(async (f) => { try { const r = await fetch('audio/' + f + '.ogg'); buf[f] = await ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { console.warn('audio', f, e && e.message); } })).then(() => {
      for (const f of LOOPS) { if (!buf[f]) continue; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[f]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(master); s.start(); loops[f] = { s, g }; }
      A.ready = true;
    });
    return boot;
  };
  A.resume = () => { if (ctx && ctx.state !== 'running') ctx.resume(); };
  A.suspend = () => { if (ctx && ctx.state === 'running') ctx.suspend(); };
  A.setMute = (m) => { A.muted = m; localStorage.setItem('cxd_mute', m ? '1' : '0'); if (master) master.gain.setTargetAtTime(m ? 0 : A.vol, ctx.currentTime, 0.05); };
  A.setVol = (v) => { A.vol = v; localStorage.setItem('cxd_vol', v); if (master && !A.muted) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05); };
  function play(n, o) {
    if (!A.ready || !buf[n]) return; o = o || {}; const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
    s.buffer = buf[n]; s.playbackRate.value = o.rate || 1; g.gain.value = o.vol == null ? 1 : o.vol; p.pan.value = Math.max(-1, Math.min(1, o.pan || 0)); s.connect(g); g.connect(p); p.connect(master); s.start(ctx.currentTime + (o.delay || 0));
  }
  A.play = play;
  const set = (n, v, rate) => { const l = loops[n]; if (!l) return; l.g.gain.setTargetAtTime(v, ctx.currentTime, 0.18); if (rate) l.s.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.12); };
  A.update = function (S, menu) {
    if (!A.ready) return;
    const j = window.SIM.job(S), k = S.v / window.CFG.VMAX, ghost = S.phase === 'ride' && j.ghost, end = S.phase === 'end';
    set('loop_engine', menu || end ? 0 : Math.min(0.42, k * 0.6), 0.7 + k * 0.55); set('loop_idle', menu || end ? 0 : 0.16 * (1 - k), 1.15);
    const rain = !menu && S.env === 'rain'; set('amb_rain_roof', rain ? 0.4 : 0);
    set('amb_night_crickets', rain ? 0 : ghost ? 0.05 : S.lz && S.lz.endless ? Math.max(0.04, 0.3 - S.lz.streak * 0.035) : 0.3); set('amb_night_frogs', ghost ? 0 : 0.16); set('amb_house_wind', 0.12 + k * 0.25);
    set('mus_dread_1', menu ? 0.4 : S.phase === 'inspect' && S.ji > 0 ? 0.28 : 0); const lz = !menu && S.lz && (S.lz.endless || S.rule && S.rule.k === 'loop') ? S.lz : null; set('mus_dread_2', ghost ? 0.5 : lz ? Math.min(0.45, 0.12 + (lz.streak || 3) * 0.04) : 0); set('loop_heartbeat', S.rule ? 0.9 : 0);
    for (const e of S.events) switch (e.type) {
      case 'phase': if (e.p === 'offer') play('sfx_app', { vol: 0.5, delay: 0.3 }); if (e.p === 'money') play('sfx_step_dirt_1', { vol: 0.5, delay: 0.4 }); break;
      case 'take': play('sfx_step_dirt_2', { vol: 0.5 }); play('sfx_start', { vol: 0.35, delay: 0.3 }); break;
      case 'leave': play('sfx_skid', { vol: 0.35 }); if (e.ghost) play('sfx_sigh', { vol: 0.7, delay: 0.7, pan: 0.7 }); break;
      case 'bark': play('sfx_dog_bark', { vol: 0.6, pan: e.x / 3.4 }); break;
      case 'horn': play('sfx_horn', { vol: 0.35, pan: -0.4, rate: 0.95 }); break;
      case 'hit': play('sfx_skid', { vol: 0.7 }); play('sfx_knock3', { vol: 0.7, rate: 0.8 }); break;
      case 'rule': if (e.k === 'call') play(S.ji % 2 ? 'sfx_whisper_2' : 'sfx_whisper_1', { vol: 1 }); else if (e.k === 'tail') play('sfx_start', { vol: 0.6, rate: 0.7 }); else play('sfx_cry', { vol: 0.4 }); break;
      case 'tailswap': play('sfx_start', { vol: 0.6, rate: 0.7, pan: e.side ? 0.7 : -0.7 }); break;
      case 'ruleok': play(e.k === 'keep' ? 'sfx_bell' : 'sfx_breath', { vol: 0.7 }); if (e.k === 'call') play('sfx_giggle', { vol: 0.25, rate: 0.75, delay: 0.8 }); break;
      case 'scare': play('sfx_gong', { vol: 1, rate: 0.7 }); play('sfx_breath', { vol: 1, rate: 0.7 }); play('sfx_whisper_1', { vol: 0.9, rate: 0.8 }); break;
      case 'loopstop': play(e.ok ? 'sfx_breath' : 'sfx_sigh', { vol: 0.7, delay: 0.2 }); if (e.ok) play('sfx_bell', { vol: 0.35, delay: 0.9 }); break;
      case 'looppass': if (!e.ok) { play('sfx_gong', { vol: 0.6, rate: 0.6 }); play('sfx_giggle', { vol: 0.3, rate: 0.7, delay: 0.5 }); } break;
      case 'paid': play('sfx_pickup', { vol: 0.6 }); break;
    }
  };
  window.AUDIO = A;
})();
