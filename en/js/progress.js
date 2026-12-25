// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Sổ tay phòng lab: ghi nhớ thử thách đã hoàn thành và điểm kiểm tra nhanh.
 * Chỉ lưu trong trình duyệt của người học (localStorage), không gửi đi đâu. */
(function () {
  'use strict';
  const AL = window.AL, h = AL.h;
  const KEY = 'auroralab:so-tay';
  // mỗi thử thách ứng với một cờ trong mô phỏng; mode: chế độ cần mở
  const LIST = [
    { id: 'atom', tab: 'atom', sim: 'SimAtom', flag: 'won', text: 'Record all 4 visible Balmer lines of hydrogen' },
    { id: 'auroraRed', tab: 'aurora', mode: 'lab', sim: 'SimAurora', flag: 'wonA', text: 'Turn the aurora red' },
    { id: 'auroraLow', tab: 'aurora', mode: 'lab', sim: 'SimAurora', flag: 'wonB', text: 'Bring the band below 100 km' },
    { id: 'flame', tab: 'flame', mode: 'look', sim: 'SimFlame', flag: 'won', text: 'Identify 3 unknown salts correctly' },
    { id: 'analysis', tab: 'flame', mode: 'ana', sim: 'SimFlame', flag: 'wonA', text: 'Find the correct concentration of 2 unknown samples' },
    { id: 'star', tab: 'star', mode: 'one', sim: 'SimStar', flag: 'won', text: 'Identify the spectral class of 3 mystery stars' },
    { id: 'binary', tab: 'star', mode: 'bin', sim: 'SimStar', flag: 'wonB', text: 'Weigh the two stars of a binary system' },
    { id: 'eclipse', tab: 'star', mode: 'bin', sim: 'SimStar', flag: 'wonE', text: 'Weigh the true masses of β Aurigae' },
    { id: 'peg51', tab: 'star', mode: 'exo', sim: 'SimStar', flag: 'xWon1', text: 'Find the planet 51 Pegasi b again' },
    { id: 'hd209', tab: 'star', mode: 'exo', sim: 'SimStar', flag: 'xWon2', text: 'Measure the true mass and radius of HD 209458 b' },
    { id: 'hubble', tab: 'gal', mode: 'hub', sim: 'SimGal', flag: 'hWon', text: 'Measure the Hubble constant from at least 6 galaxies' },
    { id: 'rotation', tab: 'gal', mode: 'rot', sim: 'SimGal', flag: 'rWon', text: 'Discover dark matter from a rotation curve' },
  ];
  const TABS = { atom: 'Atom', aurora: 'Aurora', flame: 'Flame', star: 'Starlight', gal: 'Galaxy' };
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
            h('span', { class: 'log-t' }, c.text, h('small', null, t ? `completed on ${day(t)}` : 'not done yet')),
            h('button', { type: 'button', class: 'btn-ghost', 'aria-label': `Open experiment: ${c.text}`, onclick: () => { document.getElementById('dlg-log').close(); AL.app.openLab(c.tab, c.mode); } }, 'Open'));
        }))));
      const quiz = Object.keys(names).map((k) => { const q = data.quiz[k]; return { key: k, cells: [AL.esc(names[k]), q ? `<b>${q.right}/${q.total}</b>` : '–', q ? day(q.t) : ''] }; });
      let armed = false;
      const clear = h('button', { type: 'button', class: 'btn-ghost', onclick: () => {
        if (!armed) { armed = true; clear.textContent = 'Press again to erase for good'; return; }
        data = { ch: {}, quiz: {} }; save();
        for (const c of LIST) AL[c.sim][c.flag] = false;
        AL.app.renderChallenge(); this.render(names);
      } }, 'Erase notebook');
      body.replaceChildren(
        h('p', { class: 'log-sum' }, h('b', null, `${done}/${LIST.length}`), ' challenges completed'),
        h('div', { class: 'log-bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(done / LIST.length) * 100}%` } })),
        ...groups,
        h('h3', null, 'Quick quiz · best scores'), AL.ui.table(['Topic', 'Score', 'Date'], quiz),
        h('p', { class: 'note' }, 'The notebook is kept only in this browser and never sent anywhere. It is lost if you clear the site\'s data.'),
        done || Object.keys(data.quiz).length ? h('div', { class: 'quiz-foot' }, clear) : '');
    },
  });
  void P;
})();
