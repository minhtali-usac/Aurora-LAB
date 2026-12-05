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
 * nếu không là minh họa; bề rộng vạch trong ô phóng to được thu hẹp để dễ đọc vị trí (minh họa).
 * Sao đôi che khuất: khoảng cách hai tâm trên bầu trời d = r √(cos²u + sin²u cos²i) (theo bán trục lớn a). Khi d < r_A + r_B
 * sao ở xa hơn bị che một phần; độ sáng bề mặt theo luật tối rìa bậc hai I(μ) = 1 − u(1 − μ) − v(1 − μ)², cộng theo
 * từng vòng tròn đồng tâm. Đường cong ánh sáng tính ở 550 nm; bỏ qua méo dạng do thủy triều và ánh sáng phản xạ giữa
 * hai sao. Người học khớp góc i của mô hình với các điểm đo để tìm i, rồi ghép với K để ra khối lượng thật. */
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
  const LC_NM = 550; // bước sóng tính đường cong ánh sáng
  const NB = 160; // số ô pha của đường cong ánh sáng đo được
  const LD0 = [0.3, 0.2]; // hệ số tối rìa khi nguồn không cho (minh họa)
  const FIT_TOL = 0.6; // độ: khớp được khi i của mô hình lệch dưới mức này

  const kepler = (M, e) => {
    let E = e < 0.8 ? M : Math.PI;
    for (let k = 0; k < 30; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-12) break; }
    return E;
  };
  const niceStep = (span, n) => { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)); for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * p) return m * p; return 10 * p; };
  const decOf = (x) => (String(x).split('.')[1] || '').length;
  const sgn = (v, d = 1) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v), d);
  const rgbOf = (h) => AL.hexRGB(h);
  // phần ánh sáng còn thấy của sao ở sau (bán kính R1) khi sao ở trước (R2) có tâm cách d trên bầu trời
  const occ = (R1, R2, d, u, v) => {
    if (d >= R1 + R2) return 1;
    const N = 60;
    let tot = 0, hid = 0;
    for (let k = 0; k < N; k++) {
      const r = ((k + 0.5) / N) * R1, m = 1 - Math.sqrt(1 - (r / R1) ** 2), w = (1 - u * m - v * m * m) * r;
      let f;
      if (d < 1e-9) f = r < R2 ? 1 : 0;
      else { const c = (r * r + d * d - R2 * R2) / (2 * r * d); f = c <= -1 ? 1 : c >= 1 ? 0 : Math.acos(c) / Math.PI; }
      tot += w; hid += w * f;
    }
    return 1 - hid / tot;
  };

  Object.assign(S, {
    sysId: 'mizar', bt: 0, play: true, speed: 1, iDeg: null, meas: [], auto: false, autoNext: 0,
    fitI: null, fitOK: false, wonE: false, phot: null,
    optB: { model: false, arrows: true, lc: true }, wonB: false, binSeen: false, said: {},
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
  // iDeg = null: chưa biết góc nghiêng nên chỉ có M sin³i
  S.massFrom = function (K1, K2, iDeg) {
    const B = this.sys(), f = MK * (1 - B.e * B.e) ** 1.5 * (K1 + K2) ** 2 * B.P;
    if (iDeg == null) return { ms: [f * K2, f * K1], m: null };
    const s3 = Math.sin(iDeg * RAD) ** 3;
    return { ms: [f * K2, f * K1], m: [(f * K2) / s3, (f * K1) / s3] };
  };
  // góc nghiêng dùng để cân: i người học khớp được; hệ che khuất (eb) thì phải tự tìm i; hệ khác dùng i đo bằng phương pháp khác
  S.iUse = function () {
    if (this.fitOK) return this.fitI;
    return this.sys().eb && this.iDeg == null ? null : this.incl();
  };
  // ánh sáng mỗi sao ở bước sóng nm (tương đối)
  S.lightAt = function (nm) { const B = this.sys(); return B.T.map((T, j) => (B.R ? B.R[j] ** 2 : 1) * planck(nm, T)); };

  // ---------- Che khuất · đường cong ánh sáng ----------
  S.ldOf = function () { return this.sys().ld || [LD0, LD0]; };
  // tỉ phần ánh sáng của mỗi sao ở 550 nm (đã tính tối rìa), tổng bằng 1
  S.lcLum = function () {
    const B = this.sys();
    if (B._lum) return B._lum;
    const ld = this.ldOf(), L = B.T.map((T, j) => (B.R ? B.R[j] ** 2 : 1) * planck(LC_NM, T) * (1 - ld[j][0] / 3 - ld[j][1] / 6));
    return (B._lum = L.map((x) => x / (L[0] + L[1])));
  };
  // ở thời điểm t, góc nghiêng iDeg: phần còn thấy của mỗi sao và độ sáng chung (1 = không che)
  S.lcAt = function (t, iDeg) {
    const B = this.sys(), e = B.e, i = iDeg * RAD;
    const ph = (((t / B.P) % 1) + 1) % 1, E = kepler(TAU * ph, e);
    const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    const r = 1 - e * Math.cos(E), u = nu + B.w * RAD;
    const d = r * Math.sqrt(Math.cos(u) ** 2 + (Math.sin(u) * Math.cos(i)) ** 2);
    const rad = this.starRad(), ld = this.ldOf(), L = this.lcLum(), vis = [1, 1];
    // sin u · sin i > 0: sao A ở xa hơn (Z dương), bị B che
    if (Math.sin(u) * Math.sin(i) > 0) vis[0] = occ(rad[0], rad[1], d, ld[0][0], ld[0][1]);
    else vis[1] = occ(rad[1], rad[0], d, ld[1][0], ld[1][1]);
    return { vis, f: L[0] * vis[0] + L[1] * vis[1] };
  };
  // đường cong một chu kỳ (NB + 1 điểm), nhớ vài góc gần nhất
  S.lcModel = function (iDeg) {
    const key = this.sysId + '|' + iDeg;
    this._lc = this._lc || [];
    const hit = this._lc.find((c) => c.key === key);
    if (hit) return hit.f;
    const P = this.sys().P, f = [];
    for (let k = 0; k <= NB; k++) f.push(this.lcAt((k / NB) * P, iDeg).f);
    this._lc.unshift({ key, f }); this._lc.length = Math.min(this._lc.length, 4);
    return f;
  };
  S.lcDepth = function () { return 1 - Math.min(...this.lcModel(this.incl())); };
  // mặt quỹ đạo nhìn từ hai phía (i và 180° − i) cho cùng một đường cong
  S.iEff = function () { const i = this.incl(); return i <= 90 ? i : 180 - i; };
  S.visNow = function () {
    const key = this.sysId + '|' + this.incl() + '|' + this.bt;
    if (this._vis && this._vis.key === key) return this._vis.v;
    const v = this.lcAt(this.bt, this.incl());
    this._vis = { key, v };
    return v;
  };
  // “đo” độ sáng liên tục khi thời gian trôi: mỗi ô pha ghi một điểm
  S.observe = function () {
    const key = this.sysId + '|' + this.incl();
    if (!this.phot || this.phot.key !== key) this.phot = { key, pts: new Array(NB).fill(null), n: 0 };
    const B = this.sys(), ph = (((this.bt / B.P) % 1) + 1) % 1, k = Math.min(NB - 1, Math.floor(ph * NB));
    if (this.phot.pts[k]) return;
    this.phot.pts[k] = { t: this.bt, f: this.visNow().f }; this.phot.n++;
  };
  S.coverage = function () { return this.phot ? this.phot.n / NB : 0; };
  // độ lệch căn quân phương giữa mô hình (i thử) và các điểm đo
  S.fitRes = function () {
    if (this.fitI == null || !this.phot || !this.phot.n) return null;
    let s = 0, n = 0, omin = 1;
    for (const p of this.phot.pts) if (p) { s += (p.f - this.lcAt(p.t, this.fitI).f) ** 2; n++; omin = Math.min(omin, p.f); }
    return { rms: Math.sqrt(s / n), omin, mmin: Math.min(...this.lcModel(this.fitI)) };
  };
  // hệ che khuất: góc nghiêng thật được giấu cho tới khi người học tự khớp ra
  S.hideI = function () { return !!this.sys().eb && this.iDeg == null && !this.fitOK; };
  S.setFit = function (v) {
    this.fitI = v;
    if (this.fitSlider) this.fitSlider.setValue(`${fmt(v, 1)}°`);
    this.checkFit();
  };
  S.checkFit = function () {
    const ok = this.fitI != null && this.lcDepth() > 0.003 && this.coverage() >= 0.95 && Math.abs(this.fitI - this.iEff()) <= FIT_TOL;
    if (this.lcDepth() > 0.003 && this.coverage() >= 0.95 && !this.said.lc) {
      this.said.lc = true;
      AL.app.say('Đủ một vòng quỹ đạo! Độ sáng tụt hai lần, đúng lúc hai vạch trong ô phóng to chập lại: khi đó hai sao thẳng hàng với Trái Đất và sao trước che sao sau. Giờ kéo “i của mô hình” cho nét đứt trùng các điểm đo.', 'think');
    }
    if (ok !== this.fitOK) {
      this.fitOK = ok;
      this.paintRes(); AL.app.renderChallenge();
      if (ok) {
        const A = this.analyze();
        if (!this.said.fit && !(A && A.m)) { this.said.fit = true; AL.app.say(`Khớp rồi: i ≈ ${fmt(this.fitI, 1)}°. Giờ chụp phổ để đo K của hai sao, ghép với i này là ra khối lượng thật.`); }
        this.checkWin();
      }
    }
    this.paintFit();
  };
  S.paintFit = function () {
    const el = this.fitEl; if (!el || !el.isConnected) return;
    const depth = this.lcDepth(), cov = this.coverage(), R = this.fitRes();
    let html, cls = 'note';
    if (depth <= 0.003) html = `Nhìn từ Trái Đất, hai sao của ${this.sys().name} không che nhau ở góc nghiêng này nên độ sáng không đổi: cách này không đo được i. Chọn β Aurigae, hoặc kéo i ở bước 4 về gần 90°.`;
    else if (cov < 0.95) html = `Đang đo độ sáng: được ${fmt(cov * 100, 0)}% một vòng quỹ đạo. Để thời gian chạy hết một vòng.`;
    else if (this.fitI == null) html = 'Đã đo đủ một vòng. Kéo thanh trượt cho đường nét đứt (mô hình) trùng các điểm đo độ sáng.';
    else if (this.fitOK) { html = `✓ Khớp! Góc nghiêng i ≈ <b>${fmt(this.fitI, 1)}°</b>. Lệch giữa mô hình và số đo chỉ còn ${fmt(R.rms * 100, 2)}% độ sáng.`; cls = 'bin-ok'; }
    else {
      const deeper = R.mmin < R.omin;
      html = `Lệch giữa mô hình và số đo: ${fmt(R.rms * 100, 2)}% độ sáng. Mô hình tụt ${deeper ? 'sâu hơn' : 'nông hơn'} số đo, nên thử ${deeper ? 'giảm' : 'tăng'} i.`;
    }
    el.className = cls; el.innerHTML = html;
    // bước 4 (đổi góc nghiêng giả định) chỉ mở với hệ che khuất sau khi đã tự tìm được i
    const hide = this.hideI();
    if (this.iWrap) this.iWrap.style.display = hide ? 'none' : '';
    if (this.iLock) this.iLock.style.display = hide ? '' : 'none';
    // bảng thông số công bố (chế độ đầy đủ) mở hàng góc nghiêng ngay khi khớp xong
    const tbl = this.tblEl;
    if (tbl && tbl.isConnected && tbl._hide !== hide) { const t = this.binTable(); tbl.replaceWith(t); this.tblEl = t; }
  };

  // ---------- Bố cục ----------
  S.layoutBin = function () {
    const w = this.W, h = this.H;
    if (this.wide) {
      // đồ thị vận tốc thay màn hình phổ, ô phóng to giữ nguyên; khung quỹ đạo chiếm phần bên trái, dưới ô câu hỏi
      const q = document.querySelector('.stage-q'), qb = q && q.offsetHeight ? q.offsetTop + q.offsetHeight + 10 : 78;
      this.box3 = { x: 10, y: qb, w: Math.max(140, this.scr.x0 - 34), h: Math.max(140, h - qb - 12) };
      // cột phải: ô phóng to thấp lại để đồ thị vận tốc (và đường cong ánh sáng) có thêm chỗ
      const zb = this.zoom.y1, zH = clamp((zb - this.scr.y0) * 0.24, 72, 100);
      this.scr = { ...this.scr, y1: zb - zH - 10 };
      this.zoom = { ...this.zoom, y0: zb - zH };
      // màn hình thấp: không đủ chỗ cho hai đồ thị chồng nhau thì đặt đường cong ánh sáng dưới khung 3D
      this.lcBox = null;
      if (this.optB.lc && this.scr.y1 - this.scr.y0 < 230) {
        const lh = clamp(h * 0.26, 84, 130), b = this.box3;
        this.lcBox = { x0: b.x, x1: b.x + b.w, y0: b.y + b.h - lh, y1: b.y + b.h };
        b.h = Math.max(90, b.h - lh - 8);
      }
    } else {
      this.lcBox = null;
      const y0 = this.scr.y0;
      // có thêm đường cong ánh sáng thì đồ thị cao hơn
      const lc = this.optB.lc;
      this.scr = { x0: w * 0.03, x1: w * 0.97, y0, y1: y0 + clamp(h * (lc ? 0.34 : 0.27), lc ? 190 : 130, lc ? 300 : 230) };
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
    this.observe();
    if (this.auto && this.play && this.bt >= this.autoNext) this.capture(true);
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.t = t;
    if ((this.stT -= dt) <= 0) { this.stT = 0.2; this.statusBin(); this.checkFit(); }
  };

  // ---------- Phổ chồng của hai sao ----------
  S.binNorm = function (B) {
    if (B._n) return B._n;
    let m = 0;
    for (let nm = 380; nm <= 780; nm += 4) m = Math.max(m, (B.R ? B.R[0] ** 2 : 1) * planck(nm, B.T[0]) + (B.R ? B.R[1] ** 2 : 1) * planck(nm, B.T[1]));
    return (B._n = m);
  };
  S.binFlux = function (minFw = 0) {
    const B = this.sys(), o = this.orb || this.orbitAt(this.bt), vis = this.visNow().vis;
    const comps = [0, 1].map((j) => {
      const act = [];
      for (const l of D.starLines) {
        if (l.tell) continue;
        const d = at(l.k, B.ci[j]); if (d <= 0.004) continue;
        act.push({ l, d, x: l.nm * (1 + o.v[j] / C_KMS), fw: Math.max(fwOf(l, B.ci[j]), minFw) });
      }
      // sao đang bị che chỉ góp phần ánh sáng còn thấy, nên vạch của nó nhạt đi trong lúc che khuất
      return { act, T: B.T[j], wt: (B.R ? B.R[j] ** 2 : 1) * vis[j] };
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
    if (this.lcBox) this.drawLCBox(c);
    this.drawZoomBin(c);
  };
  // đường cong ánh sáng trong khung riêng (màn hình thấp), cùng thang thời gian hai chu kỳ với đồ thị vận tốc
  S.drawLCBox = function (c) {
    const z = this.lcBox, B = this.sys(), span = 2 * B.P, pad = 14;
    c.fillStyle = '#05070c'; c.beginPath(); c.roundRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0, 10); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; c.stroke();
    const x0 = z.x0 + 44, x1 = z.x1 - pad, y0 = z.y0 + 26, y1 = z.y1 - 20;
    const X = (t) => x0 + ((((t % span) + span) % span) / span) * (x1 - x0);
    this.lcPlot = { x0, x1, y0, y1, span };
    const xs = niceStep(span, Math.max(3, Math.round((x1 - x0) / 60)));
    c.font = `500 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'top';
    for (let t = 0; t <= span + 1e-9; t += xs) {
      const x = x0 + (t / span) * (x1 - x0);
      c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x - 0.5, y0, 1, y1 - y0);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(t, xs < 1 ? 1 : 0), x, y1 + 4);
    }
    const xc = X(this.bt);
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(xc - 0.5, y0, 1, y1 - y0);
    this.drawLC(c, { x0, x1, y0, y1, span, X, labelY: z.y0 + 6 });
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
    if (this.opt.names) AL.tag(c, 'Trái Đất →', ex - 4, cy - 16, { align: 'right', font: `500 11px ${BODY}`, color: '#dfe6f0' });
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
    const title = W > 360 ? 'ĐƯỜNG CONG VẬN TỐC XUYÊN TÂM' : 'VẬN TỐC XUYÊN TÂM';
    c.fillText(title, s.x0 + pad, hy);
    c.font = `600 10.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = this.play ? '#dfe6f0' : '#ffd2a8';
    c.fillText(`t = ${fmt(this.bt, 1)} ngày${this.play ? '' : ' · dừng'}`, s.x1 - pad, hy);

    const span = 2 * B.P, Kt = Math.max(B.K[0], B.K[1]) * (1 + B.e) * 1.12;
    const vlo = Math.min(B.g - Kt, 0), vhi = Math.max(B.g + Kt, 0);
    // đường cong ánh sáng (nếu bật) nằm ngay dưới, chung trục thời gian (trừ khi đã đặt riêng dưới khung 3D)
    const lc = this.optB.lc && !this.lcBox, top = s.y0 + hdr + 18, bot = s.y1 - 26;
    const lcH = lc ? Math.max(40, (bot - top) * 0.4) : 0, gap = lc ? 24 : 0;
    const px0 = s.x0 + 44, px1 = s.x1 - pad, py0 = top, py1 = bot - lcH - gap, ly0 = bot - lcH, ly1 = bot;
    const X = (t) => px0 + ((((t % span) + span) % span) / span) * (px1 - px0);
    const Y = (v) => py1 - ((v - vlo) / (vhi - vlo)) * (py1 - py0);
    this.rvBox = { x0: px0, x1: px1, y0: py0, y1: bot, span };
    // chú thích ký hiệu
    c.font = `500 9.5px ${BODY}`; c.textBaseline = 'middle'; c.textAlign = 'left';
    {
      const items = [['A', 0], ['B', 1], ['chập', 2]], ly = s.y0 + hdr + 6;
      let x = px1;
      for (let n = items.length - 1; n >= 0; n--) {
        const [txt, kind] = items[n], label = kind < 2 ? 'sao ' + txt : 'vạch chập', tw = c.measureText(label).width;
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
      if (lc) c.fillRect(x - 0.5, ly0, 1, ly1 - ly0);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(t, xs < 1 ? 1 : 0), x, bot + 5);
    }
    c.textAlign = 'right'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`;
    c.fillText('ngày', px1, bot + 15);
    // một chu kỳ P
    const xP = px0 + 0.5 * (px1 - px0);
    c.setLineDash([2, 4]); c.strokeStyle = 'rgba(255,214,150,.35)'; c.beginPath(); c.moveTo(xP, py0); c.lineTo(xP, bot); c.stroke(); c.setLineDash([]);
    if (lc) this.drawLC(c, { x0: px0, x1: px1, y0: ly0, y1: ly1, span, X, labelY: py1 + 8 });
    c.font = `600 9.5px ${MONO}`; c.fillStyle = 'rgba(255,214,150,.75)'; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(`P = ${fmt(B.P, B.P < 10 ? 2 : 1)} ngày`, xP + 4, py0 + 2);
    // vận tốc khối tâm γ
    if (Math.abs(Y(B.g) - Y(0)) > 8) {
      const y = Y(B.g);
      c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(px0, y); c.lineTo(px1, y); c.stroke(); c.setLineDash([]);
      c.font = `600 9.5px ${MONO}`; c.fillStyle = 'rgba(255,255,255,.7)'; c.textAlign = 'left'; c.textBaseline = 'bottom';
      c.fillText(`γ = ${sgn(B.g)}`, px0 + 4, y - 2);
    }
    c.save(); c.beginPath(); c.rect(px0 - 6, py0 - 6, px1 - px0 + 12, bot - py0 + 12); c.clip();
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
    if (lc) c.fillRect(xc - 0.5, py1, 1, bot - py1);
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
      c.fillText('Bấm “Chụp phổ” để đo vận tốc hai sao', cx, cy - 8, px1 - px0 - 12);
      c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.55)';
      c.fillText('kéo trên đồ thị để tua thời gian', cx, cy + 10, px1 - px0 - 12);
    }
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.roundRect(s.x0 + 0.5, s.y0 + 0.5, W - 1, H - 1, 11); c.stroke();
  };
  // Đường cong ánh sáng: điểm = độ sáng đo được (ghi liên tục khi thời gian trôi), nét đứt = mô hình ở góc i người học chọn
  S.drawLC = function (c, b) {
    const B = this.sys(), depth = this.lcDepth(), w = b.x1 - b.x0;
    const fit = this.fitI != null ? this.lcModel(this.fitI) : null;
    // thang cố định theo hệ đang xem để đồ thị không nhảy khi kéo i; hệ không che khuất thì thang ±2%
    const dd = Math.max(0.02, depth), lo = Math.min(1 - dd * 1.2, fit ? Math.min(...fit) - dd * 0.05 : 1), hi = 1 + dd * 0.18;
    const Y = (f) => b.y1 - ((f - lo) / (hi - lo)) * (b.y1 - b.y0);
    // nhãn ở khe giữa hai đồ thị
    c.font = `700 9.5px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(w > 300 ? 'ĐƯỜNG CONG ÁNH SÁNG' : 'ĐỘ SÁNG', b.x0 - 30, b.labelY + 6);
    if (fit) {
      c.font = `600 9.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = this.fitOK ? '#7dff72' : 'rgba(255,214,150,.85)';
      c.fillText(`mô hình i = ${fmt(this.fitI, 1)}°`, b.x1, b.labelY + 6);
    }
    // lưới: 100% và vài mức dưới
    c.font = `500 9px ${MONO}`; c.textAlign = 'right'; c.textBaseline = 'middle';
    const st = niceStep((hi - lo) * 100, 2) / 100;
    for (let f = Math.ceil(lo / st) * st; f <= hi + 1e-9; f += st) {
      const y = Math.round(Y(f)) + 0.5;
      c.fillStyle = Math.abs(f - 1) < 1e-9 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; c.fillRect(b.x0, y - 0.5, w, 1);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(f * 100, st < 0.01 ? 1 : 0) + '%', b.x0 - 6, y);
    }
    c.save(); c.beginPath(); c.rect(b.x0 - 4, b.y0 - 4, w + 8, b.y1 - b.y0 + 8); c.clip();
    // mô hình của người học, vẽ trên hai chu kỳ
    if (fit) {
      c.strokeStyle = this.fitOK ? 'rgba(125,255,114,.85)' : 'rgba(255,214,150,.8)'; c.lineWidth = 1.4; c.setLineDash([5, 4]); c.beginPath();
      for (let k = 0; k <= 2 * NB; k++) { const x = b.x0 + (k / (2 * NB)) * w, y = Y(fit[k % NB]); k ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); c.setLineDash([]);
    }
    // điểm đo (mỗi điểm hiện ở cả hai chu kỳ)
    c.fillStyle = 'rgba(230,236,245,.85)';
    if (this.phot) for (const p of this.phot.pts) {
      if (!p) continue;
      const ph = (((p.t / B.P) % 1) + 1) % 1, y = Y(p.f);
      for (const x of [b.x0 + (ph / 2) * w, b.x0 + ((ph + 1) / 2) * w]) c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
    }
    // độ sáng lúc này
    const f = this.visNow().f;
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.arc(b.X(this.bt), Y(f), 4.5, 0, TAU); c.stroke();
    c.restore();
    c.font = `500 9px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(170,180,195,.65)';
    if (depth <= 0.003 && w > 260) c.fillText('hai sao không che nhau: độ sáng không đổi', b.x0 + 6, b.y1 - 3);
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
    let title = 'Ô PHÓNG TO · ' + name, right = `A ${sgn(o.v[0])} · B ${sgn(o.v[1])} km/s`;
    if (fit(title, FT) + fit(right, FD) > room) title = name;
    if (fit(title, FT) + fit(right, FD) > room) right = `A ${sgn(o.v[0], 0)} · B ${sgn(o.v[1], 0)}`;
    c.font = FT; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)'; c.fillText(title, z.x0 + pad, hy);
    c.font = FD; c.textAlign = 'right'; c.fillStyle = '#dfe6f0'; c.fillText(right, z.x1 - pad, hy);
    const sy0 = z.y0 + hdr + 6, sy1 = z.y1 - 28;
    if (sy1 - sy0 < 8) return;
    // dải phổ: ánh sáng hai sao cộng lại, mỗi sao một bộ vạch ở vận tốc của nó (bề rộng vạch thu hẹp: minh họa)
    // độ đậm được nâng để vạch đang đo đạt cỡ 0,85 (minh họa); tỉ lệ ánh sáng giữa hai sao giữ nguyên, nên vạch vẫn nhạt
    // đi khi tách đôi và đậm lại khi chập
    const vis = this.visNow().vis, Lt = this.lightAt(l0).map((x, j) => x * vis[j]);
    const fw = (cfg.fwv / C_KMS) * l0, wt = Lt.map((x) => x / (Lt[0] + Lt[1]));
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
      if (!busy) c.fillText(leftOk ? ' phòng thí nghiệm' : 'phòng thí nghiệm ', xl + (leftOk ? 3 : -3), sy0 - 1);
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
    if (blend && !this.said.blend) { this.said.blend = true; AL.app.say('Lúc này hai vạch chập vào nhau nên chưa tách được vận tốc từng sao. Điểm rỗng chỉ là vận tốc trung bình, gần bằng vận tốc khối tâm γ.', 'think'); }
    else if (!this.said.first) { this.said.first = true; AL.app.say('Mỗi lần chụp phổ cho một cặp điểm: vận tốc của sao A (hình tròn) và sao B (hình thoi). Chụp ở nhiều thời điểm khác nhau để thấy hai đường cong.'); }
  };
  S.analyze = function () {
    const pts = this.meas.filter((m) => !m.blend);
    if (pts.length < 2) return null;
    const ext = (j) => pts.reduce(([lo, hi], m) => [Math.min(lo, m.v[j]), Math.max(hi, m.v[j])], [Infinity, -Infinity]);
    const [a0, a1] = ext(0), [b0, b1] = ext(1), K = [(a1 - a0) / 2, (b1 - b0) / 2];
    if (!(K[0] > 0.05 && K[1] > 0.05)) return { n: pts.length, K, weak: true };
    const B = this.sys(), M = this.massFrom(K[0], K[1], this.iUse());
    const err = M.m ? Math.max(Math.abs(M.m[0] / B.M[0] - 1), Math.abs(M.m[1] / B.M[1] - 1)) : null;
    return { n: pts.length, K, ...M, err };
  };
  // hệ sao đôi che khuất dùng cho thử thách thứ hai
  const EB_ID = () => D.BIN_ORDER.find((id) => D.binaries[id].eb);
  S.checkWin = function () {
    const A = this.analyze(), B = this.sys();
    if (!A || A.weak || A.n < 4 || A.err == null || A.err >= 0.05) return;
    if (B.eb && this.iDeg == null && this.fitOK && !this.wonE) {
      this.wonE = this.wonB = true;
      AL.app.win(`Cân được khối lượng thật! ${B.name}: góc nghiêng i ≈ ${fmt(this.fitI, 1)}° tìm từ đường cong ánh sáng, sao A khoảng ${fmt(A.m[0], 2)} M☉, sao B khoảng ${fmt(A.m[1], 2)} M☉, lệch dưới 5% so với kết quả công bố.`);
      return;
    }
    if (this.wonB) return;
    this.wonB = true;
    AL.app.win(`Cân xong! ${B.name}: sao A khoảng ${fmt(A.m[0], 2)} M☉, sao B khoảng ${fmt(A.m[1], 2)} M☉, lệch dưới 5% so với kết quả công bố.`);
  };
  S.clearMeas = function () { this.meas = []; this.flash = 0; this.paintRes(); AL.app.renderChallenge(); };

  // ---------- Điều khiển ----------
  S.setBin = function (on, quiet) {
    if (this.bin === on) return;
    this.bin = on; this.myst = null; this.refHover = null;
    AL.store.set({ line: null });
    const q = document.getElementById('stage-q'); if (q) q.textContent = this.question;
    const cv = document.getElementById('sim'); if (cv) cv.setAttribute('aria-label', 'Thí nghiệm: ' + this.question);
    this.layout(); this.waves = [];
    if (on) this.orb = this.orbitAt(this.bt);
    this.show3d(on);
    if (quiet) return;
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
    if (on && !this.binSeen) { this.binSeen = true; AL.app.say('Nhiều “ngôi sao” thật ra là hai sao quay quanh nhau. Bấm “Chụp phổ” vài lần: vạch tối lúc tách đôi, lúc chập lại, và từ đó ta cân được từng sao!'); }
  };
  S.setSys = function (id) {
    if (id === this.sysId) return;
    this.sysId = id; this.meas = []; this.iDeg = null; this.bt = 0; this.autoNext = 0; this.flash = 0;
    this.fitI = null; this.fitOK = false; this.phot = null;
    AL.store.set({ line: null });
    this.orb = this.orbitAt(this.bt);
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
    const B = this.sys();
    AL.app.say(`${B.name}: ${B.blurb}`);
  };
  S.setPlay = function (p) {
    this.play = p;
    const b = this.playBtn;
    if (b && b.isConnected) { b.textContent = p ? '⏸ Tạm dừng' : '▶ Chạy tiếp'; b.setAttribute('aria-pressed', String(!p)); }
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
    if (this.meas.length) { this.meas = []; if (!this.said.incl) { this.said.incl = true; AL.app.say('Đổi góc nghiêng thì vận tốc xuyên tâm đo được đổi theo, nên các số đo cũ đã được xóa. Thử xem vạch còn tách được không khi i gần 0°!', 'think'); } }
    this.orb = this.orbitAt(this.bt);
    // góc nhìn đổi thì đường cong ánh sáng đổi: đo lại từ đầu
    this.phot = null; this.observe(); this.fitOK = false;
    if (this.iSlider) sync ? this.iSlider.sync(this.incl(), this.iText()) : this.iSlider.setValue(this.iText());
    this.paintRes(); AL.app.renderChallenge(); this.updateExplain(); this.paintFit();
  };
  S.scrub = function (x, box) {
    const r = box || this.rvBox; if (!r) return;
    const f = clamp((x - r.x0) / (r.x1 - r.x0), 0, 0.9999), base = Math.floor(this.bt / r.span) * r.span;
    this.bt = base + f * r.span; this.orb = this.orbitAt(this.bt); this.observe(); this.statusBin();
  };
  S.pointerBin = function (type, x, y) {
    const inBox = (r) => r && x >= r.x0 - 6 && x <= r.x1 + 6 && y >= r.y0 - 12 && y <= r.y1 + 12;
    const lcp = this.lcBox ? this.lcPlot : null, hit = inBox(this.rvBox) ? this.rvBox : inBox(lcp) ? lcp : null;
    if (type === 'down' && hit) { this.drag = hit; this.setPlay(false); this.scrub(x, hit); return true; }
    if (type === 'move') { if (this.drag) this.scrub(x, this.drag); AL.app.cursor(hit || this.drag ? 'ew-resize' : 'default'); }
    if (type === 'up' || type === 'leave') this.drag = false;
  };

  // ---------- Khung 3D (tải three.js khi cần) ----------
  S.show3d = function (on) {
    this.on3d = !!on && this.bin;
    if (!this.on3d && this.big3d) { this.big3d = false; if (this.b3) this.b3.setBig(false); }
    if (this.b3) { this.b3.show(this.on3d); if (this.on3d) this.place3d(); return; }
    if (!this.on3d || this.b3fail || this.b3load) return;
    this.b3load = import(new URL('assets/js/binary3d.js', document.baseURI).href)
      .then((mod) => {
        this.b3 = mod.create(document.getElementById('canvas-wrap'), () => this.state3d(), { onBig: (b) => { this.big3d = b; this.place3d(); } });
        this.place3d();
        this.b3.show(this.on3d);
      })
      .catch(() => { this.b3fail = true; if (this.bin) AL.app.say('Trình duyệt chưa hỗ trợ 3D (WebGL), nên quỹ đạo được vẽ phẳng.'); })
      .finally(() => { this.b3load = null; });
  };
  S.scaleNote = function () {
    const B = this.sys();
    return `Quỹ đạo theo tỉ lệ thật (bán trục lớn ≈ ${fmt(this.aRsun(), 0)} lần bán kính Mặt Trời) · ${B.R ? 'cỡ sao cũng theo tỉ lệ thật' : 'cỡ sao: minh họa'} · 1 vòng ${fmt(B.P, 1)} ngày tua còn ${CYCLE[this.speed]} giây`;
  };
  S.state3d = function () {
    const B = this.sys(), o = this.orb || this.orbitAt(this.bt), inc = this.incl();
    return {
      key: this.sysId + '|' + inc + '|' + this.hideI(), sys: this.sysId, i0: B.i, pos: o.pos, vel: o.vel,
      vref: (Math.max(B.K[0], B.K[1]) / Math.sin(B.i * RAD)) * (1 + B.e),
      path: () => this.orbitPath(), rad: this.starRad(), col: B.T.map((T) => hex(bbRGB(T))), tag: COL,
      i: inc, arrows: this.optB.arrows, names: this.opt.names,
      txt: { i: this.hideI() ? 'i = ?' : `i = ${fmt(inc, 1)}°`, note: this.scaleNote() },
    };
  };

  // ---------- Trạng thái, giải thích, bảng điều khiển ----------
  S.statusBin = function (force) {
    const B = this.sys(), o = this.orb || this.orbitAt(this.bt);
    const main = `<span class="rk">A+B</span> ${B.name} · t = ${fmt(this.bt, 1)} ngày<span class="rs">v<sub>A</sub> = ${sgn(o.v[0])} km/s · v<sub>B</sub> = ${sgn(o.v[1])} km/s</span>`;
    if (main === this._st && !force) return;
    this._st = main;
    AL.app.status(main, force ? 'Bấm <b>Chụp phổ</b> hoặc <kbd>Space</kbd> để đo vận tốc' : null);
  };
  S.explainBin = function () {
    const T = AL.term, B = this.sys();
    return `<p>Nhiều “ngôi sao” thật ra là hai sao quay quanh ${T('khối tâm', 'barycenter')} chung. Khi sao A tiến lại gần ta thì sao B lùi ra xa và ngược lại, nên mỗi vạch tối tách làm đôi rồi lại chập vào nhau theo chu kỳ: đó là ${T('sao đôi quang phổ', 'sb2')}.</p>` +
      `<p><b>${B.name}</b> (${B.vi}). ${B.blurb}</p>` +
      `<p>Đo vận tốc nhiều lần sẽ được hai ${T('đường cong vận tốc', 'rvcurve')} ngược pha. Sao nặng hơn ở gần khối tâm hơn nên chạy chậm hơn: ${T('biên độ vận tốc', 'semiamp')} K tỉ lệ nghịch với khối lượng, M<sub>A</sub> / M<sub>B</sub> = K<sub>B</sub> / K<sub>A</sub>. Thêm chu kỳ P, định luật Kepler cho ra M sin³i. Quang phổ chỉ đo được phần vận tốc dọc hướng nhìn, nên phải biết ${T('góc nghiêng', 'inclination')} i của quỹ đạo mới cân được từng sao.</p>` +
      `<p>Nếu mặt quỹ đạo gần như ngang tầm nhìn, mỗi vòng hai sao lần lượt che nhau: đó là ${T('sao đôi che khuất', 'eclipsing')}. ${T('Đường cong ánh sáng', 'lightcurve')} tụt xuống đúng lúc hai vạch chập lại, khi hai sao thẳng hàng với Trái Đất. i càng gần 90° thì hai sao che nhau càng nhiều và độ sáng tụt càng sâu, nên khớp mô hình với số đo sẽ cho ra i. Đáy của lần tụt sáng tròn chứ không phẳng là do ${T('tối rìa', 'limbdark')}.</p>` +
      `<p class="src">Nguồn: ${B.src} Quỹ đạo tính theo định luật Kepler từ các thông số này. ${B.tnote ? B.tnote + ' ' : ''}Độ đậm và bề rộng vạch là minh họa. Đường cong ánh sáng tính ở 550 nm, bỏ qua méo dạng do thủy triều và ánh sáng phản xạ giữa hai sao${B.ld ? '' : '; hệ số tối rìa là minh họa'}.</p>`;
  };
  S.paintRes = function () {
    const el = this.resEl; if (!el || !el.isConnected) return;
    const B = this.sys(), A = this.analyze(), nBl = this.meas.filter((m) => m.blend).length, inc = this.incl();
    const iTxt = this.fitOK ? `i = ${fmt(this.fitI, 1)}° do bạn tìm từ đường cong ánh sáng`
      : B.eb && this.iDeg == null ? 'i chưa biết, cần tìm ở bước 3 từ đường cong ánh sáng'
        : this.iDeg == null ? `i = ${fmt(inc, 1)}° đo bằng phương pháp khác` : `i = ${fmt(inc, 1)}° là góc giả định`;
    const src = `<p class="note">P = ${fmt(B.P, 2)} ngày và e = ${fmt(B.e, B.e < 0.01 ? 4 : 2)} lấy theo nguồn công bố; ${iTxt}.</p>`;
    if (A && !A.weak && !A.m) {
      el.innerHTML =
        `<dl class="kv">` +
        `<dt>Số lần đo</dt><dd>${A.n}${nBl ? ` <span class="muted">· thêm ${nBl} lần vạch chập</span>` : ''}</dd>` +
        `<dt>Biên độ K</dt><dd>K<sub>A</sub> ≈ <b>${fmt(A.K[0], 1)}</b> · K<sub>B</sub> ≈ <b>${fmt(A.K[1], 1)}</b> km/s</dd>` +
        `<dt>Tỉ số khối lượng</dt><dd>M<sub>B</sub> / M<sub>A</sub> = K<sub>A</sub> / K<sub>B</sub> ≈ <b>${fmt(A.K[0] / A.K[1], 2)}</b></dd>` +
        `<dt>M sin³i</dt><dd>A ≈ ${fmt(A.ms[0], 2)} · B ≈ ${fmt(A.ms[1], 2)} M☉</dd>` +
        `</dl>` +
        '<p class="note">Quang phổ mới cho M sin³i. Để ra khối lượng thật cần góc nghiêng i: tìm nó ở bước 3 bằng cách khớp đường cong ánh sáng.</p>' + src;
      return;
    }
    if (!A || A.weak) {
      el.innerHTML = (A && A.weak
        ? '<p class="note">Vạch của hai sao chưa tách đủ để đo biên độ vận tốc. Với góc nghiêng này, quang phổ gần như không nhận ra đây là sao đôi.</p>'
        : '<p class="note">Chưa đủ số đo. Chụp phổ nhiều lần, nhất là lúc hai vạch tách xa nhất, để tìm biên độ vận tốc K của mỗi sao.</p>') + src;
      return;
    }
    const ok = A.n >= 4 && A.err < 0.05;
    const full = AL.store.state.mode === 'full';
    el.innerHTML =
      `<dl class="kv">` +
      `<dt>Số lần đo</dt><dd>${A.n}${nBl ? ` <span class="muted">· thêm ${nBl} lần vạch chập</span>` : ''}</dd>` +
      `<dt>Biên độ K</dt><dd>K<sub>A</sub> ≈ <b>${fmt(A.K[0], 1)}</b> · K<sub>B</sub> ≈ <b>${fmt(A.K[1], 1)}</b> km/s</dd>` +
      `<dt>Tỉ số khối lượng</dt><dd>M<sub>B</sub> / M<sub>A</sub> = K<sub>A</sub> / K<sub>B</sub> ≈ <b>${fmt(A.K[0] / A.K[1], 2)}</b></dd>` +
      `<dt>M sin³i</dt><dd>A ≈ ${fmt(A.ms[0], 2)} · B ≈ ${fmt(A.ms[1], 2)} M☉</dd>` +
      `<dt>Khối lượng</dt><dd><b>M<sub>A</sub> ≈ ${fmt(A.m[0], 2)} · M<sub>B</sub> ≈ ${fmt(A.m[1], 2)} M☉</b></dd>` +
      `<dt>Công bố</dt><dd>${fmt(B.M[0], 2)} · ${fmt(B.M[1], 2)} M☉ <span class="${ok ? 'bin-ok' : 'muted'}">· lệch ${fmt(A.err * 100, 1)}%</span></dd>` +
      `</dl>` +
      (ok ? '<p class="bin-ok">✓ Sai số dưới 5%: bạn đã cân được hai ngôi sao!</p>' : '<p class="note">Đo thêm ở gần đỉnh và đáy của hai đường cong để K chính xác hơn: sai lệch nhỏ ở K thành sai lệch gấp khoảng ba lần ở khối lượng.</p>') +
      src +
      (full ? `<p class="note">M<sub>A</sub> sin³i = ${fmt(1.0361, 4)} × 10⁻⁷ · (1 − e²)<sup>3/2</sup> · (K<sub>A</sub> + K<sub>B</sub>)² · K<sub>B</sub> · P, với K tính bằng km/s, P bằng ngày, M bằng khối lượng Mặt Trời; M<sub>B</sub> thì đổi K<sub>B</sub> thành K<sub>A</sub>.</p>` : '');
  };
  S.binTable = function () {
    const B = this.sys(), f = (x) => fmt(x, decOf(x));
    const rows = [
      ['Chu kỳ P', `${f(B.P)} ngày`],
      ['Tâm sai e', f(B.e)],
      ['Góc cận tinh ω của sao A', `${f(B.w)}°`],
      ['Biên độ K<sub>A</sub> · K<sub>B</sub>', `${f(B.K[0])} · ${f(B.K[1])} km/s`],
      ['Vận tốc khối tâm γ', `${sgn(B.g, decOf(B.g))} km/s`],
      ['Góc nghiêng i', this.hideI() ? 'ẩn cho tới khi bạn tự tìm ở bước 3' : `${f(B.i)}°`],
      ['Khối lượng M<sub>A</sub> · M<sub>B</sub>', `${f(B.M[0])} · ${f(B.M[1])} M☉`],
      ['Bán kính R<sub>A</sub> · R<sub>B</sub>', B.R ? `${f(B.R[0])} · ${f(B.R[1])} R☉` : 'nguồn không cho'],
      ['Nhiệt độ T<sub>A</sub> · T<sub>B</sub>', `${kfmt(B.T[0])} · ${kfmt(B.T[1])} K${B.tnote ? ' (đại diện)' : ''}`],
      B.ld ? ['Hệ số tối rìa (u, v) của A · B', `${f(B.ld[0][0])}, ${f(B.ld[0][1])} · ${f(B.ld[1][0])}, ${f(B.ld[1][1])}`] : null,
    ].filter(Boolean).map(([k, v]) => ({ cells: [k, v] }));
    const tbl = AL.ui.table(['Thông số', 'Giá trị'], rows);
    tbl._hide = this.hideI();
    return tbl;
  };
  S.panelBin = function () {
    const ui = AL.ui, h = AL.h, B = this.sys(), full = AL.store.state.mode === 'full';
    const grid = ui.elGrid(D.BIN_ORDER, this.sysId, (id) => this.setSys(id), { sub: (id) => `P = ${fmt(D.binaries[id].P, 1)} ngày${D.binaries[id].eb ? ' · che khuất' : ''}` });
    grid.classList.add('el-grid-2');
    const playBtn = h('button', { type: 'button', class: 'btn-ghost btn-play', 'aria-pressed': String(!this.play), onclick: () => this.setPlay(!this.play) }, this.play ? '⏸ Tạm dừng' : '▶ Chạy tiếp');
    this.playBtn = playBtn;
    const speed = ui.seg([[0, 'Chậm'], [1, 'Vừa'], [2, 'Nhanh']], this.speed, (v) => { this.speed = v; AL.app.refreshPanel(); });
    speed.setAttribute('aria-label', 'Tốc độ thời gian');
    this.iSlider = ui.slider({ value: this.incl(), min: 5, max: 175, step: 0.5, label: 'Góc nghiêng i', valueText: this.iText(), ends: ['5°', '175°'], onInput: (v) => this.setIncl(v) });
    this.iWrap = h('div', null, this.iSlider,
      ui.note('Quang phổ chỉ “thấy” phần vận tốc dọc hướng nhìn, bằng vận tốc thật nhân sin i. Ở 90° ta nhìn ngang mặt quỹ đạo nên vạch tách mạnh nhất; gần 0° hoặc 180° ta nhìn thẳng xuống, vạch gần như không tách. Đổi góc sẽ xóa các số đo cũ.'));
    this.iLock = ui.note(`Với ${B.name}, góc nghiêng là điều bạn cần tự tìm ở bước 3. Khớp xong, thanh này sẽ mở để bạn thử các góc nhìn khác.`);
    this.fitSlider = ui.slider({ value: this.fitI == null ? 60 : this.fitI, min: 45, max: 90, step: 0.1, label: 'i của mô hình', valueText: this.fitI == null ? 'kéo để thử' : `${fmt(this.fitI, 1)}°`, ends: ['45°', '90°'], onInput: (v) => this.setFit(v) });
    this.fitEl = h('p', { class: 'note' });
    const res = h('div', { class: 'bin-res' }); this.resEl = res;
    const exp = ui.explain('Sao đôi quang phổ', this.explainBin(), 'spectra'); this.explainEl = exp.body;
    this.tblEl = full ? this.binTable() : null;
    requestAnimationFrame(() => { this.paintRes(); this.paintFit(); });
    return [
      ui.step(1, 'Chọn hệ sao đôi', null, grid, ui.note(`${B.name}: ${B.vi}. Hai sao gần nhau đến mức kính thiên văn thông thường chỉ thấy một chấm sáng.`)),
      ui.step(2, 'Đo vận tốc', ui.linkBtn('Xóa số đo', () => this.clearMeas()),
        ui.primary('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>Chụp phổ', () => this.capture(), 'Space'),
        h('div', { class: 'row bin-time' }, playBtn, speed),
        ui.check('Tự động chụp vài lần mỗi chu kỳ', this.auto, (v) => this.setAuto(v)),
        ui.note(`Thời gian được tua nhanh: 1 vòng quỹ đạo (${fmt(B.P, 2)} ngày) diễn ra trong ${CYCLE[this.speed]} giây. Tạm dừng rồi kéo trên đồ thị để tới đúng đỉnh hoặc đáy.`)),
      ui.step(3, 'Tìm i từ đường cong ánh sáng', null, this.fitSlider, this.fitEl,
        ui.note('Nét đứt là độ sáng tính cho góc i bạn chọn, với bán kính hai sao và hệ số tối rìa lấy theo nguồn (nghiên cứu thật khớp các đại lượng này cùng lúc với i). Chỉ cần xét 45° đến 90°: nhìn mặt quỹ đạo từ phía bên kia (180° − i) cho cùng một đường cong.')),
      ui.step(4, 'Thử đổi góc nhìn', ui.linkBtn('Về giá trị đo', () => this.setIncl(null, true)), this.iWrap, this.iLock),
      ui.step(5, 'Hiện trên mô phỏng', null,
        ui.check('Đường cong ánh sáng dưới đồ thị vận tốc', this.optB.lc, (v) => { this.optB.lc = v; this.layout(); }),
        ui.check('Đường cong vận tốc lý thuyết (từ quỹ đạo công bố)', this.optB.model, (v) => (this.optB.model = v)),
        ui.check('Mũi tên vận tốc trong khung 3D', this.optB.arrows, (v) => (this.optB.arrows = v)),
        ui.check('Vạch O₂ của khí quyển Trái Đất', this.opt.earth, (v) => (this.opt.earth = v)),
        ui.check('Nhãn trên hình', this.opt.names, (v) => (this.opt.names = v))),
      ui.block('Cân hai ngôi sao', res),
      exp,
      full ? ui.block('Thông số công bố · ' + B.name, this.tblEl, ui.note(B.src)) : null,
    ];
  };
  // hai chặng: cân một hệ bất kỳ, rồi cân khối lượng thật của hệ che khuất (tự tìm i từ đường cong ánh sáng)
  S.challengeBin = function () {
    const A = this.analyze(), lech = A && A.err != null ? `lệch ${fmt(A.err * 100, 0)}%` : null;
    if (!this.wonB) {
      return {
        text: 'Cân hai ngôi sao: đo khối lượng một hệ sao đôi với sai số dưới 5%',
        prog: lech, done: false,
        action: this.meas.length ? null : { label: 'Chụp phổ', fn: () => this.capture() },
      };
    }
    const E = D.binaries[EB_ID()], here = this.sysId === EB_ID();
    return {
      text: `Cân khối lượng thật của ${E.name}: tự tìm góc nghiêng i từ đường cong ánh sáng, sai số dưới 5%`,
      prog: this.wonE || !here ? null : lech,
      done: this.wonE,
      action: here ? null : { label: 'Chọn ' + E.name, fn: () => this.setSys(EB_ID()) },
    };
  };
  S.peekBin = function () { return [AL.ui.primary('Chụp phổ', () => this.capture())]; };
  S.binAccent = function () { return this.sys().color; };
  S.resetBin = function () {
    Object.assign(this, { bin: false, sysId: 'mizar', bt: 0, play: true, speed: 1, iDeg: null, meas: [], auto: false, autoNext: 0, wonB: false, flash: 0, drag: false, orb: null });
    Object.assign(this, { fitI: null, fitOK: false, wonE: false, phot: null });
    this.optB = { model: false, arrows: true, lc: true };
    this.show3d(false);
  };
})();
