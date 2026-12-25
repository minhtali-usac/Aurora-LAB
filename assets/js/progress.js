/* Aurora-LAB — Sổ tay phòng lab: ghi nhớ thử thách đã hoàn thành và điểm kiểm tra nhanh.
 * Chỉ lưu trong trình duyệt của người học (localStorage), không gửi đi đâu. */
(function () {
  'use strict';
  const AL = window.AL, h = AL.h;
  const KEY = 'auroralab:so-tay';
  // mỗi thử thách ứng với một cờ trong mô phỏng; mode: chế độ cần mở
  const LIST = [
    { id: 'atom', tab: 'atom', sim: 'SimAtom', flag: 'won', text: 'Ghi nhận đủ 4 vạch Balmer khả kiến của hydrogen' },
    { id: 'auroraRed', tab: 'aurora', mode: 'lab', sim: 'SimAurora', flag: 'wonA', text: 'Làm cho cực quang chuyển sang màu đỏ' },
    { id: 'auroraLow', tab: 'aurora', mode: 'lab', sim: 'SimAurora', flag: 'wonB', text: 'Kéo dải sáng xuống dưới 100 km' },
    { id: 'flame', tab: 'flame', mode: 'look', sim: 'SimFlame', flag: 'won', text: 'Xác định đúng 3 mẫu muối chưa biết' },
    { id: 'analysis', tab: 'flame', mode: 'ana', sim: 'SimFlame', flag: 'wonA', text: 'Tính đúng nồng độ của 2 mẫu chưa biết' },
    { id: 'star', tab: 'star', mode: 'one', sim: 'SimStar', flag: 'won', text: 'Xác định loại quang phổ của 3 ngôi sao bí ẩn' },
    { id: 'binary', tab: 'star', mode: 'bin', sim: 'SimStar', flag: 'wonB', text: 'Cân hai ngôi sao trong một hệ sao đôi' },
    { id: 'eclipse', tab: 'star', mode: 'bin', sim: 'SimStar', flag: 'wonE', text: 'Cân khối lượng thật của β Aurigae' },
    { id: 'peg51', tab: 'star', mode: 'exo', sim: 'SimStar', flag: 'xWon1', text: 'Tìm lại hành tinh 51 Pegasi b' },
    { id: 'hd209', tab: 'star', mode: 'exo', sim: 'SimStar', flag: 'xWon2', text: 'Đo khối lượng thật và bán kính của HD 209458 b' },
    { id: 'hubble', tab: 'gal', mode: 'hub', sim: 'SimGal', flag: 'hWon', text: 'Đo hằng số Hubble từ ít nhất 6 thiên hà' },
    { id: 'rotation', tab: 'gal', mode: 'rot', sim: 'SimGal', flag: 'rWon', text: 'Tìm ra vật chất tối từ một đường cong quay' },
  ];
  const TABS = { atom: 'Nguyên tử', aurora: 'Cực quang', flame: 'Ngọn lửa', star: 'Phổ sao', gal: 'Thiên hà' };
  let data = { ch: {}, quiz: {} };
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && typeof d === 'object') data = { ch: { ...d.ch }, quiz: { ...d.quiz } };
  } catch (e) { /* bộ nhớ trống hoặc bị chặn */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* bỏ qua */ } };
  const day = (t) => new Date(t).toLocaleDateString(document.documentElement.lang === 'en' ? 'en-GB' : 'vi-VN');

  const P = (AL.Progress = {
    LIST,
    restore() { for (const c of LIST) if (data.ch[c.id]) AL[c.sim][c.flag] = true; },
    // gọi sau mỗi lần thử thách đổi trạng thái: ghi ngày hoàn thành lần đầu
    sync() {
      if (AL.demo) return; // đang làm mẫu trong phần Hướng dẫn: không tính là người học tự làm
      let n = 0;
      for (const c of LIST) if (AL[c.sim][c.flag] && !data.ch[c.id]) { data.ch[c.id] = Date.now(); n++; }
      if (n) save();
    },
    quiz(key, right, total) {
      const old = data.quiz[key];
      if (!old || right > old.right) { data.quiz[key] = { right, total, t: Date.now() }; save(); }
    },
    count() { return LIST.filter((c) => data.ch[c.id]).length; },
    render(names) {
      const body = document.getElementById('log-body'), done = this.count();
      const groups = Object.keys(TABS).map((tab) => h('section', { class: 'log-g' }, h('h3', null, TABS[tab]),
        h('ul', { class: 'log-l' }, LIST.filter((c) => c.tab === tab).map((c) => {
          const t = data.ch[c.id];
          return h('li', { class: t ? 'done' : '' },
            h('span', { class: 'log-ic', 'aria-hidden': 'true' }, t ? '✓' : '○'),
            h('span', { class: 'log-t' }, c.text, h('small', null, t ? `hoàn thành ngày ${day(t)}` : 'chưa làm')),
            h('button', { type: 'button', class: 'btn-ghost', 'aria-label': `Mở thí nghiệm: ${c.text}`, onclick: () => { document.getElementById('dlg-log').close(); AL.app.openLab(c.tab, c.mode); } }, 'Mở'));
        }))));
      const quiz = Object.keys(names).map((k) => { const q = data.quiz[k]; return { key: k, cells: [AL.esc(names[k]), q ? `<b>${q.right}/${q.total}</b>` : '–', q ? day(q.t) : ''] }; });
      let armed = false;
      const clear = h('button', { type: 'button', class: 'btn-ghost', onclick: () => {
        if (!armed) { armed = true; clear.textContent = 'Bấm lần nữa để xóa hẳn'; return; }
        data = { ch: {}, quiz: {} }; save();
        for (const c of LIST) AL[c.sim][c.flag] = false;
        AL.app.renderChallenge(); this.render(names);
      } }, 'Xóa sổ tay');
      body.replaceChildren(
        h('p', { class: 'log-sum' }, h('b', null, `${done}/${LIST.length}`), ' thử thách đã hoàn thành'),
        h('div', { class: 'log-bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(done / LIST.length) * 100}%` } })),
        ...groups,
        h('h3', null, 'Kiểm tra nhanh · điểm cao nhất'), AL.ui.table(['Chủ đề', 'Điểm', 'Ngày'], quiz),
        h('p', { class: 'note' }, 'Sổ tay chỉ lưu trong trình duyệt này, không gửi đi đâu. Dữ liệu mất nếu bạn xóa dữ liệu trang web.'),
        done || Object.keys(data.quiz).length ? h('div', { class: 'quiz-foot' }, clear) : '');
    },
  });
  void P;
})();
