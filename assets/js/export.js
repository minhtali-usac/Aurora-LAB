/* Aurora-LAB — Xuất kết quả thí nghiệm: bảng số liệu (CSV) và ảnh màn hình (PNG).
 * Mọi thứ được tạo ngay trên máy người học, không gửi lên máy chủ nào.
 * CSV bản tiếng Việt dùng dấu phẩy thập phân và dấu chấm phẩy ngăn cột, để Excel cài tiếng Việt mở đúng. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, h = AL.h, { fmt } = AL;
  const EN = document.documentElement.lang === 'en';
  const SEP = EN ? ',' : ';';
  const C_KMS = 299792.458;
  // số giữ nguyên độ chính xác để tính tiếp, chỉ bỏ phần đuôi do làm tròn nhị phân
  const num = (v) => { const s = String(+(+v).toPrecision(8)); return EN ? s : s.replace('.', ','); };
  const cell = (v) => {
    if (v == null) return '';
    if (typeof v === 'number') return Number.isFinite(v) ? num(v) : '';
    let s = String(v);
    if (/^[=+@\t\r-]/.test(s)) s = "'" + s; // tránh bị phần mềm bảng tính hiểu là công thức
    return /["\n\r,;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

  // ---------- Số liệu của từng thí nghiệm ----------
  // trả về { name: tên tệp, title, meta: [[nhãn, giá trị]], cols, rows }
  const SRC = {
    atom(S) {
      const hs = S.hits[S.sp.id] || {};
      return {
        name: 'nguyen-tu', title: `Photon đã ghi nhận · ${S.sp.name}`,
        cols: ['Mức trên', 'Mức dưới', 'Bước sóng (nm)', 'Năng lượng photon (eV)', 'Số photon đã ghi nhận'],
        rows: S.tr.filter((t) => hs[t.id]).sort((a, b) => a.nm - b.nm).map((t) => [S.lv[t.ui].t, S.lv[t.li].t, t.nm, round(t.dE, 3), hs[t.id]]),
      };
    },
    aurora(S) {
      if (S.mode === 'live') {
        const L = S.lv, iso = (t) => (t ? new Date(t).toISOString() : null);
        return {
          name: 'cuc-quang-ngay-luc-nay', title: 'Chỉ số Kp mỗi 3 giờ (NOAA SWPC)',
          meta: L.saved ? [['Tải lúc (UTC)', iso(L.saved)], ['Kp ước tính', L.kp], ['Đo Kp lúc (UTC)', iso(L.kpT)], ['Tốc độ gió Mặt Trời (km/s)', L.wind], ['Bt (nT)', L.bt], ['Bz (nT)', L.bz]] : [],
          cols: ['Bắt đầu (UTC)', 'Kp', 'Loại'],
          rows: L.bars.map(([t, k, f]) => [iso(t), k, f ? 'dự báo hoặc ước tính' : 'đã đo']),
        };
      }
      const E = S.exportProfile();
      return {
        name: 'cuc-quang', title: 'Độ sáng tương đối của các vạch theo độ cao (mô hình minh họa)',
        meta: [['Năng lượng electron (keV)', round(S.E, 3)], ['Kp tương ứng', S.kp()]],
        cols: ['Độ cao (km)', ...E.ids.map((id) => AL.fmtNm(D.line(id).nm))], rows: E.rows.map((r) => r.map((v) => round(v, 4))),
      };
    },
    flame(S) {
      if (S.mode === 'ana') return AL.SimAnalysis.exportData();
      if (S.myst) return { wait: 'Đang có mẫu bí ẩn: xác định xong rồi hãy xuất số liệu nhé.' };
      const p = S.scope.p;
      return {
        name: 'ngon-lua', title: `Vạch và dải trong ngọn lửa · ${S.salt ? D.flame[S.salt].name : 'chưa có mẫu'}`,
        cols: ['Bước sóng (nm)', 'Độ rộng dải (nm)', 'Cường độ tương đối'],
        rows: p > 0.5 ? S.lines().sort((a, b) => a.nm - b.nm).map((l) => [l.nm, l.w || null, round(l.I, 3)]) : [],
      };
    },
    star(S) {
      if (S.myst) return { wait: 'Đang có ngôi sao bí ẩn: xác định xong rồi hãy xuất số liệu nhé.' };
      const c = S.cls();
      return {
        name: 'pho-sao', title: `Vạch hấp thụ quan sát được · sao loại ${c.sym}`,
        meta: [['Nhiệt độ bề mặt của mô hình (K)', Math.round(S.T())], ['Vận tốc xuyên tâm (km/s)', round(S.v, 1)]],
        cols: ['Vạch', 'Bước sóng phòng thí nghiệm (nm)', 'Bước sóng quan sát (nm)', 'Độ sâu tương đối'],
        rows: S.p > 0.5 ? D.starLines.map((l) => [l.lab, l.nm, round(S.obs(l, S.v), 3), round(S.depth(l), 2)]).filter((r) => r[3] >= 0.05).sort((a, b) => a[1] - b[1]) : [],
      };
    },
    bin(S) {
      const B = S.sys();
      return {
        name: 'sao-doi', title: `Vận tốc xuyên tâm · ${B.name}`, meta: [['Góc nghiêng quỹ đạo của mô phỏng (độ)', round(S.incl(), 1)]],
        cols: ['Thời gian (ngày)', 'v sao A (km/s)', 'v sao B (km/s)', 'Ghi chú'],
        rows: S.meas.map((m) => (m.blend ? [round(m.t, 4), round(m.vm, 2), null, 'hai vạch chồng lên nhau: chỉ đo được vận tốc chung'] : [round(m.t, 4), round(m.v[0], 2), round(m.v[1], 2), null])),
      };
    },
    exo(S) {
      const P = S.exo();
      return {
        name: 'ngoai-hanh-tinh', title: `Vận tốc xuyên tâm và độ sáng của sao chủ · ${P.name}`,
        cols: ['Đại lượng', 'Thời gian (ngày)', 'Giá trị'],
        rows: [...S.xMeas.map((m) => ['vận tốc xuyên tâm (m/s)', round(m.t, 4), round(m.v, 2)]), ...S.xPhot.map((m) => ['độ sáng tương đối', round(m.t, 4), round(m.f, 6)])],
      };
    },
    hub(S) {
      return {
        name: 'hubble', title: 'Vận tốc và khoảng cách của các thiên hà', meta: S.hH0 ? [['H₀ tự đo (km/s/Mpc)', round(S.hH0, 1)]] : [],
        cols: ['Thiên hà', 'Khoảng cách D (Mpc)', 'Vận tốc tự đo v (km/s)', 'z = v/c', 'Vận tốc công bố (km/s)'],
        rows: S.hList().map((m) => [m.G.name, m.G.D, Math.round(m.v), round(m.v / C_KMS, 6), m.G.v]),
      };
    },
    rot(S) {
      const G = S.rg();
      return {
        name: 'duong-cong-quay', title: `Đường cong quay · ${G.name} (SPARC, Lelli và cs. 2016)`,
        meta: [['Góc nghiêng (độ)', G.inc], ['Υ⋆ (M☉/L☉)', round(S.rU, 2)], ...(S.rHalo ? [['V∞ (km/s)', S.rVi], ['Rc (kpc)', S.rRc]] : [])],
        cols: ['R (kpc)', 'V đo được (km/s)', 'Sai số (km/s)', 'V do khí', 'V do sao', 'V sao + khí', 'V quầng tối', 'V tổng cộng'],
        rows: S.rList().map((p) => { const m = S.rModel(p); return [p[0], p[1], p[2], ...[m.gas, m.star, m.vis, m.halo, m.tot].map((v) => round(v, 1))]; }),
      };
    },
  };
  const dataOf = (S) => SRC[S.id === 'star' || S.id === 'gal' ? (S.mode === 'one' ? 'star' : S.mode) : S.id](S);

  // ---------- Tạo tệp ----------
  const save = (blob, name) => {
    const a = h('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };
  const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };
  function toCSV(X) {
    const L = [[X.title], ['Aurora-LAB · CLB Thiên văn USAC · auroralab.clbtvusac.com'], ...(X.meta || []).filter((m) => m[1] != null), [], X.cols, ...X.rows];
    return '\ufeff' + L.map((r) => r.map(cell).join(SEP)).join('\r\n') + '\r\n';
  }
  function csv(S) {
    const X = dataOf(S);
    if (X.wait) { AL.app.say(X.wait, 'think'); return; }
    if (!X.rows.length) { AL.app.say('Chưa có số liệu nào để xuất. Hãy làm thí nghiệm và đo vài lần trước nhé.', 'think'); return; }
    save(new Blob([toCSV(X)], { type: 'text/csv;charset=utf-8' }), `aurora-lab-${X.name}-${stamp()}.csv`);
  }
  // Ghép khung mô phỏng, khung 3D đang mở và thanh phổ vào một ảnh
  function compose(S) {
    const sim = document.getElementById('sim'), spec = document.getElementById('spec'), wrap = document.getElementById('canvas-wrap');
    const box = sim.getBoundingClientRect(), k = sim.width / box.width, W = sim.width, sh = Math.round((spec.height * W) / spec.width);
    const top = Math.round(46 * k), foot = Math.round(26 * k), cv = document.createElement('canvas');
    cv.width = W; cv.height = top + sim.height + sh + foot;
    const c = cv.getContext('2d');
    c.fillStyle = '#06080d'; c.fillRect(0, 0, cv.width, cv.height);
    c.drawImage(sim, 0, top);
    for (const g of wrap.querySelectorAll('canvas')) {
      if (g === sim || !g.offsetParent) continue;
      const r = g.getBoundingClientRect(); if (!r.width) continue;
      const x = (r.left - box.left) * k, y = top + (r.top - box.top) * k;
      c.fillStyle = '#04070f'; c.fillRect(x, y, r.width * k, r.height * k); c.drawImage(g, x, y, r.width * k, r.height * k);
    }
    c.drawImage(spec, 0, top + sim.height, W, sh);
    c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#eef3fa'; c.font = `700 ${Math.round(17 * k)}px "Chakra Petch", system-ui, sans-serif`;
    c.fillText(S.question, 14 * k, top / 2, W - 28 * k);
    c.font = `500 ${Math.round(11.5 * k)}px "Be Vietnam Pro", system-ui, sans-serif`; c.fillStyle = '#9aa6b8';
    const y = cv.height - foot / 2; c.fillText('Aurora-LAB · CLB Thiên văn USAC', 14 * k, y, W * 0.5);
    c.textAlign = 'right'; c.fillText(`auroralab.clbtvusac.com · ${new Date().toLocaleDateString(EN ? 'en-GB' : 'vi-VN')}`, W - 14 * k, y, W * 0.45);
    return cv;
  }
  function png(S) {
    // chạy sau khi mọi khung (kể cả WebGL) đã vẽ xong trong cùng một nhịp hình, lúc đó mới đọc được hình 3D
    requestAnimationFrame(() => {
      let cv; try { cv = compose(S); } catch (e) { AL.app.say('Trình duyệt này không cho lưu ảnh. Bạn thử chụp màn hình nhé.', 'sad'); return; }
      const X = dataOf(S);
      cv.toBlob((b) => (b ? save(b, `aurora-lab-${X.name || S.id}-${stamp()}.png`) : null), 'image/png');
    });
  }
  const SHEET = { atom: 'p1', aurora: 'p2', flame: 'p3', star: 'p4', bin: 'p5', exo: 'p6', hub: 'p7', rot: 'p8' };

  AL.Export = {
    dataOf, toCSV, compose,
    block(S) {
      const id = S.id === 'star' || S.id === 'gal' ? (S.mode === 'one' ? 'star' : S.mode) : S.mode === 'ana' ? 'ana' : S.id;
      return AL.ui.block('Lưu kết quả', h('div', { class: 'exp-row' },
        h('button', { type: 'button', class: 'btn-ghost', onclick: () => csv(S) }, 'Tải số liệu (CSV)'),
        h('button', { type: 'button', class: 'btn-ghost', onclick: () => png(S) }, 'Tải ảnh'),
        SHEET[id] ? h('a', { class: 'btn-ghost', href: `phieu-thuc-hanh.html#${SHEET[id]}`, target: '_blank', rel: 'noopener' }, 'Phiếu thực hành') : null));
    },
  };
})();
