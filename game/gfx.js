// Toàn bộ hình 3D. Trục: đường chạy theo -Z (z = -s), phải là +X. Đơn vị mét.
(function () {
  const G = {}, C = window.CFG; window.GFX = G;
  const V3 = THREE.Vector3, D2R = Math.PI / 180, CH = 60; // CH: chiều dài một đoạn phố
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + (b || 0) * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
  const pick = (a, h) => a[Math.floor(h * a.length) % a.length];
  let R, scene, cam, rear, rt, clock = 0, M = {}, models = {}, cock, head, lampLights = [], inspLight, dash, tail, sky;
  let slots = new Map(), T = {}, obsMeshes = new Map(), gate, door, guest = null, scareG = null, mist = [], shake = 0, bob = 0, lean = 0, mk = 0, look = { x: 0, y: 0 }, ik = 0, scare = null, drops;

  // ---------- texture vẽ bằng code
  function ctex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  function speck(g, w, h, n, cols, max) { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols, hash(i, 3)); g.globalAlpha = 0.15 + hash(i, 4) * 0.5; const r = 0.5 + hash(i, 5) * max; g.fillRect(hash(i, 1) * w, hash(i, 2) * h, r, r); } g.globalAlpha = 1; }
  function roadTex() {
    return ctex(1024, 2048, (g, w, h) => {
      g.fillStyle = '#3b3d42'; g.fillRect(0, 0, w, h); speck(g, w, h, 26000, ['#24262a', '#55585e', '#2c2e33', '#686a6e'], 4);
      for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(22,23,27,.5)'; g.fillRect(hash(i, 9) * w * 0.8, hash(i, 10) * h, 90 + hash(i, 11) * 220, 60 + hash(i, 12) * 260); }
      g.strokeStyle = 'rgba(14,15,18,.85)'; for (let i = 0; i < 22; i++) { g.lineWidth = 1.5 + hash(i, 13) * 3; g.beginPath(); let x = hash(i, 14) * w, y = hash(i, 15) * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(i, k + 20) - 0.5) * 120; y += hash(i, k + 40) * 60; g.lineTo(x, y); } g.stroke(); }
      const line = (x, y0, y1, lw, col) => { g.fillStyle = col; g.fillRect(x - lw / 2, y0, lw, y1 - y0); };
      for (let y = 0; y < h; y += 512) line(w / 2, y + 60, y + 300, 17, 'rgba(206,160,62,.82)');
      line(w * 0.045, 0, h, 14, 'rgba(196,196,186,.55)'); line(w * 0.955, 0, h, 14, 'rgba(196,196,186,.55)');
      speck(g, w, h, 5000, ['#3b3d42', '#2c2e33'], 7);
    }, true);
  }
  function groundTex() { return ctex(512, 512, (g, w, h) => { g.fillStyle = '#8a8a86'; g.fillRect(0, 0, w, h); speck(g, w, h, 15000, ['#5f605c', '#a9a9a2', '#737470', '#c0beb2'], 6); }, true); }
  function glow(col) { return ctex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, col); r.addColorStop(0.25, col.replace('1)', '.45)')); r.addColorStop(1, col.replace('1)', '0)')); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }); }
  // 8 mặt tiền nhà ống: trả về màu và phần phát sáng
  const SIGNS = ['TẠP HOÁ CÔ BA', 'SỬA XE - VÁ VỎ', 'CƠM TẤM ĐÊM', 'NHÀ THUỐC BÌNH AN', 'TIỆM HỚT TÓC', 'CÀ PHÊ VÕNG', '', ''];
  function facades() {
    const paint = (lit) => (g) => {
      for (let i = 0; i < 8; i++) {
        const X = (i % 4) * 256, Y = i < 4 ? 0 : 512; g.save(); g.beginPath(); g.rect(X, Y, 256, 512); g.clip(); g.translate(X, Y);
        const wall = ['#8b8066', '#66797a', '#8a6250', '#7d8468', '#8d8b84', '#5f6b82', '#90785a', '#6f665e'][i];
        g.fillStyle = lit ? '#000' : wall; g.fillRect(0, 0, 256, 512);
        if (!lit) { // vết ố nước mưa
          for (let k = 0; k < 46; k++) { const x = hash(i, k) * 256, y = pick([0, 170, 340], hash(i, k + 60)), l = 30 + hash(i, k + 90) * 130, gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(20,22,18,.4)'); gr.addColorStop(1, 'rgba(20,22,18,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + hash(i, k + 120) * 14, l); }
        }
        for (let f = 0; f < 2; f++) { // hai tầng trên
          const y = 26 + f * 160, on = hash(i * 3 + f, 77) < 0.3;
          for (const x of i % 2 ? [30, 146] : [78]) {
            const ww = i % 2 ? 80 : 100;
            if (!lit) { g.fillStyle = '#2a2622'; g.fillRect(x - 6, y - 6, ww + 12, 112); g.fillStyle = on ? '#e0ab5c' : '#151a20'; g.fillRect(x, y, ww, 100); g.fillStyle = '#3a342c'; g.fillRect(x + ww / 2 - 3, y, 6, 100); g.fillRect(x, y + 32, ww, 5); }
            else if (on) { g.fillStyle = '#c98a3c'; g.fillRect(x, y, ww / 2 - 3, 100); g.fillStyle = '#8a5a24'; g.fillRect(x + ww / 2 + 3, y, ww / 2 - 3, 100); g.fillStyle = '#000'; g.fillRect(x, y + 32, ww, 5); }
            if (!lit) { g.strokeStyle = '#4b4a46'; g.lineWidth = 3; for (let b = 0; b <= 6; b++) { g.beginPath(); g.moveTo(x + b * ww / 6, y + 58); g.lineTo(x + b * ww / 6, y + 104); g.stroke(); } }
          }
        }
        // tầng trệt: cửa cuốn
        if (!lit) { g.fillStyle = ['#59646c', '#6d5a48', '#4d6660', '#6a6a6c'][i % 4]; g.fillRect(16, 372, 224, 140); g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 376; y < 512; y += 9) g.fillRect(16, y, 224, 3); g.fillStyle = 'rgba(210,205,190,.5)'; g.font = '700 15px "Be Vietnam Pro"'; g.fillText('KHOAN CẮT BÊ TÔNG', 40, 452 + (i % 3) * 14); }
        if (SIGNS[i]) {
          const on = i === 2 || i === 3; g.fillStyle = lit ? (on ? ['', '', '#8f2a1c', '#1d6b48'][i] : '#000') : ['#254a7a', '#8a2f22', '#a83a28', '#237a54', '#6b3c6b', '#3c5a2f'][i]; g.fillRect(8, 322, 240, 44);
          if (!lit || on) { g.fillStyle = lit ? '#d8c89a' : '#ece4cc'; g.font = '800 23px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(SIGNS[i], 128, 352, 226); g.textAlign = 'left'; }
        }
        g.restore();
      }
    };
    return { map: ctex(1024, 1024, paint(false)), em: ctex(1024, 1024, paint(true)) };
  }

  // ---------- gộp hình theo vật liệu
  function flat(geo, m4, col) {
    const s = geo.index ? geo.toNonIndexed() : geo, n = s.attributes.position.count, o = {};
    const get = (k, z) => { const a = s.attributes[k], r = new Float32Array(n * z); if (a) for (let i = 0; i < n; i++) { r[i * z] = a.getX(i); r[i * z + 1] = a.getY(i); if (z > 2) r[i * z + 2] = a.getZ(i); } return r; };
    const g = new THREE.BufferGeometry(); o.p = get('position', 3); o.u = get('uv', 2);
    g.setAttribute('position', new THREE.BufferAttribute(o.p, 3));
    if (s.attributes.normal) g.setAttribute('normal', new THREE.BufferAttribute(get('normal', 3), 3)); else g.computeVertexNormals();
    g.setAttribute('uv', new THREE.BufferAttribute(o.u, 2));
    const c = new THREE.Color(col || '#fff'), k = new Float32Array(n * 3); for (let i = 0; i < n; i++) { k[i * 3] = c.r; k[i * 3 + 1] = c.g; k[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(k, 3)); if (m4) g.applyMatrix4(m4); return g;
  }
  function merge(list) {
    const g = new THREE.BufferGeometry(); let n = 0; for (const x of list) n += x.attributes.position.count;
    for (const [k, z] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = new Float32Array(n * z); let o = 0; for (const x of list) { a.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, z)); }
    g.computeBoundingSphere(); return g;
  }
  const mat4 = (x, y, z, rx, ry, rz, sx, sy, sz) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), new V3(sx || 1, sy || 1, sz || 1));
  const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 10), CONE = new THREE.ConeGeometry(1, 1, 8), SPH = new THREE.SphereGeometry(1, 14, 10), PLANE = new THREE.PlaneGeometry(1, 1);
  function Builder() {
    const by = {};
    const b = {
      add(geo, m, col, mat) { (by[mat || 'solid'] || (by[mat || 'solid'] = [])).push(flat(geo, m, col)); return b; },
      box(col, w, h, d, x, y, z, ry, rx, mat, rz) { return b.add(BOX, mat4(x, y, z, rx, ry, rz, w, h, d), col, mat); },
      cyl(col, r, h, x, y, z, rx, rz, mat, r2) { return b.add(CYL, mat4(x, y, z, rx, 0, rz, r, h, r2 || r), col, mat); },
      sph(col, r, x, y, z, sy, mat) { return b.add(SPH, mat4(x, y, z, 0, 0, 0, r, r * (sy || 1), r), col, mat); },
      tube(col, pts, r, seg, mat) { return b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V3(...p))), seg || 12, r, 5), null, col, mat); },
      done(shadow) { const g = new THREE.Group(); for (const k in by) { const m = new THREE.Mesh(merge(by[k]), M[k]); m.receiveShadow = k !== 'glow'; m.castShadow = !!shadow; g.add(m); } return g; },
      by,
    };
    return b;
  }

  // ---------- các đoạn phố, đồng, tre. Gốc ở đầu đoạn, chạy về -Z
  function base(b, zone) {
    const ground = { town: '#57554f', field: '#39422a', bamboo: '#33382a' }[zone];
    for (const s of [-1, 1]) {
      const pl = new THREE.PlaneGeometry(70, CH, 14, 12), p = pl.attributes.position; pl.rotateX(-Math.PI / 2);
      if (zone !== 'town') for (let i = 0; i < p.count; i++) { const e = Math.abs(p.getZ(i)) > CH / 2 - 0.1; if (!e && p.getX(i) * s > -30) p.setY(i, -0.5 - hash(p.getX(i), p.getZ(i)) * 0.35); else if (p.getX(i) * s > -30) p.setY(i, -0.65); }
      const uv = pl.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 18, uv.getY(i) * 16);
      pl.computeVertexNormals(); b.add(pl, mat4(s * 38.8, -0.03, -CH / 2), ground, 'ground');
    }
    if (zone === 'town') for (const s of [-1, 1]) { b.box('#77746c', 2.2, 0.16, CH, s * 4.9, 0.05, -CH / 2, 0, 0, 'ground'); b.box('#99958a', 0.18, 0.2, CH, s * 3.85, 0.06, -CH / 2); }
  }
  function pole(b, x, z, lampOn) {
    const s = Math.sign(x);
    b.cyl('#77756f', 0.13, 7.4, x, 3.7, z).box('#5d5b56', 1.5, 0.1, 0.1, x, 6.9, z).box('#5d5b56', 1.1, 0.1, 0.1, x, 6.4, z);
    b.tube('#6a6864', [[x, 5.9, z], [x - s * 0.8, 6.5, z], [x - s * 1.9, 6.55, z]], 0.045, 8).box('#4a4844', 0.55, 0.12, 0.26, x - s * 2.05, 6.52, z);
    if (lampOn) { b.box('#ffc870', 0.44, 0.04, 0.2, x - s * 2.05, 6.44, z, 0, 0, 'glow'); }
  }
  function wires(b, x) { for (let k = 0; k < 6; k++) { const y = 6.95 - k * 0.12, dx = (k % 3 - 1) * 0.35, sag = 0.55 + hash(k, 5) * 0.5; for (const [a, c] of [[0, 30], [30, 60]]) b.tube('#111214', [[x + dx, y, -a], [x + dx, y - sag, -(a + c) / 2], [x + dx, y, -c]], 0.018 + (k % 2) * 0.012, 8); } }
  function house(b, side, z, w, i, seed) {
    const h = 7.4 + hash(seed, 1) * 1.8, d = 9, front = 6.05, col = ['#6d6552', '#55625f', '#6e5142', '#666b55', '#6f6d68', '#4d566a', '#735f49', '#5a534d'][i];
    b.box(col, d, h, w - 0.08, side * (front + d / 2), h / 2, z);
    const g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv, U = (i % 4) / 4, W = i < 4 ? 0.5 : 0;
    for (let k = 0; k < 4; k++) uv.setXY(k, U + uv.getX(k) * 0.25, W + uv.getY(k) * 0.5);
    b.add(g, mat4(side * (front - 0.02), h / 2, z, 0, -side * Math.PI / 2, 0, w - 0.1, h, 1), '#fff', 'facade');
    b.box('#4a4741', 1, 0.12, w - 0.3, side * (front - 0.45), h * 0.66, z).box('#4a4741', 0.7, 0.12, w - 0.3, side * (front - 0.3), h * 0.35, z);
    for (let k = 0; k <= 6; k++) b.box('#34332f', 0.04, 0.7, 0.04, side * (front - 0.9), h * 0.66 + 0.4, z - w / 2 + 0.25 + k * (w - 0.5) / 6);
    b.box('#34332f', 0.06, 0.05, w - 0.4, side * (front - 0.9), h * 0.66 + 0.76, z);
    if (hash(seed, 2) < 0.55) b.box(pick(['#7c3428', '#2d5b7a', '#3a6b45', '#8a6a2c'], hash(seed, 3)), 1.7, 0.06, w - 0.5, side * (front - 0.8), h * 0.31, z, 0, 0, 'solid', side * 0.22);
    if (hash(seed, 4) < 0.6) b.box('#b9b8b2', 0.35, 0.55, 0.8, side * (front - 0.25), h * 0.52, z + w * 0.28);
    if (hash(seed, 5) < 0.5) { b.cyl('#8a4632', 0.24, 0.4, side * 5.5, 0.32, z - w * 0.35).sph('#2f4a26', 0.42, side * 5.5, 0.85, z - w * 0.35); }
    if (hash(seed, 6) < 0.35) for (let k = 0; k < 3; k++) { const cx = side * (5.1 + (k % 2) * 0.35), cz = z + 0.5 * (k - 1); b.box('#a8342a', 0.3, 0.04, 0.3, cx, 0.42 + k * 0.05, cz).box('#a8342a', 0.03, 0.35, 0.3, cx + side * 0.14, 0.62, cz); for (const q of [-0.12, 0.12]) b.box('#8c2a22', 0.03, 0.4, 0.03, cx + q, 0.22, cz + q); }
    b.cyl('#5b6d78', 0.55, 1.1, side * (front + 3), h + 0.6, z);
  }
  function palm(b, x, z, h, seed) {
    const lx = (hash(seed, 1) - 0.5) * 2.4, top = [x + lx, h, z + (hash(seed, 2) - 0.5)];
    b.tube('#5b4c3a', [[x, -0.6, z], [x + lx * 0.25, h * 0.5, z], top], 0.15, 8);
    for (let k = 0; k < 9; k++) { const a = k * 0.7 + hash(seed, k), l = 2.5 + hash(seed, k + 9), g = new THREE.PlaneGeometry(0.75, l, 1, 4), p = g.attributes.position; g.rotateX(-Math.PI / 2); g.translate(0, 0, l / 2); for (let i = 0; i < p.count; i++) { const t = p.getZ(i) / l; p.setY(i, Math.sin(t * 1.4) * 0.5 - t * t * 1.9 - Math.abs(p.getX(i)) * 0.5); p.setX(i, p.getX(i) * (1.1 - t)); } g.computeVertexNormals(); b.add(g, mat4(top[0], top[1], top[2], 0, a, 0), pick(['#33482a', '#2b3f25', '#3d5130'], hash(seed, k + 20)), 'leaf'); }
  }
  function bambooClump(b, x, z, seed) {
    for (let k = 0; k < 9; k++) {
      const a = hash(seed, k) * 6.28, r = hash(seed, k + 10) * 0.8, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, h = 7 + hash(seed, k + 20) * 3, bend = -Math.sign(x) * (1.2 + hash(seed, k + 30) * 2.6);
      b.tube(pick(['#4f5c33', '#5f6638', '#44522f'], hash(seed, k + 40)), [[X, -0.6, Z], [X + bend * 0.15, h * 0.55, Z], [X + bend, h, Z + (hash(seed, k + 50) - 0.5) * 2]], 0.05, 7);
      for (let q = 0; q < 8; q++) { const t = 0.45 + q * 0.07; b.add(PLANE, mat4(X + bend * t * t + (hash(k, q) - 0.5) * 1.2, h * t, Z + (hash(q, k) - 0.5) * 1.4, hash(q, k + 3) * 2, hash(q, k + 5) * 6, hash(k, q + 7) * 2, 1, 0.32), pick(['#364324', '#414d2a', '#2b371f'], hash(k + q, seed)), 'leaf'); }
    }
  }
  function grave(b, x, z, s) { b.box('#85837b', 1.1, 0.4, 2, x, -0.3, z).box('#94918a', 0.9, 0.9, 0.16, x, 0.2, z - 0.9 * s).box('#a29e93', 0.4, 0.26, 0.05, x, 0.3, z - 0.9 * s + 0.1).cyl('#a3322a', 0.02, 0.35, x, 0.05, z - 0.5 * s); }
  function template(zone, v) {
    const b = Builder(), sd = v * 100 + (zone === 'town' ? 1 : zone === 'field' ? 2 : 3); base(b, zone);
    const lamps = [];
    [[1, 14], [-1, 44]].forEach(([s, z], k) => { const on = zone === 'town' || (k === 0 && v % 2 === 0); pole(b, s * (zone === 'town' ? 5.4 : 4.9), -z, on); if (on) lamps.push([s * (zone === 'town' ? 3.35 : 2.85), 6.2, -z]); });
    wires(b, zone === 'town' ? 5.4 : 4.9);
    if (zone === 'town') for (const s of [-1, 1]) { let z = 0, k = 0; while (z < CH - 3) { let w = 4 + hash(sd, k + s * 9) * 1.3; if (CH - z - w < 3.6) w = CH - z; if (hash(sd + s, k + 50) < 0.12) palm(b, s * 8.5, -z - w / 2, 7, sd + k); else house(b, s, -z - w / 2, w, Math.floor(hash(sd + s * 3, k + 7) * 8), sd * 7 + k + s * 31); z += w; k++; } }
    if (zone === 'field') {
      for (let k = 0; k < 7; k++) { const s = k % 2 ? 1 : -1; palm(b, s * (7 + hash(sd, k) * 16), -4 - k * 8 - hash(sd, k + 9) * 3, 6 + hash(sd, k + 3) * 3, sd + k); }
      if (v === 1) for (let k = 0; k < 9; k++) grave(b, 9 + (k % 3) * 2.6, -20 - Math.floor(k / 3) * 4.5, 1);
      for (let k = 0; k < 170; k++) { const s = hash(k, sd) < 0.5 ? -1 : 1; b.add(CONE, mat4(s * (4.6 + hash(k, sd + 1) * 9), -0.25, -hash(k, sd + 2) * CH, 0, k, (hash(k, 6) - 0.5) * 0.5, 0.06, 0.5 + hash(k, 7) * 0.6, 0.2), pick(['#4b5a2e', '#5f6636', '#3a4727'], hash(k, 8)), 'leaf'); }
    }
    if (zone === 'bamboo') { for (let k = 0; k < 14; k++) bambooClump(b, (k % 2 ? 1 : -1) * (5.6 + hash(sd, k) * 1.5), -2 - k * 4.1, sd + k); if (v === 1) { b.box('#8d8678', 1, 1.1, 0.9, 5.2, 0.55, -34).box('#7a3027', 1.4, 0.14, 1.3, 5.2, 1.6, -34).box('#c8452c', 0.12, 0.12, 0.12, 4.66, 0.9, -34, 0, 0, 'glow').box('#8d8678', 1, 0.5, 0.16, 5.2, 1.3, -34.3); } }
    const g = b.done(); g.userData.lamps = lamps; return g;
  }
  function zoneOf(k) { const h = hash(Math.floor(k / 3), 91); return h < 0.45 ? 'town' : h < 0.75 ? 'field' : 'bamboo'; }

  let LG = null;
  function updateWorld(s, S) {
    const k0 = Math.floor((s - 45) / CH), k1 = Math.floor((s + 190) / CH);
    for (const [k, g] of slots) if (k < k0 || k > k1) { scene.remove(g); slots.delete(k); }
    for (let k = k0; k <= k1; k++) if (!slots.has(k)) {
      const z = zoneOf(k), t = (S && LG && LG.chunk(S, k)) || T[z][Math.floor(hash(k, 17) * T[z].length)], g = t.clone(); g.userData.lamps = t.userData.lamps; g.position.z = -k * CH; scene.add(g); slots.set(k, g);
      g.userData.halos = g.userData.lamps.map((l) => { const h = new THREE.Sprite(M.halo); h.scale.setScalar(3.4); h.position.set(l[0], l[1] + 0.2, l[2]); g.add(h); return h; });
    }
    const ls = []; for (const g of slots.values()) for (const l of g.userData.lamps) ls.push([l[0], l[1], l[2] + g.position.z]); if (S && S.lz && LG) ls.push(...LG.lamps());
    ls.sort((a, b) => Math.abs(a[2] + s + 14) - Math.abs(b[2] + s + 14));
    lampLights.forEach((L, i) => { const l = ls[i]; if (l) { L.position.set(l[0], l[1], l[2]); const d = Math.abs(l[2] + s + 14); L.color.set(l[3] || '#ffb45c'); L.intensity = 46 * (l[4] || 1) * Math.max(0, 1 - d / 75) * (!l[3] && hash(Math.round(l[2]), 3) < 0.18 && Math.sin(clock * 31) * Math.sin(clock * 7.3) > 0.35 ? 0.15 : 1); } else L.intensity = 0; });
  }

  // ---------- đầu xe tay ga
  function buildCockpit() {
    const b = Builder(), red = '#7f2420', blk = '#1a1b1e';
    b.add(SPH, mat4(0, -0.6, -0.78, 0.35, 0, 0, 0.27, 0.2, 0.25), red, 'gloss').box(blk, 0.3, 0.09, 0.2, 0, -0.45, -0.72, 0, 0.5);
    b.tube('#2a2b2f', [[-0.4, -0.42, -0.5], [-0.24, -0.4, -0.66], [0, -0.42, -0.72], [0.24, -0.4, -0.66], [0.4, -0.42, -0.5]], 0.02, 24, 'gloss');
    for (const s of [-1, 1]) {
      b.cyl('#0f0f11', 0.029, 0.16, s * 0.42, -0.42, -0.47, Math.PI / 2, 0).tube('#8f9296', [[s * 0.36, -0.4, -0.57], [s * 0.45, -0.39, -0.6], [s * 0.53, -0.41, -0.52]], 0.009, 8, 'gloss');
      b.tube('#1c1d20', [[s * 0.3, -0.39, -0.63], [s * 0.36, -0.24, -0.66], [s * 0.43, -0.16, -0.67]], 0.009, 8);
      b.add(SPH, mat4(s * 0.45, -0.1, -0.675, 0, -s * 0.18, 0, 0.125, 0.082, 0.025), blk, 'gloss');
      // bàn tay đeo găng và cẳng tay áo khoác
      b.add(SPH, mat4(s * 0.42, -0.4, -0.46, 0.2, 0, 0, 0.055, 0.045, 0.075), '#33302c');
      for (let f = 0; f < 4; f++) b.add(SPH, mat4(s * (0.385 + f * 0.024), -0.405, -0.525, 0.9, 0, 0, 0.014, 0.034, 0.018), '#2b2825');
      b.tube('#3e4a38', [[s * 0.425, -0.42, -0.4], [s * 0.42, -0.52, -0.18], [s * 0.34, -0.66, 0.08]], 0.062, 10);
    }
    // giá kẹp điện thoại
    b.box('#0b0c0e', 0.115, 0.2, 0.012, 0.11, -0.31, -0.665, 0, -0.42, 'gloss').box('#26272a', 0.03, 0.1, 0.02, 0.11, -0.41, -0.68, 0, -0.42);
    const g = b.done(); g.traverse((o) => o.layers.set(1));
    const mg = new THREE.CircleGeometry(1, 40); { const uv = mg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); } // gương: lật trái phải
    g.mir = [-1, 1].map((s) => { const m = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ map: rt.texture, color: 0x10151c })); m.position.set(s * 0.45 - s * 0.004, -0.1, -0.649); m.scale.set(0.114, 0.072, 1); m.rotation.y = -s * 0.18; m.layers.set(1); g.add(m); return m; });
    // màn hình điện thoại + đồng hồ
    const pc = document.createElement('canvas'); pc.width = 256; pc.height = 448; g.phone = { c: pc, g: pc.getContext('2d'), key: '' }; g.phone.t = new THREE.CanvasTexture(pc); g.phone.t.colorSpace = THREE.SRGBColorSpace;
    const ph = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: g.phone.t })); ph.scale.set(0.104, 0.182, 1); ph.position.set(0.11, -0.307, -0.6575); ph.rotation.x = -0.42; ph.layers.set(1); g.add(ph);
    const dc = ctex(256, 128, (x) => { x.fillStyle = '#0c1210'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#7fb59a'; x.lineWidth = 4; x.beginPath(); x.arc(128, 118, 92, Math.PI, 0); x.stroke(); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); x.beginPath(); x.moveTo(128 + Math.cos(a) * 92, 118 + Math.sin(a) * 92); x.lineTo(128 + Math.cos(a) * 76, 118 + Math.sin(a) * 76); x.stroke(); } });
    const dl = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: dc, color: 0x9a9a9a })); dl.scale.set(0.19, 0.095, 1); dl.position.set(-0.06, -0.385, -0.665); dl.rotation.x = -0.75; dl.layers.set(1); g.add(dl);
    const nd = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xe2593c })); nd.geometry = BOX.clone().translate(0, 0.5, 0); nd.scale.set(0.004, 0.06, 0.002); nd.position.set(0, -0.44, 0.004); nd.layers.set(1);
    const np = new THREE.Group(); np.position.set(-0.06, -0.415, -0.638); np.rotation.x = -0.75; nd.position.set(0, 0, 0); np.add(nd); g.add(np); g.needle = nd;
    return g;
  }
  G.phone = function (lines) { // [chữ to, chữ nhỏ, hướng]
    const p = cock.phone, key = lines.join('|'); if (p.key === key) return; p.key = key; const g = p.g;
    g.fillStyle = '#0e2226'; g.fillRect(0, 0, 256, 448); g.fillStyle = '#17383d'; g.fillRect(0, 70, 256, 250); g.strokeStyle = '#2b5a60'; g.lineWidth = 10; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 110 + i * 60); g.lineTo(256, 90 + i * 66); g.stroke(); }
    g.strokeStyle = '#f0b64a'; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 320); g.lineTo(128, 120); g.stroke(); g.fillStyle = '#f0b64a'; g.beginPath(); g.moveTo(128, 84); g.lineTo(160, 136); g.lineTo(96, 136); g.fill();
    g.fillStyle = '#f3efe2'; g.textAlign = 'center'; g.font = '700 26px "Be Vietnam Pro"'; g.fillText(lines[1], 128, 46, 240); g.font = '800 58px "Be Vietnam Pro"'; g.fillText(lines[0], 128, 398, 240); p.t.needsUpdate = true;
  };

  // ---------- khách
  function makePerson(def, o) {
    const src = models[def.model], g = new THREE.Group(), sc = THREE.SkeletonUtils.clone(src.scene), wet = o.wet, set = { Shirt: def.shirt, Dress: def.shirt, Jacket: def.shirt, LightJacket: def.shirt, Pants: def.bottom, Hair: def.hair || '#1c1613', Hair2: def.hair || '#1c1613', HairBase: def.hair || '#1c1613', Eyebrows: def.hair || '#1c1613' };
    sc.traverse((m) => {
      if (!m.isMesh) return; m.frustumCulled = false; m.castShadow = o.shadow !== false; m.receiveShadow = false;
      const f = (q) => { const c = new THREE.MeshStandardMaterial({ color: q.color.clone(), roughness: wet ? 0.25 : 0.85, metalness: 0, side: THREE.DoubleSide }); if (set[q.name]) c.color.set(set[q.name]); if (q.name === 'Skin') c.color.set(o.pale ? '#cfd6d2' : '#b98463'); if (q.name === 'Eyes' && o.evil) c.color.set('#000'); if (wet && q.name !== 'Skin') c.color.multiplyScalar(0.42); return c; };
      m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material);
    });
    g.add(sc); const mx = new THREE.AnimationMixer(sc), clip = src.animations.find((a) => new RegExp(o.clip).test(a.name)) || src.animations[0];
    const act = mx.clipAction(clip); if (o.clip === 'Sitting') { act.setLoop(THREE.LoopOnce); act.clampWhenFinished = true; } act.play(); mx.update(o.clip === 'Sitting' ? clip.duration * 0.98 : 0.4);
    sc.scale.setScalar(src.k * (def.scale || 1)); sc.updateMatrixWorld(true);
    g.mx = mx; g.still = o.still; g.sc = sc; return g;
  }
  function dropGuest() { if (guest) { scene.remove(guest.st, guest.si); guest = null; } drops.visible = false; }
  function setGuest(job) {
    dropGuest(); const L = (k) => job.looks.includes(k), o = { wet: L('wet'), pale: L('pale'), still: L('still'), shadow: !L('noshadow') };
    const st = makePerson(job.g, Object.assign({ clip: 'Idle' }, o)), si = makePerson(job.g, Object.assign({ clip: 'Sitting' }, o));
    st.float = L('float'); si.visible = false; scene.add(st, si); guest = { job, st, si };
    if (o.wet) { const pd = new THREE.Mesh(new THREE.CircleGeometry(0.75, 28), new THREE.MeshStandardMaterial({ color: '#5f7788', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55 })); pd.rotation.x = -Math.PI / 2; pd.position.y = 0.02; pd.scale.y = 0.7; st.add(pd); st.pd = pd; }
  }

  // ---------- vật cản
  function buildDog() { const b = Builder(), c = '#7a5836'; b.box(c, 0.24, 0.26, 0.62, 0, 0.44, 0).box(c, 0.2, 0.2, 0.24, 0, 0.62, -0.4).box('#4b3522', 0.11, 0.1, 0.16, 0, 0.57, -0.57).box(c, 0.05, 0.05, 0.32, 0, 0.62, 0.42, 0, -0.7); for (const s of [-1, 1]) { b.box('#4b3522', 0.05, 0.12, 0.05, s * 0.08, 0.76, -0.36).box('#ffe9a0', 0.03, 0.03, 0.02, s * 0.06, 0.65, -0.525, 0, 0, 'glow'); for (const z of [-0.22, 0.24]) b.box(c, 0.07, 0.34, 0.08, s * 0.08, 0.17, z); } return b.done(); }
  function buildHole() { const g = new THREE.Group(), sh = (r, col, y) => { const s = new THREE.Shape(); for (let i = 0; i <= 16; i++) { const a = i / 16 * 6.283, q = r * (0.8 + hash(i % 16, 5) * 0.35); i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.8) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q * 0.8); } const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: col, roughness: col === '#090b0f' ? 0.1 : 1 })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); }; sh(0.86, '#77736a', 0.012); sh(0.68, '#090b0f', 0.02); return g; }
  function buildCar(n) { const g = models[n].scene.clone(true), bx = new THREE.Box3().setFromObject(g), z = bx.getSize(new V3()), k = 4.1 / z.z, w = new THREE.Group(); g.scale.multiplyScalar(k); g.position.y = -bx.min.y * k; w.add(g); for (const s of [-1, 1]) { const h = new THREE.Sprite(M.beam); h.scale.setScalar(1.9); h.position.set(s * 0.62, 0.68, 2.15); w.add(h); } return w; } // đầu xe hướng +Z, về phía mình
  function updateObs(S) {
    const seen = new Set();
    for (const o of S.obs) { seen.add(o); let m = obsMeshes.get(o); if (!m) { m = o.kind === 'car' ? buildCar(pick(['car-sedan', 'car-taxi', 'car-van', 'car-truck', 'car-suv'], hash(o.s, 2))) : o.kind === 'dog' ? T.dog.clone() : T.hole.clone(); obsMeshes.set(o, m); scene.add(m); } m.position.set(o.x, 0, -o.s); if (o.kind === 'dog') { m.rotation.y = -o.dir * Math.PI / 2; m.position.y = o.run ? Math.abs(Math.sin(clock * 13)) * 0.1 : 0; } }
    for (const [o, m] of obsMeshes) if (!seen.has(o)) { scene.remove(m); obsMeshes.delete(o); }
  }
  function buildGate() {
    const b = Builder(), y = '#a8803a', r = '#7c2f22';
    for (const s of [-1, 1]) { b.box(y, 0.9, 5, 0.9, s * 4.7, 2.5, 0).box('#c4a35c', 1.1, 0.3, 1.1, s * 4.7, 0.15, 0).box('#c4a35c', 1.1, 0.24, 1.1, s * 4.7, 4.9, 0).box('#5c2018', 0.5, 3, 0.04, s * 4.7, 2.6, 0.47); b.sph('#ff8a3a', 0.3, s * 3.4, 4.15, 0.3, 1.2, 'glow'); b.box(r, 2.2, 0.16, 2, s * 4.7, 5.5, 0, 0, 0, 'solid', -s * 0.16); }
    b.box(y, 9.2, 0.7, 0.7, 0, 5.1, 0).box(r, 9.4, 0.18, 2.2, 0, 6.3, 0.55, 0, 0.5).box(r, 9.4, 0.18, 2.2, 0, 6.3, -0.55, 0, -0.5).box('#8f3a2a', 9.8, 0.25, 0.3, 0, 6.85, 0);
    for (const s of [-1, 1]) b.tube('#8f3a2a', [[s * 4.7, 6.8, 0], [s * 5.5, 6.95, 0], [s * 5.9, 7.5, 0]], 0.12, 8);
    const g = b.done(), t = ctex(1024, 160, (x) => { x.fillStyle = '#5c1a14'; x.fillRect(0, 0, 1024, 160); x.strokeStyle = '#d9ab4c'; x.lineWidth = 8; x.strokeRect(10, 10, 1004, 140); x.fillStyle = '#f0c765'; x.font = '800 92px "Be Vietnam Pro"'; x.textAlign = 'center'; x.fillText('CHÙA AN LẠC', 512, 113); });
    const p = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ map: t, color: 0xcccccc })); p.scale.set(4.6, 0.72, 1); p.position.set(0, 5.1, 0.37); g.add(p); const l = new THREE.PointLight('#ff9a4a', 40, 22, 1.6); l.position.set(0, 4, 1.5); g.add(l); return g;
  }
  function buildDoor() { const b = Builder(); b.box('#6a6152', 0.2, 2.6, 0.2, 5, 1.3, 0).box('#6a6152', 0.2, 2.6, 0.2, 5, 1.3, -1.8).box('#7a3a2a', 1.4, 0.12, 2.6, 5.1, 2.65, -0.9).sph('#ffd08a', 0.14, 4.8, 2.35, -0.9, 1, 'glow'); const g = b.done(); const h = new THREE.Sprite(M.halo); h.scale.setScalar(2.4); h.position.set(4.7, 2.35, -0.9); g.add(h); return g; }

  // ---------- khởi tạo
  G.init = async function (canvas, onProgress) {
    // máy yếu hoặc trình duyệt khó tính: thử lại với thiết lập nhẹ
    try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { console.warn(e.message); R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'default' }); } R.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.35; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#0b1118', 0.0165); scene.background = new THREE.Color('#0b1118');
    cam = new THREE.PerspectiveCamera(68, 1, 0.05, 400); cam.layers.enable(1); scene.add(cam); rear = new THREE.PerspectiveCamera(46, 1.58, 0.1, 120); rt = new THREE.WebGLRenderTarget(640, 404, { samples: 4 });
    const gt = groundTex(), F = facades();
    M = { solid: new THREE.MeshLambertMaterial({ vertexColors: true }), gloss: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.1 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }), ground: new THREE.MeshLambertMaterial({ vertexColors: true, map: gt }), leaf: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), facade: new THREE.MeshLambertMaterial({ map: F.map, emissiveMap: F.em, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.75 }),
      halo: new THREE.SpriteMaterial({ map: glow('rgba(255,190,100,1)'), blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }), beam: new THREE.SpriteMaterial({ map: glow('rgba(255,244,214,1)'), blending: THREE.AdditiveBlending, depthWrite: false }), mist: new THREE.SpriteMaterial({ map: glow('rgba(150,170,190,1)'), depthWrite: false, opacity: 0.075 }) };
    scene.add(new THREE.HemisphereLight('#6d8bb0', '#26241d', 1.15)); const moon = new THREE.DirectionalLight('#8fb0dc', 0.75); moon.position.set(-20, 40, -30); scene.add(moon);
    head = new THREE.SpotLight('#ffeccb', 420, 80, 0.52, 0.75, 1.45); scene.add(head, head.target);
    for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ffb45c', 0, 26, 1.5); lampLights.push(l); scene.add(l); }
    inspLight = new THREE.SpotLight('#ffc987', 0, 26, 0.62, 0.5, 1.2); inspLight.castShadow = true; inspLight.shadow.mapSize.set(1024, 1024); inspLight.shadow.bias = -0.002; inspLight.shadow.camera.near = 1; inspLight.shadow.camera.far = 20; scene.add(inspLight, inspLight.target);
    dash = new THREE.PointLight('#a9c7b8', 0.35, 2.6, 1.6); tail = new THREE.PointLight('#ff3a26', 1.1, 6, 1.6); scene.add(dash, tail);
    // trời: chuyển màu + trăng + sao
    sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: ctex(2048, 1024, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#05080f'); l.addColorStop(0.36, '#0a121e'); l.addColorStop(0.5, '#0f1822'); l.addColorStop(1, '#0b1118'); g.fillStyle = l; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(210,220,240,${0.1 + hash(i, 1) * 0.5})`; const r = 0.6 + hash(i, 2) * 1.3; g.fillRect(hash(i, 3) * w, hash(i, 4) * h * 0.42, r, r); } const mx = w * 0.79, my = h * 0.31, q = g.createRadialGradient(mx, my, 10, mx, my, 150); q.addColorStop(0, 'rgba(200,205,205,.4)'); q.addColorStop(1, 'rgba(200,205,205,0)'); g.fillStyle = q; g.fillRect(mx - 150, my - 150, 300, 300); g.fillStyle = '#d9d8c8'; g.beginPath(); g.arc(mx, my, 20, 0, 7); g.fill(); g.fillStyle = 'rgba(140,140,130,.35)'; for (const [a, b, c] of [[-6, -4, 6], [7, 5, 5], [-2, 9, 4]]) { g.beginPath(); g.arc(mx + a, my + b, c, 0, 7); g.fill(); } }) })); scene.add(sky);
    const rdT = roadTex(); rdT.repeat.set(1, 20); const road = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 320), new THREE.MeshStandardMaterial({ map: rdT, roughness: 0.72 })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; G.road = road; scene.add(road);
    for (let i = 0; i < 12; i++) { const m = new THREE.Sprite(M.mist); m.scale.set(16 + hash(i, 1) * 14, 4 + hash(i, 2) * 3, 1); m.userData = { x: (hash(i, 3) - 0.5) * 30, z: i * 14, y: 0.6 + hash(i, 4) * 1.6 }; mist.push(m); scene.add(m); }
    { const g = new THREE.BufferGeometry(), a = new Float32Array(36 * 3); for (let i = 0; i < 36; i++) { a[i * 3] = (hash(i, 1) - 0.5) * 0.5; a[i * 3 + 1] = hash(i, 2); a[i * 3 + 2] = (hash(i, 3) - 0.5) * 0.35; } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); drops = new THREE.Points(g, new THREE.PointsMaterial({ color: '#b9d2e6', size: 0.035 })); drops.visible = false; drops.frustumCulled = false; scene.add(drops); }
    const L = new THREE.GLTFLoader(), names = ['jacket', 'casual', 'dress', 'long', 'tee', 'suit', 'car-sedan', 'car-taxi', 'car-van', 'car-truck', 'car-suv', 'scooter']; let done = 0;
    await Promise.all(names.map(async (n) => { let q; for (let k = 0; !q; k++) try { q = await L.loadAsync('models/' + n + '.glb' + (k ? '?r=' + k : '')); } catch (e) { if (k >= 3) throw new Error('MODEL ' + n + ': ' + e.message); await new Promise((r) => setTimeout(r, 600 * (k + 1))); } models[n] = q; if (!n.startsWith('car') && n !== 'scooter') { q.scene.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(q.scene), h = bx.max.y - bx.min.y; q.k = q.scene.scale.x * (n === 'dress' || n === 'jacket' || n === 'casual' ? 1.6 : 1.7) / h; } onProgress && onProgress(++done / names.length); }));
    T.town = [0, 1, 2, 3].map((v) => template('town', v)); T.field = [0, 1, 2].map((v) => template('field', v)); T.bamboo = [0, 1].map((v) => template('bamboo', v)); T.dog = buildDog(); T.hole = buildHole();
    cock = buildCockpit(); scene.add(cock); gate = buildGate(); gate.visible = false; door = buildDoor(); door.visible = false; scene.add(gate, door);
    addEventListener('resize', G.resize); G.resize(); onProgress && onProgress(2);
    LG = window.LOOPGFX({ Builder, base, pole, wires, house, ctex, makePerson, M, scene, hash, V3, models, dog: () => T.dog }); G.loop = LG;
    try { await warm(); } catch (e) { console.warn('dựng sẵn cảnh', e.message); }
    G.pace = PACE({ get: () => R.getPixelRatio(), set: (k) => { R.setPixelRatio(k); G.resize(); }, min: 0.6 });
  };
  // Dựng sẵn mọi thứ sẽ hiện ra sau (khách, xe, cổng có đèn riêng, gương, mưa...) ngay lúc tải, để lần đầu gặp không bị khựng
  async function warm() {
    const S = window.SIM.newState(1), P = { model: '', shirt: '#888888', bottom: '#444444' }, tmp = new THREE.Group(), cull = [], vis = [gate, door, drops], ready = (c) => Promise.race([R.extensions.has('KHR_parallel_shader_compile') ? R.compileAsync(scene, c) : R.compile(scene, c), new Promise((r) => setTimeout(r, 6000))]);
    updateWorld(0); setEnv('rain'); S.rule = { k: 'tail', side: 0, bad: 0 }; updateStalker(S, 0);
    for (const n of ['jacket', 'casual', 'dress', 'long', 'tee', 'suit']) tmp.add(makePerson(Object.assign({}, P, { model: n }), { clip: 'Idle', wet: n === 'suit' }));
    for (const n of ['car-sedan', 'car-taxi', 'car-van', 'car-truck', 'car-suv']) tmp.add(buildCar(n));
    tmp.add(T.dog.clone(), T.hole.clone(), ...[].concat(T.town, T.field, T.bamboo, LG.chunks).map((g) => g.clone()));
    const pd = new THREE.Mesh(PLANE, new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5 })); tmp.add(pd); scene.add(tmp);
    LG.warm(); scene.traverse((m) => { if (m.frustumCulled) { m.frustumCulled = false; cull.push(m); } }); vis.forEach((m) => { m.visible = true; }); sky.visible = true;
    try {
      for (const on of [true, false]) { gate.visible = on; for (const t of [rt, null]) { R.setRenderTarget(t); const w = ready(t ? rear : cam); R.setRenderTarget(null); await w; } }
      R.setViewport(0, 0, 8, 8);
      for (const on of [true, false]) { gate.visible = on; R.setRenderTarget(rt); R.render(scene, rear); R.setRenderTarget(null); R.render(scene, cam); }
    } finally { R.setRenderTarget(null); cull.forEach((m) => { m.frustumCulled = true; }); vis.forEach((m) => { m.visible = false; }); stalker.visible = false; LG.hide(); scene.remove(tmp); envNow = ''; G.resize(); }
  }
  // thời tiết + xe không đèn bám sau
  let rain, stalker, stX = 0, envNow = '';
  function setEnv(e) {
    envNow = e; const f = { clear: ['#0b1118', 0.0165, 0.075, 0.72], fog: ['#1b2329', 0.036, 0.2, 0.72], rain: ['#0c131a', 0.022, 0.1, 0.34] }[e] || ['#0b1118', 0.0165, 0.075, 0.72];
    scene.fog.color.set(f[0]); scene.fog.density = f[1]; scene.background.set(f[0]); M.mist.opacity = f[2]; G.road.material.roughness = f[3]; sky.visible = e === 'clear' || !e;
    if (!rain) { const n = 900, a = new Float32Array(n * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); rain = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#9fb6c8', transparent: true, opacity: 0.32, depthWrite: false })); rain.frustumCulled = false; scene.add(rain); }
    rain.visible = e === 'rain';
  }
  function updateRain(sp) { const p = rain.geometry.attributes.position, a = p.array, n = a.length / 6; for (let i = 0; i < n; i++) { const y = 7 - ((hash(i, 1) * 7 + clock * (11 + hash(i, 4) * 3)) % 7), x = (hash(i, 2) - 0.5) * 16, z = 3 - hash(i, 3) * 22, k = i * 6; a[k] = x; a[k + 1] = y; a[k + 2] = z; a[k + 3] = x + 0.02; a[k + 4] = y + 0.34; a[k + 5] = z - 0.05 - sp * 0.22; } p.needsUpdate = true; rain.position.set(cam.position.x, 0, cam.position.z); }
  function updateStalker(S, dt) {
    const on = S.rule && S.rule.k === 'tail'; if (on && !stalker) { // xe máy đen, tắt đèn, không người lái
      const g = models.scooter.scene.clone(true), dark = new THREE.MeshStandardMaterial({ color: '#5b646d', roughness: 0.4, metalness: 0.2, emissive: '#1a2026' }); g.traverse((m) => { if (m.isMesh) m.material = dark; });
      const z = new THREE.Box3().setFromObject(g).getSize(new V3()); if (z.x > z.z) g.rotation.y = Math.PI / 2; g.scale.multiplyScalar(1.9 / Math.max(z.x, z.z)); g.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new V3()); g.position.x -= c.x; g.position.z -= c.z; g.position.y -= b.min.y; stalker = new THREE.Group(); stalker.add(g); scene.add(stalker); }
    if (!stalker) return; if (on && !stalker.visible) stX = 1.5; stalker.visible = !!on; if (!on) return;
    stX += (window.CFG.TAIL_X[S.rule.side] - stX) * (1 - Math.exp(-2.5 * dt)); stalker.position.set(stX, 0, -S.s + 4.3 - Math.min(1, S.rule.bad) * 1.1);
  }
  G.resize = function () { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  G.look = (x, y) => { look.tx = x; look.ty = y; };
  G.hit = () => { shake = 1; };
  G.setClock = (t) => { clock = t; }; // cho công cụ chụp ảnh: cùng một thời điểm thì cùng một khung hình
  G.scare = function (k) {
    const def = guest ? guest.job.g : null; if (!def) return; if (scareG) scene.remove(scareG);
    scareG = makePerson(Object.assign({}, def, { hair: '#050505' }), { clip: 'Idle', pale: true, evil: true, wet: true, shadow: false }); scene.add(scareG); scare = { k, t: 0 };
  };
  G.scaring = () => !!scare;
  G.reset = function () { dropGuest(); gate.visible = door.visible = false; if (scareG) scene.remove(scareG); scare = null; mk = ik = 0; for (const g of slots.values()) scene.remove(g); slots.clear(); };

  // o: {S, dt, menu}
  G.render = function (S, dt) {
    clock += dt; const ph = S.phase, j = window.SIM.job(S), s = S.s, ex = (r) => 1 - Math.exp(-r * dt);
    if ((S.env || 'clear') !== envNow) setEnv(S.env || 'clear'); if (LG) LG.update(S, dt); updateWorld(s, S); updateObs(S); updateStalker(S, dt);
    G.road.position.z = -s - 120; G.road.material.map.offset.y = ((s % 16) / 16);
    // khách
    const want = ph === 'pickup' || ph === 'inspect' || ph === 'ride' || ph === 'money' ? j : null;
    if (want && (!guest || guest.job !== want)) setGuest(want); if (!want && guest && !scare) dropGuest();
    const hidden = S.rule && S.rule.k === 'keep' || (LG && LG.rider(S));
    if (guest) {
      const st = guest.st, si = guest.si, stand = ph === 'pickup' || ph === 'inspect'; st.visible = stand; si.visible = (ph === 'ride' || ph === 'money') && !hidden;
      st.position.set(2.75, st.float ? 0.17 + Math.sin(clock * 1.3) * 0.02 : 0, -S.target); st.rotation.y = -0.32; if (st.pd) st.pd.position.y = 0.02 - st.position.y; if (!st.still) st.mx.update(dt);
      drops.visible = stand && !!st.pd; if (drops.visible) { drops.position.set(2.75, 0, -S.target); const p = drops.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 2.4; if (y < 0) y = 1.2 * hash(i, Math.floor(clock * 3)); p.setY(i, y); } p.needsUpdate = true; }
      si.position.set(S.x + 0.02, 0.36 + bob * 0.4, -s + 0.92); si.rotation.y = Math.PI;
    }
    // máy quay
    const sp = S.v / C.VMAX; bob = Math.sin(s * 1.1) * 0.012 * sp + Math.sin(clock * 38) * 0.0016; lean += ((S.steer || 0) * sp * -0.075 - lean) * ex(6); shake = Math.max(0, shake - dt * 2.2);
    mk += ((S.mirror && (ph === 'ride' || ph === 'pickup') ? 1 : 0) - mk) * ex(11); ik += ((ph === 'inspect' ? 1 : 0) - ik) * ex(4);
    look.x += ((look.tx || 0) - look.x) * ex(8); look.y += ((look.ty || 0) - look.y) * ex(8);
    const jx = shake * Math.sin(clock * 71) * 0.05, jy = shake * Math.sin(clock * 93) * 0.07;
    cam.position.set(S.x + jx, 1.46 + bob + jy, -s); cam.rotation.order = 'YXZ';
    const gy = Math.atan2(-(2.55 - S.x - ik * 0.62), Math.max(1.2, S.target - s)), free = ph === 'inspect' ? 1 : 0.35;
    cam.rotation.set(-0.07 + ik * -0.09 - look.y * 0.42 * free * (1 - mk) + mk * 0.0, ik * gy - look.x * 0.6 * free * (1 - mk), lean + jx);
    cock.position.copy(cam.position); cam.position.x += ik * 0.62; cam.position.y += ik * 0.14; cam.position.z -= ik * 0.35; cock.position.y -= bob * 0.4; cock.rotation.set(-0.07, (S.steer || 0) * -0.04, lean * 1.2, 'YXZ');
    if (mk > 0.01) { cam.rotation.y += mk * 0.55; cam.rotation.x += mk * -0.1; }
    const fov = 68 - mk * 41 - ik * 12 + sp * 4; if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cock.needle.rotation.z = 1.35 - sp * 2.7; sky.position.copy(cam.position);
    // cảnh ám: khách biến mất trong gương, mặt áp sát
    if (scare) {
      scare.t += dt; const t = scare.t, mir = scare.k === 'call', a = Math.min(1, t / 0.22), g = scareG; g.mx.update(dt * 0.2);
      const hd = 1.42; if (mir) { g.position.set(S.x + 0.03, cam.position.y - hd + 0.02, -s + 0.55 - a * 0.42); g.rotation.set(0, Math.PI, Math.sin(clock * 40) * 0.05); if (guest) guest.si.visible = false; }
      else { const f = new V3(0, 0, -1).applyEuler(cam.rotation), d = 2.4 - a * 1.72; g.position.set(cam.position.x + f.x * d, cam.position.y + f.y * d - hd, cam.position.z + f.z * d); g.rotation.set(0, cam.rotation.y, Math.sin(clock * 40) * 0.05); }
      if (t > 1.15) { scene.remove(g); scareG = null; scare = null; }
    }
    if (rain.visible) updateRain(S.v / C.VMAX);
    head.position.set(S.x, 1.0, -s - 1.1); head.target.position.set(S.x * 0.8 + ik * (3.1 - S.x * 0.8), 0.1 + ik * 1.1, -s - 17 + ik * 13); head.intensity = 420 - ik * 375;
    const nearPick = (ph === 'pickup' || ph === 'inspect') ? 1 : 0; inspLight.intensity = nearPick * 130; inspLight.position.set(0.6, 5.6, -S.target - 3.4); inspLight.target.position.set(2.9, 0, -S.target + 0.7); inspLight.castShadow = true;
    dash.position.set(S.x, 1.3, -s - 0.35); dash.intensity = scare ? 2.4 : 0.35 + mk * 0.5; tail.position.set(S.x, 0.9, -s + 1.9);
    mist.forEach((m, i) => { const u = m.userData; while (u.z < s - 5) u.z += 168; while (u.z > s + 175) u.z -= 168; m.position.set(u.x + Math.sin(clock * 0.1 + i) * 3, u.y, -u.z); });
    gate.visible = S.gateS != null && ph === 'ride'; if (gate.visible) gate.position.z = -S.gateS; door.visible = !(S.lz && S.lz.endless) && ph === 'ride' || ph === 'money'; if (door.visible) door.position.z = -S.target - 4;
    const lit = Math.max(mk, scare ? 1 : 0), c = lit > 0.03 ? 1.35 : 3; cock.mir.forEach((m) => m.material.color.setScalar(c));
    if (lit <= 0.03) { if (!G.mirOff) { G.mirOff = true; R.setRenderTarget(rt); rear.layers.set(31); R.render(scene, rear); rear.layers.set(0); R.setRenderTarget(null); } } else { G.mirOff = false; rear.position.set(S.x - 0.12, 1.5, -s - 0.45); rear.rotation.set(0, Math.PI, 0); rear.rotateY(-0.09); rear.rotateX(-0.12); R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.render(scene, rear); R.setRenderTarget(null); R.shadowMap.autoUpdate = true; }
    R.render(scene, cam);
  };
  G.info = () => R.info.render;
  G.cam = () => cam;
})();
