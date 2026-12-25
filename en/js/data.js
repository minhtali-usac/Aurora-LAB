// TỰ SINH bởi tools/build-en.mjs — đừng sửa tay.
/* Aurora-LAB — CƠ SỞ DỮ LIỆU DUY NHẤT cho nguyên tố, mức năng lượng và vạch phổ.
 *
 * Quy ước
 *  - nm : bước sóng trong không khí (nm). Dưới 200 nm là bước sóng chân không.
 *  - E  : năng lượng của mức (eV), tính từ trạng thái cơ bản.
 *  - x  : khả năng được kích thích lên mức đó khi bấm "Cấp năng lượng" (tương đối).
 *  - p  : trọng số tương đối của các chuyển mức xuất phát từ cùng một mức
 *         (x và p là trọng số dùng cho hoạt cảnh, không phải hệ số Einstein).
 *  - nr : chuyển mức không bức xạ (mất năng lượng do va chạm).
 *  - src: 'NIST' = vạch nguyên tử theo NIST ASD; '≈' = dải phân tử (ghi vị trí cực đại).
 */
(function () {
  'use strict';
  const AL = (window.AL = window.AL || {});

  const species = {
    O: {
      sym: 'O', name: 'Oxygen', vi: 'oxi', color: '#7dff72', Z: 8, core: [2, 5], ion: 13.618,
      note: 'Oxygen (Z = 8, configuration 1s²2s²2p⁴). The 2p⁴ configuration gives three terms: ³P, ¹D and ¹S. The ¹S → ¹D (557.7 nm) and ¹D → ³P (630.0 nm) transitions are forbidden, so these two excited states live a long time; this is the origin of the aurora’s two signature colours.',
      levels: [
        { id: '3P', t: '³P', tl: '2p⁴ ³P (ground)', E: 0 },
        { id: '1D', t: '¹D', tl: '2p⁴ ¹D', E: 1.967, x: 0.4, meta: true, tau: '≈ 134 s' },
        { id: '1S', t: '¹S', tl: '2p⁴ ¹S', E: 4.19, x: 0.6, meta: true, tau: '≈ 0.75 s' },
      ],
      trans: [
        { u: '1S', l: '1D', nm: 557.7, p: 0.95, name: 'auroral green line', d: 'The most common auroral colour. It is a forbidden line: the ¹S state lives about 0.75 s before radiating.' },
        { u: '1S', l: '3P', nm: 297.2, p: 0.05, d: 'An ultraviolet line, very rare.' },
        { u: '1D', l: '3P', nm: 630.0, p: 0.76, name: 'auroral red line', d: 'The ¹D state lives about 134 s, so it can only radiate at great altitude (> 200 km), where the gas is thin enough that the excitation energy is not lost in collisions.' },
        { u: '1D', l: '3P', nm: 636.4, p: 0.24, d: 'A weaker red line, also from ¹D like the 630.0 nm line but ending on the ³P₁ sublevel.' },
      ],
    },

    H: {
      sym: 'H', name: 'Hydrogen', vi: 'hydrogen', color: '#ff6f91', Z: 1, core: [], ion: 13.606,
      axis: [[0, 0.7, 0.12], [9.75, 13.75, 0.88]],
      note: 'Hydrogen (Z = 1) is a one-electron system whose levels follow $E_n = -\\dfrac{13.6}{n^2}\\ \\mathrm{eV}$. Transitions down to n = 2 form the Balmer series in the visible range.',
      levels: [
        { id: 'n1', t: 'n = 1', tl: 'n = 1 (ground)', E: 0 },
        { id: 'n2', t: 'n = 2', E: 10.204, x: 0.1 },
        { id: 'n3', t: 'n = 3', E: 12.094, x: 0.34 },
        { id: 'n4', t: 'n = 4', E: 12.755, x: 0.26 },
        { id: 'n5', t: 'n = 5', E: 13.061, x: 0.18 },
        { id: 'n6', t: 'n = 6', E: 13.228, x: 0.12 },
      ],
      trans: [
        { u: 'n2', l: 'n1', nm: 121.6, p: 1, name: 'Lyman α', d: 'Hydrogen’s strongest line, in the far ultraviolet; the atmosphere absorbs it, so only space telescopes can see it.' },
        { u: 'n3', l: 'n1', nm: 102.6, p: 0.3, name: 'Lyman β' },
        { u: 'n4', l: 'n1', nm: 97.3, p: 0.3, name: 'Lyman γ' },
        { u: 'n5', l: 'n1', nm: 95.0, p: 0.3, name: 'Lyman δ' },
        { u: 'n6', l: 'n1', nm: 93.8, p: 0.3, name: 'Lyman ε' },
        { u: 'n3', l: 'n2', nm: 656.3, p: 0.7, name: 'Hα (Balmer)', d: 'Astronomy’s most famous red line: emission nebulae such as the Orion Nebula (M42) glow pink-red because of it.' },
        { u: 'n4', l: 'n2', nm: 486.1, p: 0.5, name: 'Hβ (Balmer)', d: 'The blue line of the Balmer series.' },
        { u: 'n5', l: 'n2', nm: 434.0, p: 0.5, name: 'Hγ (Balmer)', d: 'The violet-blue line of the Balmer series.' },
        { u: 'n6', l: 'n2', nm: 410.2, p: 0.5, name: 'Hδ (Balmer)', d: 'A violet line near the edge of what the eye can see.' },
        { u: 'n4', l: 'n3', nm: 1875.1, p: 0.2, name: 'Paschen α', d: 'The Paschen series (transitions down to n = 3) lies in the infrared.' },
        { u: 'n5', l: 'n3', nm: 1281.8, p: 0.2, name: 'Paschen β' },
        { u: 'n6', l: 'n3', nm: 1093.8, p: 0.2, name: 'Paschen γ' },
      ],
    },

    Na: {
      sym: 'Na', name: 'Sodium', vi: 'natri', color: '#ffb43b', Z: 11, core: [2, 8], ion: 5.139,
      note: 'Sodium (Z = 11, configuration [Ne]3s¹). The valence electron’s transitions all pass through 3p before returning to 3s, so the emission spectrum is dominated by the D doublet at 589.0 / 589.6 nm.',
      levels: [
        { id: '3s', t: '3s', tl: '3s ²S (ground)', E: 0 },
        { id: '3p', t: '3p', tl: '3p ²P', E: 2.104, x: 0.5 },
        { id: '4s', t: '4s', tl: '4s ²S', E: 3.191, x: 0.1 },
        { id: '3d', t: '3d', tl: '3d ²D', E: 3.617, x: 0.15 },
        { id: '5s', t: '5s', tl: '5s ²S', E: 4.116, x: 0.1 },
        { id: '4d', t: '4d', tl: '4d ²D', E: 4.284, x: 0.15 },
      ],
      trans: [
        { u: '3p', l: '3s', nm: 589.0, p: 1, name: 'D line', d: 'Sodium’s D line is really a doublet at 589.0 and 589.6 nm, split by the fine structure of 3p. It is the yellow-orange of sodium lamps and of NaCl in a flame.' },
        { u: '4s', l: '3p', nm: 1138.2, p: 1 },
        { u: '3d', l: '3p', nm: 818.3, p: 1 },
        { u: '5s', l: '3p', nm: 616.1, p: 1, d: 'A weak orange line (5s → 3p).' },
        { u: '4d', l: '3p', nm: 568.8, p: 1, d: 'A weak yellow-green line (4d → 3p).' },
      ],
    },

    Li: {
      sym: 'Li', name: 'Lithium', vi: 'liti', color: '#ff3d6e', Z: 3, core: [2], ion: 5.392,
      note: 'Lithium (Z = 3, configuration [He]2s¹). The 2p → 2s resonance transition gives the carmine 670.8 nm line that sets lithium’s characteristic flame colour.',
      levels: [
        { id: '2s', t: '2s', tl: '2s ²S (ground)', E: 0 },
        { id: '2p', t: '2p', tl: '2p ²P', E: 1.848, x: 0.55 },
        { id: '3s', t: '3s', tl: '3s ²S', E: 3.373, x: 0.15 },
        { id: '3d', t: '3d', tl: '3d ²D', E: 3.879, x: 0.2 },
        { id: '4d', t: '4d', tl: '4d ²D', E: 4.541, x: 0.1 },
      ],
      trans: [
        { u: '2p', l: '2s', nm: 670.8, p: 1, d: 'The carmine line behind lithium’s characteristic flame colour.' },
        { u: '3s', l: '2p', nm: 812.6, p: 1 },
        { u: '3d', l: '2p', nm: 610.4, p: 1, d: 'An orange line, much weaker than 670.8 nm.' },
        { u: '4d', l: '2p', nm: 460.3, p: 1, d: 'A very weak blue line.' },
      ],
    },

    K: {
      sym: 'K', name: 'Potassium', vi: 'kali', color: '#c79bff', Z: 19, core: [2, 8, 8], ion: 4.341,
      note: 'Potassium (Z = 19, configuration [Ar]4s¹). The 766.5 / 769.9 nm resonance lines sit at the edge of the infrared and, with the violet 404.4 nm line, give the flame its pale lilac colour.',
      levels: [
        { id: '4s', t: '4s', tl: '4s ²S (ground)', E: 0 },
        { id: '4p', t: '4p', tl: '4p ²P', E: 1.615, x: 0.55 },
        { id: '5s', t: '5s', tl: '5s ²S', E: 2.607, x: 0.15 },
        { id: '5p', t: '5p', tl: '5p ²P', E: 3.064, x: 0.2 },
        { id: '6s', t: '6s', tl: '6s ²S', E: 3.403, x: 0.1 },
      ],
      trans: [
        { u: '4p', l: '4s', nm: 766.5, p: 1, d: 'A deep red line (doublet with 769.9 nm) at the edge of the infrared, where the eye is insensitive.' },
        { u: '5s', l: '4p', nm: 1252.2, p: 1 },
        { u: '5p', l: '4s', nm: 404.4, p: 0.4, d: 'A violet line; together with the deep red it makes potassium’s lilac flame.' },
        { u: '5p', l: '5s', nm: 2712.6, p: 0.6 },
        { u: '6s', l: '4p', nm: 693.9, p: 0.6, d: 'A weak red line.' },
        { u: '6s', l: '5p', nm: 3650.0, p: 0.4 },
      ],
    },

    Ca: {
      sym: 'Ca', name: 'Calcium', vi: 'canxi', color: '#ff7a2f', Z: 20, core: [2, 8, 8, 1], ion: 6.113,
      note: 'Calcium (Z = 20, configuration [Ar]4s²). The atomic resonance line is 422.7 nm; the brick-red flame comes mainly from CaOH molecules formed in the flame.',
      levels: [
        { id: '1S', t: '¹S₀', tl: '4s² ¹S₀ (ground)', E: 0 },
        { id: '3P', t: '³P₁', tl: '4s4p ³P₁', E: 1.886, x: 0.2, meta: true, tau: '≈ 0.4 ms' },
        { id: '1P', t: '¹P₁', tl: '4s4p ¹P₁', E: 2.933, x: 0.55 },
        { id: '3S', t: '³S₁', tl: '4s5s ³S₁', E: 3.91, x: 0.25 },
      ],
      trans: [
        { u: '1P', l: '1S', nm: 422.7, p: 1, d: 'The strongest line of atomic calcium.' },
        { u: '3P', l: '1S', nm: 657.3, p: 1, d: 'An intercombination transition (the spin multiplicity changes), so it is very weak.' },
        { u: '3S', l: '3P', nm: 616.2, p: 0.55, d: 'An orange-red triplet at 610.3 / 612.2 / 616.2 nm (³S → ³P).' },
        { u: '3S', l: '3P', nm: 612.2, p: 0.3 },
        { u: '3S', l: '3P', nm: 610.3, p: 0.15 },
      ],
    },

    Sr: {
      sym: 'Sr', name: 'Strontium', vi: 'stronti', color: '#ff3048', Z: 38, core: [2, 8, 18, 8, 1], ion: 5.695,
      note: 'Strontium (Z = 38, configuration [Kr]5s²). The atomic resonance line is 460.7 nm; the crimson flame comes mainly from SrOH molecular bands.',
      levels: [
        { id: '1S', t: '¹S₀', tl: '5s² ¹S₀ (ground)', E: 0 },
        { id: '3P', t: '³P₁', tl: '5s5p ³P₁', E: 1.798, x: 0.25, meta: true, tau: '≈ 21 µs' },
        { id: '1P', t: '¹P₁', tl: '5s5p ¹P₁', E: 2.69, x: 0.5 },
        { id: '3S', t: '³S₁', tl: '5s6s ³S₁', E: 3.6, x: 0.25 },
      ],
      trans: [
        { u: '1P', l: '1S', nm: 460.7, p: 1, d: 'The strongest line of atomic strontium. Although the flame is red, the spectrum still shows this blue line.' },
        { u: '3P', l: '1S', nm: 689.3, p: 1, d: 'An intercombination transition; a very narrow line.' },
        { u: '3S', l: '3P', nm: 707.0, p: 0.55, d: 'A red triplet at 679.1 / 687.8 / 707.0 nm (³S → ³P).' },
        { u: '3S', l: '3P', nm: 687.8, p: 0.33 },
        { u: '3S', l: '3P', nm: 679.1, p: 0.12 },
      ],
    },

    Ba: {
      sym: 'Ba', name: 'Barium', vi: 'bari', color: '#b6ff5c', Z: 56, core: [2, 8, 18, 18, 8, 1], ion: 5.212,
      note: 'Barium (Z = 56, configuration [Xe]6s²). The 553.5 nm resonance line and the BaOH and BaCl bands give an apple-green flame.',
      levels: [
        { id: '1S', t: '¹S₀', tl: '6s² ¹S₀ (ground)', E: 0 },
        { id: '3P', t: '³P₁', tl: '6s6p ³P₁', E: 1.567, x: 0.3, meta: true, tau: '≈ 1.3 µs' },
        { id: '1P', t: '¹P₁', tl: '6s6p ¹P₁', E: 2.239, x: 0.7 },
      ],
      trans: [
        { u: '1P', l: '1S', nm: 553.5, p: 1, d: 'The strongest line of atomic barium.' },
        { u: '3P', l: '1S', nm: 791.1, p: 1, d: 'An intercombination line in the near infrared.' },
      ],
    },

    Cu: {
      sym: 'Cu', name: 'Copper', vi: 'copper', color: '#36e6c4', Z: 29, core: [2, 8, 18], ion: 7.726,
      note: 'Copper (Z = 29, configuration [Ar]3d¹⁰4s¹). The spectrum has a green group at 510.6 / 515.3 / 521.8 nm. The two ²D levels (3d⁹4s²) are metastable; in a flame they lose energy through collisions instead of radiating.',
      levels: [
        { id: '2S', t: '4s ²S', tl: '3d¹⁰4s ²S (ground)', E: 0 },
        { id: 'D52', t: '²D₅/₂', tl: '3d⁹4s² ²D₅/₂', E: 1.389, meta: true, tau: 'very long' },
        { id: 'D32', t: '²D₃/₂', tl: '3d⁹4s² ²D₃/₂', E: 1.642, meta: true, tau: 'very long' },
        { id: '4p', t: '4p ²P', tl: '3d¹⁰4p ²P', E: 3.8, x: 0.6 },
        { id: '4d', t: '4d ²D', tl: '3d¹⁰4d ²D', E: 6.19, x: 0.4 },
      ],
      trans: [
        { u: '4p', l: '2S', nm: 324.8, p: 0.6, d: 'An ultraviolet line, copper’s strongest.' },
        { u: '4p', l: 'D52', nm: 510.6, p: 0.25, d: 'The green 510.6 nm line.' },
        { u: '4p', l: 'D32', nm: 578.2, p: 0.15, d: 'The yellow 578.2 nm line.' },
        { u: '4d', l: '4p', nm: 521.8, p: 0.55, d: 'A green 521.8 nm line (4d → 4p).' },
        { u: '4d', l: '4p', nm: 515.3, p: 0.45, d: 'A green 515.3 nm line (4d → 4p).' },
        { u: 'D52', l: '2S', nr: true, p: 1 },
        { u: 'D32', l: '2S', nr: true, p: 1 },
      ],
    },

    N2p: {
      sym: 'N₂⁺', name: 'Molecular nitrogen ion', vi: 'molecular nitrogen ion', color: '#9a86ff', model: 'molecule', core: [], ion: null,
      note: 'In the aurora, energetic electrons ionise N₂ molecules, producing N₂⁺ in the excited B²Σu⁺ state. It radiates almost immediately (about 60 ns) in the first negative system at 391.4 and 427.8 nm.',
      levels: [
        { id: 'X0', t: 'X v=0', tl: 'X²Σg⁺, v = 0 (ground)', E: 0 },
        { id: 'X1', t: 'X v=1', tl: 'X²Σg⁺, v = 1 (vibration)', E: 0.27 },
        { id: 'X2', t: 'X v=2', tl: 'X²Σg⁺, v = 2 (vibration)', E: 0.535 },
        { id: 'B0', t: 'B v=0', tl: 'B²Σu⁺, v = 0', E: 3.168, x: 1 },
      ],
      trans: [
        { u: 'B0', l: 'X0', nm: 391.4, p: 0.65, name: 'first negative band (0–0)', d: 'A violet line close to the ultraviolet; faint to the eye but clear to cameras.' },
        { u: 'B0', l: 'X1', nm: 427.8, p: 0.28, name: 'first negative band (0–1)', d: 'The violet-blue along the lower edge of bright auroral bands.' },
        { u: 'B0', l: 'X2', nm: 470.9, p: 0.07, name: 'first negative band (0–2)', d: 'A weak blue line.' },
        { u: 'X1', l: 'X0', nr: true, p: 1 },
        { u: 'X2', l: 'X1', nr: true, p: 1 },
      ],
    },
  };

  // Thử nghiệm ngọn lửa: màu lửa nhìn thấy + vạch/dải phát xạ (I: cường độ tương đối, w: bề rộng dải, nm).
  const flame = {
    Na: { salt: 'NaCl', look: 'bright yellow-orange', glow: '#ffb02a', bright: 1.15,
      lines: [{ nm: 589.0, I: 1 }, { nm: 589.6, I: 0.55, d: 'The D₁ line, paired with 589.0 nm.' }],
      tip: 'The 589.0 / 589.6 nm D doublet is so strong that it swamps the colour of most other elements.' },
    Li: { salt: 'LiCl', look: 'carmine red', glow: '#ff2f61', bright: 1,
      lines: [{ nm: 670.8, I: 1 }, { nm: 610.4, I: 0.18 }, { nm: 460.3, I: 0.05 }],
      tip: 'One very strong red line at 670.8 nm, almost on its own.' },
    K: { salt: 'KCl', look: 'pale lilac', glow: '#c6a4ff', bright: 0.72,
      lines: [{ nm: 766.5, I: 1 }, { nm: 769.9, I: 0.6, d: 'Paired with 766.5 nm.' }, { nm: 404.4, I: 0.38 }, { nm: 404.7, I: 0.2, d: 'Paired with 404.4 nm.' }],
      tip: 'Both ends of the spectrum: a deep red line near 767 nm and a violet line near 404 nm. If sodium is mixed in, view through blue cobalt glass to block the yellow.' },
    Ca: { salt: 'CaCl₂', look: 'brick red – orange', glow: '#ff6a26', bright: 0.95,
      lines: [{ nm: 422.7, I: 0.35 }, { nm: 554, I: 0.6, w: 12, mol: 'CaOH' }, { nm: 622, I: 1, w: 18, mol: 'CaOH' }],
      tip: 'A broad orange-red band around 622 nm and a green band around 554 nm from CaOH.' },
    Sr: { salt: 'SrCl₂', look: 'crimson', glow: '#ff1f3a', bright: 1,
      lines: [{ nm: 460.7, I: 0.35 }, { nm: 606, I: 0.55, w: 10, mol: 'SrOH' }, { nm: 662, I: 1, w: 30, mol: 'SrOH / SrCl' }],
      tip: 'A broad red band at 640–690 nm, an orange band near 606 nm and a blue line at 460.7 nm. Quite unlike lithium’s single red line.' },
    Ba: { salt: 'BaCl₂', look: 'apple green', glow: '#b9ff66', bright: 0.9,
      lines: [{ nm: 553.5, I: 0.7 }, { nm: 487, I: 0.35, w: 6, mol: 'BaOH' }, { nm: 513, I: 0.8, w: 8, mol: 'BaOH' }, { nm: 524, I: 1, w: 6, mol: 'BaCl' }],
      tip: 'A cluster of green lines and bands at 510–555 nm.' },
    Cu: { salt: 'CuCl₂', look: 'blue-green', glow: '#2fe8c2', bright: 0.95,
      lines: [{ nm: 510.6, I: 0.55 }, { nm: 515.3, I: 0.45 }, { nm: 521.8, I: 0.6 }, { nm: 435, I: 0.6, w: 30, mol: 'CuCl' }, { nm: 535, I: 0.5, w: 24, mol: 'CuOH' }],
      tip: 'A green triplet at 510–522 nm plus a broad blue CuCl band.' },
    // Các mẫu dưới đây: vạch nguyên tử theo cẩm nang NIST (assets/data/elements.js), dải BO₂ theo tài liệu quang kế ngọn lửa
    Rb: { salt: 'RbCl', look: 'red-violet', glow: '#d77bd8', bright: 0.72,
      lines: [{ nm: 780.0, I: 1 }, { nm: 794.8, I: 0.6 }, { nm: 420.2, I: 0.42 }, { nm: 421.6, I: 0.25 }],
      tip: 'Similar to potassium: deep red at 780.0 nm at one end, violet at the other. Rubidium’s violet pair lies at 420.2 / 421.6 nm, potassium’s at 404 nm.' },
    Cs: { salt: 'CsCl', look: 'blue-violet', glow: '#8a93ff', bright: 0.75,
      lines: [{ nm: 455.5, I: 1 }, { nm: 459.3, I: 0.5 }, { nm: 852.1, I: 1 }, { nm: 894.3, I: 0.6 }],
      tip: 'A blue pair at 455.5 / 459.3 nm. The two strongest lines, 852.1 and 894.3 nm, are infrared, so the eye cannot see them.' },
    In: { salt: 'InCl₃', look: 'indigo', glow: '#5a5cff', bright: 0.9,
      lines: [{ nm: 451.1, I: 1 }, { nm: 410.2, I: 0.6 }],
      tip: 'An indigo line at 451.1 nm and a violet line at 410.2 nm. The element was discovered in 1863 through its indigo line and named after that colour.' },
    Tl: { salt: 'TlCl', look: 'vivid green', glow: '#5dff5a', bright: 1,
      lines: [{ nm: 535.0, I: 1 }, { nm: 377.6, I: 0.5 }],
      tip: 'A single green line at 535.0 nm, alone in the visible range. Thallium is highly toxic: view it only in the simulation and never try this test yourself.' },
    Pb: { salt: 'PbCl₂', look: 'pale bluish white', glow: '#c3d2ff', bright: 0.65,
      lines: [{ nm: 405.8, I: 0.7 }, { nm: 368.3, I: 0.6 }, { nm: 364.0, I: 0.3 }],
      tip: 'The violet line at 405.8 nm sits at the very edge of the visible range, so the flame colour is faint and hard to recognise by eye. Lead is toxic: view it only in the simulation.' },
    B: { salt: 'H₃BO₃', look: 'bright green', glow: '#7dff7a', bright: 0.95,
      lines: [{ nm: 452, I: 0.15, w: 12, mol: 'BO₂' }, { nm: 471, I: 0.3, w: 12, mol: 'BO₂' }, { nm: 493, I: 0.55, w: 12, mol: 'BO₂' }, { nm: 518, I: 0.85, w: 14, mol: 'BO₂' }, { nm: 546, I: 1, w: 14, mol: 'BO₂' }, { nm: 580, I: 0.6, w: 14, mol: 'BO₂' }],
      tip: 'A series of fairly evenly spaced BO₂ molecular bands from 452 to 580 nm. The boron atom itself has no strong visible line.' },
  };
  const FLAME_ORDER = ['Na', 'Cu', 'Sr', 'Ba', 'K', 'Li', 'Ca', 'Rb', 'Cs', 'In', 'Tl', 'Pb', 'B'];

  // Lửa đèn khí chưa có muối: gốc CH và C₂ (dải Swan).
  const extra = {
    fuel: { sym: 'CH·C₂', name: 'Fuel gas', vi: 'gas burner flame', color: '#5b8cff',
      lines: [{ nm: 431.4, I: 0.5, w: 4, mol: 'CH', d: 'The CH radical band: the blue of a gas burner flame.' }, { nm: 516.5, I: 0.4, w: 5, mol: 'C₂ (Swan bands)', d: 'A Swan band of the C₂ molecule.' }, { nm: 473.7, I: 0.22, w: 5, mol: 'C₂ (Swan bands)', d: 'A Swan band of the C₂ molecule.' }] },
  };

  // Các vạch cực quang dùng trong mô phỏng độ cao (alt: độ cao phát xạ, giá trị gần đúng).
  const aurora = [
    { id: 'O-557.7', sp: 'O', group: 'green', alt: '≈ 100–150 km', eye: 1.0 },
    { id: 'O-630.0', sp: 'O', group: 'red', alt: '> 200 km', eye: 0.75 },
    { id: 'O-636.4', sp: 'O', group: 'red', alt: '> 200 km', eye: 0.75 },
    { id: 'N2p-427.8', sp: 'N2p', group: 'violet', alt: '≈ 90–110 km', eye: 0.55 },
    { id: 'N2p-391.4', sp: 'N2p', group: 'violet', alt: '≈ 90–110 km', eye: 0.15 },
  ];

  // ---------- Đọc phổ sao ----------
  // Bảy loại quang phổ Harvard, nóng nhất → nguội nhất. range, look, key, ex theo Fraknoi và cs. (2022),
  // Astronomy 2e, bảng 17.2. T là nhiệt độ ĐẠI DIỆN (nằm trong range) dùng để vẽ phổ liên tục theo vật đen;
  // riêng loại G dùng nhiệt độ hiệu dụng danh định của Mặt Trời, 5 772 K (IAU 2015, nghị quyết B3).
  const stars = {
    sO: { sym: 'O', name: 'O-type star', vi: 'hottest', look: 'blue', T: 35000, range: 'above 30 000 K', ex: '10 Lacertae (O9 V)', key: 'ionized helium (He II) lines, weak hydrogen' },
    sB: { sym: 'B', name: 'B-type star', look: 'blue-white', T: 15000, range: '10 000–30 000 K', ex: 'Rigel (B8 Ia), Spica (B1 III–IV)', key: 'neutral helium (He I) lines, strong hydrogen' },
    sA: { sym: 'A', name: 'A-type star', look: 'white', T: 9000, range: '7 500–10 000 K', ex: 'Vega (A0 V), Sirius (A1 V)', key: 'the strongest hydrogen lines of all seven classes' },
    sF: { sym: 'F', name: 'F-type star', look: 'yellow-white', T: 6700, range: '6 000–7 500 K', ex: 'Procyon (F5 IV–V), Canopus', key: 'hydrogen still strong, Ca II H and K growing' },
    sG: { sym: 'G', name: 'G-type star', vi: 'like the Sun', look: 'yellow', T: 5772, range: '5 200–6 000 K', ex: 'the Sun (G2 V), Capella', key: 'very strong Ca II H and K, many metal lines (Fe, Mg, Na)' },
    sK: { sym: 'K', name: 'K-type star', look: 'orange', T: 4400, range: '3 700–5 200 K', ex: 'Arcturus (K1.5 III), Aldebaran (K5 III)', key: 'strong neutral metal lines, very weak hydrogen' },
    sM: { sym: 'M', name: 'M-type star', vi: 'coolest', look: 'red', T: 3300, range: '2 400–3 700 K', ex: 'Betelgeuse (M1–M2 Ia–ab), Antares (M1.5 Iab)', key: 'dominated by TiO molecular bands' },
  };
  const STAR_ORDER = Object.keys(stars);

  // Vạch hấp thụ trong phổ sao (bước sóng trong không khí theo NIST ASD; dải phân tử ghi vị trí đầu dải).
  //  k   : độ sâu tương đối theo loại [O, B, A, F, G, K, M]. Đây là XU HƯỚNG định tính theo Gray & Corbally (2009)
  //        và bảng 17.2 của Astronomy 2e, dùng cho mô phỏng, không phải độ sâu đo được.
  //  w   : dải phân tử (nm). TiO và O₂ có mép sắc ở phía xanh (đầu dải) rồi nhạt dần về phía đỏ.
  //  fr  : ký hiệu Fraunhofer (1814). tell: vạch do khí quyển Trái Đất hấp thụ, không dịch theo chuyển động của sao.
  const BALMER = [0.3, 0.65, 1, 0.7, 0.4, 0.2, 0.08];
  const starLines = [
    { sp: 'CaII', nm: 393.4, lab: 'Ca II K', fr: 'K', k: [0.05, 0.1, 0.35, 0.8, 0.95, 0.95, 0.8], d: 'The K line of ionized calcium (Ca⁺). Together with the H line at 396.8 nm it is the darkest pair of lines in the solar spectrum.' },
    { sp: 'CaII', nm: 396.8, lab: 'Ca II H', fr: 'H', k: [0.05, 0.1, 0.3, 0.75, 0.9, 0.9, 0.75], d: 'The H line of ionized calcium (Ca⁺), the partner of the K line at 393.4 nm.' },
    { sp: 'H', nm: 410.2, lab: 'Hδ', fr: 'h', k: BALMER },
    { sp: 'Ca', nm: 422.7, lab: 'Ca I', fr: 'g', k: [0, 0, 0.03, 0.15, 0.35, 0.7, 0.85], d: 'A line of neutral calcium. The cooler the star, the less its calcium is ionized, so the stronger this line.' },
    { sp: 'CH', nm: 430.8, w: 1.5, lab: 'G band', fr: 'G', k: [0, 0, 0, 0.2, 0.55, 0.6, 0.3], d: 'The G band: a cluster of lines of the CH radical (blended with some iron and calcium lines), a familiar mark of G- and K-type stars.' },
    { sp: 'H', nm: 434.0, lab: 'Hγ', fr: 'G′', k: BALMER },
    { sp: 'Fe', nm: 438.4, lab: 'Fe I', fr: 'd', k: [0, 0, 0.05, 0.25, 0.45, 0.6, 0.45], d: 'One of the thousands of iron lines in the solar spectrum.' },
    { sp: 'He', nm: 447.1, lab: 'He I', k: [0.35, 0.55, 0.05, 0, 0, 0, 0], d: 'A line of neutral helium. Helium is only excited above roughly 10 000 K, so this line appears only in O- and B-type stars.' },
    { sp: 'MgII', nm: 448.1, lab: 'Mg II', k: [0.05, 0.25, 0.35, 0.15, 0.05, 0, 0], d: 'A line of ionized magnesium (Mg⁺). Comparing its strength with the He I line at 447.1 nm right next to it is the classic way to tell B-type stars from A-type stars.' },
    { sp: 'HeII', nm: 454.1, lab: 'He II', k: [0.35, 0, 0, 0, 0, 0, 0], d: 'A line of ionized helium (He⁺). Only O-type stars are hot enough to ionize helium.' },
    { sp: 'HeII', nm: 468.6, lab: 'He II', k: [0.5, 0.02, 0, 0, 0, 0, 0], d: 'The strongest He II line in the visible range, the signature of O-type stars.' },
    { sp: 'TiO', nm: 476.1, w: 6, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.03, 0.45] },
    { sp: 'H', nm: 486.1, lab: 'Hβ', fr: 'F', k: BALMER },
    { sp: 'He', nm: 492.2, lab: 'He I', k: [0.15, 0.35, 0.02, 0, 0, 0, 0], d: 'A line of neutral helium, found in O- and B-type stars.' },
    { sp: 'TiO', nm: 495.4, w: 8, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.05, 0.6] },
    { sp: 'Mg', nm: 516.7, lab: 'Mg b', fr: 'b₄', k: [0, 0, 0.05, 0.2, 0.4, 0.55, 0.45] },
    { sp: 'TiO', nm: 516.7, w: 9, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.05, 0.6] },
    { sp: 'Mg', nm: 517.3, lab: 'Mg b', fr: 'b₂', k: [0, 0, 0.08, 0.25, 0.5, 0.65, 0.5] },
    { sp: 'Mg', nm: 518.4, lab: 'Mg b', fr: 'b₁', k: [0, 0, 0.1, 0.3, 0.55, 0.75, 0.55], d: 'The magnesium b triplet (516.7 · 517.3 · 518.4 nm), very clear in the solar spectrum.' },
    { sp: 'Fe', nm: 527.0, lab: 'Fe I', fr: 'E₂', k: [0, 0, 0.05, 0.25, 0.45, 0.6, 0.45], d: 'The E₂ line of iron, one of the first Fraunhofer lines to be named.' },
    { sp: 'HeII', nm: 541.2, lab: 'He II', k: [0.3, 0, 0, 0, 0, 0, 0], d: 'A line of ionized helium, found only in O-type stars.' },
    { sp: 'TiO', nm: 544.8, w: 10, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.05, 0.7] },
    { sp: 'He', nm: 587.6, lab: 'He I', fr: 'D₃', k: [0.3, 0.45, 0.03, 0, 0, 0, 0], d: 'The yellow line of helium. In 1868 helium was discovered through this very line in sunlight, almost 30 years before it was found on Earth.' },
    { sp: 'Na', nm: 589.0, lab: 'Na D', fr: 'D₂', k: [0, 0, 0.05, 0.25, 0.6, 0.8, 0.85] },
    { sp: 'Na', nm: 589.6, lab: 'Na D', fr: 'D₁', k: [0, 0, 0.04, 0.2, 0.55, 0.75, 0.8] },
    { sp: 'TiO', nm: 615.9, w: 12, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.08, 0.75] },
    { sp: 'H', nm: 656.3, lab: 'Hα', fr: 'C', k: BALMER },
    { sp: 'He', nm: 667.8, lab: 'He I', k: [0.2, 0.3, 0.02, 0, 0, 0, 0], d: 'A line of neutral helium, right next to Hα.' },
    { sp: 'O2', nm: 686.7, w: 3, lab: 'O₂', fr: 'B', tell: true, k: 0.45 },
    { sp: 'TiO', nm: 705.4, w: 16, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.12, 0.85] },
    { sp: 'O2', nm: 759.4, w: 6, lab: 'O₂', fr: 'A', tell: true, k: 0.7 },
  ];

  // Chất chỉ xuất hiện trong phổ sao (để hiện tên trên thanh phổ)
  const starSpecies = {
    CaII: { sym: 'Ca⁺', name: 'Ion calcium', vi: 'Ca II', color: '#c9a7ff' },
    He: { sym: 'He', name: 'Helium', vi: 'heli', color: '#9fd4ff' },
    HeII: { sym: 'He⁺', name: 'Ion helium', vi: 'He II', color: '#7fb2ff' },
    MgII: { sym: 'Mg⁺', name: 'Ion magnesium', vi: 'Mg II', color: '#b8e3ff' },
    Mg: { sym: 'Mg', name: 'Magnesium', vi: 'magie', color: '#c8f0a8' },
    Fe: { sym: 'Fe', name: 'Iron', vi: 'iron', color: '#ffc58a' },
    CH: { sym: 'CH', name: 'CH radical', vi: 'molecule', color: '#ffcf8a' },
    TiO: { sym: 'TiO', name: 'Titanium oxide', vi: 'molecule', color: '#ff9f7a' },
    O2: { sym: 'O₂', name: 'Molecular oxygen', vi: 'Earth’s atmosphere', color: '#9aa7b8' },
  };

  // ---------- Sao đôi quang phổ (hai bộ vạch, chế độ “Sao đôi” của thí nghiệm Đọc phổ sao) ----------
  // Thông số quỹ đạo lấy nguyên từ nguồn ghi ở src (A là sao chính theo quy ước của bài báo):
  //  P chu kỳ (ngày) · e tâm sai · w góc cận tinh ω của sao A (độ) · K biên độ vận tốc xuyên tâm của A, B (km/s)
  //  g vận tốc khối tâm γ (km/s) · i góc nghiêng quỹ đạo (độ) · M khối lượng công bố (M☉) để đối chiếu
  //  R bán kính (R☉), null nếu nguồn không cho · T nhiệt độ hiệu dụng (K) dùng vẽ phổ liên tục
  //  ci vị trí trên thang O…M (0…6) chỉ dùng chọn độ sâu vạch (minh họa) · line vạch mặc định trong ô phóng to
  const binaries = {
    mizar: {
      sym: 'Mizar', name: 'Mizar A', vi: 'ζ¹ Ursae Majoris, in Ursa Major', P: 20.5385, e: 0.5415, w: 105.21, K: [66.479, 66.012], g: -7.342, i: 60.5,
      M: [2.2224, 2.2381], R: null, T: [9000, 9000], ci: [2, 2], cls: ['A', 'A'], line: 'MgII-448.1',
      blurb: 'Two nearly identical A-type dwarfs on a very eccentric orbit (e ≈ 0.54). It was the first spectroscopic binary ever found: in 1889 E. C. Pickering saw its K line sometimes single, sometimes split in two, on a regular cycle.',
      tnote: 'The source gives only the spectral type (two early A-type dwarfs), so the 9 000 K temperature is a typical value for A-type stars.',
      src: 'Behr et al. (2011): P, e, ω, K, γ and masses; Hummel et al. (1998): inclination i measured by interferometry; Pickering (1890).',
    },
    spica: {
      sym: 'Spica', name: 'Spica', vi: 'α Virginis, in Virgo', P: 4.0145, e: 0.133, w: 255.6, K: [123.7, 196.1], g: -0.5, i: 63.1,
      M: [11.43, 7.21], R: [7.47, 3.74], T: [25300, 20585], ci: [1, 1], cls: ['B', 'B'], line: 'He-447.1',
      blurb: 'Two very hot B-type stars, about 11 and 7 times the mass of the Sun, orbiting each other in just 4 days. Star B is lighter, so it moves faster: its lines swing further.',
      src: 'Tkachenko et al. (2016): P, e, ω, K, γ, i, masses, radii and temperatures.',
    },
    capella: {
      sym: 'Capella', name: 'Capella', vi: 'α Aurigae, in Auriga', P: 104.02128, e: 0.00089, w: 342.6, K: [25.9611, 26.86], g: 29.9387, i: 137.156,
      M: [2.5687, 2.4828], R: [11.98, 8.83], T: [4970, 5730], ci: [4.8, 4], cls: ['G8 III', 'G0 III'], line: 'Fe-438.4',
      blurb: 'Two yellow giants on an almost circular orbit (e ≈ 0.001) with a 104-day period. The whole system is moving away from us at about 30 km/s, so both curves swing around γ rather than around 0.',
      src: 'Torres et al. (2015): P, e, ω, K, γ, i, masses, radii and temperatures.',
    },
    // sao đôi che khuất: eb = người học tự tìm i từ đường cong ánh sáng; ld = hệ số tối rìa bậc hai [u, v] của A, B
    betaaur: {
      sym: 'β Aur', name: 'β Aurigae', vi: 'Menkalinan, in Auriga', P: 3.96004673, e: 0.00183, w: 90.47, K: [107.46, 111.49], g: -17.06, i: 76.8,
      M: [2.376, 2.291], R: [2.762, 2.568], T: [9350, 9200], ci: [2, 2], cls: ['A1m IV', 'A1m IV'], line: 'MgII-448.1',
      eb: true, ld: [[0.21, 0.248], [0.187, 0.277]],
      blurb: 'Two nearly identical A-type stars orbiting each other every 4 days. The orbit is seen almost edge-on, so the stars partly eclipse each other: the brightness dips slightly twice per orbit. The light curve gives the inclination i, so the true mass of each star can be weighed.',
      src: 'Southworth et al. (2007): P, e, ω, i, radii, masses, limb-darkening coefficients and temperatures; K and γ from the orbit of Smith (1948), as used by Southworth et al. (2007) and Behr et al. (2011).',
    },
  };
  const BIN_ORDER = Object.keys(binaries);

  // ---------- Ngoại hành tinh (chế độ “Săn ngoại hành tinh”) ----------
  // Quỹ đạo coi là tròn (tâm sai công bố của τ Boo b và 51 Peg b nhỏ hơn 0,03 và cùng cỡ sai số của nó).
  //  P chu kỳ (ngày) · K biên độ vận tốc xuyên tâm của sao (m/s) · Ms khối lượng sao (M☉) · d khoảng cách (pc)
  //  sig sai số mỗi lần đo (m/s), lấy bằng độ lệch r.m.s. của số đo quanh quỹ đạo khớp trong nguồn
  //  T nhiệt độ hiệu dụng sao (K) dùng vẽ phổ · ci vị trí trên thang O…M (0…6) chỉ dùng chọn độ sâu vạch (minh họa)
  //  Msini, a: kết quả công bố để đối chiếu · tr: thông số lần đi qua (Rp/R⋆, a/R⋆, i) nếu hành tinh đi qua trước sao
  const planets = {
    tauboo: {
      sym: 'τ Boo', name: 'τ Boötis b', star: 'τ Boötis', vi: 'in Boötes, 15.6 pc away', P: 3.312463, K: 461.1, Ms: 1.35, d: 15.6, sig: 62, T: 6387, ci: 3.6,
      Msini: 4.13, a: 0.0481,
      blurb: 'A gas giant at least 4 times as massive as Jupiter, orbiting close to its star every 3.3 days. The star wobbles at almost 0.5 km/s, which makes this the easiest target to hunt.',
      src: 'Butler et al. (2006): P, K, r.m.s. of the measurements (table 3), the star’s mass, temperature and distance (table 2).',
    },
    peg51: {
      sym: '51 Peg', name: '51 Pegasi b', star: '51 Pegasi', vi: 'in Pegasus, 15.4 pc away', P: 4.230785, K: 55.94, Ms: 1.09, d: 15.36, sig: 7.0, T: 5787, ci: 4.1,
      Msini: 0.472, a: 0.0527,
      blurb: 'The first planet found around a Sun-like star (Mayor and Queloz, 1995; Nobel Prize in Physics 2019). The star wobbles at only about 56 m/s, slower than a racing car.',
      src: 'Butler et al. (2006): P, K, r.m.s. of the measurements (table 3), the star’s mass, temperature and distance (table 2); discovery: Mayor and Queloz (1995).',
    },
    hd209458: {
      sym: 'HD 209458', name: 'HD 209458 b', star: 'HD 209458', vi: 'in Pegasus, 47 pc away', P: 3.524746, K: 84.67, Ms: 1.119, Rs: 1.155, d: 47.1, sig: 5.0, T: 6065, ci: 3.9,
      Mp: 0.685, Rp: 1.359, rho: 0.338, a: 0.04707,
      tr: { k: 0.12086, aR: 8.76, i: 86.71 },
      blurb: 'The first planet seen passing in front of its host star (Charbonneau et al., 2000). Every 3.5 days the star dims by about 1.5%, so besides its mass we can also measure its size.',
      src: 'Torres, Winn and Holman (2008): P, K, Rp/R⋆, a/R⋆, i, the star’s mass, radius and temperature, the planet’s mass, radius and density (tables 1, 2, 3, 5); r.m.s. of the measurements from Butler et al. (2006); distance from Butler et al. (2006).',
    },
  };
  const EXO_ORDER = Object.keys(planets);

  // ---------- Thiên hà (chế độ “Định luật Hubble”) ----------
  // Freedman và cs. (2001): v vận tốc lùi xa (km/s) và D khoảng cách (Mpc) đo bằng phương pháp không dùng dịch chuyển đỏ.
  //  Thiên hà gần: D theo Cepheid (bảng 4, cột D₀), v nhật tâm (bảng 5, V_Helio).
  //  Cụm thiên hà: D theo Tully–Fisher dải I (bảng 7), v so với bức xạ nền vi sóng (V_CMB).
  //  Thiên hà chủ của siêu tân tinh loại Ia: D và V_CMB theo bảng 6.
  //  kind chỉ dùng để vẽ hình minh họa: spiral (xoắn ốc) · cluster (cụm) · host (thiên hà chủ của siêu tân tinh)
  const galaxies = {
    m81: { sym: 'M81', name: 'M81 (NGC 3031)', vi: 'spiral galaxy in Ursa Major', v: -34, D: 3.55, how: 'cepheid', frame: 'helio', kind: 'spiral' },
    m100: { sym: 'M100', name: 'M100 (NGC 4321)', vi: 'spiral galaxy in the Virgo Cluster', v: 1571, D: 14.32, how: 'cepheid', frame: 'helio', kind: 'spiral' },
    n1365: { sym: 'NGC 1365', name: 'NGC 1365', vi: 'barred spiral galaxy in the Fornax Cluster', v: 1636, D: 17.22, how: 'cepheid', frame: 'helio', kind: 'spiral' },
    uma: { sym: 'UMa', name: 'Ursa Major group', vi: 'group of galaxies in Ursa Major', v: 1088, D: 19.8, how: 'tf', frame: 'cmb', kind: 'cluster' },
    hydra: { sym: 'Hydra', name: 'Hydra Cluster', vi: 'cluster of galaxies in Hydra', v: 4061, D: 58.3, how: 'tf', frame: 'cmb', kind: 'cluster' },
    coma: { sym: 'Coma', name: 'Coma Cluster', vi: 'cluster of galaxies in Coma Berenices', v: 7143, D: 85.6, how: 'tf', frame: 'cmb', kind: 'cluster' },
    a2634: { sym: 'A2634', name: 'Abell 2634', vi: 'galaxy cluster in Pegasus', v: 8930, D: 114.9, how: 'tf', frame: 'cmb', kind: 'cluster' },
    sn90af: { sym: '1990af', name: 'Host galaxy of SN 1990af', vi: 'where a type Ia supernova exploded in 1990', v: 15055, D: 198.6, how: 'sn', frame: 'cmb', kind: 'host' },
    sn92ae: { sym: '1992ae', name: 'Host galaxy of SN 1992ae', vi: 'where a type Ia supernova exploded in 1992', v: 22426, D: 274.6, how: 'sn', frame: 'cmb', kind: 'host' },
    sn92aq: { sym: '1992aq', name: 'Host galaxy of SN 1992aq', vi: 'where a type Ia supernova exploded in 1992', v: 30253, D: 467.0, how: 'sn', frame: 'cmb', kind: 'host' },
  };
  const GAL_ORDER = Object.keys(galaxies);

  // ---------- Đường cong quay (chế độ “Đường cong quay”) ----------
  // Cơ sở dữ liệu SPARC (Lelli, McGaugh & Schombert, 2016): khoảng cách D (Mpc), góc nghiêng inc (độ), độ sáng ở 3,6 µm L và
  // khối lượng hydrogen trung hòa MHI (10⁹ lần Mặt Trời), thang dài đĩa sao Rd (kpc).
  // rc: từng điểm đo [R (kpc), V đo được, sai số, V do khí, V do sao khi Υ⋆ = 1 M☉/L☉] (km/s); V khí đã nhân 1,33 để kể cả helium.
  const rotgals = {
    n3198: { sym: 'NGC 3198', name: 'NGC 3198', vi: 'spiral galaxy in Ursa Major', D: 13.8, inc: 73, L: 38.279, MHI: 10.869, Rd: 3.14, color: '#9fd0ff',
      orig: 'Daigle et al. (2006); Begeman et al. (1991)',
      rc: [[0.32,24.4,35.9,0,63.28],[0.64,43.3,16.3,0,73.66],[0.96,45.5,16.1,0,78.98],[1.28,58.5,15.4,0.35,82.7],[1.61,68.8,7.61,0.15,84.22],[1.93,76.9,10.3,-0.05,83.17],[2.24,82,8.09,-0.47,87.04],[2.57,86.9,7.6,-0.95,88.91],[2.89,97.6,3.03,-1.43,88.98],[3.21,100,5.31,-1.14,93.81],[3.54,107,7.51,-0.39,101.22],[3.85,113,7.32,0.36,108.53],[4.17,117,5.21,1.52,115.51],[4.5,119,5.67,3.07,120.51],[4.82,127,5.39,4.63,125.42],[5.15,132,4.34,6.02,129.4],[5.46,134,2.36,7.16,133.15],[5.78,137,0.89,8.31,136.45],[6.1,140,2.84,9.46,139.41],[6.43,142,0.88,10.61,141.85],[6.74,144,1.23,11.77,142.32],[7.06,146,1.57,12.87,140.94],[8.04,147,3,16.39,135.68],[9.04,148,3,20.03,130.79],[10.04,152,2,23.68,128.1],[11.04,155,2,27.08,126.67],[12.05,156,2,30.11,124.98],[14.05,157,2,34.48,118.12],[16.07,153,2,36.43,108.22],[18.13,153,2,37.76,101.1],[20.05,154,2,39.83,96.4],[22.12,153,2,40.92,91.56],[24.03,150,2,41.77,87.03],[26.1,149,2,43.71,82.67],[28.16,148,2,45.41,79.06],[30.08,146,2,45.29,76.07],[32.14,147,2,44.56,73.27],[34.06,148,2,44.81,70.91],[36.12,148,2,45.9,68.62],[38.19,149,2,46.75,66.59],[40.1,150,2,47.48,64.84],[42.17,150,3,48.93,63.1],[44.08,149,3,47.84,61.63]] },
    n2403: { sym: 'NGC 2403', name: 'NGC 2403', vi: 'spiral galaxy in Camelopardalis', D: 3.16, inc: 63, L: 10.041, MHI: 3.199, Rd: 1.39, color: '#8fe3d0',
      orig: 'Daigle et al. (2006); Fraternali et al. (2002)',
      rc: [[0.16,24.5,2.83,0,23.21],[0.26,35.3,2.46,0,35.33],[0.36,43.2,1.12,1.92,46.97],[0.46,52,1.25,2.29,56.68],[0.56,60.9,2.93,2.64,63.77],[0.66,65.8,1.25,3,67.56],[0.76,71.7,1.25,3.34,70.83],[0.86,74.6,1.6,3.68,72.8],[0.96,74.6,1.03,4.02,74.87],[1.06,76.6,1.12,4.37,77.12],[1.16,78.5,1.6,4.75,79.47],[1.27,83.4,1.8,5.15,82.18],[1.36,86.4,1.6,5.51,85.19],[1.47,87.4,1.41,5.76,87.94],[1.57,90.3,1.41,5.98,90.77],[1.67,93.3,1.6,6.21,93.98],[1.77,93.3,1.41,6.42,96.86],[1.87,95.2,1.25,6.61,99.21],[1.97,97.2,1.6,6.81,101.42],[2.08,99.1,2.02,7.01,103.79],[2.18,98.2,2.02,7.27,106.07],[2.28,98.2,1.6,7.54,106.73],[2.37,98.2,1,7.81,106.19],[2.47,97.2,1.12,8.25,105.57],[2.57,98.2,1.41,8.77,105.08],[2.68,98.2,1.12,9.31,104.39],[2.78,98.2,1.6,9.95,103.8],[2.88,99.1,2.69,10.97,103.16],[2.98,100,2.69,11.96,102.68],[3.08,102,3.16,13.06,102.46],[3.19,101,3.4,14.06,102.29],[3.29,101,3.4,15.05,102.51],[3.39,103,2.93,16.15,102.82],[3.49,107,2.46,17.15,103.06],[3.59,110,2.46,18.14,102.95],[3.69,112,3.4,19.24,103.12],[3.79,114,5.1,20.24,102.93],[3.9,118,5.1,21.03,102.5],[3.99,118,4.85,21.83,101.99],[4.47,118,5.36,25.72,99.49],[4.97,121,2.57,27.81,97.06],[5.47,124,0.22,29.41,94.4],[5.96,125,0.88,30.7,91.13],[6.46,126,0.45,31.7,87.9],[6.96,126,0.55,33.29,84.95],[7.45,126,0.45,34.99,81.98],[7.95,126,0.24,36.58,79.11],[8.45,127,1.45,38.38,76.42],[8.94,128,1.12,39.97,74.09],[9.44,128,1.68,41.47,71.75],[9.94,127,2.56,42.57,69.58],[10.43,127,1.24,43.96,67.61],[10.93,128,0.21,45.06,65.75],[11.43,130,1.13,45.76,64.12],[11.92,130,2.23,46.15,62.55],[12.42,132,2.68,46.65,61.06],[12.92,133,2.68,46.95,59.67],[13.42,133,3.37,46.75,58.37],[13.91,133,3.81,46.25,57.26],[14.41,133,2.56,45.95,56.12],[14.91,134,0.56,45.66,55.05],[15.4,134,0.79,45.26,54.06],[15.9,133,0.67,44.76,53.11],[16.4,134,2.35,44.16,52.26],[16.89,134,4.13,43.36,51.43],[17.39,136,3.91,42.67,50.61],[17.89,136,6.38,41.87,49.84],[18.38,135,8.39,41.07,49.16],[18.88,133,7.83,40.27,48.46],[19.38,134,6.26,39.87,47.78],[19.87,136,5.6,39.87,47.15],[20.37,135,5.24,39.87,46.52],[20.87,134,3.12,39.87,45.97]] },
    n6503: { sym: 'NGC 6503', name: 'NGC 6503', vi: 'small spiral galaxy in Draco', D: 6.26, inc: 74, L: 12.845, MHI: 1.744, Rd: 2.16, color: '#ffd08a',
      orig: 'Begeman et al. (1991)',
      rc: [[0.76,77,10,4.04,70.72],[1.52,100,5,7.62,123.17],[2.28,110,2,9.72,142.64],[3.04,118,2,12.42,134.42],[3.79,121,2,13.35,121.97],[4.55,121,2,14.78,111.53],[5.31,117,2,17.55,103.23],[6.07,116,2,19.2,96.65],[6.83,116,2,20.33,91.96],[7.59,116,2,21.66,87.62],[8.35,115,1,22.79,83.25],[9.11,115,1,23.92,79.58],[9.86,116,1,24.84,76.81],[10.64,117,1,25.46,74.18],[11.38,117,1,26.38,71.5],[12.12,118,1,27.2,69.18],[12.86,117,1,28.13,67.04],[13.7,116,1,28.74,64.84],[14.44,115,1,28.64,63.05],[15.18,117,1,28.33,61.39],[15.91,116,1,28.13,59.88],[16.65,115,2,28.33,58.45],[17.49,115,2,28.23,56.93],[18.23,115,2,27.82,55.71],[18.97,114,2,27.2,54.55],[19.71,115,2,26.9,53.46],[20.45,114,2,26.69,52.44],[21.29,116,2,26.49,51.35],[22.03,115,3,26.18,50.44],[22.76,118,4,25.87,49.61],[23.5,115,10,25.46,48.79]] },
    d154: { sym: 'DDO 154', name: 'DDO 154', vi: 'gas-rich dwarf galaxy in Canes Venatici', D: 4.04, inc: 64, L: 0.053, MHI: 0.275, Rd: 0.37, color: '#d6a6ff',
      orig: 'Begeman et al. (1991); Carignan & Beaulieu (1989)',
      rc: [[0.49,13.8,1.6,3.74,12.31],[0.99,21.6,0.8,7.46,14.55],[1.48,28.9,0.7,10.87,12.95],[1.97,34.3,0.5,13.32,11.54],[2.47,38.2,0.4,14.77,10.18],[2.96,42,0.2,16.2,9.16],[3.46,44.6,0.2,17.6,8.37],[3.95,46.3,0.2,17.91,7.77],[4.44,47.4,0.3,17.48,7.29],[4.94,48.2,0.6,16.93,6.89],[5.43,47.4,0.7,16.28,6.55],[5.92,45.5,1.3,15.64,6.26]] },
  };
  const ROT_ORDER = Object.keys(rotgals);

  const terms = {
    photon: 'A particle of light: a “packet” of energy $E = \\dfrac{hc}{\\lambda}$. The wavelength λ sets the colour.',
    electron: 'A negatively charged particle in the atom’s outer shells; it can only be at certain energy levels.',
    level: 'The allowed energy values of an electron in an atom; energy is quantised, so the electron cannot have a value between two levels.',
    ground: 'The lowest energy level, the atom’s stable state.',
    excited: 'An electron above the ground level after receiving energy; this state is unstable.',
    eV: 'Electronvolt, a tiny unit of energy: $1\\ \\mathrm{eV} = 1.602 \\times 10^{-19}\\ \\mathrm{J}$.',
    keV: 'Kilo-electronvolt = 1000 eV, the energy scale of the electrons that rain into the atmosphere and make the aurora.',
    wavelength: 'The distance between two crests of a light wave. Human eyes see about 380–780 nm.',
    meta: 'An excited state that lives far longer than usual (from microseconds in Sr and Ba to more than two minutes in oxygen) because selection rules restrict its transition to a lower state; the line it emits is called a forbidden line.',
    uv: 'Ultraviolet (UV): light with λ < 380 nm, invisible to the eye.',
    ir: 'Infrared (IR): light with λ > 780 nm, invisible to the eye.',
    solarwind: 'A stream of plasma (mainly protons and electrons) flowing continuously from the Sun, typically at 300–800 km/s. It does not plunge straight into the atmosphere but “charges up” the magnetosphere.',
    magnetosphere: 'The region around Earth ruled by its magnetic field. It deflects most of the solar wind and stores energy; the electrons that make the aurora mainly come from here.',
    fieldline: 'Magnetic field lines: charged particles are “guided” along them, and the lines converge at the two poles.',
    thermosphere: 'The very thin layer of the atmosphere from about 85–90 km upwards. Most auroras glow at about 90–300 km.',
    kp: 'The Kp index (0–9) shows how strongly Earth’s magnetic field is disturbed in each 3-hour period, from many ground magnetometer stations. The higher the Kp, the brighter the auroral oval and the further towards the equator it reaches.',
    quench: 'A collision that makes an excited atom lose its energy before it can shine (collisional quenching).',
    spectroscope: 'Spectroscope: an instrument using a prism or grating to spread light into lines by wavelength.',
    band: 'Molecules (such as CaOH, SrOH) have many vibrational levels, so they emit a broad band of colour instead of a thin line.',
    aas: 'Atomic absorption spectroscopy (AAS): shine light of exactly the element’s wavelength through an atomic vapour and measure how much is absorbed.',
    aes: 'Atomic emission spectroscopy (AES): measure the light that excited atoms emit by themselves. With a flame, it is also called flame photometry.',
    absorbance: 'Absorbance $A = \\log_{10}(I_0/I)$, where $I_0$ and $I$ are the light intensities before and after the vapour. A = 1 means only 10% of the light gets through.',
    linespec: 'Line spectrum: a set of separate bright lines, each element’s own “fingerprint”.',
    nr: 'Non-radiative transition: the energy is carried away by a collision, with no photon.',
    absorption: 'Absorption line: a dark line on a continuous spectrum. Cooler gas between the light source and the observer absorbs photons at exactly the wavelengths its atoms can emit.',
    blackbody: 'Blackbody: an ideal body that absorbs all the radiation falling on it; the spectrum it emits depends only on its temperature. The glowing surface of a star is close to a blackbody.',
    wien: 'Wien’s law: the wavelength of peak emission is λmax ≈ 2 898 000 nm·K divided by the temperature T. The hotter the body, the further the peak moves toward short wavelengths.',
    spectralclass: 'Spectral class: a way of sorting stars by the prominent lines in their spectra. The order O, B, A, F, G, K, M is also the order of decreasing surface temperature.',
    doppler: 'Doppler effect: when a light source approaches, the wavelength we receive gets shorter (blueshift); when it recedes, longer (redshift). The shift is Δλ = λ · v / c.',
    radialvel: 'Radial velocity: the part of a star’s velocity along our line of sight from Earth. Convention: negative means approaching, positive means receding.',
    telluric: 'Telluric lines: oxygen (O₂) in Earth’s air absorbs around 686.7 and 759.4 nm. These lines do not shift with the star’s motion.',
    fraunhofer: 'In 1814 Joseph von Fraunhofer recorded more than 570 dark lines in the solar spectrum and labelled the strongest ones with the letters A, B, C, D…',
    sb2: 'Spectroscopic binary: two stars too close together for a telescope to separate, but whose spectrum shows two sets of lines Doppler-shifting in opposite directions on a regular cycle.',
    barycenter: 'Barycentre: the balance point of two stars. Both orbit around it; the heavier star sits closer to it and moves more slowly.',
    semiamp: 'Velocity semi-amplitude K: half the difference between a star’s largest and smallest radial velocity. In a binary, the two stars’ K values are inversely proportional to their masses.',
    rvcurve: 'Radial-velocity curve: a graph of measured radial velocity against time. In a binary, the two curves repeat every period P and are always in antiphase.',
    inclination: 'Orbital inclination i: the angle between the orbit’s axis and our line of sight from Earth. i = 90° means we see the orbit edge-on; i near 0° means we look straight down on it, and the radial velocity is then almost zero.',
    eclipsing: 'Eclipsing binary: a binary whose orbit is seen almost edge-on from Earth, so on every orbit the two stars take turns passing in front of each other and the combined brightness dips twice.',
    lightcurve: 'Light curve: a graph of an object’s brightness against time. For an eclipsing binary, the depth and shape of the dips reveal the inclination i and the sizes of the two stars.',
    limbdark: 'Limb darkening: a star’s disc is brightest at the centre and darker towards the edge, because near the edge we only see the cooler outer gas. This rounds off the bottom of an eclipse instead of leaving it flat.',
    exoplanet: 'Exoplanet: a planet orbiting a star other than the Sun. The first one around a Sun-like star, 51 Pegasi b, was announced by Mayor and Queloz in 1995.',
    rvmethod: 'Radial-velocity method: the planet and its star both orbit their common barycentre, so the star wobbles slightly. The spectrum records the star’s tiny Doppler shift, repeating with the planet’s orbital period.',
    periodogram: 'Periodogram: a graph showing how well a sine curve with each trial period fits the measurements. The highest peak is usually the true period.',
    alias: 'Alias: a false peak in the periodogram caused by evenly spaced measurements, for example once per night. If the true frequency is f times per day, the alias sits at 1 − f.',
    transit: 'Transit: the planet crosses in front of the star’s disc and blocks a small part of its light. The depth of the dip is roughly (Rp/R⋆)², which gives the planet’s radius.',
    hotjupiter: 'Hot Jupiter: a gas giant the size of Jupiter that orbits very close to its star, taking only a few days per orbit. 51 Pegasi b is about 7 times closer to its star than Mercury is to the Sun.',
    redshift: 'Redshift z: the relative shift of a spectral line, z = (λ observed − λ laboratory) / λ laboratory. For small z, the recession velocity is v ≈ c · z.',
    hubblelaw: 'Hubble’s law: the further away a galaxy is, the faster it recedes, v = H₀ · D. This is evidence that the universe is expanding.',
    hubbleconst: 'Hubble constant H₀: the present expansion rate of the universe, in km/s for every megaparsec of distance (1 Mpc ≈ 3.26 million light-years).',
    standardcandle: 'Standard candle: an object whose true brightness is known in advance, such as a Cepheid variable star or a type Ia supernova. Comparing its true brightness with how bright it looks gives its distance, without using redshift.',
    rotcurve: 'Rotation curve: a graph of how fast a galaxy\'s stars and gas orbit against distance from its centre.',
    darkmatter: 'Dark matter: something that neither emits nor absorbs light and is known only through its gravity. What it is made of is still unknown.',
    line21: '21 cm line: radio waves of wavelength 21.106 cm emitted by neutral hydrogen when the electron\'s spin flips relative to the proton. It lets us see cold gas far beyond the disc of stars.',
    masslight: 'Mass-to-light ratio Υ⋆: how many solar masses correspond to each solar unit of luminosity. At 3.6 µm, stellar models give Υ⋆ of about 0.5.',
    halo: 'Dark matter halo: a roughly spherical region, much wider than the disc of stars, surrounding a galaxy.',
    ovation: 'OVATION: a NOAA model that estimates the chance of seeing the aurora at each place, based on solar-wind measurements from a satellite between the Earth and the Sun.',
    bz: 'Bz: the north–south component of the magnetic field in the solar wind. When Bz is negative (pointing south) it connects with Earth\'s field, so energy enters the magnetosphere easily.',
  };

  const quiz = {
    atom: [
      { q: 'When an electron moves from a high energy level to a lower one, the atom will…',
        a: ['absorb a photon', 'emit a photon', 'lose a proton', 'turn into another element'], c: 1,
        why: 'The energy difference ΔE is carried away by a photon with $\\lambda = \\dfrac{hc}{\\Delta E}$.' },
      { q: 'The larger the energy gap ΔE of a transition, the emitted photon has a wavelength that is…',
        a: ['shorter (towards violet, ultraviolet)', 'longer (towards red, infrared)', 'unchanged', 'zero'], c: 0,
        why: '$\\lambda = \\dfrac{hc}{\\Delta E}$: energy and wavelength are inversely proportional.' },
      { q: 'The yellow 589 nm sodium line corresponds to a ΔE of about…',
        a: ['1.0 eV', '2.1 eV', '3.5 eV', '13.6 eV'], c: 1,
        why: '$\\Delta E \\approx \\dfrac{1240}{589} \\approx 2.1\\ \\mathrm{eV}$, exactly the gap between the 3p and 3s levels.' },
    ],
    aurora: [
      { q: 'Which species emits the most common green colour of the aurora?',
        a: ['Atomic oxygen (557.7 nm)', 'Molecular nitrogen', 'Hydrogen', 'Sodium'], c: 0,
        why: 'An O atom goes from ¹S to ¹D and emits the 557.7 nm line, mainly at 100–150 km.' },
      { q: 'When the electrons entering the atmosphere have more energy, the auroral band…',
        a: ['moves lower', 'moves higher', 'stays at the same height', 'disappears'], c: 0,
        why: 'The more energetic an electron, the deeper it goes into denser gas before stopping, so the glow sits lower.' },
      { q: 'Why does the 630 nm red line only appear high up (> 200 km)?',
        a: ['Because it is hotter up there', 'Because the ¹D state must wait over 2 minutes (~134 s); low down, collisions take its energy before it can shine', 'Because the Sun is red', 'Because there is no oxygen low down'], c: 1,
        why: 'Low down the air is dense, so atoms collide constantly: the red line is “quenched”. Only high up, where it is very thin, can it shine in time.' },
    ],
    flame: [
      { q: 'A bright yellow-orange flame usually indicates which element?',
        a: ['Sodium (Na)', 'Copper (Cu)', 'Potassium (K)', 'Barium (Ba)'], c: 0,
        why: 'Sodium’s 589.0 / 589.6 nm D doublet is very strong: a pinch of table salt is enough to turn a flame yellow.' },
      { q: 'Lithium and strontium both give red flames. How can you tell them apart for certain?',
        a: ['Look more carefully by eye', 'Burn for longer', 'Compare their spectral lines with a spectroscope', 'Use a different salt'], c: 2,
        why: 'Lithium has a single red 670.8 nm line; strontium has a broad red band at 640–690 nm plus a blue 460.7 nm line.' },
      { q: 'Why does each element have its own “fingerprint of light”?',
        a: ['Because flames have many colours', 'Because each element has its own set of energy levels', 'Because the spectroscope paints them', 'Because the salts taste different'], c: 1,
        why: 'The gaps ΔE between levels are unique to each element, so the set of wavelengths $\\lambda = \\dfrac{hc}{\\Delta E}$ is unique too.' },
    ],
    star: [
      { q: 'How do the DARK lines in a star’s spectrum form?',
        a: ['Dust in the telescope blocks some of the light', 'Cooler gas in the star’s outer layers absorbs light at specific wavelengths', 'The star switches off some of its colours', 'The human eye cannot see those colours'], c: 1,
        why: 'The hot surface emits a continuous spectrum. Cooler gas further out absorbs photons at exactly the wavelengths its atoms emit, leaving dark lines: the “fingerprints” of the elements in the star.' },
      { q: 'An M-type star is red and a B-type star is blue-white. Which one is hotter?',
        a: ['M-type star', 'B-type star', 'Both are equally hot', 'You cannot tell from the colour'], c: 1,
        why: 'By Wien’s law, the hotter a body, the further its emission peak moves toward short wavelengths (blue, violet). B-type stars are 10 000–30 000 K, M-type stars only about 2 400–3 700 K.' },
      { q: 'All the dark lines of a star are shifted toward the RED compared with the wavelengths measured in the laboratory. What does that tell us?',
        a: ['The star is moving away from us', 'The star is approaching', 'The star is cooling down', 'The star has more hydrogen'], c: 0,
        why: 'Doppler effect: a receding source gives longer received wavelengths, Δλ = λ · v / c. At v = 30 km/s the Hα line at 656.3 nm shifts by only about 0.07 nm, yet modern spectrographs measure shifts far smaller than that.' },
    ],
    binary: [
      { q: 'In the spectrum of a spectroscopic binary, each dark line splits in two and merges again on a regular cycle. Why?',
        a: ['The two stars take turns heating up and cooling down', 'While one star approaches, the other recedes, so their lines are Doppler-shifted in opposite directions', 'Earth’s atmosphere makes the lines wobble', 'The spectroscope drifts over time'], c: 1,
        why: 'The two stars orbit a common barycentre, always on opposite sides of it. When one approaches the other recedes, so their lines shift in opposite directions and split; when both move across our line of sight, the lines merge.' },
      { q: 'Star A has a velocity semi-amplitude of 120 km/s, star B 40 km/s. Which star is heavier?',
        a: ['Star A, 3 times as heavy as star B', 'Star B, 3 times as heavy as star A', 'Both stars have the same mass', 'Impossible to tell without the period'], c: 1,
        why: 'Both stars orbit the barycentre with the same period; the heavier one sits closer to it and so moves more slowly: M_A / M_B = K_B / K_A = 40 / 120, so star B is 3 times as heavy as star A.' },
      { q: 'Why does a spectrum alone usually give only M · sin³i, not the true mass?',
        a: ['Because a spectrum measures only the part of the velocity along our line of sight, which depends on the orbital inclination i', 'Because the stars are too far away', 'Because Earth’s atmosphere absorbs starlight', 'Because the two stars have different colours'], c: 0,
        why: 'The Doppler effect gives only the velocity component along the line of sight, equal to the true velocity times sin i. Other observations, such as interferometry or the two stars eclipsing each other, are needed to find i before each star can be weighed.' },
      { q: 'When are the dips in an eclipsing binary’s light curve deepest?',
        a: ['When the orbit is closer to edge-on (i closer to 90°), so the stars cover more of each other', 'When the two stars are further from Earth', 'When the orbital period is longer', 'When the two stars are heavier'], c: 0,
        why: 'When the two stars line up with Earth, the separation of their centres on the sky is a · cos i. The closer i is to 90°, the smaller this separation, the more of the disc is covered and the deeper the dip. That is why the eclipse depth reveals i.' },
    ],
    exoplanet: [
      { q: 'How does the radial-velocity method detect a planet?',
        a: ['By measuring a very slight Doppler shift in the star’s spectral lines that repeats with the planet’s orbital period', 'By photographing the planet’s light directly', 'By measuring a rise in the star’s temperature', 'By counting the dark lines in the star’s spectrum'], c: 0,
        why: 'The planet and the star both orbit their common barycentre. The star is far heavier, so it only wobbles slightly, a few tens of m/s for a nearby Jupiter-sized planet, but that Doppler shift repeats regularly with the period.' },
      { q: 'Why does the periodogram often show a second peak at a period other than the true one?',
        a: ['Because we can only measure at night, the measurements are about one day apart, which produces an alias', 'Because the star always has two planets', 'Because the spectrograph is out of alignment', 'Because Earth’s atmosphere shifts the lines'], c: 0,
        why: 'When measurements are evenly spaced about one day apart, a sine curve of frequency f and one of frequency 1 − f (times per day) pass through almost the same points. Measuring several times in one night, or from several observatories, helps rule out the alias.' },
      { q: 'Why does the radial-velocity method usually give only the planet’s minimum mass Mp · sin i?',
        a: ['Because the spectrum only measures the part of the star’s velocity along our line of sight, which depends on the orbital inclination i', 'Because the planet is too dark', 'Because the stars are too far away', 'Because the planet orbits too fast'], c: 0,
        why: 'The measured semi-amplitude K equals the star’s true velocity multiplied by sin i. If the planet also transits the star, i is close to 90°, sin i ≈ 1, and we get the true mass.' },
      { q: 'A planet transiting its star dims it by 1%. Roughly how many times the star’s radius is the planet’s radius?',
        a: ['0.1 times', '0.01 times', '0.5 times', 'The same as the star’s radius'], c: 0,
        why: 'The fraction of light blocked is roughly the ratio of the two discs’ areas, (Rp/R⋆)². So Rp/R⋆ ≈ √0.01 = 0.1. For a Sun-sized star, that is about the size of Jupiter.' },
    ],
    hubble: [
      { q: 'A galaxy’s Ca II K line (393.4 nm) is measured at 400.0 nm. Roughly how fast is that galaxy receding?',
        a: ['About 5,000 km/s', 'About 500 km/s', 'About 50,000 km/s', 'It is approaching'], c: 0,
        why: 'z = (400.0 − 393.4) / 393.4 ≈ 0.0168, so v ≈ c · z ≈ 300,000 km/s × 0.0168 ≈ 5,000 km/s.' },
      { q: 'The galaxy M81 is only 3.6 Mpc away, and its lines are even shifted slightly to the blue. Why?',
        a: ['Nearby, peculiar motions (from gravity between neighbouring galaxies, plus the Sun’s motion in the Milky Way) outweigh the expansion velocity', 'Because Hubble’s law is wrong', 'Because the universe is contracting', 'Because M81’s light is absorbed by dust'], c: 0,
        why: 'At 3.6 Mpc the expansion only contributes about 70 × 3.6 ≈ 250 km/s, the same order as peculiar motions of a few hundred km/s. Further away, the expansion velocity dominates, so the measured points follow the straight line v = H₀ · D closely.' },
      { q: 'With H₀ ≈ 70 km/s/Mpc, what does the quantity 1/H₀ estimate?',
        a: ['The age of the universe, about 14 billion years', 'The distance to the furthest galaxy', 'The age of the Sun', 'The speed of light'], c: 0,
        why: '1/H₀ is the time galaxies would need to reach their present distances if the universe had always expanded at this rate: 977.8 / 70 ≈ 14 billion years, close to the age of 13.8 billion years derived from the cosmic microwave background.' },
    ],
    rotation: [
      { q: 'If most of a galaxy\'s mass were in the bright region near its centre, how should the rotation speed behave very far out?',
        a: ['Fall with distance, like the planets around the Sun', 'Keep rising with distance', 'Be zero', 'Stay the same'], c: 0,
        why: 'Outside the region holding almost all the mass, V = √(GM/R) with M nearly constant, so V falls as R grows. That is also why Neptune orbits more slowly than the Earth.' },
      { q: 'At the edge of a galaxy, the rotation speed stays the same when R doubles. How does the mass inside R change?',
        a: ['It doubles', 'Stay the same', 'It halves', 'It quadruples'], c: 0,
        why: 'M(R) ≈ V²R/G: with V constant, M is proportional to R. Hardly any light is left out there, so the added mass is something we cannot see.' },
      { q: 'A galaxy\'s disc is inclined at i = 73°. The 21 cm lines on the two sides of the centre differ by 2 × 143 km/s. What is the true rotation speed?',
        a: ['About 150 km/s', 'About 143 km/s', 'About 286 km/s', 'About 42 km/s'], c: 0,
        why: 'The Doppler effect only measures the velocity along the line of sight: V · sin i = 143 km/s, so V = 143 / sin 73° ≈ 150 km/s.' },
    ],
  };

  quiz.analysis = [
    { q: 'Why does AAS use a hollow-cathode lamp made of the very element being measured?',
      a: ['Because it emits exactly the narrow lines that those atoms absorb', 'Because it makes the flame hotter', 'Because it is cheaper than a white lamp', 'Because it changes the flame colour'], c: 0,
      why: 'Atoms absorb only within a very narrow range of wavelengths. A lamp of the same element emits exactly that line, so almost only the element being measured weakens the beam.' },
    { q: 'A sample’s absorbance is higher than that of the most concentrated standard. What should you do?',
      a: ['Extend the calibration line to read it', 'Dilute the sample and measure again', 'Discard the most concentrated standard', 'Lower the flame temperature'], c: 1,
      why: 'Outside the range of the standards, the signal may no longer be proportional to concentration. Dilute until the signal falls within the range, then multiply the result by the dilution factor.' },
    { q: 'The Zn 213.9 nm line gives a good AAS signal but is almost impossible to measure by flame emission. Why?',
      a: ['Zn has no valence electrons', 'Excitation takes 5.8 eV, so almost all Zn atoms stay in the ground state', 'Zn does not vaporise in a flame', 'Ultraviolet light cannot pass through air'], c: 1,
      why: 'By the Boltzmann distribution, the larger ΔE is, the fewer atoms are excited. AAS measures ground-state atoms, so it is not affected.' },
  ];

  const tips = {
    analysis: [
      'Measure the standards first. Without a calibration curve, a signal value says nothing about concentration.',
      'Measure the same element by AAS and then AES. Na and K suit both, but Zn is quite different.',
      'Sample 2 is more concentrated than the standards. Dilute it, and remember to multiply by the dilution factor.',
      'In AES, raise the temperature from 2500 to 3000 K and measure Cu again: the signal grows a lot.',
    ],
    atom: [
      'Click a level on the diagram to excite the electron to exactly that level.',
      'Turn on “Auto” to keep recording the spectrum.',
      'In oxygen, the electron steps down twice in a row, emitting both a green and a red photon.',
      'Ultraviolet (UV) and infrared (IR) photons are counted in the boxes at both ends of the spectrum bar, outside the visible range.',
    ],
    aurora: [
      'Lower the particle energy: the particles stop high up, where oxygen emits the 630 nm red line.',
      'Click a glowing band to see its spectral line.',
      'Switch to “From the ground” to see the aurora as you would watch it.',
      'A stronger solar wind pushes the magnetosphere closer to Earth.',
      'Switch to “Right now” at the top of the control panel to see the real auroral oval from NOAA data.',
    ],
    flame: [
      'Drag the prism into the light beam, or click “Through the spectroscope”.',
      'Lithium and strontium both give red flames but very different spectra. Compare them.',
      'Try the “Unknown sample” to practise reading spectra.',
    ],
    star: [
      'Step from O to M and watch the hydrogen lines: they are strongest in A-type stars and weaken on either side.',
      'Drag the “Radial velocity” slider and watch the zoom box: the star’s lines shift, while the O₂ lines of Earth’s atmosphere stay put.',
      'M-type stars have broad TiO bands with a sharp edge on the blue side, very easy to spot.',
      'Click a dark line on the spectrum bar to find out which element absorbed it.',
    ],
    binary: [
      'Click “Take spectrum” when the two lines are furthest apart: one star is then rushing towards us fastest and the other receding fastest.',
      'Pause, then drag on the velocity graph to land exactly on the peaks and troughs: an accurate K means an accurate mass.',
      'Drag the inclination i towards 0°: the orbit lies almost flat on the sky and the lines barely split. That is why many binaries are so hard to detect.',
      'Try Spica: star B is lighter so it moves faster, and its lines swing further than star A’s.',
      'Choose β Aurigae and let time run for a full orbit: the brightness dips twice, exactly when the two lines merge. Drag “Model i” until the dashed line matches the measured points.',
      'Open “View from Earth” in the 3D view while the brightness dips: you will see one star partly covering the other.',
    ],
    exoplanet: [
      'Turn on “Automatic: once per night” and let time run for 15–20 nights: the more measurements, the sharper the peak in the periodogram.',
      'You cannot observe in daytime. Look at the periodogram: besides the true peak there is an alias at frequency 1 − f, because the measurements are about one day apart.',
      'Start with τ Boötis: its planet is very massive, so the star wobbles at up to 461 m/s, easy to see. 51 Pegasi wobbles at only 56 m/s.',
      'Choose HD 209458 and let time run: the brightness drops by about 1.5% every 3.5 days, exactly when the planet passes in front of the star.',
    ],
    hubble: [
      'Drag “Trial velocity” until the template lines (dashed) match the dark lines in the spectrum bar, then drag sideways in the zoom box to fine-tune.',
      'The Ca II H and K pair at the violet end is the easiest feature to spot: for the most distant galaxy, they slide to about 433–437 nm.',
      'The O₂ lines of Earth’s atmosphere (686.7 and 759.4 nm) do not shift with the galaxy: do not match them by mistake.',
      'Measure both nearby galaxies (M81) and very distant ones: nearby, peculiar motions pull the points off the straight line v = H₀ · D.',
    ],
    rotation: [
      'Drag the slit from centre to edge and watch the 21 cm box: the two sides shift in opposite directions because one approaches and the other recedes.',
      'Measure far from the centre too, where hardly any stars remain: that is where the rotation curve is most surprising.',
      'Try raising Υ⋆ to use only stars and gas: the inner part overshoots the data while the outer part still falls short.',
      'Switch on the dark matter halo, adjust V∞ to fit the outer region first, then Rc to fit the inner region.',
    ],
  };

  // ---------- Tài liệu tham khảo (dùng chung cho USACodex, thẻ giải thích và mục Tài liệu) ----------
  // kind: 'data' cơ sở dữ liệu · 'book' sách, giáo trình · 'paper' bài báo khoa học · 'web' trang của cơ quan khoa học
  const refs = {
    nist:      { kind: 'data',  au: 'Kramida, A., Ralchenko, Yu., Reader, J., & NIST ASD Team', y: '2024', t: 'NIST Atomic Spectra Database (version 5.12)', src: 'National Institute of Standards and Technology, Gaithersburg, MD', doi: '10.18434/T4W30F', url: 'https://physics.nist.gov/asd', use: 'Line wavelengths, energy levels and atomic lifetimes.' },
    codata:    { kind: 'paper', au: 'Tiesinga, E., Mohr, P. J., Newell, D. B., & Taylor, B. N.', y: '2021', t: 'CODATA recommended values of the fundamental physical constants: 2018', src: 'Reviews of Modern Physics, 93(2), 025010', doi: '10.1103/RevModPhys.93.025010', use: 'Values of h, c, 1 eV and hc ≈ 1239.84 eV·nm.' },
    cie:       { kind: 'book',  au: 'Commission Internationale de l’Éclairage (CIE)', y: '2004', t: 'Colorimetry (CIE 15:2004, 3rd ed.)', src: 'CIE Central Bureau, Vienna', use: 'The 380–780 nm visible range and the eye’s sensitivity.' },
    upv3:      { kind: 'book',  au: 'Ling, S. J., Sanny, J., & Moebs, W.', y: '2016', t: 'University Physics, Volume 3. Chapter 6: Photons and Matter Waves', src: 'OpenStax, Rice University (free)', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-introduction', use: 'Photons, E = hc/λ, the Bohr model and the hydrogen series.' },
    chem2e:    { kind: 'book',  au: 'Flowers, P., Theopold, K., Langley, R., & Robinson, W. R.', y: '2019', t: 'Chemistry 2e. Chapter 6: Electronic Structure and Periodic Properties of Elements', src: 'OpenStax, Rice University (free)', url: 'https://openstax.org/books/chemistry-2e/pages/6-introduction', use: 'Quantised energy, line spectra, flame colours.' },
    astro2e:   { kind: 'book',  au: 'Fraknoi, A., Morrison, D., & Wolff, S. C.', y: '2022', t: 'Astronomy 2e. Chapter 5: Radiation and Spectra', src: 'OpenStax, Rice University (free)', url: 'https://openstax.org/books/astronomy-2e/pages/5-introduction', use: 'The three kinds of spectra, Kirchhoff’s laws, astronomical spectroscopy.' },
    griffiths: { kind: 'book',  au: 'Griffiths, D. J.', y: '2017', t: 'Introduction to Electrodynamics (4th ed.). Chapter 9: Electromagnetic Waves', src: 'Cambridge University Press', doi: '10.1017/9781108333511', use: 'Plane electromagnetic waves: E perpendicular to B, in phase, travelling at c.' },
    conkling:  { kind: 'book',  au: 'Conkling, J. A., & Mocella, C. J.', y: '2011', t: 'Chemistry of Pyrotechnics: Basic Principles and Theory (2nd ed.)', src: 'CRC Press, Boca Raton', doi: '10.1201/9781420018097' },
    steinhauser:{ kind: 'paper', au: 'Steinhauser, G., & Klapötke, T. M.', y: '2008', t: '“Green” pyrotechnics: A chemists’ challenge', src: 'Angewandte Chemie International Edition, 47(18), 3330–3347', doi: '10.1002/anie.200704510' },
    mayor:     { kind: 'paper', au: 'Mayor, M., & Queloz, D.', y: '1995', t: 'A Jupiter-mass companion to a solar-type star', src: 'Nature, 378, 355–359', doi: '10.1038/378355a0' },
    bohr:      { kind: 'paper', au: 'Bohr, N.', y: '1913', t: 'On the constitution of atoms and molecules', src: 'Philosophical Magazine, 26(151), 1–25', doi: '10.1080/14786441308634955', use: 'The original paper on the energy-level model of hydrogen.' },
    kirchhoff: { kind: 'paper', au: 'Kirchhoff, G., & Bunsen, R.', y: '1860', t: 'Chemische Analyse durch Spectralbeobachtungen', src: 'Annalen der Physik, 186(6), 161–189', doi: '10.1002/andp.18601860602', use: 'The work that founded elemental analysis by flame spectroscopy.' },
    gaydon:    { kind: 'book',  au: 'Gaydon, A. G.', y: '1974', t: 'The Spectroscopy of Flames (2nd ed.)', src: 'Chapman and Hall, London', doi: '10.1007/978-94-009-5720-6', use: 'Flame bands of CaOH, SrOH, BaOH, CuCl, CH and C₂ (Swan bands).' },
    lofthus:   { kind: 'paper', au: 'Lofthus, A., & Krupenie, P. H.', y: '1977', t: 'The spectrum of molecular nitrogen', src: 'Journal of Physical and Chemical Reference Data, 6(1), 113–307', doi: '10.1063/1.555546', use: 'The first negative system of N₂⁺ (391.4 and 427.8 nm) and the first positive system of N₂.' },
    slanger:   { kind: 'paper', au: 'Slanger, T. G., & Copeland, R. A.', y: '2003', t: 'Energetic oxygen in the upper atmosphere and the laboratory', src: 'Chemical Reviews, 103(12), 4731–4766', doi: '10.1021/cr0205311', use: 'The O(¹D) and O(¹S) states, the 557.7 / 630.0 nm lines and quenching.' },
    solomon:   { kind: 'paper', au: 'Solomon, S. C., Hays, P. B., & Abreu, V. J.', y: '1988', t: 'The auroral 6300 Å emission: Observations and modeling', src: 'Journal of Geophysical Research: Space Physics, 93(A9), 9867–9882', doi: '10.1029/JA093iA09p09867', use: 'Why the 630 nm red line only shines high up.' },
    fang:      { kind: 'paper', au: 'Fang, X., Randall, C. E., Lummerzheim, D., Wang, W., Lu, G., Solomon, S. C., & Frahm, R. A.', y: '2010', t: 'Parameterization of monoenergetic electron impact ionization', src: 'Geophysical Research Letters, 37(22), L22106', doi: '10.1029/2010GL045406', use: 'Electron stopping altitude versus energy (basis of the keV slider).' },
    rees:      { kind: 'book',  au: 'Rees, M. H.', y: '1989', t: 'Physics and Chemistry of the Upper Atmosphere', src: 'Cambridge University Press', doi: '10.1017/CBO9780511573118', use: 'Thermospheric structure, collisions and auroral emission.' },
    paschmann: { kind: 'book',  au: 'Paschmann, G., Haaland, S., & Treumann, R. (Eds.)', y: '2003', t: 'Auroral Plasma Physics', src: 'Springer (Space Sciences Series of ISSI, vol. 15)', doi: '10.1007/978-94-007-1086-3', use: 'Origin and acceleration of auroral electrons in the magnetosphere.' },
    baumjohann:{ kind: 'book',  au: 'Baumjohann, W., & Treumann, R. A.', y: '2012', t: 'Basic Space Plasma Physics (revised ed.)', src: 'Imperial College Press, London', doi: '10.1142/P850', use: 'The Lorentz force and gyration of particles around field lines.' },
    swpcAurora:{ kind: 'web',   au: 'NOAA Space Weather Prediction Center', y: 'accessed Nov. 2026', t: 'Aurora', src: 'swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/phenomena/aurora', use: 'General knowledge about the aurora and aurora forecasting.' },
    swpcKp:    { kind: 'web',   au: 'NOAA Space Weather Prediction Center', y: 'accessed Nov. 2026', t: 'Planetary K-index', src: 'swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/products/planetary-k-index', use: 'Definition and scale of the Kp index.' },
    astro17:   { kind: 'book',  au: 'Fraknoi, A., Morrison, D., & Wolff, S. C.', y: '2022', t: 'Astronomy 2e. Chapter 17: Analyzing Starlight', src: 'OpenStax, Rice University (free)', url: 'https://openstax.org/books/astronomy-2e/pages/17-introduction', use: 'The seven spectral classes O–M: temperature, colour and characteristic lines (Table 17.2); measuring stellar motion from spectra.' },
    gray:      { kind: 'book',  au: 'Gray, R. O., & Corbally, C. J.', y: '2009', t: 'Stellar Spectral Classification', src: 'Princeton University Press', use: 'Classification criteria: He II, He I, Mg II 448.1 nm, Ca II H and K, the G band, TiO bands.' },
    iauB3:     { kind: 'paper', au: 'Prša, A., Harmanec, P., Torres, G., et al.', y: '2016', t: 'Nominal values for selected solar and planetary quantities: IAU 2015 Resolution B3', src: 'The Astronomical Journal, 152(2), 41', doi: '10.3847/0004-6256/152/2/41', use: 'Nominal effective temperature of the Sun: 5,772 K; GM of the Sun and Jupiter, radii of the Sun and Jupiter.' },
    behr2011:  { kind: 'paper', au: 'Behr, B. B., Cenko, A. T., Hajian, A. R., McMillan, R. S., Murison, M., Meade, J., & Hindsley, R.', y: '2011', t: 'Stellar astrophysics with a dispersed Fourier transform spectrograph. II. Orbits of double-lined spectroscopic binaries', src: 'The Astronomical Journal, 142(1), 6', doi: '10.1088/0004-6256/142/1/6', use: 'Orbit and masses of the two stars of Mizar A (Table 8); the orbit of Smith (1948) for β Aurigae (Table 7).' },
    hummel1998:{ kind: 'paper', au: 'Hummel, C. A., Mozurkewich, D., Armstrong, J. T., Hajian, A. R., Elias, N. M., II, & Hutter, D. J.', y: '1998', t: 'Navy Prototype Optical Interferometer observations of the double stars Mizar A and Matar', src: 'The Astronomical Journal, 116(5), 2536–2548', doi: '10.1086/300602', use: 'Orbital inclination of Mizar A, i = 60.5°, measured by interferometry.' },
    pickering1890:{ kind: 'paper', au: 'Pickering, E. C.', y: '1890', t: 'On the spectrum of ζ Ursae Majoris', src: 'American Journal of Science, 3rd series, 39, 46–47', use: 'Discovery of the first spectroscopic binary: Mizar’s K line splits periodically.' },
    tkachenko2016:{ kind: 'paper', au: 'Tkachenko, A., Matthews, J. M., Aerts, C., et al.', y: '2016', t: 'Stellar modelling of Spica, a high-mass spectroscopic binary with a β Cep variable primary component', src: 'Monthly Notices of the Royal Astronomical Society, 458(2), 1964–1976', doi: '10.1093/mnras/stw255', use: 'Orbit, masses, radii and temperatures of the two stars of Spica.' },
    torres2015:{ kind: 'paper', au: 'Torres, G., Claret, A., Pavlovski, K., & Dotter, A.', y: '2015', t: 'Capella (α Aurigae) revisited: New binary orbit, physical properties, and evolutionary state', src: 'The Astrophysical Journal, 807(1), 26', doi: '10.1088/0004-637X/807/1/26', use: 'Orbit, masses, radii and temperatures of the two stars of Capella.' },
    southworth2007:{ kind: 'paper', au: 'Southworth, J., Bruntt, H., & Buzasi, D. L.', y: '2007', t: 'Eclipsing binaries observed with the WIRE satellite. II. β Aurigae and non-linear limb darkening in light curves', src: 'Astronomy & Astrophysics, 467(3), 1215–1226', doi: '10.1051/0004-6361:20077184', use: 'Light curve of β Aurigae: inclination i, radii, masses and limb-darkening coefficients of the two stars.' },
    butler2006:{ kind: 'paper', au: 'Butler, R. P., Wright, J. T., Marcy, G. W., Fischer, D. A., Vogt, S. S., et al.', y: '2006', t: 'Catalog of nearby exoplanets', src: 'The Astrophysical Journal, 646(1), 505–522', doi: '10.1086/504701', use: 'Orbits of τ Boötis b and 51 Pegasi b, r.m.s. scatter of the measurements (table 3); mass, temperature and distance of the host stars (table 2).' },
    torres2008:{ kind: 'paper', au: 'Torres, G., Winn, J. N., & Holman, M. J.', y: '2008', t: 'Improved parameters for extrasolar transiting planets', src: 'The Astrophysical Journal, 677(2), 1324–1342', url: 'https://arxiv.org/abs/0801.1841', use: 'HD 209458 b: K, Rp/R⋆, a/R⋆, inclination i, host-star parameters, the planet’s mass, radius and density.' },
    charbonneau2000:{ kind: 'paper', au: 'Charbonneau, D., Brown, T. M., Latham, D. W., & Mayor, M.', y: '2000', t: 'Detection of planetary transits across a Sun-like star', src: 'The Astrophysical Journal, 529(1), L45–L48', doi: '10.1086/312457', use: 'First detection of a planet (HD 209458 b) passing in front of its host star.' },
    hubble1929:{ kind: 'paper', au: 'Hubble, E.', y: '1929', t: 'A relation between distance and radial velocity among extra-galactic nebulae', src: 'Proceedings of the National Academy of Sciences, 15(3), 168–173', doi: '10.1073/pnas.15.3.168', use: 'The original paper on the velocity–distance relation of galaxies.' },
    freedman2001:{ kind: 'paper', au: 'Freedman, W. L., Madore, B. F., Gibson, B. K., et al.', y: '2001', t: 'Final results from the Hubble Space Telescope Key Project to measure the Hubble constant', src: 'The Astrophysical Journal, 553(1), 47–72', doi: '10.1086/320638', use: 'Cepheid distances (table 4), velocities (table 5), type Ia supernovae (table 6), Tully–Fisher galaxy clusters (table 7); H₀ = 72 ± 8 km/s/Mpc.' },
    planck2018:{ kind: 'paper', au: 'Planck Collaboration: Aghanim, N., Akrami, Y., Ashdown, M., et al.', y: '2020', t: 'Planck 2018 results. VI. Cosmological parameters', src: 'Astronomy & Astrophysics, 641, A6', doi: '10.1051/0004-6361/201833910', use: 'Age of the universe about 13.8 billion years, derived from the cosmic microwave background.' },
    lelli2016: { kind: 'data', au: 'Lelli, F., McGaugh, S. S., & Schombert, J. M.', y: '2016', t: 'SPARC: Mass models for 175 disk galaxies with Spitzer photometry and accurate rotation curves', src: 'The Astronomical Journal, 152(6), 157', doi: '10.3847/0004-6256/152/6/157', use: 'Rotation curves, 3.6 µm luminosities and gas masses of NGC 3198, NGC 2403, NGC 6503 and DDO 154.' },
    walter2008:{ kind: 'data', au: 'Walter, F., Brinks, E., de Blok, W. J. G., Bigiel, F., Kennicutt, R. C., Jr., Thornley, M. D., & Leroy, A.', y: '2008', t: 'THINGS: The H I Nearby Galaxy Survey', src: 'The Astronomical Journal, 136(6), 2563–2647', doi: '10.1088/0004-6256/136/6/2563', use: 'Hydrogen maps and velocity fields (VLA radio telescope) behind the 3D views of NGC 3198, NGC 2403 and DDO 154.' },
    begeman1991:{ kind: 'paper', au: 'Begeman, K. G., Broeils, A. H., & Sanders, R. H.', y: '1991', t: 'Extended rotation curves of spiral galaxies: Dark haloes and modified dynamics', src: 'Monthly Notices of the Royal Astronomical Society, 249(3), 523–537', doi: '10.1093/mnras/249.3.523', use: 'Rotation curves measured with the 21 cm line, and the isothermal dark-halo model.' },
    rubin1970:{ kind: 'paper', au: 'Rubin, V. C., & Ford, W. K., Jr.', y: '1970', t: 'Rotation of the Andromeda Nebula from a spectroscopic survey of emission regions', src: 'The Astrophysical Journal, 159, 379', doi: '10.1086/150317', use: 'Measuring the rotation of the Andromeda Galaxy with spectra.' },
    milgrom1983:{ kind: 'paper', au: 'Milgrom, M.', y: '1983', t: 'A modification of the Newtonian dynamics as a possible alternative to the hidden mass hypothesis', src: 'The Astrophysical Journal, 270, 365', doi: '10.1086/161130', use: 'A different explanation: changing the law of dynamics instead of adding dark matter.' },
    newell2014:{ kind: 'paper', au: 'Newell, P. T., Liou, K., Zhang, Y., Sotirelis, T., Paxton, L. J., & Mitchell, E. J.', y: '2014', t: 'OVATION Prime-2013: Extension of auroral precipitation model to higher disturbance levels', src: 'Space Weather, 12(6), 368–379', doi: '10.1002/2014SW001056', use: 'The OVATION auroral-oval model.' },
    swpcData:{ kind: 'data', au: 'NOAA Space Weather Prediction Center', y: 'accessed 12/2026', t: 'Aurora – 30 Minute Forecast; Planetary K-index; Real Time Solar Wind (JSON data)', src: 'services.swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast', use: 'Real-time data for the “Right now” mode.' },
    swpcTips:{ kind: 'web', au: 'NOAA Space Weather Prediction Center', y: 'accessed 12/2026', t: 'Tips on viewing the aurora', src: 'swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/content/tips-viewing-aurora', use: 'Approximate relation between Kp and the geomagnetic latitude of the edge of the auroral oval.' },
    sansonetti2005:{ kind: 'data', au: 'Sansonetti, J. E., & Martin, W. C.', y: '2005', t: 'Handbook of Basic Atomic Spectroscopic Data', src: 'Journal of Physical and Chemical Reference Data, 34(4), 1559–2259', doi: '10.1063/1.1800011', url: 'https://www.nist.gov/pml/handbook-basic-atomic-spectroscopic-data', use: 'Electron configurations, ionization energies, energy levels and spectral lines for the 99 elements in the periodic table.' },
    agilent2010:{ kind: 'book', au: 'Agilent Technologies', y: '2010', t: 'Flame Atomic Absorption Spectrometry: Analytical Methods (8th edition)', src: 'Agilent Technologies, Mulgrave', url: 'https://diverdi.colostate.edu/C433/experiments/iron%20analysis/references/aas%20methods%20-%20agilent.pdf', use: 'Working ranges of the 8 lines used in the Measure concentration mode.' },
  };
  const REF_ORDER = Object.keys(refs);
  REF_ORDER.forEach((k, i) => { refs[k].id = k; refs[k].n = i + 1; });

  // ---------- Chỉ mục vạch phổ (dựng tự động) ----------
  const index = {};
  const put = (o) => { index[o.id] = Object.assign(index[o.id] || {}, o); };
  const lid = (sp, nm) => sp + '-' + nm.toFixed(1);

  for (const [sid, sp] of Object.entries(species)) {
    sp.id = sid;
    const L = {}; sp.levels.forEach((l) => (L[l.id] = l));
    for (const t of sp.trans) {
      if (t.nr) continue;
      t.id = lid(sid, t.nm);
      put({ id: t.id, sp: sid, nm: t.nm, w: 0, name: t.name, d: t.d, tr: L[t.u].t + ' → ' + L[t.l].t, src: 'NIST' });
    }
  }
  const addFlame = (sid, f) => {
    for (const ln of f.lines) {
      ln.id = lid(sid, ln.nm);
      const base = { id: ln.id, sp: sid, nm: ln.nm, w: ln.w || 0 };
      if (ln.mol) Object.assign(base, { mol: ln.mol, name: 'molecular band ' + ln.mol, d: ln.d || 'Emission band of the molecule ' + ln.mol + ' formed in the flame.', src: '≈' });
      else if (!index[ln.id]) Object.assign(base, { d: ln.d, src: 'NIST' });
      put(base);
    }
  };
  for (const [sid, f] of Object.entries(flame)) { f.id = sid; addFlame(sid, f); }
  addFlame('fuel', extra.fuel);
  for (const a of aurora) put({ id: a.id, alt: a.alt, aurora: true });
  // Vạch phổ sao: vạch đã có (H, Na, Ca) giữ nguyên mô tả, chỉ thêm ký hiệu Fraunhofer
  for (const l of starLines) {
    l.id = lid(l.sp, l.nm);
    const fr = l.fr ? { fr: l.fr } : {};
    if (index[l.id]) put({ id: l.id, lab: l.lab, ...fr });
    else put({ id: l.id, sp: l.sp, nm: l.nm, w: l.w || 0, lab: l.lab, name: l.lab, d: l.d, ...fr, ...(l.w ? { band: true, src: '≈' } : { src: 'NIST' }), ...(l.tell ? { tell: true } : {}) });
  }

  AL.DATA = {
    species, flame, FLAME_ORDER, extra, aurora, terms, quiz, tips, index, refs, REF_ORDER,
    stars, STAR_ORDER, starLines, binaries, BIN_ORDER, planets, EXO_ORDER, galaxies, GAL_ORDER, rotgals, ROT_ORDER,
    line: (id) => index[id],
    sp: (id) => species[id] || extra[id] || starSpecies[id] || stars[id] || binaries[id] || planets[id] || galaxies[id] || rotgals[id],
    lineId: lid,
  };
})();
