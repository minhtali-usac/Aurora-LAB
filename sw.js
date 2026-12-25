/* Aurora-LAB — service worker: dùng được khi không có mạng.
 *
 * - Khung ứng dụng (HTML, CSS, JS, ảnh của cả bản tiếng Việt và tiếng Anh) được lưu trọn bộ
 *   khi cài, theo phiên bản VERSION, và phục vụ từ bộ nhớ: mở trang tức thì kể cả khi mạng yếu.
 * - Thư viện trên CDN (three.js, KaTeX), phông chữ và ảnh Wikimedia cũng được tải sẵn khi cài
 *   (thiếu cái nào cũng không làm hỏng việc cài), rồi lấy từ bộ nhớ ở các lần sau.
 * - Mỗi lần triển khai, tools/build-sw.mjs viết lại VERSION và các danh sách bên dưới;
 *   trình duyệt thấy sw.js đổi sẽ tải trọn bộ khung mới rồi xóa bộ cũ.
 * - Trên máy phát triển (localhost) khung ứng dụng lấy từ mạng trước, để sửa mã là thấy ngay.
 */
'use strict';

// <build-sw> phần này do tools/build-sw.mjs sinh ra, đừng sửa tay
const VERSION = '9eb73a5db778';
const SHELL = [
  "assets/css/style.css",
  "assets/data/elements.js",
  "assets/img/apple-touch-icon.png",
  "assets/img/favicon.png",
  "assets/img/gal/a2634.jpg",
  "assets/img/gal/coma.jpg",
  "assets/img/gal/hydra.jpg",
  "assets/img/gal/m100.jpg",
  "assets/img/gal/m81.jpg",
  "assets/img/gal/n1365.jpg",
  "assets/img/gal/sn90af.jpg",
  "assets/img/gal/sn92ae.jpg",
  "assets/img/gal/sn92aq.jpg",
  "assets/img/gal/uma.jpg",
  "assets/img/icon-192.png",
  "assets/img/icon-512.png",
  "assets/img/icon-maskable-512.png",
  "assets/img/logo-stellar.png",
  "assets/img/logo-usac.png",
  "assets/img/mascot.png",
  "assets/img/rot/d154-hi.jpg",
  "assets/img/rot/d154-star.jpg",
  "assets/img/rot/n2403-hi.jpg",
  "assets/img/rot/n2403-star.jpg",
  "assets/img/rot/n3198-hi.jpg",
  "assets/img/rot/n3198-star.jpg",
  "assets/img/rot/n6503-star.jpg",
  "assets/js/app.js",
  "assets/js/aurora-live.js",
  "assets/js/binary3d.js",
  "assets/js/buddy.js",
  "assets/js/codex-deep.js",
  "assets/js/codex.js",
  "assets/js/core.js",
  "assets/js/data.js",
  "assets/js/exo3d.js",
  "assets/js/export.js",
  "assets/js/fx.js",
  "assets/js/guide.js",
  "assets/js/hubble3d.js",
  "assets/js/mascot3d.js",
  "assets/js/progress.js",
  "assets/js/ptable.js",
  "assets/js/pwa.js",
  "assets/js/rot3d.js",
  "assets/js/sim-analysis.js",
  "assets/js/sim-atom.js",
  "assets/js/sim-aurora.js",
  "assets/js/sim-binary.js",
  "assets/js/sim-exo.js",
  "assets/js/sim-flame.js",
  "assets/js/sim-gal.js",
  "assets/js/sim-hubble.js",
  "assets/js/sim-rot.js",
  "assets/js/sim-star.js",
  "assets/js/spectrum.js",
  "assets/js/sunearth3d.js",
  "assets/js/wave3d.js",
  "assets/pdf/en/phieu-tat-ca.pdf",
  "assets/pdf/phieu-tat-ca.pdf",
  "docs/donate/vietqr.png",
  "en/index.html",
  "en/js/app.js",
  "en/js/aurora-live.js",
  "en/js/binary3d.js",
  "en/js/buddy.js",
  "en/js/codex-deep.js",
  "en/js/codex.js",
  "en/js/core.js",
  "en/js/data.js",
  "en/js/exo3d.js",
  "en/js/export.js",
  "en/js/fx.js",
  "en/js/guide.js",
  "en/js/hubble3d.js",
  "en/js/mascot3d.js",
  "en/js/progress.js",
  "en/js/ptable.js",
  "en/js/pwa.js",
  "en/js/rot3d.js",
  "en/js/sim-analysis.js",
  "en/js/sim-atom.js",
  "en/js/sim-aurora.js",
  "en/js/sim-binary.js",
  "en/js/sim-exo.js",
  "en/js/sim-flame.js",
  "en/js/sim-gal.js",
  "en/js/sim-hubble.js",
  "en/js/sim-rot.js",
  "en/js/sim-star.js",
  "en/js/spectrum.js",
  "en/js/sunearth3d.js",
  "en/js/wave3d.js",
  "en/manifest.webmanifest",
  "en/phieu-thuc-hanh.html",
  "index.html",
  "manifest.webmanifest",
  "phieu-thuc-hanh.html",
];
const REMOTE = [
  "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js",
  "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css",
  "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js",
  "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js",
  "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Chakra+Petch:wght@500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap",
];
const REMOTE_OPAQUE = [
  "https://commons.wikimedia.org/wiki/Special:FilePath/Fireworks_2.jpg?width=800",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Flametest--Cu.swn.jpg?width=800",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Flametest--Na.swn.jpg?width=800",
  "https://commons.wikimedia.org/wiki/Special:FilePath/Fraunhofer_lines.svg?width=800",
  "https://commons.wikimedia.org/wiki/Special:FilePath/LPS_Lamp_35W_running.jpg?width=800",
];
// </build-sw>

