// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 2: CỰC QUANG THEO ĐỘ CAO
 * Câu hỏi: Vì sao cực quang có màu xanh lục, đỏ và tím?
 * Bên trái: Mặt Trời → gió Mặt Trời → từ quyển dẫn hạt về vùng cực.
 * Bên phải: mặt cắt khí quyển; năng lượng hạt quyết định độ cao hạt dừng lại,
 * độ cao quyết định chất nào phát sáng và màu gì.
 * Độ cao đỉnh phát xạ theo năng lượng hạt dùng giá trị điển hình. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, { fmt, clamp, lerp } = AL;

  const AMIN = 60, AMAX = 420, STEP = 2, N = (AMAX - AMIN) / STEP + 1, AXIS_TOP = 420;
  const ALT = Float32Array.from({ length: N }, (_, i) => AMIN + i * STEP);
  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const BODY = '"Be Vietnam Pro", system-ui, sans-serif';
  const DISP = '"Chakra Petch", system-ui, sans-serif';
  const ORANGE = '#ff8a2b';

  // Độ cao đỉnh hấp thụ năng lượng theo năng lượng electron (log10 keV → km), gần đúng.
  const PEAK = [[-1, 260], [-0.523, 200], [0, 150], [0.477, 122], [1, 106], [1.477, 92]];
  const peakAlt = (E) => {
    const x = clamp(Math.log10(E), PEAK[0][0], PEAK[PEAK.length - 1][0]);
    for (let i = 1; i < PEAK.length; i++) if (x <= PEAK[i][0]) {
      const [a, ha] = PEAK[i - 1], [b, hb] = PEAK[i];
      return lerp(ha, hb, (x - a) / (b - a));
    }
    return PEAK[PEAK.length - 1][1];
  };
  const sig = (x) => 1 / (1 + Math.exp(-x));
  const nfrac = (h) => sig((175 - h) / 30); // N₂ chiếm ưu thế ở tầng thấp, O ở tầng cao
  // Hiệu suất phát xạ theo độ cao (dập tắt do va chạm ở tầng thấp)
  const LINES = [
    { id: 'O-557.7', g: 'green', eye: 1.0, rgb: [110, 255, 125], eff: (h) => sig((h - 99) / 3.2) * (1 - 0.72 * sig((h - 170) / 22)) },
    { id: 'O-630.0', g: 'red', eye: 0.75, rgb: [255, 58, 66], eff: (h) => 0.9 * sig((h - 178) / 16) },
    { id: 'O-636.4', g: 'red', eye: 0.75, rgb: [255, 52, 60], eff: (h) => 0.29 * sig((h - 178) / 16) },
    { id: 'N2p-427.8', g: 'violet', eye: 0.55, rgb: [125, 92, 255], eff: (h) => 0.62 * nfrac(h) },
    { id: 'N2p-391.4', g: 'violet', eye: 0.15, rgb: [150, 92, 255], eff: (h) => 1.0 * nfrac(h) },
  ];
  const GROUPS = {
    green: { name: 'green', sp: 'O', label: 'O · 557.7 nm', main: 'O-557.7', rgb: [110, 255, 125] },
    red: { name: 'red', sp: 'O', label: 'O · 630.0 nm', main: 'O-630.0', rgb: [255, 70, 70] },
    violet: { name: 'violet-blue', sp: 'N2p', label: 'N₂⁺ · 427.8 / 391.4 nm', main: 'N2p-427.8', rgb: [140, 105, 255] },
  };

  const AU = (AL.SimAurora = {
    id: 'aurora',
    mode: 'lab', // 'lab': thí nghiệm · 'live': số liệu NOAA ngay lúc này (aurora-live.js)
    get question() { return this.mode === 'live' ? 'Where is the aurora right now?' : 'Why is the aurora green, red and violet?'; },
    s: 60, E: 3, flux: 0.45, labFlux: 0.45, view: 'section', opt: { layers: true, field: true, labels: true },
    wind: [], rain: [], glows: [], photons: [], polar: [0, 0], wonA: false, wonB: false,
    stars: new AL.Stars(170, 11), W: 0, H: 0,
  });

  AU.init = function () { this.setE(this.s); };

  AU.setE = function (s) {
    this.s = s; this.E = 0.1 * Math.pow(300, s / 100);
    this.compute();
  };

  AU.compute = function () {
    const hp = (this.hp = peakAlt(this.E));
    const sl = 0.06 * hp, su = 0.2 * hp; // phía trên đỉnh trải dài hơn (tia cực quang vươn lên)
    const q = new Float32Array(N), em = LINES.map(() => new Float32Array(N)), tot = LINES.map(() => 0);
    let qs = 0;
    for (let i = 0; i < N; i++) {
      const h = ALT[i], z = (h - hp) / (h < hp ? sl : su);
      q[i] = Math.exp(-0.5 * z * z); qs += q[i];
      LINES.forEach((L, k) => { const v = q[i] * L.eff(h); em[k][i] = v; tot[k] += v; });
    }
    // phân bố độ cao dừng lại của hạt (để lấy mẫu)
    const cdf = new Float32Array(N); let acc = 0;
    for (let i = 0; i < N; i++) { acc += q[i] / qs; cdf[i] = acc; }
    this.cdf = cdf; this.em = em;
    // độ sáng cảm nhận theo độ cao
    const per = new Float32Array(N); let M = 0;
    for (let i = 0; i < N; i++) { let s = 0; LINES.forEach((L, k) => (s += em[k][i] * L.eye)); per[i] = s; if (s > M) M = s; }
    this.M = M;
    // màu theo độ cao: hàng 0 = trên cùng (AMAX)
    const rgb = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      // sắc màu: ưu tiên vạch trội (trọng số mũ 2) để màu không bị pha nhạt
      let r = 0, g = 0, b = 0, s = 0, sw = 0;
      LINES.forEach((L, k) => { const v = em[k][i] * L.eye, w = v * v; r += L.rgb[0] * w; g += L.rgb[1] * w; b += L.rgb[2] * w; sw += w; s += v; });
      const lum = 1 - Math.exp(-2.6 * (s / M));
      const row = N - 1 - i;
      rgb[row * 3] = sw ? (r / sw) * lum : 0; rgb[row * 3 + 1] = sw ? (g / sw) * lum : 0; rgb[row * 3 + 2] = sw ? (b / sw) * lum : 0;
    }
    this.rgb = rgb;
    const cv = this.prof || (this.prof = document.createElement('canvas'));
    cv.width = 1; cv.height = N;
    const cx = cv.getContext('2d'), img = cx.createImageData(1, N);
    for (let r = 0; r < N; r++) { img.data[r * 4] = rgb[r * 3]; img.data[r * 4 + 1] = rgb[r * 3 + 1]; img.data[r * 4 + 2] = rgb[r * 3 + 2]; img.data[r * 4 + 3] = 255; }
    cx.putImageData(img, 0, 0);
    // tổng theo từng vạch và theo nhóm màu
    const mx = Math.max(...tot);
    this.tot = tot.map((v) => v / mx);
    // mỗi nhóm màu: tổng cường độ + nơi nó "lộ" rõ nhất (mạnh và chiếm ưu thế)
    const gs = {};
    for (const gk in GROUPS) gs[gk] = { sum: 0, peak: 0, alt: 0 };
    for (let i = 0; i < N; i++) {
      const acc2 = {}; let all = 0;
      LINES.forEach((L, k) => { const v = em[k][i] * L.eye; acc2[L.g] = (acc2[L.g] || 0) + v; all += v; });
      for (const gk in acc2) {
        const v = acc2[gk], vis = all ? v * (v / all) ** 2 : 0;
        gs[gk].sum += v;
        if (vis > gs[gk].peak) { gs[gk].peak = vis; gs[gk].alt = ALT[i]; }
      }
    }
    this.groups = gs;
    this.dom = Object.keys(gs).reduce((a, b) => (gs[a].sum >= gs[b].sum ? a : b));
    this.ground = null;
    this.checkChallenge();
  };

  // cường độ từng vạch theo độ cao, mỗi 10 km, so với giá trị lớn nhất (cho phần xuất số liệu)
  AU.exportProfile = function () {
    const mx = Math.max(...this.em.map((e) => Math.max(...e))), rows = [];
    for (let i = 0; i < N; i += 5) rows.push([ALT[i], ...this.em.map((e) => e[i] / mx)]);
    return { ids: LINES.map((L) => L.id), rows };
  };

  AU.sampleStop = function () {
    const r = Math.random(), c = this.cdf;
    let lo = 0, hi = N - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; c[m] < r ? (lo = m + 1) : (hi = m); }
    return ALT[lo] + (Math.random() - 0.5) * STEP;
  };
  AU.colorAt = function (h) {
    const i = clamp(Math.round((h - AMIN) / STEP), 0, N - 1), row = N - 1 - i;
    return [this.rgb[row * 3], this.rgb[row * 3 + 1], this.rgb[row * 3 + 2]];
  };
  AU.lineAt = function (h) {
    const i = clamp(Math.round((h - AMIN) / STEP), 0, N - 1);
    let best = -1, bv = 0, tot = 0;
    LINES.forEach((L, k) => { const v = this.em[k][i] * L.eye; tot += v; if (v > bv) { bv = v; best = k; } });
    return tot < this.M * 0.04 ? null : LINES[best];
  };

  // ---------- Bố cục ----------
  AU.resize = function (w, h) { this.W = w; this.H = h; this.layout(); };
  AU.layout = function () {
    const w = this.W, h = this.H; if (!w) return;
    const wide = (this.wide = w >= h * 1.25);
    this.inset = wide ? { x: 0, y: 0, w: Math.round(w * 0.34), h } : { x: 0, y: 0, w, h: Math.round(h * 0.3) };
    this.col = wide ? { x: this.inset.w, y: 0, w: w - this.inset.w, h } : { x: 0, y: this.inset.h, w, h: h - this.inset.h };
    const C = this.col, right = wide ? 176 : 12;
    // ô câu hỏi nổi ở góc trên: nếu nó lấn sang trục độ cao thì dời đồ thị xuống dưới nó
    const q = wide && document.querySelector('.stage-q'), over = q && q.offsetLeft + q.offsetWidth > C.x + 10 ? q.offsetTop + q.offsetHeight + 12 : 0;
    const top = Math.max(wide ? 34 : 18, over);
    this.P = { x: C.x + 56, y: C.y + top, w: C.w - 56 - right, h: C.h - top - 30 };
    this.ground = null;
    this.wind = []; this.rain = []; this.glows = []; this.photons = [];
    if (this.b3d && !this.b3d.hidden) this.place3d();
  };
  AU.yAlt = function (km) { const P = this.P; return P.y + P.h - (km / AXIS_TOP) * P.h; };
  AU.altY = function (y) { const P = this.P; return ((P.y + P.h - y) / P.h) * AXIS_TOP; };

  // Góc nhìn từ mặt đất: độ cao → góc ngẩng → vị trí trên trời
  const DIST = 300, ELMAX = (62 * Math.PI) / 180;
  AU.gGeom = function () {
    const C = this.col;
    return { yT: C.y + 12, yH: C.y + C.h * 0.8 };
  };
  AU.gY = function (km) { const { yT, yH } = this.gGeom(); return yH - (Math.atan(km / DIST) / ELMAX) * (yH - yT); };
  AU.gAlt = function (y) { const { yT, yH } = this.gGeom(); const el = ((yH - y) / (yH - yT)) * ELMAX; return el <= 0 ? -1 : DIST * Math.tan(el); };
  AU.buildGround = function () {
    const { yT, yH } = this.gGeom(), rows = Math.max(2, Math.round(yH - yT));
    const cv = this.gcv || (this.gcv = document.createElement('canvas'));
    cv.width = 1; cv.height = rows;
    const cx = cv.getContext('2d'), img = cx.createImageData(1, rows);
    for (let r = 0; r < rows; r++) {
      const hkm = this.gAlt(yT + r);
      let c = [0, 0, 0];
      if (hkm >= AMIN && hkm <= AMAX) c = this.colorAt(hkm);
      img.data[r * 4] = c[0]; img.data[r * 4 + 1] = c[1]; img.data[r * 4 + 2] = c[2]; img.data[r * 4 + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    this.ground = { rows };
  };

  // ---------- Cập nhật ----------
  AU.geo = function () {
    const I = this.inset, cy = I.y + I.h * 0.52;
    const re = clamp(Math.min(I.w, I.h) * 0.06, 8, 20);
    return { cy, rs: Math.min(I.h * 0.2, I.w * 0.22), ex: I.x + I.w * 0.66, ey: cy, re, r0: re * (4.6 - 1.7 * this.flux) };
  };
  const rmp = (r0, phi) => r0 * Math.pow(2 / (1 + Math.cos(Math.min(phi, 2.6))), 0.62);

  AU.update = function (dt, t) {
    if (!this.W) return;
    const G = this.geo(), I = this.inset, v = I.w * 0.32 + 40;
    // gió Mặt Trời
    if (this.wind.length < 170 && Math.random() < dt * (24 + 70 * this.flux)) {
      for (let n = 0; n < 2; n++) this.wind.push({ x: I.x + G.rs * 0.5, y: I.y + 8 + Math.random() * (I.h - 16), vy: (Math.random() - 0.5) * 8, st: 'wind', a: 0 });
    }
    for (const p of this.wind) {
      p.a = Math.min(1, p.a + dt * 3);
      if (p.st === 'wind' || p.st === 'tail') {
        p.x += v * dt; p.y += p.vy * dt;
        if (p.st === 'wind') {
          const dx = p.x - G.ex, dy = p.y - G.ey, r = Math.hypot(dx, dy), phi = Math.atan2(Math.abs(dy), -dx);
          if (r < rmp(G.r0, phi)) {
            const side = dy < 0 ? -1 : 1;
            if (Math.random() < 0.07 + 0.22 * this.flux && phi < 1.6) {
              p.st = 'funnel'; p.t = 0; p.side = side;
              p.p0 = [p.x, p.y]; p.p1 = [G.ex - G.re * 0.6, G.ey + side * G.re * 2.6]; p.p2 = [G.ex - G.re * 0.18, G.ey + side * G.re * 0.98];
            } else { p.st = 'slide'; p.phi = phi; p.side = side; }
          }
        }
      } else if (p.st === 'slide') {
        p.phi += (v / rmp(G.r0, p.phi)) * dt;
        const r = rmp(G.r0, p.phi);
        p.x = G.ex - r * Math.cos(p.phi); p.y = G.ey + p.side * r * Math.sin(p.phi);
        if (p.phi > 2.3) { p.st = 'tail'; p.vy = p.side * 6; }
      } else if (p.st === 'funnel') {
        p.t += dt / 0.9;
        const T = Math.min(1, p.t), u = 1 - T;
        p.x = u * u * p.p0[0] + 2 * u * T * p.p1[0] + T * T * p.p2[0];
        p.y = u * u * p.p0[1] + 2 * u * T * p.p1[1] + T * T * p.p2[1];
        if (T >= 1) { p.dead = true; this.polar[p.side < 0 ? 0 : 1] = 1; }
      }
      if (p.x > I.x + I.w + 4 || p.y < I.y - 10 || p.y > I.y + I.h + 10) p.dead = true;
    }
    this.wind = this.wind.filter((p) => !p.dead);
    this.polar = this.polar.map((x) => Math.max(0, x - dt * 1.5));

    // electron lao xuống khí quyển
    const P = this.P;
    if (this.view === 'section') {
      if (this.rain.length < 200 && Math.random() < dt * (30 + 110 * this.flux)) {
        for (let n = 0; n < 2; n++) this.rain.push({ u: Math.random(), h: AMAX + Math.random() * 20, stop: this.sampleStop(), v: 360 + Math.random() * 160, ph: Math.random() * 6 });
      }
      for (const p of this.rain) {
        p.h -= p.v * dt;
        if (p.h <= p.stop) {
          p.dead = true;
          const x = this.rainX(p), y = this.yAlt(p.stop), L = this.lineAt(p.stop), col = this.colorAt(p.stop);
          // hạt khí bị va chạm lóe lên; N₂ vẽ thành hai chấm, O một chấm
          this.glows.push({ x, y, c: col, t: 0, mol: L ? L.g === 'violet' : p.stop < 175, a: Math.random() * 3 });
          if (L && this.photons.length < 22 && Math.random() < 0.16) { const a = Math.random() * Math.PI * 2; this.photons.push({ x, y, dx: Math.cos(a), dy: Math.sin(a), c: L.rgb, t: 0 }); }
        }
      }
      this.rain = this.rain.filter((p) => !p.dead);
    } else this.rain = [];
    for (const g of this.glows) g.t += dt;
    this.glows = this.glows.filter((g) => g.t < 0.6);
    for (const p of this.photons) p.t += dt;
    this.photons = this.photons.filter((p) => p.t < 1.3);
  };
  AU.rainX = function (p) { const P = this.P; return P.x + p.u * P.w * 0.92 + P.w * 0.04 + P.w * 0.05 * (1 - (p.h - AMIN) / (AMAX - AMIN)); };

  // Màn cực quang: ba dải uốn lượn xếp trước sau. Mỗi dải là một đường cong trên mặt bằng; chỗ dải gập lại,
  // nhiều tia chồng lên nhau nên sáng hơn, giống nếp rèm thật. Độ cao và màu vẫn lấy nguyên từ img (kết quả tính).
  const TAU = Math.PI * 2;
  const LAYERS = [{ g: 0.42, k: 1.25, s: 0.55, p: 2.1 }, { g: 0.85, k: 1, s: 1, p: 0 }, { g: 0.5, k: 0.8, s: 1.35, p: 4.3 }];
  AU.curtain = function (c, t, o) {
    const { x0, w, img, rows, y, h, B, dy } = o, step = Math.max(1.8, w / 260), storm = this.flux;
    // đợt sáng bùng chạy dọc màn, càng nhiều năng lượng đổ vào càng rõ
    const us = ((t * 0.17) % 1.7) - 0.35;
    for (const L of LAYERS) {
      for (let s = 0; s <= w; s += step) {
        const u = s / w, edge = Math.min(1, u / 0.07, (1 - u) / 0.07); if (edge <= 0) continue;
        const a1 = (s / (w * 0.42 * L.k)) * TAU, a2 = (s / (w * 0.14 * L.k)) * TAU;
        const x = x0 + s + w * 0.058 * L.k * Math.sin(a1 + t * 0.33 * L.s + L.p) + w * 0.02 * L.k * Math.sin(a2 - t * 0.62 * L.s + 2 * L.p);
        const slow = 0.55 + 0.45 * Math.sin(u * 5.2 - t * 0.4 * L.s + L.p);
        const ray = 0.52 + 0.3 * Math.sin(s * 0.47 + t * 1.5 * L.s + L.p) + 0.18 * Math.sin(s * 1.13 - t * 2.3 + L.p * 3);
        const du = (u - us) / 0.09, surge = 1 + 1.5 * storm * Math.exp(-du * du);
        const a = B * L.g * edge * ray * (0.25 + 0.75 * slow * slow) * surge * (o.gain || 1);
        if (a < 0.012) continue;
        c.globalAlpha = Math.min(1, a);
        c.drawImage(img, 0, 0, 1, rows, x, y + (dy ? dy(u, x, L) : 0), step + 1, h);
      }
    }
    c.globalAlpha = 1;
  };
  AU.bright = function () { return 0.3 + 0.7 * this.flux; };

  // ---------- Vẽ ----------
  AU.draw = function (c, w, h, t) {
    c.fillStyle = '#020307'; c.fillRect(0, 0, w, h);
    this.drawInset(c, t);
    if (this.mode === 'live') { this.drawLive(c); return; }
    if (this.view === 'section') this.drawSection(c, t); else this.drawGround(c, t);
  };

  AU.drawInset = function (c, t) {
    const I = this.inset, G = this.geo();
    c.save(); c.beginPath(); c.rect(I.x, I.y, I.w, I.h); c.clip();
    this.stars.draw(c, I.x, I.y, I.w, I.h, t, 0.7);
    // Mặt Trời (chỉ thấy một phần ở mép trái)
    const sx = I.x - G.rs * 0.45, sy = G.cy;
    const sg = c.createRadialGradient(sx, sy, G.rs * 0.3, sx, sy, G.rs * 1.9);
    sg.addColorStop(0, 'rgba(255,248,220,1)'); sg.addColorStop(0.42, 'rgba(255,205,90,.95)'); sg.addColorStop(0.55, 'rgba(255,140,40,.32)'); sg.addColorStop(1, 'rgba(255,120,30,0)');
    c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, G.rs * 1.9, 0, Math.PI * 2); c.fill();
    // Từ quyển: cung sốc và màng từ quyển
    c.lineWidth = 1;
    c.setLineDash([3, 5]); c.strokeStyle = 'rgba(255,200,140,.22)';
    c.beginPath();
    for (let phi = -2.3; phi <= 2.3; phi += 0.05) { const r = rmp(G.r0 * 1.38, Math.abs(phi)) * 1.05, x = G.ex - r * Math.cos(phi), y = G.ey + r * Math.sin(phi); phi === -2.3 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(140,190,255,.45)'; c.lineWidth = 1.4;
    c.beginPath();
    for (let phi = -2.35; phi <= 2.35; phi += 0.05) { const r = rmp(G.r0, Math.abs(phi)), x = G.ex - r * Math.cos(phi), y = G.ey + r * Math.sin(phi); phi === -2.35 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.stroke();
    // Đường sức từ dạng lưỡng cực
    c.strokeStyle = 'rgba(140,190,255,.2)'; c.lineWidth = 1;
    for (const L of [1.7, 2.5, 3.4]) for (const side of [-1, 1]) {
      c.beginPath();
      for (let th = 0.18; th <= Math.PI - 0.18; th += 0.04) {
        const r = L * G.re * Math.sin(th) ** 2, sc = side < 0 ? 0.8 : 1.5;
        const x = G.ex + side * r * Math.sin(th) * sc, y = G.ey - r * Math.cos(th);
        th === 0.18 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    // hạt gió Mặt Trời
    for (const p of this.wind) {
      c.fillStyle = p.st === 'funnel' ? `rgba(150,255,170,${p.a})` : `rgba(255,214,150,${0.75 * p.a})`;
      c.fillRect(p.x - 1, p.y - 1, p.st === 'funnel' ? 2.6 : 2, p.st === 'funnel' ? 2.6 : 2);
    }
    // Trái Đất
    AL.drawEarth(c, G.ex, G.ey, G.re, performance.now() / 1000);
    // vành cực quang ở hai cực
    const dc = GROUPS[this.dom].rgb;
    c.globalCompositeOperation = 'lighter';
    [-1, 1].forEach((side, k) => {
      const a = 0.35 + 0.4 * this.flux + 0.5 * this.polar[k];
      const py = G.ey + side * G.re * 0.96;
      const gg = c.createRadialGradient(G.ex, py, 0, G.ex, py, G.re * 0.9);
      gg.addColorStop(0, AL.rgba(dc, a)); gg.addColorStop(1, AL.rgba(dc, 0));
      c.fillStyle = gg; c.fillRect(G.ex - G.re, py - G.re, G.re * 2, G.re * 2);
    });
    c.globalCompositeOperation = 'source-over';
    // khung phóng to vùng cực
    const bx = G.ex - G.re * 0.7, by = G.ey - G.re * 1.55, bw = G.re * 1.4, bh = G.re * 0.9;
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.strokeRect(bx, by, bw, bh);
    c.restore();
    if (this.wide) {
      const C = this.col;
      c.setLineDash([3, 4]); c.strokeStyle = 'rgba(255,255,255,.16)';
      c.beginPath(); c.moveTo(bx + bw, by); c.lineTo(C.x, C.y + 8); c.moveTo(bx + bw, by + bh); c.lineTo(C.x, C.y + C.h - 8); c.stroke();
      c.setLineDash([]);
    }
    // nhãn
    if (this.opt.labels) {
      const f = `500 11px ${BODY}`;
      AL.tag(c, 'Sun', I.x + 10, this.wide ? I.y + I.h - 22 : I.y + I.h - 14, { font: f, color: '#ffd59a' });
      AL.tag(c, 'solar wind →', I.x + Math.max(G.rs * 0.75, I.w * 0.2), G.cy - Math.min(I.h * 0.3, 90), { font: f, color: '#ffe0b8' });
      AL.tag(c, 'magnetosphere', G.ex - G.r0 * 0.4, G.ey + G.r0 * 1.1 + 6, { font: f, color: '#a9cbff', align: 'center' });
      AL.tag(c, 'Earth', G.ex + G.re + 6, G.ey, { font: f, color: '#cfe3ff' });
    }
    if (this.wide) { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(I.x + I.w - 1, 0, 1, I.h); }
    else { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(0, I.y + I.h - 1, I.w, 1); }
  };

  AU.drawSection = function (c, t) {
    const C = this.col, P = this.P, B = this.bright(), full = AL.store.state.mode === 'full';
    // nền khí quyển
    const sky = c.createLinearGradient(0, this.yAlt(0), 0, this.yAlt(AXIS_TOP));
    sky.addColorStop(0, '#0d1b3a'); sky.addColorStop(0.08, '#081229'); sky.addColorStop(0.25, '#040915'); sky.addColorStop(1, '#020307');
    c.fillStyle = sky; c.fillRect(C.x, C.y, C.w, C.h);
    this.stars.draw(c, P.x, P.y, P.w, (this.yAlt(110) - P.y), t, 0.35);

    // tầng khí quyển
    this.ltxt = [];
    if (this.opt.layers) {
      const L = [[0, 12, 'Troposphere'], [12, 50, 'Stratosphere'], [50, 85, 'Mesosphere'], [85, AXIS_TOP, 'Thermosphere']];
      c.font = `500 10.5px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      L.forEach(([a, b, name], k) => {
        const ya = this.yAlt(a), yb = this.yAlt(b);
        if (k) { c.setLineDash([2, 5]); c.strokeStyle = 'rgba(160,190,240,.16)'; c.beginPath(); c.moveTo(P.x, ya); c.lineTo(P.x + P.w, ya); c.stroke(); c.setLineDash([]); }
        this.ltxt.push([name + (k === 3 ? ' (> 85 km)' : ''), k === 3 ? this.yAlt(355) : (ya + yb) / 2]);
      });
      if (full) {
        // tránh đường đánh dấu đỉnh phát sáng
        const free = (km) => (Math.abs(km - this.hp) < 13 ? this.hp + (km >= this.hp ? 15 : -15) : km);
        this.ltxt.push(['N₂ dominates', this.yAlt(free(112))], ['O dominates', this.yAlt(free(270))]);
      }
    }
    // đường sức từ
    if (this.opt.field) {
      c.setLineDash([4, 6]); c.lineDashOffset = -t * 14; c.strokeStyle = 'rgba(140,190,255,.2)'; c.lineWidth = 1;
      for (let k = 0; k < 6; k++) {
        const x = P.x + P.w * (0.06 + k * 0.18);
        c.beginPath(); c.moveTo(x, this.yAlt(AMAX)); c.lineTo(x + P.w * 0.05, this.yAlt(AMIN)); c.stroke();
      }
      c.setLineDash([]); c.lineDashOffset = 0;
      if (this.opt.labels) {
        c.save(); c.translate(P.x + P.w * 0.6 + 6, this.yAlt(395)); c.rotate(Math.atan2(this.yAlt(AMIN) - this.yAlt(AMAX), P.w * 0.05));
        c.font = `500 10px ${BODY}`; c.fillStyle = 'rgba(160,200,255,.5)'; c.textAlign = 'left'; c.fillText('field lines', 0, -4); c.restore();
      }
    }

    // màn cực quang
    const yTop = this.yAlt(AMAX), yBot = this.yAlt(AMIN), sw = 3;
    c.save(); c.beginPath(); c.rect(P.x, P.y - 4, P.w, P.h + 4); c.clip();
    c.globalCompositeOperation = 'lighter';
    c.imageSmoothingEnabled = true;
    // lớp quầng mờ rộng
    for (let x = P.x; x < P.x + P.w; x += 12) {
      const u = (x - P.x) / P.w, edge = Math.min(1, u / 0.08, (1 - u) / 0.08);
      c.globalAlpha = Math.min(1, 0.2 * B * (0.7 + 0.3 * Math.sin(u * 7 + t * 0.4)) * edge);
      c.drawImage(this.prof, 0, 0, 1, N, x - 6, yTop - 8, 24, yBot - yTop + 16);
    }
    // các tia sáng dọc theo đường sức từ (nghiêng cùng độ dốc với đường sức)
    c.save();
    const sh = (P.w * 0.05) / (yBot - yTop);
    c.transform(1, 0, sh, 1, -sh * yBot, 0);
    this.curtain(c, t, { x0: P.x, w: P.w, img: this.prof, rows: N, y: yTop, h: yBot - yTop, B: 0.95 * B });
    c.restore();
    c.globalAlpha = 1; // lớp quầng ở trên để lại độ mờ của cột cuối
    // electron xoắn quanh đường sức từ khi lao xuống
    c.strokeStyle = 'rgba(205,232,255,.34)'; c.lineWidth = 1; c.beginPath();
    for (const p of this.rain) {
      for (let k = 0; k <= 7; k++) {
        const q = { u: p.u, h: Math.min(AMAX + 20, p.h + k * 3.2) }, x = this.rainX(q) + 2.6 * Math.sin(q.h * 0.42 + p.ph), y = this.yAlt(q.h);
        k ? c.lineTo(x, y) : c.moveTo(x, y);
      }
    }
    c.stroke();
    c.fillStyle = 'rgba(225,242,255,.9)';
    for (const p of this.rain) c.fillRect(this.rainX(p) + 2.6 * Math.sin(p.h * 0.42 + p.ph) - 1, this.yAlt(p.h) - 1, 2, 2);
    // nguyên tử, phân tử vừa bị va chạm
    for (const g of this.glows) {
      const f = 1 - g.t / 0.6, r = 3 + g.t * 13, hi = g.c.map((v) => Math.min(255, v + 90));
      const gr = c.createRadialGradient(g.x, g.y, 0, g.x, g.y, r);
      gr.addColorStop(0, AL.rgba(hi, f * 0.6)); gr.addColorStop(1, AL.rgba(g.c, 0));
      c.fillStyle = gr; c.fillRect(g.x - r, g.y - r, r * 2, r * 2);
      c.fillStyle = AL.rgba(hi.map((v) => (v + 255) / 2), f);
      for (const s of g.mol ? [-1, 1] : [0]) { c.beginPath(); c.arc(g.x + s * 1.9 * Math.cos(g.a), g.y + s * 1.9 * Math.sin(g.a), 1.6, 0, TAU); c.fill(); }
    }
    // photon bay ra từ chỗ va chạm, đúng màu của vạch
    c.lineWidth = 1.4;
    for (const p of this.photons) {
      const f = Math.min(1, p.t * 5, (1.3 - p.t) * 2.2), d = 6 + p.t * 85;
      c.strokeStyle = AL.rgba(p.c, 0.9 * f); c.beginPath();
      for (let k = 0; k <= 18; k++) { const e = Math.sin((k / 18) * Math.PI) * 3.2 * Math.sin(k * 1.15 - p.t * 22), x = p.x + p.dx * (d + k) - p.dy * e, y = p.y + p.dy * (d + k) + p.dx * e; k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    c.restore();

    // sao băng thỉnh thoảng cháy sáng ở khoảng 80–115 km
    const mt = t % 11, yG = this.yAlt(0);
    if (mt < 0.7) {
      const n = Math.floor(t / 11), x = P.x + P.w * (0.25 + 0.5 * Math.abs(Math.sin(n * 7.3))), a = Math.sin((mt / 0.7) * Math.PI), y0 = this.yAlt(115 - 35 * (mt / 0.7)), g = c.createLinearGradient(x + mt * 60, y0, x + mt * 60 - 34, y0 - 17);
      g.addColorStop(0, `rgba(255,250,230,${a})`); g.addColorStop(1, 'rgba(255,220,170,0)');
      c.strokeStyle = g; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + mt * 60, y0); c.lineTo(x + mt * 60 - 34, y0 - 17); c.stroke();
    }
    // mây ở tầng đối lưu, trôi chậm
    for (let k = 0; k < 5; k++) {
      const x = P.x + ((k * 0.23 * P.w + t * (2 + k * 0.4)) % (P.w + 80)) - 40, y = this.yAlt(3 + (k % 3) * 2);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(150,175,215,.2)'); g.addColorStop(1, 'rgba(150,175,215,0)');
      c.save(); c.beginPath(); c.rect(P.x, P.y, P.w, P.h); c.clip(); c.translate(x, y); c.scale(34 + k * 5, 4.5); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
    }

    // mặt đất: tuyết hắt lại màu cực quang, rặng thông và người ngắm trời
    const dc = GROUPS[this.dom].rgb, hz = c.createLinearGradient(0, yG - 46, 0, yG);
    hz.addColorStop(0, AL.rgba(dc, 0)); hz.addColorStop(1, AL.rgba(dc, 0.1 * B));
    c.fillStyle = hz; c.fillRect(C.x, yG - 46, C.w, 46);
    const sn = c.createLinearGradient(0, yG, 0, C.y + C.h), mix = (k) => AL.rgba([10 + dc[0] * k, 15 + dc[1] * k, 26 + dc[2] * k], 1);
    sn.addColorStop(0, mix(0.14 * B)); sn.addColorStop(1, mix(0.02));
    c.fillStyle = sn; c.fillRect(C.x, yG, C.w, C.y + C.h - yG);
    c.fillStyle = 'rgba(150,180,220,.3)'; c.fillRect(C.x, yG, C.w, 1);
    const rr = AL.rng(9); c.fillStyle = '#04070c';
    for (let x = P.x + 128; x < C.x + C.w - 6; x += 5 + rr() * 13) { const th = 5 + rr() * 9; c.beginPath(); c.moveTo(x, yG - th + 2); c.lineTo(x - th * 0.32, yG + 3); c.lineTo(x + th * 0.32, yG + 3); c.fill(); }
    const mx = P.x + 116; c.fillStyle = '#c9d6ea'; c.beginPath(); c.arc(mx, yG - 7, 1.8, 0, TAU); c.fill(); c.fillRect(mx - 1.3, yG - 5, 2.6, 7);
    c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(200,212,232,.75)'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('Ground · polar region', P.x + 8, yG + 16);
    this.layerText(c, full);

    // trục độ cao
    c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(P.x - 0.5, P.y); c.lineTo(P.x - 0.5, yG); c.stroke();
    c.font = `500 10.5px ${MONO}`; c.textAlign = 'right';
    for (let km = 0; km <= 400; km += 50) {
      const y = this.yAlt(km);
      if (Math.abs(y - this.yAlt(this.hp)) < 9) continue;
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(P.x - 5, y, 5, 1);
      c.fillStyle = 'rgba(190,200,215,.65)'; c.fillText(km, P.x - 9, y);
    }
    c.fillStyle = 'rgba(190,200,215,.5)'; c.fillText('km', P.x - 9, P.y - 10);
    // đỉnh phát sáng (màu cam, liên kết với thanh trượt)
    const yp = this.yAlt(this.hp);
    c.fillStyle = ORANGE;
    c.beginPath(); c.moveTo(P.x - 1, yp); c.lineTo(P.x - 9, yp - 5); c.lineTo(P.x - 9, yp + 5); c.fill();
    c.font = `700 10.5px ${MONO}`; c.fillText(Math.round(this.hp), P.x - 12, yp);
    c.setLineDash([2, 4]); c.strokeStyle = 'rgba(255,138,43,.35)';
    c.beginPath(); c.moveTo(P.x, yp); c.lineTo(P.x + P.w, yp); c.stroke(); c.setLineDash([]);

    // mốc tham chiếu
    if (this.opt.labels) {
      const ix = P.x + P.w * (this.wide ? 0.78 + 0.16 * Math.sin(t * 0.09) : 0.45 + 0.1 * Math.sin(t * 0.09)), iy = this.yAlt(408);
      c.fillStyle = 'rgba(220,230,245,.85)'; c.fillRect(ix - 3, iy - 2, 6, 4);
      c.fillStyle = 'rgba(120,170,255,.8)'; c.fillRect(ix - 14, iy - 1.5, 9, 3); c.fillRect(ix + 5, iy - 1.5, 9, 3);
      c.font = `500 10px ${BODY}`; c.textAlign = 'left'; c.fillStyle = 'rgba(200,210,225,.6)'; c.fillText('ISS ~ 410 km', ix + 18, iy);
      const pr = Math.max(20, P.w - (this.wide ? 90 : 200)), px = P.x + 96 + ((t * 7) % pr), py = this.yAlt(11);
      c.fillStyle = 'rgba(200,210,225,.65)';
      c.beginPath(); c.moveTo(px + 9, py); c.lineTo(px - 7, py - 3); c.lineTo(px - 7, py + 3); c.fill();
      c.fillText('airliner ~ 10 km', px + 14, py);
      this.drawLabels(c, (km) => this.yAlt(km), this.wide ? P.x + P.w + 14 : P.x + P.w - 6, !this.wide);
    }
  };

  AU.layerText = function (c, full) {
    c.save(); c.font = `500 10.5px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(3,6,12,.75)'; c.fillStyle = 'rgba(190,208,238,.85)';
    for (const [s, y] of this.ltxt) { c.strokeText(s, this.P.x + 8, y); c.fillText(s, this.P.x + 8, y); }
    c.restore();
  };

  AU.drawLabels = function (c, yFor, x, inside) {
    const gs = this.groups, M = this.M, items = [];
    for (const gk in gs) {
      const g = gs[gk], s = g.peak / M;
      if (s < 0.07) continue;
      items.push({ gk, y: yFor(g.alt), alt: g.alt, s });
    }
    items.sort((a, b) => a.y - b.y);
    for (let i = 1; i < items.length; i++) if (items[i].y - items[i - 1].y < 40) items[i].y = items[i - 1].y + 40;
    for (const it of items) {
      const G = GROUPS[it.gk], col = AL.rgba(G.rgb, 0.95), a = clamp(0.4 + it.s, 0.5, 1);
      c.globalAlpha = a;
      if (!inside) {
        c.strokeStyle = AL.rgba(G.rgb, 0.45); c.lineWidth = 1;
        c.beginPath(); c.moveTo(x - 12, yFor(it.alt)); c.lineTo(x - 2, it.y); c.stroke();
      }
      const al = inside ? 'right' : 'left';
      AL.tag(c, `${G.label}`, x, it.y - 10, { color: col, font: `700 11.5px ${MONO}`, align: al, border: AL.rgba(G.rgb, 0.25) });
      AL.tag(c, `${G.name} · ≈ ${Math.round(it.alt)} km`, x, it.y + 11, { color: '#dfe6f0', font: `500 11px ${BODY}`, align: al });
      c.globalAlpha = 1;
    }
  };

  AU.drawGround = function (c, t) {
    const C = this.col, { yT, yH } = this.gGeom(), B = this.bright();
    if (!this.ground) this.buildGround();
    const sky = c.createLinearGradient(0, C.y, 0, yH);
    sky.addColorStop(0, '#020307'); sky.addColorStop(0.75, '#06102a'); sky.addColorStop(1, '#0f1d40');
    c.fillStyle = sky; c.fillRect(C.x, C.y, C.w, yH - C.y);
    this.stars.draw(c, C.x, C.y, C.w, yH - C.y, t, 0.85);
    c.save(); c.beginPath(); c.rect(C.x, C.y, C.w, yH - C.y); c.clip();
    c.globalCompositeOperation = 'lighter';
    const rows = this.ground.rows, arc = (u, x, L) => 34 * (2 * u - 1) ** 2 + 9 * Math.sin(x * 0.006 + t * 0.25 + L.p) + 14 * (L.k - 1);
    this.curtain(c, t, { x0: C.x - C.w * 0.06, w: C.w * 1.12, img: this.gcv, rows, y: yT, h: rows, B: 0.8 * B, dy: arc });
    // ánh phản chiếu nhẹ phía chân trời
    const dc = GROUPS[this.dom].rgb, hg = c.createLinearGradient(0, yH - 70, 0, yH);
    hg.addColorStop(0, AL.rgba(dc, 0)); hg.addColorStop(1, AL.rgba(dc, 0.12 * B));
    c.fillStyle = hg; c.fillRect(C.x, yH - 70, C.w, 70);
    c.globalCompositeOperation = 'source-over';
    c.restore();
    // núi và rừng thông
    const r = AL.rng(5);
    c.fillStyle = '#03050a';
    c.beginPath(); c.moveTo(C.x, yH);
    for (let x = C.x; x <= C.x + C.w + 20; x += 20) c.lineTo(x, yH - 10 - 26 * (0.5 + 0.5 * Math.sin(x * 0.011)) * (0.6 + 0.4 * Math.sin(x * 0.0043 + 1)));
    c.lineTo(C.x + C.w, C.y + C.h); c.lineTo(C.x, C.y + C.h); c.fill();
    for (let x = C.x + 4; x < C.x + C.w; x += 7 + r() * 9) {
      const th = 10 + r() * 22, y = yH + 4 + r() * 6;
      c.beginPath(); c.moveTo(x, y - th); c.lineTo(x - th * 0.28, y); c.lineTo(x + th * 0.28, y); c.fill();
    }
    c.fillRect(C.x, yH + 8, C.w, C.y + C.h - yH - 8);
    // mặt hồ phản chiếu màn cực quang (lật ngược, mờ và gợn sóng)
    const lk = yH + 9, lh = C.y + C.h - lk;
    c.save(); c.beginPath(); c.rect(C.x, lk, C.w, lh); c.clip();
    c.fillStyle = '#050b18'; c.fillRect(C.x, lk, C.w, lh);
    c.globalCompositeOperation = 'lighter';
    c.translate(0, lk); c.scale(1, -0.42); // sau phép lật, y âm là phía dưới mặt hồ
    this.curtain(c, t, { x0: C.x - C.w * 0.06, w: C.w * 1.12, img: this.gcv, rows, y: -rows, h: rows, B: 0.3 * B, dy: (u, x, L) => arc(u, x, L) + 10 * Math.sin(x * 0.09 + t * 1.7) });
    c.restore();
    c.fillStyle = 'rgba(3,6,12,.55)';
    for (let k = 0; k < 9; k++) { const y = lk + (lh * (k + 0.5 + 0.25 * Math.sin(t * 0.9 + k * 1.7))) / 9; c.fillRect(C.x, y, C.w, 1 + k * 0.22); }
    c.fillStyle = 'rgba(160,190,230,.22)'; c.fillRect(C.x, lk, C.w, 1);
    c.font = `500 11px ${BODY}`; c.fillStyle = 'rgba(170,185,210,.55)'; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('Looking poleward · auroral curtain ~ 300 km away', C.x + 14, C.y + C.h - 14);
    if (this.opt.labels) this.drawLabels(c, (km) => this.gY(km), C.x + C.w - 14, true);
  };

  // ---------- Tương tác ----------
  AU.pointer = function (type, x, y) {
    if (this.mode === 'live') { if (type === 'move') AL.app.cursor('default'); return; }
    const inCol = x >= this.col.x && y >= this.col.y;
    let km = -1;
    if (inCol) km = this.view === 'section' ? (x >= this.P.x && x <= this.P.x + this.P.w ? this.altY(y) : -1) : this.gAlt(y);
    if (type === 'move') AL.app.cursor(km >= AMIN && km <= AMAX ? 'pointer' : 'default');
    if (type !== 'down' || km < 0) return;
    if (km < AMIN || km > AMAX) { AL.app.hint(`At ${Math.max(0, Math.round(km))} km there is almost no aurora`); return; }
    const L = this.lineAt(km);
    if (!L) { AL.app.hint(`At ${Math.round(km)} km there is almost no glow at this energy`); return; }
    const info = D.line(L.id);
    AL.store.set({ el: info.sp, line: L.id });
  };

  AU.spectrum = function () {
    if (this.mode === 'live') return { lines: [], refs: [], empty: 'This mode uses remote measurements; there is no spectrum' };
    const B = 0.35 + 0.65 * this.flux;
    return {
      lines: LINES.map((L, k) => ({ id: L.id, nm: D.line(L.id).nm, I: this.tot[k] * B })),
      refs: AL.store.state.mode === 'full' ? LINES.map((L) => ({ id: L.id, nm: D.line(L.id).nm })) : [],
      empty: '',
    };
  };

  // Cường độ trên thanh trượt ứng thẳng với Kp 0–9. Tên gọi theo thang của NOAA: bão từ bắt đầu từ Kp 5 (G1), mạnh từ Kp 7 (G3)
  AU.kp = function () { return Math.round(9 * this.flux); };
  AU.windName = function (kp = 9 * this.flux) { const k = Math.round(kp); return k < 3 ? 'quiet' : k < 5 ? 'unsettled' : k < 7 ? 'geomagnetic storm' : 'strong storm'; };

  AU.status = function () {
    if (this.mode === 'live') { this.statusLive(); return; }
    const G = GROUPS[this.dom], sel = AL.store.state.line, info = sel && D.line(sel);
    const peak = `Peak ≈ ${Math.round(this.hp)} km · main colour: <b style="color:${AL.rgba(G.rgb, 1)}">${G.name}</b>`;
    if (info && info.aurora) AL.app.status(AL.app.readout(sel, `${(D.sp(info.sp) || {}).sym} · ${info.alt}`), peak);
    else AL.app.status(`Peak glow ≈ <span class="rk">${Math.round(this.hp)} km</span> · <span style="color:${AL.rgba(G.rgb, 1)}">${G.label}</span><span class="rs">E ≈ ${fmt(this.E, this.E < 1 ? 2 : 1)} keV · Kp ≈ ${this.kp()}</span>`,
      'Drag the energy slider · click a glowing band to see its line');
  };

  AU.explainHTML = function () {
    if (this.mode === 'live') return this.explainLive();
    const T = AL.term, d = this.dom;
    const p = {
      red: `Low-energy electrons only reach the very high layers (above 200 km), where the air is extremely thin. Here O atoms in the ${T('metastable state', 'meta')} ¹D have time to “wait” more than two minutes and emit the <b style="color:#ff6b6b">red 630 nm</b> line without being interrupted by a collision.`,
      green: `The electrons stop at about 100–150 km. Here O emits the <b style="color:#7dff8a">green 557.7 nm</b> line, the most familiar auroral colour. The red line is almost ${T('quenched', 'quench')}: the air at this height is dense enough for collisions to “steal” the energy before the atom can shine.`,
      violet: `Very energetic electrons go down to about 90–100 km, where N₂ dominates. The N₂⁺ ion emits <b style="color:#a993ff">violet-blue 391.4 / 427.8 nm</b> light, while neutral N₂ adds a pinkish-red band, giving bright auroral curtains their pink-violet lower edge.`,
    }[d];
    const more = AL.store.state.mode === 'full'
      ? `<p class="muted">The ${T('solar wind', 'solarwind')} does not plunge straight into the sky. It “charges” the ${T('magnetosphere', 'magnetosphere')}; that energy accelerates electrons already in the magnetosphere, which then slide along ${T('field lines', 'fieldline')} into the ${T('thermosphere', 'thermosphere')} above both polar regions.</p>` : '';
    return `<p>${p}</p>${more}<div class="formula">electron energy ↑ <span>→ band moves lower and changes colour</span></div><p class="src">Sources: Slanger &amp; Copeland (2003); Solomon et al. (1988); Fang et al. (2010)</p>`;
  };
  AU.updateExplain = function () { if (this.explainEl) this.explainEl.innerHTML = this.explainHTML(); };

  AU.panel = function () {
    if (this.mode === 'live') return this.panelLive();
    const ui = AL.ui, full = AL.store.state.mode === 'full', T = AL.term;
    const hTxt = () => `Particles stop and glow brightest at ≈ <b>${Math.round(this.hp)} km</b>`;
    const kTxt = () => `Kp ≈ ${this.kp()} · ${this.windName()}`;
    const eS = ui.slider({ value: this.s, label: 'Energy of each electron', valueText: this.eTxt(), ends: ['low · 0.1 keV', '30 keV · high'],
      onInput: (v) => { this.setE(v); this.afterChange(eS); } });
    const hNote = full ? ui.note(hTxt()) : null; // Cơ bản: độ cao đỉnh đã hiện trên hình và thanh trạng thái
    this.eSliders = [eS]; this.hNote = hNote && (() => (hNote.innerHTML = hTxt()));
    const fS = ui.slider({ value: this.flux * 100, label: 'Strength', valueText: kTxt(), ends: ['quiet', 'geomagnetic storm'],
      onInput: (v) => { this.flux = v / 100; fS.setValue(kTxt()); this.afterChange(); } });
    const exp = ui.explain('Why this colour?', this.explainHTML(), 'quench');
    this.explainEl = exp.body;
    const chart = full ? this.chartEl() : null;
    return [
      this.modePick(),
      ui.step(1, 'Electron energy', null, eS, hNote),
      ui.step(2, 'Solar activity', null, fS, full ? ui.note(`Strong solar wind → the magnetosphere is pressed closer to Earth and gains more energy → more electrons pour down, the aurora brightens and the ${T('Kp index', 'kp')} rises.`) : null),
      ui.step(3, 'Show on the simulation', null,
        ui.seg([['section', 'Atmosphere section'], ['ground', 'From the ground']], this.view, (v) => { this.view = v; this.ground = null; this.status(); }),
        ui.check('Atmospheric layers', this.opt.layers, (v) => (this.opt.layers = v)),
        ui.check('Field lines', this.opt.field, (v) => (this.opt.field = v)),
        ui.check('Labels', this.opt.labels, (v) => (this.opt.labels = v))),
      exp,
      full ? ui.block('Emission strength by altitude', chart) : null,
      full ? ui.block('Auroral line table', this.table(), ui.note('Altitudes are typical values; they vary with the electron energy spectrum and upper-atmosphere density. Sources: NIST ASD; Slanger &amp; Copeland (2003); Lofthus &amp; Krupenie (1977).')) : null,
    ];
  };

  AU.eTxt = function () { return `${fmt(this.E, this.E < 1 ? 2 : 1)} keV`; };
  AU.afterChange = function () {
    for (const s of (this.eSliders || []).concat(this.peekSlider || [])) if (s.isConnected) s.sync(this.s, this.eTxt());
    if (this.hNote) this.hNote();
    this.status(); this.updateExplain(); this.drawChart();
    AL.app.accent(); AL.app.renderChallenge();
  };

  AU.table = function () {
    const rows = [
      ['O-557.7', 'O ¹S → ¹D', '≈ 100–150 km', '≈ 0.75 s'],
      ['O-630.0', 'O ¹D → ³P', '> 200 km', '≈ 134 s'],
      ['N2p-427.8', 'N₂⁺ B → X', '≈ 90–110 km', '≈ 60 ns'],
      ['N2p-391.4', 'N₂⁺ B → X', '≈ 90–110 km', '≈ 60 ns'],
    ].map(([id, tr, alt, tau]) => {
      const nm = D.line(id).nm;
      return { key: id, cells: [`<span class="sw" style="background:${AL.nmCSS(nm)}"></span>${fmt(nm, 1)} nm`, tr, alt, tau], click: () => AL.store.set({ el: D.line(id).sp, line: AL.store.state.line === id ? null : id }) };
    });
    return AL.ui.table(['Line', 'Transition', 'Altitude', 'τ'], rows, AL.store.state.line);
  };

  AU.chartEl = function () {
    const cv = AL.h('canvas', { class: 'mini-chart', 'aria-label': 'Plot of emission strength against altitude' });
    this.chartCv = cv;
    requestAnimationFrame(() => this.drawChart());
    return cv;
  };
  AU.drawChart = function () {
    const cv = this.chartCv; if (!cv || !cv.isConnected) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L = 34, R = 8, T = 8, Bm = 18, pw = w - L - R, ph = h - T - Bm;
    c.clearRect(0, 0, w, h);
    c.font = `500 10px ${MONO}`; c.fillStyle = 'rgba(190,200,215,.6)'; c.textAlign = 'right'; c.textBaseline = 'middle';
    for (let km = 100; km <= 400; km += 100) {
      const y = T + ph - ((km - AMIN) / (AMAX - AMIN)) * ph;
      c.fillText(km, L - 6, y); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(L, y, pw, 1); c.fillStyle = 'rgba(190,200,215,.6)';
    }
    c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText('km', 2, 0);
    c.textAlign = 'right'; c.fillText('intensity →', w - R, h - 13);
    const curves = {};
    for (const gk in GROUPS) curves[gk] = new Float32Array(N);
    LINES.forEach((Ln, k) => { for (let i = 0; i < N; i++) curves[Ln.g][i] += this.em[k][i] * Ln.eye; });
    const M = this.M;
    for (const gk of ['red', 'green', 'violet']) {
      const cu = curves[gk], col = GROUPS[gk].rgb;
      c.beginPath(); c.moveTo(L, T + ph);
      for (let i = 0; i < N; i++) c.lineTo(L + (cu[i] / M) * pw, T + ph - (i / (N - 1)) * ph);
      c.lineTo(L, T); c.closePath();
      c.fillStyle = AL.rgba(col, 0.16); c.fill();
      c.beginPath();
      for (let i = 0; i < N; i++) { const x = L + (cu[i] / M) * pw, y = T + ph - (i / (N - 1)) * ph; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.strokeStyle = AL.rgba(col, 0.95); c.lineWidth = 1.6; c.stroke();
    }
    const yp = T + ph - ((this.hp - AMIN) / (AMAX - AMIN)) * ph;
    c.setLineDash([2, 3]); c.strokeStyle = 'rgba(255,138,43,.6)'; c.beginPath(); c.moveTo(L, yp); c.lineTo(L + pw, yp); c.stroke(); c.setLineDash([]);
  };

  // ---------- Thử thách ----------
  AU.checkChallenge = function () {
    if (!this.wonA && this.dom === 'red') { this.wonA = true; AL.app && AL.app.win('Spot on! Low-energy particles stop high up, where oxygen emits the 630 nm red line.'); }
    else if (this.wonA && !this.wonB && this.hp < 100) { this.wonB = true; AL.app && AL.app.win('Excellent! The band is below 100 km, where N₂⁺ glows violet-blue.'); }
  };
  AU.challenge = function () {
    const act = this.mode === 'live' ? { label: 'To the experiment', fn: () => this.setMode('lab') } : null;
    if (!this.wonA) return { text: 'Turn the aurora red', prog: null, done: false, action: act };
    if (!this.wonB) return { text: 'Bring the band below 100 km', prog: '1/2', done: false, action: act };
    return { text: 'Both aurora challenges completed', prog: '2/2', done: true };
  };

  AU.onState = function (s, ch) { if (ch.line || ch.el) this.status(); return ch.mode || ch.line; };
  // ---------- Khung 3D: Mặt Trời · gió Mặt Trời · từ quyển (tải three.js khi cần) ----------
  AU.ui3d = function () {
    const wrap = document.getElementById('canvas-wrap');
    if (!this.b3d) {
      this.b3d = AL.h('div', { class: 'se3d-ctl' },
        AL.h('button', { type: 'button', class: 'se3d-btn', onclick: () => this.toggle3d() }, '🌐 View in 3D'),
        AL.h('button', { type: 'button', class: 'se3d-btn se3d-big', hidden: true, onclick: () => { this.big3d = !this.big3d; this.place3d(); } }, '⤢ Enlarge'));
      wrap.append(this.b3d);
    }
    this.b3d.hidden = false; this.place3d();
  };
  AU.place3d = function () {
    if (!this.b3d || !this.inset) return;
    const I = this.big3d ? { x: 0, y: 0, w: this.W, h: this.H } : this.inset;
    Object.assign(this.b3d.style, { left: (I.x + I.w - 8) + 'px', top: (I.y + (this.wide && !this.big3d ? 78 : 8)) + 'px' });
    const [b1, b2] = this.b3d.children;
    b1.textContent = this.on3d ? '✕ Close 3D' : '🌐 View in 3D';
    b2.hidden = !this.on3d; b2.textContent = this.big3d ? '⤡ Shrink' : '⤢ Enlarge';
    if (this.se3d) this.se3d.place(I);
  };
  AU.toggle3d = async function () {
    this.on3d = !this.on3d;
    if (this.on3d && !this.se3d) {
      try {
        const mod = await import(new URL('js/sunearth3d.js', document.baseURI).href);
        this.se3d = mod.create(document.getElementById('canvas-wrap'), () => ({ flux: this.flux, rgb: GROUPS[this.dom || 'green'].rgb, E: this.E, live: this.mode === 'live' ? { id: this.ovId || 0, ov: this.lv.ov, sun: this.subsolar() } : null }));
      } catch (e) { this.on3d = false; AL.app.say('Your browser does not support 3D (WebGL).'); }
    }
    if (!this.on3d) this.big3d = false;
    if (this.se3d) this.se3d.show(this.on3d);
    this.place3d();
    if (this.on3d && this.mode === 'live') AL.app.say('The Earth is at its true place in orbit and at the true time of day for this moment. Drag to rotate; press “Enlarge” for a clear view of the auroral oval.');
    else if (this.on3d) AL.app.say('This is the Sun, the solar wind and the magnetosphere in 3D. Drag to look around, and raise “Solar activity” to see the magnetosphere squeezed and the auroral oval expand!');
  };
  AU.enter = function () { this.status(); this.ui3d(); if (this.se3d && this.on3d) this.se3d.show(true); };
  AU.leave = function () { if (this.b3d) this.b3d.hidden = true; if (this.se3d) this.se3d.show(false); };
  AU.primary = function () { if (this.mode === 'live') { this.loadLive(); return; } this.view = this.view === 'section' ? 'ground' : 'section'; this.ground = null; AL.app.refreshPanel(); this.status(); };
  AU.accent = function () {
    const sel = AL.store.state.line, info = sel && D.line(sel);
    if (info && info.aurora) return GROUPS[LINES.find((l) => l.id === sel).g].rgb;
    return GROUPS[this.dom].rgb;
  };
  AU.reset = function () {
    this.mode = 'lab'; this.view = 'section'; this.opt = { layers: true, field: true, labels: true }; this.flux = this.labFlux = 0.45; this.hemi = 'N'; this.map = null;
    this.wonA = false; this.wonB = false; this.setE(60); this.layout();
  };
  AU.peek = function () {
    const ui = AL.ui;
    if (this.mode === 'live') return [ui.primary(this.lv.saved ? 'Reload NOAA data' : 'Load NOAA data', () => this.loadLive())];
    const s = ui.slider({ value: this.s, label: 'Electron energy', valueText: this.eTxt(),
      onInput: (v) => { this.setE(v); this.afterChange(); } });
    s.classList.add('compact');
    this.peekSlider = s;
    return [s];
  };
})();
