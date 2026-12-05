// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Sao đôi quang phổ trong không gian 3D (tải khi vào chế độ “Sao đôi quang phổ” của thí nghiệm Đọc phổ sao).
 * Vị trí, vận tốc và đường đi của hai sao lấy từ sim-binary.js (quỹ đạo Kepler theo số liệu công bố).
 * Trục x hướng về Trái Đất. Quang phổ chỉ đo được thành phần vận tốc dọc trục này: mũi tên đỏ là lùi xa, lam là tiến lại;
 * mũi tên trắng mờ là vận tốc thật của sao. Trục quỹ đạo hợp với hướng về Trái Đất một góc i (góc nghiêng).
 * Kéo để xoay, cuộn để phóng to, nhấp đúp để về góc nhìn ban đầu. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SC = 3; // đơn vị thế giới cho một bán trục lớn a của quỹ đạo tương đối
const V = THREE.Vector3;
// tọa độ quỹ đạo (X dọc đường nút, Y trên bầu trời, Z hướng ra xa người nhìn) → thế giới (x về Trái Đất, y lên)
const W = (p, s = SC) => new V(-p[2] * s, p[1] * s, p[0] * s);
const RED = 0xff7a66, BLUE = 0x7fa8ff, VIOLET = 0xc9b8ff;
const FONT = '"Be Vietnam Pro", system-ui, sans-serif';

// Nhãn chữ luôn quay về phía người xem, có nền mờ để đọc được trên mọi phông
function label(text, color, h = 0.4) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 44;
  x.font = `700 ${fs}px ${FONT}`;
  const w = Math.ceil(x.measureText(text).width) + 30;
  c.width = w; c.height = fs + 24;
  x.font = `700 ${fs}px ${FONT}`; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(6,9,16,.72)'; x.beginPath(); x.roundRect(0, 0, w, c.height, 16); x.fill();
  x.fillStyle = color; x.fillText(text, 15, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  s.scale.set((h * w) / c.height, h, 1); s.renderOrder = 10;
  return s;
}
const dispose = (root) => root.traverse((o) => {
  if (o.geometry) o.geometry.dispose();
  if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
});

