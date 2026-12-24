// Sinh bản tiếng Anh trong en/ từ mã tiếng Việt (nguồn duy nhất) và từ điển tools/en.json.
//   node tools/build-en.mjs
// Sửa nội dung tiếng Việt xong: chạy tools/i18n-extract.mjs để xem chuỗi mới, thêm bản dịch vào tools/en.json, rồi chạy lại.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { JS_FILES, PAGES, literals, needs, htmlUnits, loadDict } from './i18n-lib.mjs';

const dict = loadDict('tools/en.json');
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let missing = 0;
const tr = (s) => { if (dict[s] !== undefined) return dict[s]; missing++; console.warn('THIẾU:', s.slice(0, 80)); return s; };

// Sửa riêng cho bản tiếng Anh: số dùng dấu chấm, đường dẫn tính từ thư mục en/
const patch = (f, s) => {
  s = s.replace(/'assets\//g, "'../assets/").replace(/`assets\//g, '`../assets/');
  s = s.replace(/new URL\('\.\.\/assets\/js\//g, "new URL('js/");
  s = s.replace(/\{,\}/g, '.');
  // nhãn số ngắn không có chữ tiếng Việt nên không vào từ điển: 'Hα 656,3', '0,04', 'L 3,6 µm'
  if (/^(codex|sim-exo|sim-rot)\.js$/.test(f)) s = s.replace(/'((?:[^'\s\d,]{1,4} )?\d{1,3}),(\d{1,2}(?: µm)?)'/g, "'$1.$2'");
  if (f === 'core.js') s = s.replace("x.toFixed(d).replace('.', ',')", 'x.toFixed(d)').replace(".replace(',', '{.}')", '');
  return s;
};

mkdirSync('en/js', { recursive: true });
for (const f of JS_FILES) {
  const src = read('assets/js/' + f);
  let out = '', at = 0;
  for (const l of literals(src)) {
    const s = src.slice(l.start, l.end);
    if (!needs(s)) continue;
    // bản dịch có dấu nháy trùng với dấu bọc chuỗi (ví dụ "You've" trong '…') thì thoát nó
    const t = tr(s);
    // (không áp cho template literal: backtick lồng trong ${…} là hợp lệ)
    const q = l.q === '`' ? null : l.q;
    out += src.slice(at, l.start) + (q && t !== s ? t.replace(new RegExp(`(?<!\\\\)${q}`, 'g'), '\\' + q) : t);
    at = l.end;
  }
  out += src.slice(at);
  writeFileSync('en/js/' + f, '// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.\n' + patch(f, out));
}
// các tệp không có chữ vẫn nằm trong JS_FILES nên đã được chép

for (const page of PAGES) {
let html = read(page);
const units = new Set(htmlUnits(html));
html = html.split('\n').map((line) => {
  const t = line.trim();
  return units.has(t) ? line.replace(t, () => tr(t)) : line;
}).join('\n');
html = html
  .replace('<html lang="vi">', '<html lang="en">')
  .replace(/(<link rel="canonical" href="https:\/\/[^"/]+\/)([^"]*">)/, '$1en/$2')
  // thẻ chia sẻ và dữ liệu có cấu trúc: đường dẫn, ngôn ngữ và ảnh xem trước của bản tiếng Anh
  .replace(/(<meta property="og:url" content="https:\/\/[^"/]+\/)/, '$1en/')
  .replace('<meta property="og:locale" content="vi_VN">\n<meta property="og:locale:alternate" content="en_US">', '<meta property="og:locale" content="en_US">\n<meta property="og:locale:alternate" content="vi_VN">')
  .replace(/og-image\.jpg/g, 'og-image-en.jpg')
  .replace('"url": "https://auroralab.clbtvusac.com/",', '"url": "https://auroralab.clbtvusac.com/en/",')
  .replace('"inLanguage": "vi",', '"inLanguage": "en",')
  .replace(/(href|src)="assets\//g, '$1="../assets/')
  .replace(/src="\.\.\/assets\/js\//g, 'src="js/')
  .replace('src="docs/', 'src="../docs/')
  .replace(/<a class="hbtn lang-btn"[^>]*>EN<\/a>/, '<a class="hbtn lang-btn" id="lang-btn" href="../" lang="vi" hreflang="vi" title="Chuyển sang tiếng Việt" aria-label="Tiếng Việt">VI</a>')
  .replace(/<a href="en\/phieu-thuc-hanh\.html"[^>]*>English<\/a>/, '<a href="../phieu-thuc-hanh.html" lang="vi" hreflang="vi" id="lang">Tiếng Việt</a>')
  .replace(/auroralab\.clbtvusac\.com\/#/g, 'auroralab.clbtvusac.com/en/#')
  .replace(/\{,\}/g, '.');
writeFileSync('en/' + page, html);
}

// Manifest để cài bản tiếng Anh như một ứng dụng riêng (đường dẫn tính từ en/)
const man = JSON.parse(read('manifest.webmanifest'));
man.name = tr(man.name);
man.description = tr(man.description);
man.lang = 'en';
man.scope = '../'; // bấm nút VI vẫn ở trong cửa sổ ứng dụng
const up = (o) => ({ ...o, src: '../' + o.src });
man.icons = man.icons.map(up);
man.shortcuts = man.shortcuts.map((s) => ({ ...s, name: tr(s.name), icons: s.icons.map(up) }));
writeFileSync('en/manifest.webmanifest', JSON.stringify(man, null, 2) + '\n');
console.log(missing ? `XONG nhưng còn thiếu ${missing} bản dịch` : 'XONG: en/ đã đầy đủ');
