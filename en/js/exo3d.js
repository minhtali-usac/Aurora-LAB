// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Ngoại hành tinh trong không gian 3D (tải khi vào chế độ “Săn ngoại hành tinh” của thí nghiệm Đọc phổ sao).
 * Góc quỹ đạo θ lấy từ sim-exo.js: θ = 0 là lúc hành tinh ở giữa sao và Trái Đất. Quỹ đạo coi là tròn.
 * Trục x hướng về Trái Đất, trục y hướng lên. Trục quỹ đạo hợp với hướng về Trái Đất một góc i (góc nghiêng).
 * Sao và hành tinh cùng quay quanh khối tâm; vòng quay của sao rất nhỏ nên được phóng đại.
 * Mũi tên đỏ/lam: thành phần vận tốc của sao dọc hướng nhìn (lùi xa/tiến lại), phần duy nhất quang phổ đo được;
 * mũi tên trắng mờ: vận tốc thật của sao. Sao có tối rìa (cùng hệ số với đường cong ánh sáng trong sim-exo.js).
 * Kéo để xoay, cuộn để phóng to, nhấp đúp để về góc nhìn ban đầu. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const SC = 3; // đơn vị thế giới cho bán kính quỹ đạo của hành tinh
const V = THREE.Vector3;
const RED = 0xff7a66, BLUE = 0x7fa8ff, VIOLET = 0xc9b8ff;
const FONT = '"Be Vietnam Pro", system-ui, sans-serif';

