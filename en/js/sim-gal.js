// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — Mô phỏng 5: THIÊN HÀ
 * Hai chế độ dùng chung khung của sim-star.js: Định luật Hubble (sim-hubble.js) và Đường cong quay (sim-rot.js).
 * AL.SimGal thừa hưởng các hàm vẽ, bố cục của AL.SimStar nhưng giữ trạng thái riêng. */
(function () {
  'use strict';
  const AL = window.AL, STAR = AL.SimStar, MODES = AL.StarModes;
  const OWN = ['hub', 'rot'];
  const G = (AL.SimGal = Object.create(STAR));
  Object.assign(G, {
    id: 'gal', mode: 'hub', seen: {}, waves: [], myst: null, refHover: null, W: 0, H: 0,
    opt: { planck: true, earth: true, waves: true, names: true }, earthA: 1, stars: new AL.Stars(120, 77),
    explainEl: null, slider: null,
  });
  G.init = function () {};
  G.modePick = function () {
    const el = AL.ui.seg([['hub', 'Hubble’s law'], ['rot', 'Rotation curve']], this.mode, (v) => this.setMode(v));
    el.classList.add('seg-top'); el.setAttribute('aria-label', 'Experiment mode');
    return el;
  };
  G.setMode = function (mode, quiet) { if (OWN.includes(mode)) STAR.setMode.call(this, mode, quiet); };
  G.subs = ['hub', 'rot'];
  G.reset = function () {
    const m = this.M(); if (m && m.show) m.show.call(this, false);
    this.opt = { planck: true, earth: true, waves: true, names: true }; this.seen = {}; this.mode = 'hub';
    for (const k of OWN) MODES[k].reset.call(this);
  };
})();
