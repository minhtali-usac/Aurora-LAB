// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Thiên hà 3D cho chế độ Đường cong quay (three.js, tải khi cần)
 * Dữ liệu thật (tools/build-rot-maps.py dựng lại mặt đĩa từ ảnh gốc theo góc nghiêng và phương trục dài):
 *   - khí hydrogen và trường vận tốc: khảo sát THINGS, kính vô tuyến VLA (Walter và cs., 2008), bản đồ moment 0 và moment 1;
 *   - ánh sáng sao: ảnh SDSS hoặc Legacy Surveys.
 * NGC 6503 không có trong THINGS: khí của nó là mô hình tròn đều dựa vào đường cong khí của SPARC.
 * Mỗi hạt chuyển động tròn với vận tốc V(R) đo được; độ sáng và màu của hạt lấy từ bản đồ tại nơi nó đi qua,
 * nên hình ảnh giữ đúng như quan sát còn vật chất thì chảy qua các nhánh xoắn.
 * Minh họa: độ dày đĩa (dày hơn thật để thấy khối), khối cầu sao ở tâm, quầng sao thưa, kích thước hạt, tốc độ thời gian và quầng vật chất tối (mật độ theo mô hình đang chọn). */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const V = THREE.Vector3, TAU = Math.PI * 2;
const NV = 64; // số mẫu của bảng V(R)
const MYR = 1.02271e-3; // 1 km/s = 1,02271·10⁻³ kpc mỗi triệu năm

// Đĩa nằm trong mặt phẳng xz của nhóm: x dọc trục dài (phía lùi xa), −z là phía xa khi nhìn từ Trái Đất. Đơn vị: bán kính Rmax = 1.
// seed: bán kính (0–1), góc đầu, số ngẫu nhiên. Nhìn từ phía Trái Đất, đĩa quay ngược chiều kim đồng hồ.
const DISK_VS = /* glsl */`
  attribute vec3 seed;
  attribute float hz;
  uniform float uT, uRm, uHalf, uV0, uPx, uSize, uSinI, uKind, uThick, uCol, uHasV, uVmax;
  uniform float uV[${NV}];
  uniform sampler2D uMap;
  uniform vec3 uTint;
  varying vec3 vC; varying float vA;
  float vAt(float r) { float x = clamp(r, 0.0, 1.0) * ${NV - 1}.0; int i = int(floor(x)); int j = i < ${NV - 1} ? i + 1 : i; return mix(uV[i], uV[j], fract(x)); }
  void main() {
    float r = seed.x, v = vAt(r);
    float th = seed.y + v / max(r * uRm, 0.02 * uRm) * uT;
    vec2 p = vec2(cos(th), sin(th)) * r;
    vec2 uv = p * uRm / uHalf * 0.5 + 0.5;
    vec3 c; float a;
    float vl = v * cos(th) * uSinI;
    if (uKind < 0.5) { c = texture2D(uMap, uv).rgb; a = max(c.r, max(c.g, c.b)); c = c / max(a, 0.02); a = pow(a, 1.6); }
    else {
      a = texture2D(uMap, vec2(uv.x * 0.5, uv.y)).r; c = uTint;
      if (uHasV > 0.5) vl = (texture2D(uMap, vec2(0.5 + clamp(uv.x, 0.004, 0.996) * 0.5, uv.y)).r * 2.0 - 1.0) * uV0;
    }
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) a = 0.0;
    float d = clamp(vl / uVmax, -1.0, 1.0), s = pow(abs(d), 0.7);
    vec3 dop = d > 0.0 ? mix(vec3(1.0, 0.94, 0.9), vec3(1.0, 0.16, 0.08), s) : mix(vec3(0.92, 0.95, 1.0), vec3(0.12, 0.36, 1.0), s);
    c = mix(c, dop, uCol);
    vC = c; vA = a;
    float bulge = uKind < 0.5 ? 1.0 + 2.2 * exp(-r * uRm / uHalf * 9.0) : 1.0 + 1.5 * r;
    vec4 mv = modelViewMatrix * vec4(p.x, hz * uThick * bulge, -p.y, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = a < 0.015 ? 0.0 : clamp(uSize * uPx / -mv.z * (0.7 + 0.6 * seed.z), 1.0, 26.0);
  }`;
