// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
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
        name: 'nguyen-tu', title: `Recorded photons · ${S.sp.name}`,
        cols: ['Upper level', 'Lower level', 'Wavelength (nm)', 'Photon energy (eV)', 'Photons recorded'],
        rows: S.tr.filter((t) => hs[t.id]).sort((a, b) => a.nm - b.nm).map((t) => [S.lv[t.ui].t, S.lv[t.li].t, t.nm, round(t.dE, 3), hs[t.id]]),
      };
    },
    aurora(S) {
      if (S.mode === 'live') {
        const L = S.lv, iso = (t) => (t ? new Date(t).toISOString() : null);
        return {
          name: 'cuc-quang-ngay-luc-nay', title: '3-hourly Kp index (NOAA SWPC)',
          meta: L.saved ? [['Downloaded at (UTC)', iso(L.saved)], ['Estimated Kp', L.kp], ['Kp measured at (UTC)', iso(L.kpT)], ['Solar wind speed (km/s)', L.wind], ['Bt (nT)', L.bt], ['Bz (nT)', L.bz]] : [],
          cols: ['Start (UTC)', 'Kp', 'Type'],
          rows: L.bars.map(([t, k, f]) => [iso(t), k, f ? 'forecast or estimate' : 'measured']),
        };
      }
      const E = S.exportProfile();
      return {
        name: 'cuc-quang', title: 'Relative line brightness against altitude (illustrative model)',
        meta: [['Electron energy (keV)', round(S.E, 3)], ['Corresponding Kp', S.kp()]],
        cols: ['Altitude (km)', ...E.ids.map((id) => AL.fmtNm(D.line(id).nm))], rows: E.rows.map((r) => r.map((v) => round(v, 4))),
      };
    },
    flame(S) {
      if (S.mode === 'ana') return AL.SimAnalysis.exportData();
      if (S.myst) return { wait: 'A mystery sample is loaded: identify it before exporting the data.' };
      const p = S.scope.p;
      return {
        name: 'ngon-lua', title: `Lines and bands in the flame · ${S.salt ? D.flame[S.salt].name : 'no sample'}`,
        cols: ['Wavelength (nm)', 'Band width (nm)', 'Relative intensity'],
        rows: p > 0.5 ? S.lines().sort((a, b) => a.nm - b.nm).map((l) => [l.nm, l.w || null, round(l.I, 3)]) : [],
      };
    },
    star(S) {
      if (S.myst) return { wait: 'A mystery star is loaded: identify it before exporting the data.' };
      const c = S.cls();
      return {
        name: 'pho-sao', title: `Observed absorption lines · type ${c.sym} star`,
        meta: [['Model surface temperature (K)', Math.round(S.T())], ['Radial velocity (km/s)', round(S.v, 1)]],
        cols: ['Line', 'Laboratory wavelength (nm)', 'Observed wavelength (nm)', 'Relative depth'],
        rows: S.p > 0.5 ? D.starLines.map((l) => [l.lab, l.nm, round(S.obs(l, S.v), 3), round(S.depth(l), 2)]).filter((r) => r[3] >= 0.05).sort((a, b) => a[1] - b[1]) : [],
      };
    },
    bin(S) {
      const B = S.sys();
      return {
        name: 'sao-doi', title: `Radial velocity · ${B.name}`, meta: [['Orbital inclination in the simulation (degrees)', round(S.incl(), 1)]],
        cols: ['Time (days)', 'v sao A (km/s)', 'v sao B (km/s)', 'Note'],
        rows: S.meas.map((m) => (m.blend ? [round(m.t, 4), round(m.vm, 2), null, 'the two lines overlap: only a common velocity could be measured'] : [round(m.t, 4), round(m.v[0], 2), round(m.v[1], 2), null])),
      };
    },
    exo(S) {
      const P = S.exo();
      return {
        name: 'ngoai-hanh-tinh', title: `Radial velocity and brightness of the host star · ${P.name}`,
        cols: ['Quantity', 'Time (days)', 'Value'],
        rows: [...S.xMeas.map((m) => ['radial velocity (m/s)', round(m.t, 4), round(m.v, 2)]), ...S.xPhot.map((m) => ['relative brightness', round(m.t, 4), round(m.f, 6)])],
      };
    },
    hub(S) {
      return {
        name: 'hubble', title: 'Velocities and distances of galaxies', meta: S.hH0 ? [['Measured H₀ (km/s/Mpc)', round(S.hH0, 1)]] : [],
        cols: ['Galaxy', 'Distance D (Mpc)', 'Measured velocity v (km/s)', 'z = v/c', 'Published velocity (km/s)'],
        rows: S.hList().map((m) => [m.G.name, m.G.D, Math.round(m.v), round(m.v / C_KMS, 6), m.G.v]),
      };
    },
    rot(S) {
      const G = S.rg();
      return {
        name: 'duong-cong-quay', title: `Rotation curve · ${G.name} (SPARC, Lelli et al. 2016)`,
        meta: [['Inclination (degrees)', G.inc], ['Υ⋆ (M☉/L☉)', round(S.rU, 2)], ...(S.rHalo ? [['V∞ (km/s)', S.rVi], ['Rc (kpc)', S.rRc]] : [])],
        cols: ['R (kpc)', 'Measured V (km/s)', 'Error (km/s)', 'V from gas', 'V from stars', 'V stars + gas', 'V dark halo', 'V total'],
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
    const L = [[X.title], ['Aurora-LAB · USAC Astronomy Club · auroralab.clbtvusac.com'], ...(X.meta || []).filter((m) => m[1] != null), [], X.cols, ...X.rows];
    return '\ufeff' + L.map((r) => r.map(cell).join(SEP)).join('\r\n') + '\r\n';
  }
  function csv(S) {
    const X = dataOf(S);
    if (X.wait) { AL.app.say(X.wait, 'think'); return; }
    if (!X.rows.length) { AL.app.say('There is no data to export yet. Run the experiment and take a few measurements first.', 'think'); return; }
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
    const y = cv.height - foot / 2; c.fillText('Aurora-LAB · USAC Astronomy Club', 14 * k, y, W * 0.5);
    c.textAlign = 'right'; c.fillText(`auroralab.clbtvusac.com · ${new Date().toLocaleDateString(EN ? 'en-GB' : 'vi-VN')}`, W - 14 * k, y, W * 0.45);
    return cv;
  }
  function png(S) {
    // chạy sau khi mọi khung (kể cả WebGL) đã vẽ xong trong cùng một nhịp hình, lúc đó mới đọc được hình 3D
    requestAnimationFrame(() => {
      let cv; try { cv = compose(S); } catch (e) { AL.app.say('This browser does not allow saving the image. Try taking a screenshot instead.', 'sad'); return; }
      const X = dataOf(S);
      cv.toBlob((b) => (b ? save(b, `aurora-lab-${X.name || S.id}-${stamp()}.png`) : null), 'image/png');
    });
  }
  const SHEET = { atom: 'p1', aurora: 'p2', flame: 'p3', star: 'p4', bin: 'p5', exo: 'p6', hub: 'p7', rot: 'p8' };

  AL.Export = {
    dataOf, toCSV, compose,
    block(S) {
      const id = S.id === 'star' || S.id === 'gal' ? (S.mode === 'one' ? 'star' : S.mode) : S.mode === 'ana' ? 'ana' : S.id;
      return AL.ui.block('Save your results', h('div', { class: 'exp-row' },
        h('button', { type: 'button', class: 'btn-ghost', onclick: () => csv(S) }, 'Download data (CSV)'),
        h('button', { type: 'button', class: 'btn-ghost', onclick: () => png(S) }, 'Save image'),
        SHEET[id] ? h('a', { class: 'btn-ghost', href: `phieu-thuc-hanh.html#${SHEET[id]}`, target: '_blank', rel: 'noopener' }, 'Worksheet') : null));
    },
  };
})();
