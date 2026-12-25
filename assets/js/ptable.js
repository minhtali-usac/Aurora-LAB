/* Aurora-LAB — BẢNG TUẦN HOÀN cho thí nghiệm Nguyên tử.
 * Dữ liệu: assets/data/elements.js (NIST Handbook of Basic Atomic Spectroscopic Data, 99 nguyên tố H đến Es).
 * Tệp này ghép các nguyên tố đó vào AL.DATA.species (nguyên tố đã soạn tay trong data.js được giữ nguyên)
 * và vẽ cửa sổ bảng tuần hoàn, mỗi ô mang quang phổ khả kiến của chính nguyên tố đó. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, { h, fmt } = AL;
  const $ = (s) => document.querySelector(s);

  const SYM = ('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe ' +
    'Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ');
  const NAME = ('Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon ' +
    'Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson').split(' ');
  // Tên tiếng Việt quen dùng của các nguyên tố phổ biến; bản tiếng Anh để trống
  const VI = Object.fromEntries('H hiđro,He heli,Li liti,B bo,C cacbon,N nitơ,O oxi,F flo,Na natri,Mg magie,Al nhôm,Si silic,P photpho,S lưu huỳnh,Cl clo,Ar agon,K kali,Ca canxi,Ti titan,Cr crom,Mn mangan,Fe sắt,Co coban,Ni niken,Cu đồng,Zn kẽm,As asen,Br brom,Ag bạc,Sn thiếc,I iot,Cs xesi,Ba bari,W vonfam,Pt bạch kim,Au vàng,Hg thủy ngân,Pb chì,Ra rađi,U urani'
    .split(',').filter(Boolean).map((s) => [s.slice(0, s.indexOf(' ')), s.slice(s.indexOf(' ') + 1)]));

  const EL = {};
  AL.ELEMENTS.forEach((e, i) => (EL[e.s] = Object.assign(e, { Z: i + 1 })));

  // ---------- Ghép vào dữ liệu chung ----------
  const hex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const strongest = (e) => e.v.reduce((a, b) => (!a || b[1] > a[1] ? b : a), null);
  const colorOf = (e) => { const s = e && strongest(e); return s ? hex(AL.mixRGB(AL.nmRGB(s[0]), [255, 255, 255], 0.38)) : e && D.flame[e.s] ? D.flame[e.s].glow : '#aab6c8'; };
  const lvName = (t) => t.replace(/@([\d.]+)/, (_, x) => ' ' + fmt(+x, 2)); // nhãn trùng nhau thì kèm năng lượng

  for (const e of AL.ELEMENTS) {
    if (!e.r || D.species[e.s]) continue;
    const i = e.Z - 1, name = NAME[i], top = e.l[e.l.length - 1][2];
    const vis = (r) => r[2] >= 380 && r[2] <= 780;
    const levels = e.l.map(([t, tl, E], k) => ({
      id: 'L' + k, t: lvName(t), tl, E,
      // mức nào phát được vạch nhìn thấy thì hay được chọn hơn
      x: k ? 0.12 + e.r.filter((r) => r[0] === k && vis(r)).reduce((s, r) => s + r[3], 0) : 0,
    }));
    const trans = e.r.map(([u, l, nm, p]) => ({
      u: 'L' + u, l: 'L' + l, nm, p, id: D.lineId(e.s, nm),
      d: l === 0 ? 'Chuyển mức kết thúc ở trạng thái cơ bản, nên nguyên tử ở trạng thái cơ bản cũng hấp thụ được đúng bước sóng này. Phép đo hấp thụ nguyên tử (AAS) dùng loại vạch này.' : undefined,
    })).concat(e.n.map((u) => ({ u: 'L' + u, l: 'L0', nr: true, p: 1 })));
    // khoảng trống lớn giữa các mức (khí hiếm, phi kim): cắt trục năng lượng như ở hydrogen
    let gap = 0, at = 0;
    for (let k = 1; k < e.l.length; k++) if (e.l[k][2] - e.l[k - 1][2] > gap) { gap = e.l[k][2] - e.l[k - 1][2]; at = k; }
    const span = top - e.l[at][2], axis = gap > 0.5 * top && span > 0.15
      ? [[0, e.l[at - 1][2] + 0.3, at > 1 ? 0.35 : 0.12], [e.l[at][2] - Math.max(0.15, span * 0.12), top + Math.max(0.1, span * 0.08), at > 1 ? 0.65 : 0.88]] : null;
    D.species[e.s] = {
      id: e.s, sym: e.s, name, vi: VI[e.s] || '', color: colorOf(e), Z: e.Z, core: e.core, ion: e.ie, axis, nb: true, levels, trans,
      note: `${name} (Z = ${e.Z}, cấu hình ${e.c}, số hạng cơ bản ${e.t}). Sơ đồ chỉ giữ các vạch chính theo cẩm nang NIST; những mức J của cùng một số hạng được gộp lại khi cách nhau dưới 0,15 eV.`,
    };
    for (const t of trans) {
      if (t.nr) continue;
      const L = (id) => levels[+id.slice(1)].t;
      const ix = D.index[t.id], tr = L(t.u) + ' → ' + L(t.l);
      if (!ix) D.index[t.id] = { id: t.id, sp: e.s, nm: t.nm, w: 0, d: t.d, tr, src: 'NIST', nb: true };
      else { ix.tr = ix.tr || tr; ix.d = ix.d || t.d; } // vạch đã có từ phần Ngọn lửa
    }
  }

  // ---------- Vị trí ô: [hàng, cột] ----------
  const NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];
  const place = (Z) => {
    if (Z >= 57 && Z <= 71) return [9, Z - 54];
    if (Z >= 89 && Z <= 103) return [10, Z - 86];
    let p = 1; while (Z > NOBLE[p]) p++;
    const k = Z - NOBLE[p - 1], n = NOBLE[p] - NOBLE[p - 1];
    if (p === 1) return [1, k === 1 ? 1 : 18];
    return [p, k <= 2 ? k : 18 - (n - k)];
  };

  // Quang phổ khả kiến của một nguyên tố vẽ thành dải (cường độ theo căn bậc hai để vạch yếu còn thấy được)
  const strip = (cv, e, w, hh, lw) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1), c = cv.getContext('2d');
    cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); c.scale(dpr, dpr);
    c.fillStyle = '#05070c'; c.fillRect(0, 0, w, hh);
    if (!e || !e.v.length) return;
    const top = strongest(e)[1];
    c.globalCompositeOperation = 'lighter';
    for (const [nm, I] of e.v) { c.fillStyle = AL.nmCSS(nm, Math.max(0.12, Math.sqrt(I / top))); c.fillRect(((nm - 380) / 400) * w - lw / 2, 0, lw, hh); }
  };

  // [Ar]3d⁶4s² → một công thức LaTeX liền khối
  const cfgTex = (c) => `$\\mathrm{${c.replace(/\[(\w+)\]/, '[$1]\\,').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => `^{${[...m].map((x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x)).join('')}}`)}}$`;

  const P = (AL.PTable = { cur: 'Fe', cells: {} });
  const label = (Z) => { const s = SYM[Z - 1]; return NAME[Z - 1] + (VI[s] ? ` (${VI[s]})` : ''); };

  P.build = function () {
    const grid = h('div', { class: 'pt-grid', role: 'group', 'aria-label': 'Bảng tuần hoàn các nguyên tố' });
    this.card = h('div', { class: 'pt-card', 'aria-live': 'polite' });
    SYM.forEach((s, i) => {
      const Z = i + 1, [r, col] = place(Z), e = EL[s], cv = h('canvas', { 'aria-hidden': 'true' });
      const ok = !!D.species[s];
      const b = h('button', {
        type: 'button', class: 'pt-el' + (ok ? '' : ' off') + (D.flame[s] ? ' fl' : ''), title: label(Z), 'aria-label': `${label(Z)}, Z = ${Z}`, tabindex: '-1',
        style: { gridRow: String(r), gridColumn: String(col), '--c': ok ? D.species[s].color : '#76839a' },
        onclick: () => this.pick(s), ondblclick: () => this.use(s),
      }, h('span', { class: 'z' }, String(Z)), h('b', null, s), cv);
      this.cells[s] = b; grid.append(b);
      strip(cv, e, 48, 7, 1.2);
    });
    [[6, '57–71'], [7, '89–103']].forEach(([r, t]) => grid.append(h('span', { class: 'pt-gap', style: { gridRow: String(r), gridColumn: '3' } }, t)));
    const find = h('input', { type: 'search', class: 'pt-find', placeholder: 'Tìm: Fe, Iron hoặc 26', 'aria-label': 'Tìm nguyên tố theo ký hiệu, tên hoặc số hiệu nguyên tử', autocomplete: 'off', spellcheck: 'false' });
    const norm = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
    const hit = (q) => SYM.find((s) => norm(s) === q) || SYM[+q - 1] || SYM.find((s, i) => norm(NAME[i]).startsWith(q) || norm(VI[s] || '').startsWith(q));
    find.addEventListener('input', () => { const q = norm(find.value), s = q && hit(q); if (s) this.pick(s); });
    find.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { const q = norm(find.value), s = q && hit(q); if (s) this.use(s); } });
    // phím mũi tên: sang ô gần nhất theo hướng đó
    grid.addEventListener('keydown', (ev) => {
      const dir = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key];
      if (!dir) return;
      ev.preventDefault();
      let [r, c] = place(SYM.indexOf(this.cur) + 1);
      for (let n = 0; n < 18; n++) {
        r += dir[0]; c += dir[1];
        const s = SYM.find((_, i) => { const q = place(i + 1); return q[0] === r && q[1] === c; });
        if (s) { this.pick(s); this.cells[s].focus(); return; }
      }
    });
    $('#ptable-body').replaceChildren(
      h('div', { class: 'pt-top' }, find, h('p', { class: 'note' }, 'Dải màu dưới mỗi ký hiệu là các vạch nhìn thấy được của nguyên tử trung hòa. Chấm cam: có trong thí nghiệm Ngọn lửa.')),
      h('div', { class: 'pt-scroll' }, h('div', { class: 'pt-wrap' }, grid)), this.card,
      h('p', { class: 'src' }, 'Nguồn: Sansonetti & Martin, Handbook of Basic Atomic Spectroscopic Data, NIST. Cường độ vạch là giá trị tương đối trong nguồn phóng điện, không phải màu ngọn lửa: nhiều nguyên tố có vạch nhìn thấy được nhưng không nhuộm màu ngọn lửa.'));
    // màn rộng: thẻ thông tin nằm trong khoảng trống của bảng; màn hẹp: nằm phía trên bảng
    const wide = window.matchMedia('(min-width: 1000px)'), body = $('#ptable-body');
    const seat = () => { if (wide.matches) grid.parentElement.append(this.card); else body.insertBefore(this.card, body.querySelector('.pt-scroll')); if (this.built) this.pick(this.cur); };
    wide.addEventListener('change', seat); seat();
    this.built = true;
  };

  P.pick = function (s) {
    if (this.cells[this.cur]) { this.cells[this.cur].setAttribute('aria-pressed', 'false'); this.cells[this.cur].tabIndex = -1; }
    this.cur = s;
    const b = this.cells[s], Z = SYM.indexOf(s) + 1, e = EL[s], sp = D.species[s];
    b.setAttribute('aria-pressed', 'true'); b.tabIndex = 0;
    const sc = b.closest('.pt-scroll');
    if (sc.scrollWidth > sc.clientWidth) sc.scrollLeft = b.offsetLeft - sc.clientWidth / 2 + b.offsetWidth / 2;
    const cv = h('canvas', { class: 'pt-spec', role: 'img', 'aria-label': `Quang phổ khả kiến của ${NAME[Z - 1]}` });
    const row = (k, v) => h('div', null, h('dt', null, k), h('dd', { html: v }));
    const sw = (nm) => (nm >= 380 && nm <= 780 ? `<span class="sw" style="background:${AL.nmCSS(nm)}"></span>` : '') + `${fmt(nm, 1)} nm`;
    const best = e && strongest(e);
    this.card.style.setProperty('--c', sp ? sp.color : '#aab6c8');
    this.card.replaceChildren(...[
      h('div', { class: 'pt-id' }, h('b', null, s), h('div', null, h('strong', null, label(Z)), h('span', null, `Z = ${Z}`)),
        h('div', { class: 'pt-go' },
          D.flame[s] && !AL.SimFlame.myst ? h('button', { type: 'button', class: 'btn-ghost', onclick: () => this.use(s, 'flame') }, 'Thử ngọn lửa') : null,
          sp ? h('button', { type: 'button', class: 'btn-primary', onclick: () => this.use(s, 'atom') }, 'Đưa vào mô phỏng') : null)),
      e && e.v.length ? cv : null,
      e && e.v.length ? h('div', { class: 'pt-scale', 'aria-hidden': 'true' }, ['380', '480', '580', '680', '780 nm'].map((t) => h('span', null, t))) : null,
      e ? h('dl', { class: 'pt-facts' },
        row('Cấu hình electron', cfgTex(e.c)),
        e.ie ? row('Năng lượng ion hóa', `${fmt(e.ie, 2)} eV`) : null,
        row('Vạch nhìn thấy', e.v.length ? `${e.v.length} vạch, mạnh nhất ${sw(best[0])}` : 'không có trong cẩm nang'),
        D.flame[s] ? row('Màu ngọn lửa', `<span class="sw" style="background:${D.flame[s].glow}"></span>${D.flame[s].look}`) : null,
        e.q ? row('Vạch cộng hưởng', sw(e.q) + (e.q < 380 ? ' (UV)' : e.q > 780 ? ' (IR)' : '')) : null) : null,
      sp ? null : h('p', { class: 'note' }, e
        ? 'Cẩm nang NIST chưa có đủ mức năng lượng của nguyên tố này để dựng sơ đồ: đồng vị của nó phân rã quá nhanh để đo phổ đầy đủ.'
        : 'Cẩm nang NIST chỉ có dữ liệu phổ đến Es (Z = 99). Các nguyên tố nặng hơn chỉ tạo được với lượng rất nhỏ và phân rã nhanh, nên phổ của chúng gần như chưa được đo.'),
    ].filter(Boolean));
    if (cv.isConnected) strip(cv, e, cv.clientWidth || 480, 30, 1.6);
  };

  // tab: 'atom' | 'flame'; bỏ trống thì ở lại Ngọn lửa nếu nguyên tố đó có trong thí nghiệm này
  P.use = function (s, tab) {
    if (!D.species[s]) return this.pick(s);
    $('#dlg-ptable').close();
    const here = AL.store.state.tab === 'flame' && D.flame[s] && !AL.SimFlame.myst;
    AL.app.goLab(tab || (here ? 'flame' : 'atom'), { el: s });
  };

  P.open = function () {
    if (!this.built) this.build();
    const el = AL.store.state.el;
    $('#dlg-ptable').showModal();
    this.pick(EL[el] ? el : this.cur);
    this.cells[this.cur].focus({ preventScroll: true });
  };
})();
