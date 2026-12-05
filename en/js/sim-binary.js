// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 4, chế độ SAO ĐÔI QUANG PHỔ (mở rộng AL.SimStar của sim-star.js)
 * Câu hỏi: Làm sao cân được khối lượng của các ngôi sao?
 * Hai sao quay quanh khối tâm chung theo quỹ đạo Kepler, thông số lấy nguyên từ bài báo ghi trong data.js:
 *   M = 2π t / P = E − e sin E,  ν = 2 atan[√((1+e)/(1−e)) tan(E/2)]
 *   v_A = γ + K_A [cos(ν + ω) + e cos ω],  v_B = γ − K_B [cos(ν + ω) + e cos ω]
 * Mỗi sao để lại bộ vạch riêng, dịch Doppler theo vận tốc của nó. Kính nhận tổng ánh sáng hai sao (trọng số R² · Bλ(T)),
 * nên khi tách xa mỗi vạch nhạt đi một nửa, khi chập lại thì đậm như cũ.
 * Người học “chụp phổ” để đo vận tốc → đường cong vận tốc → K_A, K_B → M_B / M_A = K_A / K_B và
 *   M_A sin³i = 1,0361·10⁻⁷ (1 − e²)^{3/2} (K_A + K_B)² K_B P   (M☉; K: km/s; P: ngày); M_B: đổi K_B thành K_A.
 *   Hằng số = 86 400 s · (1 km/s)³ / (2π · GM☉), GM☉ danh định theo IAU 2015 B3.
 * Khung quỹ đạo 3D (binary3d.js, three.js) chỉ tải khi vào chế độ này; không có WebGL thì vẽ phẳng trên canvas.
 * Trung thực về tỉ lệ: thời gian được tua nhanh; quỹ đạo theo tỉ lệ thật; bán kính sao theo tỉ lệ thật khi nguồn có,
 * nếu không là minh họa; bề rộng vạch trong ô phóng to được thu hẹp để dễ đọc vị trí (minh họa). */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, S = AL.SimStar, { fmt, clamp } = AL;
  const { planck, bbRGB, hex, kfmt, at, prof, fwOf, BY_ID, C_KMS, MONO, BODY, DISP } = S._h;
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const MK = 1.0361e-7;
  const RSUN_KM = 695700; // bán kính Mặt Trời danh định (IAU 2015 B3)
  const CYCLE = [24, 12, 6]; // giây thật cho một vòng quỹ đạo: chậm · vừa · nhanh
  const COL = ['#ffc861', '#6fd6ff']; // màu nhận diện sao A, B (không phải màu thật của sao); binary3d.js dùng cùng màu
  const MAXPTS = 160;

  const kepler = (M, e) => {
    let E = e < 0.8 ? M : Math.PI;
    for (let k = 0; k < 30; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; }
    return E;
  };
  const niceStep = (span, n) => { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)); for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * p) return m * p; return 10 * p; };
  const decOf = (x) => (String(x).split('.')[1] || '').length;
  const sgn = (v, d = 1) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v), d);
  const rgbOf = (h) => AL.hexRGB(h);

  Object.assign(S, {
    sysId: 'mizar', bt: 0, play: true, speed: 1, iDeg: null, meas: [], auto: false, autoNext: 0,
    optB: { model: false, arrows: true }, wonB: false, binSeen: false, said: {},
    b3: null, big3d: false, b3fail: false, b3load: null, on3d: false, flash: 0, drag: false, stT: 0, orb: null, box3: null, rvBox: null,
  });
  // màu chip mỗi hệ = màu thật của sao sáng hơn
  for (const id of D.BIN_ORDER) {
    const B = D.binaries[id], L = B.T.map((T, j) => (B.R ? B.R[j] ** 2 : 1) * planck(550, T));
    B.id = id; B.color = hex(bbRGB(B.T[L[0] >= L[1] ? 0 : 1]));
  }

  // ---------- Quỹ đạo ----------
  S.sys = function () { return D.binaries[this.sysId]; };
  S.incl = function () { return this.iDeg == null ? this.sys().i : this.iDeg; };
  // đổi góc nghiêng (giả định) thì biên độ vận tốc đo được đổi theo sin i; vận tốc thật trong không gian giữ nguyên
  S.Ks = function () { const B = this.sys(), s = Math.sin(this.incl() * RAD) / Math.sin(B.i * RAD); return [B.K[0] * s, B.K[1] * s]; };
  S.orbitAt = function (t) {
    const B = this.sys(), e = B.e, w = B.w * RAD, i = this.incl() * RAD;
    const ph = (((t / B.P) % 1) + 1) % 1, E = kepler(TAU * ph, e);
    const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    const r = 1 - e * Math.cos(E), u = nu + w, f = Math.cos(u) + e * Math.cos(w), g = Math.sin(u) + e * Math.sin(w);
    const [K1, K2] = this.Ks(), q1 = B.K[0] / (B.K[0] + B.K[1]), q2 = 1 - q1, si = Math.sin(i), ci = Math.cos(i);
    // tọa độ theo bán trục lớn a của quỹ đạo tương đối: X dọc đường nút, Y trên bầu trời, Z hướng ra xa người nhìn
    const X = r * Math.cos(u), Y = r * Math.sin(u) * ci, Z = r * Math.sin(u) * si;
    // vận tốc thật (km/s); thành phần Z đúng bằng v − γ
    const vt = (K, s) => { const k = (s * K) / Math.max(1e-6, si); return [-k * g, k * f * ci, k * f * si]; };
    return { ph, r, v: [B.g + K1 * f, B.g - K2 * f], pos: [[q1 * X, q1 * Y, q1 * Z], [-q2 * X, -q2 * Y, -q2 * Z]], vel: [vt(K1, 1), vt(K2, -1)] };
  };
  S.orbitPath = function () {
    const key = this.sysId + '|' + this.incl();
    if (this._path && this._path.key === key) return this._path.pts;
    const B = this.sys(), e = B.e, w = B.w * RAD, i = this.incl() * RAD, q1 = B.K[0] / (B.K[0] + B.K[1]), q2 = 1 - q1;
    const pts = [[], []];
    for (let k = 0; k <= 180; k++) {
      const nu = (k / 180) * TAU, r = (1 - e * e) / (1 + e * Math.cos(nu)), u = nu + w;
      const X = r * Math.cos(u), Y = r * Math.sin(u) * Math.cos(i), Z = r * Math.sin(u) * Math.sin(i);
      pts[0].push([q1 * X, q1 * Y, q1 * Z]); pts[1].push([-q2 * X, -q2 * Y, -q2 * Z]);
    }
    this._path = { key, pts };
    return pts;
  };
  // đường cong lý thuyết trên hai chu kỳ
  S.modelCurve = function () {
    const key = this.sysId + '|' + this.incl();
    if (this._curve && this._curve.key === key) return this._curve.pts;
    const P = this.sys().P, pts = [];
    for (let k = 0; k <= 400; k++) { const t = (k / 400) * 2 * P, o = this.orbitAt(t); pts.push([t, o.v[0], o.v[1]]); }
    this._curve = { key, pts };
    return pts;
  };
  // bán trục lớn thật của quỹ đạo tương đối, theo bán kính Mặt Trời
  S.aRsun = function () {
    const B = this.sys();
    return ((B.K[0] + B.K[1]) * B.P * 86400 * Math.sqrt(1 - B.e * B.e)) / (TAU * Math.sin(B.i * RAD)) / RSUN_KM;
  };
  S.starRad = function () { const B = this.sys(), a = this.aRsun(); return B.R ? B.R.map((R) => Math.max(0.03, R / a)) : [0.05, 0.05]; };
  S.massFrom = function (K1, K2) {
    const B = this.sys(), f = MK * (1 - B.e * B.e) ** 1.5 * (K1 + K2) ** 2 * B.P, s3 = Math.sin(this.incl() * RAD) ** 3;
    return { ms: [f * K2, f * K1], m: [(f * K2) / s3, (f * K1) / s3] };
  };
  // ánh sáng mỗi sao ở bước sóng nm (tương đối)
  S.lightAt = function (nm) { const B = this.sys(); return B.T.map((T, j) => (B.R ? B.R[j] ** 2 : 1) * planck(nm, T)); };

  // ---------- Bố cục ----------
  S.layoutBin = function () {
    const w = this.W, h = this.H;
    if (this.wide) {
      // đồ thị vận tốc thay màn hình phổ, ô phóng to giữ nguyên; khung quỹ đạo chiếm phần bên trái, dưới ô câu hỏi
      const q = document.querySelector('.stage-q'), qb = q && q.offsetHeight ? q.offsetTop + q.offsetHeight + 10 : 78;
      this.box3 = { x: 10, y: qb, w: Math.max(140, this.scr.x0 - 34), h: Math.max(140, h - qb - 12) };
    } else {
      const y0 = this.scr.y0;
      this.scr = { x0: w * 0.03, x1: w * 0.97, y0, y1: y0 + clamp(h * 0.27, 130, 230) };
      const zy = this.scr.y1 + 10;
      this.zoom = { x0: w * 0.03, x1: w * 0.97, y0: zy, y1: zy + clamp(h * 0.15, 70, 104) };
      const by = this.zoom.y1 + 10;
      this.box3 = { x: 0, y: by, w, h: Math.max(100, h - by - 4) };
    }
    this.place3d();
  };
  S.place3d = function () {
    if (this.b3 && this.box3) this.b3.place(this.big3d ? { x: 0, y: 0, w: this.W, h: this.H } : this.box3);
  };

  // ---------- Cập nhật ----------
  S.updateBin = function (dt, t) {
    const B = this.sys();
    if (this.play && !this.drag) this.bt += (dt * B.P) / CYCLE[this.speed];
    this.orb = this.orbitAt(this.bt);
    if (this.auto && this.play && this.bt >= this.autoNext) this.capture(true);
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.t = t;
    if ((this.stT -= dt) <= 0) { this.stT = 0.2; this.statusBin(); }
  };

  // ---------- Phổ chồng của hai sao ----------
  S.binNorm = function (B) {
    if (B._n) return B._n;
    let m = 0;
    for (let nm = 380; nm <= 780; nm += 4) m = Math.max(m, (B.R ? B.R[0] ** 2 : 1) * planck(nm, B.T[0]) + (B.R ? B.R[1] ** 2 : 1) * planck(nm, B.T[1]));
    return (B._n = m);
  };
  S.binFlux = function (minFw = 0) {
    const B = this.sys(), o = this.orb || this.orbitAt(this.bt);
    const comps = [0, 1].map((j) => {
      const act = [];
      for (const l of D.starLines) {
        if (l.tell) continue;
        const d = at(l.k, B.ci[j]); if (d <= 0.004) continue;
        act.push({ l, d, x: l.nm * (1 + o.v[j] / C_KMS), fw: Math.max(fwOf(l, B.ci[j]), minFw) });
      }
      return { act, T: B.T[j], wt: B.R ? B.R[j] ** 2 : 1 };
    });
    const tell = this.earthA > 0.004 ? D.starLines.filter((l) => l.tell).map((l) => ({ l, d: l.k * this.earthA, x: l.nm, fw: Math.max(0.35, minFw) })) : [];
    const n = this.binNorm(B);
    const cont = (nm) => (comps[0].wt * planck(nm, comps[0].T) + comps[1].wt * planck(nm, comps[1].T)) / n;
    const fn = (nm) => {
      let f = 0;
      for (const cp of comps) {
        let g = cp.wt * planck(nm, cp.T);
        for (const a of cp.act) { const pr = prof(a.l, nm - a.x, a.fw); if (pr > 0) g *= 1 - 0.92 * a.d * pr; }
        f += g;
      }
      f /= n;
      for (const a of tell) { const pr = prof(a.l, nm - a.x, a.fw); if (pr > 0) f *= 1 - 0.92 * a.d * pr; }
      return f;
    };
    fn.cont = cont; fn.comps = comps; fn.tell = tell;
    return fn;
  };
  S.spectrumBin = function () {
    const bw = AL.Spectrum.w ? AL.Spectrum.w - 80 : 800, F = this.binFlux((2 * 400) / Math.max(200, bw));
    const absorb = [];
    F.comps.forEach((cp, j) => {
      for (const a of cp.act) {
        const L = this.lightAt(a.l.nm), share = L[j] / (L[0] + L[1]);
        // d chỉ dùng để chọn vạch khi rê chuột và đặt nhãn; độ tối thật nằm trong hàm cont
        absorb.push({ id: a.l.id, nm: a.x, d: a.d * Math.sqrt(share), w: a.l.w || 0, who: 'AB'[j] });
      }
    });
    for (const a of F.tell) absorb.push({ id: a.l.id, nm: a.x, d: a.d, w: a.l.w || 0 });
    return { lines: [], refs: [], cont: F, alpha: 1, absorb };
  };

  // ---------- Ô phóng to: vạch đôi ----------
  S.zoomLineBin = function () {
    const B = this.sys(), sel = AL.store.state.line, l = sel && BY_ID.get(sel);
    if (l && !l.tell && !l.w && Math.max(at(l.k, B.ci[0]), at(l.k, B.ci[1])) > 0.05) return l;
    return BY_ID.get(B.line);
  };
  // cửa sổ vận tốc cố định theo quỹ đạo công bố (không đổi theo góc nghiêng giả định) để thấy vạch tách ít đi
  S.zoomCfg = function () {
    const B = this.sys(), Kt = Math.max(B.K[0], B.K[1]) * (1 + B.e);
    const lo = Math.min(0, B.g - Kt), hi = Math.max(0, B.g + Kt), hv = ((hi - lo) / 2) * 1.2;
    return { line: this.zoomLineBin(), vc: (lo + hi) / 2, hv, fwv: hv * 0.2 };
  };

  // ---------- Vẽ ----------
  S.drawBin = function (c) {
    if (!this.orb) this.orb = this.orbitAt(this.bt);
    if (!(this.b3 && this.on3d)) this.drawOrbit2D(c);
    this.drawRV(c);
    this.drawZoomBin(c);
  };

  // Khung quỹ đạo phẳng (khi chưa tải được 3D): nhìn chếch từ trên xuống, Trái Đất ở bên phải
  S.drawOrbit2D = function (c) {
    const b = this.box3, o = this.orb, B = this.sys(); if (!b) return;
    const tilt = 0.42, cp = Math.cos(tilt), sp = Math.sin(tilt);
    const k = Math.min(b.w * 0.26, b.h * 0.3), cx = b.x + b.w * 0.4, cy = b.y + b.h * 0.52;
    const P = (p) => { const x = -p[2], y = p[1], z = p[0]; return [cx + k * x, cy - k * (y * cp - z * sp), z * cp + y * sp]; };
    c.save(); c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 12); c.clip();
    c.fillStyle = 'rgba(8,11,20,.55)'; c.fillRect(b.x, b.y, b.w, b.h);
    // hướng nhìn về Trái Đất
    const ex = b.x + b.w - 16;
    c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(b.x + 12, cy); c.lineTo(ex - 6, cy); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(ex, cy); c.lineTo(ex - 9, cy - 5); c.lineTo(ex - 9, cy + 5); c.closePath(); c.fill();
    if (this.opt.names) AL.tag(c, 'Earth →', ex - 4, cy - 16, { align: 'right', font: `500 11px ${BODY}`, color: '#dfe6f0' });
    // quỹ đạo
    this.orbitPath().forEach((pts, j) => {
      c.strokeStyle = AL.rgba(rgbOf(COL[j]), 0.5); c.lineWidth = 1.3; c.beginPath();
      pts.forEach((p, n) => { const [x, y] = P(p); n ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.stroke();
    });
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx - 5, cy); c.lineTo(cx + 5, cy); c.moveTo(cx, cy - 5); c.lineTo(cx, cy + 5); c.stroke();
    // hai sao, vẽ sao xa trước
    const rad = this.starRad();
    [0, 1].map((j) => { const [x, y, d] = P(o.pos[j]); return { j, x, y, d }; }).sort((a, q) => a.d - q.d).forEach(({ j, x, y }) => {
      const R = Math.max(5, k * rad[j]), col = bbRGB(B.T[j]);
      const g = c.createRadialGradient(x, y, R * 0.3, x, y, R * 3);
      g.addColorStop(0, AL.rgba(col, 0.35)); g.addColorStop(1, AL.rgba(col, 0));
      c.fillStyle = g; c.fillRect(x - R * 3, y - R * 3, R * 6, R * 6);
      c.fillStyle = hex(AL.mixRGB(col, [255, 255, 255], 0.3)); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
      if (this.opt.names) AL.tag(c, 'AB'[j], x, y - R - 12, { align: 'center', font: `700 11px ${DISP}`, color: COL[j] });
    });
    c.restore();
  };

  // Đồ thị vận tốc xuyên tâm theo thời gian (hai chu kỳ; điểm đo xếp theo t mod 2P nên lặp lại đúng chỗ)
  S.drawRV = function (c) {
    const s = this.scr, B = this.sys(), W = s.x1 - s.x0, H = s.y1 - s.y0, pad = 14, hdr = 22, o = this.orb;
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 24;
    const bodyG = c.createLinearGradient(0, s.y0, 0, s.y1);
    bodyG.addColorStop(0, '#171c27'); bodyG.addColorStop(1, '#090c12');
    c.fillStyle = bodyG; c.beginPath(); c.roundRect(s.x0 - 6, s.y0 - 6, W + 12, H + 12, 16); c.fill();
    c.restore();
    c.fillStyle = '#010103'; c.beginPath(); c.roundRect(s.x0, s.y0, W, H, 11); c.fill();
    // tiêu đề · thời gian
    const hy = s.y0 + hdr / 2 + 3;
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    const title = W > 360 ? 'RADIAL-VELOCITY CURVE' : 'RADIAL VELOCITY';
    c.fillText(title, s.x0 + pad, hy);
    c.font = `600 10.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = this.play ? '#dfe6f0' : '#ffd2a8';
    c.fillText(`t = ${fmt(this.bt, 1)} days${this.play ? '' : ' · paused'}`, s.x1 - pad, hy);

    const span = 2 * B.P, Kt = Math.max(B.K[0], B.K[1]) * (1 + B.e) * 1.12;
    const vlo = Math.min(B.g - Kt, 0), vhi = Math.max(B.g + Kt, 0);
    const px0 = s.x0 + 44, px1 = s.x1 - pad, py0 = s.y0 + hdr + 18, py1 = s.y1 - 26;
    const X = (t) => px0 + ((((t % span) + span) % span) / span) * (px1 - px0);
    const Y = (v) => py1 - ((v - vlo) / (vhi - vlo)) * (py1 - py0);
    this.rvBox = { x0: px0, x1: px1, y0: py0, y1: py1, span };
    // chú thích ký hiệu
    c.font = `500 9.5px ${BODY}`; c.textBaseline = 'middle'; c.textAlign = 'left';
    {
      const items = [['A', 0], ['B', 1], ['blended', 2]], ly = s.y0 + hdr + 6;
      let x = px1;
      for (let n = items.length - 1; n >= 0; n--) {
        const [txt, kind] = items[n], label = kind < 2 ? 'star ' + txt : 'lines blended', tw = c.measureText(label).width;
        x -= tw; c.fillStyle = 'rgba(200,210,225,.75)'; c.fillText(label, x, ly);
        x -= 9; this.mark(c, x, ly, kind, 3); x -= 14;
      }
    }
    // lưới, trục
    c.font = `500 9.5px ${MONO}`; c.textAlign = 'right'; c.textBaseline = 'middle';
    const ys = niceStep(vhi - vlo, Math.max(3, Math.round((py1 - py0) / 34)));
    for (let v = Math.ceil(vlo / ys) * ys; v <= vhi + 1e-9; v += ys) {
      const y = Math.round(Y(v)) + 0.5;
      c.fillStyle = v === 0 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.06)'; c.fillRect(px0, y - 0.5, px1 - px0, 1);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(v > 0 ? '+' + v : v < 0 ? '−' + -v : '0', px0 - 6, y);
    }
    c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${MONO}`;
    c.fillText('km/s', s.x0 + pad - 4, py0 - 4);
    const xs = niceStep(span, Math.max(3, Math.round((px1 - px0) / 70)));
    c.textAlign = 'center'; c.textBaseline = 'top'; c.font = `500 9.5px ${MONO}`;
    for (let t = 0; t <= span + 1e-9; t += xs) {
      const x = px0 + (t / span) * (px1 - px0);
      c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x - 0.5, py0, 1, py1 - py0);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(t, xs < 1 ? 1 : 0), x, py1 + 5);
    }
    c.textAlign = 'right'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`;
    c.fillText('days', px1, py1 + 15);
    // một chu kỳ P
    const xP = px0 + 0.5 * (px1 - px0);
    c.setLineDash([2, 4]); c.strokeStyle = 'rgba(255,214,150,.35)'; c.beginPath(); c.moveTo(xP, py0); c.lineTo(xP, py1); c.stroke(); c.setLineDash([]);
    c.font = `600 9.5px ${MONO}`; c.fillStyle = 'rgba(255,214,150,.75)'; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(`P = ${fmt(B.P, B.P < 10 ? 2 : 1)} days`, xP + 4, py0 + 2);
    // vận tốc khối tâm γ
    if (Math.abs(Y(B.g) - Y(0)) > 8) {
      const y = Y(B.g);
      c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(px0, y); c.lineTo(px1, y); c.stroke(); c.setLineDash([]);
      c.font = `600 9.5px ${MONO}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.textAlign = 'left'; c.textBaseline = 'bottom';
      c.fillText(`γ = ${sgn(B.g)}`, px0 + 4, y - 2);
    }
    c.save(); c.beginPath(); c.rect(px0 - 6, py0 - 6, px1 - px0 + 12, py1 - py0 + 12); c.clip();
    // đường cong lý thuyết
    if (this.optB.model) {
      const pts = this.modelCurve();
      [0, 1].forEach((j) => {
        c.strokeStyle = AL.rgba(rgbOf(COL[j]), 0.55); c.lineWidth = 1.3; c.setLineDash([5, 4]); c.beginPath();
        pts.forEach((p, n) => { const x = px0 + (p[0] / span) * (px1 - px0), y = Y(p[1 + j]); n ? c.lineTo(x, y) : c.moveTo(x, y); });
        c.stroke(); c.setLineDash([]);
      });
    }
    // điểm đo
    for (const m of this.meas) {
      const x = X(m.t);
      if (m.blend) this.mark(c, x, Y(m.vm), 2, 3.4);
      else { this.mark(c, x, Y(m.v[0]), 0, 3.4); this.mark(c, x, Y(m.v[1]), 1, 3.4); }
    }
    const last = this.meas[this.meas.length - 1];
    if (last && this.flash > 0) {
      const r = 4 + (1 - this.flash) * 10, x = X(last.t);
      c.strokeStyle = `rgba(255,255,255,${(this.flash * 0.8).toFixed(2)})`; c.lineWidth = 1.5;
      for (const v of last.blend ? [last.vm] : last.v) { c.beginPath(); c.arc(x, Y(v), r, 0, TAU); c.stroke(); }
    }
    // thời điểm hiện tại
    const xc = X(this.bt);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(xc - 0.5, py0, 1, py1 - py0);
    [0, 1].forEach((j) => {
      const y = Y(o.v[j]);
      c.strokeStyle = COL[j]; c.lineWidth = 1.6; c.beginPath(); c.arc(xc, y, 6, 0, TAU); c.stroke();
    });
    c.restore();
    if (!this.meas.length) {
      const cx = (px0 + px1) / 2, cy = (py0 + py1) / 2;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(1,1,3,.6)'; c.fillRect(cx - 150, cy - 20, 300, 40);
      c.font = `500 12px ${BODY}`; c.fillStyle = 'rgba(210,218,230,.8)';
      c.fillText('Click “Take spectrum” to measure the two stars’ velocities', cx, cy - 8, px1 - px0 - 12);
      c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.55)';
      c.fillText('drag on the graph to scrub through time', cx, cy + 10, px1 - px0 - 12);
    }
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.roundRect(s.x0 + 0.5, s.y0 + 0.5, W - 1, H - 1, 11); c.stroke();
  };
  // ký hiệu: 0 = sao A (tròn) · 1 = sao B (thoi) · 2 = vạch chập (tròn rỗng)
  S.mark = function (c, x, y, kind, r) {
    if (kind === 2) { c.strokeStyle = 'rgba(200,210,225,.8)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); return; }
    c.fillStyle = COL[kind]; c.beginPath();
    if (kind === 0) c.arc(x, y, r, 0, TAU);
    else { const q = r * 1.25; c.moveTo(x, y - q); c.lineTo(x + q, y); c.lineTo(x, y + q); c.lineTo(x - q, y); c.closePath(); }
    c.fill();
  };

  S.drawZoomBin = function (c) {
    const z = this.zoom, W = z.x1 - z.x0, H = z.y1 - z.y0, pad = 14, hdr = this.opt.names && H > 84 ? 28 : 20, B = this.sys(), o = this.orb;
    const cfg = this.zoomCfg(), Ln = cfg.line, l0 = Ln.nm, nmOf = (v) => l0 * (1 + v / C_KMS);
    const a0 = nmOf(cfg.vc - cfg.hv), a1 = nmOf(cfg.vc + cfg.hv);
    const X = (nm) => z.x0 + pad + ((nm - a0) / (a1 - a0)) * (W - pad * 2);
    c.fillStyle = '#05070c'; c.beginPath(); c.roundRect(z.x0, z.y0, W, H, 10); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.stroke();
    // tiêu đề bên trái, vận tốc hai sao bên phải; hẹp thì bỏ bớt chữ
    const hy = z.y0 + 12, name = `${Ln.lab} ${fmt(l0, 1)} nm`;
    const fit = (str, font) => { c.font = font; return c.measureText(str).width; };
    const FT = `700 10px ${DISP}`, FD = `600 10.5px ${MONO}`, room = W - pad * 2 - 16;
    let title = 'ZOOM · ' + name, right = `A ${sgn(o.v[0])} · B ${sgn(o.v[1])} km/s`;
    if (fit(title, FT) + fit(right, FD) > room) title = name;
    if (fit(title, FT) + fit(right, FD) > room) right = `A ${sgn(o.v[0], 0)} · B ${sgn(o.v[1], 0)}`;
    c.font = FT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)'; c.fillText(title, z.x0 + pad, hy);
    c.font = FD; c.textAlign = 'right'; c.fillStyle = '#dfe6f0'; c.fillText(right, z.x1 - pad, hy);
    const sy0 = z.y0 + hdr + 6, sy1 = z.y1 - 28;
    if (sy1 - sy0 < 8) return;
    // dải phổ: ánh sáng hai sao cộng lại, mỗi sao một bộ vạch ở vận tốc của nó (bề rộng vạch thu hẹp: minh họa)
    // độ đậm được nâng để vạch đang đo đạt cỡ 0,85 (minh họa); tỉ lệ ánh sáng giữa hai sao giữ nguyên, nên vạch vẫn nhạt
    // đi khi tách đôi và đậm lại khi chập
    const fw = (cfg.fwv / C_KMS) * l0, Lt = this.lightAt(l0), wt = Lt.map((x) => x / (Lt[0] + Lt[1]));
    const boost = 0.85 / Math.max(0.05, at(Ln.k, B.ci[0]), at(Ln.k, B.ci[1]));
    const comp = [0, 1].map((j) => D.starLines.filter((q) => !q.tell && !q.w && Math.abs(q.nm - l0) < (a1 - a0)).map((q) => ({ x: q.nm * (1 + o.v[j] / C_KMS), d: Math.min(1, at(q.k, B.ci[j]) * boost) })));
    const flux = (nm) => {
      let f = 0;
      comp.forEach((ls, j) => { let g = 1; for (const q of ls) g *= 1 - 0.92 * q.d * Math.exp(-2.7726 * ((nm - q.x) / fw) ** 2); f += wt[j] * g; });
      return f;
    };
    AL.specStrip(c, X(a0), X(a1), sy0, sy1, a0, a1, (nm) => 0.06 + 0.94 * flux(nm));
    // đường độ sáng vẽ đè lên dải: vạch tối thành chỗ lõm, dễ đọc vị trí hơn trên nền màu đậm
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.beginPath();
    for (let x = X(a0); x <= X(a1); x += 1.5) {
      const nm = a0 + ((x - X(a0)) / (X(a1) - X(a0))) * (a1 - a0), y = sy0 + 3 + (1 - flux(nm)) * (sy1 - sy0 - 6);
      x === X(a0) ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
    if (this.flash > 0) { c.fillStyle = `rgba(255,255,255,${(this.flash * 0.28).toFixed(3)})`; c.fillRect(X(a0), sy0, X(a1) - X(a0), sy1 - sy0); }
    // vạch phòng thí nghiệm (nét đứt) và vị trí vạch của từng sao (tam giác + chữ)
    const xl = X(l0);
    c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(xl, sy0 - 3); c.lineTo(xl, sy1 + 3); c.stroke(); c.setLineDash([]);
    const xs = o.v.map((v) => X(nmOf(v))), close = Math.abs(xs[0] - xs[1]) < 16;
    xs.forEach((x, j) => {
      c.fillStyle = COL[j];
      c.beginPath(); c.moveTo(x - 5, sy0 - 6); c.lineTo(x + 5, sy0 - 6); c.lineTo(x, sy0); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x - 4, sy1 + 6); c.lineTo(x + 4, sy1 + 6); c.lineTo(x, sy1); c.closePath(); c.fill();
      if (hdr > 20) {
        // hai vạch sát nhau: đẩy chữ A, B sang hai bên cho khỏi đè
        const left = x < xs[1 - j] || (x === xs[1 - j] && j === 0);
        c.font = `700 10px ${DISP}`; c.textAlign = 'center'; c.textBaseline = 'bottom';
        c.fillText('AB'[j], close ? x + (left ? -9 : 9) : x, sy0 - 7);
      }
    });
    // thang bước sóng
    const step = niceStep(a1 - a0, 4), dec = Math.max(1, Math.min(3, -Math.floor(Math.log10(step))));
    c.font = `500 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'top';
    for (let nm = Math.ceil(a0 / step) * step; nm <= a1 + 1e-9; nm += step) {
      const x = X(nm); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 0.5, sy1 + 8, 1, 3);
      c.fillStyle = 'rgba(190,200,215,.55)'; c.fillText(fmt(nm, dec), x, sy1 + 12);
    }
    if (this.opt.names && hdr > 20 && xl > z.x0 + pad + 2) {
      c.font = `500 9.5px ${BODY}`; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(255,255,255,.6)';
      const leftOk = xl < z.x1 - 120;
      c.textAlign = leftOk ? 'left' : 'right';
      // nhãn đặt phía không có chữ A/B
      const busy = xs.some((x) => (leftOk ? x > xl && x < xl + 110 : x < xl && x > xl - 110));
      if (!busy) c.fillText(leftOk ? ' laboratory' : 'laboratory ', xl + (leftOk ? 3 : -3), sy0 - 1);
    }
  };

  // ---------- Đo đạc ----------
  S.capture = function (auto) {
    if (!this.bin) return;
    const o = this.orb || this.orbitAt(this.bt), B = this.sys(), cfg = this.zoomCfg();
    // hai vạch cách nhau chưa tới cỡ bề rộng vạch thì chập vào nhau: chỉ đo được một vận tốc trung bình
    const blend = Math.abs(o.v[0] - o.v[1]) < cfg.fwv * 0.8;
    const m = { t: this.bt, v: o.v.slice(), blend };
    if (blend) { const L = this.lightAt(cfg.line.nm); m.vm = (L[0] * o.v[0] + L[1] * o.v[1]) / (L[0] + L[1]); }
    this.meas.push(m); if (this.meas.length > MAXPTS) this.meas.shift();
    this.autoNext = this.bt + (B.P / 18) * (0.8 + 0.4 * Math.random());
    this.flash = 1;
    this.paintRes(); this.checkWin(); AL.app.renderChallenge();
    if (auto) return;
    if (blend && !this.said.blend) { this.said.blend = true; AL.app.say('Right now the two lines overlap, so the stars’ velocities cannot be told apart. The hollow point is only the average velocity, close to the barycentre velocity γ.', 'think'); }
    else if (!this.said.first) { this.said.first = true; AL.app.say('Each spectrum gives a pair of points: the velocity of star A (circle) and of star B (diamond). Take spectra at many different times to see the two curves.'); }
  };
  S.analyze = function () {
    const pts = this.meas.filter((m) => !m.blend);
    if (pts.length < 2) return null;
    const ext = (j) => pts.reduce(([lo, hi], m) => [Math.min(lo, m.v[j]), Math.max(hi, m.v[j])], [Infinity, -Infinity]);
    const [a0, a1] = ext(0), [b0, b1] = ext(1), K = [(a1 - a0) / 2, (b1 - b0) / 2];
    if (!(K[0] > 0.05 && K[1] > 0.05)) return { n: pts.length, K, weak: true };
    const B = this.sys(), M = this.massFrom(K[0], K[1]);
    const err = Math.max(Math.abs(M.m[0] / B.M[0] - 1), Math.abs(M.m[1] / B.M[1] - 1));
    return { n: pts.length, K, ...M, err };
  };
  S.checkWin = function () {
    const A = this.analyze(), B = this.sys();
    if (this.wonB || !A || A.weak || A.n < 4 || A.err >= 0.05) return;
    this.wonB = true;
    AL.app.win(`Weighed! ${B.name}: star A is about ${fmt(A.m[0], 2)} M☉ and star B about ${fmt(A.m[1], 2)} M☉, within 5% of the published result.`);
  };
  S.clearMeas = function () { this.meas = []; this.flash = 0; this.paintRes(); AL.app.renderChallenge(); };

  // ---------- Điều khiển ----------
  S.setBin = function (on, quiet) {
    if (this.bin === on) return;
    this.bin = on; this.myst = null; this.refHover = null;
    AL.store.set({ line: null });
    const q = document.getElementById('stage-q'); if (q) q.textContent = this.question;
    const cv = document.getElementById('sim'); if (cv) cv.setAttribute('aria-label', 'Experiment: ' + this.question);
    this.layout(); this.waves = [];
    if (on) this.orb = this.orbitAt(this.bt);
    this.show3d(on);
    if (quiet) return;
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
    if (on && !this.binSeen) { this.binSeen = true; AL.app.say('Many “stars” are really two stars orbiting each other. Click “Take spectrum” a few times: the dark lines split and merge again, and from that we can weigh each star!'); }
  };
  S.setSys = function (id) {
    if (id === this.sysId) return;
    this.sysId = id; this.meas = []; this.iDeg = null; this.bt = 0; this.autoNext = 0; this.flash = 0;
    AL.store.set({ line: null });
    this.orb = this.orbitAt(this.bt);
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
    const B = this.sys();
    AL.app.say(`${B.name}: ${B.blurb}`);
  };
  S.setPlay = function (p) {
    this.play = p;
    const b = this.playBtn;
    if (b && b.isConnected) { b.textContent = p ? '⏸ Pause' : '▶ Resume'; b.setAttribute('aria-pressed', String(!p)); }
  };
  S.setAuto = function (v) { this.auto = v; this.autoNext = this.bt; if (v && !this.play) this.setPlay(true); };
  S.iText = function () {
    const i = this.incl();
    return `${fmt(i, 1)}° · sin i = ${fmt(Math.sin(i * RAD), 2)}`;
  };
  S.setIncl = function (v, sync) {
    const B = this.sys(), was = this.incl();
    this.iDeg = v == null || Math.abs(v - B.i) < 0.26 ? null : v;
    if (this.incl() === was) return;
    if (this.meas.length) { this.meas = []; if (!this.said.incl) { this.said.incl = true; AL.app.say('Changing the inclination changes the measured radial velocities, so the old measurements have been cleared. See whether the lines still split when i is near 0°!', 'think'); } }
    this.orb = this.orbitAt(this.bt);
    if (this.iSlider) sync ? this.iSlider.sync(this.incl(), this.iText()) : this.iSlider.setValue(this.iText());
    this.paintRes(); AL.app.renderChallenge(); this.updateExplain();
  };
  S.scrub = function (x) {
    const r = this.rvBox; if (!r) return;
    const f = clamp((x - r.x0) / (r.x1 - r.x0), 0, 0.9999), base = Math.floor(this.bt / r.span) * r.span;
    this.bt = base + f * r.span; this.orb = this.orbitAt(this.bt); this.statusBin();
  };
  S.pointerBin = function (type, x, y) {
    const r = this.rvBox, inPlot = r && x >= r.x0 - 6 && x <= r.x1 + 6 && y >= r.y0 - 12 && y <= r.y1 + 12;
    if (type === 'down' && inPlot) { this.drag = true; this.setPlay(false); this.scrub(x); return true; }
    if (type === 'move') { if (this.drag) this.scrub(x); AL.app.cursor(inPlot || this.drag ? 'ew-resize' : 'default'); }
    if (type === 'up' || type === 'leave') this.drag = false;
  };

  // ---------- Khung 3D (tải three.js khi cần) ----------
  S.show3d = function (on) {
    this.on3d = !!on && this.bin;
    if (!this.on3d && this.big3d) { this.big3d = false; if (this.b3) this.b3.setBig(false); }
    if (this.b3) { this.b3.show(this.on3d); if (this.on3d) this.place3d(); return; }
    if (!this.on3d || this.b3fail || this.b3load) return;
    this.b3load = import(new URL('js/binary3d.js', document.baseURI).href)
      .then((mod) => {
        this.b3 = mod.create(document.getElementById('canvas-wrap'), () => this.state3d(), { onBig: (b) => { this.big3d = b; this.place3d(); } });
        this.place3d();
        this.b3.show(this.on3d);
      })
      .catch(() => { this.b3fail = true; if (this.bin) AL.app.say('Your browser does not support 3D (WebGL), so the orbit is drawn flat.'); })
      .finally(() => { this.b3load = null; });
  };
  S.scaleNote = function () {
    const B = this.sys();
    return `Orbit to true scale (semi-major axis ≈ ${fmt(this.aRsun(), 0)} solar radii) · ${B.R ? 'star sizes also to scale' : 'star sizes: illustrative'} · one ${fmt(B.P, 1)}-day orbit sped up to ${CYCLE[this.speed]} seconds`;
  };
  S.state3d = function () {
    const B = this.sys(), o = this.orb || this.orbitAt(this.bt), inc = this.incl();
    return {
      key: this.sysId + '|' + inc, sys: this.sysId, i0: B.i, pos: o.pos, vel: o.vel,
      vref: (Math.max(B.K[0], B.K[1]) / Math.sin(B.i * RAD)) * (1 + B.e),
      path: () => this.orbitPath(), rad: this.starRad(), col: B.T.map((T) => hex(bbRGB(T))), tag: COL,
      i: inc, arrows: this.optB.arrows, names: this.opt.names,
      txt: { i: `i = ${fmt(inc, 1)}°`, note: this.scaleNote() },
    };
  };

  // ---------- Trạng thái, giải thích, bảng điều khiển ----------
  S.statusBin = function (force) {
    const B = this.sys(), o = this.orb || this.orbitAt(this.bt);
    const main = `<span class="rk">A+B</span> ${B.name} · t = ${fmt(this.bt, 1)} days<span class="rs">v<sub>A</sub> = ${sgn(o.v[0])} km/s · v<sub>B</sub> = ${sgn(o.v[1])} km/s</span>`;
    if (main === this._st && !force) return;
    this._st = main;
    AL.app.status(main, force ? 'Click <b>Take spectrum</b> or press <kbd>Space</kbd> to measure' : null);
  };
  S.explainBin = function () {
    const T = AL.term, B = this.sys();
    return `<p>Many “stars” are really two stars orbiting a common ${T('barycentre', 'barycenter')}. When star A approaches us, star B recedes, and vice versa, so each dark line splits in two and merges again on a regular cycle: this is a ${T('spectroscopic binary', 'sb2')}.</p>` +
      `<p><b>${B.name}</b> (${B.vi}). ${B.blurb}</p>` +
      `<p>Measuring the velocity many times gives two ${T('velocity curves', 'rvcurve')} in antiphase. The heavier star sits closer to the barycentre and so moves more slowly: the ${T('velocity semi-amplitude', 'semiamp')} K is inversely proportional to mass, M<sub>A</sub> / M<sub>B</sub> = K<sub>B</sub> / K<sub>A</sub>. Add the period P and Kepler’s law gives M sin³i. A spectrum measures only the velocity along our line of sight, so the orbit’s ${T('inclination', 'inclination')} i must be known before each star can be weighed.</p>` +
      `<p class="src">Sources: ${B.src} The orbit is computed with Kepler’s laws from these parameters. ${B.tnote ? B.tnote + ' ' : ''}Line strengths and widths are illustrative.</p>`;
  };
  S.paintRes = function () {
    const el = this.resEl; if (!el || !el.isConnected) return;
    const B = this.sys(), A = this.analyze(), nBl = this.meas.filter((m) => m.blend).length, inc = this.incl();
    const src = `<p class="note">P = ${fmt(B.P, 2)} days and e = ${fmt(B.e, B.e < 0.01 ? 4 : 2)} come from the published source; ${this.iDeg == null ? `i = ${fmt(inc, 1)}° was measured by another method` : `i = ${fmt(inc, 1)}° is an assumed angle`}.</p>`;
    if (!A || A.weak) {
      el.innerHTML = (A && A.weak
        ? '<p class="note">The two stars’ lines are not split enough to measure the velocity semi-amplitude. At this inclination the spectrum barely shows that this is a binary.</p>'
        : '<p class="note">Not enough measurements yet. Take spectra many times, especially when the two lines are furthest apart, to find each star’s velocity semi-amplitude K.</p>') + src;
      return;
    }
    const ok = A.n >= 4 && A.err < 0.05;
    const full = AL.store.state.mode === 'full';
    el.innerHTML =
      `<dl class="kv">` +
      `<dt>Measurements</dt><dd>${A.n}${nBl ? ` <span class="muted">· plus ${nBl} with blended lines</span>` : ''}</dd>` +
      `<dt>Semi-amplitude K</dt><dd>K<sub>A</sub> ≈ <b>${fmt(A.K[0], 1)}</b> · K<sub>B</sub> ≈ <b>${fmt(A.K[1], 1)}</b> km/s</dd>` +
      `<dt>Mass ratio</dt><dd>M<sub>B</sub> / M<sub>A</sub> = K<sub>A</sub> / K<sub>B</sub> ≈ <b>${fmt(A.K[0] / A.K[1], 2)}</b></dd>` +
      `<dt>M sin³i</dt><dd>A ≈ ${fmt(A.ms[0], 2)} · B ≈ ${fmt(A.ms[1], 2)} M☉</dd>` +
      `<dt>Masses</dt><dd><b>M<sub>A</sub> ≈ ${fmt(A.m[0], 2)} · M<sub>B</sub> ≈ ${fmt(A.m[1], 2)} M☉</b></dd>` +
      `<dt>Published</dt><dd>${fmt(B.M[0], 2)} · ${fmt(B.M[1], 2)} M☉ <span class="${ok ? 'bin-ok' : 'muted'}">· off by ${fmt(A.err * 100, 1)}%</span></dd>` +
      `</dl>` +
      (ok ? '<p class="bin-ok">✓ Error under 5%: you have weighed two stars!</p>' : '<p class="note">Measure more near the peaks and troughs of both curves to make K more accurate: a small error in K becomes about three times as large in the mass.</p>') +
      src +
      (full ? `<p class="note">M<sub>A</sub> sin³i = ${fmt(1.0361, 4)} × 10⁻⁷ · (1 − e²)<sup>3/2</sup> · (K<sub>A</sub> + K<sub>B</sub>)² · K<sub>B</sub> · P, with K in km/s, P in days and M in solar masses; for M<sub>B</sub>, swap K<sub>B</sub> for K<sub>A</sub>.</p>` : '');
  };
  S.binTable = function () {
    const B = this.sys(), f = (x) => fmt(x, decOf(x));
    const rows = [
      ['Period P', `${f(B.P)} days`],
      ['Eccentricity e', f(B.e)],
      ['Argument of periastron ω of star A', `${f(B.w)}°`],
      ['Semi-amplitude K<sub>A</sub> · K<sub>B</sub>', `${f(B.K[0])} · ${f(B.K[1])} km/s`],
      ['Barycentre velocity γ', `${sgn(B.g, decOf(B.g))} km/s`],
      ['Inclination i', `${f(B.i)}°`],
      ['Masses M<sub>A</sub> · M<sub>B</sub>', `${f(B.M[0])} · ${f(B.M[1])} M☉`],
      ['Radii R<sub>A</sub> · R<sub>B</sub>', B.R ? `${f(B.R[0])} · ${f(B.R[1])} R☉` : 'not given by the source'],
      ['Temperatures T<sub>A</sub> · T<sub>B</sub>', `${kfmt(B.T[0])} · ${kfmt(B.T[1])} K${B.tnote ? ' (typical)' : ''}`],
    ].map(([k, v]) => ({ cells: [k, v] }));
    return AL.ui.table(['Parameter', 'Value'], rows);
  };
  S.panelBin = function () {
    const ui = AL.ui, h = AL.h, B = this.sys(), full = AL.store.state.mode === 'full';
    const grid = ui.elGrid(D.BIN_ORDER, this.sysId, (id) => this.setSys(id), { sub: (id) => `P = ${fmt(D.binaries[id].P, 1)} days` });
    grid.classList.add('el-grid-3');
    const playBtn = h('button', { type: 'button', class: 'btn-ghost btn-play', 'aria-pressed': String(!this.play), onclick: () => this.setPlay(!this.play) }, this.play ? '⏸ Pause' : '▶ Resume');
    this.playBtn = playBtn;
    const speed = ui.seg([[0, 'Slow'], [1, 'Medium'], [2, 'Fast']], this.speed, (v) => { this.speed = v; AL.app.refreshPanel(); });
    speed.setAttribute('aria-label', 'Time speed');
    this.iSlider = ui.slider({ value: this.incl(), min: 5, max: 175, step: 0.5, label: 'Inclination i', valueText: this.iText(), ends: ['5°', '175°'], onInput: (v) => this.setIncl(v) });
    const res = h('div', { class: 'bin-res' }); this.resEl = res;
    const exp = ui.explain('Spectroscopic binary', this.explainBin(), 'spectra'); this.explainEl = exp.body;
    requestAnimationFrame(() => this.paintRes());
    return [
      ui.step(1, 'Choose a binary system', null, grid, ui.note(`${B.name}: ${B.vi}. The two stars are so close together that an ordinary telescope sees just one point of light.`)),
      ui.step(2, 'Measure velocities', ui.linkBtn('Clear measurements', () => this.clearMeas()),
        ui.primary('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>Take spectrum', () => this.capture(), 'Space'),
        h('div', { class: 'row bin-time' }, playBtn, speed),
        ui.check('Take a few spectra automatically each orbit', this.auto, (v) => this.setAuto(v)),
        ui.note(`Time is sped up: one orbit (${fmt(B.P, 2)} days) takes ${CYCLE[this.speed]} seconds. Pause, then drag on the graph to land exactly on a peak or trough.`)),
      ui.step(3, 'Orbital inclination', ui.linkBtn('Back to measured value', () => this.setIncl(null, true)), this.iSlider,
        ui.note('A spectrum only “sees” the velocity along our line of sight, equal to the true velocity times sin i. At 90° we see the orbit edge-on, so the lines split the most; near 0° or 180° we look straight down on it and the lines barely split. Changing the angle clears the old measurements.')),
      ui.step(4, 'Show on the simulation', null,
        ui.check('Model curves (from the published orbit)', this.optB.model, (v) => (this.optB.model = v)),
        ui.check('Velocity arrows in the 3D view', this.optB.arrows, (v) => (this.optB.arrows = v)),
        ui.check('O₂ lines of Earth’s atmosphere', this.opt.earth, (v) => (this.opt.earth = v)),
        ui.check('Labels', this.opt.names, (v) => (this.opt.names = v))),
      ui.block('Weigh two stars', res),
      exp,
      full ? ui.block('Published parameters · ' + B.name, this.binTable(), ui.note(B.src)) : null,
    ];
  };
  S.challengeBin = function () {
    const A = this.analyze();
    return {
      text: 'Weigh two stars: measure the masses of a binary system to within 5%',
      prog: this.wonB ? null : A && !A.weak ? `off by ${fmt(A.err * 100, 0)}%` : null,
      done: this.wonB,
      action: this.meas.length ? null : { label: 'Take spectrum', fn: () => this.capture() },
    };
  };
  S.peekBin = function () { return [AL.ui.primary('Take spectrum', () => this.capture())]; };
  S.binAccent = function () { return this.sys().color; };
  S.resetBin = function () {
    Object.assign(this, { bin: false, sysId: 'mizar', bt: 0, play: true, speed: 1, iDeg: null, meas: [], auto: false, autoNext: 0, wonB: false, flash: 0, drag: false, orb: null });
    this.optB = { model: false, arrows: true };
    this.show3d(false);
  };
})();
