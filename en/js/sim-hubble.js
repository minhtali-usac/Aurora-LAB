// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 5, chế độ ĐỊNH LUẬT HUBBLE (dùng khung của sim-star.js, chạy trong AL.SimGal)
 * Câu hỏi: Vũ trụ có đang giãn nở không?
 * Mỗi thiên hà có vận tốc lùi xa v (km/s) và khoảng cách D (Mpc) theo Freedman và cs. (2001), xem data.js.
 * Phổ thiên hà: phổ một sao 5 000 K với độ đậm vạch kiểu sao G–K (minh họa ánh sáng tổng hợp của hàng tỉ sao già),
 * vạch mở rộng thêm vì các sao trong thiên hà chuyển động hỗn loạn; cả phổ liên tục lẫn vạch dịch theo 1 + z, z = v / c.
 * Người học kéo “vận tốc thử” cho vạch mẫu Ca II H và K trùng vạch quan sát (khớp khi lệch dưới 80 km/s), ghi điểm (D, v)
 * lên đồ thị Hubble, rồi kéo H₀ cho đường thẳng v = H₀ · D khớp các điểm. Đường khớp tốt nhất qua gốc tọa độ
 * (bình phương tối thiểu): H₀ = Σ v·D / Σ D². Thời gian Hubble 1/H₀ = 977,8 / H₀ tỉ năm (H₀ tính bằng km/s/Mpc). */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, S = AL.SimStar, { fmt, clamp } = AL;
  const { bbRGB, hex, C_KMS, MONO, BODY, DISP, BY_ID, niceStep, paneFrame, paneEdge, subFrame, boxFrame } = S._h;
  const TAU = Math.PI * 2;
  const GAL_T = 5000, GAL_CI = 4.6, WIDE = 0.5; // phổ minh họa của thiên hà
  const TOL_V = 80; // km/s
  const VMIN = -1000, VMAX = 32000;
  const NMIN = 6, H_TOL = 0.03;
  const HK = [BY_ID.get('CaII-393.4'), BY_ID.get('CaII-396.8')];
  const REFS = ['CaII-393.4', 'CaII-396.8', 'CH-430.8', 'Mg-518.4', 'Na-589.0', 'H-656.3'].map((id) => BY_ID.get(id)).filter(Boolean);
  const HOW = { cepheid: 'Cepheid variable stars', tf: 'the Tully–Fisher relation (brightness and rotation speed of the spiral galaxies in the cluster)', sn: 'type Ia supernovae' };
  const KIND_COL = { spiral: '#9fd0ff', cluster: '#ffd08a', host: '#ff9fb8' };
  const sgn = (v, d = 0) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v), d);
  // Ảnh chụp thật của từng thiên hà (assets/img/gal/<id>.jpg, 512 × 512 điểm ảnh), cắt bằng dịch vụ jpeg-cutout của
  // Legacy Surveys từ dữ liệu Legacy Surveys DR9, DR10 hoặc SDSS (sdss: true); phía bắc ở trên, phía đông bên trái.
  // ra, dec: tâm ảnh (độ, J2000); ps: giây cung mỗi điểm ảnh. Tọa độ tâm, vị trí siêu tân tinh và các thiên hà được ghi tên
  // lấy từ NED (NASA/IPAC Extragalactic Database). Giấy phép CC BY 4.0: phải ghi nguồn rõ ràng ngay cạnh ảnh.
  const LS_CREDIT = 'Legacy Surveys / D. Lang (Perimeter Institute)';
  const GAL_IMG = {
    m81: { ra: 148.88822, dec: 69.06529, ps: 4.2, sdss: true },
    m100: { ra: 185.72859, dec: 15.82164, ps: 1.4 },
    n1365: { ra: 53.4017, dec: -36.14019, ps: 1.9 },
    uma: { ra: 179.39985, dec: 53.37471, ps: 1.4, sdss: true, cap: 'In the image: M109 (NGC 3992), a barred spiral galaxy in the group' },
    hydra: { ra: 159.16, dec: -27.522, ps: 1.4, cap: 'In the image: the central region of the cluster', lab: [['NGC 3311', 159.17835, -27.52812], ['NGC 3309', 159.14865, -27.51827]] },
    coma: { ra: 194.966, dec: 27.968, ps: 2.3, cap: 'In the image: the central region of the cluster', lab: [['NGC 4874', 194.89883, 27.95926], ['NGC 4889', 195.03388, 27.97692]] },
    a2634: { ra: 354.62243, dec: 27.03146, ps: 1.4, cap: 'In the image: the central region of the cluster', lab: [['NGC 7720', 354.62243, 27.03146]] },
    sn90af: { ra: 323.74752, dec: -62.73709, ps: 0.35, sn: 'SN 1990af' },
    sn92ae: { ra: 322.07476, dec: -61.55038, ps: 0.35, sn: 'SN 1992ae' },
    sn92aq: { ra: 346.14726, dec: -37.34532, ps: 0.45, sn: 'SN 1992aq' },
  };
  const IMGS = {};
  const galImg = (id) => {
    let im = IMGS[id];
    if (!im) { im = IMGS[id] = new Image(); im.decoding = 'async'; im.src = '../assets/img/gal/' + id + '.jpg'; }
    return im.complete && im.naturalWidth ? im : null;
  };

  Object.assign(S, { hubId: 'm100', hv: 0, hMeas: {}, hH0: null, hOK: false, hWon: false, hNear: false, hDrag: null, hFlash: 0, hSaid: {}, hubPlot: null, hZoom: null,
    hView: 'img', h3: null, h3big: false, h3fail: false, h3load: null, h3on: false });
  for (const id of D.GAL_ORDER) { const G = D.galaxies[id]; G.id = id; G.color = KIND_COL[G.kind]; }

  S.gal = function () { return D.galaxies[this.hubId]; };
  S.hMatch = function () { return Math.abs(this.hv - this.gal().v) <= TOL_V; };
  S.hList = function () { return D.GAL_ORDER.filter((id) => this.hMeas[id] != null).map((id) => ({ id, G: D.galaxies[id], v: this.hMeas[id] })); };
  S.hLS = function () {
    const L = this.hList(); if (L.length < 2) return null;
    let a = 0, b = 0; for (const p of L) { a += p.v * p.G.D; b += p.G.D * p.G.D; }
    return a / b;
  };

  // ---------- Đo đạc ----------
  S.setHV = function (v, sync) {
    this.hv = clamp(Math.round(v), VMIN, VMAX);
    if (this.hvSlider) sync ? this.hvSlider.sync(this.hv, this.hvText()) : this.hvSlider.setValue(this.hvText());
    this.paintHub(); this.statusHub();
  };
  S.hvText = function () { return `${sgn(this.hv)} km/s · z = ${fmt(this.hv / C_KMS, 4)}`; };
  S.hRecord = function () {
    if (this.mode !== 'hub') return;
    const G = this.gal();
    if (!this.hMatch()) {
      const dir = this.hv < G.v ? 'increasing' : 'decreasing';
      AL.app.say(`The template lines do not match the observed lines yet. Look at the Ca II H and K pair in the zoom box: try ${dir} the trial velocity.`, 'hmm');
      return;
    }
    const first = this.hMeas[G.id] == null;
    this.hMeas[G.id] = this.hv; this.hFlash = 1;
    this.hCheck(); this.paintHub(); AL.app.renderChallenge();
    if (G.v < 0) AL.app.say(`${G.name} is approaching (${sgn(this.hv)} km/s)! This close, the peculiar motions of the galaxy and of the Sun in the Milky Way outweigh the expansion.`, 'think');
    else if (first) {
      const n = this.hList().length;
      AL.app.say(n < NMIN ? `Recorded ${G.name}: v ≈ ${fmt(this.hv, 0)} km/s at D = ${fmt(G.D, 1)} Mpc. Measure ${NMIN - n} more galaxies, and remember to include very distant ones.` : `Recorded ${G.name}. Now drag H₀ in step 3 so the straight line passes through the points.`);
    }
  };
  S.setH0 = function (v) {
    this.hH0 = v;
    if (this.h0Slider) this.h0Slider.setValue(`${fmt(v, 1)} km/s/Mpc`);
    this.hCheck(); this.paintHub();
  };
  S.hCheck = function () {
    const H = this.hLS(), n = this.hList().length, was = this.hOK;
    this.hOK = !!(H && n >= NMIN && this.hH0 != null && Math.abs(this.hH0 - H) <= H_TOL * H);
    if (this.hOK && !this.hWon) {
      this.hWon = true;
      AL.app.win(`The universe is expanding! From ${n} galaxies, H₀ ≈ ${fmt(this.hH0, 1)} km/s/Mpc: for every extra Mpc of distance, a galaxy recedes that many km/s faster. The Hubble time 1/H₀ ≈ ${fmt(977.8 / this.hH0, 1)} billion years, about the age of the universe.`);
    }
    if (was !== this.hOK) AL.app.renderChallenge();
  };

  // ---------- Bố cục, cập nhật ----------
  S.layoutHub = function () { this.layoutPanes(0.28, 66, 132); this.placeH3(); };
  S.updateHub = function (dt, t) { this.hFlash = Math.max(0, this.hFlash - dt * 2); this.t = t; };

  // ---------- Vẽ ----------
  S.drawHub = function (c) {
    this.drawGalaxy(c);
    this.drawHubble(c);
    this.drawHubZoom(c);
  };
  // Ảnh thật của thiên hà: phủ kín khung, kèm thước đo góc, tên các thiên hà chính và vị trí siêu tân tinh
  S.drawGalaxy = function (c) {
    const b = this.pbox, G = this.gal(), I = GAL_IMG[G.id]; if (!b || (this.h3 && this.h3on)) return;
    c.save(); boxFrame(c, b); c.clip();
    // khung thấp (điện thoại): ảnh vuông trọn vẹn bên phải, chữ bên trái; khung cao: ảnh phủ kín, chữ đè lên ảnh
    const compact = b.h < 200 && b.w > b.h * 1.6;
    const R = compact ? { x: b.x + b.w - b.h, y: b.y, w: b.h, h: b.h } : b;
    const im = galImg(G.id), cx = R.x + R.w / 2, cy = R.y + R.h / 2;
    const k = Math.max(R.w, R.h) / 512, asPx = I.ps / k; // giây cung mỗi điểm màn hình
    // vị trí trên màn hình của một điểm trên bầu trời (phép chiếu phẳng, đủ chính xác cho khung dưới 1°)
    const sky = (ra, dec) => [cx - ((ra - I.ra) * Math.cos(I.dec * Math.PI / 180) * 3600) / asPx, cy - ((dec - I.dec) * 3600) / asPx];
    c.save(); c.beginPath(); c.rect(R.x, R.y, R.w, R.h); c.clip();
    if (im) {
      c.drawImage(im, cx - 256 * k, cy - 256 * k, 512 * k, 512 * k);
      if (this.opt.names && !compact) {
        const labs = (I.lab || []).map(([n, ra, dec]) => [n, ...sky(ra, dec)]).sort((p, q) => p[1] - q[1]);
        labs.forEach(([n, x, y], j) => {
          const right = labs.length > 1 ? j === labs.length - 1 : true;
          AL.tag(c, n, x + (right ? 10 : -10), y - 18, { align: right ? 'left' : 'right', font: `600 10px ${BODY}`, color: '#ffe7c2' });
        });
      }
      if (I.sn) {
        const [x, y] = sky(I.ra, I.dec);
        c.strokeStyle = '#7dff72'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, compact ? 7 : 10, 0, TAU); c.stroke();
        if (this.opt.names && !compact) AL.tag(c, I.sn, x + 14, y - 14, { align: 'left', font: `700 10px ${BODY}`, color: '#bfffb8' });
      }
    } else {
      c.fillStyle = 'rgba(190,200,215,.55)'; c.font = `500 11px ${BODY}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('Loading image…', cx, cy);
    }
    // nền tối mờ cho chữ và thước đo
    const top = c.createLinearGradient(0, R.y, 0, R.y + (compact ? 36 : 64));
    top.addColorStop(0, 'rgba(2,3,8,.82)'); top.addColorStop(1, 'rgba(2,3,8,0)');
    c.fillStyle = top; c.fillRect(R.x, R.y, R.w, compact ? 36 : 64);
    if (!compact) {
      const bot = c.createLinearGradient(0, b.y + b.h - 60, 0, b.y + b.h);
      bot.addColorStop(0, 'rgba(2,3,8,0)'); bot.addColorStop(1, 'rgba(2,3,8,.88)');
      c.fillStyle = bot; c.fillRect(b.x, b.y + b.h - 60, b.w, 60);
    }
    // thước đo góc và bề rộng khung (góc trên bên phải của ảnh)
    const want = R.w * (compact ? 0.32 : 0.2) * asPx;
    let L = 5; for (const v of [5, 10, 15, 30, 60, 120, 300, 600]) if (v <= want) L = v;
    const len = L / asPx, x1 = R.x + R.w - (compact ? 8 : 12), yb = R.y + (compact ? 10 : 14);
    c.strokeStyle = '#eef3fa'; c.lineWidth = 1.5; c.beginPath();
    c.moveTo(x1 - len, yb - 3); c.lineTo(x1 - len, yb + 3); c.moveTo(x1 - len, yb); c.lineTo(x1, yb); c.moveTo(x1, yb - 3); c.lineTo(x1, yb + 3); c.stroke();
    c.textAlign = 'right'; c.textBaseline = 'top'; c.font = `600 10.5px ${MONO}`; c.fillStyle = '#eef3fa';
    c.fillText(L < 60 ? `${L}″` : `${L / 60}′`, x1, yb + 5);
    c.restore();
    // chữ
    const fov = (R.w * asPx) / 60, fovT = `${fmt(fov, fov < 10 ? 1 : 0)}′ field of view`;
    const tx = b.x + 12, tw = compact ? b.w - R.w - 22 : b.w - 24 - Math.max(len, 80) - 12, bw = compact ? tw : b.w - 24;
    c.textAlign = 'left'; c.textBaseline = 'top';
    c.font = `700 13px ${DISP}`; c.fillStyle = '#eef3fa'; c.fillText(G.name, tx, b.y + (compact ? 8 : 10), tw);
    c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(210,218,230,.85)'; c.fillText(G.vi, tx, b.y + (compact ? 25 : 28), tw);
    const cap = I.sn ? 'green circle: position of the supernova (long since faded)' : I.cap;
    if (cap) { c.font = `500 10px ${BODY}`; c.fillStyle = 'rgba(200,210,225,.7)'; c.fillText(cap, tx, b.y + (compact ? 40 : 44), tw); }
    if (!compact) { c.textAlign = 'right'; c.fillStyle = 'rgba(200,210,225,.75)'; c.fillText(fovT, R.x + R.w - 12, yb + 20); c.textAlign = 'left'; }
    c.textBaseline = 'bottom'; c.font = `600 11px ${MONO}`; c.fillStyle = '#eef3fa';
    const meas = this.hMeas[G.id];
    const up = compact ? 12 : 0; // khung thấp: ghi nguồn xuống hai dòng
    c.fillText(`D = ${fmt(G.D, G.D < 10 ? 2 : 1)} Mpc${meas != null ? ` · v = ${sgn(meas)} km/s` : ''}`, tx, b.y + b.h - 34 - up, bw);
    c.font = `500 10px ${BODY}`; c.fillStyle = 'rgba(200,210,225,.72)';
    c.fillText(compact ? `Real image · ${fovT} · north up` : 'Real image · north up, east left', tx, b.y + b.h - 19 - up, bw);
    c.font = `500 9.5px ${BODY}`; c.fillStyle = 'rgba(200,210,225,.62)';
    if (compact) {
      c.fillText(I.sdss ? 'Image: SDSS · rendering:' : 'Image:', tx, b.y + b.h - 17, bw);
      c.fillText(LS_CREDIT, tx, b.y + b.h - 5, bw);
    } else c.fillText(I.sdss ? `Image: SDSS · rendering: ${LS_CREDIT}` : `Image: ${LS_CREDIT}`, tx, b.y + b.h - 5, bw);
    c.restore();
  };

  // Đồ thị Hubble: vận tốc lùi xa theo khoảng cách
  S.drawHubble = function (c) {
    const s = this.scr, W = s.x1 - s.x0, pad = 14, hdr = 22, L = this.hList();
    paneFrame(c, s);
    const hy = s.y0 + hdr / 2 + 3;
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(W > 420 ? 'HUBBLE DIAGRAM · RECESSION VELOCITY AGAINST DISTANCE' : 'HUBBLE DIAGRAM', s.x0 + pad, hy);
    c.font = `600 10.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = '#dfe6f0';
    c.fillText(`${L.length}/${D.GAL_ORDER.length} galaxies`, s.x1 - pad, hy);
    const near = this.hNear, xMax = near ? 120 : 500, yMin = near ? -1000 : -2000, yMax = near ? 10000 : 34000;
    const px0 = s.x0 + 52, px1 = s.x1 - pad, py0 = s.y0 + hdr + 16, py1 = s.y1 - 30;
    const X = (d) => px0 + (d / xMax) * (px1 - px0), Y = (v) => py1 - ((v - yMin) / (yMax - yMin)) * (py1 - py0);
    this.hubPlot = { X, Y, x0: px0, x1: px1, y0: py0, y1: py1, xMax };
    c.font = `500 9.5px ${MONO}`; c.textAlign = 'right'; c.textBaseline = 'middle';
    const ys = niceStep(yMax - yMin, Math.max(3, Math.round((py1 - py0) / 32)));
    for (let v = Math.ceil(yMin / ys) * ys; v <= yMax + 1e-9; v += ys) {
      const y = Math.round(Y(v)) + 0.5;
      c.fillStyle = v === 0 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.06)'; c.fillRect(px0, y - 0.5, px1 - px0, 1);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(v < 0 ? '−' + fmt(-v, 0) : fmt(v, 0), px0 - 6, y);
    }
    c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${MONO}`;
    c.fillText('km/s', s.x0 + pad - 4, py0 - 4);
    const xs = niceStep(xMax, Math.max(3, Math.round((px1 - px0) / 70)));
    c.textAlign = 'center'; c.textBaseline = 'top'; c.font = `500 9.5px ${MONO}`;
    for (let d = 0; d <= xMax + 1e-9; d += xs) {
      const x = Math.round(X(d)) + 0.5;
      c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x - 0.5, py0, 1, py1 - py0);
      c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText(fmt(d, 0), x, py1 + 5);
    }
    c.textAlign = 'right'; c.fillStyle = 'rgba(170,180,195,.65)'; c.font = `500 9px ${BODY}`;
    c.fillText('distance D (Mpc)', px1, py1 + 16);
    c.save(); c.beginPath(); c.rect(px0 - 6, py0 - 6, px1 - px0 + 12, py1 - py0 + 12); c.clip();
    // đường của người học
    if (this.hH0 != null) {
      c.strokeStyle = this.hOK ? '#7dff72' : 'rgba(255,214,150,.85)'; c.lineWidth = 1.6; c.setLineDash([6, 4]);
      c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(xMax), Y(this.hH0 * xMax)); c.stroke(); c.setLineDash([]);
      // nhãn nằm dưới đường thẳng (nhãn của các điểm nằm phía trên)
      c.font = `600 10px ${MONO}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = this.hOK ? '#7dff72' : 'rgba(255,214,150,.9)';
      const dl = Math.min(xMax * 0.62, (yMax * 0.8) / this.hH0);
      c.fillText(`H₀ = ${fmt(this.hH0, 1)}`, X(dl) + 8, Y(this.hH0 * dl) + 6);
    }
    // khoảng cách đã biết của các thiên hà chưa đo: vạch nhỏ trên trục ngang
    for (const id of D.GAL_ORDER) {
      if (this.hMeas[id] != null) continue;
      const G = D.galaxies[id]; if (G.D > xMax) continue;
      c.strokeStyle = id === this.hubId ? '#ffffff' : 'rgba(200,210,225,.35)'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(X(G.D), Y(0) - 5); c.lineTo(X(G.D), Y(0) + 5); c.stroke();
    }
    // điểm đã đo; nhãn chỉ vẽ khi không đè lên nhãn khác (thiên hà được chọn ưu tiên)
    const boxes = [];
    const label = (p) => {
      c.font = `600 9.5px ${BODY}`;
      const x = X(p.G.D), y = Y(p.v), w = c.measureText(p.G.sym).width, right = x + 6 + w > px1;
      const below = y - 15 < py0 - 4, r = { x: right ? x - 6 - w : x + 6, y: below ? y + 4 : y - 15, w, h: 12 };
      if (boxes.some((q) => r.x < q.x + q.w + 2 && q.x < r.x + r.w + 2 && r.y < q.y + q.h && q.y < r.y + r.h)) return;
      boxes.push(r);
      c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(220,228,240,.8)'; c.fillText(p.G.sym, r.x, r.y + r.h + 1);
    };
    for (const p of L) {
      if (p.G.D > xMax) continue;
      const x = X(p.G.D), y = Y(p.v), sel = p.id === this.hubId;
      c.fillStyle = p.G.color; c.beginPath(); c.arc(x, y, sel ? 5 : 4, 0, TAU); c.fill();
      if (sel) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.stroke(); }
      if (sel && this.hFlash > 0) { c.strokeStyle = `rgba(255,255,255,${(this.hFlash * 0.8).toFixed(2)})`; c.beginPath(); c.arc(x, y, 8 + (1 - this.hFlash) * 12, 0, TAU); c.stroke(); }
    }
    if (this.opt.names) {
      const vis = L.filter((p) => p.G.D <= xMax);
      vis.filter((p) => p.id === this.hubId).concat(vis.filter((p) => p.id !== this.hubId).reverse()).forEach(label);
    }
    c.restore();
    if (near) { c.font = `500 9.5px ${BODY}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = 'rgba(190,200,215,.6)'; c.fillText('nearby only: D ≤ 120 Mpc', px0 + 6, py0 + 2); }
    if (!L.length) {
      const cx = (px0 + px1) / 2, cy = (py0 + py1) / 2;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(1,1,3,.6)'; c.fillRect(cx - Math.min(170, (px1 - px0) / 2), cy - 20, Math.min(340, px1 - px0), 40);
      c.font = `500 12px ${BODY}`; c.fillStyle = 'rgba(210,218,230,.8)';
      c.fillText('Measure a galaxy’s redshift and record it on the diagram', cx, cy - 8, px1 - px0 - 12);
      c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.55)';
      c.fillText('small ticks on the horizontal axis: the known distance of each galaxy', cx, cy + 10, px1 - px0 - 12);
    }
    paneEdge(c, s);
  };

  // Ô phóng to quanh cặp vạch Ca II H và K: phổ quan sát và vạch mẫu (nét đứt) ở vận tốc thử
  S.hZoomCfg = function () {
    const zt = this.hv / C_KMS, mid = ((HK[0].nm + HK[1].nm) / 2) * (1 + zt), half = 6 * (1 + zt);
    return { zt, a0: mid - half, a1: mid + half };
  };
  S.drawHubZoom = function (c) {
    const z = this.zoom, W = z.x1 - z.x0, pad = 14, G = this.gal(), cfg = this.hZoomCfg(), ok = this.hMatch();
    subFrame(c, z);
    const X = (nm) => z.x0 + pad + ((nm - cfg.a0) / (cfg.a1 - cfg.a0)) * (W - pad * 2);
    this.hZoom = { x0: z.x0 + pad, x1: z.x1 - pad, y0: z.y0, y1: z.y1, nmPerPx: (cfg.a1 - cfg.a0) / (W - pad * 2) };
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)';
    c.fillText(W > 360 ? 'ZOOM BOX · Ca II K and H' : 'Ca II K and H', z.x0 + pad, z.y0 + 12);
    c.font = `600 10.5px ${MONO}`; c.textAlign = 'right'; c.fillStyle = ok ? '#7dff72' : '#dfe6f0';
    c.fillText(ok ? 'template lines match the observed lines ✓' : `trial velocity ${sgn(this.hv)} km/s`, z.x1 - pad, z.y0 + 12);
    const sy0 = z.y0 + 30, sy1 = z.y1 - 26;
    if (sy1 - sy0 < 8) return;
    const F = this.specFn(GAL_T, GAL_CI, G.v / C_KMS, 0, WIDE);
    let mx = 0; for (let nm = cfg.a0; nm <= cfg.a1; nm += (cfg.a1 - cfg.a0) / 60) mx = Math.max(mx, F.cont(nm));
    const fl = (nm) => clamp(F(nm) / (mx || 1), 0, 1);
    AL.specStrip(c, X(cfg.a0), X(cfg.a1), sy0, sy1, cfg.a0, cfg.a1, (nm) => 0.06 + 0.94 * fl(nm));
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.beginPath();
    for (let x = X(cfg.a0); x <= X(cfg.a1); x += 1.5) {
      const nm = cfg.a0 + ((x - X(cfg.a0)) / (X(cfg.a1) - X(cfg.a0))) * (cfg.a1 - cfg.a0), y = sy0 + 3 + (1 - fl(nm)) * (sy1 - sy0 - 6);
      x === X(cfg.a0) ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
    if (this.hFlash > 0) { c.fillStyle = `rgba(255,255,255,${(this.hFlash * 0.25).toFixed(3)})`; c.fillRect(X(cfg.a0), sy0, X(cfg.a1) - X(cfg.a0), sy1 - sy0); }
    // vạch mẫu (phòng thí nghiệm, dịch theo vận tốc thử)
    c.setLineDash([3, 3]); c.strokeStyle = ok ? 'rgba(125,255,114,.95)' : 'rgba(255,214,150,.9)'; c.lineWidth = 1.4;
    for (const l of HK) { const x = X(l.nm * (1 + cfg.zt)); c.beginPath(); c.moveTo(x, sy0 - 4); c.lineTo(x, sy1 + 4); c.stroke(); }
    c.setLineDash([]);
    c.font = `700 10px ${DISP}`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillStyle = ok ? '#7dff72' : 'rgba(255,214,150,.95)';
    HK.forEach((l, j) => c.fillText(j ? 'H' : 'K', X(l.nm * (1 + cfg.zt)), sy0 - 4));
    // vạch quan sát nằm ngoài ô: chỉ hướng cần kéo
    const zg = G.v / C_KMS, kObs = HK[0].nm * (1 + zg), hObs = HK[1].nm * (1 + zg);
    if (hObs < cfg.a0 || kObs > cfg.a1) {
      const red = kObs > cfg.a1, txt = red ? 'observed lines are further to the red: increase velocity →' : '← observed lines are further to the blue: decrease velocity';
      c.font = `600 11px ${BODY}`; c.textBaseline = 'middle'; c.textAlign = red ? 'right' : 'left';
      const tx = red ? X(cfg.a1) - 8 : X(cfg.a0) + 8, ty = (sy0 + sy1) / 2, tw = c.measureText(txt).width;
      c.fillStyle = 'rgba(1,1,3,.72)'; c.fillRect(red ? tx - tw - 6 : tx - 6, ty - 10, tw + 12, 20);
      c.fillStyle = '#ffe2b0'; c.fillText(txt, tx, ty);
    }
    // thang bước sóng
    const step = niceStep(cfg.a1 - cfg.a0, 4);
    c.font = `500 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'top';
    for (let nm = Math.ceil(cfg.a0 / step) * step; nm <= cfg.a1 + 1e-9; nm += step) {
      const x = X(nm); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 0.5, sy1 + 6, 1, 3);
      c.fillStyle = 'rgba(190,200,215,.55)'; c.fillText(fmt(nm, 0) + ' nm', x, sy1 + 10);
    }
  };

  // ---------- Phổ trên thanh chung: vạch mẫu (ở vận tốc thử) hiện thành vạch nhỏ để so ----------
  S.spectrumHub = function () {
    const G = this.gal(), bw = AL.Spectrum.w ? AL.Spectrum.w - 80 : 800, zt = this.hv / C_KMS;
    const refs = REFS.map((l) => ({ id: l.id, nm: l.nm * (1 + zt), w: l.w || 0 })).filter((r) => r.nm >= 380 && r.nm <= 780);
    return this.specOut(this.specFn(GAL_T, GAL_CI, G.v / C_KMS, (2 * 400) / Math.max(200, bw), WIDE), refs);
  };

  // ---------- Tương tác: kéo ngang trong ô phóng to để chỉnh vận tốc thử; bấm một điểm trên đồ thị để chọn thiên hà ----------
  S.pointerHub = function (type, x, y) {
    const zb = this.hZoom, inZ = zb && x >= zb.x0 && x <= zb.x1 && y >= zb.y0 && y <= zb.y1;
    const P = this.hubPlot;
    const hit = () => {
      if (!P || x < P.x0 - 8 || x > P.x1 + 8 || y < P.y0 - 8 || y > P.y1 + 8) return null;
      let best = null, bd = 12;
      for (const p of this.hList()) { if (p.G.D > P.xMax) continue; const d = Math.hypot(P.X(p.G.D) - x, P.Y(p.v) - y); if (d < bd) { bd = d; best = p.id; } }
      return best;
    };
    if (type === 'down') {
      if (inZ) { this.hDrag = { x, v: this.hv }; return true; }
      const id = hit(); if (id) { this.setGal(id); return true; }
    }
    if (type === 'move') {
      if (this.hDrag) {
        const lam = ((HK[0].nm + HK[1].nm) / 2) * (1 + this.hDrag.v / C_KMS);
        this.setHV(this.hDrag.v + ((x - this.hDrag.x) * zb.nmPerPx / lam) * C_KMS, true);
      }
      AL.app.cursor(this.hDrag || inZ ? 'ew-resize' : hit() ? 'pointer' : 'default');
    }
    if (type === 'up' || type === 'leave') this.hDrag = null;
  };
  S.setGal = function (id) {
    if (id === this.hubId) return;
    this.hubId = id; this.hDrag = null;
    this.hv = this.hMeas[id] != null ? this.hMeas[id] : 0; // thiên hà mới: đo lại từ vận tốc 0
    AL.store.set({ line: null });
    AL.app.refreshPanel(); this.status(); AL.app.accent();
    const G = this.gal();
    AL.app.say(`${G.name}: ${G.vi}. Distance ${fmt(G.D, 1)} Mpc, measured with ${HOW[G.how]}, without using redshift.`);
  };

  // ---------- Bản đồ 3D (tải three.js khi người học chọn; không có WebGL thì giữ ảnh thật) ----------
  S.placeH3 = function () {
    if (this.h3 && this.pbox) this.h3.place(this.h3big ? { x: 0, y: 0, w: this.W, h: this.H } : this.pbox);
  };
  S.setHView = function (v) {
    if (v === this.hView) return;
    this.hView = v; this.showH3(true);
    AL.app.refreshPanel();
  };
  S.showH3 = function (on) {
    this.h3on = !!on && this.mode === 'hub' && this.hView === '3d' && !this.h3fail;
    if (!this.h3on && this.h3big) { this.h3big = false; if (this.h3) this.h3.setBig(false); }
    if (this.h3) { this.h3.show(this.h3on); if (this.h3on) this.placeH3(); return; }
    if (!this.h3on || this.h3load) return;
    this.h3load = import(new URL('js/hubble3d.js', document.baseURI).href)
      .then((mod) => {
        this.h3 = mod.create(document.getElementById('canvas-wrap'), () => this.state3dHub(), {
          onBig: (b) => { this.h3big = b; this.placeH3(); },
          onPick: (id) => this.setGal(id),
          onImage: () => this.setHView('img'),
        });
        this.placeH3();
        this.h3.show(this.h3on);
      })
      .catch(() => {
        this.h3fail = true; this.h3on = false; this.hView = 'img';
        if (this.mode === 'hub') { AL.app.say('Your browser does not support 3D (WebGL), so only the real galaxy images are available.'); AL.app.refreshPanel(); }
      })
      .finally(() => { this.h3load = null; });
  };
  const H3_NOTE = 'Sky directions and distances from real data, all on one scale · sizes of the Milky Way and the galaxies: illustrative, hugely enlarged · arrows: the velocities you measured';
  const galUrl = (id) => new URL('../assets/img/gal/' + id + '.jpg', document.baseURI).href;
  S.state3dHub = function () {
    const gals = D.GAL_ORDER.map((id) => {
      const G = D.galaxies[id], I = GAL_IMG[id], v = this.hMeas[id];
      return { id, sym: G.sym, D: G.D, ra: I.ra, dec: I.dec, img: galUrl(id), color: G.color, sub: `${fmt(G.D, G.D < 10 ? 1 : 0)} Mpc · ${v != null ? sgn(v) + ' km/s' : 'v = ?'}` };
    });
    const meas = {}; for (const id of D.GAL_ORDER) meas[id] = this.hMeas[id];
    return {
      gals, meas, sel: this.hubId, names: this.opt.names,
      txt: {
        mw: 'Milky Way', sel: this.gal().sym,
        note: H3_NOTE,
        exp: (a, name) => `Illustration: every distance × ${fmt(a, 2)}. Seen from ${name}, every galaxy moves away, and the farther it is the faster it recedes (v = H₀ · d). The view is the same from any galaxy: the universe expands without a centre.`,
      },
    };
  };

  // ---------- Trạng thái, giải thích, bảng điều khiển ----------
  S.statusHub = function () {
    const G = this.gal(), ok = this.hMatch();
    AL.app.status(`<span class="rk">${G.sym}</span> · D = ${fmt(G.D, G.D < 10 ? 2 : 1)} Mpc<span class="rs">trial velocity ${sgn(this.hv)} km/s · z = ${fmt(this.hv / C_KMS, 4)}</span>`,
      ok ? 'Lines matched: click <b>Record on the Hubble diagram</b> or press <kbd>Space</kbd>' : 'Drag “Trial velocity” or drag sideways in the zoom box');
  };
  S.explainHub = function () {
    const T = AL.term;
    return `<p>A galaxy’s light is the combined light of billions of stars, so its spectrum still shows familiar dark lines such as Ca II H and K. But every line is shifted to the red: that is the ${T('redshift', 'redshift')} z, and the recession velocity is v ≈ c · z.</p>` +
      `<p>Distances are measured separately with ${T('standard candles', 'standardcandle')}. Plot each galaxy as a point (D, v): the points lie close to a straight line through the origin. That is ${T('Hubble’s law', 'hubblelaw')} v = H₀ · D, where the ${T('Hubble constant', 'hubbleconst')} H₀ is the slope.</p>` +
      `<p>Every galaxy is receding from us, and the further it is, the faster it recedes: not because we are at the centre, but because space itself is stretching. In 1929 Hubble found this relation with a coefficient of about 500 km/s/Mpc, roughly seven times today’s value, because the distance scale of the time was not yet calibrated.</p>` +
      `<p class="src">Sources: Freedman et al. (2001): Cepheid distances (table 4) and heliocentric velocities (table 5) of nearby galaxies; Tully–Fisher galaxy clusters (table 7) and type Ia supernovae (table 6) with velocities relative to the cosmic microwave background; Hubble (1929); Planck (2020) for the age of the universe. Galaxy images: Legacy Surveys (DR9, DR10) and SDSS, with coordinates from NED. The galaxy spectrum is illustrative (the spectrum of one G–K type star, with broadened lines); v = c · z is an approximation for small z.</p>`;
  };
  S.paintHub = function () {
    const ok = this.hMatch(), me = this.hMatchEl;
    if (me && me.isConnected) {
      if (ok) { me.className = 'bin-ok'; me.innerHTML = `✓ Template lines match the observed lines: v ≈ <b>${sgn(this.hv)} km/s</b>, z ≈ ${fmt(this.hv / C_KMS, 4)}.`; }
      else { me.className = 'note'; me.textContent = 'Drag until the two dashed template lines K and H line up with the two dark lines in the zoom box.'; }
    }
    const L = this.hList(), H = this.hLS(), fe = this.hFitEl;
    if (fe && fe.isConnected) {
      if (L.length < NMIN) { fe.className = 'note'; fe.textContent = `At least ${NMIN} galaxies are needed on the diagram (${L.length} so far).`; }
      else if (this.hH0 == null) { fe.className = 'note'; fe.textContent = 'Drag the slider so the dashed line passes through the points.'; }
      else if (this.hOK) { fe.className = 'bin-ok'; fe.innerHTML = `✓ Matched! H₀ ≈ <b>${fmt(this.hH0, 1)} km/s/Mpc</b>. Hubble time 1/H₀ ≈ ${fmt(977.8 / this.hH0, 1)} billion years.`; }
      else { fe.className = 'note'; fe.textContent = `The line is ${this.hH0 > H ? 'steeper' : 'shallower'} than the points: try ${this.hH0 > H ? 'decreasing' : 'increasing'} H₀.`; }
    }
    const re = this.hResEl;
    if (re && re.isConnected) {
      if (!L.length) { re.innerHTML = '<p class="note">No galaxies on the diagram yet.</p>'; return; }
      const rows = L.map((p) => ({ key: p.id, cells: [p.G.sym, fmt(p.G.D, 1), sgn(p.v), p.v > 0 ? fmt(p.v / p.G.D, 0) : '–'] }));
      re.replaceChildren(AL.ui.table(['Galaxy', 'D (Mpc)', 'v (km/s)', 'v / D'], rows, this.hubId));
      if (this.hOK) re.append(AL.ui.note(`Freedman et al. (2001) combined several methods: H₀ = 72 ± 8 km/s/Mpc. The age of the universe derived from the cosmic microwave background is about 13.8 billion years (Planck, 2020); 1/H₀ is only an estimate because the expansion rate changes over time.`));
    }
  };
  S.hubTable = function () {
    const rows = D.GAL_ORDER.map((id) => { const G = D.galaxies[id]; return { key: id, cells: [G.name, fmt(G.D, 2), fmt(G.v, 0), { cepheid: 'Cepheid', tf: 'Tully–Fisher', sn: 'SN Ia' }[G.how], G.frame === 'cmb' ? 'CMB' : 'heliocentric'], click: () => this.setGal(id) }; });
    return AL.ui.table(['Galaxy', 'D (Mpc)', 'v (km/s)', 'D measured with', 'Frame of v'], rows, this.hubId);
  };
  S.panelHub = function () {
    const ui = AL.ui, h = AL.h, G = this.gal(), full = AL.store.state.mode === 'full';
    const grid = ui.elGrid(D.GAL_ORDER, this.hubId, (id) => this.setGal(id), { sub: (id) => `${fmt(D.galaxies[id].D, 0)} Mpc${this.hMeas[id] != null ? ' ✓' : ''}` });
    grid.classList.add('el-grid-gal');
    const viewSeg = ui.seg([['img', '🖼 Real image'], ['3d', '🌌 3D map']], this.hView, (v) => this.setHView(v));
    viewSeg.setAttribute('aria-label', 'Left-hand view');
    this.hvSlider = ui.slider({ value: this.hv, min: VMIN, max: VMAX, step: 10, label: 'Trial velocity', valueText: this.hvText(), ends: ['−1 000', '32 000 km/s'], onInput: (v) => this.setHV(v) });
    const fine = h('div', { class: 'row hub-fine' }, [-100, -10, 10, 100].map((d) => h('button', { type: 'button', class: 'btn-ghost', onclick: () => this.setHV(this.hv + d, true) }, (d > 0 ? '+' : '−') + Math.abs(d))));
    this.hMatchEl = h('p', { class: 'note' });
    this.h0Slider = ui.slider({ value: this.hH0 == null ? 50 : this.hH0, min: 30, max: 110, step: 0.5, label: 'Hubble constant H₀', valueText: this.hH0 == null ? 'drag to try' : `${fmt(this.hH0, 1)} km/s/Mpc`, ends: ['30', '110 km/s/Mpc'], onInput: (v) => this.setH0(v) });
    this.hFitEl = h('p', { class: 'note' });
    this.hResEl = h('div', { class: 'bin-res' });
    const exp = ui.explain('Hubble’s law', this.explainHub(), 'spectra'); this.explainEl = exp.body;
    requestAnimationFrame(() => this.paintHub());
    return [
      ui.step(1, 'Choose a galaxy', null, grid, this.h3fail ? null : viewSeg, this.hView === '3d' && !this.h3fail ? ui.note(`3D map: ${H3_NOTE}.`) : null, ui.note(`${G.name}: ${G.vi}. Distance ${fmt(G.D, 1)} Mpc, measured with ${HOW[G.how]}.`),
        ui.note(`Image: ${GAL_IMG[G.id].sdss ? '<a href="https://www.sdss.org/" target="_blank" rel="noopener">SDSS</a> · rendering: ' : ''}<a href="https://www.legacysurvey.org/" target="_blank" rel="noopener">${LS_CREDIT}</a> (CC BY 4.0).`)),
      ui.step(2, 'Measure the redshift', null, this.hvSlider, fine, this.hMatchEl,
        ui.primary('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V4M4 20h16M8 15l4-4 3 3 5-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>Record on the Hubble diagram', () => this.hRecord(), 'Space'),
        ui.note('Drag sideways in the zoom box to fine-tune. The small ticks on the spectrum bar show where the template lines sit at the trial velocity.')),
      ui.step(3, 'Find the Hubble constant', null, this.h0Slider, this.hFitEl,
        ui.note('The straight line passes through the origin: at zero distance, the expansion velocity is zero.')),
      ui.step(4, 'Show on the simulation', null,
        ui.check('Nearby only (D ≤ 120 Mpc)', this.hNear, (v) => (this.hNear = v)),
        ui.check('O₂ lines of Earth’s atmosphere', this.opt.earth, (v) => (this.opt.earth = v)),
        ui.check('Labels', this.opt.names, (v) => (this.opt.names = v))),
      ui.block('Results', this.hResEl),
      exp,
      full ? ui.block('Published data', this.hubTable(), ui.note('Freedman et al. (2001): D from table 4 (Cepheids, column D₀), table 6 (type Ia supernovae) and table 7 (Tully–Fisher); v from table 5 (heliocentric) or tables 6 and 7 (relative to the cosmic microwave background).')) : null,
    ];
  };
  S.challengeHub = function () {
    const n = this.hList().length;
    return { text: `Measure the velocities of at least ${NMIN} galaxies, then find H₀ within 3% of the best-fit line`, prog: this.hWon ? null : `${Math.min(n, NMIN)}/${NMIN}`, done: this.hWon, action: null };
  };
  S.resetHub = function () {
    Object.assign(this, { hubId: 'm100', hv: 0, hMeas: {}, hH0: null, hOK: false, hWon: false, hNear: false, hDrag: null, hFlash: 0, hSaid: {}, hView: 'img' });
    this.showH3(false);
    if (this.h3) this.h3.reset();
  };

  AL.StarModes.hub = {
    question: 'Is the universe expanding?',
    intro: 'Distant galaxies have spectra like those of stars, but every line is shifted to the red. Measure that shift for many galaxies at different distances, then see what pattern they make!',
    quiz: 'hubble',
    layout: S.layoutHub, update: S.updateHub, draw: S.drawHub, primary: S.hRecord, pointer: S.pointerHub,
    spectrum: S.spectrumHub, status: S.statusHub, explain: S.explainHub, panel: S.panelHub, challenge: S.challengeHub,
    accent() { return this.gal().color; }, reset: S.resetHub, show: S.showH3,
    peek() { return [AL.ui.primary('Record on the Hubble diagram', () => this.hRecord())]; },
  };
})();
