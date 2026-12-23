// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 4: ĐỌC PHỔ SAO
 * Câu hỏi: Ánh sáng của một ngôi sao cho ta biết gì về nó?
 * Chọn loại sao → mắt chỉ thấy một chấm màu → tách ánh sáng qua kính phân quang → phổ liên tục của bề mặt
 * nóng (gần như vật đen) bị cắt bởi các vạch tối do khí lạnh hơn bên ngoài hấp thụ. Bộ vạch và màu nền cho
 * biết nhiệt độ (loại quang phổ). Kéo vận tốc xuyên tâm: mọi vạch của sao dịch Δλ = λ·v/c về phía đỏ (lùi xa)
 * hoặc phía xanh (tiến lại), còn vạch O₂ của khí quyển Trái Đất thì đứng yên.
 *
 * Trung thực về tỉ lệ: ở vận tốc thật của sao (vài trăm km/s trở xuống), độ dịch chỉ vài phần mười nm, nhỏ hơn
 * một điểm ảnh trên thanh phổ 380–780 nm. Vì vậy có thêm "ô phóng to" quanh một vạch. Độ sâu vạch là xu hướng
 * định tính (xem data.js); bề rộng vạch trong ô phóng to và sóng ánh sáng quanh sao là minh họa. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, { fmt, clamp, lerp, ease } = AL;
  const ORDER = D.STAR_ORDER;
  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  const BODY = '"Be Vietnam Pro", system-ui, sans-serif';
  const DISP = '"Chakra Petch", system-ui, sans-serif';
  const C_KMS = 299792.458;
  const VMAX = 300;
  const BY_ID = new Map(D.starLines.map((l) => [l.id, l]));

  // ---------- Vật đen ----------
  const C2 = 1.4388e7; // hc/k theo nm·K
  const planck = (nm, T) => 1 / (nm ** 5 * (Math.exp(C2 / (nm * T)) - 1));
  // Hàm so màu CIE 1931 (2°), xấp xỉ nhiều Gauss của Wyman, Sloan & Shirley (2013)
  const gs = (x, m, a, b) => { const t = (x - m) / (x < m ? a : b); return Math.exp(-0.5 * t * t); };
  const cmf = (l) => [
    1.056 * gs(l, 599.8, 37.9, 31.0) + 0.362 * gs(l, 442.0, 16.0, 26.7) - 0.065 * gs(l, 501.1, 20.4, 26.2),
    0.821 * gs(l, 568.8, 46.9, 40.5) + 0.286 * gs(l, 530.9, 16.3, 31.1),
    1.217 * gs(l, 437.0, 11.8, 36.0) + 0.681 * gs(l, 459.0, 26.0, 13.8),
  ];
  // Màu mắt thấy của vật đen ở nhiệt độ T (sRGB, độ sáng chuẩn hóa)
  const bbCache = new Map();
  const bbRGB = (T) => {
    const key = Math.round(T / 25);
    if (bbCache.has(key)) return bbCache.get(key);
    let X = 0, Y = 0, Z = 0;
    for (let l = 380; l <= 780; l += 5) { const p = planck(l, T), c = cmf(l); X += p * c[0]; Y += p * c[1]; Z += p * c[2]; }
    const lin = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((v) => Math.max(0, v));
    const m = Math.max(...lin);
    const rgb = lin.map((v) => { v /= m; return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); });
    bbCache.set(key, rgb);
    return rgb;
  };
  const hex = (rgb) => '#' + rgb.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  // 5772 → "5 772" (khoảng trắng hẹp không ngắt dòng)
  const kfmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const at = (arr, f) => { if (!Array.isArray(arr)) return arr; const i = Math.floor(f), t = f - i; return lerp(arr[i], arr[Math.min(i + 1, arr.length - 1)], t); };

  // Bề rộng vạch nguyên tử (FWHM, nm) theo loại sao: hydrogen rộng nhất ở sao A, Ca II H-K rộng ở sao G-K
  const FW_H = [0.6, 1.6, 2.6, 1.4, 0.8, 0.5, 0.4];
  const FW_CA = [0.5, 0.5, 0.8, 1.2, 1.8, 1.8, 1.4];
  const fwOf = (l, f) => (l.sp === 'H' ? at(FW_H, f) : l.sp === 'CaII' ? at(FW_CA, f) : l.sp === 'Na' ? lerp(0.35, 0.6, clamp(f - 4, 0, 2) / 2) : 0.35);
  // Hình dạng vạch: Gauss cho vạch nguyên tử; dải TiO, O₂ có mép sắc phía xanh rồi nhạt dần về phía đỏ
  const prof = (l, dx, fw) => {
    if (l.w && l.sp !== 'CH') {
      if (dx < -1.2) return 0;
      if (dx < 0) return Math.exp(-((dx / 0.35) ** 2));
      return dx > l.w * 3 ? 0 : Math.exp(-dx / (l.w * 0.45));
    }
    const W = Math.max(l.w || 0, fw);
    return Math.abs(dx) > W * 2.5 ? 0 : Math.exp(-2.7726 * (dx / W) ** 2);
  };

  const HINTS = [
    [['sO', 'sB'], 'O-type stars have ionized helium lines (He II 468.6 nm); B-type stars only have neutral helium (He I 447.1 nm).'],
    [['sB', 'sA'], 'Compare the He I 447.1 nm line with the Mg II 448.1 nm line right next to it: B-type stars have the stronger He I, while A-type stars have almost no He I and the strongest hydrogen.'],
    [['sA', 'sF'], 'A-type stars have the strongest hydrogen lines. In F-type stars hydrogen weakens while Ca II H and K (393–397 nm) grow noticeably.'],
    [['sF', 'sG'], 'G-type stars have very strong Ca II H and K, the G band (430.8 nm) and many metal lines; in F-type stars hydrogen is still strong.'],
    [['sG', 'sK'], 'K-type stars have very weak hydrogen and a much stronger Ca I 422.7 nm line than G-type stars. The star is also more orange.'],
    [['sK', 'sM'], 'M-type stars have broad TiO bands with a sharp blue edge (clearest at 705.4 and 615.9 nm); K-type stars barely show them.'],
  ];

  const S = (AL.SimStar = {
    id: 'star',
    mode: 'one', // chế độ phụ đăng ký trong AL.StarModes: bin (sim-binary.js) · exo (sim-exo.js); hub và rot thuộc AL.SimGal (sim-gal.js)
    seen: {},
    cur: 'sG', ci: 4, ciF: 4, v: 0, vD: 0,
    split: false, p: 0, earthA: 1,
    opt: { planck: true, earth: true, waves: true, names: true },
    waves: [], waveT: 0, myst: null, lastMyst: null, score: 0, won: false, refHover: null,
    W: 0, H: 0, stars: new AL.Stars(120, 41),
  });
  // Mỗi chế độ phụ là một bộ hàm gọi với this = AL.SimStar: question, intro, quiz, layout, update, draw, primary,
  // pointer, spectrum, status, explain, panel, challenge, show (bật/tắt khung riêng), enter, accent, reset, peek
  const MODES = (AL.StarModes = AL.StarModes || {});
  S.M = function () { return this.mode === 'one' ? null : MODES[this.mode]; };
  Object.defineProperty(S, 'bin', { get() { return this.mode === 'bin'; } });
  Object.defineProperty(S, 'question', {
    get() { const m = this.M(); return m ? m.question : 'What does a star’s light tell us about it?'; },
  });
  S.quizKey = function () { const m = this.M(); return m ? m.quiz : 'star'; };
  // dùng chung với sim-binary.js
  S._h = { planck, bbRGB, hex, kfmt, at, prof, fwOf, BY_ID, C_KMS, MONO, BODY, DISP };

  S.init = function () {
    for (const id of ORDER) D.stars[id].color = hex(bbRGB(D.stars[id].T));
  };

  // ---------- Bố cục ----------
  S.resize = function (w, h) { this.W = w; this.H = h; this.layout(); this.waves = []; };
  S.layout = function () {
    const w = this.W, h = this.H, wide = (this.wide = w >= h * 1.1);
    if (wide) {
      // màn hình bắt đầu dưới ô câu hỏi ở góc trên bên trái (ô này cao 1–2 dòng tùy độ rộng)
      const q = document.querySelector('.stage-q'), qb = q && q.offsetHeight ? q.offsetTop + q.offsetHeight + 10 : 78;
      const y0 = Math.max(h * 0.05, qb), avail = h - y0 - 16, zh = clamp(avail * 0.28, 66, 120);
      this.scr = { x0: w * 0.44, x1: w * 0.975, y0, y1: y0 + avail - zh - 12 };
      this.zoom = { x0: w * 0.44, x1: w * 0.975, y0: this.scr.y1 + 12, y1: y0 + avail };
      this.sx = w * 0.15; this.sy = h * 0.52; this.gx = w * 0.33;
    } else {
      const y0 = Math.max(h * 0.15, 104);
      this.scr = { x0: w * 0.03, x1: w * 0.97, y0, y1: y0 + h * 0.34 };
      const zy = this.scr.y1 + 10;
      this.zoom = { x0: w * 0.03, x1: w * 0.97, y0: zy, y1: zy + clamp(h * 0.17, 72, 118) };
      this.sx = w * 0.16; this.sy = this.zoom.y1 + (h - this.zoom.y1) * 0.42; this.gx = w * 0.5;
    }
    this.R = clamp(Math.min(w, h) * (wide ? 0.075 : 0.05), 16, 54);
    const m = this.M(); if (m) m.layout.call(this);
  };

  // ---------- Thông số đang hiển thị (nội suy khi đổi loại sao) ----------
  S.cls = function () { return D.stars[this.cur]; };
  S.T = function () {
    const f = this.ciF, i = Math.floor(f), t = f - i, a = D.stars[ORDER[i]].T, b = D.stars[ORDER[Math.min(i + 1, 6)]].T;
    return Math.exp(lerp(Math.log(a), Math.log(b), t));
  };
  S.depth = function (l) { return l.tell ? l.k * this.earthA : at(l.k, this.ciF); };
  S.obs = function (l, v = this.vD) { return l.tell ? l.nm : l.nm * (1 + v / C_KMS); };
  // Các vạch đang có mặt: {l, d (độ sâu), x (bước sóng quan sát), fw}
  S.active = function () {
    const out = [];
    for (const l of D.starLines) {
      const d = this.depth(l);
      if (d > 0.004) out.push({ l, d, x: this.obs(l), fw: fwOf(l, this.ciF) });
    }
    return out;
  };
  // Độ sáng tương đối tại bước sóng nm (phổ liên tục chuẩn hóa × hấp thụ); norm: giá trị cực đại 380–780 nm
  S.contNorm = function (T) {
    const lm = 2.8978e6 / T, nm = clamp(lm, 380, 780);
    return planck(nm, T);
  };
  // minFw: bề rộng tối thiểu khi vẽ (nm), cỡ 2 điểm ảnh, như độ phân giải của một kính phân quang nhỏ;
  // không có nó vạch hẹp hơn một điểm ảnh sẽ lúc hiện lúc mất tùy vị trí lấy mẫu
  S.fluxFn = function (minFw = 0) {
    const T = this.T(), n = this.contNorm(T), act = this.active();
    if (minFw) for (const a of act) a.fw = Math.max(a.fw, minFw);
    const cont = (nm) => planck(nm, T) / n;
    const fn = (nm) => {
      let f = cont(nm);
      for (const a of act) { const pr = prof(a.l, nm - a.x, a.fw); if (pr > 0) f *= 1 - 0.92 * a.d * pr; }
      return f;
    };
    fn.cont = cont; fn.T = T; fn.act = act;
    return fn;
  };

  // ---------- Dùng chung cho các chế độ phụ (sim-exo.js, sim-hubble.js) ----------
  // Phổ hấp thụ của một sao (hoặc ánh sáng tổng hợp của một thiên hà) nhiệt độ T, độ đậm vạch theo vị trí ci trên
  // thang O…M, dịch chuyển đỏ z: cả phổ liên tục lẫn vạch dịch theo 1 + z; vạch O₂ của khí quyển Trái Đất đứng yên.
  // wide: bề rộng vạch tối thiểu (nm), ví dụ do các sao trong thiên hà chuyển động hỗn loạn
  S.specFn = function (T, ci, z, minFw = 0, wide = 0) {
    const act = [];
    for (const l of D.starLines) {
      if (l.tell) continue;
      const d = at(l.k, ci); if (d <= 0.004) continue;
      act.push({ l, d, x: l.nm * (1 + z), fw: Math.max(fwOf(l, ci) * (1 + z), minFw, wide) });
    }
    const tell = this.earthA > 0.004 ? D.starLines.filter((l) => l.tell).map((l) => ({ l, d: l.k * this.earthA, x: l.nm, fw: Math.max(0.35, minFw) })) : [];
    let n = 0;
    for (let nm = 380; nm <= 780; nm += 4) n = Math.max(n, planck(nm / (1 + z), T));
    const cont = (nm) => planck(nm / (1 + z), T) / n;
    const fn = (nm) => {
      let f = cont(nm);
      for (const a of act) { const pr = prof(a.l, nm - a.x, a.fw); if (pr > 0) f *= 1 - 0.92 * a.d * pr; }
      for (const a of tell) { const pr = prof(a.l, nm - a.x, a.fw); if (pr > 0) f *= 1 - 0.92 * a.d * pr; }
      return f;
    };
    fn.cont = cont; fn.act = act; fn.tell = tell; fn.T = T;
    return fn;
  };
  // gói kết quả của specFn cho thanh phổ chung (spectrum.js)
  S.specOut = function (F, refs = []) {
    const absorb = F.act.map((a) => ({ id: a.l.id, nm: a.x, d: a.d, w: a.l.w || 0 }));
    for (const a of F.tell) absorb.push({ id: a.l.id, nm: a.x, d: a.d, w: a.l.w || 0 });
    return { lines: [], refs, cont: F, alpha: 1, absorb };
  };
  // Bố cục có đồ thị: khung hình (pbox) bên trái, đồ thị lớn (scr) và ô dưới (zoom) bên phải;
  // màn hình hẹp thì xếp dọc: đồ thị, ô dưới, khung hình. zk: tỉ lệ chiều cao ô dưới
  S.layoutPanes = function (zk = 0.26, zMin = 76, zMax = 118) {
    const w = this.W, h = this.H;
    if (this.wide) {
      const q = document.querySelector('.stage-q'), qb = q && q.offsetHeight ? q.offsetTop + q.offsetHeight + 10 : 78;
      this.pbox = { x: 10, y: qb, w: Math.max(140, this.scr.x0 - 34), h: Math.max(140, h - qb - 12) };
      const zb = this.zoom.y1, zH = clamp((zb - this.scr.y0) * zk, zMin, zMax);
      this.scr = { ...this.scr, y1: zb - zH - 10 };
      this.zoom = { ...this.zoom, y0: zb - zH };
    } else {
      const y0 = this.scr.y0;
      this.scr = { x0: w * 0.03, x1: w * 0.97, y0, y1: y0 + clamp(h * 0.34, 190, 300) };
      const zy = this.scr.y1 + 10;
      this.zoom = { x0: w * 0.03, x1: w * 0.97, y0: zy, y1: zy + clamp(h * 0.15, zMin, zMax) };
      const by = this.zoom.y1 + 10;
      this.pbox = { x: 0, y: by, w, h: Math.max(100, h - by - 4) };
    }
  };
  // khung đồ thị lớn (giống màn hình phổ) và khung phụ
  const paneFrame = (c, s) => {
    const W = s.x1 - s.x0, H = s.y1 - s.y0;
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24;
    const g = c.createLinearGradient(0, s.y0, 0, s.y1);
    g.addColorStop(0, '#171c27'); g.addColorStop(1, '#090c12');
    c.fillStyle = g; c.beginPath(); c.roundRect(s.x0 - 6, s.y0 - 6, W + 12, H + 12, 16); c.fill();
    c.restore();
    c.fillStyle = '#010103'; c.beginPath(); c.roundRect(s.x0, s.y0, W, H, 11); c.fill();
  };
  const paneEdge = (c, s) => { c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.roundRect(s.x0 + 0.5, s.y0 + 0.5, s.x1 - s.x0 - 1, s.y1 - s.y0 - 1, 11); c.stroke(); };
  const subFrame = (c, z) => {
    c.fillStyle = '#05070c'; c.beginPath(); c.roundRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0, 10); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.stroke();
  };
  const boxFrame = (c, b) => {
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 12);
    c.fillStyle = 'rgba(8,11,20,.55)'; c.fill();
  };
  Object.assign(S._h, { paneFrame, paneEdge, subFrame, boxFrame });

  // ---------- Cập nhật ----------
  S.update = function (dt, t) {
    if (!this.W) return;
    this.earthA = clamp(this.earthA + (this.opt.earth ? dt : -dt) * 3, 0, 1);
    const m = this.M(); if (m) { m.update.call(this, dt, t); return; }
    const k = Math.min(1, dt * 5);
    this.ciF += (this.ci - this.ciF) * k; if (Math.abs(this.ci - this.ciF) < 0.002) this.ciF = this.ci;
    this.vD += (this.v - this.vD) * Math.min(1, dt * 8);
    this.p = clamp(this.p + (this.split ? dt / 0.7 : -dt / 0.3), 0, 1);
    // sóng ánh sáng phát ra quanh sao (minh họa)
    this.waveT += dt;
    if (this.waveT > 0.42) { this.waveT = 0; this.waves.push({ t0: t }); }
    const maxR = Math.max(this.W, this.H);
    this.waves = this.waves.filter((wv) => (t - wv.t0) * this.cw() < maxR * 0.6);
    this.t = t;
  };
  S.cw = function () { return clamp(Math.min(this.W, this.H) * 0.16, 40, 110); };

  // ---------- Vẽ ----------
  S.draw = function (c, w, h, t) {
    c.fillStyle = '#030408'; c.fillRect(0, 0, w, h);
    this.stars.draw(c, 0, 0, w, h, t, 0.5);
    const m = this.M(); if (m) { m.draw.call(this, c, w, h, t); return; }
    const F = this.fluxFn((2 * 400) / Math.max(120, this.scr.x1 - this.scr.x0 - 28));
    this.drawWaves(c, t);
    this.drawBeam(c, F);
    this.drawStar(c, F.T);
    this.drawScreen(c, F);
    this.drawZoom(c);
  };

  S.drawWaves = function (c, t) {
    if (!this.opt.waves) return;
    const cw = this.cw(), m = this.vD / VMAX, vx = -m * 0.45 * cw; // v > 0: lùi xa = chạy sang trái (người quan sát ở bên phải)
    const col = bbRGB(this.T()), red = [255, 90, 70], blue = [110, 150, 255];
    const far = AL.mixRGB(col, m > 0 ? blue : red, Math.abs(m) * 0.9), near = AL.mixRGB(col, m > 0 ? red : blue, Math.abs(m) * 0.9);
    c.save(); c.beginPath(); c.rect(0, 0, this.gx - 26, this.H); c.clip();
    c.lineWidth = 1.2;
    for (const wv of this.waves) {
      const a = t - wv.t0, r = a * cw + this.R * 0.9, cx = this.sx - vx * a;
      const al = clamp(1 - r / (Math.max(this.W, this.H) * 0.55), 0, 1) * 0.32;
      if (al < 0.01) continue;
      const g = c.createLinearGradient(cx - r, 0, cx + r, 0);
      g.addColorStop(0, AL.rgba(far, al)); g.addColorStop(1, AL.rgba(near, al));
      c.strokeStyle = g; c.beginPath(); c.arc(cx, this.sy, r, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
    if (Math.abs(this.v) >= 5 && this.opt.names) {
      // màn hẹp: nhãn tên sao nằm sát đáy, nên chú thích đặt ngay dưới ô phóng to
      c.font = `500 10px ${BODY}`; c.textAlign = 'left'; c.textBaseline = this.wide ? 'bottom' : 'top'; c.fillStyle = 'rgba(190,200,215,.45)';
      c.fillText('light waves: illustrative, exaggerated', 10, this.wide ? this.H - 8 : this.zoom.y1 + 8);
    }
  };

  S.drawStar = function (c, T) {
    const x = this.sx, y = this.sy, R = this.R, col = bbRGB(T), cls = this.cls();
    const halo = c.createRadialGradient(x, y, R * 0.6, x, y, R * 3.4);
    halo.addColorStop(0, AL.rgba(col, 0.32)); halo.addColorStop(1, AL.rgba(col, 0));
    c.fillStyle = halo; c.fillRect(x - R * 3.4, y - R * 3.4, R * 6.8, R * 6.8);
    // đĩa sao, tối dần ở mép (hiệu ứng tối rìa)
    const disk = c.createRadialGradient(x - R * 0.15, y - R * 0.15, 0, x, y, R);
    disk.addColorStop(0, AL.rgba(AL.mixRGB(col, [255, 255, 255], 0.6), 1));
    disk.addColorStop(0.75, AL.rgba(col, 1));
    disk.addColorStop(1, AL.rgba(AL.mixRGB(col, [0, 0, 0], 0.35), 1));
    c.fillStyle = disk; c.beginPath(); c.arc(x, y, R, 0, Math.PI * 2); c.fill();
    if (this.opt.names) {
      const ly = y + R + 22;
      const name = this.myst ? 'Mystery star' : cls.name;
      const sub = this.myst ? 'class unknown' : `${cls.look} · T ≈ ${kfmt(cls.T)} K`;
      AL.tag(c, name, x, ly, { align: 'center', font: `700 13px ${DISP}`, color: this.myst ? '#ffb066' : hex(AL.mixRGB(col, [255, 255, 255], 0.2)) });
      AL.tag(c, sub, x, ly + 22, { align: 'center', font: `500 11px ${BODY}`, color: '#c9d2df' });
    }
    // mũi tên chuyển động
    if (Math.abs(this.v) >= 5) {
      const ay = y + R + (this.opt.names ? 70 : 24), dir = this.v < 0 ? 1 : -1, len = clamp(R * 1.4, 28, 60);
      const ac = this.v < 0 ? '#7fa8ff' : '#ff7a66';
      c.strokeStyle = ac; c.fillStyle = ac; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - (dir * len) / 2, ay); c.lineTo(x + (dir * len) / 2, ay); c.stroke();
      c.beginPath(); c.moveTo(x + (dir * len) / 2 + dir * 6, ay); c.lineTo(x + (dir * len) / 2 - dir * 3, ay - 5); c.lineTo(x + (dir * len) / 2 - dir * 3, ay + 5); c.closePath(); c.fill();
      AL.tag(c, `${this.vText()}`, x, ay + 20, { align: 'center', font: `600 11px ${MONO}`, color: ac });
    }
  };

  // Chùm sáng sao → kính phân quang → ánh sáng đã tách đi vào màn hình
  S.drawBeam = function (c, F) {
    const p = ease.out(this.p), x0 = this.sx + this.R * 1.05, gx = this.gx, gy = this.sy, col = bbRGB(F.T);
    const bw = 40, bh = 26;
    if (p > 0) {
      c.globalCompositeOperation = 'lighter';
      const bg = c.createLinearGradient(0, gy - 6, 0, gy + 6);
      bg.addColorStop(0, AL.rgba(col, 0)); bg.addColorStop(0.5, AL.rgba(col, 0.5 * p)); bg.addColorStop(1, AL.rgba(col, 0));
      c.fillStyle = bg; c.fillRect(x0, gy - 6, gx - bw / 2 - x0, 12);
      // quạt ánh sáng đã tách
      const ox = gx + bw / 2, oy = gy;
      let tx, ty0, ty1, fade;
      if (this.wide) { tx = this.scr.x0 - 6; ty0 = this.scr.y0 + 40; ty1 = this.scr.y1 - 30; fade = 1; }
      else { tx = Math.min(this.W - 10, ox + 90); ty0 = oy - 46; ty1 = oy - 6; fade = 0.6; }
      for (let nm = 390; nm <= 770; nm += 6) {
        const f = (nm - 380) / 400, ty = lerp(ty0, ty1, f), a = F(nm) * 0.5 * p * fade * (0.35 + 0.65 * AL.nmVis(nm));
        if (a < 0.01) continue;
        c.strokeStyle = AL.rgba(AL.nmRGB(nm), a); c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(lerp(ox, tx, p), lerp(oy, ty, p)); c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
    } else {
      c.setLineDash([3, 6]); c.strokeStyle = 'rgba(255,255,255,.14)';
      c.beginPath(); c.moveTo(x0 + 4, gy); c.lineTo(gx - bw / 2 - 4, gy); c.stroke(); c.setLineDash([]);
    }
    // thân kính phân quang: khe hẹp + cách tử
    c.fillStyle = '#111622'; c.strokeStyle = this.split ? 'rgba(255,170,100,.8)' : 'rgba(225,238,255,.5)'; c.lineWidth = 1.3;
    c.beginPath(); c.roundRect(gx - bw / 2, gy - bh / 2, bw, bh, 6); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(gx - bw / 2 + 7, gy - 7, 1.5, 14);
    c.strokeStyle = 'rgba(200,220,255,.45)'; c.lineWidth = 1;
    for (let i = 0; i < 5; i++) { const xx = gx + 2 + i * 3; c.beginPath(); c.moveTo(xx, gy - 8); c.lineTo(xx + 3, gy + 8); c.stroke(); }
    if (this.opt.names && !this.split) {
      // hai nhãn ngắn trên/dưới kính, đẩy sang trái nếu chạm màn hình
      const font = `500 11px ${BODY}`, maxR = this.wide ? this.scr.x0 - 8 : this.W - 8;
      const put = (text, y, o) => {
        c.font = font;
        const w = c.measureText(text).width + 12, cx = Math.max(w / 2 + 4, Math.min(gx, maxR - w / 2));
        AL.tag(c, text, cx, y, { align: 'center', font, ...o });
      };
      put('spectroscope', gy - bh / 2 - 16, { color: '#ffd2a8', border: 'rgba(255,138,43,.35)' });
      put('click to split the light', gy + bh / 2 + 16, { color: '#c9d2df' });
    }
  };

  // Màn hình kính phân quang: ① màu mắt thấy ② đồ thị độ sáng I(λ) ③ ảnh phổ có vạch tối ④ nhãn vạch ⑤ thang bước sóng
  S.drawScreen = function (c, F) {
    const s = this.scr, p = this.p, W = s.x1 - s.x0, H = s.y1 - s.y0, pad = 14, hdr = 22, sc = 18;
    const small = H < 200;
    const X = (nm) => s.x0 + pad + ((nm - 380) / 400) * (W - pad * 2);
    const NM = (x) => 380 + ((x - s.x0 - pad) / (W - pad * 2)) * 400;
    // khung
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24;
    const bodyG = c.createLinearGradient(0, s.y0, 0, s.y1);
    bodyG.addColorStop(0, '#171c27'); bodyG.addColorStop(1, '#090c12');
    c.fillStyle = bodyG; c.beginPath(); c.roundRect(s.x0 - 6, s.y0 - 6, W + 12, H + 12, 16); c.fill();
    c.restore();
    c.fillStyle = '#010103'; c.beginPath(); c.roundRect(s.x0, s.y0, W, H, 11); c.fill();

    const inner = H - hdr - sc;
    const gy0 = s.y0 + hdr + 6, gy1 = gy0 + inner * (small ? 0.4 : 0.46);
    const ly0 = gy1 + 8, ly1 = ly0 + Math.max(18, inner * 0.2);
    const ny0 = ly1 + 5;

    // tiêu đề + màu mắt thấy
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText('STAR SPECTRUM', s.x0 + pad, s.y0 + hdr / 2 + 3);
    {
      const rgb = bbRGB(F.T), name = this.myst ? 'unknown' : this.cls().look;
      c.font = `500 10.5px ${BODY}`; const tw = c.measureText(name).width;
      const cx = s.x1 - pad - tw - 22, cy = s.y0 + hdr / 2 + 3;
      c.fillStyle = 'rgba(150,160,175,.75)'; c.textAlign = 'right'; c.font = `600 9.5px ${DISP}`; c.fillText('EYE SEES', cx - 6, cy);
      const sw = c.createRadialGradient(cx + 6, cy, 0, cx + 6, cy, 8); sw.addColorStop(0, '#fff'); sw.addColorStop(0.45, AL.rgba(rgb, 1)); sw.addColorStop(1, AL.rgba(rgb, 0));
      c.fillStyle = sw; c.beginPath(); c.arc(cx + 6, cy, 8, 0, Math.PI * 2); c.fill();
      c.font = `500 10.5px ${BODY}`; c.textAlign = 'left'; c.fillStyle = '#dfe6f0'; c.fillText(name, cx + 18, cy);
    }
    // lưới
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1;
    for (let nm = 400; nm <= 750; nm += 50) { const x = Math.round(X(nm)) + 0.5; c.beginPath(); c.moveTo(x, gy0); c.lineTo(x, ly1); c.stroke(); }

    if (p <= 0.01) {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `500 12px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.5)'; c.fillText('The starlight is not split yet', (s.x0 + s.x1) / 2, (gy0 + ly1) / 2 - 8);
      c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.35)'; c.fillText('Click “Through the spectroscope” or click the star', (s.x0 + s.x1) / 2, (gy0 + ly1) / 2 + 10);
    } else {
      const pe = ease.inOut(p);
      // ② đồ thị độ sáng tương đối
      const pts = [];
      for (let x = X(380); x <= X(780); x += 1) { const nm = NM(x); pts.push([x, F(nm), F.cont(nm)]); }
      const gh = gy1 - gy0 - 12, yI = (v) => gy1 - Math.min(1.05, v) * gh * pe;
      const tone = c.createLinearGradient(X(380), 0, X(780), 0);
      for (let nm = 380; nm <= 780; nm += 10) tone.addColorStop((nm - 380) / 400, AL.rgba(AL.nmRGB(nm), 0.5 * AL.nmVis(nm) + 0.12));
      const curve = (i) => pts.forEach((q, j) => (j ? c.lineTo(q[0], yI(q[i])) : c.moveTo(q[0], yI(q[i]))));
      c.fillStyle = tone; c.beginPath(); curve(1); c.lineTo(X(780), gy1); c.lineTo(X(380), gy1); c.closePath(); c.fill();
      if (this.opt.planck) {
        c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,214,150,.75)'; c.lineWidth = 1.2;
        c.beginPath(); curve(2); c.stroke(); c.setLineDash([]);
      }
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.2; c.lineJoin = 'round'; c.beginPath(); curve(1); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(s.x0 + pad, gy1, W - pad * 2, 1);
      c.font = `500 9px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = 'rgba(170,180,195,.65)';
      c.fillText('relative brightness', s.x0 + pad, gy0 - 2);
      if (this.opt.planck) {
        c.textAlign = 'right'; c.fillStyle = 'rgba(255,214,150,.75)';
        c.fillText(this.myst ? '- - blackbody' : `- - blackbody ${kfmt(this.cls().T)} K`, s.x1 - pad, gy0 - 2);
        this.drawWien(c, F.T, X, gy0, gy1, s, pad);
      }

      // ③ ảnh phổ: cầu vồng theo độ sáng, vạch tối hiện ra
      AL.specStrip(c, X(380), X(780), ly0, ly1, 380, 780, (nm) => (0.04 + 0.96 * F(nm)) * (0.35 + 0.65 * AL.nmVis(nm)) * pe);
      c.strokeStyle = 'rgba(255,255,255,.12)'; c.strokeRect(X(380) + 0.5, ly0 + 0.5, X(780) - X(380) - 1, ly1 - ly0 - 1);

      // ④ nhãn các vạch đậm nhất: bước sóng · tên (hoặc chỉ loại vạch khi đang phân tích sao bí ẩn)
      if (this.opt.names && p > 0.6 && ny0 + 24 < s.y1 - sc) {
        const placed = [], act = F.act.filter((a) => a.d > 0.3 && a.x >= 380 && a.x <= 780).sort((a, b) => b.d - a.d);
        let n = 0;
        for (const a of act) {
          if (n >= (small ? 4 : 7)) break;
          const x = X(a.x + (a.l.w && a.l.sp !== 'CH' ? a.l.w * 0.3 : 0));
          const who = this.myst ? (a.l.tell ? 'atmosphere' : a.l.w ? 'molecular band' : 'atomic line') : a.l.tell ? 'O₂ · atmosphere' : a.l.lab;
          const align = x > s.x1 - 60 ? 'right' : x < s.x0 + 60 ? 'left' : 'center';
          c.font = `500 9.5px ${BODY}`;
          const tw = Math.max(c.measureText(who).width, 40), left = align === 'right' ? x - tw : align === 'left' ? x : x - tw / 2;
          if (placed.some(([u, v]) => left < v + 5 && left + tw > u - 5)) continue;
          placed.push([left, left + tw]); n++;
          c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 0.5, ly1, 1, 4);
          c.textAlign = align; c.textBaseline = 'top';
          c.font = `700 10px ${MONO}`; c.fillStyle = '#fff'; c.fillText(fmt(a.l.nm, 1), x, ny0);
          c.font = `500 9.5px ${BODY}`; c.fillStyle = a.l.tell ? '#9aa7b8' : a.l.w ? '#ffcf8a' : '#a9e7ff'; c.fillText(who, x, ny0 + 13);
        }
      }
    }
    // ⑤ thang bước sóng
    c.font = `500 9.5px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'bottom';
    for (let nm = 400; nm <= 750; nm += 50) {
      const x = X(nm);
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x - 0.5, s.y1 - sc, 1, 4);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(nm, x, s.y1 - 3);
    }
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.roundRect(s.x0 + 0.5, s.y0 + 0.5, W - 1, H - 1, 11); c.stroke();
  };

  // Đỉnh bức xạ theo định luật Wien (có thể nằm ngoài vùng nhìn thấy)
  S.drawWien = function (c, T, X, gy0, gy1, s, pad) {
    if (this.myst) return;
    const lm = 2.8978e6 / T;
    c.font = `500 9px ${MONO}`; c.textBaseline = 'top'; c.fillStyle = 'rgba(255,214,150,.85)';
    if (lm >= 380 && lm <= 780) {
      const x = X(lm);
      c.beginPath(); c.moveTo(x - 4, gy0 + 12); c.lineTo(x + 4, gy0 + 12); c.lineTo(x, gy0 + 18); c.fill();
      c.textAlign = x > s.x1 - 80 ? 'right' : 'center'; c.fillText(`λmax ≈ ${fmt(lm, 0)} nm`, x, gy0 + 20);
    } else if (lm < 380) {
      // đường cong cao ở phía xanh: đặt chữ bên phải cho khỏi đè
      c.textAlign = 'right'; c.fillText(`← peak in the ultraviolet (≈ ${fmt(lm, 0)} nm)`, s.x1 - pad, gy0 + 12);
    } else {
      c.textAlign = 'left'; c.fillText(`peak in the infrared (≈ ${fmt(lm, 0)} nm) →`, s.x0 + pad, gy0 + 12);
    }
  };

  // ---------- Ô phóng to quanh một vạch: thấy rõ dịch chuyển Doppler ----------
  S.zoomLine = function () {
    const sel = AL.store.state.line, l = sel && BY_ID.get(sel);
    if (!this.myst && l && !l.tell && !l.w && at(l.k, this.ci) > 0.05) return l;
    if (this.myst) return BY_ID.get('H-656.3');
    return BY_ID.get(this.ci === 0 ? 'HeII-468.6' : this.ci >= 5 ? 'Na-589.0' : 'H-656.3');
  };
  S.drawZoom = function (c) {
    // khi có nhãn “phòng thí nghiệm” phía trên dải, chừa thêm chỗ để nó không chạm tiêu đề
    const z = this.zoom, W = z.x1 - z.x0, H = z.y1 - z.y0, pad = 14, hdr = this.opt.names && H > 84 ? 28 : 20, p = this.p;
    const L = this.zoomLine(), l0 = L.nm, half = (l0 * VMAX * 1.5) / C_KMS;
    const X = (nm) => z.x0 + pad + ((nm - (l0 - half)) / (2 * half)) * (W - pad * 2);
    c.fillStyle = '#05070c'; c.beginPath(); c.roundRect(z.x0, z.y0, W, H, 10); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.stroke();
    const name = this.myst ? 'line ' + fmt(l0, 1) + ' nm' : `${L.lab} ${fmt(l0, 1)} nm`, hy = z.y0 + 12;
    const v = this.vD, dl = (l0 * v) / C_KMS, ob = l0 + dl, pe = ease.inOut(p);
    const tag = Math.abs(this.v) < 1 ? 'no shift' : this.v > 0 ? 'redshift' : 'blueshift';
    // tiêu đề bên trái, số đo Δλ bên phải; hẹp thì bỏ bớt chữ để hai phần không đè nhau
    const room = W - pad * 2 - 16, dlT = `Δλ = ${dl >= 0 ? '+' : '−'}${fmt(Math.abs(dl), 3)} nm`, split = p > 0.01;
    const fit = (str, font) => { c.font = font; return c.measureText(str).width; };
    const FT = `700 10px ${DISP}`, FD = `600 10.5px ${MONO}`;
    let title = 'ZOOM · ' + name, right = split ? `${dlT} · ${tag}` : '';
    if (fit(title, FT) + fit(right, FD) > room) right = split ? dlT : '';
    if (fit(title, FT) + fit(right, FD) > room) title = name;
    c.font = FT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(title, z.x0 + pad, hy);
    const sy0 = z.y0 + hdr + 6, sy1 = z.y1 - 30;
    if (!split || sy1 - sy0 < 10) {
      c.font = `500 11px ${BODY}`; c.textAlign = 'center'; c.fillStyle = 'rgba(190,200,215,.4)';
      c.fillText('Zoom in on one line to measure the Doppler shift', (z.x0 + z.x1) / 2, (sy0 + z.y1) / 2);
      return;
    }
    c.textAlign = 'right'; c.font = FD; c.fillStyle = Math.abs(this.v) < 1 ? '#c9d2df' : this.v > 0 ? '#ff8a7a' : '#8fb0ff';
    c.fillText(right, z.x1 - pad, hy);
    // vạch trong cửa sổ (bề rộng thu hẹp để dễ đọc vị trí: minh họa)
    const lines = D.starLines.filter((q) => !q.tell && !q.w && Math.abs(q.nm - l0) < half * 1.6).map((q) => ({ x: q.nm * (1 + v / C_KMS), d: at(q.k, this.ciF), fw: Math.min(fwOf(q, this.ciF), half * 0.28) }));
    AL.specStrip(c, X(l0 - half), X(l0 + half), sy0, sy1, l0 - half, l0 + half, (nm) => {
      let f = 1; for (const q of lines) f *= 1 - 0.92 * q.d * Math.exp(-2.7726 * ((nm - q.x) / q.fw) ** 2);
      return (0.06 + 0.94 * f) * pe;
    });
    // vạch đo trong phòng thí nghiệm (nét đứt) và vạch quan sát (nét liền)
    const xl = X(l0), xo = X(ob);
    c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(xl, sy0 - 3); c.lineTo(xl, sy1 + 3); c.stroke(); c.setLineDash([]);
    if (Math.abs(xo - xl) > 2) {
      // vạch quan sát: dấu tam giác ở mép trên, mũi tên sát mép dưới; không vẽ đè lên lõi vạch tối
      const ac = v > 0 ? '#ff8a7a' : '#8fb0ff', ay = sy1 - Math.min(6, (sy1 - sy0) * 0.2), d = Math.sign(xo - xl);
      c.fillStyle = ac; c.strokeStyle = ac;
      c.beginPath(); c.moveTo(xo - 5, sy0 - 6); c.lineTo(xo + 5, sy0 - 6); c.lineTo(xo, sy0); c.closePath(); c.fill();
      c.lineWidth = 1.4; c.beginPath(); c.moveTo(xl, ay); c.lineTo(xo - d * 3, ay); c.moveTo(xo, ay - 4); c.lineTo(xo, sy1 + 3); c.stroke();
      c.beginPath(); c.moveTo(xo, ay); c.lineTo(xo - d * 6, ay - 4); c.lineTo(xo - d * 6, ay + 4); c.closePath(); c.fill();
    }
    // thang + chú thích
    const step = half > 0.8 ? 0.5 : half > 0.35 ? 0.2 : 0.1, dec = step >= 0.5 ? 1 : 2;
    c.font = `500 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'top';
    for (let nm = Math.ceil((l0 - half) / step) * step; nm <= l0 + half + 1e-9; nm += step) {
      const x = X(nm); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 0.5, sy1 + 4, 1, 4);
      c.fillStyle = 'rgba(190,200,215,.55)'; c.fillText(fmt(nm, dec), x, sy1 + 9);
    }
    if (this.opt.names && H > 84) {
      c.font = `500 9.5px ${BODY}`; c.textBaseline = 'bottom';
      c.fillStyle = 'rgba(255,255,255,.75)'; c.textAlign = xl > z.x1 - 120 ? 'right' : 'left';
      c.fillText(' laboratory', xl + 3, sy0 - 1);
    }
  };

  // ---------- Tương tác ----------
  S.toggleSplit = function (on) {
    this.split = on == null ? !this.split : on;
    AL.app.refreshPanel(); this.status(); this.updateExplain();
  };
  S.primary = function () { const m = this.M(); if (m) m.primary.call(this); else this.toggleSplit(); };
  S.choose = function (id) {
    if (this.myst) return this.guess(id);
    this.setClass(id);
    AL.app.refreshPanel(); this.status(); this.updateExplain(); AL.app.accent();
  };
  S.setClass = function (id) { this.cur = id; this.ci = ORDER.indexOf(id); };
  S.setV = function (v, sync) {
    this.v = v;
    if (sync && this.slider) this.slider.sync(v, this.vText());
    else if (this.slider) this.slider.setValue(this.vText());
    this.status(); this.updateExplain();
  };
  S.vText = function () {
    if (!this.v) return '0 km/s · at rest';
    return `${this.v > 0 ? '+' : '−'}${Math.abs(this.v)} km/s · ${this.v > 0 ? 'receding' : 'approaching'}`;
  };
  S.pointer = function (type, x, y) {
    const m = this.M(); if (m) return m.pointer.call(this, type, x, y);
    const near = Math.hypot(x - this.sx, y - this.sy) < this.R * 1.5 || (Math.abs(x - this.gx) < 30 && Math.abs(y - this.sy) < 22);
    if (type === 'down' && near) { this.toggleSplit(); return true; }
    if (type === 'move') AL.app.cursor(near ? 'pointer' : 'default');
  };

  // ---------- Ngôi sao bí ẩn ----------
  S.startMystery = function () {
    if (this.mode !== 'one') this.setMode('one', true);
    const opts = ORDER.filter((s) => s !== this.cur && s !== this.lastMyst);
    const id = opts[Math.floor(Math.random() * opts.length)];
    const speed = 30 + Math.round(Math.random() * 21) * 10;
    this.myst = { id, wrong: new Set() }; this.lastMyst = id;
    this.setClass(id); this.v = Math.random() < 0.5 ? -speed : speed; this.split = true;
    AL.store.set({ line: null });
    AL.app.refreshPanel(); this.status(); this.updateExplain(); AL.app.accent();
    AL.app.say('An unknown star is in the spectroscope. Compare its dark lines with the reference lines of each class to identify it.');
  };
  S.reveal = function () {
    const s = D.stars[this.myst.id], v = this.v;
    const mv = v > 0 ? `It is receding at ${v} km/s, so its lines are shifted to the red.` : `It is approaching at ${-v} km/s, so its lines are shifted to the blue.`;
    return { s, mv };
  };
  S.guess = function (id) {
    const M = this.myst; if (!M) return;
    if (id === M.id) {
      this.score++;
      const { s, mv } = this.reveal();
      this.myst = null; this.refHover = null;
      if (this.score >= 3 && !this.won) { this.won = true; AL.app.win(`Correct: a class ${s.sym} star! You have identified the spectral class of 3 stars. ${mv}`); }
      else AL.app.say(`Correct! It is a class ${s.sym} star (${s.range}). ${mv}`, 'win');
      AL.app.renderChallenge();
    } else {
      M.wrong.add(id);
      const pair = HINTS.find(([ab]) => ab.includes(id) && ab.includes(M.id));
      AL.app.say(pair ? `Not quite. ${pair[1]}` : 'Not quite. Compare each class’s reference lines with the dark lines you observe, and notice the star’s colour too.', 'hmm');
    }
    AL.app.refreshPanel(); this.status(); this.updateExplain(); AL.app.accent();
  };
  S.skipMystery = function () {
    const M = this.myst; if (!M) return;
    const { s, mv } = this.reveal();
    this.myst = null; this.refHover = null;
    AL.app.say(`The answer is a class ${s.sym} star (${s.range}): ${s.key}. ${mv}`);
    AL.app.refreshPanel(); this.status(); this.updateExplain(); AL.app.accent();
  };

  // ---------- Thanh phổ dùng chung ----------
  S.spectrum = function () {
    const m = this.M(); if (m) return m.spectrum.call(this);
    const ref = this.refHover;
    const refs = ref ? D.starLines.filter((l) => !l.tell && at(l.k, ORDER.indexOf(ref)) > 0.3).map((l) => ({ id: l.id, nm: l.nm, w: l.w || 0 })) : [];
    if (this.p <= 0) return { lines: [], refs, empty: 'The starlight is not split yet: click “Through the spectroscope”' };
    const bw = AL.Spectrum.w ? AL.Spectrum.w - 80 : 800;
    const F = this.fluxFn((2 * 400) / Math.max(200, bw)), pe = ease.inOut(this.p);
    return {
      lines: [], refs, anon: !!this.myst,
      cont: (nm) => F(nm), alpha: pe,
      absorb: F.act.map((a) => ({ id: a.l.id, nm: a.x, d: a.d, w: a.l.w || 0 })),
    };
  };

  // ---------- Trạng thái & giải thích ----------
  S.status = function () {
    const m = this.M(); if (m) return m.status.call(this, true);
    const s = this.cls(), sel = AL.store.state.line, L = sel && BY_ID.get(sel);
    const hint = this.split ? 'Click a dark line on the spectrum bar for details' : 'Press <b>Through the spectroscope</b> or <kbd>Space</kbd>';
    if (this.myst) { AL.app.status('<span class="rk">?</span> Mystery star<span class="rs">compare the dark lines to find the spectral class</span>', hint); return; }
    if (L && this.split && (L.tell || at(L.k, this.ci) > 0.02)) {
      const ob = this.obs(L, this.v), sh = ob - L.nm;
      const sub = `${L.lab}${L.fr ? ' · Fraunhofer ' + L.fr : ''}${L.tell ? ' · Earth’s atmosphere' : Math.abs(sh) > 0.0005 ? ` · observed ${fmt(ob, 2)} nm` : ''}`;
      AL.app.status(AL.app.readout(sel, sub), hint); return;
    }
    AL.app.status(`<span class="rk">${s.sym}</span> · ${s.look} · T ≈ ${kfmt(s.T)} K<span class="rs">${this.split ? this.vText() : s.range}</span>`, hint);
  };

  S.explainHTML = function () {
    const m = this.M(); if (m) return m.explain.call(this);
    const T = AL.term, s = this.cls();
    if (this.myst) return `<p>A star’s colour only hints at its temperature. To be sure, compare the ${T('dark lines', 'absorption')} with reference lines: hover over each class in step 1 and its reference lines appear as small marks on the spectrum bar.</p><p class="muted">Hints: He II only appears in O-type stars, hydrogen is strongest in A-type stars, Ca II H and K are strong in G–K stars, and TiO bands mark M-type stars.</p>`;
    if (!this.split) return `<p>The eye only sees that this class ${s.sym} star is <b>${s.look}</b>. The colour already hints at its temperature, but to learn what the star is made of and how it is moving, split its light with a ${T('spectroscope', 'spectroscope')}.</p>`;
    const v = this.v, dl = (656.3 * v) / C_KMS;
    const motion = Math.abs(v) < 1
      ? `<p class="muted">Drag the “Radial velocity” slider in step 3 to see the ${T('Doppler effect', 'doppler')}.</p>`
      : `<p>The star is <b>${v > 0 ? 'receding' : 'approaching'}</b> at a ${T('radial velocity', 'radialvel')} of ${Math.abs(v)} km/s, so all its lines shift toward the ${v > 0 ? 'red' : 'blue'} by Δλ = λ · v / c (${fmt(Math.abs(dl), 3)} nm for Hα). ${this.opt.earth ? `The O₂ lines of ${T('Earth’s atmosphere', 'telluric')} stay put.` : ''}</p>`;
    return `<p>The rainbow background is the continuous spectrum of the star’s hot surface, close to a ${T('blackbody', 'blackbody')}. The ${T('dark lines', 'absorption')} appear because cooler gas further out absorbs light at exactly the wavelengths its atoms emit.</p>` +
      `<p>${T('Spectral class', 'spectralclass')} <b>${s.sym}</b> (${s.range}): ${s.key}. Examples: ${s.ex}.</p>` + motion +
      '<p class="src">Sources: Fraknoi et al. (2022), <i>Astronomy 2e</i>, Table 17.2; Gray &amp; Corbally (2009); NIST ASD (line wavelengths). Line strengths and widths are qualitative illustrations.</p>';
  };
  S.updateExplain = function () { if (this.explainEl) this.explainEl.innerHTML = this.explainHTML(); };

  // Chọn chế độ: một ngôi sao · sao đôi quang phổ · săn ngoại hành tinh
  S.modePick = function () {
    const el = AL.ui.seg([['one', 'One star'], ['bin', 'Spectroscopic binary'], ['exo', 'Exoplanet hunt']], this.mode, (v) => this.setMode(v));
    el.classList.add('seg-top', 'seg-3'); el.setAttribute('aria-label', 'Experiment mode');
    return el;
  };
  S.setMode = function (mode, quiet) {
    if (mode === this.mode || (mode !== 'one' && !MODES[mode])) return;
    const old = this.M();
    if (old && old.show) old.show.call(this, false);
    this.mode = mode; this.myst = null; this.refHover = null;
    // đang đứng ở tab khác (mở bằng địa chỉ riêng): khung hình và bảng điều khiển do lúc chuyển tab dựng
    if (!AL.app.isActive(this)) return;
    AL.store.set({ line: null }); AL.app.syncHash();
    const q = document.getElementById('stage-q'); if (q) q.textContent = this.question;
    const cv = document.getElementById('sim'); if (cv) cv.setAttribute('aria-label', 'Experiment: ' + this.question);
    this.layout(); this.waves = [];
    const m = this.M();
    if (m && m.enter) m.enter.call(this);
    if (m && m.show) m.show.call(this, true);
    if (quiet) return;
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
    if (m && m.intro && !this.seen[mode]) { this.seen[mode] = true; AL.app.say(m.intro); }
  };
  S.setBin = function (on, quiet) { this.setMode(on ? 'bin' : 'one', quiet); };
  S.panel = function () {
    { const m = this.M(); if (m) return [this.modePick(), ...m.panel.call(this)]; }
    const ui = AL.ui, full = AL.store.state.mode === 'full', M = this.myst;
    const exp = ui.explain(M ? 'How to analyse' : 'Observe', this.explainHTML(), 'spectra');
    this.explainEl = exp.body;
    const grid = ui.elGrid(ORDER, M ? null : this.cur, (id) => this.choose(id), {
      sub: (id) => D.stars[id].look,
      onHover: (id) => { this.refHover = id; },
      wrong: M ? M.wrong : null,
    });
    const step1 = M
      ? ui.step(1, 'Identify the spectral class', ui.linkBtn('Skip', () => this.skipMystery()), grid, ui.note('Hover over (or tap) each class to show its reference lines on the spectrum bar and compare.'))
      : ui.step(1, 'Choose a star class', null, grid, ui.note('The order O → M is the order of decreasing surface temperature.'));
    this.slider = ui.slider({
      value: this.v, min: -VMAX, max: VMAX, step: 5, label: 'Radial velocity', valueText: this.vText(),
      ends: ['← approaching', 'receding →'], onInput: (v) => this.setV(v),
    });
    return [
      M ? null : this.modePick(),
      step1,
      ui.step(2, 'Through the spectroscope', null,
        ui.primary(this.split ? 'Remove spectroscope' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>Through the spectroscope', () => this.toggleSplit(), 'Space'),
        ui.note('Or click the star in the picture.')),
      ui.step(3, 'Motion of the star', ui.linkBtn('Reset to 0', () => this.setV(0, true)), this.slider,
        ui.note('Negative: approaching · positive: receding. Real stars usually have radial velocities below a few hundred km/s.')),
      ui.step(4, 'Show on the simulation', null,
        ui.check('Blackbody curve and Wien peak', this.opt.planck, (v) => (this.opt.planck = v)),
        ui.check('O₂ lines of Earth’s atmosphere', this.opt.earth, (v) => { this.opt.earth = v; this.updateExplain(); }),
        ui.check('Light waves around the star', this.opt.waves, (v) => (this.opt.waves = v)),
        ui.check('Labels', this.opt.names, (v) => (this.opt.names = v))),
      exp,
      M ? null : ui.mystery(this.score, () => this.startMystery(), {
        title: 'Mystery star', btn: 'Analyse a mystery star',
        note: 'An unknown star is placed in the spectroscope. Identify its spectral class from its dark lines.',
      }),
      full ? ui.block('The seven spectral classes', this.table(), ui.note('Temperature ranges, colours and characteristic lines from Fraknoi et al. (2022), Table 17.2. The continuum is drawn as a blackbody at a representative temperature for each class; class G uses the Sun’s 5 772 K (IAU 2015).')) : null,
    ];
  };

  S.table = function () {
    const rows = ORDER.map((id) => {
      const s = D.stars[id];
      return { key: id, cells: [`<b style="color:${s.color}">${s.sym}</b>`, s.range, s.look, s.key], click: this.myst ? null : () => this.choose(id) };
    });
    return AL.ui.table(['Type', 'Temperature', 'Colour', 'Key lines'], rows, this.myst ? null : this.cur);
  };

  S.challenge = function () {
    const m = this.M(); if (m) return m.challenge.call(this);
    return { text: 'Identify the spectral class of 3 mystery stars', prog: `${Math.min(3, this.score)}/3`, done: this.won, action: this.myst ? null : { label: 'Start', fn: () => this.startMystery() } };
  };

  S.onState = function (s, ch) {
    if (ch.line) this.status();
    return ch.mode;
  };
  S.enter = function () { const m = this.M(); if (m && m.enter) m.enter.call(this); this.status(); if (m && m.show) m.show.call(this, true); };
  S.leave = function () { this.refHover = null; const m = this.M(); if (m && m.show) m.show.call(this, false); };
  S.accent = function () { const m = this.M(); return m ? m.accent.call(this) : this.myst ? '#ff8a2b' : this.cls().color || '#fff2e0'; };
  S.reset = function () {
    this.setClass('sG'); this.ciF = this.ci; this.v = 0; this.vD = 0; this.split = false; this.p = 0;
    this.myst = null; this.score = 0; this.won = false; this.refHover = null;
    this.opt = { planck: true, earth: true, waves: true, names: true };
    const m = this.M(); if (m && m.show) m.show.call(this, false);
    this.mode = 'one'; this.seen = {};
    for (const k of ['bin', 'exo']) MODES[k].reset.call(this);
  };
  S.peek = function () {
    const m = this.M(); if (m) return m.peek.call(this);
    return [AL.ui.primary(this.split ? 'Remove spectroscope' : 'Through the spectroscope', () => this.toggleSplit())];
  };
})();