export function create(host, get, opt = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'se3d b3d';
  wrap.innerHTML = `
    <div class="se3d-legend">
      <span><i style="background:#ffc861"></i>Star A</span>
      <span><i style="background:#6fd6ff"></i>Star B</span>
      <span><i style="background:#ff7a66"></i>Radial velocity: receding</span>
      <span><i style="background:#7fa8ff"></i>Radial velocity: approaching</span>
      <span><i style="background:rgba(255,255,255,.55)"></i>True velocity of the star</span>
    </div>
    <div class="b3d-cap">This is how the system looks from Earth: the two stars are so close that an ordinary telescope sees just one point of light. Only the spectrum reveals that there are two stars.</div>
    <div class="se3d-hint"><span class="b3d-how">Drag to rotate · scroll to zoom · double-click to reset<br></span><span class="b3d-note"></span></div>`;
  host.append(wrap);
  const note = wrap.querySelector('.b3d-note');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  wrap.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.minDistance = SC * 1.2; ctl.maxDistance = SC * 16;

  // ---- hai góc nhìn: chếch (thấy cả quỹ đạo lẫn hướng về Trái Đất) · từ Trái Đất ----
  // khoảng cách máy ảnh tính theo tỉ lệ khung để vừa trọn quỹ đạo và mũi tên về Trái Đất
  // hướng nhìn chếch chọn theo góc nghiêng công bố của từng hệ, để mặt quỹ đạo không bị nhìn cạnh;
  // kéo góc nghiêng giả định thì máy ảnh đứng yên, chỉ quỹ đạo nghiêng đi
  const SIDE_DIR = new V(0.2, 0.38, 0.9).normalize(), TAN = Math.tan((15 * Math.PI) / 180);
  const aimSide = (iDeg) => { const r = (iDeg * Math.PI) / 180; SIDE_DIR.set(Math.cos(r) * 0.55, Math.sin(r) * 0.55, 0.83).normalize(); };
  const VIEWS = {
    side: { pos: new V(), tgt: new V(SC * 0.45, 0, 0) },
    earth: { pos: new V(), tgt: new V(0, 0, 0) },
  };
  const frame = (aspect) => {
    const d = Math.max(1.3 / TAN, 1.5 / (TAN * aspect)) * SC;
    VIEWS.side.pos.copy(VIEWS.side.tgt).addScaledVector(SIDE_DIR, d);
    VIEWS.earth.pos.set(Math.max(0.95 / TAN, 0.95 / (TAN * aspect)) * SC, 0.001, 0);
  };
  frame(1);
  let view = 'side', tween = null, moved = false;
  const viewBtn = document.createElement('button');
  viewBtn.type = 'button'; viewBtn.className = 'se3d-btn se3d-mode';
  const paintView = () => {
    viewBtn.textContent = view === 'side' ? '👁 View from Earth' : '↺ Angled view';
    wrap.classList.toggle('b3d-earth', view === 'earth');
  };
  const go = (v, instant) => {
    view = v; moved = false; paintView();
    const T = VIEWS[v];
    if (instant) { cam.position.copy(T.pos); ctl.target.copy(T.tgt); ctl.update(); tween = null; }
    else tween = { k: 0, p0: cam.position.clone(), t0: ctl.target.clone(), T };
  };
  viewBtn.onclick = () => go(view === 'side' ? 'earth' : 'side');
  // phóng to khung 3D ra cả vùng thí nghiệm (do sim-binary.js đặt vị trí)
  const bigBtn = document.createElement('button');
  bigBtn.type = 'button'; bigBtn.className = 'se3d-btn b3d-bigbtn';
  let big = false;
  const paintBig = () => { bigBtn.textContent = big ? '⤡ Shrink' : '⤢ Enlarge'; bigBtn.setAttribute('aria-pressed', String(big)); };
  bigBtn.onclick = () => { big = !big; paintBig(); if (opt.onBig) opt.onBig(big); };
  paintBig();
  wrap.append(viewBtn, bigBtn);
  renderer.domElement.addEventListener('dblclick', () => go(view, true));
  ['pointerdown', 'wheel'].forEach((e) => renderer.domElement.addEventListener(e, () => (moved = true), { passive: true }));

  // ---- nền sao ----
  {
    const n = 1200, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new V().randomDirection().multiplyScalar(120 + Math.random() * 60); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.45, transparent: true, opacity: 0.65 })));
  }

  // ---- khối tâm ----
  {
    const d = 0.14, m = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new V(-d, 0, 0), new V(d, 0, 0), new V(0, -d, 0), new V(0, d, 0), new V(0, 0, -d), new V(0, 0, d)]), m));
  }
  const comLab = label('barycentre', '#dfe6f0', 0.28); comLab.center.set(0, 1.2); comLab.position.set(0.08, -0.05, 0); scene.add(comLab);

  // ---- hướng nhìn: từ khối tâm về Trái Đất (+x) ----
  const losLen = SC * 1.7;
  const losGroup = new THREE.Group(); scene.add(losGroup);
  {
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(-SC * 1.5, 0, 0), new V(losLen - 0.3, 0, 0)]),
      new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.16, gapSize: 0.12, transparent: true, opacity: 0.5 }));
    ln.computeLineDistances(); losGroup.add(ln);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    cone.rotation.z = -Math.PI / 2; cone.position.set(losLen - 0.17, 0, 0); losGroup.add(cone);
  }
  const earthLab = label('Earth', '#dfe6f0', 0.34); earthLab.position.set(losLen, 0.36, 0); losGroup.add(earthLab);

  // ---- phần dựng lại khi đổi hệ sao hoặc góc nghiêng: quỹ đạo, mặt phẳng quỹ đạo, trục quỹ đạo, góc i ----
  const dyn = new THREE.Group(); scene.add(dyn);
  const tilt = new THREE.Group(); scene.add(tilt); // trục quỹ đạo + cung góc i (ẩn khi nhìn từ Trái Đất)
  let key = '', sysKey = '', iLab = null, axisLab = null;
  const build = (st) => {
    dispose(dyn); dyn.clear(); dispose(tilt); tilt.clear();
    const pts = st.path();
    let R = 0;
    pts.forEach((arr, j) => {
      const vs = arr.map((p) => W(p));
      for (const v of vs) R = Math.max(R, v.length());
      dyn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(vs), new THREE.LineBasicMaterial({ color: st.tag[j], transparent: true, opacity: 0.6 })));
    });
    R *= 1.18;
    const ir = (st.i * Math.PI) / 180, n = new V(Math.cos(ir), Math.sin(ir), 0); // trục quỹ đạo (vuông góc mặt quỹ đạo)
    const disk = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ color: 0x8fa6c8, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
    disk.quaternion.setFromUnitVectors(new V(0, 0, 1), n); dyn.add(disk);
    // trục quỹ đạo
    const aL = Math.max(R * 0.95, SC * 0.9);
    const axis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(), n.clone().multiplyScalar(aL - 0.25)]),
      new THREE.LineDashedMaterial({ color: VIOLET, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.85 }));
    axis.computeLineDistances(); tilt.add(axis);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 16), new THREE.MeshBasicMaterial({ color: VIOLET }));
    tip.position.copy(n.clone().multiplyScalar(aL - 0.13)); tip.quaternion.setFromUnitVectors(new V(0, 1, 0), n); tilt.add(tip);
    axisLab = label('orbital axis', '#c9b8ff', 0.28); axisLab.position.copy(n.clone().multiplyScalar(aL + 0.3)); tilt.add(axisLab);
    // cung góc i giữa hướng về Trái Đất và trục quỹ đạo (cả hai nằm trong mặt phẳng xy)
    const rA = Math.min(aL * 0.55, SC * 0.75), arc = [];
    for (let k = 0; k <= 48; k++) { const a = (k / 48) * ir; arc.push(new V(Math.cos(a) * rA, Math.sin(a) * rA, 0)); }
    tilt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc), new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.9 })));
    iLab = label(st.txt.i, '#c9b8ff', 0.32);
    iLab.position.set(Math.cos(ir / 2) * (rA + 0.42), Math.sin(ir / 2) * (rA + 0.42), 0); tilt.add(iLab);
    stars.forEach((s, j) => { s.mesh.material.color.set(st.col[j]); s.glow.material.color.set(st.col[j]); });
  };

  // ---- hai ngôi sao ----
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const arrow = (color, op) => {
    const a = new THREE.ArrowHelper(new V(1, 0, 0), new V(), 1, color, 0.22, 0.13);
    a.line.material.transparent = a.cone.material.transparent = true;
    a.line.material.opacity = a.cone.material.opacity = op;
    scene.add(a); return a;
  };
  const stars = [0, 1].map((j) => {
    const g = new THREE.Group(); scene.add(g);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
    const tag = label('AB'[j], ['#ffc861', '#6fd6ff'][j], 0.34);
    g.add(mesh, glow, tag);
    return { g, mesh, glow, tag, vr: arrow(RED, 1), vt: arrow(0xffffff, 0.5) };
  });

  // ---- cập nhật mỗi khung hình ----
  const tmp = new V();
  const step = (dt) => {
    const st = get();
    if (st.sys !== sysKey) { sysKey = st.sys; aimSide(st.i0); frame(cam.aspect); go('side', true); }
    if (st.key !== key) { key = st.key; build(st); }
    if (note.textContent !== st.txt.note) note.textContent = st.txt.note;
    const kL = (SC * 0.95) / st.vref, earth = view === 'earth' && !tween;
    stars.forEach((s, j) => {
      const p = W(st.pos[j]), r = st.rad[j] * SC;
      s.g.position.copy(p); s.mesh.scale.setScalar(r); s.glow.scale.setScalar(Math.max(0.9, r * 5));
      s.tag.position.set(0, r + 0.28, 0); s.tag.visible = st.names;
      // vận tốc dọc hướng nhìn: vel[2] > 0 là lùi xa (về phía −x)
      const vz = st.vel[j][2], dir = vz > 0 ? -1 : 1, Lr = Math.abs(vz) * kL;
      s.vr.visible = st.arrows && Lr > 0.06 && !earth;
      if (s.vr.visible) {
        s.vr.position.set(p.x + dir * r, p.y, p.z); s.vr.setDirection(tmp.set(dir, 0, 0));
        s.vr.setLength(Lr, Math.min(0.24, Lr * 0.45), 0.13); s.vr.setColor(vz > 0 ? RED : BLUE);
      }
      const wv = W(st.vel[j], 1), Lt = wv.length() * kL;
      s.vt.visible = st.arrows && Lt > 0.06;
      if (s.vt.visible) { wv.normalize(); s.vt.position.copy(p).addScaledVector(wv, r); s.vt.setDirection(wv); s.vt.setLength(Lt, Math.min(0.2, Lt * 0.4), 0.1); }
    });
    losGroup.visible = tilt.visible = !earth;
    earthLab.visible = comLab.visible = st.names && !earth;
    if (axisLab) axisLab.visible = iLab.visible = st.names;
    if (tween) {
      tween.k = Math.min(1, tween.k + dt / 0.7);
      const e = tween.k < 0.5 ? 2 * tween.k * tween.k : 1 - (-2 * tween.k + 2) ** 2 / 2;
      cam.position.lerpVectors(tween.p0, tween.T.pos, e); ctl.target.lerpVectors(tween.t0, tween.T.tgt, e);
      if (tween.k >= 1) tween = null;
    }
  };

  const fit = () => {
    const r = wrap.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    frame(cam.aspect);
    if (!moved && !tween) go(view, true); // người xem chưa tự xoay thì đặt lại cho vừa khung mới
    wrap.classList.toggle('b3d-small', r.width < 460 || r.height < 340);
    wrap.classList.toggle('b3d-tiny', r.height < 200); // khung rất thấp: bỏ dòng chú thích để khỏi đè lên hai sao

  };
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  let running = false, raf = 0, last = performance.now();
  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt); ctl.update(); renderer.render(scene, cam);
    raf = requestAnimationFrame(loop);
  };
  go('side', true);
  const show = (on) => {
    wrap.hidden = !on; cancelAnimationFrame(raf); running = on;
    if (on) { fit(); last = performance.now(); raf = requestAnimationFrame(loop); }
  };
  const place = (r) => { Object.assign(wrap.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); fit(); };
  const destroy = () => { show(false); ro.disconnect(); ctl.dispose(); dispose(scene); renderer.dispose(); wrap.remove(); };
  const setBig = (b) => { big = b; paintBig(); };
  return { show, place, destroy, setBig, el: wrap };
}
