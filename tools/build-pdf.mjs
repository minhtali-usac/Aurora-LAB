// Dựng sẵn các tệp PDF của phiếu thực hành (assets/pdf/) để người học tải thẳng về máy.
//   node tools/build-pdf.mjs
// Cần Chrome hoặc Edge trên máy (đặt biến CHROME nếu ở chỗ khác) và mạng để tải phông chữ.
// Chạy SAU tools/build-en.mjs, mỗi khi sửa phieu-thuc-hanh.html. Workflow triển khai không chạy script này.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!CHROME) throw new Error('Không tìm thấy Chrome hoặc Edge: đặt biến môi trường CHROME');

const jobs = [];
for (const [page, dir] of [['phieu-thuc-hanh.html', 'assets/pdf'], ['en/phieu-thuc-hanh.html', 'assets/pdf/en']]) {
  mkdirSync(dir, { recursive: true });
  for (const p of ['', 1, 2, 3, 4, 5, 6, 7, 8]) for (const ans of [0, 1]) {
    jobs.push({ url: `${pathToFileURL(resolve(page))}?ans=${ans}${p ? '#p' + p : ''}`, out: resolve(dir, `phieu-${p || 'tat-ca'}${ans ? '-dap-an' : ''}.pdf`) });
  }
}
const run = ({ url, out }) => new Promise((ok, fail) => {
  const prof = mkdtempSync(join(tmpdir(), 'aurora-pdf-'));
  execFile(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${prof}`, '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${out}`, url],
    { timeout: 60000 }, (e) => { try { rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* thư mục tạm, bỏ qua */ } if (e || !existsSync(out)) fail(e || new Error('Không tạo được ' + out)); else ok(); });
});
const queue = [...jobs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(queue.shift()); }));
console.log(`XONG: ${jobs.length} tệp PDF, ${Math.round(jobs.reduce((n, j) => n + statSync(j.out).size, 0) / 1024)} KB`);