// Nhãn chữ cỡ cố định trên màn hình (px: chiều cao tính bằng điểm ảnh), đặt phía trên điểm neo
const LABS = new Set();
function label(text, color, px = 17) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 44;
  x.font = `700 ${fs}px ${FONT}`;
  const w = Math.ceil(x.measureText(text).width) + 30;
  c.width = w; c.height = fs + 24;
  x.font = `700 ${fs}px ${FONT}`; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(6,9,16,.72)'; x.beginPath(); x.roundRect(0, 0, w, c.height, 16); x.fill();
  x.fillStyle = color; x.fillText(text, 15, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false }));
  s.userData.px = px; s.userData.ar = w / c.height; s.center.set(0.5, -0.25); s.renderOrder = 10;
  LABS.add(s); sizeLab(s);
  return s;
}
let pxK = 0.001; // đổi điểm ảnh ra cỡ sprite: 2·tan(fov/2) / chiều cao khung
const sizeLab = (s) => { const h = s.userData.px * pxK; s.scale.set(h * s.userData.ar, h, 1); };
const dispose = (root) => root.traverse((o) => {
  LABS.delete(o);
  if (o.geometry) o.geometry.dispose();
  if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
});
const texOf = (draw, n = 128) => {
  const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export function create(host, get, opt = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'se3d b3d';
  wrap.innerHTML = `
    <div class="se3d-legend">
      <span><i class="x3d-star"></i>Host star</span>
      <span><i style="background:#9fb3c8"></i>Planet</span>
      <span><i style="background:#ff7a66"></i>Radial velocity: receding</span>
      <span><i style="background:#7fa8ff"></i>Radial velocity: approaching</span>
      <span><i style="background:rgba(255,255,255,.55)"></i>True velocity of the star</span>
    </div>
    <div class="b3d-cap"></div>
    <div class="se3d-hint"><span class="b3d-how">Drag to rotate · scroll to zoom · double-click to reset<br></span><span class="b3d-note"></span></div>`;
  host.append(wrap);
  const note = wrap.querySelector('.b3d-note'), cap = wrap.querySelector('.b3d-cap'), legStar = wrap.querySelector('.x3d-star');

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  wrap.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 900);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.minDistance = SC * 0.5; ctl.maxDistance = SC * 60;

  // ---- hai góc nhìn: chếch · từ Trái Đất ----
  // Trái Đất ở rất xa nên nhìn từ Trái Đất gần như không có phối cảnh: máy ảnh lùi thật xa và thu hẹp góc nhìn,
  // để hành tinh ở phía trước sao không trông to hơn hay lệch hơn thực tế
  const SIDE_DIR = new V(), TAN = Math.tan((15 * Math.PI) / 180);
  const aimSide = (iDeg) => { const r = (iDeg * Math.PI) / 180; SIDE_DIR.set(Math.cos(r) * 0.55, Math.sin(r) * 0.55, 0.83).normalize(); };
  aimSide(60);
  const FAR = SC * 50;
  const VIEWS = { side: { pos: new V(), tgt: new V(SC * 0.3, 0, 0), fov: 30 }, earth: { pos: new V(FAR, 0.001, 0), tgt: new V(0, 0, 0), fov: 2 } };
  const frame = (aspect) => {
    const d = Math.max(1.25 / TAN, 1.45 / (TAN * aspect)) * SC;
    VIEWS.side.pos.copy(VIEWS.side.tgt).addScaledVector(SIDE_DIR, d);
    VIEWS.earth.fov = (2 * Math.atan(Math.max(0.55, 1.1 / aspect) * SC / FAR) * 180) / Math.PI;
  };
  const setFov = (f) => { cam.fov = f; cam.updateProjectionMatrix(); pxK = (2 * Math.tan((f * Math.PI) / 360)) / Math.max(1, hPx); LABS.forEach(sizeLab); };
  let hPx = 1;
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
    if (instant) { cam.position.copy(T.pos); ctl.target.copy(T.tgt); setFov(T.fov); ctl.update(); tween = null; }
    else tween = { k: 0, p0: cam.position.clone(), t0: ctl.target.clone(), f0: cam.fov, T };
  };
  viewBtn.onclick = () => go(view === 'side' ? 'earth' : 'side');
  const bigBtn = document.createElement('button');
  bigBtn.type = 'button'; bigBtn.className = 'se3d-btn b3d-bigbtn';
  let big = false;
  const paintBig = () => { bigBtn.textContent = big ? '⤡ Shrink' : '⤢ Enlarge'; bigBtn.setAttribute('aria-pressed', String(big)); };
  bigBtn.onclick = () => { big = !big; paintBig(); if (opt.onBig) opt.onBig(big); };
  paintBig();
  // độ sáng của sao đo từ Trái Đất, ghi dưới lời chú thích khi nhìn từ Trái Đất
  const flux = document.createElement('b'); flux.className = 'x3d-flux';
  wrap.append(viewBtn, bigBtn);
  renderer.domElement.addEventListener('dblclick', () => go(view, true));
  ['pointerdown', 'wheel'].forEach((e) => renderer.domElement.addEventListener(e, () => (moved = true), { passive: true }));

  // ---- nền sao (đi theo máy ảnh, vì máy ảnh có lúc lùi rất xa) ----
  const sky = new THREE.Group(); scene.add(sky);
  {
    const n = 1200, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new V().randomDirection().multiplyScalar(120 + Math.random() * 60); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.65 })));
  }

  // ---- khối tâm ----
  const com = new THREE.Group(); scene.add(com);
  {
    const d = 0.1, m = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 });
    com.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new V(-d, 0, 0), new V(d, 0, 0), new V(0, -d, 0), new V(0, d, 0), new V(0, 0, -d), new V(0, 0, d)]), m));
  }

  // ---- hướng nhìn: từ khối tâm về Trái Đất (+x) ----
  const losLen = SC * 1.55;
  const losGroup = new THREE.Group(); scene.add(losGroup);
  {
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(-SC * 1.3, 0, 0), new V(losLen - 0.3, 0, 0)]),
      new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.16, gapSize: 0.12, transparent: true, opacity: 0.5 }));
    ln.computeLineDistances(); losGroup.add(ln);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }));
    cone.rotation.z = -Math.PI / 2; cone.position.set(losLen - 0.17, 0, 0); losGroup.add(cone);
  }
  const earthLab = label('Earth', '#dfe6f0'); earthLab.position.set(losLen, 0.1, 0); losGroup.add(earthLab);

  // ---- sao chủ: hình cầu có tối rìa I(μ) = 1 − u₁(1 − μ) − u₂(1 − μ)² ----
  const starMat = new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(0xffffff) }, u1: { value: 0.3 }, u2: { value: 0.2 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 col; uniform float u1; uniform float u2; varying vec3 vN; varying vec3 vV;
      void main() { float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0); float q = 1.0 - mu;
        gl_FragColor = vec4(col * (1.0 - u1 * q - u2 * q * q), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const star = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), starMat);
  const glowTex = texOf((x, n) => {
    const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, n, n);
  });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
  const starG = new THREE.Group(); starG.add(star, glow); scene.add(starG);
  // ánh sáng của sao chiếu lên hành tinh (thấy pha sáng tối của hành tinh)
  const light = new THREE.PointLight(0xffffff, 3, 0, 0); starG.add(light);
  scene.add(new THREE.AmbientLight(0xffffff, 0.06));

  // ---- hành tinh ----
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshLambertMaterial({ color: 0x9fb3c8 }));
  // vòng đánh dấu cỡ cố định trên màn hình, để hành tinh nhỏ theo tỉ lệ thật vẫn dễ thấy
  const ring = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texOf((x, n) => { x.strokeStyle = 'rgba(207,224,240,.85)'; x.lineWidth = n * 0.06; x.beginPath(); x.arc(n / 2, n / 2, n * 0.42, 0, Math.PI * 2); x.stroke(); }, 64),
    transparent: true, depthWrite: false, depthTest: false, sizeAttenuation: false,
  }));
  ring.userData.px = 20; ring.userData.ar = 1; LABS.add(ring);
  const planetG = new THREE.Group(); planetG.add(planet, ring); scene.add(planetG);

  const arrow = (color, op) => {
    const a = new THREE.ArrowHelper(new V(1, 0, 0), new V(), 1, color, 0.22, 0.13);
    a.line.material.transparent = a.cone.material.transparent = true;
    a.line.material.opacity = a.cone.material.opacity = op;
    scene.add(a); return a;
  };
  const vr = arrow(RED, 1), vt = arrow(0xffffff, 0.5);

  // ---- phần dựng lại khi đổi hệ: quỹ đạo, mặt phẳng quỹ đạo, trục quỹ đạo, góc i, nhãn ----
  const dyn = new THREE.Group(); scene.add(dyn);
  const tilt = new THREE.Group(); scene.add(tilt);
  const e1 = new V(), e2 = new V(0, 0, 1);
  let sysKey = '', rs = 0.3, rp = 0.05, wob = 0.15, iLab = null, axisLab = null, sLab = null, pLab = null;
  const ringPts = (r, n = 128) => { const a = []; for (let k = 0; k <= n; k++) { const t = (k / n) * Math.PI * 2; a.push(e1.clone().multiplyScalar(Math.cos(t) * r).addScaledVector(e2, Math.sin(t) * r)); } return a; };
  const build = (st) => {
    dispose(dyn); dyn.clear(); dispose(tilt); tilt.clear();
    const ir = (st.i * Math.PI) / 180, n = new V(Math.cos(ir), Math.sin(ir), 0);
    e1.set(Math.sin(ir), -Math.cos(ir), 0);
    rs = st.rs * SC; rp = st.rp * SC; wob = st.wob * SC;
    star.scale.setScalar(rs); glow.scale.setScalar(rs * 6);
    planet.scale.setScalar(rp);
    starMat.uniforms.col.value.set(st.col); starMat.uniforms.u1.value = st.ld[0]; starMat.uniforms.u2.value = st.ld[1];
    light.color.set(st.col);
    legStar.style.background = st.col;
    // quỹ đạo hành tinh, quỹ đạo nhỏ của sao (nét đứt), mặt phẳng quỹ đạo
    dyn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts(SC)), new THREE.LineBasicMaterial({ color: 0xcfe0f0, transparent: true, opacity: 0.4 })));
    const so = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts(wob, 64)), new THREE.LineDashedMaterial({ color: 0xffd696, dashSize: 0.05, gapSize: 0.05, transparent: true, opacity: 0.6 }));
    so.computeLineDistances(); dyn.add(so);
    const disk = new THREE.Mesh(new THREE.CircleGeometry(SC * 1.12, 96), new THREE.MeshBasicMaterial({ color: 0x8fa6c8, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }));
    disk.quaternion.setFromUnitVectors(new V(0, 0, 1), n); dyn.add(disk);
    // trục quỹ đạo và cung góc i
    const aL = SC * 0.95;
    const axis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(), n.clone().multiplyScalar(aL - 0.25)]),
      new THREE.LineDashedMaterial({ color: VIOLET, dashSize: 0.12, gapSize: 0.1, transparent: true, opacity: 0.85 }));
    axis.computeLineDistances(); tilt.add(axis);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 16), new THREE.MeshBasicMaterial({ color: VIOLET }));
    tip.position.copy(n.clone().multiplyScalar(aL - 0.13)); tip.quaternion.setFromUnitVectors(new V(0, 1, 0), n); tilt.add(tip);
    axisLab = label('orbital axis', '#c9b8ff', 15); axisLab.position.copy(n.clone().multiplyScalar(aL + 0.3)); tilt.add(axisLab);
    const rA = SC * 0.6, arc = [];
    for (let k = 0; k <= 48; k++) { const a = (k / 48) * ir; arc.push(new V(Math.cos(a) * rA, Math.sin(a) * rA, 0)); }
    tilt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arc), new THREE.LineBasicMaterial({ color: VIOLET, transparent: true, opacity: 0.9 })));
    iLab = label(st.txt.i, '#c9b8ff', 16); iLab.center.set(0, 0.5);
    iLab.position.set(Math.cos(ir / 2) * (rA + 0.12), Math.sin(ir / 2) * (rA + 0.12), 0); tilt.add(iLab);
    // nhãn tên
    if (sLab) { dispose(sLab); sLab.removeFromParent(); }
    if (pLab) { dispose(pLab); pLab.removeFromParent(); }
    sLab = label(st.txt.star, '#ffe2b0'); starG.add(sLab);
    pLab = label(st.txt.planet, '#cfe0f0', 16); planetG.add(pLab);
    cap.textContent = st.txt.cap; cap.append(flux);
  };

  // ---- cập nhật mỗi khung hình ----
  const P = new V(), Sv = new V(), tmp = new V();
  const step = (dt) => {
    const st = get();
    if (st.sys !== sysKey) { sysKey = st.sys; aimSide(st.i); frame(cam.aspect); build(st); go(view, true); }
    if (note.textContent !== st.txt.note) note.textContent = st.txt.note;
    const earth = view === 'earth' && !tween, th = st.th, c = Math.cos(th), s = Math.sin(th);
    // hành tinh ở (cos θ e₁ + sin θ e₂)·a; sao ở phía đối diện, cách khối tâm một khoảng nhỏ (phóng đại)
    P.copy(e1).multiplyScalar(c * SC).addScaledVector(e2, s * SC);
    Sv.copy(P).multiplyScalar(-wob / SC);
    planetG.position.copy(P); starG.position.copy(Sv);
    sLab.position.set(0, rs, 0); pLab.position.set(0, rp, 0);
    pLab.center.y = earth ? -0.25 : -0.75; // tránh vòng đánh dấu
    sLab.visible = st.names && !earth && !tiny; pLab.visible = st.names && !earth;
    ring.visible = !earth;
    // vận tốc của sao: v ∝ (sin θ e₁ − cos θ e₂); thành phần x > 0 là tiến về Trái Đất
    tmp.copy(e1).multiplyScalar(s).addScaledVector(e2, -c);
    const Lmax = SC * 0.32, vx = tmp.x;
    const Lr = Math.abs(vx) * Lmax, dir = vx > 0 ? 1 : -1;
    vr.visible = Lr > 0.05 && !earth;
    if (vr.visible) {
      vr.position.set(Sv.x + dir * rs, Sv.y, Sv.z); vr.setDirection(new V(dir, 0, 0));
      vr.setLength(Lr, Math.min(0.2, Lr * 0.45), 0.12); vr.setColor(vx > 0 ? BLUE : RED);
    }
    vt.visible = !earth;
    if (vt.visible) { vt.position.copy(Sv).addScaledVector(tmp, rs); vt.setDirection(tmp); vt.setLength(Lmax, 0.18, 0.1); }
    losGroup.visible = tilt.visible = com.visible = !earth;
    glow.material.opacity = earth ? 0.25 : 0.55; // nhìn từ Trái Đất: bớt quầng sáng cho rõ mép đĩa sao
    earthLab.visible = st.names && !earth;
    if (axisLab) axisLab.visible = iLab.visible = st.names && !tiny; // khung rất thấp: bớt nhãn cho khỏi chồng nhau
    if (earth && flux.textContent !== st.txt.flux) flux.textContent = st.txt.flux;
    if (tween) {
      tween.k = Math.min(1, tween.k + dt / 0.7);
      const e = tween.k < 0.5 ? 2 * tween.k * tween.k : 1 - (-2 * tween.k + 2) ** 2 / 2;
      cam.position.lerpVectors(tween.p0, tween.T.pos, e); ctl.target.lerpVectors(tween.t0, tween.T.tgt, e);
      setFov(Math.exp(Math.log(tween.f0) + (Math.log(tween.T.fov) - Math.log(tween.f0)) * e));
      if (tween.k >= 1) tween = null;
    }
  };

  const fit = () => {
    const r = wrap.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; hPx = r.height; setFov(cam.fov);
    frame(cam.aspect);
    if (!moved && !tween) go(view, true);
    wrap.classList.toggle('b3d-small', r.width < 460 || r.height < 340);
    tiny = r.height < 200; wrap.classList.toggle('b3d-tiny', tiny);
  };
  let tiny = false;
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  let running = false, raf = 0, last = performance.now();
  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt); ctl.update(); sky.position.copy(cam.position); renderer.render(scene, cam);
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
