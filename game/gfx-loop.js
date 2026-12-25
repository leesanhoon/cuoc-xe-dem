// Hình của đoạn đường lặp: phố cố định + đồ đạc bày sẵn + các điều lạ (apply theo id trong loop.js).
// Ba bộ đồ đạc xoay vòng (chỉ thấy tối đa 3 đoạn một lúc), dựng một lần rồi dùng lại nên không khựng khi qua đoạn mới.
window.LOOPGFX = function (K) {
  const { Builder, base, pole, wires, house, ctex, makePerson, M, scene, hash, V3, models, buildDog } = K, LOOP = window.LOOP, sets = [], ex = {};
  const AMBER = '#ffb45c', RED = '#ff2a18', GREEN = '#35ff8a';
  // đèn đường của một đoạn: [x, y, mét]
  const LAMPS = []; for (let c = 0; c < 3; c++) LAMPS.push([3.35, 6.2, c * 60 + 14], [-3.35, 6.2, c * 60 + 44]);
  const PEOPLE = {
    seller: { model: 'casual', shirt: '#7a5a78', bottom: '#2c2a30', hair: '#8f8b86' }, man: { model: 'tee', shirt: '#7d8791', bottom: '#33343a' },
    white: { model: 'dress', shirt: '#d9dbd6', bottom: '#d9dbd6', hair: '#070707' }, dark: { model: 'long', shirt: '#15171a', bottom: '#101114' },
  };
  const chunks = [0, 1, 2].map((c) => {
    const b = Builder(); base(b, 'town'); pole(b, 5.4, -14, false); pole(b, -5.4, -44, false); wires(b, 5.4);
    for (const s of [-1, 1]) for (let k = 0; k < 13; k++) { const w = 60 / 13; house(b, s, -k * w - w / 2, w, Math.floor(hash(c * 17 + k, s + 40) * 8), 900 + c * 60 + k * 3 + s); }
    const g = b.done(); g.userData.lamps = []; return g;
  });

  const board = (w, h, pw, ph, draw, glow) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshBasicMaterial({ map: ctex(pw, ph, draw) }) : new THREE.MeshStandardMaterial({ map: ctex(pw, ph, draw), roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.12 })); m.material.emissiveMap = glow ? null : m.material.map; return m; };
  const text = (x, t, X, Y, px, col, max) => { x.fillStyle = col; x.font = `800 ${px}px "Be Vietnam Pro"`; x.textAlign = 'center'; x.fillText(t, X, Y, max); };
  const kmTex = {}; // biển cây số
  const kmMat = (km) => kmTex[km] || (kmTex[km] = board(1, 1, 256, 256, (x) => { x.fillStyle = '#e9e6da'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#b3271e'; x.fillRect(0, 0, 256, 84); text(x, 'CÂY SỐ', 128, 60, 46, '#f6efdf'); text(x, String(km), 128, 218, 140, '#1b1c1e'); }).material);
  const alley = (n) => board(1.3, 0.72, 416, 230, (x) => { x.fillStyle = '#1d4f9a'; x.fillRect(0, 0, 416, 230); x.strokeStyle = '#eef1f4'; x.lineWidth = 8; x.strokeRect(12, 12, 392, 206); text(x, 'HẺM', 208, 84, 58, '#eef1f4'); text(x, n, 208, 192, 104, '#eef1f4'); });
  const banner = (t) => board(7.6, 0.95, 1216, 152, (x) => { x.fillStyle = '#a32018'; x.fillRect(0, 0, 1216, 152); text(x, t, 608, 104, 82, '#f3d05a', 1150); });
  const poster = (odd) => board(1.25, 1.7, 400, 544, (x) => {
    x.fillStyle = '#d8d2bf'; x.fillRect(0, 0, 400, 544); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(90,70,40,${hash(i, 2) * 0.12})`; x.fillRect(hash(i, 3) * 400, hash(i, 4) * 544, 60, 30); }
    text(x, odd ? 'ĐÃ THẤY' : 'TÌM NGƯỜI', 200, 78, odd ? 72 : 64, '#a32018', 370); x.fillStyle = '#8f8a7d'; x.fillRect(90, 108, 220, 270);
    x.save(); x.beginPath(); x.rect(90, 108, 220, 270); x.clip(); x.fillStyle = odd ? '#0a0a0b' : '#46525e'; x.beginPath(); x.ellipse(200, 392, 104, 84, 0, 0, 7); x.fill(); // vai
    x.fillStyle = '#191512'; x.beginPath(); x.ellipse(200, 214, 74, 84, 0, 0, 7); x.fill(); x.fillStyle = odd ? '#d6dad6' : '#b98d6c'; x.beginPath(); x.ellipse(200, 232, 55, 70, 0, 0, 7); x.fill();
    x.fillStyle = '#0c0a09'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(200 + s * 22, 222, odd ? 14 : 6, odd ? 17 : 4, 0, 0, 7); x.fill(); } x.beginPath(); x.ellipse(200, 270, odd ? 20 : 15, odd ? 24 : 3, 0, 0, 7); x.fill(); x.restore();
    text(x, odd ? 'NGAY SAU LƯNG' : 'ĐI LẠC TỪ THÁNG BẢY', 200, 434, odd ? 46 : 32, '#22201c', 370); text(x, odd ? 'ĐỪNG TÌM NỮA' : 'Ai gặp xin báo gia đình', 200, 494, 30, '#22201c', 370);
  });
  const pivot = (o, x, y, m) => { const g = new THREE.Group(); g.add(o); g.position.set(x, y, -m); return g; };
  function scooter(dark) {
    const g = models.scooter.scene.clone(true), z = new THREE.Box3().setFromObject(g).getSize(new V3()); if (z.x > z.z) g.rotation.y = Math.PI / 2; g.scale.multiplyScalar(1.9 / Math.max(z.x, z.z)); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new V3()); g.position.x -= c.x; g.position.z -= c.z; g.position.y -= b.min.y;
    const mt = new THREE.MeshStandardMaterial({ color: dark || '#8c2a22', roughness: 0.4, metalness: 0.15 }); g.traverse((m) => { if (m.isMesh) m.material = mt; }); const w = new THREE.Group(); w.add(g); return w;
  }
  function shrine() {
    const b = Builder(); b.box('#8d8678', 1.1, 1.0, 1.0, 0, 0.5, 0).box('#a09884', 1.3, 0.1, 1.2, 0, 1.03, 0).box('#9a3a2a', 0.1, 0.8, 0.8, -0.42, 1.48, 0).box('#9a3a2a', 0.1, 0.8, 0.8, 0.42, 1.48, 0).box('#7d2c20', 0.94, 0.8, 0.08, 0, 1.48, -0.38);
    b.box('#7a3027', 1.5, 0.12, 0.85, 0, 2.02, 0.32, 0, 0.45).box('#7a3027', 1.5, 0.12, 0.85, 0, 2.02, -0.32, 0, -0.45).box('#c9a24a', 1.56, 0.1, 0.12, 0, 2.2, 0);
    b.cyl('#b9b2a0', 0.12, 0.2, 0, 1.18, 0.2).cyl('#c9a24a', 0.09, 0.26, 0.27, 1.2, 0.1).cyl('#c9a24a', 0.09, 0.26, -0.27, 1.2, 0.1); for (const q of [-0.05, 0, 0.05]) b.cyl('#a3322a', 0.008, 0.34, q, 1.42, 0.2);
    const g = b.done(); g.bulb = [-0.3, 0.3].map((x) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: RED })); m.position.set(x, 1.7, 0.36); g.add(m); return m; }); return g;
  }
  function stall() {
    const b = Builder(); b.box('#5f6f78', 0.9, 0.75, 0.55, 0.5, 0.38, -0.5).box('#aebcc0', 0.86, 0.5, 0.5, 0.5, 1.0, -0.5).box('#d8d2c0', 0.94, 0.05, 0.6, 0.5, 1.28, -0.5); for (let k = 0; k < 5; k++) b.cyl(['#c2562e', '#d9a52e', '#4a8a4a', '#c2562e', '#7a3a2a'][k], 0.05, 0.24, 0.2 + k * 0.15, 1.42, -0.5);
    b.cyl('#8d8f90', 0.03, 2.5, -0.1, 1.25, -0.2); b.add(new THREE.ConeGeometry(1.55, 0.5, 10), new THREE.Matrix4().makeTranslation(-0.1, 2.6, -0.2), '#9c3b2c'); return b.done();
  }
  function stools() { const b = Builder(); b.box('#2f5f9a', 0.6, 0.05, 0.6, 0, 0.5, 0); for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.24]) b.box('#274f80', 0.05, 0.5, 0.05, x, 0.25, z); b.cyl('#cfd6d4', 0.04, 0.14, 0.1, 0.6, 0.1).cyl('#cfd6d4', 0.04, 0.14, -0.14, 0.6, -0.05); for (const [x, z] of [[-0.62, 0.15], [0.55, 0.42], [0.05, 0.75]]) { b.box('#b8342a', 0.32, 0.05, 0.32, x, 0.32, z); for (const p of [-0.12, 0.12]) for (const q of [-0.12, 0.12]) b.box('#98281f', 0.04, 0.32, 0.04, x + p, 0.16, z + q); } return b.done(); }
  function clothes(white) {
    const b = Builder(), C = white ? ['#dfe2df'] : ['#3f6f9a', '#b5483a', '#cbb88a', '#4d7a55', '#7a4a7c', '#c98a3a']; b.cyl('#6d6a64', 0.035, 2.3, 0, 1.15, 1.9).cyl('#6d6a64', 0.035, 2.3, 0, 1.15, -1.9).tube('#8a8a86', [[0, 2.2, 1.9], [0, 2.1, 0], [0, 2.2, -1.9]], 0.012, 10);
    for (let k = 0; k < 6; k++) { const z = 1.5 - k * 0.6, h = white ? 1.3 : [0.75, 1.0, 1.25, 0.7, 1.05, 0.8][k], g = new THREE.PlaneGeometry(0.52, h, 4, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9 + k) * 0.045); g.computeVertexNormals(); b.add(g, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 2.12 - h / 2, z), C[k % C.length], 'leaf'); }
    return b.done();
  }
  function prints() { const g = new THREE.Group(), geo = new THREE.CircleGeometry(1, 14), mt = new THREE.MeshBasicMaterial({ color: '#9fb4bd', transparent: true, opacity: 0.5, depthWrite: false }); for (let k = 0; k < 15; k++) { const s = k % 2 ? 1 : -1; for (const [r, d] of [[0.13, 0.15], [0.095, -0.15]]) { const m = new THREE.Mesh(geo, mt); m.rotation.x = -Math.PI / 2; m.scale.set(r * 1.5, r, 1); m.position.set(-3.6 + k * 0.5 + d, 0.03, s * 0.24); g.add(m); } } return g; }

  function buildSet() {
    const g = new THREE.Group(), o = { g }; const put = (k, obj, x, y, m, ry) => { const p = pivot(obj, x, y, m); if (ry) p.rotation.y = ry; g.add(p); return (o[k] = p); };
    { const b = Builder(); b.cyl('#8a8b88', 0.05, 2.5, 4.35, 1.25, -1).cyl('#8a8b88', 0.05, 3.1, 4.4, 1.55, -20).cyl('#6d6a64', 0.07, 6.2, -4.3, 3.1, -62).cyl('#6d6a64', 0.07, 6.2, 4.3, 3.1, -62).box('#6b5a44', 0.1, 1.9, 0.1, -4.95, 0.95, -76.06).box('#6b5a44', 0.1, 1.9, 0.1, -3.95, 0.95, -76.06).box('#6b5a44', 1.4, 1.85, 0.05, -4.45, 1.5, -76.05); g.add(b.done()); }
    o.km = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), kmMat(5)); put('kmP', o.km, 4.35, 2.2, 0.93);
    put('alley', alley('13'), 4.4, 2.75, 19.92); put('alley2', alley('31'), 4.4, 2.75, 19.92);
    put('banner', banner('GIỮ GÌN ĐƯỜNG PHỐ SẠCH ĐẸP'), 0, 5.2, 61.9); put('banner2', banner('CHẠY HOÀI CŨNG VỀ LẠI ĐÂY'), 0, 5.2, 61.9);
    put('poster', poster(false), -4.45, 1.55, 76); put('poster2', poster(true), -4.45, 1.55, 76);
    put('stall', stall(), 4.75, 0.13, 46); put('stools', stools(), 4.5, 0.13, 43.8);
    put('clothes', clothes(false), -4.6, 0.13, 31); put('clothes2', clothes(true), -4.6, 0.13, 31); put('bike', scooter(), 4.6, 0.13, 88, 0.5);
    put('shrine', shrine(), 4.85, 0.1, 111, -0.35);
    o.seller = makePerson(PEOPLE.seller, { clip: 'Idle' }); put('sellerP', o.seller, 4.1, 0.13, 46.6, -0.5); o.man = makePerson(PEOPLE.man, { clip: 'Idle' }); put('manP', o.man, -4.6, 0.13, 99, 0.7);
    o.bulbM = new THREE.MeshBasicMaterial({ color: '#ffc870' }); o.haloM = M.halo.clone();
    for (const [x, y, m] of LAMPS) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.2), o.bulbM); q.position.set(x, 6.44, -m); g.add(q); const h = new THREE.Sprite(o.haloM); h.scale.setScalar(3.4); h.position.set(x, 6.4, -m); g.add(h); (o.halos = o.halos || []).push(h); }
    o.sh = new THREE.Sprite(M.halo.clone()); o.sh.scale.setScalar(1.7); g.add(o.sh); g.visible = false; scene.add(g); return o;
  }
  function buildExtras() {
    const grp = () => { const g = new THREE.Group(); g.visible = false; scene.add(g); return g; }, person = (g, d, o, x, m, ry, k) => { const p = makePerson(d, Object.assign({ clip: 'Idle', still: true, pale: true, evil: true }, o)); p.position.set(x, 0.13, -m); p.rotation.y = ry; if (k) p.scale.setScalar(k); g.add(p); return p; };
    ex.legs = grp(); person(ex.legs, PEOPLE.white, {}, -4.85, 31, 1.2); person(ex.legs, PEOPLE.white, {}, -4.85, 29.9, 1.2);
    ex.dogs = grp(); for (let k = 0; k < 7; k++) { const d = K.dog().clone(); d.position.set(-3.3, 0.02, -(56 + k * 1.15)); d.rotation.y = -1.9; ex.dogs.add(d); }
    ex.door = grp(); { const b = Builder(); b.box('#1a0f08', 0.1, 2.6, 1.7, -5.98, 1.35, -54).box('#ff9d3c', 0.06, 2.4, 1.45, -5.94, 1.33, -54, 0, 0, 'glow'); ex.door.add(b.done()); person(ex.door, PEOPLE.dark, { pale: false }, -5.6, 54, 1.1); }
    ex.crowd = grp(); for (let k = 0; k < 26; k++) { const s = k % 2 ? 1 : -1; person(ex.crowd, [PEOPLE.white, PEOPLE.white, PEOPLE.seller, PEOPLE.man][Math.floor(hash(k, 8) * 4)], {}, s * 3.3, 32 + k * 2.7, -s * 0.75, 0.96 + hash(k, 9) * 0.1); }
    ex.prints = grp(); { const p = prints(); p.position.z = -52; ex.prints.add(p); }
    ex.twin = grp(); { const t = new THREE.Group(), b = scooter('#7f2420'); b.rotation.y = Math.PI; t.add(b); const r = makePerson(PEOPLE.dark, { clip: 'Sitting', still: true, pale: true, evil: true }); r.position.set(0, 0.36, -0.15); t.add(r); const h = new THREE.Sprite(M.beam); h.scale.setScalar(1.3); h.position.set(0, 0.95, 0.95); t.add(h); t.position.set(-1.5, 0, -96); ex.twin.add(t); }
    ex.walker = grp(); ex.walkP = person(ex.walker, PEOPLE.white, {}, 0, 0, 2.6);
    ex.follow = grp(); person(ex.follow, PEOPLE.white, { wet: true }, 0, 0, Math.PI);
  }
  for (let i = 0; i < 3; i++) sets.push(buildSet()); buildExtras();

  // ---------- bày một đoạn theo điều lạ của nó
  const SIDE = { shrine_side: -1 };
  function dress(o, t, z0) {
    const a = t.an; o.tile = t; o.g.position.z = z0; o.g.visible = true; o.km.material = kmMat(t.km);
    const sw = (k, on) => { o[k].visible = !on; o[k + '2'].visible = on; }; sw('alley', a === 'alley'); sw('banner', a === 'banner'); sw('poster', a === 'poster'); sw('clothes', a === 'white');
    o.stools.position.y = a === 'stools' ? 1.5 : 0.13; o.stools.rotation.set(a === 'stools' ? 0.35 : 0, 0, a === 'stools' ? -0.4 : 0);
    o.sellerP.visible = a !== 'seller_gone'; if (a === 'seller_road') { o.sellerP.position.set(-0.7, 0, -58); o.sellerP.rotation.y = 0.15; } else { o.sellerP.position.set(4.1, 0.13, -46.6); o.sellerP.rotation.y = -0.5; }
    o.bike.position.y = a === 'fallen' ? 0.42 : 0.13; o.bike.rotation.set(0, 0.5, a === 'fallen' ? 1.45 : 0);
    o.manP.scale.setScalar(a === 'giant' ? 2.35 : 1); o.manP.rotation.y = a === 'man_back' ? -Math.PI / 2 - 0.2 : 0.7; o.manP.position.x = a === 'man_back' ? -5.2 : -4.3;
    const s = SIDE[a] || 1, k = a === 'shrine_big' ? 2.1 : 1; o.shrine.position.x = 4.85 * s; o.shrine.rotation.y = -0.35 * s; o.shrine.scale.setScalar(k); const sc = a === 'green' ? GREEN : RED; o.shrine.children[0].bulb.forEach((m) => m.material.color.set(sc));
    o.sh.material.color.set(a === 'green' ? '#30ff90' : '#ff4020'); o.sh.position.set(4.7 * s, 1.7 * k, -110.5); o.sh.scale.setScalar(1.7 * k);
    const off = a === 'lamps_off', red = a === 'lamps_red'; o.bulbM.color.set(off ? '#1a1a1a' : red ? RED : '#ffc870'); o.haloM.color.set(red ? '#ff3020' : '#ffffff'); o.halos.forEach((h) => { h.visible = !off; });
    o.lamps = off ? [] : LAMPS.map(([x, y, m]) => [x, y, -m + z0, red ? RED : AMBER, 1]); o.lamps.push([3.9 * s, 1.75 * k, -109.6 + z0, sc, 0.16 * k]);
  }
  const L = {
    chunks, ex,
    // chunk thứ k của đường có thuộc đoạn lặp không; trả về hình cố định
    chunk(S, k) { const z = S.lz; if (!z) return null; const q = k - Math.round(z.base / 60), n = Math.floor(q / 3); return LOOP.tile(S, n) || (z.endless && n < 0) ? chunks[((q % 3) + 3) % 3] : null; },
    lamps() { const a = []; for (const o of sets) if (o.g.visible) a.push(...o.lamps); return a; },
    rider(S) { const z = S.lz, t = z && z.endless && LOOP.tile(S, z.n); return !!t && t.an === 'mirror_empty'; },
    hide() { for (const o of sets) { o.g.visible = false; o.tile = null; } for (const k in ex) if (ex[k].isGroup && k !== 'walkP') ex[k].visible = false; },
    warm() { for (const o of sets) dress(o, { km: 5, an: null }, 0); for (const k in ex) ex[k].visible = true; },
    update(S, dt) {
      const z = S.lz; if (!z) { if (L.on) { L.hide(); L.on = false; } return; } L.on = true; const n0 = LOOP.at(S), use = {};
      for (const o of sets) if (o.tile && (o.n < n0 - 1 || o.n > n0 + 1)) { o.g.visible = false; o.tile = null; }
      for (let n = Math.max(0, n0 - 1); n <= n0 + 1; n++) { const t = z.tiles[n] || (n >= n0 ? LOOP.tile(S, n) : null), o = sets[n % 3]; if (!t) continue; if (o.tile !== t) { o.n = n; dress(o, t, -(z.base + n * LOOP.L)); } if (t.an) use[t.an] = [n, o]; o.seller.mx.update(dt); if (t.an !== 'man_back') o.man.mx.update(dt); if (t.an === 'seller_road' && S.s > z.base + n * LOOP.L + 53) o.sellerP.visible = false; }
      const on = (k, an) => { const u = use[an]; ex[k].visible = !!u; if (u) ex[k].position.z = -(z.base + u[0] * LOOP.L); return u ? S.s - z.base - u[0] * LOOP.L : null; };
      for (const k of ['legs', 'dogs', 'door', 'crowd', 'prints']) on(k, k); const tw = on('twin', 'twin'); if (tw > 91) ex.twin.visible = false;
      const w = on('walker', 'walker'); if (w != null) { ex.walkP.position.set(-1.7, 0.12, -Math.min(140, Math.max(36, w + 13))); ex.walkP.rotation.y = w > 27 ? 2.75 : 3.1; }
      const f = on('follow', 'mirror_follow'); if (f != null) { ex.follow.visible = f > 6 && f < 150; ex.follow.position.set(S.x - 0.95, -0.1, -S.s + 4.6 - Math.sin(S.t * 0.7) * 0.5); }
    },
  };
  L.hide(); return L;
};
