// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 4, chế độ SĂN NGOẠI HÀNH TINH (mở rộng AL.SimStar của sim-star.js)
 * Câu hỏi: Làm sao tìm được hành tinh quanh một ngôi sao khác?
 * Sao và hành tinh quay quanh khối tâm chung theo quỹ đạo tròn (tâm sai công bố < 0,03, bỏ qua). Vận tốc xuyên tâm của sao
 *   v(t) = −K sin θ,  θ = 2π (t − t₀) / P   (θ = 0: hành tinh ở giữa sao và Trái Đất)
 * Mỗi lần “chụp phổ” cho một số đo v + nhiễu Gauss σ, σ = độ lệch r.m.s. của số đo quanh quỹ đạo khớp trong nguồn.
 * Chỉ quan sát được vào ban đêm (minh họa: đêm là 40% đầu mỗi ngày), nên chu kỳ đồ có đỉnh ảo ở tần số 1 − f.
 * Chu kỳ đồ: ở mỗi tần số thử f, khớp bình phương tối thiểu v ≈ a sin 2πft + b cos 2πft + c; công suất = 1 − χ²/χ²₀.
 * Người học bấm một đỉnh để chọn chu kỳ, kéo K cho đường sin khớp số đo đã gấp pha, rồi
 *   Mp sin i = K · [P / (2πG)]^{1/3} · (M⋆ + Mp sin i)^{2/3}  (lặp vài lần cho số hạng Mp),  a = [G (M⋆ + Mp) P² / 4π²]^{1/3}
 * HD 209458 b đi qua trước sao: độ sáng = phần đĩa sao còn thấy, khoảng cách hai tâm trên bầu trời theo bán kính sao
 *   d = (a/R⋆) √(sin²θ + cos²θ cos²i); tối rìa bậc hai với hệ số minh họa. Khớp Rp/R⋆ → bán kính, mật độ.
 * GM☉, GM của Sao Mộc và Trái Đất, R☉, bán kính Sao Mộc: giá trị danh định IAU 2015 B3; G theo CODATA 2018.
 * Trung thực về tỉ lệ: thời gian tua nhanh; độ lắc của sao trong khung hình được phóng đại; nhiễu độ sáng là minh họa. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, S = AL.SimStar, { fmt, clamp } = AL;
  const { planck, bbRGB, hex, kfmt, MONO, BODY, DISP, occ, niceStep, paneFrame, paneEdge, subFrame, boxFrame } = S._h;
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const G = 6.6743e-11, GM_SUN = 1.3271244e20, GM_JUP = 1.2668653e17, GM_EARTH = 3.986004e14;
  const M_SUN = GM_SUN / G, M_JUP = GM_JUP / G, R_SUN = 6.957e8, R_JUP = 7.1492e7, AU = 1.495978707e11;
  const CYC = [3, 1.5, 0.6]; // giây thật cho một ngày: chậm · vừa · nhanh
  const NIGHT = 0.4; // phần đầu mỗi ngày là ban đêm (minh họa)
  const PMIN = 1.05, PMAX = 12; // khoảng chu kỳ thử (ngày)
  const NMIN = 6; // số đo tối thiểu để vẽ chu kỳ đồ
  const P_TOL = 0.01; // chu kỳ chọn lệch dưới 1% là đúng
  const PH_DT = 0.01, PH_SIG = 0.002, PH_MAX = 8000; // đo độ sáng mỗi 0,01 ngày, nhiễu 0,2% (minh họa)
  const LD = [0.3, 0.2]; // hệ số tối rìa của sao chủ (minh họa: nguồn không ghi giá trị)
  const K_TOL = 0.06, k_TOL = 0.004;
  const COLV = '#ffd27a', COLM = '#7dff72';
  const frac = (x) => x - Math.floor(x);
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  const sgn = (v, d = 0) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v), d);

  Object.assign(S, {
    exId: 'tauboo', xt: 0, xPlay: true, xSpeed: 1, xMeas: [], xAuto: false, xAutoDay: -1, xAutoAt: 0,
    xP: null, xPOK: false, xK: null, xKOK: false, xk: null, xkOK: false, xPhot: [], xPhT: 0, xPg: null,
    xView: 'time', xWon1: false, xWon2: false, xSaid: {}, xFlash: 0, xStT: 0, pbox: null, pgBox: null,
    x3: null, x3big: false, x3fail: false, x3load: null, x3on: false,
  });
  for (const id of D.EXO_ORDER) { const P = D.planets[id]; P.id = id; P.color = hex(bbRGB(P.T)); }

  // ---------- Vật lý ----------
  S.exo = function () { return D.planets[this.exId]; };
  S.xT0 = function () { return this.exo().P * 0.3; }; // lúc hành tinh ở giữa sao và Trái Đất (chọn tùy ý)
  S.xTheta = function (t) { const P = this.exo(); return (TAU * (t - this.xT0())) / P.P; };
  S.xRV = function (t) { return -this.exo().K * Math.sin(this.xTheta(t)); };
  S.xNight = function (t = this.xt) { return frac(t) < NIGHT; };
  // phần ánh sáng sao còn thấy (1 nếu hành tinh không đi qua trước sao); k = Rp/R⋆, theta: góc quỹ đạo
  S.xFlux = function (theta, k) {
    const tr = this.exo().tr; if (!tr) return 1;
    const c = Math.cos(theta); if (c <= 0) return 1;
    const d = tr.aR * Math.sqrt(Math.sin(theta) ** 2 + c * c * Math.cos(tr.i * RAD) ** 2);
    return d >= 1 + k ? 1 : occ(1, k, d, LD[0], LD[1]);
  };
  // khối lượng tối thiểu (M_Jup) và bán trục lớn (AU) từ K (m/s), P (ngày), M⋆ (M☉)
  S.xMass = function (K, Pd, Ms) {
    const P = Pd * 86400, Mstar = Ms * M_SUN, f = K * Math.cbrt(P / (TAU * G));
    let m = 0;
    for (let n = 0; n < 4; n++) m = f * (Mstar + m) ** (2 / 3);
    return { mj: m / M_JUP, me: (m * G) / GM_EARTH, a: Math.cbrt((G * (Mstar + m) * P * P) / (TAU * TAU)) / AU };
  };

  // ---------- Đo đạc ----------
  S.xCapture = function (auto) {
    if (this.mode !== 'exo') return;
    if (!this.xNight()) {
      if (!auto) AL.app.say('It is daytime, so the star cannot be observed. Wait for night and then take a spectrum, or turn on automatic once per night.', 'hmm');
      return;
    }
    const P = this.exo();
    this.xMeas.push({ t: this.xt, v: this.xRV(this.xt) + gauss() * P.sig });
    if (this.xMeas.length > 300) this.xMeas.shift();
    this.xPg = null; this.xFlash = 1;
    this.xCheck(); this.paintExo(); AL.app.renderChallenge();
    if (auto) return;
    if (!this.xSaid.first) { this.xSaid.first = true; AL.app.say(`Each spectrum gives one measurement of the star’s velocity, with an error of about ±${fmt(P.sig, 0)} m/s. Measure over many nights, then look for the repeating period in the periodogram.`); }
  };
  S.xObserve = function () {
    const P = this.exo(), k = P.tr ? P.tr.k : 0;
    if (this.xt < this.xPhT) return;
    let n = 0;
    while (this.xPhT + PH_DT <= this.xt && n++ < 400) {
      this.xPhT += PH_DT;
      this.xPhot.push({ t: this.xPhT, f: this.xFlux(this.xTheta(this.xPhT), k) + gauss() * PH_SIG });
    }
    if (this.xPhot.length > PH_MAX) this.xPhot.splice(0, this.xPhot.length - PH_MAX);
  };
  // khớp bình phương tối thiểu v ≈ a sin ωt + b cos ωt + c với tần số f (lần/ngày)
  S.xFit = function (f) {
    const M = this.xMeas, N = M.length; if (N < 3) return null;
    let sy = 0, ss = 0, sc = 0, sss = 0, scc = 0, ssc = 0, sys = 0, syc = 0, syy = 0;
    for (const m of M) {
      const w = TAU * f * m.t, s = Math.sin(w), c = Math.cos(w);
      sy += m.v; ss += s; sc += c; sss += s * s; scc += c * c; ssc += s * c; sys += m.v * s; syc += m.v * c; syy += m.v * m.v;
    }
    const SS = sss - (ss * ss) / N, CC = scc - (sc * sc) / N, SC = ssc - (ss * sc) / N, YS = sys - (sy * ss) / N, YC = syc - (sy * sc) / N, YY = syy - (sy * sy) / N;
    const det = SS * CC - SC * SC; if (Math.abs(det) < 1e-12 || YY <= 0) return null;
    const a = (YS * CC - YC * SC) / det, b = (YC * SS - YS * SC) / det, c0 = (sy - a * ss - b * sc) / N;
    const pow = (a * YS + b * YC) / YY;
    return { a, b, c: c0, pow, K: Math.hypot(a, b), ph: Math.atan2(b, a), rms: Math.sqrt(Math.max(0, YY - a * YS - b * YC) / N) };
  };
  // chu kỳ đồ trên lưới tần số đều; bước 1/(10 T) với T là khoảng thời gian đã đo
  S.xPgram = function () {
    const M = this.xMeas;
    if (M.length < NMIN) return null;
    if (this.xPg && this.xPg.n === M.length) return this.xPg;
    const T = Math.max(4, M[M.length - 1].t - M[0].t), df = 1 / (10 * T), f0 = 1 / PMAX, f1 = 1 / PMIN;
    const fs = [], ps = [];
    for (let f = f0; f <= f1; f += df) { const r = this.xFit(f); fs.push(f); ps.push(r ? Math.max(0, r.pow) : 0); }
    return (this.xPg = { n: M.length, fs, ps, df });
  };
  // bấm gần chu kỳ Pc: tìm đỉnh cao nhất lân cận rồi tinh chỉnh
  S.xPick = function (Pc) {
    const G = this.xPgram(); if (!G) return;
    const fc = 1 / Pc, w = 4 * G.df;
    let best = fc, bp = -1;
    for (let f = Math.max(1 / PMAX, fc - w); f <= Math.min(1 / PMIN, fc + w); f += G.df / 25) {
      const r = this.xFit(f); if (r && r.pow > bp) { bp = r.pow; best = f; }
    }
    this.xP = 1 / best; this.xView = 'fold';
    this.xCheck();
    const P = this.exo(), fT = 1 / P.P;
    if (this.xPOK) AL.app.say(`Correct! Folded with a period of ${fmt(this.xP, 3)} days, the measurements line up into a sine curve. Now drag K in step 4 so the sine curve fits the points.`, 'win');
    else if (Math.abs(best - (1 - fT)) < 3 * G.df) AL.app.say('This is an alias: the measurements are about one day apart, so a sine curve of frequency 1 − f also passes close to the points. Try the higher peak at another period, or measure a few more times in the same night.', 'think');
    else AL.app.say('Folded with this period, the points are still scattered. Try clicking the highest peak of the periodogram.', 'hmm');
    AL.app.refreshPanel(); AL.app.renderChallenge();
  };
  S.xSetK = function (v) {
    this.xK = v;
    if (this.kSlider) this.kSlider.setValue(`${fmt(v, 0)} m/s`);
    this.xCheck(); this.paintExo();
  };
  S.xSetk = function (v) {
    this.xk = v;
    if (this.kkSlider) this.kkSlider.setValue(fmt(v, 3));
    this.xCheck(); this.paintExo();
  };
  // số điểm đo độ sáng nằm trong lần đi qua (theo quỹ đạo thật)
  S.xInTransit = function () {
    const tr = this.exo().tr; if (!tr) return 0;
    const half = Math.asin(Math.min(1, Math.sqrt((1 + tr.k) ** 2 - (tr.aR * Math.cos(tr.i * RAD)) ** 2) / tr.aR)) / TAU;
    let n = 0;
    for (const p of this.xPhot) { const ph = frac(this.xTheta(p.t) / TAU + 0.5) - 0.5; if (Math.abs(ph) < half) n++; }
    return n;
  };
  S.xCheck = function () {
    const P = this.exo(), N = this.xMeas.length;
    const wasP = this.xPOK, wasK = this.xKOK, wask = this.xkOK;
    this.xPOK = this.xP != null && N >= NMIN && Math.abs(this.xP / P.P - 1) < P_TOL;
    const R = this.xPOK ? this.xFit(1 / this.xP) : null;
    this.xKOK = !!(R && this.xK != null && Math.abs(this.xK - R.K) <= Math.max(K_TOL * R.K, 2 * P.sig * Math.sqrt(2 / N)));
    this.xkOK = !!(P.tr && this.xKOK && this.xk != null && Math.abs(this.xk - P.tr.k) <= k_TOL && this.xInTransit() >= 20);
    if (this.xKOK && !wasK) this.xResultSay();
    if (this.xkOK && !wask) AL.app.say(`Transit matched! Rp/R⋆ ≈ ${fmt(this.xk, 3)}: the planet covers about ${fmt(this.xk * this.xk * 100, 1)}% of the star’s disc. See its radius and density under Results.`, 'win');
    if (this.xKOK) this.xWinCheck();
    if (wasP !== this.xPOK || wasK !== this.xKOK || wask !== this.xkOK) AL.app.renderChallenge();
  };
  S.xResult = function () {
    const P = this.exo();
    if (!this.xKOK) return null;
    const m = this.xMass(this.xK, this.xP, P.Ms);
    const ref = P.Msini != null ? P.Msini : P.Mp * Math.sin(P.tr.i * RAD);
    const out = { m, ref, err: Math.abs(m.mj / ref - 1) };
    if (this.xkOK) {
      const tr = P.tr, mp = m.mj / Math.sin(tr.i * RAD), rp = (this.xk * P.Rs * R_SUN) / R_JUP;
      const rho = (mp * M_JUP) / ((4 / 3) * Math.PI * (rp * R_JUP) ** 3) / 1000;
      Object.assign(out, { mp, rp, rho, errT: Math.max(Math.abs(mp / P.Mp - 1), Math.abs(rp / P.Rp - 1)) });
    }
    return out;
  };
  S.xResultSay = function () {
    const R = this.xResult(), P = this.exo(); if (!R) return;
    AL.app.say(`Measured K ≈ ${fmt(this.xK, 0)} m/s. The planet ${P.name} is at least ${fmt(R.m.mj, 2)} times as massive as Jupiter and only ${fmt(R.m.a, 3)} AU from its star, about ${fmt(0.387 / R.m.a, 0)} times closer than Mercury is to the Sun.`, 'win');
  };
  S.xWinCheck = function () {
    const R = this.xResult();
    if (!this.xWon1 && this.exId === 'peg51' && R && R.err < 0.1) {
      this.xWon1 = true;
      AL.app.win(`You found 51 Pegasi b! Period ${fmt(this.xP, 3)} days, minimum mass ${fmt(R.m.mj, 2)} times Jupiter, ${fmt(R.err * 100, 0)}% off the published value. This is the planet that started the hunt for exoplanets in 1995.`);
    }
    if (!this.xWon2 && this.exId === 'hd209458' && R && R.errT != null && R.errT < 0.1) {
      this.xWon2 = true;
      AL.app.win(`HD 209458 b measured: mass ${fmt(R.mp, 2)} times Jupiter, radius ${fmt(R.rp, 2)} times Jupiter, density ${fmt(R.rho, 2)} g/cm³, lighter than water. A gas giant puffed up by the heat of its host star.`);
    }
  };

  // ---------- Bố cục, cập nhật ----------
  S.layoutExo = function () { this.layoutPanes(0.26, 80, 124); this.placeX3(); };
  S.updateExo = function (dt, t) {
    if (this.xPlay) this.xt += dt / CYC[this.xSpeed];
    this.xObserve();
    if (this.xAuto && this.xPlay) {
      const day = Math.floor(this.xt);
      if (day !== this.xAutoDay && frac(this.xt) >= this.xAutoAt && this.xNight()) {
        this.xAutoDay = day; this.xAutoAt = Math.random() * NIGHT * 0.9;
        this.xCapture(true);
      }
    }
    this.xFlash = Math.max(0, this.xFlash - dt * 2.2);
    this.t = t;
    if ((this.xStT -= dt) <= 0) { this.xStT = 0.25; this.statusExo(); if (this.exo().tr && this.xKOK) this.xCheck(); }
  };

  // ---------- Vẽ ----------
  S.drawExo = function (c) {
    this.drawExoOrbit(c);
    this.drawExoRV(c);
    this.drawExoLC(c);
  };
  // Khung hình: nhìn chếch mặt quỹ đạo, Trái Đất ở phía dưới; độ lắc của sao phóng đại
  S.drawExoOrbit = function (c) {
    const b = this.pbox, P = this.exo(); if (!b || (this.x3 && this.x3on)) return;
    c.save(); boxFrame(c, b); c.clip();
    const fy = 0.36, R = Math.min(b.w * 0.36, (b.h * 0.6) / (2 * fy) , b.h * 0.42), cx = b.x + b.w * 0.5, cy = b.y + b.h * 0.44;
    const th = this.xTheta(this.xt), sx = Math.sin(th), cz = Math.cos(th);
    // quỹ đạo hành tinh
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(cx, cy, R, R * fy, 0, 0, TAU); c.stroke();
    // hướng về Trái Đất
    const ey = b.y + b.h - 18;
    c.setLineDash([4, 5]); c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(cx, cy + R * fy + 10); c.lineTo(cx, ey - 8); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(cx, ey); c.lineTo(cx - 5, ey - 9); c.lineTo(cx + 5, ey - 9); c.closePath(); c.fill();
    if (this.opt.names) AL.tag(c, 'Earth', cx + 10, ey - 6, { align: 'left', font: `500 11px ${BODY}`, color: '#dfe6f0' });
    // sao (lắc ngược phía hành tinh) và hành tinh; cỡ theo tỉ lệ thật nếu nguồn có a/R⋆ và Rp/R⋆
    const tr = P.tr, rs = tr ? R / tr.aR : clamp(R * 0.13, 9, 18), rp = tr ? Math.max(1.6, rs * tr.k) : 3.2, wob = clamp(R * 0.06, 4, 9);
    const star = [cx - wob * sx, cy - wob * cz * fy], pl = [cx + R * sx, cy + R * cz * fy];
    const col = bbRGB(P.T);
    const drawStar = () => {
      const g = c.createRadialGradient(star[0], star[1], rs * 0.3, star[0], star[1], rs * 3.2);
      g.addColorStop(0, AL.rgba(col, 0.4)); g.addColorStop(1, AL.rgba(col, 0));
      c.fillStyle = g; c.fillRect(star[0] - rs * 3.2, star[1] - rs * 3.2, rs * 6.4, rs * 6.4);
      c.fillStyle = hex(AL.mixRGB(col, [255, 255, 255], 0.3)); c.beginPath(); c.arc(star[0], star[1], rs, 0, TAU); c.fill();
    };
    const drawPl = () => { c.fillStyle = '#9fb3c8'; c.beginPath(); c.arc(pl[0], pl[1], rp, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.stroke(); };
    if (cz < 0) { drawPl(); drawStar(); } else { drawStar(); drawPl(); }
    // quỹ đạo nhỏ của sao quanh khối tâm (phóng đại)
    c.setLineDash([2, 3]); c.strokeStyle = 'rgba(255,214,150,.45)'; c.beginPath(); c.ellipse(cx, cy, wob, wob * fy, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    if (this.opt.names) {
      AL.tag(c, P.name, pl[0], pl[1] - rp - 12, { align: 'center', font: `600 11px ${BODY}`, color: '#cfe0f0' });
      const v = this.xRV(this.xt);
      AL.tag(c, `${P.star} · ${sgn(v)} m/s ${v > 0 ? 'receding' : 'approaching'}`, star[0], star[1] + rs + 16, { align: 'center', font: `500 10.5px ${MONO}`, color: v > 0 ? '#ff9d8a' : '#8ac8ff' });
    }
    c.font = `500 10px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = 'rgba(190,200,215,.6)';
    const note = tr ? 'Star, planet and orbit sizes to true scale · star’s wobble exaggerated' : 'Star and planet sizes: illustrative · star’s wobble exaggerated';
    c.fillText(note, b.x + 12, b.y + 10, b.w - 24);
    c.restore();
  };

  // ---------- Khung 3D (tải three.js khi cần; không có WebGL thì vẽ phẳng như trên) ----------
  S.placeX3 = function () {
    if (this.x3 && this.pbox) this.x3.place(this.x3big ? { x: 0, y: 0, w: this.W, h: this.H } : this.pbox);
  };
  S.showX3 = function (on) {
    this.x3on = !!on && this.mode === 'exo';
    if (!this.x3on && this.x3big) { this.x3big = false; if (this.x3) this.x3.setBig(false); }
    if (this.x3) { this.x3.show(this.x3on); if (this.x3on) this.placeX3(); return; }
    if (!this.x3on || this.x3fail || this.x3load) return;
    this.x3load = import(new URL('js/exo3d.js', document.baseURI).href)
      .then((mod) => {
        this.x3 = mod.create(document.getElementById('canvas-wrap'), () => this.state3dExo(), { onBig: (b) => { this.x3big = b; this.placeX3(); } });
        this.placeX3();
        this.x3.show(this.x3on);
      })
      .catch(() => { this.x3fail = true; if (this.mode === 'exo') AL.app.say('Your browser does not support 3D (WebGL), so the orbit is drawn flat.'); })
      .finally(() => { this.x3load = null; });
  };
  // Hành tinh không đi qua trước sao thì quang phổ không cho biết góc nghiêng i: khung 3D vẽ i = 60° (giả định)
  const I_GUESS = 60, WOB = 0.05;
  // ghi chú tỉ lệ của khung 3D; tỉ số khối lượng hành tinh / sao dùng khối lượng tối thiểu nếu chưa biết i
  S.x3Note = function () {
    const P = this.exo(), tr = P.tr;
    const q = ((P.Msini != null ? P.Msini : P.Mp) * M_JUP) / (P.Ms * M_SUN);
    const N = WOB / q, Nr = N < 100 ? Math.round(N) : Math.round(N / 10) * 10;
    return tr ? `Star, planet and orbit sizes to true scale · the star's orbit is exaggerated ${Nr} times`
      : `Star and planet sizes: illustrative · inclination unknown, drawn as i = ${I_GUESS}° · the star's orbit is exaggerated about ${Nr} times`;
  };
  S.state3dExo = function () {
    const P = this.exo(), tr = P.tr, th = this.xTheta(this.xt);
    const f = this.xFlux(th, tr ? tr.k : 0);
    return {
      sys: this.exId, th, i: tr ? tr.i : I_GUESS, names: this.opt.names, ld: LD,
      rs: tr ? 1 / tr.aR : 0.1, rp: tr ? tr.k / tr.aR : 0.015, wob: WOB,
      col: hex(AL.mixRGB(bbRGB(P.T), [255, 255, 255], 0.3)),
      txt: {
        i: tr ? `i = ${fmt(tr.i, 1)}°` : `i = ? (drawn as ${I_GUESS}°)`, star: P.star, planet: P.name,
        note: this.x3Note(),
        cap: tr ? `Seen from Earth, the orbit is almost edge-on (i = ${fmt(tr.i, 1)}°), so every ${fmt(P.P, 2)} days the planet glides across the star's disc. A telescope sees only a point of light: we know the planet crossed because the star's brightness drops.`
          : `The spectrum does not reveal the inclination i, so this view draws i = ${I_GUESS}° (assumed). At this angle the planet never passes in front of the star and its brightness stays constant: only the star's velocity gives the planet away.`,
        flux: `Star brightness: ${fmt(f * 100, 2)}%`,
      },
    };
  };

  // Đồ thị vận tốc (theo thời gian hoặc gấp theo chu kỳ) và chu kỳ đồ bên dưới
  S.drawExoRV = function (c) {
    const s = this.scr, P = this.exo(), W = s.x1 - s.x0, pad = 14, hdr = 22, M = this.xMeas;
    paneFrame(c, s);
    const hy = s.y0 + hdr / 2 + 3, fold = this.xView === 'fold' && this.xP;
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(fold ? (W > 380 ? 'STAR VELOCITY · FOLDED BY PERIOD' : 'FOLDED BY PERIOD') : W > 380 ? 'RADIAL VELOCITY OF THE STAR' : 'STAR VELOCITY', s.x0 + pad, hy);
    const night = this.xNight();
    c.font = `600 10.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = night ? '#a9c8ff' : '#ffd2a8';
    c.fillText(`day ${Math.floor(this.xt) + 1} · ${night ? 'night' : 'day'}${this.xPlay ? '' : ' · paused'}`, s.x1 - pad, hy);
    const top = s.y0 + hdr + 14, bot = s.y1 - 24, pgH = Math.max(40, (bot - top) * 0.36), gap = 40; // chừa chỗ cho chú thích trục và tiêu đề chu kỳ đồ
    const px0 = s.x0 + 46, px1 = s.x1 - pad, py0 = top, py1 = bot - pgH - gap, gy0 = bot - pgH, gy1 = bot;
    // trục vận tốc cố định theo ngôi sao đang xem
    const vr = (P.K + 3 * P.sig) * 1.12, Y = (v) => (py0 + py1) / 2 - (v / vr) * ((py1 - py0) / 2);
    const span = fold ? 1 : Math.max(8, Math.ceil((this.xt + 0.5) / 4) * 4);
    const X = (x) => px0 + (x / span) * (px1 - px0);
    const xOf = (t) => (fold ? frac(t / this.xP) : t);
    // ngày/đêm
    if (!fold) {
      c.fillStyle = 'rgba(255,214,150,.04)';
      for (let d = 0; d < span; d++) c.fillRect(X(d + NIGHT), py0, X(d + 1) - X(d + NIGHT), py1 - py0);
    }
    c.font = `500 9.5px ${MONO}`; c.textAlign = 'right'; c.textBaseline = 'middle';
    const ys = niceStep(2 * vr, Math.max(3, Math.round((py1 - py0) / 30)));
    for (let v = Math.ceil(-vr / ys) * ys; v <= vr + 1e-9; v += ys) {
      const y = Math.round(Y(v)) + 0.5;
      c.fillStyle = v === 0 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.06)'; c.fillRect(px0, y - 0.5, px1 - px0, 1);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(v > 0 ? '+' + v : v < 0 ? '−' + -v : '0', px0 - 6, y);
    }
    c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${MONO}`;
    c.fillText('m/s', s.x0 + pad - 4, py0 - 3);
    const xs = fold ? 0.25 : niceStep(span, Math.max(3, Math.round((px1 - px0) / 60)));
    c.textAlign = 'center'; c.textBaseline = 'top'; c.font = `500 9.5px ${MONO}`;
    for (let x = 0; x <= span + 1e-9; x += xs) {
      const X0 = X(x);
      c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(X0 - 0.5, py0, 1, py1 - py0);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(x, fold ? 2 : 0), X0, py1 + 4);
    }
    c.textAlign = 'right'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`;
    c.fillText(fold ? `phase (one period = ${fmt(this.xP, 3)} days)` : 'days', px1, py1 + 14);
    c.save(); c.beginPath(); c.rect(px0 - 6, py0 - 4, px1 - px0 + 12, py1 - py0 + 8); c.clip();
    // đường sin của người học (gấp pha)
    const R = fold ? this.xFit(1 / this.xP) : null;
    if (fold && R && this.xK != null) {
      c.strokeStyle = this.xKOK ? COLM : 'rgba(255,214,150,.85)'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath();
      for (let k = 0; k <= 200; k++) { const ph = k / 200, y = Y(R.c + this.xK * Math.sin(TAU * ph + R.ph)); k ? c.lineTo(X(ph), y) : c.moveTo(X(ph), y); }
      c.stroke(); c.setLineDash([]);
    }
    // điểm đo với thanh sai số ±σ
    const sy = Math.abs(Y(P.sig) - Y(0));
    for (const m of M) {
      const x = X(xOf(m.t)), y = Y(m.v);
      if (sy > 2) { c.fillStyle = 'rgba(255,210,122,.35)'; c.fillRect(x - 0.5, y - sy, 1, 2 * sy); }
      c.fillStyle = COLV; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill();
    }
    const last = M[M.length - 1];
    if (last && this.xFlash > 0) {
      c.strokeStyle = `rgba(255,255,255,${(this.xFlash * 0.8).toFixed(2)})`; c.lineWidth = 1.5;
      c.beginPath(); c.arc(X(xOf(last.t)), Y(last.v), 4 + (1 - this.xFlash) * 10, 0, TAU); c.stroke();
    }
    if (!fold) { const xc = X(this.xt); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(xc - 0.5, py0, 1, py1 - py0); }
    c.restore();
    if (!M.length) {
      const cx = (px0 + px1) / 2, cy = (py0 + py1) / 2;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(1,1,3,.6)'; c.fillRect(cx - 160, cy - 20, 320, 40);
      c.font = `500 12px ${BODY}`; c.fillStyle = 'rgba(210,218,230,.8)';
      c.fillText('Click “Take spectrum” at night to measure the star’s velocity', cx, cy - 8, px1 - px0 - 12);
      c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.55)';
      c.fillText('dark bands on the graph are nights, light bands are days', cx, cy + 10, px1 - px0 - 12);
    }
    this.drawPgram(c, { x0: px0, x1: px1, y0: gy0, y1: gy1, labelY: py1 + 31 });
    paneEdge(c, s);
  };
  // trục chu kỳ dạng log để các đỉnh ngắn và dài cùng rõ
  const lx = (b, P) => b.x0 + ((Math.log(P) - Math.log(PMIN)) / (Math.log(PMAX) - Math.log(PMIN))) * (b.x1 - b.x0);
  const lxInv = (b, x) => Math.exp(Math.log(PMIN) + ((x - b.x0) / (b.x1 - b.x0)) * (Math.log(PMAX) - Math.log(PMIN)));
  S.drawPgram = function (c, b) {
    this.pgBox = b;
    const w = b.x1 - b.x0, G = this.xPgram();
    c.font = `700 9.5px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText('PERIODOGRAM', b.x0 - 32, b.labelY);
    if (this.xP) {
      c.font = `600 9.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = this.xPOK ? COLM : 'rgba(255,214,150,.9)';
      c.fillText(`P = ${fmt(this.xP, 3)} days`, b.x1, b.labelY);
    }
    c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(b.x0, b.y0, w, b.y1 - b.y0);
    c.font = `500 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'top';
    for (const P of [1.5, 2, 3, 4, 5, 6, 8, 10]) {
      const x = lx(b, P); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(x - 0.5, b.y0, 1, b.y1 - b.y0);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(P, P < 2 ? 1 : 0), x, b.y1 + 4);
    }
    c.textAlign = 'right'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`;
    c.fillText('trial period (days)', b.x1, b.y1 + 14);
    if (!G) {
      c.font = `500 11px ${BODY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(200,210,225,.6)';
      c.fillText(`At least ${NMIN} measurements are needed for the periodogram (${this.xMeas.length} so far)`, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, w - 12);
      return;
    }
    const Y = (p) => b.y1 - p * (b.y1 - b.y0 - 4);
    c.beginPath();
    for (let n = G.fs.length - 1; n >= 0; n--) { const x = lx(b, 1 / G.fs[n]), y = Y(G.ps[n]); n === G.fs.length - 1 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.lineTo(lx(b, 1 / G.fs[0]), b.y1); c.lineTo(lx(b, 1 / G.fs[G.fs.length - 1]), b.y1); c.closePath();
    c.fillStyle = 'rgba(127,214,255,.14)'; c.fill();
    c.beginPath();
    for (let n = G.fs.length - 1; n >= 0; n--) { const x = lx(b, 1 / G.fs[n]), y = Y(G.ps[n]); n === G.fs.length - 1 ? c.moveTo(x, y) : c.lineTo(x, y); }
    c.strokeStyle = '#7fd6ff'; c.lineWidth = 1.3; c.stroke();
    if (this.xP) {
      const x = lx(b, this.xP);
      c.strokeStyle = this.xPOK ? COLM : 'rgba(255,214,150,.9)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, b.y0); c.lineTo(x, b.y1); c.stroke();
    } else {
      c.font = `500 10px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = 'rgba(200,210,225,.65)';
      c.fillText('click a peak to choose the period', b.x0 + 6, b.y0 + 4, w - 12);
    }
  };

  // Độ sáng của sao: theo thời gian, hoặc gấp theo chu kỳ quanh lúc hành tinh được dự đoán đi qua trước sao
  S.drawExoLC = function (c) {
    const z = this.zoom, P = this.exo(), pad = 14, W = z.x1 - z.x0;
    subFrame(c, z);
    const R = this.xKOK ? this.xFit(1 / this.xP) : null;
    // pha của hành tinh suy từ đường sin vận tốc của người học: v = c + K sin(ωt + φ) = −K sin θ → θ = ωt + φ − π
    const thOf = R ? (t) => (TAU * t) / this.xP + R.ph - Math.PI : null;
    const zoomTr = !!(R && P.tr), WPH = 0.06;
    const fold = this.xView === 'fold' && this.xP;
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(zoomTr ? 'BRIGHTNESS · AROUND THE TRANSIT' : 'STAR BRIGHTNESS', z.x0 + pad, z.y0 + 12);
    if (zoomTr && this.xk != null) {
      c.font = `600 10px ${MONO}`; c.textAlign = 'right'; c.fillStyle = this.xkOK ? COLM : 'rgba(255,214,150,.9)';
      c.fillText(`model Rp/R⋆ = ${fmt(this.xk, 3)}`, z.x1 - pad, z.y0 + 12);
    }
    const x0 = z.x0 + 46, x1 = z.x1 - pad, y0 = z.y0 + 26, y1 = z.y1 - 20;
    if (y1 - y0 < 16) return;
    const lo = 0.976, hi = 1.006, Y = (f) => y1 - ((f - lo) / (hi - lo)) * (y1 - y0);
    const span = zoomTr ? 2 * WPH : fold ? 1 : Math.max(8, Math.ceil((this.xt + 0.5) / 4) * 4);
    const X = (x) => x0 + ((zoomTr ? x + WPH : x) / span) * (x1 - x0);
    const xOf = zoomTr ? (t) => frac(thOf(t) / TAU + 0.5) - 0.5 : fold ? (t) => frac(t / this.xP) : (t) => t;
    c.font = `500 9px ${MONO}`; c.textAlign = 'right'; c.textBaseline = 'middle';
    for (const f of [0.98, 0.99, 1]) {
      const y = Math.round(Y(f)) + 0.5;
      c.fillStyle = f === 1 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'; c.fillRect(x0, y - 0.5, x1 - x0, 1);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(f * 100, 0) + '%', x0 - 6, y);
    }
    c.textAlign = 'right'; c.textBaseline = 'top'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`;
    c.fillText(zoomTr ? `hours around the transit (± ${fmt(WPH * this.xP * 24, 0)} h)` : fold ? 'pha' : 'days', x1, y1 + 4);
    c.save(); c.beginPath(); c.rect(x0 - 3, y0 - 4, x1 - x0 + 6, y1 - y0 + 8); c.clip();
    c.fillStyle = 'rgba(230,236,245,.75)';
    for (const p of this.xPhot) {
      const x = xOf(p.t); if (zoomTr && Math.abs(x) > WPH) continue;
      const X0 = X(x); c.fillRect(X0 - 0.9, Y(p.f) - 0.9, 1.8, 1.8);
    }
    if (zoomTr && this.xk != null) {
      c.strokeStyle = this.xkOK ? COLM : 'rgba(255,214,150,.85)'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.beginPath();
      for (let n = 0; n <= 240; n++) {
        const ph = -WPH + (n / 240) * 2 * WPH, y = Y(this.xFlux(ph * TAU, this.xk));
        n ? c.lineTo(X(ph), y) : c.moveTo(X(ph), y);
      }
      c.stroke(); c.setLineDash([]);
    }
    if (!zoomTr && !fold) { const xc = X(this.xt); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(xc - 0.5, y0, 1, y1 - y0); }
    c.restore();
    c.font = `500 9.5px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(170,180,195,.7)';
    if (x1 - x0 < 420) { /* ô hẹp: lời nhắc nằm ở bảng điều khiển */ }
    else if (!P.tr && this.xt > P.P * 1.2) c.fillText('the planet does not pass in front of the star (seen from Earth): the brightness stays constant', x0 + 6, y1 - 2, x1 - x0 - 12);
    else if (P.tr && !R && this.xt > P.P * 1.2) c.fillText('the brightness dips periodically: the planet passes in front of the star. Find the period and K first to fold this curve', x0 + 6, y1 - 2, x1 - x0 - 12);
  };

  // ---------- Phổ trên thanh chung: phổ của sao chủ, dịch Doppler theo vận tốc lắc (nhỏ hơn nhiều một điểm ảnh) ----------
  S.spectrumExo = function () {
    const P = this.exo(), bw = AL.Spectrum.w ? AL.Spectrum.w - 80 : 800;
    return this.specOut(this.specFn(P.T, P.ci, this.xRV(this.xt) / 2.99792458e8, (2 * 400) / Math.max(200, bw)));
  };

  // ---------- Tương tác ----------
  S.pointerExo = function (type, x, y) {
    const b = this.pgBox, inPg = b && this.xPgram() && x >= b.x0 - 4 && x <= b.x1 + 4 && y >= b.y0 - 6 && y <= b.y1 + 6;
    if (type === 'down' && inPg) { this.xPick(clamp(lxInv(b, x), PMIN, PMAX)); return true; }
    if (type === 'move') AL.app.cursor(inPg ? 'pointer' : 'default');
  };
  // vị trí của chu kỳ p trên chu kỳ đồ (cho phần Hướng dẫn thao tác)
  S.xPgPoint = function (p) { const b = this.pgBox; return b && this.xPgram() ? [lx(b, p), b.y0 + (b.y1 - b.y0) * 0.35] : null; };
  S.setExo = function (id) {
    if (id === this.exId) return;
    this.exId = id; this.xResetData();
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
    const P = this.exo();
    AL.app.say(`${P.name}: ${P.blurb}`);
  };
  S.xResetData = function () {
    Object.assign(this, { xt: 0, xMeas: [], xAutoDay: -1, xAutoAt: 0, xP: null, xPOK: false, xK: null, xKOK: false, xk: null, xkOK: false, xPhot: [], xPhT: 0, xPg: null, xView: 'time', xFlash: 0 });
  };
  S.xSetPlay = function (p) {
    this.xPlay = p;
    const b = this.xPlayBtn;
    if (b && b.isConnected) { b.textContent = p ? '⏸ Pause' : '▶ Resume'; b.setAttribute('aria-pressed', String(!p)); }
  };
  S.xClear = function () {
    this.xMeas = []; this.xPg = null; this.xP = null; this.xK = null; this.xk = null; this.xView = 'time';
    this.xCheck(); AL.app.refreshPanel(); AL.app.renderChallenge();
  };

  // ---------- Trạng thái, giải thích, bảng điều khiển ----------
  S.statusExo = function () {
    const P = this.exo(), n = this.xMeas.length;
    AL.app.status(`<span class="rk">${P.sym}</span> · day ${Math.floor(this.xt) + 1} · ${this.xNight() ? 'night' : 'day'}<span class="rs">${n} velocity measurements</span>`,
      this.xNight() ? 'Click <b>Take spectrum</b> or press <kbd>Space</kbd>' : 'Daytime: wait for night to observe');
  };
  S.explainExo = function () {
    const T = AL.term, P = this.exo();
    const dl = (500 * P.K) / 2.99792458e8;
    return `<p>An ${T('exoplanet', 'exoplanet')} is too faint to photograph directly, but it tugs its host star into a slight wobble around their common barycentre. With the ${T('radial-velocity method', 'rvmethod')}, we measure the star’s spectral lines shifting back and forth by the Doppler effect with the orbital period.</p>` +
      `<p>The shift is tiny: ${fmt(P.K, 0)} m/s moves a 500 nm line by only about ${fmt(dl * 1000, 2)} pm (${fmt(dl, 5)} nm), far less than one pixel on the spectrum bar. Real spectrographs achieve this by comparing thousands of lines at once against a very stable reference scale.</p>` +
      `<p>Measurements are only possible at night, so they are scattered. The ${T('periodogram', 'periodogram')} tries every period and shows which one fits best; secondary peaks are ${T('aliases', 'alias')}. The semi-amplitude K and period P give the minimum mass Mp · sin i. A Jupiter-mass planet that orbits in only a few days is a ${T('hot Jupiter', 'hotjupiter')}.</p>` +
      (P.tr ? `<p>This planet also ${T('transits', 'transit')} its star: the brightness dips on every orbit. The depth is roughly (Rp/R⋆)², which gives the radius; i is then close to 90°, so we also know the true mass and the density.</p>` : '') +
      `<p class="src">Sources: ${P.src} GM of the Sun and Jupiter from IAU 2015 B3. Orbits are taken as circular; night-only observing and the 0.2% brightness noise are illustrative${P.tr ? '; the star’s limb-darkening coefficients are illustrative' : ''}.</p>`;
  };
  S.paintExo = function () {
    const el = this.xResEl; if (!el || !el.isConnected) return;
    const P = this.exo(), N = this.xMeas.length, R = this.xResult();
    let html = `<dl class="bin-dl"><dt>Velocity measurements</dt><dd>${N}</dd>`;
    html += `<dt>Period P</dt><dd>${this.xP ? `${fmt(this.xP, 3)} days${this.xPOK ? ' ✓' : ''}` : 'not chosen'}</dd>`;
    html += `<dt>Semi-amplitude K</dt><dd>${this.xK != null ? `${fmt(this.xK, 0)} m/s${this.xKOK ? ' ✓' : ''}` : 'not measured'}</dd>`;
    if (R) {
      html += `<dt>Mp · sin i</dt><dd>${fmt(R.m.mj, 2)} M<sub>J</sub> ≈ ${fmt(R.m.me, 0)} M<sub>⊕</sub></dd>`;
      html += `<dt>Semi-major axis a</dt><dd>${fmt(R.m.a, 4)} AU</dd>`;
      html += `<dt>Published</dt><dd>${fmt(R.ref, 3)} M<sub>J</sub> · ${fmt(R.err * 100, 0)}% off</dd>`;
      if (R.rp != null) {
        html += `<dt>Radius Rp</dt><dd>${fmt(R.rp, 2)} R<sub>J</sub> (published ${fmt(P.Rp, 3)})</dd>`;
        html += `<dt>True mass</dt><dd>${fmt(R.mp, 3)} M<sub>J</sub> (published ${fmt(P.Mp, 3)})</dd>`;
        html += `<dt>Density</dt><dd>${fmt(R.rho, 2)} g/cm³ (published ${fmt(P.rho, 3)})</dd>`;
      }
    }
    html += '</dl>';
    if (!R) html += `<p class="note">${N < NMIN ? `Measure on at least ${NMIN} nights to draw the periodogram.` : !this.xPOK ? 'Choose the correct period in the periodogram, then drag K so the sine curve fits the folded points.' : 'Drag K in step 4 so the sine curve fits the folded points.'}</p>`;
    else html += `<p class="note">M<sub>J</sub>: Jupiter’s mass, M<sub>⊕</sub>: Earth’s mass. Host-star mass ${fmt(P.Ms, 3)} M☉ taken from the source. Mercury is 0.387 AU from the Sun.</p>`;
    el.innerHTML = html;
    const fe = this.xFitEl;
    if (fe && fe.isConnected) {
      const Rf = this.xP && N >= 3 ? this.xFit(1 / this.xP) : null;
      if (!this.xP) fe.className = 'note', fe.textContent = 'No period chosen yet. Click a peak in the periodogram.';
      else if (!this.xPOK) fe.className = 'note', fe.textContent = `Folded with ${fmt(this.xP, 3)} days, the points do not line up into a sine curve yet. Try another peak.`;
      else if (this.xK == null) fe.className = 'note', fe.textContent = 'Correct period. Drag the slider so the sine curve (dashed) fits the points.';
      else if (this.xKOK) { fe.className = 'bin-ok'; fe.innerHTML = `✓ Matched! K ≈ <b>${fmt(this.xK, 0)} m/s</b>.`; }
      else { fe.className = 'note'; fe.textContent = `The sine curve is ${Rf && this.xK > Rf.K ? 'taller' : 'shorter'} than the measurements: try ${Rf && this.xK > Rf.K ? 'decreasing' : 'increasing'} K.`; }
    }
    const te = this.xTrEl;
    if (te && te.isConnected && P.tr) {
      const nIn = this.xInTransit();
      if (!this.xKOK) { te.className = 'note'; te.textContent = 'Find the period and K first: the velocity sine curve tells you when the planet passes in front of the star.'; }
      else if (nIn < 20) { te.className = 'note'; te.textContent = `Let time run longer to collect enough brightness measurements during the transit (${nIn}/20 so far).`; }
      else if (this.xk == null) { te.className = 'note'; te.textContent = 'Drag the slider so the dashed line fits the dip in brightness.'; }
      else if (this.xkOK) { te.className = 'bin-ok'; te.innerHTML = `✓ Matched! Rp/R⋆ ≈ <b>${fmt(this.xk, 3)}</b>.`; }
      else { const f = this.xFlux(0, this.xk), f0 = this.xFlux(0, P.tr.k); te.className = 'note'; te.textContent = `The model dips ${f < f0 ? 'deeper' : 'shallower'} than the measurements: try ${f < f0 ? 'decreasing' : 'increasing'} Rp/R⋆.`; }
    }
  };
  S.exoTable = function () {
    const P = this.exo();
    const rows = [
      ['Period P', `${fmt(P.P, 6)} days`],
      ['Star’s semi-amplitude K', `${fmt(P.K, 2)} m/s`],
      ['Error per measurement (r.m.s.)', `${fmt(P.sig, 1)} m/s`],
      ['Star mass M⋆', `${fmt(P.Ms, 3)} M☉`],
      ['Star temperature', `${kfmt(P.T)} K`],
      P.Msini != null ? ['Mp · sin i', `${fmt(P.Msini, 3)} M<sub>J</sub>`] : ['Mass Mp', `${fmt(P.Mp, 3)} M<sub>J</sub>`],
      ['Semi-major axis a', `${fmt(P.a, 4)} AU`],
      P.tr ? ['Rp/R⋆ · a/R⋆ · i', `${fmt(P.tr.k, 5)} · ${fmt(P.tr.aR, 2)} · ${fmt(P.tr.i, 2)}°`] : null,
      P.tr ? ['Radius Rp · density', `${fmt(P.Rp, 3)} R<sub>J</sub> · ${fmt(P.rho, 3)} g/cm³`] : null,
    ].filter(Boolean).map(([k, v]) => ({ cells: [k, v] }));
    return AL.ui.table(['Parameter', 'Value'], rows);
  };
  S.panelExo = function () {
    const ui = AL.ui, h = AL.h, P = this.exo(), full = AL.store.state.mode === 'full';
    const grid = ui.elGrid(D.EXO_ORDER, this.exId, (id) => this.setExo(id), { sub: (id) => `${fmt(D.planets[id].d, 1)} pc` });
    grid.classList.add('el-grid-3');
    const playBtn = h('button', { type: 'button', class: 'btn-ghost btn-play', 'aria-pressed': String(!this.xPlay), onclick: () => this.xSetPlay(!this.xPlay) }, this.xPlay ? '⏸ Pause' : '▶ Resume');
    this.xPlayBtn = playBtn;
    const speed = ui.seg([[0, 'Slow'], [1, 'Medium'], [2, 'Fast']], this.xSpeed, (v) => { this.xSpeed = v; AL.app.refreshPanel(); });
    speed.setAttribute('aria-label', 'Time speed');
    const view = ui.seg([['time', 'Against time'], ['fold', 'Folded by period']], this.xView, (v) => { this.xView = v; });
    view.setAttribute('aria-label', 'How to plot the velocity');
    const kMax = Math.ceil((P.K * 1.8) / 10) * 10;
    this.kSlider = ui.slider({ value: this.xK == null ? kMax / 4 : this.xK, min: 0, max: kMax, step: 0.5, label: 'Semi-amplitude K', valueText: this.xK == null ? 'drag to try' : `${fmt(this.xK, 0)} m/s`, ends: ['0', `${kMax} m/s`], onInput: (v) => this.xSetK(v) });
    this.xFitEl = h('p', { class: 'note' });
    this.xResEl = h('div', { class: 'bin-res' });
    let trStep = null;
    if (P.tr) {
      this.kkSlider = ui.slider({ value: this.xk == null ? 0.07 : this.xk, min: 0.04, max: 0.2, step: 0.001, label: 'Model Rp/R⋆', valueText: this.xk == null ? 'drag to try' : fmt(this.xk, 3), ends: ['0.04', '0.20'], onInput: (v) => this.xSetk(v) });
      this.xTrEl = h('p', { class: 'note' });
      trStep = ui.step(5, 'Measure the size from the transit', null, this.kkSlider, this.xTrEl,
        ui.note('The dashed line is the brightness computed for the planet radius you choose (relative to the star’s radius). The inclination i and a/R⋆ come from the source; real studies fit them together with Rp/R⋆.'));
    } else { this.kkSlider = null; this.xTrEl = null; }
    const exp = ui.explain('Exoplanet hunt', this.explainExo(), 'spectra'); this.explainEl = exp.body;
    requestAnimationFrame(() => this.paintExo());
    return [
      ui.step(1, 'Choose a star', null, grid, ui.note(`${P.star}: ${P.vi}. Surface temperature ${kfmt(P.T)} K.`),
        this.x3fail ? null : ui.note(`3D view: ${this.x3Note()}.`)),
      ui.step(2, 'Measure the star’s velocity', ui.linkBtn('Clear measurements', () => this.xClear()),
        ui.primary('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>Take spectrum', () => this.xCapture(), 'Space'),
        h('div', { class: 'row bin-time' }, playBtn, speed),
        ui.check('Automatic: once per night', this.xAuto, (v) => { this.xAuto = v; if (v && !this.xPlay) this.xSetPlay(true); }),
        ui.note(`Each measurement has an error of about ±${fmt(P.sig, 0)} m/s. Observing is only possible at night. Time-lapse: 1 day every ${fmt(CYC[this.xSpeed], 1)} seconds.`)),
      ui.step(3, 'Find the period', null, view,
        ui.note('Click a peak in the periodogram (below the velocity graph). The measurements are folded with that period: with the right period they line up into a sine curve.')),
      ui.step(4, 'Measure the semi-amplitude K', null, this.kSlider, this.xFitEl),
      trStep,
      ui.step(P.tr ? 6 : 5, 'Show on the simulation', null,
        ui.check('O₂ lines of Earth’s atmosphere', this.opt.earth, (v) => (this.opt.earth = v)),
        ui.check('Labels', this.opt.names, (v) => (this.opt.names = v))),
      ui.block('Results', this.xResEl),
      exp,
      full ? ui.block('Published parameters · ' + P.name, this.exoTable(), ui.note(P.src)) : null,
    ];
  };
  // hai chặng: tìm 51 Pegasi b, rồi đo khối lượng thật và bán kính của HD 209458 b
  S.challengeExo = function () {
    if (!this.xWon1) {
      const here = this.exId === 'peg51', R = here ? this.xResult() : null;
      return { text: 'Find the planet around 51 Pegasi: the right period and the minimum mass within 10%', prog: R ? `${fmt(R.err * 100, 0)}% off` : null, done: false,
        action: here ? null : { label: 'Choose 51 Pegasi', fn: () => this.setExo('peg51') } };
    }
    const here = this.exId === 'hd209458', R = here ? this.xResult() : null;
    return { text: 'Measure HD 209458 b: true mass and radius within 10%', prog: R && R.errT != null && !this.xWon2 ? `${fmt(R.errT * 100, 0)}% off` : null, done: this.xWon2,
      action: here || this.xWon2 ? null : { label: 'Choose HD 209458', fn: () => this.setExo('hd209458') } };
  };
  S.resetExo = function () {
    Object.assign(this, { exId: 'tauboo', xPlay: true, xSpeed: 1, xAuto: false, xWon1: false, xWon2: false, xSaid: {} });
    this.xResetData();
    this.showX3(false);
  };

  AL.StarModes.exo = {
    question: 'How can we find a planet around another star?',
    intro: 'A planet around another star is too faint to photograph directly, but it makes its host star wobble slightly. Measure the star’s velocity over many nights, then look for the repeating period: that is the planet’s fingerprint!',
    quiz: 'exoplanet',
    layout: S.layoutExo, update: S.updateExo, draw: S.drawExo, primary: S.xCapture, pointer: S.pointerExo,
    spectrum: S.spectrumExo, status: S.statusExo, explain: S.explainExo, panel: S.panelExo, challenge: S.challengeExo,
    accent() { return this.exo().color; }, reset: S.resetExo, show: S.showX3,
    peek() { return [AL.ui.primary('Take spectrum', () => this.xCapture())]; },
  };
})();
