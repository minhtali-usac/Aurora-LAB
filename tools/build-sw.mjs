// Viết lại danh sách tệp và phiên bản trong sw.js để Aurora-LAB dùng được khi không có mạng.
//   node tools/build-sw.mjs
// Chạy SAU tools/build-en.mjs (danh sách gồm cả en/). Workflow triển khai chạy cả hai.
// Phiên bản là mã băm nội dung các tệp: tệp nào đổi thì trình duyệt tải lại trọn bộ.
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { posix } from 'node:path';

const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const ls = (dir, ext) => readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => `${dir}/${f}`);

// ---------- Khung ứng dụng (cùng nguồn) ----------
const PAGES = ['index.html', 'phieu-thuc-hanh.html', 'en/index.html', 'en/phieu-thuc-hanh.html'];
const files = new Set([
  ...PAGES,
  'manifest.webmanifest', 'en/manifest.webmanifest',
  'assets/css/style.css',
  ...ls('assets/js', '.js'), ...ls('en/js', '.js'),
  ...ls('assets/img', '.png'),
  ...ls('assets/img/gal', '.jpg'), // ảnh thật của các thiên hà (chế độ Định luật Hubble)
  ...ls('assets/img/rot', '.jpg'), // bản đồ mặt đĩa của các thiên hà (chế độ Đường cong quay)
]);
// mọi tệp cục bộ mà trang trỏ tới (ví dụ ảnh mã QR tài trợ)
for (const page of PAGES) {
  for (const m of read(page).matchAll(/\b(?:src|href)="([^"#?:]+)"/g)) {
    const p = posix.normalize(posix.join(posix.dirname(page), m[1]));
    if (existsSync(p) && statSync(p).isFile()) files.add(p);
  }
}
const shell = [...files].sort();
for (const f of shell) if (!existsSync(f)) throw new Error('Thiếu tệp: ' + f);

const hash = createHash('sha256');
for (const f of shell) {
  hash.update(f + '\0');
  hash.update(/\.(html|js|css|json|webmanifest)$/.test(f) ? read(f) : readFileSync(f));
}
const version = hash.digest('hex').slice(0, 12);

// ---------- Tài nguyên ngoài ----------
const html = read('index.html');
const remote = new Set();
for (const m of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="(https:\/\/[^"]+)"/g)) {
  if (/fonts\.googleapis\.com\/css|cdn\.jsdelivr\.net/.test(m[1])) remote.add(m[1].replace(/&amp;/g, '&'));
}
const importmap = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
remote.add(importmap.three);
for (const f of ls('assets/js', '.js')) {
  for (const m of read(f).matchAll(/from\s+'three\/addons\/([^']+)'/g)) remote.add(importmap['three/addons/'] + m[1]);
}
const opaque = new Set();
for (const m of html.matchAll(/<img\b[^>]*\bsrc="(https:\/\/[^"]*wikimedia\.org\/[^"]+)"/g)) opaque.add(m[1].replace(/&amp;/g, '&'));

// ---------- Ghi vào sw.js ----------
const list = (a) => '[\n' + [...a].map((s) => `  ${JSON.stringify(s)},`).join('\n') + '\n]';
const block = `// <build-sw> phần này do tools/build-sw.mjs sinh ra, đừng sửa tay
const VERSION = '${version}';
const SHELL = ${list(shell)};
const REMOTE = ${list([...remote].sort())};
const REMOTE_OPAQUE = ${list([...opaque].sort())};
// </build-sw>`;
const sw = read('sw.js');
const out = sw.replace(/\/\/ <build-sw>[\s\S]*?\/\/ <\/build-sw>/, block);
if (out === sw && !sw.includes(`VERSION = '${version}'`)) throw new Error('Không tìm thấy khối <build-sw> trong sw.js');
writeFileSync('sw.js', out);
console.log(`XONG: sw.js phiên bản ${version} · ${shell.length} tệp khung · ${remote.size} tệp CDN · ${opaque.size} ảnh ngoài`);
