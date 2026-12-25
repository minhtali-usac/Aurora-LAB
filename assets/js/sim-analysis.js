/* Aurora-LAB — Ngọn lửa, chế độ PHÂN TÍCH: đo nồng độ bằng hấp thụ nguyên tử (AAS) và phát xạ nguyên tử (AES).
 * Quy trình: đo dãy chuẩn → dựng đường chuẩn → đo mẫu chưa biết → tính nồng độ (nhớ hệ số pha loãng).
 * Mô hình:
 *   AAS  A = −log₁₀[(10^(−kC) + s) / (1 + s)], s = 0,5 % ánh sáng lạc. k suy từ giới hạn trên của khoảng làm việc
 *        trong cẩm nang Agilent (2010), ứng với độ hấp thụ 0,8–1,0 (lấy 0,9).
 *   AES  I ∝ (C/M) · (g₁/g₀)·e^(−ΔE/kT) · A_ki/λ · (1 − 10^(−kC)) / (kC·ln10): Boltzmann, xác suất phát xạ NIST, tự hấp thụ.
 * Bỏ qua: ion hóa, nhiễu hóa học, thay đổi hiệu suất nguyên tử hóa theo nhiệt độ. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, F = AL.SimFlame, { h, fmt, clamp, lerp } = AL;
  const MONO = '"JetBrains Mono", ui-monospace, monospace', BODY = '"Be Vietnam Pro", system-ui, sans-serif', DISP = '"Chakra Petch", system-ui, sans-serif';
  // nm: vạch đo · up: giới hạn trên của khoảng làm việc (mg/L) · g: g*/g₀ · Aki: 10⁸ s⁻¹ · M: khối lượng mol (g/mol)
  const EL = {
    Na: { nm: 589.0, up: 1, g: 2, Aki: 0.616, M: 22.99 }, K: { nm: 766.5, up: 2, g: 2, Aki: 0.379, M: 39.10 },
    Ca: { nm: 422.7, up: 3, g: 3, Aki: 2.20, M: 40.08 }, Mg: { nm: 285.2, up: 1, g: 3, Aki: 5.00, M: 24.31 },
    Cu: { nm: 324.8, up: 10, g: 2, Aki: 1.37, M: 63.55 }, Fe: { nm: 248.3, up: 15, g: 11 / 9, Aki: 4.81, M: 55.85 },
    Zn: { nm: 213.9, up: 2, g: 3, Aki: 7.14, M: 65.38 }, Pb: { nm: 283.3, up: 50, g: 3, Aki: 0.58, M: 207.2 },
  };
  const ORDER = Object.keys(EL), KB = 8.617333e-5, STRAY = 0.005, NSTD = 6, T0 = 2500;
  const kOf = (e) => 0.9 / e.up;
  const ratio = (e, T) => e.g * Math.exp(-AL.eV(e.nm) / (KB * T)); // N*/N₀
  const aas = (e, c) => -Math.log10((10 ** (-kOf(e) * c) + STRAY) / (1 + STRAY));
  const raw = (e, c, T) => { const x = kOf(e) * c * Math.LN10; return (c / e.M) * ratio(e, T) * (e.Aki / e.nm) * (x > 1e-9 ? (1 - Math.exp(-x)) / x : 1); };
  const UNIT = 100 / raw(EL.Na, 0.5, T0); // đơn vị tùy ý: Na 0,5 mg/L ở 2500 K cho 100
  const aes = (e, c, T) => raw(e, c, T) * UNIT;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

  // Bình phương tối thiểu, đa thức bậc 1 hoặc 2 → {p: [c0, c1, c2], r2}
  function fit(pts, deg) {
    const n = deg + 1, m = Array.from({ length: n }, () => Array(n + 1).fill(0));
    for (const { c, s } of pts) for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) m[i][j] += c ** (i + j); m[i][n] += s * c ** i; }
    for (let i = 0; i < n; i++) for (let r = 0; r < n; r++) if (r !== i) { const f = m[r][i] / m[i][i]; for (let j = i; j <= n; j++) m[r][j] -= f * m[i][j]; }
    const p = m.map((r, i) => r[n] / r[i]); while (p.length < 3) p.push(0);
    const av = pts.reduce((a, q) => a + q.s, 0) / pts.length;
    const res = pts.reduce((a, q) => a + (q.s - at(p, q.c)) ** 2, 0), tot = pts.reduce((a, q) => a + (q.s - av) ** 2, 0);
    return { p, r2: tot > 0 ? 1 - res / tot : 0 };
  }
  const at = (p, c) => p[0] + p[1] * c + p[2] * c * c;

  const A = (AL.SimAnalysis = { _: { EL, ratio, aas, aes, fit, at } });
  A.reset = function () {
    Object.assign(this, { el: 'Na', meth: 'aas', T: T0, std: [], run: null, queue: [], res: null, df: 1, ans: '', msg: '', n: 0, score: 0, hov: null, lod: null, solved: false, shown: 0 });
    this.newSample(true);
  };
  A.e = function () { return EL[this.el]; };
  A.top = function () { return this.e().up / 2; };
  A.level = function (i) { return (this.e().up / 10) * i; };
  A.fc = function (c) { return fmt(c, this.top() <= 1 ? 3 : 2); };
  A.sym = function () { return this.meth === 'aas' ? 'A' : 'I'; };
  A.fs = function (s) { return fmt(s, this.meth === 'aas' ? 3 : 1); };
  A.true = function (c) { return this.meth === 'aas' ? aas(this.e(), c) : aes(this.e(), c, this.T); };
  // một số đọc: trung bình 3 lần lặp
  A.read = function (c) {
    const s = this.true(c), sd = this.meth === 'aas' ? 0.003 + 0.006 * s : 0.5 + 0.015 * s;
    return s + (sd * gauss()) / Math.sqrt(3);
  };
  A.done = function () { return this.std.length === NSTD; };
  A.curve = function () { return this.std.length >= 3 ? fit(this.std, this.meth === 'aas' ? 1 : 2) : null; };
  A.weak = function () { const f = this.done() && this.curve(); return !!f && f.r2 < 0.98; };
  // mẫu lẻ nằm trong dãy chuẩn; mẫu chẵn đậm hơn dãy chuẩn nên phải pha loãng
  A.newSample = function (first) {
    this.n = first ? 1 : this.n + 1;
    this.u = this.n % 2 ? 0.25 + Math.random() * 0.65 : 3 + Math.random() * 5;
    Object.assign(this, { res: null, ans: '', msg: '', solved: false, df: 1 });
  };
  A.c0 = function () { return this.u * this.top(); };
  A.clear = function () { Object.assign(this, { std: [], run: null, queue: [], res: null, msg: '', ans: '', lod: null, hov: null }); };
  A.touch = function () { AL.app.refreshPanel(); this.status(); AL.app.accent(); };
  A.choose = function (id) { if (id === this.el) return; this.el = id; this.clear(); this.newSample(true); AL.store.set({ line: null }); this.touch(); };
  A.setMeth = function (m) { if (m === this.meth) return; this.meth = m; this.clear(); this.touch(); };
  A.setT = function (T) {
    this.T = T; const had = this.std.length || this.run; if (had) this.clear();
    this.status(); clearTimeout(this._tt); this._tt = setTimeout(() => { if (AL.app.isActive(F) && F.mode === 'ana') AL.app.refreshPanel(); }, 450);
  };
  A.measureStd = function () {
    if (this.run) return; this.clear();
    this.queue = Array.from({ length: NSTD }, (_, i) => ({ kind: 'std', c: this.level(i), i })); this.next(); this.touch();
  };
  A.measureSample = function () {
    if (this.run || !this.done()) return;
    this.res = null; this.msg = ''; this.queue = [{ kind: 'smp', c: this.c0() / this.df }]; this.next(); this.touch();
  };
  A.next = function () { const q = this.queue.shift(); this.run = q ? { ...q, t: 0 } : null; };
  A.finish = function () {
    const r = this.run, s = this.read(r.c);
    if (r.kind === 'std') {
      this.std.push({ c: r.c, s });
      if (this.done()) { // giới hạn phát hiện: 3 lần độ lệch chuẩn của 10 lần đo mẫu trắng, chia cho độ dốc
        const b = Array.from({ length: 10 }, () => this.read(0)), m = b.reduce((x, y) => x + y) / 10;
        const sd = Math.sqrt(b.reduce((x, y) => x + (y - m) ** 2, 0) / 9), f = this.curve();
        this.lod = f.p[1] > 0 ? (3 * sd) / f.p[1] : null;
      }
    } else this.res = s;
    this.next(); if (!this.run) this.touch(); else this.status();
  };
  A.check = function () {
    const v = parseFloat(String(this.ans).replace(',', '.')), c = this.c0();
    const say = (t, m) => { this.msg = t; AL.app.say(t, m); AL.app.refreshPanel(); };
    if (this.res == null) return say('Hãy đo mẫu trước, rồi tính nồng độ từ đường chuẩn.', 'think');
    if (!(v > 0)) return say('Hãy nhập một nồng độ lớn hơn 0.', 'think');
    if (this.weak()) return say('Đường chuẩn này không dùng được vì tín hiệu chìm trong nhiễu. Hãy đổi phương pháp hoặc nhiệt độ rồi đo lại.', 'think');
    if (this.over()) return say('Tín hiệu của mẫu nằm ngoài dãy chuẩn, nên không được kéo dài đường chuẩn để tính. Hãy pha loãng mẫu rồi đo lại.', 'think');
    // đúng khi gần giá trị thật, hoặc khi tính đúng từ đường chuẩn của chính người học (nhiễu của máy không phải lỗi của họ)
    const near = Math.abs(v / c - 1) <= 0.08, est = this.estimate() * this.df;
    if (near || Math.abs(v / est - 1) <= 0.03) {
      this.solved = true; this.score++;
      const t = near ? `Chính xác! Nồng độ ${this.el} trong mẫu là ${this.fc(c)} mg/L.`
        : `Bạn tính đúng theo đường chuẩn. Giá trị thật là ${this.fc(c)} mg/L, lệch ${fmt(Math.abs(v / c - 1) * 100, 0)}% vì tín hiệu ở điều kiện này nhiễu nhiều.`;
      if (this.score >= 2 && !F.wonA) { F.wonA = true; this.msg = t; AL.app.win(t + ' Bạn đã phân tích đúng 2 mẫu, kể cả mẫu phải pha loãng.'); AL.app.refreshPanel(); } else say(t, 'win');
      AL.app.renderChallenge(); return;
    }
    say(this.df > 1 && Math.abs((v * this.df) / c - 1) <= 0.08
      ? `Đây là nồng độ của dung dịch đã pha loãng. Hãy nhân với hệ số pha loãng ${this.df} để có nồng độ trong mẫu ban đầu.`
      : 'Chưa khớp. Gióng ngang từ tín hiệu của mẫu tới đường chuẩn, rồi gióng xuống trục nồng độ, hoặc giải phương trình đường chuẩn.', 'hmm');
  };
  // nồng độ ứng với tín hiệu của mẫu trên đường chuẩn (chia đôi khoảng)
  A.estimate = function () {
    const f = this.curve(); let a = 0, b = this.top() * 1.15;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (at(f.p, m) < this.res) a = m; else b = m; }
    return (a + b) / 2;
  };
  A.over = function () { return this.res != null && this.done() && this.res > this.std[NSTD - 1].s * 1.05; };

  // ---------- Bố cục và cập nhật ----------
  A.layout = function (w, hh) {
    const q = document.querySelector('.stage-q'), y0 = q && q.offsetHeight ? q.offsetTop + q.offsetHeight + 8 : 80;
    const bh = clamp((hh - y0) * 0.38, 104, 170);
    this.W = w; this.H = hh; this.app = { y0, bh, yb: y0 + bh * 0.36 };
    this.pl = { x0: 58, x1: w - 18, y0: y0 + bh + 28, y1: hh - 34 };
  };
  A.update = function (dt) {
    const r = this.run;
    if (r) { r.t += dt; if (r.t >= 0.85) this.finish(); }
    const c = this.run ? this.run.c : 0, k = Math.min(1, dt * 9);
    this.shown = lerp(this.shown || 0, this.true(c), k);
    this.tint = lerp(this.tint || 0, r ? clamp(c / this.top(), 0, 1) : 0, k);
  };

  // ---------- Vẽ ----------
  const beamRGB = (nm) => (nm < 380 ? [176, 150, 255] : AL.mixRGB(AL.nmRGB(nm), [255, 255, 255], 0.15));
  A.draw = function (c, w, hh, t) {
    c.fillStyle = '#030408'; c.fillRect(0, 0, w, hh);
    this.drawRig(c, w, t); this.drawPlot(c);
  };
  A.drawRig = function (c, w, t) {
    const { y0, bh, yb } = this.app, e = this.e(), on = this.meth === 'aas', rgb = beamRGB(e.nm), small = w < 560;
    const X = (f) => w * f, ly = y0 + bh - 9, fx = X(0.37), fw = X(small ? 0.15 : 0.13), my = y0 + bh * 0.62;
    const cap = (s, x) => { c.font = `500 ${small ? 9 : 10.5}px ${BODY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(200,210,225,.8)'; c.fillText(s, x, ly); };
    const box = (x0, x1, y, hgt) => { const g = c.createLinearGradient(0, y, 0, y + hgt); g.addColorStop(0, '#232a38'); g.addColorStop(1, '#10141d'); c.fillStyle = g; c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x0, y, x1 - x0, hgt, 7); c.fill(); c.stroke(); };
    // đèn cathode rỗng (chỉ dùng cho AAS)
    c.globalAlpha = on ? 1 : 0.35;
    c.strokeStyle = 'rgba(190,215,255,.55)'; c.lineWidth = 1.3; c.fillStyle = 'rgba(150,190,255,.07)';
    c.beginPath(); c.roundRect(X(0.03), yb - 17, X(0.16), 34, 13); c.fill(); c.stroke();
    c.fillStyle = '#8b94a6'; c.fillRect(X(0.055), yb - 9, X(0.035), 18);
    if (on) { const g = c.createRadialGradient(X(0.1), yb, 0, X(0.1), yb, 22); g.addColorStop(0, AL.rgba(rgb, 0.95)); g.addColorStop(1, AL.rgba(rgb, 0)); c.fillStyle = g; c.fillRect(X(0.1) - 22, yb - 22, 44, 44); }
    c.globalAlpha = 1;
    cap(on ? (small ? `đèn ${this.el}` : `đèn cathode rỗng ${this.el}`) : 'đèn tắt', X(0.11));
    // đầu đốt khe dài và ngọn lửa
    c.fillStyle = '#4a5262'; c.fillRect(fx - fw / 2, my, fw, 7); c.fillStyle = '#2b313d'; c.fillRect(fx - 7, my + 7, 14, bh * 0.15);
    const glow = D.flame[this.el] ? AL.hexRGB(D.flame[this.el].glow) : [80, 125, 255];
    const fl = AL.mixRGB([80, 125, 255], glow, this.tint * 0.8), H = my - y0 - 2;
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const x = fx - fw / 2 + (fw * (i + 0.5)) / 9, top = my - H * (0.8 + 0.12 * Math.sin(t * 7 + i * 1.7));
      const g = c.createLinearGradient(0, my, 0, top); g.addColorStop(0, 'rgba(120,170,255,.5)'); g.addColorStop(0.3, AL.rgba(fl, 0.34)); g.addColorStop(1, AL.rgba(fl, 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(x - fw / 11, my); c.quadraticCurveTo(x - fw / 13, my - H * 0.5, x, top); c.quadraticCurveTo(x + fw / 13, my - H * 0.5, x + fw / 11, my); c.fill();
    }
    // chùm sáng: AAS yếu đi sau ngọn lửa; AES do chính ngọn lửa phát ra
    const ray = (x0, x1, a) => { if (a < 0.01) return; const g = c.createLinearGradient(0, yb - 6, 0, yb + 6); g.addColorStop(0, AL.rgba(rgb, 0)); g.addColorStop(0.5, AL.rgba(rgb, a)); g.addColorStop(1, AL.rgba(rgb, 0)); c.fillStyle = g; c.fillRect(x0, yb - 6, x1 - x0, 12); };
    const mx0 = X(0.55), mx1 = X(0.72), dx0 = X(0.77), dx1 = X(0.97), s = this.shown;
    const out = on ? 10 ** -s : clamp(s / (s + 25), 0, 0.9);
    if (on) { ray(X(0.12), fx - fw / 2, 0.9); ray(fx - fw / 2, fx + fw / 2, 0.45 + 0.4 * out); }
    ray(fx + fw / 2, mx0, 0.9 * out); ray(mx1, dx0, 0.9 * out);
    c.globalCompositeOperation = 'source-over';
    if (small) cap(`${fmt(this.T, 0)} K`, fx); else cap(`ngọn lửa ${fmt(this.T, 0)} K`, fx);
    // bộ đơn sắc và đầu dò
    box(mx0, mx1, yb - 24, 48);
    c.font = `600 ${small ? 9.5 : 11.5}px ${MONO}`; c.textAlign = 'center'; c.fillStyle = AL.rgba(rgb, 1); c.fillText(fmt(e.nm, 1), (mx0 + mx1) / 2, yb - 6);
    c.fillStyle = 'rgba(200,210,225,.65)'; c.font = `500 9.5px ${MONO}`; c.fillText(e.nm < 380 ? 'nm · UV' : 'nm', (mx0 + mx1) / 2, yb + 9);
    cap('bộ đơn sắc', (mx0 + mx1) / 2);
    box(dx0, dx1, yb - 24, 48);
    c.font = `700 ${small ? 13 : 18}px ${MONO}`; c.fillStyle = '#7dffb0'; c.fillText(`${this.sym()} ${this.fs(Math.max(0, s))}`, (dx0 + dx1) / 2, yb);
    cap('đầu dò', (dx0 + dx1) / 2);
    // dung dịch đang hút vào
    const r = this.run, sx = fx - fw / 2 - X(0.045), sy = my + 2;
    c.strokeStyle = 'rgba(200,225,255,.5)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(sx - 9, sy); c.lineTo(sx - 9, sy + 20); c.lineTo(sx + 9, sy + 20); c.lineTo(sx + 9, sy); c.stroke();
    if (r) {
      c.fillStyle = 'rgba(120,180,255,.45)'; const lv = 14 * (1 - r.t * 0.6); c.fillRect(sx - 8, sy + 19 - lv, 16, lv);
      c.strokeStyle = 'rgba(160,205,255,.8)'; c.beginPath(); c.moveTo(sx + 2, sy + 16); c.quadraticCurveTo(sx + 12, sy - 14, fx - 7, my + 12); c.stroke();
    }
  };

  A.drawPlot = function (c) {
    const p = this.pl, top = this.top(), f = this.curve(), W = p.x1 - p.x0, H = p.y1 - p.y0; if (H < 40) return;
    const cm = top * 1.12, exp = this.true(top), big = Math.max(exp, this.meth === 'aas' ? 0.05 : 4, ...this.std.map((q) => q.s), this.res || 0) * 1.14;
    const X = (v) => p.x0 + (v / cm) * W, Y = (s) => p.y1 - (clamp(s, 0, big) / big) * H;
    this.map = { X, Y, cm, big };
    c.fillStyle = 'rgba(255,255,255,.02)'; c.fillRect(p.x0, p.y0, W, H);
    c.font = `500 10px ${MONO}`; c.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const x = X(this.level(i));
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(x, p.y0); c.lineTo(x, p.y1); c.stroke();
      c.fillStyle = 'rgba(190,200,215,.75)'; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillText(fmt(this.level(i), top <= 1 ? 2 : 1), x, p.y1 + 5);
    }
    const q0 = 10 ** Math.floor(Math.log10(big / 4)), st = [1, 2, 5, 10].find((m) => (m * q0 * 5.01) >= big) * q0; // vạch chia tròn số
    c.textAlign = 'right'; c.textBaseline = 'middle';
    for (let v = 0; v <= big + 1e-9; v += st) { const y = Y(v); c.strokeStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(p.x0, y); c.lineTo(p.x1, y); c.stroke(); c.fillStyle = 'rgba(190,200,215,.75)'; c.fillText(fmt(v, st < 0.1 ? 2 : st < 1 ? 1 : 0), p.x0 - 6, y); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x0, p.y1); c.lineTo(p.x1, p.y1); c.stroke();
    c.font = `600 10.5px ${BODY}`; c.fillStyle = 'rgba(215,224,238,.85)'; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText(`C(${this.el}), mg/L`, p.x1, p.y1 + 18);
    c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillText(this.meth === 'aas' ? 'độ hấp thụ A' : 'cường độ phát xạ I (đơn vị tùy ý)', p.x0 - 44, p.y0 - 8);
    if (!this.std.length && !this.run) { c.font = `500 12.5px ${BODY}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(200,210,225,.6)'; c.fillText('Đo dãy chuẩn để dựng đường chuẩn', (p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2); }
    const col = beamRGB(this.e().nm);
    if (f) {
      c.strokeStyle = AL.rgba(AL.mixRGB(col, [255, 255, 255], 0.35), 0.9); c.lineWidth = 1.8; c.beginPath();
      for (let i = 0; i <= 60; i++) { const v = (top * i) / 60; i ? c.lineTo(X(v), Y(at(f.p, v))) : c.moveTo(X(v), Y(at(f.p, v))); } c.stroke();
    }
    for (const q of this.std) { c.fillStyle = '#fff'; c.beginPath(); c.arc(X(q.c), Y(q.s), 4, 0, 7); c.fill(); c.strokeStyle = AL.rgba(col, 1); c.lineWidth = 1.6; c.stroke(); }
    if (this.done()) AL.tag(c, this.eq(), p.x0 + 10, p.y0 + 14, { font: `600 11px ${MONO}`, color: '#e8eef8' });
    if (this.res != null) {
      const y = Y(this.res), bad = this.over();
      c.setLineDash([6, 4]); c.strokeStyle = bad ? '#ff7a6b' : '#ffb066'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p.x0, y); c.lineTo(p.x1, y); c.stroke(); c.setLineDash([]);
      AL.tag(c, bad ? 'mẫu nằm ngoài dãy chuẩn: cần pha loãng' : `mẫu ${this.sym()} = ${this.fs(this.res)}`, p.x1 - 6, y + (y > p.y0 + 34 ? -13 : 15), { align: 'right', font: `600 11px ${BODY}`, color: bad ? '#ffa195' : '#ffcf9a' });
    }
    // con trỏ đọc đồ thị
    if (this.hov) {
      const { x, y } = this.hov, v = ((x - p.x0) / W) * cm, s = ((p.y1 - y) / H) * big;
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, p.y0); c.lineTo(x, p.y1); c.moveTo(p.x0, y); c.lineTo(p.x1, y); c.stroke();
      AL.tag(c, `C ${this.fc(v)} · ${this.sym()} ${this.fs(s)}`, clamp(x, p.x0 + 80, p.x1 - 80), clamp(y + 18, p.y0 + 14, p.y1 - 12), { align: 'center', font: `600 11px ${MONO}`, color: '#fff' });
    }
  };
  // Phương trình đường chuẩn, viết với đủ chữ số để tính
  A.eq = function () {
    const f = this.curve(), P = f.p, g = (v) => { const a = Math.abs(v); return fmt(a, a >= 100 ? 1 : a >= 1 ? 3 : 4); }, sg = (v) => (v < 0 ? ' − ' : ' + ');
    const lin = `${P[1] < 0 ? '−' : ''}${g(P[1])}·C${sg(P[0])}${g(P[0])}`;
    return `${this.sym()} = ${this.meth === 'aas' ? lin : `${P[2] < 0 ? '−' : ''}${g(P[2])}·C²${sg(P[1])}${g(P[1])}·C${sg(P[0])}${g(P[0])}`}   R² = ${fmt(f.r2, 4)}`;
  };

  // ---------- Tương tác ----------
  A.primary = function () { if (this.run) return; if (!this.done()) this.measureStd(); else if (!this.solved) this.measureSample(); else { this.newSample(); this.touch(); } };
  A.primaryLabel = function () { return this.run ? 'Đang đo…' : !this.done() ? 'Đo dãy chuẩn' : this.solved ? 'Lấy mẫu mới' : 'Đo mẫu'; };
  A.pointer = function (type, x, y) {
    const p = this.pl, inn = x >= p.x0 && x <= p.x1 && y >= p.y0 && y <= p.y1;
    if (type === 'leave') { this.hov = null; return; }
    this.hov = inn ? { x, y } : null; AL.app.cursor(inn ? 'crosshair' : 'default');
    return type === 'down' && inn;
  };
  A.spectrum = function () {
    const e = this.e(), s = this.shown, I = this.meth === 'aas' ? 10 ** -s : clamp(s / (s + 25), 0, 1);
    return { lines: I > 0.02 ? [{ id: D.lineId(this.el, e.nm), nm: e.nm, w: 0, I }] : [], refs: [{ id: D.lineId(this.el, e.nm), nm: e.nm, w: 0 }], empty: e.nm < 380 ? `Vạch đang đo, ${fmt(e.nm, 1)} nm, nằm trong vùng tử ngoại nên mắt không thấy` : 'Chưa có tín hiệu ở vạch đang đo' };
  };
  A.status = function () {
    const e = this.e(), r = this.run;
    const what = r ? (r.kind === 'smp' ? 'đang đo mẫu' : r.i ? `đang đo chuẩn ${r.i}: ${this.fc(r.c)} mg/L` : 'đang đo mẫu trắng') : this.res != null ? `mẫu: ${this.sym()} = ${this.fs(this.res)}` : this.done() ? 'đã có đường chuẩn' : 'chưa có đường chuẩn';
    AL.app.status(`<span class="rk">${this.el}</span> ${fmt(e.nm, 1)} nm · ${this.meth === 'aas' ? 'AAS' : 'AES'}<span class="rs">${what}</span>`, 'Rê chuột hoặc chạm vào đồ thị để đọc nồng độ và tín hiệu');
  };
  A.explainHTML = function () {
    const TT = AL.term, e = this.e(), R = ratio(e, this.T), nm = fmt(e.nm, 1), many = 1 / R;
    const oneIn = many < 1e6 ? fmt(Math.round(many / 10 ** Math.floor(Math.log10(many) - 1)) * 10 ** Math.floor(Math.log10(many) - 1), 0) : AL.sci(many);
    const src = '<p class="src">Nguồn: Agilent (2010) cho khoảng làm việc; NIST cho bước sóng và xác suất phát xạ. Nhiễu của máy là mô phỏng.</p>';
    if (this.meth === 'aas') return `<p>${TT('AAS', 'aas')}: đèn cathode rỗng làm bằng chính ${D.species[this.el].name} chiếu đúng vạch ${nm} nm qua ngọn lửa. Nguyên tử ở trạng thái cơ bản hấp thụ bớt, và ${TT('độ hấp thụ A', 'absorbance')} tỉ lệ với nồng độ C.</p><p class="muted">Ở ${fmt(this.T, 0)} K, cứ khoảng ${oneIn} nguyên tử ở trạng thái cơ bản mới có 1 nguyên tử bị kích thích. Gần như mọi nguyên tử đều sẵn sàng hấp thụ, nên AAS ít phụ thuộc vào nhiệt độ ngọn lửa.</p><div class="formula">$A = \\log_{10}\\dfrac{I_0}{I} = kC$</div>${src}`;
    return `<p>${TT('AES', 'aes')}: tắt đèn, đo ánh sáng ${nm} nm do chính nguyên tử trong lửa phát ra. Chỉ nguyên tử đang bị kích thích mới phát sáng, và ở ${fmt(this.T, 0)} K thì cứ khoảng ${oneIn} nguyên tử ở trạng thái cơ bản mới có 1 nguyên tử như vậy.</p><p class="muted">Kéo nhiệt độ lên để thấy tín hiệu tăng rất nhanh. Đường chuẩn cong ở nồng độ cao vì nguyên tử chưa bị kích thích hấp thụ lại ánh sáng của nguyên tử bên cạnh (tự hấp thụ).</p><div class="formula">$\\dfrac{N^*}{N_0} = \\dfrac{g^*}{g_0}\\,e^{-\\Delta E / k_B T}$</div>${src}`;
  };
  A.panel = function () {
    const ui = AL.ui, full = AL.store.state.mode === 'full', f = this.done() && this.curve();
    const exp = ui.explain('Nguyên tắc đo', this.explainHTML(), 'spectra');
    const inp = h('input', { type: 'text', class: 'pt-find ana-in', inputmode: 'decimal', autocomplete: 'off', value: this.ans, placeholder: 'mg/L', 'aria-label': `Nồng độ ${this.el} trong mẫu ban đầu, mg/L`, disabled: this.solved || this.res == null });
    inp.addEventListener('input', () => { this.ans = inp.value; });
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') this.check(); });
    const T = ui.slider({ value: this.T, min: 2000, max: 3200, step: 50, label: 'Nhiệt độ ngọn lửa', valueText: `${fmt(this.T, 0)} K`, ends: ['2000 K', '3200 K'], onInput: (v) => { this.setT(v); T.setValue(`${fmt(v, 0)} K`); } });
    const mainBtn = () => { const b = ui.primary(this.primaryLabel(), () => this.primary(), 'Space'); b.disabled = !!this.run; return b; };
    const warn = !f ? null : this.weak()
      ? ui.note(this.meth === 'aes' ? `<b>R² quá thấp:</b> tín hiệu phát xạ của ${this.el} chìm trong nhiễu. Vạch ${fmt(this.e().nm, 1)} nm cần ${fmt(AL.eV(this.e().nm), 2)} eV để kích thích, quá cao với ngọn lửa này. Thử AAS, hoặc tăng nhiệt độ.` : '<b>R² quá thấp:</b> hãy đo lại dãy chuẩn.')
      : ui.note(`${this.eq()}${this.lod ? `<br>Giới hạn phát hiện (3 lần nhiễu của mẫu trắng): ${fmt(this.lod, this.lod < 0.01 ? 4 : 3)} mg/L` : ''}`);
    return [
      ui.step(1, 'Chọn nguyên tố cần đo', null, ui.elGrid(ORDER, this.el, (id) => this.choose(id), { sub: (id) => fmt(EL[id].nm, 1) })),
      ui.step(2, 'Chọn phương pháp', null, ui.seg([['aas', 'AAS · hấp thụ'], ['aes', 'AES · phát xạ']], this.meth, (v) => this.setMeth(v)), T,
        ui.note('Không khí – acetylene khoảng 2500 K, N₂O – acetylene khoảng 3000 K. Đổi điều kiện thì phải đo lại đường chuẩn.')),
      ui.step(3, 'Dựng đường chuẩn', this.done() && !this.run ? ui.linkBtn('Đo lại', () => this.measureStd()) : null,
        this.done() ? null : mainBtn(), warn || ui.note(`Đo mẫu trắng và 5 dung dịch chuẩn từ ${this.fc(this.level(1))} đến ${this.fc(this.top())} mg/L.`)),
      ui.step(4, `Đo mẫu số ${this.n}`, null,
        this.done() ? h('div', { class: 'ana-df' }, h('span', { class: 'note' }, 'Pha loãng'), ui.seg([[1, 'không'], [5, '5 lần'], [10, '10 lần']], this.df, (v) => { if (this.run || this.solved) return this.touch(); this.df = v; this.res = null; this.msg = ''; this.touch(); })) : null,
        this.done() ? mainBtn() : ui.note('Cần có đường chuẩn trước.'),
        this.done() ? h('div', { class: 'calc-row ana-ans' }, h('span', null, 'C mẫu ban đầu ='), inp, h('button', { type: 'button', class: 'btn-ghost', disabled: this.solved || this.res == null, onclick: () => this.check() }, 'Kiểm tra')) : null,
        this.msg ? h('p', { class: 'note ana-msg' + (this.solved ? ' ok' : ''), role: 'status' }, this.msg) : null),
      exp,
      full && this.std.length ? ui.block('Số liệu dãy chuẩn', ui.table(['C (mg/L)', this.sym()], this.std.map((q) => ({ key: q.c, cells: [this.fc(q.c), this.fs(q.s)] })))) : null,
      full ? ui.block(`Tỉ lệ nguyên tử bị kích thích ở ${fmt(this.T, 0)} K`, ui.table(['Nguyên tố', 'λ (nm)', 'ΔE (eV)', 'N*/N₀'], ORDER.slice().sort((a, b) => EL[b].nm - EL[a].nm).map((id) => ({ key: id, cells: [`<b style="color:${D.species[id].color}">${id}</b>`, fmt(EL[id].nm, 1), fmt(AL.eV(EL[id].nm), 2), AL.sci(ratio(EL[id], this.T))], click: () => this.choose(id) })), this.el),
        ui.note('Tính bằng phân bố Boltzmann. ΔE càng lớn thì càng ít nguyên tử bị kích thích, nên các vạch tử ngoại như Zn 213,9 nm hợp với AAS hơn AES.')) : null,
    ];
  };
  A.challenge = function () { return { text: 'Tính đúng nồng độ của 2 mẫu chưa biết', prog: `${Math.min(2, this.score)}/2`, done: !!F.wonA, action: this.std.length || this.run ? null : { label: 'Đo dãy chuẩn', fn: () => this.measureStd() } }; };
  A.accent = function () { const g = D.flame[this.el]; return g ? g.glow : D.species[this.el].color; };
  A.peek = function () { const b = AL.ui.primary(this.primaryLabel(), () => this.primary()); b.disabled = !!this.run; return [b]; };
  A.exportData = function () {
    const f = this.done() && this.curve();
    return {
      name: 'duong-chuan', title: `Đường chuẩn ${this.el} ${fmt(this.e().nm, 1)} nm · ${this.meth === 'aas' ? 'AAS' : 'AES'}`,
      meta: [['Nhiệt độ ngọn lửa (K)', this.T], ['R²', f ? +f.r2.toFixed(5) : null], ['Giới hạn phát hiện (mg/L)', this.lod], ['Tín hiệu của mẫu', this.res], ['Hệ số pha loãng', this.res != null ? this.df : null]],
      cols: ['C (mg/L)', this.meth === 'aas' ? 'Độ hấp thụ A' : 'Cường độ I (đơn vị tùy ý)'], rows: this.std.map((q) => [+q.c.toPrecision(6), +q.s.toFixed(4)]),
    };
  };

  // ---------- Ghép vào thẻ Ngọn lửa: mỗi hàm chuyển sang chế độ đang mở ----------
  const base = {}, isAna = () => F.mode === 'ana';
  F.mode = 'look'; F.wonA = false;
  for (const k of ['update', 'draw', 'primary', 'pointer', 'spectrum', 'status', 'explainHTML', 'challenge', 'accent', 'peek']) {
    base[k] = F[k]; F[k] = function (...a) { return isAna() ? A[k](...a) : base[k].apply(F, a); };
  }
  for (const k of ['resize', 'panel', 'onState', 'enter', 'reset', 'question']) base[k] = F[k];
  Object.defineProperty(F, 'question', { get: () => (isAna() ? 'Trong mẫu có bao nhiêu nguyên tố này?' : base.question) });
  F.resize = function (w, hh) { base.resize.call(F, w, hh); A.layout(w, hh); };
  F.panel = function () {
    const pick = AL.ui.seg([['look', 'Nhận biết'], ['ana', 'Phân tích nồng độ']], F.mode, (v) => F.setMode(v));
    pick.classList.add('seg-top'); pick.setAttribute('aria-label', 'Chế độ thí nghiệm');
    return isAna() ? [pick, ...A.panel()] : [F.myst ? null : pick, ...base.panel.call(F)];
  };
  F.onState = function (s, ch) { const r = base.onState.call(F, s, ch); return isAna() ? ch.mode : r; };
  F.enter = function () { if (isAna()) A.status(); else base.enter.call(F); };
  F.reset = function () { base.reset.call(F); F.mode = 'look'; F.wonA = false; A.reset(); };
  F.quizKey = () => (isAna() ? 'analysis' : 'flame');
  F.setMode = function (mode, quiet) {
    if (mode === F.mode || !['look', 'ana'].includes(mode)) return;
    F.mode = mode; F.myst = null; F.refHover = null; F.scope.drag = false;
    if (!AL.app.isActive(F)) return;
    AL.store.set({ line: null }); AL.app.syncHash(); AL.Spectrum.reset();
    document.getElementById('stage-q').textContent = F.question;
    document.getElementById('sim').setAttribute('aria-label', 'Thí nghiệm: ' + F.question);
    A.layout(F.W, F.H); F.enter();
    if (quiet) return;
    AL.app.refreshPanel(); AL.app.renderChallenge(); AL.app.accent();
    if (mode === 'ana' && !A.seen) { A.seen = true; AL.app.say('Màu lửa cho biết có nguyên tố nào. Muốn biết có bao nhiêu, ta đo các dung dịch đã biết nồng độ trước, dựng đường chuẩn, rồi so mẫu với nó.'); }
  };
  A.reset();
})();
