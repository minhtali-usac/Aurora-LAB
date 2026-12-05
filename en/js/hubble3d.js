// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Bản đồ 3D các thiên hà của chế độ “Định luật Hubble” (tải khi người học chọn “Bản đồ 3D”).
 * Vị trí: hướng theo tọa độ thật trên bầu trời (xích kinh, xích vĩ J2000 theo NED, đổi sang tọa độ thiên hà),
 * khoảng cách D theo Freedman và cs. (2001), cùng một thang đo cho mọi thiên hà. Trục y hướng về cực bắc thiên hà,
 * mặt phẳng ngang là mặt phẳng Ngân Hà. Cỡ Ngân Hà và các thiên hà là minh họa (phóng to rất nhiều để nhìn thấy);
 * mỗi thiên hà dùng ảnh chụp thật của chính nó (assets/img/gal).
 * Mũi tên: vận tốc lùi xa người học đã đo (đỏ: lùi xa, lam: tiến lại), dài tỉ lệ với vận tốc.
 * Hoạt cảnh giãn nở (minh họa): mọi khoảng cách cùng nhân lên một hệ số, nhìn từ Ngân Hà hay từ thiên hà nào cũng vậy;
 * bỏ qua chuyển động riêng của từng thiên hà. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const V = THREE.Vector3;
const K = 0.02; // đơn vị thế giới mỗi Mpc
const RED = 0xff7a66, BLUE = 0x7fa8ff, GOLD = '#ffd27a';
const FONT = '"Be Vietnam Pro", system-ui, sans-serif';
const RAD = Math.PI / 180;
const ARROW = 0.25; // mũi tên dài bằng quãng đường thiên hà đi được trong 1/4 thời gian Hubble (với H₀ = 70): L = 0,25 · v / 70 Mpc
const RINGS = [10, 20, 100, 200, 300, 400, 500]; // Mpc
const EXP_T = 7, EXP_A = 1.6; // hoạt cảnh: 7 giây, mọi khoảng cách tăng tới 1,6 lần

// xích kinh, xích vĩ (độ) → vectơ đơn vị trong tọa độ thiên hà (x về tâm Ngân Hà, z về cực bắc thiên hà)
// rồi đổi sang trục của khung 3D: y lên = cực bắc thiên hà
const EQ2GAL = [
  [-0.0548755604, -0.8734370902, -0.4838350155],
  [0.4941094279, -0.4448296300, 0.7469822445],
  [-0.8676661490, -0.1980763734, 0.4559837762],
];
const dirOf = (ra, dec) => {
  const a = ra * RAD, d = dec * RAD, e = [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)];
  const g = EQ2GAL.map((r) => r[0] * e[0] + r[1] * e[1] + r[2] * e[2]);
  return new V(g[0], g[2], -g[1]);
};