const SHELL_CACHE = 'aurora-shell-' + VERSION;
const CDN_CACHE = 'aurora-cdn-v1';
const IMG_CACHE = 'aurora-img-v1';
const KEEP = [SHELL_CACHE, CDN_CACHE, IMG_CACHE];
const DEV = ['localhost', '127.0.0.1', '[::1]'].includes(self.location.hostname);
const BASE = new URL('./', self.location).pathname;
const FONT_SUBSETS = ['latin', 'latin-ext', 'vietnamese'];

// Khóa bộ nhớ cho tài nguyên cùng nguồn: bỏ query, '…/' → '…/index.html'
const keyOf = (url) => {
  const u = new URL(url, self.location);
  return u.origin + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
};
const SHELL_KEYS = new Set(SHELL.map(keyOf));
// cache: 'reload' để không lấy nhầm bản cũ còn trong bộ nhớ HTTP của trình duyệt
const fresh = (url, mode) => new Request(url, { cache: 'reload', mode: mode || 'same-origin' });

// ---------- Cài đặt: lưu trọn bộ khung, tải sẵn tài nguyên ngoài ----------
async function put(cache, url, mode) {
  if (await cache.match(url)) return;
  const res = await fetch(url, { mode });
  if (res.ok || res.type === 'opaque') await cache.put(url, res);
}

// Stylesheet trên CDN kèm các phông chữ nó dùng (KaTeX, Google Fonts)
async function warmCSS(cache, url) {
  const res = await fetch(fresh(url, 'cors'));
  if (!res.ok) return;
  await cache.put(url, res.clone());
  const css = await res.text();
  const fonts = [];
  for (const m of css.matchAll(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g)) {
    if (m[1] && !FONT_SUBSETS.includes(m[1])) continue; // Google Fonts: bỏ Cyrillic, Hy Lạp, Thái…
    const u = m[2].match(/url\(\s*['"]?([^'")]+\.woff2)/);
    if (u) fonts.push(new URL(u[1], url).href);
  }
  await Promise.allSettled(fonts.map((f) => put(cache, f, 'cors')));
}

async function warmRemote() {
  const cdn = await caches.open(CDN_CACHE), img = await caches.open(IMG_CACHE);
  await Promise.allSettled([
    ...REMOTE.map((url) => (/\.css$|fonts\.googleapis\.com\/css/.test(url) ? warmCSS(cdn, url) : put(cdn, url, 'cors'))),
    ...REMOTE_OPAQUE.map((url) => put(img, url, 'no-cors')),
  ]);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await Promise.all(SHELL.map(async (path) => {
      const url = new URL(path, self.location).href;
      const res = await fetch(fresh(url));
      if (!res.ok) throw new Error('Không tải được ' + url + ' (' + res.status + ')');
      await cache.put(keyOf(url), res);
    }));
    await warmRemote();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('aurora-') && !KEEP.includes(n)).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

// ---------- Phục vụ ----------
// Khung ứng dụng: lấy từ bộ nhớ (cả bộ cùng một phiên bản); localhost: mạng trước
async function shell(req, event) {
  const cache = await caches.open(SHELL_CACHE);
  const key = keyOf(req.url);
  const hit = await cache.match(key);
  if (hit && !DEV) return hit;
  try {
    // localhost: luôn hỏi lại máy chủ (bỏ qua bộ nhớ HTTP) để sửa mã là thấy ngay
    const res = await fetch(DEV ? new Request(req.url, { cache: 'no-cache' }) : req);
    if (DEV && res.ok && SHELL_KEYS.has(key)) event.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch (err) {
    return hit || offlinePage(req, cache);
  }
}

// Mở một đường dẫn chưa lưu khi mất mạng (ví dụ /en thiếu dấu /): chuyển tới trang chính
// đúng ngôn ngữ. Chuyển hướng chứ không trả nội dung, để đường dẫn tương đối trong trang đúng gốc.
async function offlinePage(req, cache) {
  if (req.mode !== 'navigate') return Response.error();
  const u = new URL(req.url);
  const home = BASE + (u.pathname.startsWith(BASE + 'en') ? 'en/' : '');
  if (u.pathname === home || !(await cache.match(keyOf(home)))) return Response.error();
  return Response.redirect(new URL(home + u.search + u.hash, u).href, 302);
}

async function cacheFirst(req, name, event) {
  const cache = await caches.open(name);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') event.waitUntil(cache.put(req.url, res.clone()));
  return res;
}

async function staleWhileRevalidate(req, name, event) {
  const cache = await caches.open(name);
  const hit = await cache.match(req.url);
  const net = fetch(req).then((res) => {
    if (res.ok) event.waitUntil(cache.put(req.url, res.clone()));
    return res;
  });
  if (!hit) return net;
  event.waitUntil(net.catch(() => {}));
  return hit;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // Chỉ khung ứng dụng; README, ảnh giới thiệu… đi thẳng ra mạng
    if (req.mode === 'navigate' || SHELL_KEYS.has(keyOf(url.href))) event.respondWith(shell(req, event));
  } else if (url.hostname === 'cdn.jsdelivr.net' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(req, CDN_CACHE, event));
  } else if (url.hostname === 'fonts.googleapis.com') {
    event.respondWith(staleWhileRevalidate(req, CDN_CACHE, event));
  } else if (url.hostname.endsWith('.wikimedia.org')) {
    event.respondWith(cacheFirst(req, IMG_CACHE, event));
  }
});
