/* Aurora-LAB — Mô phỏng 5, chế độ ĐƯỜNG CONG QUAY (dùng khung của sim-star.js, chạy trong AL.SimGal)
 * Câu hỏi: Vì sao rìa thiên hà quay nhanh đến vậy?
 * Số liệu thật từ cơ sở dữ liệu SPARC (Lelli và cs., 2016), xem D.rotgals trong data.js. Hydrogen trung hòa phát vạch 21 cm;
 * đĩa nghiêng góc i nên một bên tiến lại, một bên lùi xa: vận tốc đo dọc hướng nhìn là ±V·sin i, suy ra V.
 * Mô hình khối lượng: V² = V_khí|V_khí| + Υ⋆·V_sao² + V_quầng², quầng giả đẳng nhiệt
 *   V_quầng² = V∞²·[1 − (Rc/R)·arctan(R/Rc)].
 * Khối lượng trong bán kính R (coi như phân bố cầu): M = V²R/G. Độ khớp: độ lệch tương đối trung bình (r.m.s.) tại các
 * điểm đã đo có R ≥ 0,15 Rmax (vùng trong cùng có chuyển động không tròn và sai số lớn).
 * Khung 3D (rot3d.js) dựng từ bản đồ khí THINGS và ảnh bầu trời thật. Khung 2D dự phòng (máy không có WebGL) và bề rộng
 * vạch 21 cm là minh họa; góc nghiêng, thang dài đĩa sao và mọi vận tốc là số liệu công bố. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, S = AL.SimStar, { fmt, clamp, lerp } = AL;
  const { C_KMS, MONO, BODY, DISP, niceStep, paneFrame, paneEdge, subFrame, boxFrame } = S._h;
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const G_KPC = 4.30091e-6; // kpc·(km/s)²/M☉
  const L21 = 211.061; // mm
  const HE = 1.33; // khối lượng khí = 1,33 × hydrogen trung hòa (kể cả helium)
  const NMIN = 6, TOL = 0.06, R_IN = 0.15, R_OUT = 0.6;
  const COL = { star: '#ffc46b', gas: '#6fc3ff', vis: '#ffffff', halo: '#b79bff', tot: '#7dff72' };
  const TXT = { star: 'sao', gas: 'khí', vis: 'sao + khí', halo: 'quầng tối', tot: 'tổng cộng' };
  for (const id of D.ROT_ORDER) D.rotgals[id].id = id;
  // bản đồ mặt đĩa cho khung 3D (tools/build-rot-maps.py): hi, st là nửa bề rộng bản đồ khí và ảnh sao (kpc), v0 thang vận tốc
  // (km/s), speed: số triệu năm trôi qua mỗi giây
  const R3 = { n3198: { hi: 49.37, v0: 200, st: 20.07, bulge: 1, speed: 40 }, n2403: { hi: 23.37, v0: 200, st: 11.03, bulge: 0.75, speed: 25 }, n6503: { st: 7.65, bulge: 0.85, speed: 22 }, d154: { hi: 6.63, v0: 80, st: 2.59, bulge: 0.3, speed: 22 } };
  const urlOf = (f) => 'assets/img/rot/' + f;
  // khối lượng theo tỉ (10⁹) lần Mặt Trời
  const mTxt = (m) => (m >= 1e12 ? `${fmt(m / 1e12, 2)} nghìn tỉ` : m >= 1e11 ? `${fmt(m / 1e9, 0)} tỉ` : `${fmt(m / 1e9, 1)} tỉ`) + ' M☉';

  const fresh = () => ({ rotId: 'n3198', rIx: 8, rMeas: {}, rU: 0.5, rHalo: false, rVi: 80, rRc: 8, rWon: false, rVel: true, rFlash: 0, rDrag: false, rSaid: {}, rAng: 0 });
  Object.assign(S, fresh(), { rTex: {}, rVelTex: {}, rotPlot: null, r3: null, r3on: false, r3big: false, r3fail: false, r3load: null });

  S.rg = function () { return D.rotgals[this.rotId]; };
  S.rMax = function () { const p = this.rg().rc; return p[p.length - 1][0]; };
  S.rSet = function () { return this.rMeas[this.rotId] || (this.rMeas[this.rotId] = {}); };
  S.rList = function () { const m = this.rSet(); return this.rg().rc.filter((p, i) => m[i]); };
  // vận tốc quay của từng thành phần tại điểm p của bảng số liệu
  S.rModel = function (p) {
    const [R, , , vg, vd] = p, g2 = vg * Math.abs(vg), s2 = this.rU * vd * vd;
    const h2 = this.rHalo ? this.rVi ** 2 * (1 - (this.rRc / R) * Math.atan(R / this.rRc)) : 0;
    const q = (x) => Math.sqrt(Math.max(0, x));
    return { gas: q(g2), star: q(s2), vis: q(g2 + s2), halo: q(h2), tot: q(g2 + s2 + h2) };
  };
  S.rFit = function () {
    const Rm = this.rMax(), L = this.rList(), use = L.filter((p) => p[0] >= R_IN * Rm);
    const outer = use.filter((p) => p[0] >= R_OUT * Rm);
    if (!use.length) return { n: L.length, outer: 0, rms: null, ok: false };
    let s = 0, d = 0;
    for (const p of use) s += (this.rModel(p).tot / p[1] - 1) ** 2;
    for (const p of outer) d += this.rModel(p).tot / p[1] - 1;
    const rms = Math.sqrt(s / use.length);
    return { n: L.length, outer: outer.length, rms, out: outer.length ? d / outer.length : null, ok: this.rHalo && L.length >= NMIN && outer.length >= 2 && rms < TOL };
  };
  // cân thiên hà ở điểm đo xa nhất (chỉ có nghĩa khi đã đo tới vùng rìa)
  S.rMass = function () {
    const L = this.rList(), p = L[L.length - 1], G = this.rg();
    if (!p || p[0] < R_OUT * this.rMax()) return null;
    const dyn = (p[1] ** 2 * p[0]) / G_KPC, star = this.rU * G.L * 1e9, gas = HE * G.MHI * 1e9;
    return { R: p[0], V: p[1], dyn, star, gas, dark: 1 - (star + gas) / dyn };
  };

  // ---------- Đo đạc ----------
  S.rMeasure = function () {
    if (this.mode !== 'rot') return;
    const G = this.rg(), p = G.rc[this.rIx], m = this.rSet(), isNew = !m[this.rIx];
    m[this.rIx] = 1; this.rFlash = 1;
    const n = this.rList().length, vs = p[1] * Math.sin(G.inc * RAD);
    this.rAfter();
    if (!isNew) return;
    if (n === 1) AL.app.say(`Hai bên tâm lệch nhau 2 × ${fmt(vs, 0)} km/s dọc hướng nhìn. Đĩa nghiêng ${G.inc}°, nên vận tốc quay thật là ${fmt(vs, 0)} / sin ${G.inc}° ≈ ${fmt(p[1], 0)} km/s.`);
    else if (p[0] >= R_OUT * this.rMax() && !this.rSaid.out) { this.rSaid.out = true; AL.app.say(`Ở tận ${fmt(p[0], 0)} kpc, nơi gần như hết sao, khí vẫn quay ${fmt(p[1], 0)} km/s. Nếu chỉ có sao và khí thì ở đây chỉ được khoảng ${fmt(this.rModel(p).vis, 0)} km/s!`, 'think'); }
  };
  S.rMeasureAll = function () {
    const m = this.rSet(); this.rg().rc.forEach((p, i) => (m[i] = 1));
    this.rFlash = 1; this.rAfter(); AL.app.refreshPanel();
  };
  S.rAfter = function () { this.rCheck(); this.paintRot(); this.statusRot(); AL.app.renderChallenge(); };
  S.rCheck = function () {
    const F = this.rFit();
    if (!F.ok || this.rWon) return;
    this.rWon = true;
    const M = this.rMass();
    AL.app.win(`Bạn vừa tìm ra dấu vết của vật chất tối! Mô hình khớp ${this.rg().name}, lệch trung bình chỉ ${fmt(F.rms * 100, 1)}%.` + (M ? ` Trong bán kính ${fmt(M.R, 0)} kpc, sao và khí chỉ chiếm khoảng ${fmt((1 - M.dark) * 100, 0)}% khối lượng.` : ''));
  };
  S.setRot = function (id) {
    if (id === this.rotId) return;
    this.rotId = id; this.rIx = Math.round((this.rg().rc.length - 1) * 0.2);
    this.rHalo = false; this.rU = 0.5; this.rVi = 80; this.rRc = 8;
    AL.app.refreshPanel(); this.statusRot(); AL.app.accent(); AL.app.renderChallenge();
  };
  S.setRIx = function (i, sync) {
    this.rIx = clamp(Math.round(i), 0, this.rg().rc.length - 1);
    if (this.rSl) sync ? this.rSl.sync(this.rIx, this.rTxt()) : this.rSl.setValue(this.rTxt());
    this.statusRot();
  };
  S.rTxt = function () { return `R = ${fmt(this.rg().rc[this.rIx][0], 1)} kpc`; };

  // ---------- Bố cục, vẽ ----------
  S.layoutRot = function () { this.layoutPanes(0.26, 74, 124); this.placeR3(); };
  S.placeR3 = function () { if (this.r3 && this.pbox) this.r3.place(this.r3big ? { x: 0, y: 0, w: this.W, h: this.H } : this.pbox); };
  S.state3dRot = function () {
    const G = this.rg();
    if (!this.r3G || this.r3G.id !== G.id) this.r3G = { id: G.id, inc: G.inc, rc: G.rc, Rd: G.Rd, Rm: this.rMax(), ...R3[G.id], hiUrl: urlOf(G.id + '-hi.jpg'), stUrl: urlOf(G.id + '-star.jpg') };
    return { G: this.r3G, R: G.rc[this.rIx][0], doppler: this.rVel, halo: this.rHalo, vInf: this.rVi, rc: this.rRc, names: this.opt.names };
  };
  S.showR3 = function (on) {
    this.r3on = !!on && this.mode === 'rot' && !this.r3fail;
    if (!this.r3on && this.r3big) { this.r3big = false; if (this.r3) this.r3.setBig(false); }
    if (this.r3) { this.r3.show(this.r3on); if (this.r3on) this.placeR3(); return; }
    if (!this.r3on || this.r3load) return;
    this.r3load = import(new URL('assets/js/rot3d.js', document.baseURI).href)
      .then((mod) => {
        this.r3 = mod.create(document.getElementById('canvas-wrap'), () => this.state3dRot(), { onBig: (b) => { this.r3big = b; this.placeR3(); } });
        this.placeR3(); this.r3.show(this.r3on);
      })
      .catch(() => { this.r3fail = true; this.r3on = false; })
      .finally(() => { this.r3load = null; });
  };
  S.updateRot = function (dt) { this.rFlash = Math.max(0, this.rFlash - dt * 1.8); this.rAng += dt * 0.12; };
  S.drawRot = function (c) { if (!this.r3 || !this.r3on) this.drawDisk(c); this.drawCurve(c); this.drawLine21(c); };

  // Đĩa nhìn thẳng từ trên xuống (minh họa): sao tập trung theo hàm mũ với thang dài Rd, khí trải ra tới Rmax
  S.rDiskTex = function () {
    const G = this.rg(); if (this.rTex[G.id]) return this.rTex[G.id];
    const n = 320, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), im = c.createImageData(n, n), Rm = this.rMax(), arms = G.id === 'd154' ? 0.15 : 1, r = AL.rng(9);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, q = Math.hypot(x, y), k = (j * n + i) * 4;
      if (q >= 1) continue;
      const R = q * Rm, th = Math.atan2(y, x), sp = 0.5 + 0.5 * Math.cos(2 * th - 5.2 * Math.log(q * 12 + 0.6));
      const wave = lerp(1, 0.35 + 1.1 * sp * sp, arms * clamp(q * 8, 0, 1)), grain = 0.86 + 0.28 * r();
      const st = Math.min(1, 1.25 * Math.exp(-R / (G.Rd * 1.6)) * wave), ga = 0.8 * Math.exp(-q * 1.4) * wave * grain * (1 - q ** 6);
      im.data[k] = Math.min(255, 255 * st + 120 * ga); im.data[k + 1] = Math.min(255, 236 * st + 175 * ga); im.data[k + 2] = Math.min(255, 205 * st + 255 * ga);
      im.data[k + 3] = 255 * Math.min(1, st * 1.3 + ga * 1.6);
    }
    c.putImageData(im, 0, 0);
    return (this.rTex[G.id] = cv);
  };
  // Trường vận tốc dọc hướng nhìn: V(R)·cos θ; xanh = tiến lại, đỏ = lùi xa
  S.rVelMap = function () {
    const G = this.rg(); if (this.rVelTex[G.id]) return this.rVelTex[G.id];
    const n = 200, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), im = c.createImageData(n, n), P = G.rc, Rm = this.rMax(), Vm = Math.max(...P.map((p) => p[1]));
    const V = (R) => { let i = P.findIndex((p) => p[0] >= R); if (i < 0) i = P.length - 1; if (!i) return (P[0][1] * R) / P[0][0]; return lerp(P[i - 1][1], P[i][1], (R - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1, q = Math.hypot(x, y), k = (j * n + i) * 4;
      if (q >= 1) continue;
      const u = (V(q * Rm) / Vm) * (x / (q || 1)), t = Math.min(1, Math.abs(u) * 1.15), col = AL.mixRGB([255, 255, 255], u > 0 ? [255, 78, 58] : [70, 130, 255], t);
      im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    return (this.rVelTex[G.id] = cv);
  };
  S.rGeo = function () {
    const b = this.pbox, ci = Math.cos(this.rg().inc * RAD), compact = b.h < 200;
    const a = Math.max(30, Math.min(b.w * (compact ? 0.4 : 0.45), (b.h * (compact ? 0.3 : 0.36)) / ci));
    return { cx: b.x + b.w / 2, cy: b.y + b.h * (compact ? 0.55 : 0.5), a, ci, compact };
  };
  S.drawDisk = function (c) {
    const b = this.pbox; if (!b) return;
    const G = this.rg(), g = this.rGeo(), Rm = this.rMax(), names = this.opt.names;
    c.save(); boxFrame(c, b); c.clip();
    c.save(); c.translate(g.cx, g.cy); c.scale(1, g.ci); c.save(); c.rotate(this.rAng);
    c.drawImage(this.rDiskTex(), -g.a, -g.a, g.a * 2, g.a * 2); c.restore();
    if (this.rVel) { c.globalCompositeOperation = 'multiply'; c.drawImage(this.rVelMap(), -g.a, -g.a, g.a * 2, g.a * 2); c.globalCompositeOperation = 'source-over'; }
    c.restore();
    // vòng chứa 90% ánh sáng của một đĩa hàm mũ: R = 3,89 Rd
    const a90 = ((3.89 * G.Rd) / Rm) * g.a;
    c.setLineDash([4, 4]); c.strokeStyle = 'rgba(255,214,150,.75)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(g.cx, g.cy, a90, a90 * g.ci, 0, 0, TAU); c.stroke();
    // khe đo ở hai bên tâm, trên trục dài
    c.setLineDash([2, 4]); c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(g.cx - g.a, g.cy); c.lineTo(g.cx + g.a, g.cy); c.stroke(); c.setLineDash([]);
    const x = (G.rc[this.rIx][0] / Rm) * g.a, sh = clamp(g.a * g.ci * 0.5, 12, 26);
    for (const s of [-1, 1]) {
      const col = s < 0 ? '#8fb0ff' : '#ff8a7a';
      c.fillStyle = 'rgba(2,3,8,.35)'; c.strokeStyle = col; c.lineWidth = 2;
      c.beginPath(); c.roundRect(g.cx + s * x - 5, g.cy - sh, 10, sh * 2, 4); c.fill(); c.stroke();
    }
    const F = `600 11px ${BODY}`;
    c.textAlign = 'left'; c.textBaseline = 'top'; c.font = `700 13px ${DISP}`; c.fillStyle = '#eef3fa'; c.fillText(G.name, b.x + 12, b.y + 10);
    c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(210,218,230,.8)'; c.fillText(`${G.vi} · nghiêng i = ${G.inc}°`, b.x + 12, b.y + 27, b.w - 24);
    if (names) {
      const ty = g.compact ? g.cy : g.cy - g.a * g.ci - 20;
      if (!g.compact) {
        AL.tag(c, 'tiến lại gần', g.cx - g.a * 0.55, ty, { align: 'center', font: F, color: '#a9c3ff' });
        AL.tag(c, 'lùi ra xa', g.cx + g.a * 0.55, ty, { align: 'center', font: F, color: '#ffb0a4' });
        AL.tag(c, 'nét đứt: 90% ánh sáng sao nằm bên trong', g.cx, g.cy + g.a * g.ci + 22, { align: 'center', font: `500 10.5px ${BODY}`, color: '#ffe0b0' });
      }
      // thước đo
      let L = 1; for (const v of [1, 2, 5, 10, 20]) if ((v / Rm) * g.a <= g.a * 0.7) L = v;
      const len = (L / Rm) * g.a, x1 = b.x + b.w - 14, y1 = b.y + b.h - (g.compact ? 12 : 34);
      c.strokeStyle = '#eef3fa'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x1 - len, y1 - 3); c.lineTo(x1 - len, y1 + 3); c.moveTo(x1 - len, y1); c.lineTo(x1, y1); c.moveTo(x1, y1 - 3); c.lineTo(x1, y1 + 3); c.stroke();
      c.textAlign = 'right'; c.textBaseline = 'bottom'; c.font = `600 10.5px ${MONO}`; c.fillStyle = '#eef3fa'; c.fillText(`${L} kpc`, x1, y1 - 5);
    }
    if (!g.compact) { c.textAlign = 'left'; c.textBaseline = 'bottom'; c.font = `500 10px ${BODY}`; c.fillStyle = 'rgba(200,210,225,.65)'; c.fillText('Hình minh họa · góc nghiêng và kích thước theo số liệu thật', b.x + 12, b.y + b.h - 8, b.w - 24); }
    c.restore();
  };

  S.drawCurve = function (c) {
    const s = this.scr, W = s.x1 - s.x0, pad = 14, hdr = 22, G = this.rg(), P = G.rc, m = this.rSet(), Rm = this.rMax(), n = this.rList().length;
    paneFrame(c, s);
    const hy = s.y0 + hdr / 2 + 3;
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(W > 400 ? 'ĐƯỜNG CONG QUAY · VẬN TỐC THEO KHOẢNG CÁCH TỚI TÂM' : 'ĐƯỜNG CONG QUAY', s.x0 + pad, hy);
    c.font = `600 10.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = '#dfe6f0'; c.fillText(`${n}/${P.length} điểm`, s.x1 - pad, hy);
    // chú giải các đường
    const keys = this.rHalo ? ['star', 'gas', 'vis', 'halo', 'tot'] : ['star', 'gas', 'vis'];
    let lx = s.x0 + pad; const ly = s.y0 + hdr + 11; c.font = `600 10px ${BODY}`; c.textAlign = 'left';
    for (const k of keys) {
      c.strokeStyle = COL[k]; c.lineWidth = k === 'tot' ? 2.4 : 1.6; c.setLineDash(k === 'vis' ? [5, 3] : []); c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + 14, ly); c.stroke(); c.setLineDash([]);
      c.fillStyle = 'rgba(220,228,240,.85)'; c.fillText(TXT[k], lx + 18, ly); lx += 18 + c.measureText(TXT[k]).width + 12;
    }
    const yMax = Math.max(...P.map((p) => p[1])) * 1.3, xMax = Rm * 1.04;
    const px0 = s.x0 + 46, px1 = s.x1 - pad, py0 = s.y0 + hdr + 34, py1 = s.y1 - 30;
    const X = (r) => px0 + (r / xMax) * (px1 - px0), Y = (v) => py1 - (v / yMax) * (py1 - py0);
    this.rotPlot = { x0: px0, x1: px1, y0: py0, y1: py1, xMax };
    c.font = `500 9.5px ${MONO}`; c.textAlign = 'right';
    const ys = niceStep(yMax, Math.max(3, Math.round((py1 - py0) / 36)));
    for (let v = 0; v <= yMax; v += ys) { const y = Math.round(Y(v)); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(px0, y, px1 - px0, 1); c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(v, 0), px0 - 6, y); }
    c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${MONO}`; c.fillText('km/s', s.x0 + pad - 4, py0 - 3);
    const xs = niceStep(xMax, Math.max(3, Math.round((px1 - px0) / 70)));
    c.textAlign = 'center'; c.textBaseline = 'top'; c.font = `500 9.5px ${MONO}`;
    for (let r = 0; r <= xMax; r += xs) { const x = Math.round(X(r)); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x, py0, 1, py1 - py0); c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(r, xs < 1 ? 1 : 0), x, py1 + 5); }
    c.textAlign = 'right'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`; c.fillText('khoảng cách tới tâm R (kpc)', px1, py1 + 16);
    c.save(); c.beginPath(); c.rect(px0, py0 - 4, px1 - px0 + 6, py1 - py0 + 6); c.clip();
    const cur = P[this.rIx];
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.setLineDash([2, 4]); c.beginPath(); c.moveTo(X(cur[0]), py0); c.lineTo(X(cur[0]), py1); c.stroke(); c.setLineDash([]);
    const M = P.map((p) => this.rModel(p));
    for (const k of keys) {
      c.strokeStyle = COL[k]; c.lineWidth = k === 'tot' ? 2.4 : 1.6; c.globalAlpha = k === 'tot' ? 1 : k === 'vis' && !this.rHalo ? 0.95 : 0.65; c.setLineDash(k === 'vis' ? [5, 3] : []); c.lineJoin = 'round';
      c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(M[i][k])) : c.moveTo(X(p[0]), Y(M[i][k])))); c.stroke();
    }
    c.globalAlpha = 1; c.setLineDash([]);
    P.forEach((p, i) => {
      const x = X(p[0]);
      if (!m[i]) { c.fillStyle = 'rgba(200,210,225,.35)'; c.fillRect(x - 0.5, py1 - 5, 1, 5); return; }
      const y = Y(p[1]); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y(p[1] - p[2])); c.lineTo(x, Y(p[1] + p[2])); c.stroke();
      c.fillStyle = G.color; c.beginPath(); c.arc(x, y, P.length > 50 ? 2.6 : 3.6, 0, TAU); c.fill();
      if (i === this.rIx) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 7 + (1 - this.rFlash) * 1, 0, TAU); c.stroke(); }
    });
    c.restore();
    if (!n) {
      const cx = (px0 + px1) / 2, cy = lerp(py0, py1, 0.2);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `500 12px ${BODY}`; const t = 'Các đường: vận tốc nếu chỉ có sao và khí. Hãy đo để so sánh.';
      c.fillStyle = 'rgba(1,1,3,.7)'; const tw = Math.min(px1 - px0, c.measureText(t).width + 16); c.fillRect(cx - tw / 2, cy - 12, tw, 24); c.fillStyle = 'rgba(210,218,230,.85)'; c.fillText(t, cx, cy, px1 - px0 - 12);
    }
    paneEdge(c, s);
  };

  // Vạch 21 cm ở hai bên tâm; trục ngang là vận tốc dọc hướng nhìn so với tâm thiên hà
  S.drawLine21 = function (c) {
    const z = this.zoom, W = z.x1 - z.x0, pad = 14, G = this.rg(), p = G.rc[this.rIx], vs = p[1] * Math.sin(G.inc * RAD);
    subFrame(c, z);
    const vm = Math.max(...G.rc.map((q) => q[1])) * 1.25, X = (v) => z.x0 + pad + ((v + vm) / (2 * vm)) * (W - pad * 2);
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)'; c.fillText(W > 380 ? `VẠCH 21 cm Ở HAI BÊN TÂM · R = ${fmt(p[0], 1)} kpc` : 'VẠCH 21 cm', z.x0 + pad, z.y0 + 12);
    c.textAlign = 'right'; c.font = `600 10.5px ${MONO}`; c.fillStyle = '#dfe6f0'; c.fillText(`Δλ = ±${fmt((L21 * vs) / C_KMS, 3)} mm`, z.x1 - pad, z.y0 + 12);
    const y0 = z.y0 + 26, y1 = z.y1 - 24; if (y1 - y0 < 10) return;
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(z.x0 + pad, y1, W - pad * 2, 1);
    c.setLineDash([3, 3]); c.strokeStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(X(0), y0); c.lineTo(X(0), y1); c.stroke(); c.setLineDash([]);
    const sg = vm * 0.045;
    for (const s of [-1, 1]) {
      const col = s < 0 ? [120, 160, 255] : [255, 120, 100], v0 = s * vs;
      c.beginPath(); c.moveTo(X(v0 - 4 * sg), y1);
      for (let u = -4; u <= 4; u += 0.2) c.lineTo(X(v0 + u * sg), y1 - (y1 - y0 - 8) * Math.exp(-0.5 * u * u));
      c.lineTo(X(v0 + 4 * sg), y1); c.fillStyle = AL.rgba(col, 0.28 + 0.4 * this.rFlash); c.fill(); c.strokeStyle = AL.rgba(col, 0.95); c.lineWidth = 1.5; c.stroke();
    }
    c.font = `500 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'top'; const st = niceStep(2 * vm, 6);
    for (let v = -Math.floor(vm / st) * st; v <= vm; v += st) { c.fillStyle = 'rgba(190,200,215,.55)'; c.fillText(v < 0 ? '−' + fmt(-v, 0) : fmt(v, 0), X(v), y1 + 5); }
    if (this.opt.names) { c.font = `500 9.5px ${BODY}`; c.textBaseline = 'bottom'; c.textAlign = 'right'; c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText('km/s', z.x1 - pad, y1 - 2); }
  };

  S.spectrumRot = function () { return { lines: [], refs: [], empty: 'Vạch 21 cm là sóng vô tuyến, nằm rất xa ngoài vùng mắt thấy: xem ô ở dưới đồ thị' }; };

  // ---------- Tương tác ----------
  S.pointerRot = function (type, x, y) {
    const b = this.pbox, P = this.rotPlot, g = this.rGeo(), Rm = this.rMax();
    const inB = b && !this.r3on && x >= b.x && x <= b.x + b.w && Math.abs(y - g.cy) < Math.max(34, g.a * g.ci), inP = P && x >= P.x0 && x <= P.x1 && y >= P.y0 && y <= P.y1;
    const near = (R) => { let k = 0; this.rg().rc.forEach((p, i, A) => { if (Math.abs(p[0] - R) < Math.abs(A[k][0] - R)) k = i; }); return k; };
    if (type === 'down' && (inB || inP)) this.rDrag = inB ? 'disk' : 'plot';
    if (this.rDrag && (type === 'down' || type === 'move')) this.setRIx(near(this.rDrag === 'disk' ? (Math.abs(x - g.cx) / g.a) * Rm : ((x - P.x0) / (P.x1 - P.x0)) * P.xMax), true);
    if (type === 'move') AL.app.cursor(this.rDrag || inB || inP ? 'ew-resize' : 'default');
    if (type === 'up' || type === 'leave') this.rDrag = false;
  };

  // ---------- Trạng thái, giải thích, bảng điều khiển ----------
  S.statusRot = function () {
    const G = this.rg(), p = G.rc[this.rIx], done = this.rSet()[this.rIx];
    AL.app.status(`<span class="rk">${G.sym}</span> · R = ${fmt(p[0], 1)} kpc<span class="rs">${done ? `V = ${fmt(p[1], 0)} ± ${fmt(p[2], 0)} km/s` : 'chưa đo'}</span>`,
      done ? 'Kéo khe đo sang vị trí khác, nhớ đo cả vùng rìa' : 'Bấm <b>Đo vận tốc</b> hoặc phím <kbd>Space</kbd>');
  };
  S.explainRot = function () {
    const T = AL.term;
    return `<p>Càng xa Mặt Trời, hành tinh quay càng chậm, vì gần hết khối lượng nằm ở Mặt Trời. Ánh sáng của thiên hà cũng tập trung gần tâm, nên ta chờ đợi ${T('đường cong quay', 'rotcurve')} đi xuống ở vùng rìa. Nhưng số đo lại gần như <b>nằm ngang</b>.</p>` +
      `<p>Khí hydrogen phát ${T('vạch 21 cm', 'line21')} ở rất xa phía ngoài các ngôi sao, nên ta đo được tới tận đó. Từ $M = V^2R/G$, V không đổi nghĩa là khối lượng vẫn tăng đều theo R, dù ánh sáng đã hết: đó là dấu vết của ${T('vật chất tối', 'darkmatter')}, xếp thành một ${T('quầng', 'halo')} rộng bao quanh đĩa.</p>` +
      `<p>Năm 1933, Zwicky đã nghi ngờ điều này ở cụm thiên hà Hậu Phát. Từ năm 1970, các phép đo của Rubin, Ford và nhiều người khác cho thấy nó phổ biến ở các thiên hà. Chưa ai bắt được hạt vật chất tối nào; một số nhà khoa học thử hướng khác là sửa định luật hấp dẫn (thuyết MOND).</p>` +
      `<p class="src">Nguồn: Lelli, McGaugh &amp; Schombert (2016), cơ sở dữ liệu SPARC; đường cong gốc của ${this.rg().name}: ${this.rg().orig}; Begeman và cs. (1991) cho mô hình quầng; Zwicky (1933); Rubin &amp; Ford (1970); Milgrom (1983). Vạch 21 cm được vẽ minh họa ở vận tốc thật; vùng trong của một số thiên hà đo bằng vạch Hα.</p>`;
  };
  S.paintRot = function () {
    const F = this.rFit(), fe = this.rFitEl, re = this.rResEl, me = this.rMsgEl, L = this.rList();
    if (me && me.isConnected) me.textContent = L.length < NMIN ? `Đã đo ${L.length} vị trí. Đo ít nhất ${NMIN}, trong đó có vùng rìa.` : F.outer < 2 ? 'Chưa đủ điểm ở vùng rìa: kéo khe ra xa tâm hơn.' : `Đã đo ${L.length} vị trí, đủ để so với mô hình.`;
    if (fe && fe.isConnected) {
      if (F.ok) { fe.className = 'bin-ok'; fe.textContent = `✓ Khớp! Lệch trung bình ${fmt(F.rms * 100, 1)}%.`; }
      else {
        fe.className = 'note';
        fe.textContent = L.length < NMIN || F.outer < 2 ? 'Đo thêm rồi quay lại đây để so mô hình với số đo.'
          : !this.rHalo ? `Lệch trung bình ${fmt(F.rms * 100, 0)}%. Ở vùng rìa, sao và khí cho vận tốc ${F.out < 0 ? 'thấp' : 'cao'} hơn số đo khoảng ${fmt(Math.abs(F.out) * 100, 0)}%. Thử kéo Υ⋆ xem có khớp được cả đường cong không.`
            : `Lệch trung bình ${fmt(F.rms * 100, 1)}%. Vùng rìa đang ${F.out < 0 ? 'thấp: thử tăng V∞' : 'cao: thử giảm V∞'}; vùng trong chỉnh bằng Rc.`;
      }
    }
    if (re && re.isConnected) {
      const M = this.rMass();
      re.innerHTML = !M ? '<p class="note">Đo tới vùng rìa để cân được thiên hà.</p>'
        : `<dl class="kv"><dt>Tới bán kính</dt><dd>${fmt(M.R, 1)} kpc · V = ${fmt(M.V, 0)} km/s</dd><dt>Khối lượng cần có</dt><dd><b>${mTxt(M.dyn)}</b> (V²R/G)</dd><dt>Sao (Υ⋆ × độ sáng)</dt><dd>${mTxt(M.star)}</dd><dt>Khí</dt><dd>${mTxt(M.gas)}</dd><dt>Phần không nhìn thấy</dt><dd><b>${M.dark > 0 ? fmt(M.dark * 100, 0) + '%' : '0%'}</b></dd></dl>`;
    }
  };
  S.panelRot = function () {
    const ui = AL.ui, h = AL.h, G = this.rg(), full = AL.store.state.mode === 'full', n = this.rList().length;
    const grid = ui.elGrid(D.ROT_ORDER, this.rotId, (id) => this.setRot(id), { sub: (id) => `${fmt(D.rotgals[id].D, 1)} Mpc` });
    grid.classList.add('el-grid-2', 'el-grid-gal');
    this.rSl = ui.slider({ value: this.rIx, min: 0, max: G.rc.length - 1, step: 1, label: 'Vị trí khe đo', valueText: this.rTxt(), ends: ['gần tâm', 'rìa'], onInput: (v) => this.setRIx(v) });
    const uT = () => `${fmt(this.rU, 2)} M☉/L☉`;
    const uS = ui.slider({ value: this.rU, min: 0, max: 1.5, step: 0.05, label: 'Khối lượng sao Υ⋆', valueText: uT(), ends: ['0', '1,5'], onInput: (v) => { this.rU = v; uS.setValue(uT()); this.rAfter(); } });
    const vS = ui.slider({ value: this.rVi, min: 20, max: 200, step: 1, label: 'Vận tốc ở rất xa V∞', valueText: `${fmt(this.rVi, 0)} km/s`, ends: ['20', '200 km/s'], onInput: (v) => { this.rVi = v; vS.setValue(`${fmt(v, 0)} km/s`); this.rAfter(); } });
    const rS = ui.slider({ value: this.rRc, min: 0.5, max: 15, step: 0.25, label: 'Bán kính lõi Rc', valueText: `${fmt(this.rRc, 2)} kpc`, ends: ['0,5', '15 kpc'], onInput: (v) => { this.rRc = v; rS.setValue(`${fmt(v, 2)} kpc`); this.rAfter(); } });
    this.rMsgEl = h('p', { class: 'note' }); this.rFitEl = h('p', { class: 'note' }); this.rResEl = h('div', { class: 'bin-res' });
    const exp = ui.explain('Vì sao rìa quay nhanh?', this.explainRot(), 'spectra'); this.explainEl = exp.body;
    requestAnimationFrame(() => this.paintRot());
    return [
      ui.step(1, 'Chọn thiên hà', null, grid, ui.note(`${G.name}: ${G.vi}. ${R3[G.id].hi ? 'Khung 3D dựng từ bản đồ khí thật của kính vô tuyến VLA (khảo sát THINGS) và ảnh bầu trời SDSS.' : 'Khung 3D dùng ảnh thật của các ngôi sao; phần khí là mô hình vì chưa có bản đồ mở.'}`)),
      ui.step(2, 'Đo vận tốc quay', null, this.rSl,
        ui.primary('Đo vận tốc', () => { const a = this.rList().length; this.rMeasure(); if (a < 3 && this.rList().length === 3) AL.app.refreshPanel(); }, 'Space'), this.rMsgEl,
        n >= 3 && n < G.rc.length ? h('button', { type: 'button', class: 'btn-ghost', onclick: () => this.rMeasureAll() }, 'Đo hết các vị trí còn lại') : null),
      ui.step(3, 'Thử giải thích bằng sao và khí', null, uS, ui.note(`${AL.term('Υ⋆', 'masslight')}: mỗi đơn vị độ sáng ứng với bao nhiêu khối lượng sao. Giá trị hợp lý khoảng 0,5.`)),
      ui.step(4, 'Thêm vật chất tối', null, ui.check('Có quầng vật chất tối', this.rHalo, (v) => { this.rHalo = v; this.rAfter(); AL.app.refreshPanel(); }), this.rHalo ? vS : null, this.rHalo ? rS : null, this.rFitEl),
      ui.block('Cân thiên hà', this.rResEl),
      ui.step(5, 'Hiện trên mô phỏng', null, ui.check('Màu theo vận tốc (Doppler)', this.rVel, (v) => (this.rVel = v)), ui.check('Nhãn trên hình', this.opt.names, (v) => (this.opt.names = v))),
      exp,
      full ? ui.block('Số liệu công bố', ui.table(['Thiên hà', 'D (Mpc)', 'i', 'L 3,6 µm', 'M(H I)'], D.ROT_ORDER.map((id) => { const g = D.rotgals[id]; return { key: id, cells: [g.name, fmt(g.D, 2), g.inc + '°', fmt(g.L, 2), fmt(g.MHI, 2)], click: () => this.setRot(id) }; }), this.rotId), ui.note('SPARC, bảng 1 (Lelli và cs., 2016). L và M(H I) tính bằng tỉ lần Mặt Trời. Khối lượng khí = 1,33 × M(H I) để kể cả helium.')) : null,
    ];
  };
  S.challengeRot = function () {
    const n = this.rList().length;
    return { text: 'Đo ít nhất 6 vị trí, có cả vùng rìa, rồi tìm mô hình khớp với độ lệch trung bình dưới 6%', prog: `${Math.min(n, NMIN)}/${NMIN}`, done: this.rWon, action: null };
  };

  AL.StarModes.rot = {
    question: 'Vì sao rìa thiên hà quay nhanh đến vậy?',
    intro: 'Khí ở hai bên tâm thiên hà dịch vạch ngược chiều nhau, nên ta đo được nó quay nhanh bao nhiêu. Đo từ trong ra ngoài, rồi thử xem sao và khí có đủ sức giữ nó lại không!',
    quiz: 'rotation',
    layout: S.layoutRot, update: S.updateRot, draw: S.drawRot, primary: S.rMeasure, pointer: S.pointerRot,
    spectrum: S.spectrumRot, status: S.statusRot, explain: S.explainRot, panel: S.panelRot, challenge: S.challengeRot,
    accent() { return this.rg().color; }, reset() { Object.assign(this, fresh()); if (this.r3) this.r3.reset(); }, show: S.showR3,
    peek() { return [AL.ui.primary('Đo vận tốc', () => this.rMeasure())]; },
  };
})();
