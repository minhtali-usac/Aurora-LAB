// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 2, chế độ NGAY LÚC NÀY (mở rộng AL.SimAurora của sim-aurora.js)
 * Số liệu thời gian thực của NOAA Space Weather Prediction Center, chỉ tải khi người học bấm nút:
 *   - gió Mặt Trời: tốc độ, từ trường tổng Bt và thành phần Bz; Kp ước tính từng phút; Kp 3 giờ đã đo và dự báo;
 *   - bản đồ OVATION: khả năng nhìn thấy cực quang (0–100) trên lưới 1° × 1°.
 * Lần tải gần nhất được giữ trong trình duyệt để xem lại khi mất mạng, luôn kèm giờ đo.
 * Bản đồ nhìn từ phía trên cực, phép chiếu cách đều theo vĩ độ (tới 40°), Mặt Trời ở phía trên hình.
 * Vị trí Mặt Trời theo công thức gần đúng của Astronomical Almanac (sai số dưới 0,1°). */
(function () {
  'use strict';
  const AL = window.AL, AU = AL.SimAurora, h = AL.h, { fmt, clamp, lerp } = AL;
  const BASE = 'https://services.swpc.noaa.gov/', KEY = 'auroralab:cuc-quang-noaa';
  const MONO = '"JetBrains Mono", ui-monospace, monospace', BODY = '"Be Vietnam Pro", system-ui, sans-serif', DISP = '"Chakra Petch", system-ui, sans-serif';
  const RAD = Math.PI / 180, TAU = Math.PI * 2, SPAN = 50; // bản đồ tới vĩ độ 40°
  const NLAT = 181;
  const PLACES = [
    ['Tromsø', 69.65, 18.96], ['Reykjavík', 64.15, -21.94], ['Fairbanks', 64.84, -147.72], ['Yellowknife', 62.45, -114.37],
    ['McMurdo', -77.85, 166.67], ['Ushuaia', -54.8, -68.3], ['Hobart', -42.88, 147.33], ['Hanoi', 21.03, 105.85],
  ];

  // ---------- Thời gian, Mặt Trời ----------
  const utc = (s) => { const t = Date.parse(String(s).trim().replace(' ', 'T').replace(/Z?$/, 'Z')); return Number.isFinite(t) ? t : null; };
  const loc = () => (document.documentElement.lang === 'en' ? 'en-GB' : 'vi-VN');
  const clock = (t) => (t ? new Date(t).toLocaleString(loc(), { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–');
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
  };
  // điểm Mặt Trời ở đúng thiên đỉnh: kinh độ, vĩ độ (độ)
  AU.subsolar = function (t = Date.now()) {
    const n = t / 86400000 + 2440587.5 - 2451545, g = (357.528 + 0.9856003 * n) * RAD;
    const L = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.439 * RAD;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD, dec = Math.asin(Math.sin(e) * Math.sin(L)) / RAD;
    const gmst = (18.697374558 + 24.06570982441908 * n) * 15;
    return { lon: ((((ra - gmst) % 360) + 540) % 360) - 180, lat: dec };
  };
  const sunEl = (lat, lon, s) => Math.asin(Math.sin(lat * RAD) * Math.sin(s.lat * RAD) + Math.cos(lat * RAD) * Math.cos(s.lat * RAD) * Math.cos((lon - s.lon) * RAD)) / RAD;

  // ---------- Dữ liệu ----------
  const blank = () => ({ st: 'idle', kp: null, kpT: null, wind: null, windT: null, bt: null, bz: null, magT: null, ov: null, ovT: null, bars: [], saved: null });
  AU.lv = blank(); AU.hemi = 'N';
  AU.ovAt = function (lat, lon) {
    const o = this.lv.ov; if (!o) return null;
    const x = ((lon % 360) + 360) % 360, y = clamp(lat + 90, 0, 180), i = Math.floor(x), j = Math.min(179, Math.floor(y)), a = x - i, b = y - j, i2 = (i + 1) % 360;
    return lerp(lerp(o[i * NLAT + j], o[i2 * NLAT + j], a), lerp(o[i * NLAT + j + 1], o[i2 * NLAT + j + 1], a), b);
  };
  const pack = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192)); return btoa(s); };
  const unpack = (s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
  const store = (L) => { try { localStorage.setItem(KEY, JSON.stringify({ ...L, st: undefined, ov: L.ov ? pack(L.ov) : null })); } catch (e) { /* bộ nhớ đầy: bỏ qua */ } };
  AU.liveCache = function () {
    if (this.lv.saved) return;
    try {
      const d = JSON.parse(localStorage.getItem(KEY)); if (!d || !d.saved) return;
      const ov = d.ov ? unpack(d.ov) : null;
      this.lv = { ...blank(), ...d, st: 'saved', ov: ov && ov.length === 360 * NLAT ? ov : null };
      this.liveFlux();
    } catch (e) { /* bỏ qua */ }
  };
  const get = async (path) => {
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 20000);
    try { const r = await fetch(BASE + path, { signal: ac.signal, cache: 'no-store' }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(tm); }
  };
  const num = (v) => (v == null || v === '' || !Number.isFinite(+v) ? null : +v);
  AU.loadLive = async function () {
    if (this.lv.st === 'load') return;
    const L = { ...this.lv, st: 'load' }; this.lv = L; this.paintLive();
    const jobs = [
      get('products/summary/solar-wind-speed.json').then((d) => { const p = d[d.length - 1]; L.wind = num(p.proton_speed); L.windT = utc(p.time_tag); }),
      get('products/summary/solar-wind-mag-field.json').then((d) => { const p = d[d.length - 1]; L.bt = num(p.bt); L.bz = num(p.bz_gsm); L.magT = utc(p.time_tag); }),
      get('json/planetary_k_index_1m.json').then((d) => { const p = d[d.length - 1]; L.kp = num(p.estimated_kp); L.kpT = utc(p.time_tag); }),
      get('products/noaa-planetary-k-index-forecast.json').then((d) => { L.bars = d.map((p) => [utc(p.time_tag), num(p.kp), p.observed === 'observed' ? 0 : 1]).filter((p) => p[0] && p[1] != null); }),
      get('json/ovation_aurora_latest.json').then((d) => {
        const o = new Uint8Array(360 * NLAT);
        for (const [x, y, v] of d.coordinates) o[(x % 360) * NLAT + y + 90] = v;
        L.ov = o; L.ovT = utc(d['Forecast Time']);
      }),
    ];
    const bad = (await Promise.allSettled(jobs)).filter((r) => r.status === 'rejected').length;
    if (bad < jobs.length) { L.st = bad ? 'part' : 'ok'; L.saved = Date.now(); store(L); } else L.st = 'err';
    this.map = null; this.ovId = (this.ovId || 0) + 1;
    if (this.mode === 'live') this.liveFlux();
    if (!AL.app.isActive(this) || this.mode !== 'live') return;
    AL.app.refreshPanel(); this.status(); AL.app.accent();
    if (L.st === 'err') AL.app.say(L.saved ? 'I could not reach NOAA, so I kept the data from the last download. Check the time of measurement in the panel.' : 'I could not reach NOAA. Check your connection and press reload.', 'sad');
    else if (L.kp != null) {
      const g = this.gScale(L.kp);
      AL.app.say(g ? `A G${g} geomagnetic storm is under way! Kp ≈ ${fmt(L.kp, 1)}, and the auroral oval is spreading towards the equator.` : `Right now Earth's magnetic field: ${this.windName(L.kp)}, Kp ≈ ${fmt(L.kp, 1)}. The auroral oval is still there around both magnetic poles, day and night.`, 'think');
    }
  };
  AU.liveFlux = function () { if (this.lv.kp != null) this.flux = clamp(this.lv.kp / 9, 0, 1); };
  // thang bão từ của NOAA: G1 = Kp 5 … G4 = Kp 8 đến 9−, G5 = Kp 9
  AU.gScale = function (kp) { return kp < 4.5 ? 0 : kp >= 8.9 ? 5 : Math.min(4, Math.round(kp) - 4); };

  // ---------- Bản đồ vùng cực ----------
  const ramp = (p) => (p < 50 ? AL.mixRGB([50, 255, 120], [255, 232, 80], p / 50) : AL.mixRGB([255, 232, 80], [255, 64, 48], clamp((p - 50) / 40, 0, 1)));
  const kpCol = (kp) => (kp < 4.5 ? '#6fdc8c' : kp < 5.5 ? '#ffe066' : kp < 6.5 ? '#ffb84d' : kp < 7.5 ? '#ff8a3d' : '#ff5a4a');
  AU.liveMap = function (R) {
    const min = Math.floor(Date.now() / 60000), E = AL.earthPixels(), key = [this.hemi, R, min, this.ovId || 0, this.lv.saved, !!E].join();
    if (this.map && this.map.key === key) return this.map;
    const n = R * 2, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const c = cv.getContext('2d'), im = c.createImageData(n, n), o = im.data, s = this.subsolar(), N = this.hemi === 'N' ? 1 : -1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const dx = (i + 0.5 - R) / R, dy = (j + 0.5 - R) / R, q = Math.hypot(dx, dy); if (q > 1) continue;
      const lat = N * (90 - q * SPAN), lon = s.lon + (N * Math.atan2(-dx, -dy)) / RAD, k = (j * n + i) * 4;
      const day = clamp((sunEl(lat, lon, s) + 9) / 12, 0, 1), sh = 0.3 + 0.62 * day;
      let col = [22, 40, 74];
      if (E) { const u = (((lon / 360 + 0.5) % 1) + 1) % 1, p = (Math.min(E.H - 1, ((0.5 - lat / 180) * E.H) | 0) * E.W + ((u * E.W) | 0)) * 4; col = [E.px[p], E.px[p + 1], E.px[p + 2]]; }
      col = col.map((v) => v * sh + 6);
      const v = this.ovAt(lat, lon); // dưới 5% là nền của mô hình, gần như không tô
      if (v > 3) { const a = clamp((v - 3) / 18, 0, 0.88); col = AL.mixRGB(col, ramp(v), a); }
      o[k] = col[0]; o[k + 1] = col[1]; o[k + 2] = col[2]; o[k + 3] = q > 0.99 ? 255 * (1 - q) * 100 : 255;
    }
    c.putImageData(im, 0, 0);
    return (this.map = { key, cv, s });
  };
  AU.drawLive = function (c) {
    const C = this.col, L = this.lv, wide = this.wide, barH = clamp(C.h * 0.24, 84, 132), top = wide ? 16 : 8;
    c.fillStyle = '#04070f'; c.fillRect(C.x, C.y, C.w, C.h);
    const mh = C.h - barH - top - 40, side = wide && C.w > 520 ? 168 : 0;
    const R = Math.round(Math.max(40, Math.min(mh / 2 - 10, (C.w - side) / 2 - 16))), cx = C.x + (C.w - side) / 2, cy = C.y + top + 14 + mh / 2;
    const M = this.liveMap(R), N = this.hemi === 'N' ? 1 : -1;
    const pt = (lat, lon) => { const q = (90 - N * lat) / SPAN, a = N * (lon - M.s.lon) * RAD; return [cx - q * R * Math.sin(a), cy - q * R * Math.cos(a), q]; };
    c.drawImage(M.cv, cx - R, cy - R);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.font = `500 9.5px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const la of [80, 70, 60, 50]) { const r = ((90 - la) / SPAN) * R; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.fillStyle = 'rgba(220,228,240,.6)'; c.fillText(`${la}°`, cx, cy + r); }
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    c.font = `600 10.5px ${BODY}`; c.fillStyle = '#ffd59a'; c.fillText('☀ towards the Sun (noon)', cx, cy - R - 9);
    c.fillStyle = 'rgba(170,190,230,.8)'; c.fillText('midnight side', cx, cy + R + 10);
    if (this.opt.labels) for (const [nm, la, lo] of PLACES) {
      if (la * N < 40) continue;
      const [x, y] = pt(la, lo), right = x < cx + R * 0.45;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill();
      AL.tag(c, nm, x + (right ? 6 : -6), y, { align: right ? 'left' : 'right', font: `500 10px ${BODY}`, color: '#eef3fa', bg: 'rgba(6,8,13,.6)', pad: 4 });
    }
    if (!L.ov) {
      const t = L.st === 'load' ? 'Loading NOAA data…' : 'Press “Load NOAA data” to see the auroral oval now';
      AL.tag(c, t, cx, cy, { align: 'center', font: `600 12px ${BODY}`, color: '#ffe2b0', bg: 'rgba(4,6,12,.86)', pad: 10 });
    }
    if (side) {
      const x = C.x + C.w - side + 4; let y = C.y + 92;
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      const put = (k, v, col, big) => { c.font = `500 10.5px ${BODY}`; c.fillStyle = 'rgba(180,192,210,.8)'; c.fillText(k, x, y); y += big ? 34 : 19; c.font = `700 ${big ? 32 : 15}px ${big ? DISP : MONO}`; c.fillStyle = col; c.fillText(v, x, y); y += 24; };
      const g = L.kp == null ? 0 : this.gScale(L.kp);
      put('Estimated Kp index', L.kp == null ? '–' : fmt(L.kp, 1), L.kp == null ? '#dfe6f0' : kpCol(L.kp), true);
      if (L.kp != null) { c.font = `600 11.5px ${BODY}`; c.fillStyle = '#dfe6f0'; c.fillText(this.windName(L.kp) + (g ? ` · G${g}` : ''), x, y - 8); y += 18; }
      put('Solar wind', L.wind == null ? '–' : `${fmt(L.wind, 0)} km/s`, '#ffe0b8');
      put('Wind magnetic field, Bz', L.bz == null ? '–' : `${L.bz < 0 ? '−' : '+'}${fmt(Math.abs(L.bz), 0)} nT`, L.bz < 0 ? '#ff9c8a' : '#a9cbff');
    }
    // thang màu
    if (L.ov) {
      const w = 96, x = C.x + 14, y = C.y + C.h - barH - 22;
      const gr = c.createLinearGradient(x, 0, x + w, 0); for (let p = 0; p <= 1; p += 0.1) gr.addColorStop(p, AL.rgba(ramp(5 + 85 * p), 1));
      c.fillStyle = gr; c.fillRect(x, y, w, 6); c.font = `500 9.5px ${BODY}`; c.textBaseline = 'bottom'; c.textAlign = 'left'; c.fillStyle = 'rgba(220,228,240,.8)'; c.fillText('chance of seeing it', x, y - 3);
      c.textBaseline = 'top'; c.font = `500 9px ${MONO}`; c.fillText('5', x, y + 8); c.textAlign = 'right'; c.fillText('≥ 90%', x + w, y + 8);
    }
    this.drawKpBars(c, { x: C.x, y: C.y + C.h - barH, w: C.w, h: barH });
  };
  // Kp từng 3 giờ: đã đo (đặc) và dự báo (viền)
  AU.drawKpBars = function (c, b) {
    const now = Date.now(), t0 = now - 3 * 864e5, t1 = now + 3 * 864e5, x0 = b.x + 30, x1 = b.x + b.w - 12, y0 = b.y + 22, y1 = b.y + b.h - 18;
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(b.x, b.y, b.w, 1);
    const X = (t) => x0 + ((t - t0) / (t1 - t0)) * (x1 - x0), Y = (k) => y1 - (k / 9) * (y1 - y0);
    c.font = `700 10px ${DISP}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(190,200,215,.8)'; c.fillText('Kp EVERY 3 HOURS · solid: past · outline: forecast', x0, b.y + 11, x1 - x0);
    c.font = `500 9px ${MONO}`; c.textAlign = 'right';
    for (const k of [0, 5, 9]) { c.fillStyle = k === 5 ? 'rgba(255,224,102,.35)' : 'rgba(255,255,255,.1)'; c.fillRect(x0, Y(k), x1 - x0, 1); c.fillStyle = 'rgba(190,200,215,.65)'; c.fillText(k, x0 - 5, Y(k)); }
    const bw = ((x1 - x0) * 3) / 144;
    c.save(); c.beginPath(); c.rect(x0, y0 - 2, x1 - x0, y1 - y0 + 4); c.clip();
    for (const [t, k, fc] of this.lv.bars) {
      if (t < t0 - 108e5 || t > t1) continue;
      const x = X(t) + 0.5, hgt = Math.max(1.5, y1 - Y(k)), fut = fc && t + 108e5 > now;
      c.fillStyle = kpCol(k); c.globalAlpha = fut ? 0.22 : 0.85; c.fillRect(x, y1 - hgt, bw - 1, hgt); c.globalAlpha = 1;
      if (fut) { c.strokeStyle = kpCol(k); c.lineWidth = 1; c.strokeRect(x + 0.5, y1 - hgt + 0.5, Math.max(1, bw - 2), Math.max(1, hgt - 1)); }
    }
    c.fillStyle = '#fff'; c.fillRect(X(now), y0 - 2, 1.4, y1 - y0 + 4); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'top'; c.font = `500 9.5px ${MONO}`;
    const d = new Date(t0); d.setHours(24, 0, 0, 0);
    for (let i = 0; i < 6; i++) { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i).getTime(); if (t > t1) break; c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(X(t), y0, 1, y1 - y0); c.fillStyle = 'rgba(190,200,215,.65)'; c.fillText(new Date(t).toLocaleDateString(loc(), { day: '2-digit', month: '2-digit' }), clamp(X(t), x0 + 14, x1 - 14), y1 + 4); }
    if (!this.lv.bars.length) { c.textBaseline = 'middle'; c.font = `500 11px ${BODY}`; c.fillStyle = 'rgba(190,200,215,.45)'; c.fillText('no data yet', (x0 + x1) / 2, (y0 + y1) / 2); }
  };

  // ---------- Chuyển chế độ ----------
  AU.modePick = function () {
    const el = AL.ui.seg([['lab', 'Experiment'], ['live', 'Right now']], this.mode, (v) => this.setMode(v));
    el.classList.add('seg-top'); el.setAttribute('aria-label', 'Experiment mode');
    return el;
  };
  AU.setMode = function (mode, quiet) {
    if (mode === this.mode || (mode !== 'lab' && mode !== 'live')) return;
    this.mode = mode;
    if (mode === 'live') { this.labFlux = this.flux; this.liveCache(); this.liveFlux(); } else { this.flux = this.labFlux; this.map = null; }
    if (!AL.app.isActive(this)) return;
    AL.store.set({ line: null }); AL.app.syncHash();
    document.getElementById('stage-q').textContent = this.question;
    document.getElementById('sim').setAttribute('aria-label', 'Experiment: ' + this.question);
    this.layout();
    if (quiet) return;
    AL.app.refreshPanel(); AL.app.renderChallenge(); this.status(); AL.app.accent();
  };
  AU.statusLive = function () {
    const L = this.lv;
    if (L.kp == null) { AL.app.status('Aurora <span class="rk">right now</span><span class="rs">NOAA data</span>', 'Press <b>Load NOAA data</b> or the <kbd>Space</kbd> key'); return; }
    AL.app.status(`Kp ≈ <span class="rk">${fmt(L.kp, 1)}</span> · ${this.windName(L.kp)}<span class="rs">${L.wind != null ? `solar wind ${fmt(L.wind, 0)} km/s` : ''}</span>`, `Measured at ${clock(L.kpT)} (your local time) · ${ago(L.kpT)}`);
  };
  AU.liveTable = function () {
    const s = this.subsolar();
    return AL.ui.table(['Place', 'Chance of seeing it', 'Sky'], PLACES.map(([n, la, lo]) => {
      const v = this.ovAt(la, lo), e = sunEl(la, lo, s);
      return { key: n, cells: [n, v == null ? '–' : `${Math.round(v)}%`, e > 0 ? 'daylight' : e > -12 ? 'twilight' : 'dark'] };
    }));
  };
  AU.explainLive = function () {
    const T = AL.term, k = this.lv.kp;
    return `<p>There is always an auroral oval around each magnetic pole. The faster the ${T('solar wind', 'solarwind')} and the more negative ${T('Bz', 'bz')}, the more energy enters the magnetosphere, the higher the ${T('Kp index', 'kp')} and the further the oval spreads towards the equator.</p>` +
      `<p>According to NOAA, the equatorward edge of the oval is at about 66° <b>geomagnetic</b> latitude when Kp = 0 and moves about 2° further for each step in Kp${k != null ? `. With Kp ≈ ${fmt(k, 1)} now: about <b>${fmt(66 - 2 * k, 0)}°</b>` : ''}. To see the aurora, the sky must also be dark and clear.</p>` +
      `<p>Vietnam is only at about 0–14° geomagnetic latitude, too far from the auroral oval, so the aurora is practically never seen there.</p>` +
      `<p class="src">Source: NOAA Space Weather Prediction Center (${T('OVATION', 'ovation')} model, estimated Kp, real-time solar wind); Newell et al. (2014). Colours on the map show the chance of seeing the aurora, not its true colour.</p>`;
  };
  AU.paintLive = function () { if (AL.app.isActive(this) && this.mode === 'live') { AL.app.refreshPanel(); this.status(); } };
  AU.panelLive = function () {
    const ui = AL.ui, L = this.lv, busy = L.st === 'load';
    const btn = ui.primary(busy ? 'Loading…' : L.saved ? 'Reload NOAA data' : 'Load NOAA data', () => this.loadLive(), 'Space'); btn.disabled = busy;
    const st = { idle: 'Downloads about 1 MB from NOAA\'s servers (USA), only when you press the button.', load: 'Asking NOAA\'s servers…', ok: 'You have the latest data.', part: 'Some sources did not answer; those boxes keep the data from the last download (if any).', err: 'Could not reach NOAA.', saved: 'Showing saved data from the last download.' }[L.st];
    const row = (k, v, t) => (v == null ? '' : `<dt>${k}</dt><dd><b>${v}</b>${t ? `<br><small>${clock(t)} · ${ago(t)}</small>` : ''}</dd>`);
    const data = h('dl', { class: 'kv', html: row('Estimated Kp', L.kp == null ? null : `${fmt(L.kp, 1)} · ${this.windName(L.kp)}${this.gScale(L.kp) ? ' · G' + this.gScale(L.kp) : ''}`, L.kpT) +
      row('Solar wind', L.wind == null ? null : `${fmt(L.wind, 0)} km/s`, L.windT) + row('Wind magnetic field', L.bz == null ? null : `Bt = ${fmt(L.bt, 0)} nT · Bz = ${L.bz < 0 ? '−' : '+'}${fmt(Math.abs(L.bz), 0)} nT`, L.magT) + row('Map forecast for', L.ovT ? clock(L.ovT) : null) });
    const exp = ui.explain('How do I read this data?', this.explainLive(), 'quench'); this.explainEl = exp.body;
    return [
      this.modePick(),
      ui.step(1, 'Get the latest data', null, btn, ui.note(st)),
      L.saved ? ui.block('Measurements', data, ui.note('Times are shown in your device\'s time zone.')) : null,
      ui.step(2, 'Choose a polar region', null, ui.seg([['N', 'North'], ['S', 'South']], this.hemi, (v) => { this.hemi = v; this.map = null; }), ui.check('Labels', this.opt.labels, (v) => (this.opt.labels = v))),
      L.ov ? ui.block('If you were standing right now in…', this.liveTable(), ui.note('The chance only means something when the sky is dark and clear.')) : null,
      exp,
    ];
  };
})();