// ---- nhãn và hình cỡ cố định trên màn hình ----
const LABS = new Set();
let pxK = 0.001;
const sizeLab = (s) => { const h = s.userData.px * pxK; s.scale.set(h * s.userData.ar, h, 1); };
function label(text, color, px = 16, sub = null) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 40, fs2 = 32;
  x.font = `700 ${fs}px ${FONT}`; let w = x.measureText(text).width;
  if (sub) { x.font = `600 ${fs2}px ${FONT}`; w = Math.max(w, x.measureText(sub).width); }
  w = Math.ceil(w) + 28; c.width = w; c.height = sub ? fs + fs2 + 34 : fs + 22;
  x.fillStyle = 'rgba(6,9,16,.74)'; x.beginPath(); x.roundRect(0, 0, w, c.height, 14); x.fill();
  x.textBaseline = 'middle'; x.font = `700 ${fs}px ${FONT}`; x.fillStyle = color; x.fillText(text, 14, fs / 2 + 12);
  if (sub) { x.font = `600 ${fs2}px ${FONT}`; x.fillStyle = sub.endsWith('?') ? 'rgba(200,210,225,.7)' : '#eef3fa'; x.fillText(sub, 14, fs + 12 + fs2 / 2 + 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false }));
  s.userData.px = (px * c.height) / (fs + 22); s.userData.ar = w / c.height; s.renderOrder = 10;
  LABS.add(s); sizeLab(s);
  return s;
}
const dispose = (root) => root.traverse((o) => {
  LABS.delete(o);
  if (o.geometry) o.geometry.dispose();
  if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
});
const texOf = (draw, n = 128) => {
  const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
// Ngân Hà minh họa: đĩa xoắn ốc hai nhánh có thanh, nhìn từ trên xuống
const mwTex = () => texOf((x, n) => {
  const c = n / 2;
  const g = x.createRadialGradient(c, c, 0, c, c, c);
  g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(0.12, 'rgba(255,220,170,.85)'); g.addColorStop(0.45, 'rgba(150,180,255,.25)'); g.addColorStop(1, 'rgba(120,150,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'lighter';
  for (let arm = 0; arm < 2; arm++) for (let k = 0; k < 900; k++) {
    const t = k / 900, r = c * (0.12 + 0.8 * t), a = arm * Math.PI + t * 4.2 + (Math.random() - 0.5) * 0.35;
    const rr = r + (Math.random() - 0.5) * c * 0.08;
    x.fillStyle = `rgba(${170 + Math.random() * 60},${190 + Math.random() * 50},255,${0.25 * (1 - t) + 0.05})`;
    x.beginPath(); x.arc(c + Math.cos(a) * rr, c + Math.sin(a) * rr, 1 + Math.random() * 1.6, 0, Math.PI * 2); x.fill();
  }
}, 256);
// ảnh thật của thiên hà, cắt tròn, mép mờ dần
const galTex = (url, onload) => {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const im = new Image();
  im.onload = () => {
    const x = c.getContext('2d');
    x.drawImage(im, 0, 0, n, n);
    x.globalCompositeOperation = 'destination-in';
    const g = x.createRadialGradient(n / 2, n / 2, n * 0.3, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
    t.needsUpdate = true; if (onload) onload();
  };
  im.src = url;
  return t;
};

export function create(host, get, opt = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'se3d b3d h3d';
  wrap.innerHTML = `
    <div class="se3d-legend">
      <span><i style="background:#ff7a66"></i>Measured recession velocity</span>
      <span><i style="background:#7fa8ff"></i>Measured approach velocity</span>
      <span><i style="background:rgba(160,180,210,.6)"></i>Distance rings</span>
    </div>
    <div class="b3d-cap h3d-cap"></div>
    <div class="se3d-hint"><span class="b3d-how">Drag to rotate · scroll to zoom · click a galaxy to select it<br></span><span class="b3d-note"></span></div>`;
  host.append(wrap);
  const note = wrap.querySelector('.b3d-note'), cap = wrap.querySelector('.h3d-cap');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  wrap.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.005, 900);
  const TAN = Math.tan((16 * Math.PI) / 180);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.enablePan = false; ctl.minDistance = 0.08; ctl.maxDistance = 60;
  let hPx = 1;
  const setPx = () => { pxK = (2 * TAN) / Math.max(1, hPx); LABS.forEach(sizeLab); };

  // ---- nút ----
  const btn = (cls, onclick) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'se3d-btn ' + cls; b.onclick = onclick; return b; };
  const top = document.createElement('div'); top.className = 'h3d-top';
  const imgBtn = btn('', () => opt.onImage && opt.onImage()); imgBtn.textContent = '🖼 Real image';
  const zoomBtn = btn('', () => go(scope === 'all' ? 'near' : 'all'));
  top.append(imgBtn, zoomBtn);
  const bigBtn = btn('b3d-bigbtn', () => { big = !big; paintBig(); if (opt.onBig) opt.onBig(big); });
  let big = false;
  const paintBig = () => { bigBtn.textContent = big ? '⤡ Shrink' : '⤢ Enlarge'; bigBtn.setAttribute('aria-pressed', String(big)); };
  paintBig();
  const ctlBox = document.createElement('div'); ctlBox.className = 'h3d-ctl';
  const expBtn = btn('', () => setExp(!exp));
  const refBtn = btn('', () => setRef(ref === 'mw' ? sel : 'mw'));
  ctlBox.append(expBtn, refBtn);
  wrap.append(top, bigBtn, ctlBox);

  // ---- nền sao (đi theo máy ảnh) ----
  const sky = new THREE.Group(); scene.add(sky);
  {
    const n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new V().randomDirection().multiplyScalar(300 + Math.random() * 200); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.5 })));
  }

  // ---- vòng khoảng cách trên mặt phẳng Ngân Hà (tâm là nơi đang đứng) ----
  const rings = new THREE.Group(); scene.add(rings);
  const ringLabs = [];
  for (const R of RINGS) {
    const pts = []; for (let k = 0; k <= 160; k++) { const a = (k / 160) * Math.PI * 2; pts.push(new V(Math.cos(a) * R * K, 0, Math.sin(a) * R * K)); }
    rings.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xa0b4d2, transparent: true, opacity: R < 100 ? 0.22 : 0.16 })));
    const l = label(`${R} Mpc`, 'rgba(190,205,225,.85)', 12); l.center.set(0.5, 0.5); l.position.set(0, 0, R * K); rings.add(l);
    l.userData.prio = 0; ringLabs.push(l);
  }

  // ---- Ngân Hà (minh họa, giữ cỡ cố định trên màn hình) ----
  const mw = new THREE.Group(); scene.add(mw);
  const mwDisk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mwTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  mwDisk.rotation.x = -Math.PI / 2; mw.add(mwDisk);
  const mwLab = label('Milky Way', '#ffe2b0', 15, 'we are here'); mwLab.center.set(0.5, -0.35); mw.add(mwLab); mwLab.userData.prio = 3;

  // ---- thiên hà ----
  const gals = new Map(); // id → { g, sp, lab, drop, r0 (vị trí thật), r (vị trí đang vẽ), arrow }
  const selRing = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texOf((x, n) => { x.strokeStyle = GOLD; x.lineWidth = n * 0.045; x.beginPath(); x.arc(n / 2, n / 2, n * 0.44, 0, Math.PI * 2); x.stroke(); }, 96),
    transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false,
  }));
  selRing.userData.px = 56; selRing.userData.ar = 1; LABS.add(selRing); scene.add(selRing);
  const mkArrow = () => {
    const a = new THREE.ArrowHelper(new V(1, 0, 0), new V(), 1, RED, 0.1, 0.06);
    a.line.material.transparent = a.cone.material.transparent = true; a.line.material.opacity = 0.95;
    a.visible = false; scene.add(a); return a;
  };
  const mwArrow = mkArrow();
  // vệt từ vị trí ban đầu tới vị trí hiện tại trong hoạt cảnh giãn nở
  const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(2 * 3 * 12), 3));
  const trails = new THREE.LineSegments(trailGeo, new THREE.LineBasicMaterial({ color: 0xffb3a6, transparent: true, opacity: 0.45 }));
  trails.visible = false; scene.add(trails);

  let built = false;
  const build = (st) => {
    for (const G of st.gals) {
      const r0 = dirOf(G.ra, G.dec).multiplyScalar(G.D * K);
      const g = new THREE.Group(); scene.add(g);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: galTex(G.img), transparent: true, depthWrite: false, sizeAttenuation: false }));
      sp.userData.px = 34; sp.userData.ar = 1; sp.userData.id = G.id; LABS.add(sp); g.add(sp);
      // đường thả xuống mặt phẳng Ngân Hà, giúp đọc độ cao trong không gian
      const drop = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(), new V(0, -1, 0)]), new THREE.LineDashedMaterial({ color: 0xa0b4d2, dashSize: 0.04, gapSize: 0.04, transparent: true, opacity: 0.35 }));
      scene.add(drop);
      gals.set(G.id, { G, g, sp, drop, r0, r: r0.clone(), lab: null, txt: '', arrow: mkArrow() });
    }
    built = true;
  };
  const relabel = (st) => {
    for (const G of st.gals) {
      const o = gals.get(G.id), t = G.sym + '|' + G.sub;
      if (o.txt === t) continue;
      if (o.lab) { dispose(o.lab); o.lab.removeFromParent(); }
      o.lab = label(G.sym, G.color, 15, G.sub); o.lab.center.set(0.5, -0.55); o.g.add(o.lab); o.txt = t;
    }
  };

  // ---- góc nhìn: toàn cảnh (tới 500 Mpc) · lân cận (25 Mpc) ----
  let scope = 'all', tween = null, moved = false;
  const DIR0 = new V(0.62, 0.5, 0.6).normalize();
  const RADIUS = { all: 480 * K, near: 24 * K };
  const camDist = (s) => (RADIUS[s] / TAN) * Math.max(1, 1.15 / cam.aspect) * 0.95;
  const go = (s, instant) => {
    scope = s; moved = false;
    zoomBtn.textContent = s === 'all' ? '🔭 Nearby' : '🌌 Full view';
    const dir = instant ? DIR0 : cam.position.clone().sub(ctl.target).normalize();
    const pos = ctl.target.clone().addScaledVector(dir, camDist(s));
    if (instant) { cam.position.copy(pos); ctl.update(); tween = null; }
    else tween = { k: 0, p0: cam.position.clone(), t0: ctl.target.clone(), p1: pos, t1: ctl.target.clone() };
  };
  renderer.domElement.addEventListener('dblclick', () => go(scope, true));
  ['wheel'].forEach((e) => renderer.domElement.addEventListener(e, () => (moved = true), { passive: true }));

  // ---- đứng ở đâu: Ngân Hà hay thiên hà đang chọn ----
  let ref = 'mw', sel = null;
  const refPos = new V();
  const refOf = (id) => (id === 'mw' || !gals.has(id) ? new V() : gals.get(id).r0.clone());
  const setRef = (id) => {
    if (!id) return;
    ref = id; paintCtl();
    const p1 = refOf(id), off = cam.position.clone().sub(ctl.target);
    tween = { k: 0, p0: cam.position.clone(), t0: ctl.target.clone(), p1: p1.clone().add(off), t1: p1 };
  };

  // ---- hoạt cảnh giãn nở ----
  let exp = false, tau = 0;
  const setExp = (on) => { exp = on; tau = 0; paintCtl(); };
  let names = null;
  const paintCtl = () => {
    expBtn.textContent = exp ? '■ Stop expansion' : '▶ Expand the universe';
    expBtn.setAttribute('aria-pressed', String(exp));
    const nm = ref === 'mw' ? null : gals.get(ref);
    refBtn.textContent = ref === 'mw' ? `📍 Stand at ${names ? names.sel : '…'}` : '📍 Back to the Milky Way';
    refBtn.title = nm ? `Viewing from ${nm.G.sym}` : '';
  };

  // ---- bấm vào thiên hà để chọn (phân biệt với kéo xoay) ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let downAt = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; moved = true; });
  const pick = (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects([...gals.values()].map((o) => o.sp), false)[0];
    return hit ? hit.object.userData.id : null;
  };
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const id = pick(e); if (id && opt.onPick) opt.onPick(id);
  });
  renderer.domElement.addEventListener('pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') return;
    renderer.domElement.style.cursor = pick(e) ? 'pointer' : '';
  });

  // ---- nhãn không chồng nhau: ưu tiên thiên hà đang chọn, Ngân Hà, rồi thiên hà xa ----
  const proj = new V();
  const declutter = (list) => {
    const W = hPx * cam.aspect, H = hPx, boxes = [];
    list.sort((a, b) => b.userData.prio - a.userData.prio);
    for (const l of list) {
      if (!l.parent || !l.userData.want) { l.visible = false; continue; }
      l.getWorldPosition(proj); proj.project(cam);
      if (proj.z > 1) { l.visible = false; continue; }
      const x = (proj.x * 0.5 + 0.5) * W, y = (-proj.y * 0.5 + 0.5) * H, h = l.userData.px, w = h * l.userData.ar;
      const y0 = y - h * (1 - l.center.y), bx = { x0: x - w * l.center.x, x1: x + w * (1 - l.center.x), y0, y1: y0 + h };
      const hit = boxes.some((q) => bx.x0 < q.x1 + 4 && bx.x1 > q.x0 - 4 && bx.y0 < q.y1 + 2 && bx.y1 > q.y0 - 2);
      l.visible = !hit; if (!hit) boxes.push(bx);
    }
  };

  // ---- cập nhật mỗi khung hình ----
  const tmp = new V(), tmp2 = new V();
  let lastSel = null;
  const step = (dt) => {
    const st = get();
    if (!built) build(st);
    relabel(st);
    names = st.txt;
    if (st.sel !== lastSel) { lastSel = sel = st.sel; paintCtl(); }
    if (note.textContent !== st.txt.note) note.textContent = st.txt.note;
    // hệ số giãn nở a: tăng đều từ 1 tới EXP_A, giữ 1 giây rồi lặp lại
    if (exp) { tau += dt; if (tau > EXP_T + 1) tau = 0; }
    const a = exp ? 1 + (EXP_A - 1) * Math.min(1, tau / EXP_T) : 1;
    refPos.copy(refOf(ref));
    if (exp) { const t = st.txt.exp(a, ref === 'mw' ? st.txt.mw : gals.get(ref).G.sym); if (cap.textContent !== t) cap.textContent = t; }
    wrap.classList.toggle('h3d-exp', exp);
    // vị trí đang vẽ: r = r_đứng + a·(r₀ − r_đứng)
    const tr = trailGeo.attributes.position; let n = 0;
    const place = (r0, out) => out.copy(r0).sub(refPos).multiplyScalar(a).add(refPos);
    const camD = cam.position.distanceTo(ctl.target);
    place(new V(), tmp2); mw.position.copy(tmp2);
    const mwS = 46 * pxK * cam.position.distanceTo(tmp2); mwDisk.scale.setScalar(mwS);
    mwLab.userData.want = st.names;
    for (const [id, o] of gals) {
      place(o.r0, o.r); o.g.position.copy(o.r);
      o.sp.userData.px = id === sel ? 44 : 34; sizeLab(o.sp);
      o.drop.position.copy(o.r); o.drop.scale.set(1, o.r.y - refPos.y, 1); o.drop.visible = Math.abs(o.r.y - refPos.y) > camD * 0.004 && o.r.distanceTo(ctl.target) < camD * 1.3; // thiên hà ngoài tầm nhìn: bỏ đường thả cho đỡ rối
      if (o.lab) { o.lab.userData.want = st.names || id === sel; o.lab.userData.prio = id === sel ? 5 : 1 + o.G.D / 1000; }
      // mũi tên: khi giãn nở là vận tốc so với nơi đang đứng (v = H·d); khi đứng yên là vận tốc đã đo, nhìn từ Ngân Hà
      const dir = tmp.copy(o.r).sub(exp ? refPos : mw.position), d = dir.length(); dir.normalize();
      let L = 0;
      if (exp) L = d * ARROW; // v = H·d
      else if (st.meas[id] != null && ref === 'mw') L = ((st.meas[id] * ARROW) / 70) * K;
      const ar = o.arrow; ar.visible = Math.abs(L) > camD * 0.01;
      if (ar.visible) {
        const len = Math.abs(L), dd = L > 0 ? dir : dir.clone().negate();
        ar.position.copy(o.r); ar.setDirection(dd); ar.setLength(len, Math.min(len * 0.35, camD * 0.03), Math.min(len * 0.2, camD * 0.016)); ar.setColor(L > 0 ? RED : BLUE);
      }
      if (exp) { tr.setXYZ(n * 2, o.r0.x, o.r0.y, o.r0.z); tr.setXYZ(n * 2 + 1, o.r.x, o.r.y, o.r.z); n++; }
    }
    // Ngân Hà cũng lùi xa khi nhìn từ một thiên hà khác
    mwArrow.visible = false;
    if (exp && ref !== 'mw') {
      const dir = tmp.copy(mw.position).sub(refPos), L = dir.length() * ARROW; dir.normalize();
      mwArrow.visible = L > camD * 0.01;
      if (mwArrow.visible) { mwArrow.position.copy(mw.position); mwArrow.setDirection(dir); mwArrow.setLength(L, Math.min(L * 0.35, camD * 0.03), Math.min(L * 0.2, camD * 0.016)); }
      tr.setXYZ(n * 2, 0, 0, 0); tr.setXYZ(n * 2 + 1, mw.position.x, mw.position.y, mw.position.z); n++;
    }
    trails.visible = exp; trailGeo.setDrawRange(0, n * 2); tr.needsUpdate = true;
    rings.position.copy(refPos);
    const sg = gals.get(sel); selRing.visible = !!sg; if (sg) selRing.position.copy(sg.r);
    // nhãn vòng khoảng cách: chỉ vòng hợp với tầm nhìn
    for (const l of ringLabs) { const R = l.position.z / K; l.userData.want = st.names && R > (camD / K) * 0.05 && R < (camD / K) * 0.9; }
    declutter([mwLab, ...ringLabs, ...[...gals.values()].map((o) => o.lab).filter(Boolean)]);
    if (tween) {
      tween.k = Math.min(1, tween.k + dt / 0.8);
      const e = tween.k < 0.5 ? 2 * tween.k * tween.k : 1 - (-2 * tween.k + 2) ** 2 / 2;
      cam.position.lerpVectors(tween.p0, tween.p1, e); ctl.target.lerpVectors(tween.t0, tween.t1, e);
      if (tween.k >= 1) tween = null;
    }
  };

  const fit = () => {
    const r = wrap.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.fov = 32; cam.updateProjectionMatrix();
    hPx = r.height; setPx();
    if (!moved && !tween) go(scope, true);
    wrap.classList.toggle('b3d-small', r.width < 460 || r.height < 340);
    wrap.classList.toggle('b3d-tiny', r.height < 200);
  };
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  let running = false, raf = 0, last = performance.now();
  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt); ctl.update(); sky.position.copy(cam.position); renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  };
  cam.position.copy(DIR0).multiplyScalar(10); ctl.target.set(0, 0, 0);
  paintCtl();
  const show = (on) => {
    wrap.hidden = !on; cancelAnimationFrame(raf); running = on;
    if (on) { fit(); last = performance.now(); raf = requestAnimationFrame(loop); }
    else if (exp) setExp(false);
  };
  const place = (r) => { Object.assign(wrap.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); fit(); };
  const destroy = () => { show(false); ro.disconnect(); ctl.dispose(); dispose(scene); renderer.dispose(); wrap.remove(); };
  const setBig = (b) => { big = b; paintBig(); };
  const reset = () => { setExp(false); ref = 'mw'; ctl.target.set(0, 0, 0); scope = 'all'; moved = false; go('all', true); paintCtl(); };
  return { show, place, destroy, setBig, reset, el: wrap };
}