const DISK_FS = /* glsl */`
  uniform float uA; varying vec3 vC; varying float vA;
  void main() { vec2 q = gl_PointCoord - 0.5; float k = exp(-dot(q, q) * 14.0) - 0.03; if (k < 0.01) discard; gl_FragColor = vec4(vC, k * vA * uA); }`;

// Lớp ảnh phẳng nằm giữa đĩa: giữ chi tiết của bản đồ quan sát, còn các hạt cho chiều dày và chuyển động
const FLAT_VS = 'varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FLAT_FS = /* glsl */`
  uniform sampler2D uMap; uniform float uKind, uCol, uHasV, uV0, uVmax, uSinI, uA, uRm, uHalf; uniform float uV[${NV}]; uniform vec3 uTint; varying vec2 vP;
  void main() {
    vec2 uv = vP * 0.5 + 0.5; float R = length(vP) * uHalf; if (R > uRm) discard;
    float x = R / uRm * ${NV - 1}.0, v = 0.0; for (int i = 0; i < ${NV - 1}; i++) { if (x >= float(i) && x < float(i + 1)) v = mix(uV[i], uV[i + 1], x - float(i)); }
    float vl = v * vP.x / max(length(vP), 0.001) * uSinI, a; vec3 c;
    if (uKind < 0.5) { c = texture2D(uMap, uv).rgb; a = max(c.r, max(c.g, c.b)); c *= pow(a, 0.7); a *= pow(a, 0.7); }
    else { a = texture2D(uMap, vec2(uv.x * 0.5, uv.y)).r; c = uTint * a; if (uHasV > 0.5) vl = (texture2D(uMap, vec2(0.5 + clamp(uv.x, 0.004, 0.996) * 0.5, uv.y)).r * 2.0 - 1.0) * uV0; }
    float d = clamp(vl / uVmax, -1.0, 1.0), s = pow(abs(d), 0.7);
    vec3 dop = d > 0.0 ? mix(vec3(1.0, 0.94, 0.9), vec3(1.0, 0.16, 0.08), s) : mix(vec3(0.92, 0.95, 1.0), vec3(0.12, 0.36, 1.0), s);
    gl_FragColor = vec4(mix(c, dop * a, uCol) * uA, 1.0);
  }`;

const label = (text, color, px = 13) => {
  const k = 3, cv = document.createElement('canvas'), c = cv.getContext('2d'), F = `600 ${px * k}px "Be Vietnam Pro", system-ui, sans-serif`;
  c.font = F; cv.width = Math.ceil(c.measureText(text).width + 14 * k); cv.height = Math.ceil(px * 1.9 * k);
  c.font = F; c.fillStyle = 'rgba(4,7,14,.66)'; c.beginPath(); c.roundRect(0, 0, cv.width, cv.height, 6 * k); c.fill();
  c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cv.width / 2, cv.height / 2);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false }));
  s.userData = { w: cv.width / k, h: cv.height / k }; s.renderOrder = 9; return s;
};
const free = (o) => o.traverse((x) => { if (x.geometry) x.geometry.dispose(); if (x.material) { if (x.material.map) x.material.map.dispose(); x.material.dispose(); } });

export function create(host, get, opt = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'se3d b3d r3d';
  wrap.innerHTML = `
    <div class="se3d-legend r3d-legend">
      <span class="r3d-dop"><i style="background:#3f6dff"></i>Approaching</span>
      <span class="r3d-dop"><i style="background:#ff4a30"></i>Receding</span>
      <span class="r3d-real"><i style="background:#ffe0a8"></i>Stars</span>
      <span class="r3d-real"><i style="background:#58a8ff"></i>Hydrogen gas</span>
      <span class="r3d-dm"><i style="background:#a98bff"></i>Dark matter halo</span>
    </div>
    <div class="se3d-hint"><span class="b3d-how">Drag to rotate · scroll to zoom · double-click to reset<br></span><span class="b3d-note"></span></div>`;
  host.append(wrap);
  const note = wrap.querySelector('.b3d-note');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // màu lấy thẳng từ ảnh, không đổi không gian màu
  wrap.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0.012, 0.018, 0.035);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.02, 200);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.enablePan = false; ctl.minDistance = 0.6; ctl.maxDistance = 16;

  const btn = (cls, fn, txt) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'se3d-btn ' + cls; b.onclick = fn; if (txt) b.textContent = txt; return b; };
  let big = false, view = 'earth', moved = false, tween = null;
  const bigBtn = btn('b3d-bigbtn', () => { big = !big; paintBig(); if (opt.onBig) opt.onBig(big); });
  const paintBig = () => { bigBtn.textContent = big ? '⤡ Shrink' : '⤢ Enlarge'; bigBtn.setAttribute('aria-pressed', String(big)); };
  paintBig();
  const views = document.createElement('div'); views.className = 'r3d-views';
  const VB = {};
  for (const [id, t] of [['persp', 'Perspective'], ['earth', 'From Earth'], ['face', 'Face-on'], ['edge', 'Edge-on']]) { VB[id] = btn('', () => go(id), t); views.append(VB[id]); }
  wrap.append(bigBtn, views);

  // ---- nền sao ----
  const sky = new THREE.Group(); scene.add(sky);
  {
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new V().randomDirection().multiplyScalar(80 + Math.random() * 40); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sky.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: false, transparent: true, opacity: 0.4 })));
  }

  // ---- đĩa sao và khí ----
  const mkDisk = (n, kind) => {
    const seed = new Float32Array(n * 3), hz = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      seed.set([Math.sqrt(Math.random()), Math.random() * TAU, Math.random()], i * 3);
      const u = Math.random() * 1.98 - 0.99; hz[i] = Math.atanh(u) * 0.5; // phân bố sech² theo chiều dày
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); // vị trí thật tính trong shader
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 3)); g.setAttribute('hz', new THREE.BufferAttribute(hz, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: DISK_VS, fragmentShader: DISK_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: {
        uT: { value: 0 }, uRm: { value: 1 }, uHalf: { value: 1 }, uV0: { value: 200 }, uPx: { value: 500 }, uSize: { value: kind ? 0.016 : 0.012 }, uSinI: { value: 1 },
        uKind: { value: kind }, uThick: { value: kind ? 0.07 : 0.1 }, uCol: { value: 0 }, uHasV: { value: 0 }, uVmax: { value: 150 }, uV: { value: new Float32Array(NV) },
        uMap: { value: null }, uTint: { value: new THREE.Color(0.32, 0.62, 1.0) }, uA: { value: 0.5 },
      },
    });
    const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: FLAT_VS, fragmentShader: FLAT_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { ...m.uniforms, uA: { value: 0.6 } },
    }));
    f.rotation.x = -Math.PI / 2; scene.add(f); p.userData = { n, flat: f };
    return p;
  };
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const gas = mkDisk(small ? 45000 : 110000, 1), star = mkDisk(small ? 40000 : 90000, 0);

  // ---- khối cầu sao ở tâm và quầng sao thưa (minh họa) ----
  const ball = (n, size, make) => {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const [p, c] = make(); pos.set([p.x, p.y, p.z], i * 3); col.set(c, i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: soft, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    p.frustumCulled = false; scene.add(p); return p;
  };
  const soft = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(cv);
  })();
  const bulge = ball(small ? 11000 : 26000, 0.02, () => {
    const r = Math.min(1, -Math.log(Math.random() * Math.random() + 1e-6) * 0.2), v = new V().randomDirection().multiplyScalar(r), w = 0.5 + 0.5 * Math.random();
    v.y *= 0.8; return [v, [w, w * (0.86 - 0.12 * r), w * (0.62 - 0.2 * r)]];
  });
  const sphere = ball(small ? 3000 : 8000, 0.017, () => {
    const r = 0.1 * (9 ** Math.random()), v = new V().randomDirection().multiplyScalar(r), w = 0.35 + 0.65 * Math.random() ** 3;
    v.y *= 0.85; return [v, [w, w * 0.88, w * 0.72]];
  });

  // ---- quầng vật chất tối: ρ ∝ 1/(r² + Rc²), hạt rải đều theo thể tích, độ sáng theo mật độ ----
  const NH = small ? 5000 : 12000, hSeed = new Float32Array(NH * 3), hPos = new Float32Array(NH * 3), hDir = [];
  for (let i = 0; i < NH; i++) { const v = new V().randomDirection(); hDir.push(v); hSeed[i] = Math.random(); }
  const hGeo = new THREE.BufferGeometry(); hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
  const dot = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const c = cv.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(cv);
  })();
  const halo = new THREE.Points(hGeo, new THREE.PointsMaterial({ color: 0xa98bff, map: dot, size: 0.03, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.frustumCulled = false; scene.add(halo);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: 0x7a5cff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.setScalar(3.4); scene.add(glow);
  const RH = 1.5; let hKey = '';
  // khối lượng trong bán kính r của quầng giả đẳng nhiệt ∝ r − Rc·arctan(r/Rc): lấy mẫu ngược để số hạt tỉ lệ với khối lượng
  const layHalo = (rc) => {
    const M = (r) => r - rc * Math.atan(r / rc), tot = M(RH);
    for (let i = 0; i < NH; i++) {
      let a = 0, b = RH; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (M(m) / tot < hSeed[i]) a = m; else b = m; }
      hPos[i * 3] = hDir[i].x * a; hPos[i * 3 + 1] = hDir[i].y * a; hPos[i * 3 + 2] = hDir[i].z * a;
    }
    hGeo.attributes.position.needsUpdate = true;
  };

  // ---- khe đo, vòng tỉ lệ, trục nhìn ----
  const guide = new THREE.Group(); scene.add(guide);
  const line = (pts, color, op) => new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false }));
  const ring = (r, color, op) => line(Array.from({ length: 129 }, (_, k) => new V(Math.cos((k / 128) * TAU) * r, 0, Math.sin((k / 128) * TAU) * r)), color, op);
  const mk = [-1, 1].map((s) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.006, 10, 40), new THREE.MeshBasicMaterial({ color: s < 0 ? 0x8fb0ff : 0xff8a7a, depthTest: false, transparent: true }));
    m.renderOrder = 8; scene.add(m); return m;
  });
  let orbit = null, labs = [];

  // ---- nạp một thiên hà ----
  const TX = new Map(), loader = new THREE.TextureLoader();
  const tex = (url) => {
    if (!TX.has(url)) { const t = loader.load(url); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; TX.set(url, t); }
    return TX.get(url);
  };
  const modelGas = (G) => { // khí tròn đều của NGC 6503, suy ra từ dạng mật độ giảm dần theo hàm mũ
    const n = 128, d = new Uint8Array(n * 2 * n * 4);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const r = Math.hypot(i / n * 2 - 1, j / n * 2 - 1), v = r < 1 ? 255 * 0.8 * Math.exp(-r * 1.9) * Math.min(1, (1 - r) / 0.12) : 0, k = (j * n * 2 + i) * 4;
      d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255;
    }
    const t = new THREE.DataTexture(d, n * 2, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  };
  let id = '', G = null, inc = 1, T = 0;
  const vis = { gas: null, star: null };
  const load = (g) => {
    id = g.id; G = g; inc = (g.inc * Math.PI) / 180; T = 0; hKey = '';
    const tab = new Float32Array(NV), P = g.rc, vm = Math.max(...P.map((p) => p[1]));
    for (let i = 0; i < NV; i++) {
      const R = (i / (NV - 1)) * g.Rm; let k = P.findIndex((p) => p[0] >= R); if (k < 0) k = P.length - 1;
      tab[i] = k === 0 ? (P[0][1] * R) / P[0][0] : P[k - 1][1] + ((P[k][1] - P[k - 1][1]) * (R - P[k - 1][0])) / (P[k][0] - P[k - 1][0]);
    }
    if (vis.model) { vis.model.dispose(); vis.model = null; }
    for (const [o, half, map] of [[gas, g.hi || g.Rm, g.hi ? tex(g.hiUrl) : (vis.model = modelGas(g))], [star, g.st, tex(g.stUrl)]]) {
      const u = o.material.uniforms;
      u.uV.value = tab; u.uHalf.value = half; u.uMap.value = map; u.uSinI.value = Math.sin(inc); u.uVmax.value = vm * 0.9; u.uV0.value = g.v0 || 200; u.uHasV.value = g.hi ? 1 : 0;
    }
    gas.material.uniforms.uRm.value = g.Rm;
    // sao chỉ có trong phần ảnh quang học: rải hạt trong đúng vùng đó
    gas.userData.flat.scale.setScalar((g.hi || g.Rm) / g.Rm); star.userData.flat.scale.setScalar(g.st / g.Rm);
    const S = star.material.uniforms, Rs = Math.min(g.st, g.Rm); S.uRm.value = Rs; star.scale.setScalar(Rs / g.Rm);
    const ts = new Float32Array(NV); for (let i = 0; i < NV; i++) { const x = ((i / (NV - 1)) * Rs / g.Rm) * (NV - 1), a = Math.floor(x), b = Math.min(NV - 1, a + 1); ts[i] = tab[a] + (tab[b] - tab[a]) * (x - a); }
    S.uThick.value = 0.11 / Math.sqrt(Rs / g.Rm); bulge.scale.setScalar(Math.min(0.62, (3.4 * g.Rd) / g.Rm + 0.26) * (g.bulge ** 0.33)); sphere.scale.setScalar(0.95);
    S.uV.value = ts; S.uSize.value = 0.0065 * (1 + Rs / g.Rm); star.userData.r = Rs / g.Rm;
    free(guide); guide.clear(); labs = [];
    let L = 1; for (const v of [1, 2, 5, 10, 20]) if (v <= g.Rm * 0.62) L = v;
    const ring1 = ring(L / g.Rm, 0xa0b4d2, 0.35), la = label(`${L} kpc`, 'rgba(205,218,238,.95)', 11); la.position.set((0.71 * L) / g.Rm, 0, (0.71 * L) / g.Rm); la.center.set(0, 1);
    const rs = ring((3.89 * g.Rd) / g.Rm, 0xffd696, 0.4);
    const eye = line([new V(), new V(0, Math.cos(inc), Math.sin(inc)).multiplyScalar(1.15)], 0x9ff0d0, 0.5), le = label('towards Earth', '#9ff0d0', 11); le.position.copy(new V(0, Math.cos(inc), Math.sin(inc)).multiplyScalar(1.2));
    guide.add(ring1, la, rs, eye, le); labs.push(la, le); guide.userData = { eye, le };
    if (orbit) { free(orbit); orbit.removeFromParent(); }
    orbit = ring(1, 0xffffff, 0.55); scene.add(orbit);
    note.textContent = g.hi ? 'Gas and velocities: THINGS (VLA) · stars: SDSS image · face-on disc rebuilt from the tilted view · thickness, bulge and time: illustrative'
      : 'Stars: Legacy Surveys image, re-tinted · gas: smooth model (no open map) · thickness, bulge and time: illustrative';
    sizeLabs(); go('persp', true);
  };

  // ---- góc nhìn ----
  const dirOf = (v) => (v === 'persp' ? new V(0.42, 0.52, 0.74).normalize() : v === 'earth' ? new V(0, Math.cos(inc), Math.sin(inc)) : v === 'face' ? new V(0, 1, 0.001).normalize() : new V(0, 0.045, 1).normalize());
  const dist = () => ((view === 'persp' ? 1.02 : 1.16) / Math.tan((cam.fov * Math.PI) / 360)) * Math.max(1, 1 / cam.aspect);
  const go = (v, instant) => {
    view = v; moved = false;
    for (const k in VB) VB[k].setAttribute('aria-pressed', String(k === v));
    const to = dirOf(v).multiplyScalar(dist());
    if (instant) { cam.position.copy(to); tween = null; ctl.target.set(0, 0, 0); ctl.update(); } else tween = { k: 0, a: cam.position.clone(), b: to };
  };
  ctl.addEventListener('start', () => { tween = null; moved = true; for (const k in VB) VB[k].setAttribute('aria-pressed', 'false'); });
  renderer.domElement.addEventListener('dblclick', () => go('persp'));

  let hPx = 1;
  const sizeLabs = () => { const k = (2 * Math.tan((cam.fov * Math.PI) / 360)) / Math.max(1, hPx); for (const l of labs) l.scale.set(l.userData.w * k, l.userData.h * k, 1); };
  const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let col = 0, hOp = 0, sway = 0;
  const step = (dt) => {
    const st = get();
    if (st.G.id !== id) load(st.G);
    if (!still) T += dt * G.speed; // triệu năm
    col += ((st.doppler ? 1 : 0) - col) * Math.min(1, dt * 5);
    for (const o of [gas, star]) { const u = o.material.uniforms; u.uT.value = T * MYR; u.uCol.value = col * (o === star ? 0.85 : 1); u.uPx.value = (hPx * renderer.getPixelRatio()) / (2 * Math.tan((cam.fov * Math.PI) / 360)); }
    // giữ độ sáng như nhau ở mọi góc nhìn: nhìn càng nghiêng, hạt càng chồng lên nhau nên mỗi hạt phải mờ đi
    const tilt = Math.max(0.24, Math.abs(cam.position.y) / cam.position.length());
    const expo = (o, r, want) => { const s = o.material.uniforms.uSize.value; return Math.min(1, (want * tilt * Math.PI * r * r) / (o.userData.n * 0.2 * s * s)); };
    gas.material.uniforms.uA.value = expo(gas, 1, 0.26 + 0.12 * col); star.material.uniforms.uA.value = expo(star, star.userData.r, 0.3 - 0.15 * col);
    gas.userData.flat.material.uniforms.uA.value = (0.2 + 0.22 * col) * Math.min(1, tilt * 1.3); star.userData.flat.material.uniforms.uA.value = (0.6 - 0.4 * col) * Math.min(1, tilt * 1.3);
    bulge.material.opacity = (0.42 - 0.3 * col) * G.bulge; sphere.material.opacity = (0.95 - 0.6 * col) * (0.4 + 0.6 * G.bulge); bulge.rotation.y = T * 0.02; sphere.rotation.y = T * 0.002;
    // góc phối cảnh đung đưa nhẹ để mắt cảm được khối
    if (view === 'persp' && !moved && !tween && !still) { sway += dt; const a = 0.52 + 0.4 * Math.sin(sway * 0.25), e = 0.55, l = cam.position.length(); cam.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(l); }
    // quầng: số hạt cố định, độ sáng theo V∞² (khối lượng quầng), hình dạng theo Rc
    const key = st.rc.toFixed(2); if (st.halo && key !== hKey) { hKey = key; layHalo(Math.max(0.01, st.rc / G.Rm)); }
    const want = st.halo ? 0.2 + 0.6 * Math.min(1, (st.vInf / 160) ** 2) : 0; hOp += (want - hOp) * Math.min(1, dt * 4);
    halo.material.opacity = hOp; halo.visible = glow.visible = hOp > 0.01; glow.material.opacity = hOp * 0.28;
    const r = st.R / G.Rm; mk.forEach((m, i) => { m.position.set(i ? r : -r, 0, 0); m.quaternion.copy(cam.quaternion); });
    orbit.scale.setScalar(r); guide.visible = st.names; guide.userData.eye.visible = guide.userData.le.visible = view !== 'earth' || moved; if (wrap.clientWidth < 460) guide.userData.le.visible = false;
    wrap.classList.toggle('r3d-is-dop', st.doppler); wrap.classList.toggle('r3d-has-dm', st.halo);
    if (tween) {
      tween.k = Math.min(1, tween.k + dt / 1.1); const e = tween.k * tween.k * (3 - 2 * tween.k), l = tween.a.length() + (tween.b.length() - tween.a.length()) * e;
      cam.position.lerpVectors(tween.a, tween.b, e).setLength(l); if (tween.k >= 1) tween = null;
    }
  };
  const fit = () => {
    const r = wrap.getBoundingClientRect(); if (!r.width) return;
    renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); hPx = r.height; sizeLabs();
    if (!moved && !tween && G) go(view, true);
    wrap.classList.toggle('b3d-small', r.width < 460 || r.height < 340); wrap.classList.toggle('b3d-tiny', r.height < 200);
  };
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  let running = false, raf = 0, last = performance.now();
  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    step(dt); ctl.update(); sky.position.copy(cam.position); renderer.render(scene, cam); raf = requestAnimationFrame(loop);
  };
  const show = (on) => { wrap.hidden = !on; cancelAnimationFrame(raf); running = on; if (on) { fit(); last = performance.now(); raf = requestAnimationFrame(loop); } };
  const place = (r) => { Object.assign(wrap.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); fit(); };
  return { show, place, setBig(b) { big = b; paintBig(); }, reset() { if (G) go('persp', true); }, age: () => T, el: wrap };
}
