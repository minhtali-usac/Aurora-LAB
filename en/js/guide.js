// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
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
    { k: 'ui', name: 'Tour of the screen', goal: 'A quick look at every part of the screen.', steps: [
      ['The five <b>tabs</b> are five experiments: Atom, Aurora, Flame, Starlight, Galaxies. Click to switch, or press keys 1 to 5.', q('.tabs .tab:nth-child(3)')],
      ['The <b>simulation</b> is in the middle. Many parts can be clicked or dragged: the pointer changes shape over them.', q('#canvas-wrap')],
      ['The <b>control panel</b> numbers the steps 1 → 2 → 3. Work from top to bottom. On a phone, pull the panel up from the bottom.', st(1)],
      ['The <b>status bar</b> states what you are seeing: wavelength, energy, altitude.', q('.statusbar')],
      ['The <b>spectrum bar</b> shows the light being measured. Hover over or tap a line to see its wavelength and origin.', q('.specbar')],
      ['The <b>challenge</b> of the open experiment. Once completed, it is recorded in the Notebook.', () => (mobile() ? $('#panel-body .challenge-m') : $('#challenge'))],
      ['<b>Basic</b> keeps the screen simple. <b>Full</b> adds numbers, tables and plots.', q('.mode-toggle')],
      ['<b>USACodex</b> is the library of lessons, spectral line table, photon energy calculator and exercises.', q('.hbtn-codex')],
      ['The <b>⋯</b> menu holds Notebook, Reset, About and the install button.', q('#menu-btn')],
      ['If you get stuck, click the <b>Astronaut Slug</b> for a hint about the next step.', q('#mascot')],
    ] },
    { k: 'atom', tab: 'atom', name: 'Atom', goal: 'Catch all 4 visible lines of hydrogen.', steps: [
      ['Choose the element <b>H</b> (hydrogen) in step 1.', chip('H'), 'click', null, 1200],
      ['Press <b>Add energy</b> (Space key). The electron jumps to a higher level, then falls and emits photons.', st(2, '.btn-primary'), 'click', null, 5200],
      ['To choose a level yourself, click it on the <b>energy diagram</b>. Here it is n = 3.', () => { const s = AL.SimAtom; return [(s.pl.x0 + s.pl.x1) / 2, s.yE(s.lv[2].E)]; }, 'canvas', null, 5200],
      ['Each photon leaves a line on the <b>spectrum bar</b>. The red 656.3 nm line is the electron falling from n = 3 to n = 2.', q('.specbar')],
      ['Turn on <b>Auto</b> to keep feeding the atom energy, then just watch the lines appear.', st(2, '.check input'), 'click', null, 7000],
      ['Turn on <b>Possible transitions</b> in step 3 to see every path the electron can fall along.', st(3, '.check input', 1), 'click', null, 3000],
    ] },
    { k: 'lab', tab: 'aurora', mode: 'lab', name: 'Aurora', goal: 'Turn the aurora from green to red, then to violet.', steps: [
      ['Drag <b>Energy of each electron</b> down. Weak electrons stop above 200 km, where oxygen emits red light.', st(1, '.range'), 'drag', 12, 3200],
      ['Drag it far up. Strong electrons get below 100 km, and the violet-blue of ionised nitrogen appears.', st(1, '.range'), 'drag', 92, 3200],
      ['Drag back to the middle: the familiar 557.7 nm green, at about 100–150 km.', st(1, '.range'), 'drag', 60, 2200],
      ['Raise <b>Strength</b> in step 2 to make a geomagnetic storm. More electrons pour down and the curtain brightens.', st(2, '.range'), 'drag', 95, 3000],
      ['Click the <b>glowing band</b> to see which atom emits this line.', () => { const a = A(); return [a.P.x + a.P.w * 0.55, a.yAlt(a.hp)]; }, 'canvas', null, 2600],
      ['Choose <b>From the ground</b> in step 3 to watch the aurora as if you were outdoors.', st(3, '.seg button', 1), 'click', null, 3600],
      ['<b>View in 3D</b> opens a model of the Sun, solar wind and magnetosphere. Drag to rotate it.', q('.se3d-btn')],
    ] },
    { k: 'live', tab: 'aurora', mode: 'live', name: 'Aurora right now', goal: 'See the auroral oval as it is now, from NOAA data. Needs an internet connection.', steps: [
      ['Choose <b>Right now</b> at the top of the control panel.', top(1), 'click', null, 1000],
      ['Press <b>Load NOAA data</b> to get the latest map and Kp index.', st(1, '.btn-primary'), 'click', null, 4500],
      ['The <b>map</b> looks straight down on the polar region. The redder the colour, the better the chance of seeing aurora.', () => { const C = A().col; return [C.x + C.w * 0.5, C.y + C.h * 0.4]; }],
      ['Switch to <b>South</b> to see the southern auroral oval.', st(2, '.seg button', 1), 'click', null, 3200],
      ['The plot at the bottom is the <b>Kp index</b> every 3 hours: solid bars are past, outlined bars are forecast.', () => { const C = A().col; return [C.x + C.w * 0.5, C.y + C.h * 0.9]; }],
    ] },
    { k: 'flame', tab: 'flame', mode: 'look', name: 'Flame', goal: 'Tell two red flames apart with a spectroscope.', steps: [
      ['Choose the <b>Li</b> (lithium) salt. The flame turns red.', chip('Li'), 'click', null, 3600],
      ['Press <b>Through the spectroscope</b> to split the light of the flame. Lithium shows almost only one red line.', st(2, '.btn-primary'), 'click', null, 4200],
      ['Switch to <b>Sr</b> (strontium). The flame is red too, but its spectrum is very different: many more bands and a blue line.', chip('Sr'), 'click', null, 4800],
      ['Compare them on the <b>spectrum bar</b>: this is the “fingerprint” of each element.', q('.specbar')],
      ['When you are ready, press <b>Analyse an unknown sample</b> and name the element from its spectrum alone.', q('#panel-body .mystery .btn-ghost')],
    ] },
    { k: 'ana', tab: 'flame', mode: 'ana', name: 'Measure concentration', goal: 'Build a calibration curve, then find a sample’s concentration by AAS.', steps: [
      ['Choose the element to measure, here <b>Cu</b> (copper) at 324.8 nm.', chip('Cu'), 'click', null, 2000],
      ['Press <b>Measure standards</b>. The instrument draws in a blank and 5 solutions of known concentration, each giving one point.', st(3, '.btn-primary'), 'click', null, 7000],
      ['The <b>calibration curve</b> is the line that best fits the points. The closer R² is to 1, the better.', () => { const p = AL.SimAnalysis.pl; return [(p.x0 + p.x1) / 2, (p.y0 + p.y1) / 2]; }],
      ['Press <b>Measure sample</b>. The dashed line is the sample’s signal: follow it to the calibration curve, then go down to read the concentration.', st(4, '.btn-primary'), 'click', null, 3500],
      ['Enter the concentration you found and press <b>Check</b>. If the sample is beyond the standards, choose a dilution and measure again.', st(4, '.ana-ans')],
      ['Switch to <b>AES · emission</b> and measure the standards again: for copper, the emission signal is almost lost in the noise.', st(2, '.seg button', 1), 'click', null, 2500],
      ['Press <b>Measure standards</b> to compare the two methods.', st(3, '.btn-primary'), 'click', null, 7000],
    ] },
    { k: 'one', tab: 'star', mode: 'one', name: 'Starlight', goal: 'Read a star’s temperature and motion from its dark lines.', steps: [
      ['Choose a type <b>A</b> star. This type has the strongest hydrogen lines.', chip('A'), 'click', null, 2600],
      ['Press <b>Through the spectroscope</b> to spread the starlight into a spectrum.', st(2, '.btn-primary'), 'click', null, 4200],
      ['Choose a type <b>M</b> star: cooler and red, with the peak of the blackbody curve moved towards the infrared.', chip('M'), 'click', null, 3600],
      ['Drag <b>Radial velocity</b> to the right: the star recedes and all its lines shift towards the red.', st(3, '.range'), 'drag', () => +$$('#panel-body .step .range')[0].max * 0.9, 3400],
      ['Drag it to the left: the star approaches and its lines shift towards the blue. The O₂ lines of Earth’s atmosphere stay put.', st(3, '.range'), 'drag', () => +$$('#panel-body .step .range')[0].min * 0.9, 3400],
    ] },
    { k: 'bin', tab: 'star', mode: 'bin', name: 'Spectroscopic binary', goal: 'Measure the true masses of the two stars of β Aurigae.', steps: [
      ['Choose the <b>β Aur</b> system: the stars eclipse each other on every orbit, so the inclination can be measured too.', chip('β Aur'), 'click', null, 2200],
      ['Press <b>Take spectrum</b>. Each one gives the velocity of both stars at that moment.', st(2, '.btn-primary'), 'click', null, 1800],
      ['Turn on <b>Take a few spectra automatically each orbit</b> to collect enough points on the velocity plot.', st(2, '.check input'), 'click', null, 20000, () => S().meas.length >= 16 && S().coverage() >= 0.95],
      ['Drag <b>Model i</b> until the dashed line matches the dips in brightness. The text below tells you when it fits.', st(3, '.range'), 'drag', () => S().sys().i, 3400],
      ['Read the masses of the two stars in the <b>Weigh two stars</b> box.', q('#panel-body .bin-res')],
    ] },
    { k: 'exo', tab: 'star', mode: 'exo', name: 'Exoplanet hunt', goal: 'Rediscover the planet 51 Pegasi b from the wobble of its star.', steps: [
      ['Choose the star <b>51 Peg</b>.', chip('51 Peg'), 'click', null, 1800],
      ['Choose <b>Fast</b> so you do not have to wait long.', st(2, '.seg button', 2), 'click', null, 900],
      ['Turn on <b>Automatic: once per night</b>. Each night adds one velocity measurement of the star; you need about 20 nights.', st(2, '.check input'), 'click', null, 30000, () => S().xMeas.length >= 22],
      ['Click the <b>highest peak</b> of the periodogram, below the velocity plot. That is the period that fits the data best.', () => S().xPgPoint(S().exo().P), 'canvas', null, 2600],
      ['Choose <b>Folded by period</b>: with the right period, the points line up into a sine curve.', st(3, '.seg button', 1), 'click', null, 2800],
      ['Drag <b>Semi-amplitude K</b> until the sine curve matches the points.', st(4, '.range'), 'drag', () => S().exo().K, 3200],
      ['The planet’s minimum mass and distance appear in the <b>Results</b> box.', q('#panel-body .bin-res')],
    ] },
    { k: 'hub', tab: 'gal', mode: 'hub', name: 'Hubble’s law', goal: 'Measure the redshift of several galaxies to find the Hubble constant.', steps: [
      ['Choose the <b>Coma</b> galaxy cluster.', chip('Coma'), 'click', null, 2200],
      ['Drag <b>Trial velocity</b> until the reference lines sit on the dark lines in the galaxy’s spectrum.', st(2, '.range'), 'drag', () => G().gal().v, 2600],
      ['Press <b>Record on the Hubble diagram</b>. Each galaxy is one point.', st(2, '.btn-primary'), 'click', null, 2600],
      ['Repeat with a more distant galaxy, for example <b>1990af</b>.', chip('1990af'), 'click', null, 1800],
      ['The lines of a more distant galaxy are shifted further to the red, so you must drag further to match them.', st(2, '.range'), 'drag', () => G().gal().v, 2200],
      ['Record this point too. The challenge needs at least 6 galaxies.', st(2, '.btn-primary'), 'click', null, 2400],
      ['Drag <b>Hubble constant H₀</b> until the straight line passes through the points.', st(3, '.range'), 'drag', 76, 3000],
      ['Choose <b>3D map</b> to see where the galaxies are in space.', st(1, '.seg button', 1), 'click', null, 5000],
    ] },
    { k: 'rot', tab: 'gal', mode: 'rot', name: 'Rotation curve', goal: 'Discover dark matter from how fast the galaxy NGC 3198 rotates.', steps: [
      ['Drag to rotate the <b>3D galaxy</b>, or use the view buttons. Enlarge makes the box bigger.', q('.r3d')],
      ['Press <b>Measure velocities</b> to measure the 21 cm line of hydrogen gas at the slit position.', st(2, '.btn-primary'), 'click', null, 2200],
      ['Drag <b>Slit position</b> further from the centre.', st(2, '.range'), 'drag', 12, 1200],
      ['Measure again.', st(2, '.btn-primary'), 'click', null, 1800],
      ['Drag close to the <b>edge</b>, then measure.', st(2, '.range'), 'drag', 36, 1000],
      ['With three points or more, the <b>Measure all remaining positions</b> button appears.', st(2, '.btn-primary'), 'click', null, 1800],
      ['Press it to get the whole rotation curve.', st(2, '.btn-ghost'), 'click', null, 2800],
      ['Drag <b>Stellar mass Υ⋆</b>. Whatever you choose, stars and gas cannot hold on to an edge that rotates this fast.', st(3, '.range'), 'drag', 0.5, 2800],
      ['Turn on <b>Include a dark matter halo</b>.', st(4, '.check input'), 'click', null, 2400],
      ['Adjust <b>V∞</b> so the edge matches the measurements.', st(4, '.range', 0), 'drag', 140, 1600],
      ['Adjust <b>Rc</b> so the inner part matches. Once it fits, the panel reports the mean deviation.', st(4, '.range', 1), 'drag', 2.25, 3600],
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
        h('button', { type: 'button', class: 'btn-primary gd-play', onclick: () => run(L) }, '▶ Watch the demo')),
      h('ol', { class: 'howto steps-cards' }, L.steps.map((s, i) => h('li', null, h('span', { class: 'hn' }, String(i + 1)), h('div', { html: s[0] })))),
      L.tab ? h('p', { class: 'note' }, 'The demo resets this experiment, so any measurements you have here will be lost. The Notebook does not record demo results.') : '');
    $('#dlg-help .modal-body').scrollTop = 0;
    const on = $('#gd-nav [aria-selected="true"]'), nav = $('#gd-nav'); nav.scrollLeft = on.offsetLeft - nav.offsetLeft - 40;
  }
  function mount() {
    const item = (k, name) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => paint(k) }, name);
    $('#gd-nav').append(item('start', 'Start'), ...LABS.map((l) => item(l.k, l.name)));
    $('#gd-tour').addEventListener('click', () => run(LABS[0]));
    paint('start');
  }

  // ---------- Làm mẫu ----------
  let tok = null;
  const STOP = {};
  const hand = h('div', { class: 'gd-hand', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="M5 2.5 19 13l-6.2.9 3.4 6.4-2.8 1.4-3.3-6.5L5 19.500z" fill="#fff" stroke="#0a0d14" stroke-width="1.5" stroke-linejoin="round"/></svg>' });
  const ring = h('div', { class: 'gd-ring', 'aria-hidden': 'true' });
  const card = h('div', { class: 'gd-card', role: 'region', 'aria-label': 'Step-by-step demo' });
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
    const pause = b(T.paused ? 'Resume' : 'Pause', () => setPause(!T.paused)); T.pauseBtn = pause;
    card.replaceChildren(
      h('div', { class: 'gd-h' }, h('b', null, L.name), h('span', null, end ? 'Xong' : `${i + 1}/${n}`), h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Leave the demo', onclick: () => stop() }, '✕')),
      h('p', { 'aria-live': 'polite', html: end ? (L.tab ? 'Your turn. The experiment will be reset so you can do it yourself from the start.' : 'You now know the main parts. Choose an experiment to see its detailed steps.') : L.steps[i][0] }),
      h('div', { class: 'gd-bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${(Math.min(i + (end ? 0 : 1), n) / n) * 100}%` } })),
      end ? h('div', { class: 'gd-f' }, b('Watch again', () => run(L)), b('Other guides', () => { stop(); open(L.k); }), L.tab ? b('Try it myself', () => stop(), 'btn-ghost gd-main') : '')
        : h('div', { class: 'gd-f' }, pause, b('Next step →', () => { setPause(false); T.skip = true; }, 'btn-ghost gd-main')));
  }
  function setPause(p) { if (!tok) return; tok.paused = p; if (tok.pauseBtn) tok.pauseBtn.textContent = p ? 'Resume' : 'Pause'; }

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
