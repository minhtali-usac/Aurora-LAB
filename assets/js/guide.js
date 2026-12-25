/* Aurora-LAB — Hướng dẫn sử dụng: đọc từng bước, hoặc bấm “Xem thao tác mẫu” để con trỏ tự làm trên giao diện thật.
 * Chỉ mở khi người học bấm nút Hướng dẫn, không tự bật.
 * Mỗi bước: [lời hướng dẫn, đích, thao tác, giá trị, thời gian xem (ms)]
 *   đích: hàm trả về phần tử, hoặc tọa độ [x, y] trên khung mô phỏng · thao tác: 'click' | 'drag' | 'canvas' | (trống: chỉ vào)
 * Trong lúc làm mẫu, AL.demo = true: sổ tay không ghi thử thách; xong thì thí nghiệm được đặt lại cho người học tự làm. */
(function () {
  'use strict';
  const AL = window.AL, D = AL.DATA, h = AL.h;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const mobile = () => window.matchMedia('(max-width: 860px)').matches;
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Tìm đích trên bảng điều khiển ----------
  const step = (n) => $$('#panel-body .step').find((s) => s.querySelector('.step-n').textContent === String(n));
  const st = (n, sel, i = 0) => () => { const s = step(n); return s && (sel ? s.querySelectorAll(sel)[i] : s); };
  const chip = (sym) => () => $$('#panel-body .el-chip').find((b) => b.querySelector('.sym').textContent === sym);
  const top = (i) => () => $$('#panel-body .seg-top button')[i];
  const q = (sel) => () => $(sel);
  const primary = q('#panel-body .btn-primary');
  const S = () => AL.SimStar, G = () => AL.SimGal, A = () => AL.SimAurora;

  const LABS = [
    { k: 'ui', name: 'Làm quen giao diện', goal: 'Đi một vòng qua các phần của màn hình.', steps: [
      ['Năm <b>tab</b> là năm thí nghiệm: Nguyên tử, Cực quang, Ngọn lửa, Phổ sao, Thiên hà. Bấm để chuyển, hoặc dùng phím 1 đến 5.', q('.tabs .tab:nth-child(3)')],
      ['<b>Khung mô phỏng</b> ở giữa. Nhiều chỗ bấm hoặc kéo được: con trỏ sẽ đổi hình khi rê tới.', q('#canvas-wrap')],
      ['<b>Bảng điều khiển</b> đánh số các bước 1 → 2 → 3. Cứ làm từ trên xuống. Trên điện thoại, kéo bảng này từ dưới lên.', st(1)],
      ['<b>Thanh trạng thái</b> ghi kết quả đang thấy: bước sóng, năng lượng, độ cao.', q('.statusbar')],
      ['<b>Thanh phổ</b> hiện ánh sáng đo được. Rê chuột hoặc chạm vào một vạch để xem bước sóng và nguồn gốc của nó.', q('.specbar')],
      ['<b>Thử thách</b> của thí nghiệm đang mở. Hoàn thành thì kết quả được ghi vào Sổ tay.', () => (mobile() ? $('#panel-body .challenge-m') : $('#challenge'))],
      ['<b>Cơ bản</b> giữ màn hình gọn. <b>Đầy đủ</b> thêm số liệu, bảng và biểu đồ.', q('.mode-toggle')],
      ['<b>USACodex</b> là thư viện bài học, bảng vạch phổ, máy tính năng lượng photon và bài tập.', q('.hbtn-codex')],
      ['Menu <b>⋯</b> chứa Sổ tay, Đặt lại, Giới thiệu và nút cài ứng dụng.', q('#menu-btn')],
      ['Bí ở đâu, bấm vào <b>Sên phi hành gia</b> để nhận gợi ý bước tiếp theo.', q('#mascot')],
    ] },
    { k: 'atom', tab: 'atom', name: 'Nguyên tử', goal: 'Bắt đủ 4 vạch nhìn thấy được của hydrogen.', steps: [
      ['Chọn nguyên tố <b>H</b> (hydrogen) ở bước 1.', chip('H'), 'click', null, 1200],
      ['Bấm <b>Cấp năng lượng</b> (phím Space). Electron nhảy lên một mức cao rồi rơi xuống, phát ra photon.', st(2, '.btn-primary'), 'click', null, 5200],
      ['Muốn chọn đúng mức, bấm thẳng vào mức đó trên <b>sơ đồ năng lượng</b>. Ở đây là mức n = 3.', () => { const s = AL.SimAtom; return [(s.pl.x0 + s.pl.x1) / 2, s.yE(s.lv[2].E)]; }, 'canvas', null, 5200],
      ['Mỗi photon để lại một vạch trên <b>thanh phổ</b>. Vạch đỏ 656,3 nm là electron rơi từ n = 3 xuống n = 2.', q('.specbar')],
      ['Bật <b>Tự động</b> để nguyên tử liên tục nhận năng lượng, bạn chỉ việc xem các vạch hiện dần.', st(2, '.check input'), 'click', null, 7000],
      ['Bật <b>Các chuyển mức khả dĩ</b> ở bước 3 để thấy mọi đường electron có thể rơi.', st(3, '.check input', 1), 'click', null, 3000],
    ] },
    { k: 'lab', tab: 'aurora', mode: 'lab', name: 'Cực quang', goal: 'Tự làm cực quang đổi từ xanh lục sang đỏ rồi sang tím.', steps: [
      ['Kéo <b>Năng lượng mỗi electron</b> xuống thấp. Electron yếu dừng ở trên 200 km, nơi oxygen phát ánh sáng đỏ.', st(1, '.range'), 'drag', 12, 3200],
      ['Kéo lên thật cao. Electron mạnh xuống dưới 100 km, màu tím-lam của ion nitrogen xuất hiện.', st(1, '.range'), 'drag', 92, 3200],
      ['Kéo về giữa: màu xanh lục 557,7 nm quen thuộc, ở khoảng 100–150 km.', st(1, '.range'), 'drag', 60, 2200],
      ['Tăng <b>Cường độ</b> ở bước 2 để tạo bão từ. Nhiều electron đổ xuống hơn, màn sáng rực lên.', st(2, '.range'), 'drag', 95, 3000],
      ['Bấm vào <b>dải sáng</b> để biết vạch này do nguyên tử nào phát ra.', () => { const a = A(); return [a.P.x + a.P.w * 0.55, a.yAlt(a.hp)]; }, 'canvas', null, 2600],
      ['Chọn <b>Từ mặt đất</b> ở bước 3 để ngắm cực quang như khi đứng ngoài trời.', st(3, '.seg button', 1), 'click', null, 3600],
      ['Nút <b>Xem 3D</b> mở mô hình Mặt Trời, gió Mặt Trời và từ quyển. Kéo để xoay.', q('.se3d-btn')],
    ] },
    { k: 'live', tab: 'aurora', mode: 'live', name: 'Cực quang ngay lúc này', goal: 'Xem vành cực quang đang diễn ra, theo số liệu của NOAA. Cần có mạng.', steps: [
      ['Chọn <b>Ngay lúc này</b> ở đầu bảng điều khiển.', top(1), 'click', null, 1000],
      ['Bấm <b>Tải số liệu NOAA</b> để lấy bản đồ và chỉ số Kp mới nhất.', st(1, '.btn-primary'), 'click', null, 4500],
      ['<b>Bản đồ</b> nhìn thẳng xuống vùng cực. Màu càng đỏ thì khả năng thấy cực quang càng cao.', () => { const C = A().col; return [C.x + C.w * 0.5, C.y + C.h * 0.4]; }],
      ['Đổi sang <b>Nam cực</b> để xem vành cực quang phía nam.', st(2, '.seg button', 1), 'click', null, 3200],
      ['Biểu đồ dưới cùng là <b>chỉ số Kp</b> mỗi 3 giờ: cột đặc đã qua, cột viền là dự báo.', () => { const C = A().col; return [C.x + C.w * 0.5, C.y + C.h * 0.9]; }],
    ] },
    { k: 'flame', tab: 'flame', mode: 'look', name: 'Ngọn lửa', goal: 'Phân biệt hai ngọn lửa cùng màu đỏ bằng kính phân quang.', steps: [
      ['Chọn muối <b>Li</b> (lithium). Ngọn lửa chuyển sang màu đỏ.', chip('Li'), 'click', null, 3600],
      ['Bấm <b>Qua kính phân quang</b> để tách ánh sáng của ngọn lửa. Lithium gần như chỉ có một vạch đỏ.', st(2, '.btn-primary'), 'click', null, 4200],
      ['Đổi sang <b>Sr</b> (strontium). Ngọn lửa cũng đỏ, nhưng phổ khác hẳn: thêm nhiều dải và một vạch lam.', chip('Sr'), 'click', null, 4800],
      ['So sánh trên <b>thanh phổ</b>: đây là “dấu vân tay” của từng nguyên tố.', q('.specbar')],
      ['Khi đã quen, bấm <b>Phân tích mẫu chưa biết</b> rồi đoán nguyên tố chỉ bằng quang phổ.', q('#panel-body .mystery .btn-ghost')],
    ] },
    { k: 'ana', tab: 'flame', mode: 'ana', name: 'Phân tích nồng độ', goal: 'Dựng đường chuẩn rồi tính nồng độ của một mẫu bằng AAS.', steps: [
      ['Chọn nguyên tố cần đo, ở đây là <b>Cu</b> (copper) với vạch 324,8 nm.', chip('Cu'), 'click', null, 2000],
      ['Bấm <b>Đo dãy chuẩn</b>. Máy hút lần lượt mẫu trắng và 5 dung dịch đã biết nồng độ, mỗi lần được một điểm.', st(3, '.btn-primary'), 'click', null, 7000],
      ['<b>Đường chuẩn</b> là đường thẳng khớp nhất qua các điểm. R² càng gần 1 thì càng tốt.', () => { const p = AL.SimAnalysis.pl; return [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2]; }],
      ['Bấm <b>Đo mẫu</b>. Đường nét đứt là tín hiệu của mẫu: gióng từ đó tới đường chuẩn rồi gióng xuống để đọc nồng độ.', st(4, '.btn-primary'), 'click', null, 3500],
      ['Nhập nồng độ tính được rồi bấm <b>Kiểm tra</b>. Nếu mẫu vượt dãy chuẩn, hãy chọn pha loãng và đo lại.', st(4, '.ana-ans')],
      ['Đổi sang <b>AES · phát xạ</b> và đo lại dãy chuẩn: với copper, tín hiệu phát xạ gần như chìm trong nhiễu.', st(2, '.seg button', 1), 'click', null, 2500],
      ['Bấm <b>Đo dãy chuẩn</b> để so sánh hai phương pháp.', st(3, '.btn-primary'), 'click', null, 7000],
    ] },
    { k: 'one', tab: 'star', mode: 'one', name: 'Phổ sao', goal: 'Đọc nhiệt độ và chuyển động của một ngôi sao từ các vạch tối.', steps: [
      ['Chọn sao loại <b>A</b>. Đây là loại sao có vạch hydrogen đậm nhất.', chip('A'), 'click', null, 2600],
      ['Bấm <b>Qua kính phân quang</b> để trải ánh sáng của sao thành quang phổ.', st(2, '.btn-primary'), 'click', null, 4200],
      ['Chọn sao loại <b>M</b>: sao nguội hơn, màu đỏ, đỉnh của đường cong vật đen dời sang phía hồng ngoại.', chip('M'), 'click', null, 3600],
      ['Kéo <b>Vận tốc xuyên tâm</b> sang phải: sao lùi xa, mọi vạch của nó dịch về phía đỏ.', st(3, '.range'), 'drag', () => +$$('#panel-body .step .range')[0].max * 0.9, 3400],
      ['Kéo sang trái: sao tiến lại gần, vạch dịch về phía xanh. Vạch O₂ của khí quyển Trái Đất thì đứng yên.', st(3, '.range'), 'drag', () => +$$('#panel-body .step .range')[0].min * 0.9, 3400],
    ] },
    { k: 'bin', tab: 'star', mode: 'bin', name: 'Sao đôi quang phổ', goal: 'Cân khối lượng thật của hai ngôi sao trong hệ β Aurigae.', steps: [
      ['Chọn hệ <b>β Aur</b>: hai sao che nhau mỗi vòng, nên đo được cả góc nghiêng.', chip('β Aur'), 'click', null, 2200],
      ['Bấm <b>Chụp phổ</b>. Mỗi lần chụp cho vận tốc của từng sao tại thời điểm đó.', st(2, '.btn-primary'), 'click', null, 1800],
      ['Bật <b>Tự động chụp vài lần mỗi chu kỳ</b> để có đủ điểm trên đồ thị vận tốc.', st(2, '.check input'), 'click', null, 20000, () => S().meas.length >= 16 && S().coverage() >= 0.95],
      ['Kéo <b>i của mô hình</b> cho tới khi đường nét đứt khớp với chỗ tụt sáng. Dòng chữ bên dưới báo khi đã khớp.', st(3, '.range'), 'drag', () => S().sys().i, 3400],
      ['Đọc khối lượng của hai sao ở ô <b>Cân hai ngôi sao</b>.', q('#panel-body .bin-res')],
    ] },
    { k: 'exo', tab: 'star', mode: 'exo', name: 'Săn ngoại hành tinh', goal: 'Tìm lại hành tinh 51 Pegasi b từ độ lắc của ngôi sao.', steps: [
      ['Chọn sao <b>51 Peg</b>.', chip('51 Peg'), 'click', null, 1800],
      ['Chọn tốc độ <b>Nhanh</b> để đỡ phải đợi.', st(2, '.seg button', 2), 'click', null, 900],
      ['Bật <b>Tự động: mỗi đêm một lần</b>. Mỗi đêm có thêm một số đo vận tốc của sao; cần khoảng 20 đêm.', st(2, '.check input'), 'click', null, 30000, () => S().xMeas.length >= 22],
      ['Bấm vào <b>đỉnh cao nhất</b> trên chu kỳ đồ, dưới đồ thị vận tốc. Đó là chu kỳ khớp số liệu nhất.', () => S().xPgPoint(S().exo().P), 'canvas', null, 2600],
      ['Chọn <b>Gấp theo chu kỳ</b>: chu kỳ đúng thì các điểm xếp thành một đường sin.', st(3, '.seg button', 1), 'click', null, 2800],
      ['Kéo <b>Biên độ K</b> cho đường sin khớp với các điểm.', st(4, '.range'), 'drag', () => S().exo().K, 3200],
      ['Khối lượng tối thiểu và khoảng cách của hành tinh hiện ở ô <b>Kết quả</b>.', q('#panel-body .bin-res')],
    ] },
    { k: 'hub', tab: 'gal', mode: 'hub', name: 'Định luật Hubble', goal: 'Đo dịch chuyển đỏ của nhiều thiên hà để tìm hằng số Hubble.', steps: [
      ['Chọn cụm thiên hà <b>Coma</b>.', chip('Coma'), 'click', null, 2200],
      ['Kéo <b>Vận tốc thử</b> cho tới khi vạch mẫu trùng với vạch tối trong phổ thiên hà.', st(2, '.range'), 'drag', () => G().gal().v, 2600],
      ['Bấm <b>Ghi lên đồ thị Hubble</b>. Mỗi thiên hà là một điểm.', st(2, '.btn-primary'), 'click', null, 2600],
      ['Làm lại với một thiên hà xa hơn, ví dụ <b>1990af</b>.', chip('1990af'), 'click', null, 1800],
      ['Thiên hà xa hơn thì vạch lệch về phía đỏ nhiều hơn, nên phải kéo xa hơn mới khớp.', st(2, '.range'), 'drag', () => G().gal().v, 2200],
      ['Ghi tiếp điểm này. Cần ít nhất 6 thiên hà để hoàn thành thử thách.', st(2, '.btn-primary'), 'click', null, 2400],
      ['Kéo <b>Hằng số Hubble H₀</b> cho đường thẳng đi qua các điểm.', st(3, '.range'), 'drag', 76, 3000],
      ['Chọn <b>Bản đồ 3D</b> để xem các thiên hà nằm ở đâu trong không gian.', st(1, '.seg button', 1), 'click', null, 5000],
    ] },
    { k: 'rot', tab: 'gal', mode: 'rot', name: 'Đường cong quay', goal: 'Tìm ra vật chất tối từ tốc độ quay của thiên hà NGC 3198.', steps: [
      ['Kéo để xoay <b>thiên hà 3D</b>, hoặc bấm các nút góc nhìn. Nút Phóng to mở rộng khung.', q('.r3d')],
      ['Bấm <b>Đo vận tốc</b> để đo vạch 21 cm của khí hydrogen ở vị trí khe đo.', st(2, '.btn-primary'), 'click', null, 2200],
      ['Kéo <b>Vị trí khe đo</b> ra xa tâm hơn.', st(2, '.range'), 'drag', 12, 1200],
      ['Đo lần nữa.', st(2, '.btn-primary'), 'click', null, 1800],
      ['Kéo ra gần <b>rìa</b> rồi đo tiếp.', st(2, '.range'), 'drag', 36, 1000],
      ['Từ ba điểm trở lên, nút <b>Đo hết các vị trí còn lại</b> sẽ hiện ra.', st(2, '.btn-primary'), 'click', null, 1800],
      ['Bấm nút đó để có cả đường cong quay.', st(2, '.btn-ghost'), 'click', null, 2800],
      ['Kéo <b>Khối lượng sao Υ⋆</b>. Dù chỉnh thế nào, sao và khí cũng không giữ nổi vùng rìa quay nhanh như vậy.', st(3, '.range'), 'drag', 0.5, 2800],
      ['Bật <b>Có quầng vật chất tối</b>.', st(4, '.check input'), 'click', null, 2400],
      ['Chỉnh <b>V∞</b> cho vùng rìa khớp với số đo.', st(4, '.range', 0), 'drag', 140, 1600],
      ['Chỉnh <b>Rc</b> cho vùng trong khớp. Khi khớp, bảng điều khiển báo độ lệch trung bình.', st(4, '.range', 1), 'drag', 2.25, 3600],
    ] },
  ];

  // ---------- Hộp thoại Hướng dẫn ----------
  let cur = 'start';
  const current = () => { const t = AL.store.state.tab, m = { aurora: A(), flame: AL.SimFlame, star: S(), gal: G() }[t]; return LABS.find((l) => l.tab === t && (!l.mode || l.mode === m.mode)).k; };
  function paint(k) {
    cur = k;
    $$('#gd-nav button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k)));
    const L = LABS.find((l) => l.k === k), pane = $('#gd-pane');
    $('#gd-start').hidden = !!L; pane.hidden = !L;
    if (L) pane.replaceChildren(
      h('div', { class: 'gd-top' }, h('div', null, h('h3', null, L.name), h('p', null, L.goal)),
        h('button', { type: 'button', class: 'btn-primary gd-play', onclick: () => run(L) }, '▶ Xem thao tác mẫu')),
      h('ol', { class: 'howto steps-cards' }, L.steps.map((s, i) => h('li', null, h('span', { class: 'hn' }, String(i + 1)), h('div', { html: s[0] })))),
      L.tab ? h('p', { class: 'note' }, 'Thao tác mẫu sẽ đặt lại thí nghiệm này, số đo đang có sẽ mất. Sổ tay không ghi kết quả của phần làm mẫu.') : '');
    $('#dlg-help .modal-body').scrollTop = 0;
    const on = $('#gd-nav [aria-selected="true"]'), nav = $('#gd-nav'); nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 40;
  }
  function mount() {
    const item = (k, name) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => paint(k) }, name);
    $('#gd-nav').append(item('start', 'Bắt đầu'), ...LABS.map((l) => item(l.k, l.name)));
    $('#gd-tour').addEventListener('click', () => run(LABS[0]));
    paint('start');
  }

  // ---------- Làm mẫu ----------
  let tok = null;
  const STOP = {};
  const hand = h('div', { class: 'gd-hand', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="M5 2.5 19 13l-6.2.9 3.4 6.4-2.8 1.4-3.3-6.5L5 19.500z" fill="#fff" stroke="#0a0d14" stroke-width="1.5" stroke-linejoin="round"/></svg>' });
  const ring = h('div', { class: 'gd-ring', 'aria-hidden': 'true' });
  const card = h('div', { class: 'gd-card', role: 'region', 'aria-label': 'Hướng dẫn thao tác' });
  const wrapPt = ([x, y]) => { const r = $('#sim').getBoundingClientRect(); return { left: r.left + x - 16, top: r.top + y - 16, width: 32, height: 32, pt: [x, y] }; };
  const rectOf = (t) => { let e = null; try { e = t && t(); } catch (err) { /* đích chưa có */ } return !e ? null : Array.isArray(e) ? wrapPt(e) : Object.assign({ el: e }, pick(e.getBoundingClientRect())); };
  const pick = (r) => ({ left: r.left, top: r.top, width: r.width, height: r.height });

  // đợi, có tính tạm dừng, bước tiếp và thoát
  const wait = (T, ms, done) => new Promise((ok, no) => {
    let left = ms, last = performance.now();
    const f = () => {
      if (T.dead) return no(STOP);
      const n = performance.now(); if (!T.paused) left -= n - last; last = n;
      if (T.skip || left <= 0 || (done && !T.paused && done())) return ok();
      setTimeout(f, 40);
    };
    f();
  });
  const place = (r, fx = 0.5) => { hand.style.transform = `translate(${r.left + r.width * fx}px, ${r.top + r.height * 0.5}px)`; };
  const press = async (T) => { hand.classList.add('press'); await wait(T, 180); hand.classList.remove('press'); };

  function buttons(T, L, i) {
    const n = L.steps.length, end = i >= n;
    const b = (label, fn, cls) => h('button', { type: 'button', class: cls || 'btn-ghost', onclick: fn }, label);
    const pause = b(T.paused ? 'Tiếp tục' : 'Tạm dừng', () => setPause(!T.paused)); T.pauseBtn = pause;
    card.replaceChildren(
      h('div', { class: 'gd-h' }, h('b', null, L.name), h('span', null, end ? 'Xong' : `${i + 1}/${n}`), h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Thoát hướng dẫn', onclick: () => stop() }, '✕')),
      h('p', { 'aria-live': 'polite', html: end ? (L.tab ? 'Đến lượt bạn. Thí nghiệm sẽ được đặt lại để bạn tự làm từ đầu.' : 'Bạn đã biết các phần chính. Chọn một thí nghiệm để xem thao tác chi tiết.') : L.steps[i][0] }),
      h('div', { class: 'gd-bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(Math.min(i + (end ? 0 : 1), n) / n) * 100}%` } })),
      end ? h('div', { class: 'gd-f' }, b('Xem lại', () => run(L)), b('Hướng dẫn khác', () => { stop(); open(L.k); }), L.tab ? b('Tự làm thử', () => stop(), 'btn-ghost gd-main') : '')
        : h('div', { class: 'gd-f' }, pause, b('Bước tiếp →', () => { setPause(false); T.skip = true; }, 'btn-ghost gd-main')));
  }
  function setPause(p) { if (!tok) return; tok.paused = p; if (tok.pauseBtn) tok.pauseBtn.textContent = p ? 'Tiếp tục' : 'Tạm dừng'; }

  async function run(L) {
    if (tok) stop(true);
    if ($('#dlg-help').open) $('#dlg-help').close();
    const T = (tok = { L }); AL.demo = true;
    document.body.classList.add('demo'); document.body.append(ring, hand, card);
    if (L.tab) AL.app.freshLab(L.tab, L.k === 'live' ? 'lab' : L.mode); // “Ngay lúc này”: bắt đầu từ thí nghiệm để chỉ chỗ chuyển chế độ
    const follow = () => { // vòng sáng bám theo đích, kể cả khi bảng điều khiển được dựng lại hoặc cuộn
      if (T.dead) return;
      const r = T.t && rectOf(T.t); ring.hidden = !r;
      if (r) Object.assign(ring.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' });
      if (r) place(r, r.el && r.el.type === 'range' ? (r.el.value - r.el.min) / (r.el.max - r.el.min) : 0.5);
      requestAnimationFrame(follow);
    };
    follow();
    try {
      for (let i = 0; i < L.steps.length; i++) { T.skip = false; buttons(T, L, i); await act(T, L.steps[i]); }
      T.t = null; hand.hidden = true; if (mobile()) AL.app.sheet(false);
      card.classList.remove('low'); buttons(T, L, L.steps.length); T.done = true;
    } catch (e) { if (e !== STOP) { console.error(e); stop(); } }
  }

  async function act(T, [html, target, how, arg, watch = 900, until]) {
    T.t = null; hand.hidden = false;
    const read = Math.max(1700, html.replace(/<[^>]+>/g, '').length * 42);
    let r = rectOf(target);
    for (let k = 0; !r && k < 25; k++) { await wait(T, 120); if (T.skip) break; r = rectOf(target); }
    if (!r) { T.miss = (T.miss || 0) + 1; await wait(T, read); return; }
    const panel = r.el && r.el.closest('#panel');
    if (mobile()) AL.app.sheet(!!panel);
    if (r.el && r.el.closest('#panel-body')) r.el.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' });
    if (r.el && r.el.closest('#panel')) await wait(T, 420);
    r = rectOf(target) || r;
    // thẻ hướng dẫn nằm trên cùng; đích ở vùng đó thì thẻ dời xuống dưới
    card.classList.toggle('low', r.top < 130 && r.top + r.height < innerHeight * 0.5);
    T.t = target;
    const isDrag = how === 'drag', inp = isDrag && r.el, frac = () => (inp.value - inp.min) / (inp.max - inp.min);
    place(r, isDrag ? frac() : 0.5);
    await wait(T, Math.max(800, how ? read * 0.75 : read));
    if (!how) return;
    r = rectOf(target) || r; const el = r.el;
    if (how === 'click') { place(r); await press(T); el.click(); }
    else if (how === 'canvas') {
      place(r); await press(T);
      const s = { atom: AL.SimAtom, aurora: A(), flame: AL.SimFlame, star: S(), gal: G() }[AL.store.state.tab];
      s.pointer('down', ...r.pt); s.pointer('up', ...r.pt);
    } else if (isDrag) {
      const from = +inp.value, to = typeof arg === 'function' ? arg() : arg, set = (v) => { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); };
      hand.classList.add('press', 'drag');
      const N = 34;
      for (let k = 1; k <= N && !T.skip; k++) {
        const u = k / N, e = u * u * (3 - 2 * u);
        set(from + (to - from) * e); if (inp.isConnected) place(pick(inp.getBoundingClientRect()), frac());
        await wait(T, 50);
      }
      set(to); hand.classList.remove('press', 'drag');
    }
    T.skip = false;
    if (mobile() && watch > 1100) { await wait(T, 500); T.t = null; hand.hidden = true; AL.app.sheet(false); }
    await wait(T, watch, until);
  }

  function stop(again) {
    const T = tok; if (!T) return;
    T.dead = true; tok = null;
    [ring, hand, card].forEach((e) => e.remove()); hand.classList.remove('press', 'drag'); card.classList.remove('low');
    document.body.classList.remove('demo');
    if (mobile()) AL.app.sheet(false);
    if (T.L.tab && !again) AL.app.freshLab(T.L.tab, T.L.mode);
    if (!again) AL.demo = false;
  }
  // người học tự chạm vào giao diện thì phần làm mẫu tạm dừng, không giành điều khiển
  document.addEventListener('pointerdown', (e) => { if (tok && !tok.done && e.isTrusted && !card.contains(e.target)) setPause(true); }, true);
  document.addEventListener('keydown', (e) => { if (tok && e.key === 'Escape') { e.preventDefault(); stop(); } }, true);

  function open(k) { if (k) cur = k; if (!$('#dlg-help').open) $('#dlg-help').showModal(); paint(cur); }
  AL.Guide = { LABS, mount, open, run, stop, current, get state() { return tok; } };
})();
