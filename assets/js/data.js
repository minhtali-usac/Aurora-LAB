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
      note: 'Oxygen (Z = 8, cấu hình 1s²2s²2p⁴). Cấu hình 2p⁴ cho ba số hạng ³P, ¹D và ¹S. Các chuyển mức ¹S → ¹D (557,7 nm) và ¹D → ³P (630,0 nm) là chuyển mức cấm, nên hai trạng thái kích thích này có thời gian sống dài; đây chính là nguồn gốc hai màu đặc trưng của cực quang.',
      levels: [
        { id: '3P', t: '³P', tl: '2p⁴ ³P (cơ bản)', E: 0 },
        { id: '1D', t: '¹D', tl: '2p⁴ ¹D', E: 1.967, x: 0.4, meta: true, tau: '≈ 134 s' },
        { id: '1S', t: '¹S', tl: '2p⁴ ¹S', E: 4.19, x: 0.6, meta: true, tau: '≈ 0,75 s' },
      ],
      trans: [
        { u: '1S', l: '1D', nm: 557.7, p: 0.95, name: 'vạch xanh lục cực quang', d: 'Màu cực quang phổ biến nhất. Đây là vạch cấm: trạng thái ¹S có thời gian sống khoảng 0,75 s trước khi phát xạ.' },
        { u: '1S', l: '3P', nm: 297.2, p: 0.05, d: 'Vạch tử ngoại, rất hiếm xảy ra.' },
        { u: '1D', l: '3P', nm: 630.0, p: 0.76, name: 'vạch đỏ cực quang', d: 'Trạng thái ¹D có thời gian sống khoảng 134 s, nên chỉ phát xạ được ở độ cao lớn (> 200 km), nơi mật độ khí đủ thấp để năng lượng kích thích không bị mất qua va chạm.' },
        { u: '1D', l: '3P', nm: 636.4, p: 0.24, d: 'Vạch đỏ yếu hơn, cùng xuất phát từ ¹D như vạch 630,0 nm nhưng kết thúc ở mức con ³P₁.' },
      ],
    },

    H: {
      sym: 'H', name: 'Hydrogen', vi: 'hiđro', color: '#ff6f91', Z: 1, core: [], ion: 13.606,
      axis: [[0, 0.7, 0.12], [9.75, 13.75, 0.88]],
      note: 'Hydrogen (Z = 1) là hệ một electron, năng lượng các mức tuân theo hệ thức $E_n = -\\dfrac{13{,}6}{n^2}\\ \\mathrm{eV}$. Các chuyển mức về n = 2 tạo dãy Balmer nằm trong vùng khả kiến.',
      levels: [
        { id: 'n1', t: 'n = 1', tl: 'n = 1 (cơ bản)', E: 0 },
        { id: 'n2', t: 'n = 2', E: 10.204, x: 0.1 },
        { id: 'n3', t: 'n = 3', E: 12.094, x: 0.34 },
        { id: 'n4', t: 'n = 4', E: 12.755, x: 0.26 },
        { id: 'n5', t: 'n = 5', E: 13.061, x: 0.18 },
        { id: 'n6', t: 'n = 6', E: 13.228, x: 0.12 },
      ],
      trans: [
        { u: 'n2', l: 'n1', nm: 121.6, p: 1, name: 'Lyman α', d: 'Vạch mạnh nhất của hydrogen, nằm trong vùng tử ngoại xa; bị khí quyển hấp thụ nên chỉ quan sát được bằng kính thiên văn ngoài không gian.' },
        { u: 'n3', l: 'n1', nm: 102.6, p: 0.3, name: 'Lyman β' },
        { u: 'n4', l: 'n1', nm: 97.3, p: 0.3, name: 'Lyman γ' },
        { u: 'n5', l: 'n1', nm: 95.0, p: 0.3, name: 'Lyman δ' },
        { u: 'n6', l: 'n1', nm: 93.8, p: 0.3, name: 'Lyman ε' },
        { u: 'n3', l: 'n2', nm: 656.3, p: 0.7, name: 'Hα (Balmer)', d: 'Vạch đỏ nổi tiếng nhất thiên văn học: các tinh vân phát xạ như Tinh vân Lạp Hộ (M42) có màu hồng đỏ nhờ vạch này.' },
        { u: 'n4', l: 'n2', nm: 486.1, p: 0.5, name: 'Hβ (Balmer)', d: 'Vạch xanh lam trong dãy Balmer.' },
        { u: 'n5', l: 'n2', nm: 434.0, p: 0.5, name: 'Hγ (Balmer)', d: 'Vạch tím-lam trong dãy Balmer.' },
        { u: 'n6', l: 'n2', nm: 410.2, p: 0.5, name: 'Hδ (Balmer)', d: 'Vạch tím, sát rìa vùng mắt nhìn thấy.' },
        { u: 'n4', l: 'n3', nm: 1875.1, p: 0.2, name: 'Paschen α', d: 'Dãy Paschen (chuyển mức về n = 3) nằm trong vùng hồng ngoại.' },
        { u: 'n5', l: 'n3', nm: 1281.8, p: 0.2, name: 'Paschen β' },
        { u: 'n6', l: 'n3', nm: 1093.8, p: 0.2, name: 'Paschen γ' },
      ],
    },

    Na: {
      sym: 'Na', name: 'Sodium', vi: 'natri', color: '#ffb43b', Z: 11, core: [2, 8], ion: 5.139,
      note: 'Sodium (Z = 11, cấu hình [Ne]3s¹). Các chuyển mức của electron hóa trị đều đi qua mức 3p trước khi về 3s, vì vậy phổ phát xạ bị chi phối bởi vạch đôi D 589,0 / 589,6 nm.',
      levels: [
        { id: '3s', t: '3s', tl: '3s ²S (cơ bản)', E: 0 },
        { id: '3p', t: '3p', tl: '3p ²P', E: 2.104, x: 0.5 },
        { id: '4s', t: '4s', tl: '4s ²S', E: 3.191, x: 0.1 },
        { id: '3d', t: '3d', tl: '3d ²D', E: 3.617, x: 0.15 },
        { id: '5s', t: '5s', tl: '5s ²S', E: 4.116, x: 0.1 },
        { id: '4d', t: '4d', tl: '4d ²D', E: 4.284, x: 0.15 },
      ],
      trans: [
        { u: '3p', l: '3s', nm: 589.0, p: 1, name: 'vạch D', d: 'Vạch D của sodium, thực chất là vạch đôi 589,0 và 589,6 nm do tách mức tinh tế của 3p. Đây là màu vàng cam của đèn hơi sodium và của NaCl trong ngọn lửa.' },
        { u: '4s', l: '3p', nm: 1138.2, p: 1 },
        { u: '3d', l: '3p', nm: 818.3, p: 1 },
        { u: '5s', l: '3p', nm: 616.1, p: 1, d: 'Vạch cam yếu (5s → 3p).' },
        { u: '4d', l: '3p', nm: 568.8, p: 1, d: 'Vạch vàng lục yếu (4d → 3p).' },
      ],
    },

    Li: {
      sym: 'Li', name: 'Lithium', vi: 'liti', color: '#ff3d6e', Z: 3, core: [2], ion: 5.392,
      note: 'Lithium (Z = 3, cấu hình [He]2s¹). Chuyển mức cộng hưởng 2p → 2s cho vạch đỏ son 670,8 nm, quyết định màu ngọn lửa đặc trưng của lithium.',
      levels: [
        { id: '2s', t: '2s', tl: '2s ²S (cơ bản)', E: 0 },
        { id: '2p', t: '2p', tl: '2p ²P', E: 1.848, x: 0.55 },
        { id: '3s', t: '3s', tl: '3s ²S', E: 3.373, x: 0.15 },
        { id: '3d', t: '3d', tl: '3d ²D', E: 3.879, x: 0.2 },
        { id: '4d', t: '4d', tl: '4d ²D', E: 4.541, x: 0.1 },
      ],
      trans: [
        { u: '2p', l: '2s', nm: 670.8, p: 1, d: 'Vạch đỏ son (carmine) tạo màu lửa đặc trưng của lithium.' },
        { u: '3s', l: '2p', nm: 812.6, p: 1 },
        { u: '3d', l: '2p', nm: 610.4, p: 1, d: 'Vạch cam, yếu hơn nhiều so với 670,8 nm.' },
        { u: '4d', l: '2p', nm: 460.3, p: 1, d: 'Vạch lam rất yếu.' },
      ],
    },

    K: {
      sym: 'K', name: 'Potassium', vi: 'kali', color: '#c79bff', Z: 19, core: [2, 8, 8], ion: 4.341,
      note: 'Potassium (Z = 19, cấu hình [Ar]4s¹). Vạch cộng hưởng 766,5 / 769,9 nm nằm sát vùng hồng ngoại, kết hợp với vạch tím 404,4 nm tạo nên màu tím hoa cà nhạt của ngọn lửa.',
      levels: [
        { id: '4s', t: '4s', tl: '4s ²S (cơ bản)', E: 0 },
        { id: '4p', t: '4p', tl: '4p ²P', E: 1.615, x: 0.55 },
        { id: '5s', t: '5s', tl: '5s ²S', E: 2.607, x: 0.15 },
        { id: '5p', t: '5p', tl: '5p ²P', E: 3.064, x: 0.2 },
        { id: '6s', t: '6s', tl: '6s ²S', E: 3.403, x: 0.1 },
      ],
      trans: [
        { u: '4p', l: '4s', nm: 766.5, p: 1, d: 'Vạch đỏ sẫm (vạch đôi với 769,9 nm), nằm sát rìa hồng ngoại nên mắt kém nhạy.' },
        { u: '5s', l: '4p', nm: 1252.2, p: 1 },
        { u: '5p', l: '4s', nm: 404.4, p: 0.4, d: 'Vạch tím; cùng vạch đỏ sẫm tạo màu tím hoa cà của lửa potassium.' },
        { u: '5p', l: '5s', nm: 2712.6, p: 0.6 },
        { u: '6s', l: '4p', nm: 693.9, p: 0.6, d: 'Vạch đỏ yếu.' },
        { u: '6s', l: '5p', nm: 3650.0, p: 0.4 },
      ],
    },

    Ca: {
      sym: 'Ca', name: 'Calcium', vi: 'canxi', color: '#ff7a2f', Z: 20, core: [2, 8, 8, 1], ion: 6.113,
      note: 'Calcium (Z = 20, cấu hình [Ar]4s²). Vạch cộng hưởng của nguyên tử là 422,7 nm; màu đỏ gạch của ngọn lửa chủ yếu do phát xạ của phân tử CaOH hình thành trong ngọn lửa.',
      levels: [
        { id: '1S', t: '¹S₀', tl: '4s² ¹S₀ (cơ bản)', E: 0 },
        { id: '3P', t: '³P₁', tl: '4s4p ³P₁', E: 1.886, x: 0.2, meta: true, tau: '≈ 0,4 ms' },
        { id: '1P', t: '¹P₁', tl: '4s4p ¹P₁', E: 2.933, x: 0.55 },
        { id: '3S', t: '³S₁', tl: '4s5s ³S₁', E: 3.91, x: 0.25 },
      ],
      trans: [
        { u: '1P', l: '1S', nm: 422.7, p: 1, d: 'Vạch mạnh nhất của nguyên tử calcium.' },
        { u: '3P', l: '1S', nm: 657.3, p: 1, d: 'Chuyển mức liên tổ hợp (thay đổi độ bội spin) nên cường độ rất yếu.' },
        { u: '3S', l: '3P', nm: 616.2, p: 0.55, d: 'Bộ ba vạch cam-đỏ 610,3 / 612,2 / 616,2 nm (³S → ³P).' },
        { u: '3S', l: '3P', nm: 612.2, p: 0.3 },
        { u: '3S', l: '3P', nm: 610.3, p: 0.15 },
      ],
    },

    Sr: {
      sym: 'Sr', name: 'Strontium', vi: 'stronti', color: '#ff3048', Z: 38, core: [2, 8, 18, 8, 1], ion: 5.695,
      note: 'Strontium (Z = 38, cấu hình [Kr]5s²). Vạch cộng hưởng của nguyên tử là 460,7 nm; màu đỏ thẫm của ngọn lửa chủ yếu do các dải phát xạ của phân tử SrOH.',
      levels: [
        { id: '1S', t: '¹S₀', tl: '5s² ¹S₀ (cơ bản)', E: 0 },
        { id: '3P', t: '³P₁', tl: '5s5p ³P₁', E: 1.798, x: 0.25, meta: true, tau: '≈ 21 µs' },
        { id: '1P', t: '¹P₁', tl: '5s5p ¹P₁', E: 2.69, x: 0.5 },
        { id: '3S', t: '³S₁', tl: '5s6s ³S₁', E: 3.6, x: 0.25 },
      ],
      trans: [
        { u: '1P', l: '1S', nm: 460.7, p: 1, d: 'Vạch mạnh nhất của nguyên tử strontium. Dù lửa có màu đỏ, phổ vẫn có vạch lam này.' },
        { u: '3P', l: '1S', nm: 689.3, p: 1, d: 'Chuyển mức liên tổ hợp, vạch rất hẹp.' },
        { u: '3S', l: '3P', nm: 707.0, p: 0.55, d: 'Bộ ba vạch đỏ 679,1 / 687,8 / 707,0 nm (³S → ³P).' },
        { u: '3S', l: '3P', nm: 687.8, p: 0.33 },
        { u: '3S', l: '3P', nm: 679.1, p: 0.12 },
      ],
    },

    Ba: {
      sym: 'Ba', name: 'Barium', vi: 'bari', color: '#b6ff5c', Z: 56, core: [2, 8, 18, 18, 8, 1], ion: 5.212,
      note: 'Barium (Z = 56, cấu hình [Xe]6s²). Vạch cộng hưởng 553,5 nm cùng các dải phân tử BaOH và BaCl tạo nên màu xanh lục táo của ngọn lửa.',
      levels: [
        { id: '1S', t: '¹S₀', tl: '6s² ¹S₀ (cơ bản)', E: 0 },
        { id: '3P', t: '³P₁', tl: '6s6p ³P₁', E: 1.567, x: 0.3, meta: true, tau: '≈ 1,3 µs' },
        { id: '1P', t: '¹P₁', tl: '6s6p ¹P₁', E: 2.239, x: 0.7 },
      ],
      trans: [
        { u: '1P', l: '1S', nm: 553.5, p: 1, d: 'Vạch mạnh nhất của nguyên tử barium.' },
        { u: '3P', l: '1S', nm: 791.1, p: 1, d: 'Vạch liên tổ hợp, nằm trong vùng hồng ngoại gần.' },
      ],
    },

    Cu: {
      sym: 'Cu', name: 'Copper', vi: 'đồng', color: '#36e6c4', Z: 29, core: [2, 8, 18], ion: 7.726,
      note: 'Copper (Z = 29, cấu hình [Ar]3d¹⁰4s¹). Phổ có nhóm vạch xanh lục 510,6 / 515,3 / 521,8 nm. Hai mức ²D (cấu hình 3d⁹4s²) là mức giả bền; trong ngọn lửa chúng mất năng lượng qua va chạm thay vì phát xạ.',
      levels: [
        { id: '2S', t: '4s ²S', tl: '3d¹⁰4s ²S (cơ bản)', E: 0 },
        { id: 'D52', t: '²D₅/₂', tl: '3d⁹4s² ²D₅/₂', E: 1.389, meta: true, tau: 'rất lâu' },
        { id: 'D32', t: '²D₃/₂', tl: '3d⁹4s² ²D₃/₂', E: 1.642, meta: true, tau: 'rất lâu' },
        { id: '4p', t: '4p ²P', tl: '3d¹⁰4p ²P', E: 3.8, x: 0.6 },
        { id: '4d', t: '4d ²D', tl: '3d¹⁰4d ²D', E: 6.19, x: 0.4 },
      ],
      trans: [
        { u: '4p', l: '2S', nm: 324.8, p: 0.6, d: 'Vạch tử ngoại, mạnh nhất của copper.' },
        { u: '4p', l: 'D52', nm: 510.6, p: 0.25, d: 'Vạch xanh lục 510,6 nm.' },
        { u: '4p', l: 'D32', nm: 578.2, p: 0.15, d: 'Vạch vàng 578,2 nm.' },
        { u: '4d', l: '4p', nm: 521.8, p: 0.55, d: 'Vạch xanh lục 521,8 nm (4d → 4p).' },
        { u: '4d', l: '4p', nm: 515.3, p: 0.45, d: 'Vạch xanh lục 515,3 nm (4d → 4p).' },
        { u: 'D52', l: '2S', nr: true, p: 1 },
        { u: 'D32', l: '2S', nr: true, p: 1 },
      ],
    },

    N2p: {
      sym: 'N₂⁺', name: 'Ion nitrogen phân tử', vi: 'ion nitơ phân tử', color: '#9a86ff', model: 'molecule', core: [], ion: null,
      note: 'Trong cực quang, electron năng lượng cao ion hóa phân tử N₂, tạo ion N₂⁺ ở trạng thái kích thích B²Σu⁺. Trạng thái này phát xạ gần như tức thời (khoảng 60 ns) thành hệ dải âm thứ nhất ở 391,4 và 427,8 nm.',
      levels: [
        { id: 'X0', t: 'X v=0', tl: 'X²Σg⁺, v = 0 (cơ bản)', E: 0 },
        { id: 'X1', t: 'X v=1', tl: 'X²Σg⁺, v = 1 (dao động)', E: 0.27 },
        { id: 'X2', t: 'X v=2', tl: 'X²Σg⁺, v = 2 (dao động)', E: 0.535 },
        { id: 'B0', t: 'B v=0', tl: 'B²Σu⁺, v = 0', E: 3.168, x: 1 },
      ],
      trans: [
        { u: 'B0', l: 'X0', nm: 391.4, p: 0.65, name: 'dải âm thứ nhất (0–0)', d: 'Vạch tím sát vùng tử ngoại, mắt kém nhạy nhưng máy ảnh ghi nhận rõ.' },
        { u: 'B0', l: 'X1', nm: 427.8, p: 0.28, name: 'dải âm thứ nhất (0–1)', d: 'Màu tím-lam ở rìa dưới của những dải cực quang mạnh.' },
        { u: 'B0', l: 'X2', nm: 470.9, p: 0.07, name: 'dải âm thứ nhất (0–2)', d: 'Vạch lam yếu.' },
        { u: 'X1', l: 'X0', nr: true, p: 1 },
        { u: 'X2', l: 'X1', nr: true, p: 1 },
      ],
    },
  };

  // Thử nghiệm ngọn lửa: màu lửa nhìn thấy + vạch/dải phát xạ (I: cường độ tương đối, w: bề rộng dải, nm).
  const flame = {
    Na: { salt: 'NaCl', look: 'vàng cam rực', glow: '#ffb02a', bright: 1.15,
      lines: [{ nm: 589.0, I: 1 }, { nm: 589.6, I: 0.55, d: 'Vạch D₁, cặp đôi với 589,0 nm.' }],
      tip: 'Vạch đôi D 589,0 / 589,6 nm mạnh tới mức lấn át màu của hầu hết các nguyên tố khác.' },
    Li: { salt: 'LiCl', look: 'đỏ son', glow: '#ff2f61', bright: 1,
      lines: [{ nm: 670.8, I: 1 }, { nm: 610.4, I: 0.18 }, { nm: 460.3, I: 0.05 }],
      tip: 'Một vạch đỏ 670,8 nm rất mạnh, gần như đứng một mình.' },
    K: { salt: 'KCl', look: 'tím hoa cà nhạt', glow: '#c6a4ff', bright: 0.72,
      lines: [{ nm: 766.5, I: 1 }, { nm: 769.9, I: 0.6, d: 'Cặp đôi với 766,5 nm.' }, { nm: 404.4, I: 0.38 }, { nm: 404.7, I: 0.2, d: 'Cặp đôi với 404,4 nm.' }],
      tip: 'Hai đầu quang phổ: vạch đỏ sẫm ~767 nm và vạch tím ~404 nm. Nếu lẫn sodium, phải nhìn qua kính coban xanh để chặn màu vàng.' },
    Ca: { salt: 'CaCl₂', look: 'đỏ gạch – cam', glow: '#ff6a26', bright: 0.95,
      lines: [{ nm: 422.7, I: 0.35 }, { nm: 554, I: 0.6, w: 12, mol: 'CaOH' }, { nm: 622, I: 1, w: 18, mol: 'CaOH' }],
      tip: 'Dải cam-đỏ rộng quanh 622 nm và dải lục quanh 554 nm của phân tử CaOH.' },
    Sr: { salt: 'SrCl₂', look: 'đỏ thẫm', glow: '#ff1f3a', bright: 1,
      lines: [{ nm: 460.7, I: 0.35 }, { nm: 606, I: 0.55, w: 10, mol: 'SrOH' }, { nm: 662, I: 1, w: 30, mol: 'SrOH / SrCl' }],
      tip: 'Dải đỏ rộng 640–690 nm, dải cam ~606 nm và một vạch lam 460,7 nm. Khác hẳn vạch đỏ đơn lẻ của lithium.' },
    Ba: { salt: 'BaCl₂', look: 'xanh lục táo', glow: '#b9ff66', bright: 0.9,
      lines: [{ nm: 553.5, I: 0.7 }, { nm: 487, I: 0.35, w: 6, mol: 'BaOH' }, { nm: 513, I: 0.8, w: 8, mol: 'BaOH' }, { nm: 524, I: 1, w: 6, mol: 'BaCl' }],
      tip: 'Cụm vạch và dải xanh lục 510–555 nm.' },
    Cu: { salt: 'CuCl₂', look: 'xanh lam – lục', glow: '#2fe8c2', bright: 0.95,
      lines: [{ nm: 510.6, I: 0.55 }, { nm: 515.3, I: 0.45 }, { nm: 521.8, I: 0.6 }, { nm: 435, I: 0.6, w: 30, mol: 'CuCl' }, { nm: 535, I: 0.5, w: 24, mol: 'CuOH' }],
      tip: 'Bộ ba vạch xanh lục 510–522 nm cộng dải lam rộng của CuCl.' },
    // Các mẫu dưới đây: vạch nguyên tử theo cẩm nang NIST (assets/data/elements.js), dải BO₂ theo tài liệu quang kế ngọn lửa
    Rb: { salt: 'RbCl', look: 'tím đỏ', glow: '#d77bd8', bright: 0.72,
      lines: [{ nm: 780.0, I: 1 }, { nm: 794.8, I: 0.6 }, { nm: 420.2, I: 0.42 }, { nm: 421.6, I: 0.25 }],
      tip: 'Giống potassium: một đầu đỏ sẫm 780,0 nm, một đầu tím. Cặp vạch tím của rubidium nằm ở 420,2 / 421,6 nm, còn của potassium ở 404 nm.' },
    Cs: { salt: 'CsCl', look: 'xanh lam – tím', glow: '#8a93ff', bright: 0.75,
      lines: [{ nm: 455.5, I: 1 }, { nm: 459.3, I: 0.5 }, { nm: 852.1, I: 1 }, { nm: 894.3, I: 0.6 }],
      tip: 'Cặp vạch lam 455,5 / 459,3 nm. Hai vạch mạnh nhất, 852,1 và 894,3 nm, nằm trong vùng hồng ngoại nên mắt không thấy.' },
    In: { salt: 'InCl₃', look: 'xanh chàm', glow: '#5a5cff', bright: 0.9,
      lines: [{ nm: 451.1, I: 1 }, { nm: 410.2, I: 0.6 }],
      tip: 'Vạch chàm 451,1 nm và vạch tím 410,2 nm. Nguyên tố này được tìm ra năm 1863 nhờ vạch chàm và được đặt tên theo màu đó.' },
    Tl: { salt: 'TlCl', look: 'xanh lục tươi', glow: '#5dff5a', bright: 1,
      lines: [{ nm: 535.0, I: 1 }, { nm: 377.6, I: 0.5 }],
      tip: 'Một vạch lục 535,0 nm đứng một mình trong vùng nhìn thấy. Thallium rất độc: chỉ xem trong mô phỏng, không tự làm phép thử này.' },
    Pb: { salt: 'PbCl₂', look: 'trắng xanh nhạt', glow: '#c3d2ff', bright: 0.65,
      lines: [{ nm: 405.8, I: 0.7 }, { nm: 368.3, I: 0.6 }, { nm: 364.0, I: 0.3 }],
      tip: 'Vạch tím 405,8 nm nằm sát rìa vùng nhìn thấy nên màu lửa rất nhạt, khó nhận bằng mắt. Chì độc: chỉ xem trong mô phỏng.' },
    B: { salt: 'H₃BO₃', look: 'xanh lục sáng', glow: '#7dff7a', bright: 0.95,
      lines: [{ nm: 452, I: 0.15, w: 12, mol: 'BO₂' }, { nm: 471, I: 0.3, w: 12, mol: 'BO₂' }, { nm: 493, I: 0.55, w: 12, mol: 'BO₂' }, { nm: 518, I: 0.85, w: 14, mol: 'BO₂' }, { nm: 546, I: 1, w: 14, mol: 'BO₂' }, { nm: 580, I: 0.6, w: 14, mol: 'BO₂' }],
      tip: 'Một chuỗi dải cách nhau khá đều từ 452 đến 580 nm của phân tử BO₂. Nguyên tử boron không có vạch mạnh nào trong vùng nhìn thấy.' },
  };
  const FLAME_ORDER = ['Na', 'Cu', 'Sr', 'Ba', 'K', 'Li', 'Ca', 'Rb', 'Cs', 'In', 'Tl', 'Pb', 'B'];

  // Lửa đèn khí chưa có muối: gốc CH và C₂ (dải Swan).
  const extra = {
    fuel: { sym: 'CH·C₂', name: 'Khí đốt', vi: 'lửa đèn khí', color: '#5b8cff',
      lines: [{ nm: 431.4, I: 0.5, w: 4, mol: 'CH', d: 'Dải của gốc CH: tạo màu lam của lửa đèn khí.' }, { nm: 516.5, I: 0.4, w: 5, mol: 'C₂ (dải Swan)', d: 'Dải Swan của phân tử C₂.' }, { nm: 473.7, I: 0.22, w: 5, mol: 'C₂ (dải Swan)', d: 'Dải Swan của phân tử C₂.' }] },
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
    sO: { sym: 'O', name: 'Sao loại O', vi: 'nóng nhất', look: 'xanh lam', T: 35000, range: 'trên 30 000 K', ex: '10 Lacertae (O9 V)', key: 'vạch helium ion hóa (He II), hydrogen yếu' },
    sB: { sym: 'B', name: 'Sao loại B', look: 'lam trắng', T: 15000, range: '10 000–30 000 K', ex: 'Rigel (B8 Ia), Spica (B1 III–IV)', key: 'vạch helium trung hòa (He I), hydrogen mạnh' },
    sA: { sym: 'A', name: 'Sao loại A', look: 'trắng', T: 9000, range: '7 500–10 000 K', ex: 'Vega (A0 V), Sirius (A1 V)', key: 'vạch hydrogen đậm nhất trong bảy loại' },
    sF: { sym: 'F', name: 'Sao loại F', look: 'trắng vàng', T: 6700, range: '6 000–7 500 K', ex: 'Procyon (F5 IV–V), Canopus', key: 'hydrogen còn mạnh, Ca II H và K đậm dần' },
    sG: { sym: 'G', name: 'Sao loại G', vi: 'như Mặt Trời', look: 'vàng', T: 5772, range: '5 200–6 000 K', ex: 'Mặt Trời (G2 V), Capella', key: 'Ca II H và K rất đậm, nhiều vạch kim loại (Fe, Mg, Na)' },
    sK: { sym: 'K', name: 'Sao loại K', look: 'cam', T: 4400, range: '3 700–5 200 K', ex: 'Arcturus (K1.5 III), Aldebaran (K5 III)', key: 'vạch kim loại trung hòa đậm, hydrogen rất yếu' },
    sM: { sym: 'M', name: 'Sao loại M', vi: 'nguội nhất', look: 'đỏ', T: 3300, range: '2 400–3 700 K', ex: 'Betelgeuse (M1–M2 Ia–ab), Antares (M1.5 Iab)', key: 'dải phân tử TiO chiếm ưu thế' },
  };
  const STAR_ORDER = Object.keys(stars);

  // Vạch hấp thụ trong phổ sao (bước sóng trong không khí theo NIST ASD; dải phân tử ghi vị trí đầu dải).
  //  k   : độ sâu tương đối theo loại [O, B, A, F, G, K, M]. Đây là XU HƯỚNG định tính theo Gray & Corbally (2009)
  //        và bảng 17.2 của Astronomy 2e, dùng cho mô phỏng, không phải độ sâu đo được.
  //  w   : dải phân tử (nm). TiO và O₂ có mép sắc ở phía xanh (đầu dải) rồi nhạt dần về phía đỏ.
  //  fr  : ký hiệu Fraunhofer (1814). tell: vạch do khí quyển Trái Đất hấp thụ, không dịch theo chuyển động của sao.
  const BALMER = [0.3, 0.65, 1, 0.7, 0.4, 0.2, 0.08];
  const starLines = [
    { sp: 'CaII', nm: 393.4, lab: 'Ca II K', fr: 'K', k: [0.05, 0.1, 0.35, 0.8, 0.95, 0.95, 0.8], d: 'Vạch K của ion calcium (Ca⁺). Cùng vạch H 396,8 nm, đây là cặp vạch tối đậm nhất trong phổ Mặt Trời.' },
    { sp: 'CaII', nm: 396.8, lab: 'Ca II H', fr: 'H', k: [0.05, 0.1, 0.3, 0.75, 0.9, 0.9, 0.75], d: 'Vạch H của ion calcium (Ca⁺), cặp đôi với vạch K 393,4 nm.' },
    { sp: 'H', nm: 410.2, lab: 'Hδ', fr: 'h', k: BALMER },
    { sp: 'Ca', nm: 422.7, lab: 'Ca I', fr: 'g', k: [0, 0, 0.03, 0.15, 0.35, 0.7, 0.85], d: 'Vạch của calcium trung hòa. Sao càng nguội, calcium càng ít bị ion hóa nên vạch này càng đậm.' },
    { sp: 'CH', nm: 430.8, w: 1.5, lab: 'dải G', fr: 'G', k: [0, 0, 0, 0.2, 0.55, 0.6, 0.3], d: 'Dải G: cụm vạch của gốc CH (lẫn vài vạch sắt và calcium), dấu hiệu quen thuộc của sao loại G và K.' },
    { sp: 'H', nm: 434.0, lab: 'Hγ', fr: 'G′', k: BALMER },
    { sp: 'Fe', nm: 438.4, lab: 'Fe I', fr: 'd', k: [0, 0, 0.05, 0.25, 0.45, 0.6, 0.45], d: 'Một trong hàng nghìn vạch của sắt trong phổ Mặt Trời.' },
    { sp: 'He', nm: 447.1, lab: 'He I', k: [0.35, 0.55, 0.05, 0, 0, 0, 0], d: 'Vạch helium trung hòa. Phải nóng trên khoảng 10 000 K mới đủ kích thích helium, nên vạch này chỉ có ở sao loại O và B.' },
    { sp: 'MgII', nm: 448.1, lab: 'Mg II', k: [0.05, 0.25, 0.35, 0.15, 0.05, 0, 0], d: 'Vạch của ion magnesium (Mg⁺). So độ đậm của nó với vạch He I 447,1 nm ngay bên cạnh là cách cổ điển để phân biệt sao loại B với sao loại A.' },
    { sp: 'HeII', nm: 454.1, lab: 'He II', k: [0.35, 0, 0, 0, 0, 0, 0], d: 'Vạch helium ion hóa (He⁺). Chỉ sao loại O mới đủ nóng để ion hóa helium.' },
    { sp: 'HeII', nm: 468.6, lab: 'He II', k: [0.5, 0.02, 0, 0, 0, 0, 0], d: 'Vạch He II mạnh nhất trong vùng nhìn thấy, dấu hiệu nhận biết sao loại O.' },
    { sp: 'TiO', nm: 476.1, w: 6, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.03, 0.45] },
    { sp: 'H', nm: 486.1, lab: 'Hβ', fr: 'F', k: BALMER },
    { sp: 'He', nm: 492.2, lab: 'He I', k: [0.15, 0.35, 0.02, 0, 0, 0, 0], d: 'Vạch helium trung hòa, có ở sao loại O và B.' },
    { sp: 'TiO', nm: 495.4, w: 8, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.05, 0.6] },
    { sp: 'Mg', nm: 516.7, lab: 'Mg b', fr: 'b₄', k: [0, 0, 0.05, 0.2, 0.4, 0.55, 0.45] },
    { sp: 'TiO', nm: 516.7, w: 9, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.05, 0.6] },
    { sp: 'Mg', nm: 517.3, lab: 'Mg b', fr: 'b₂', k: [0, 0, 0.08, 0.25, 0.5, 0.65, 0.5] },
    { sp: 'Mg', nm: 518.4, lab: 'Mg b', fr: 'b₁', k: [0, 0, 0.1, 0.3, 0.55, 0.75, 0.55], d: 'Bộ ba vạch b của magnesium (516,7 · 517,3 · 518,4 nm), rất rõ trong phổ Mặt Trời.' },
    { sp: 'Fe', nm: 527.0, lab: 'Fe I', fr: 'E₂', k: [0, 0, 0.05, 0.25, 0.45, 0.6, 0.45], d: 'Vạch E₂ của sắt, một trong các vạch Fraunhofer đầu tiên được đặt tên.' },
    { sp: 'HeII', nm: 541.2, lab: 'He II', k: [0.3, 0, 0, 0, 0, 0, 0], d: 'Vạch helium ion hóa, chỉ có ở sao loại O.' },
    { sp: 'TiO', nm: 544.8, w: 10, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.05, 0.7] },
    { sp: 'He', nm: 587.6, lab: 'He I', fr: 'D₃', k: [0.3, 0.45, 0.03, 0, 0, 0, 0], d: 'Vạch vàng của helium. Năm 1868, helium được phát hiện nhờ chính vạch này trong ánh sáng Mặt Trời, gần 30 năm trước khi tìm thấy nó trên Trái Đất.' },
    { sp: 'Na', nm: 589.0, lab: 'Na D', fr: 'D₂', k: [0, 0, 0.05, 0.25, 0.6, 0.8, 0.85] },
    { sp: 'Na', nm: 589.6, lab: 'Na D', fr: 'D₁', k: [0, 0, 0.04, 0.2, 0.55, 0.75, 0.8] },
    { sp: 'TiO', nm: 615.9, w: 12, lab: 'TiO', k: [0, 0, 0, 0, 0, 0.08, 0.75] },
    { sp: 'H', nm: 656.3, lab: 'Hα', fr: 'C', k: BALMER },
    { sp: 'He', nm: 667.8, lab: 'He I', k: [0.2, 0.3, 0.02, 0, 0, 0, 0], d: 'Vạch helium trung hòa, ngay cạnh Hα.' },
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
    Fe: { sym: 'Fe', name: 'Iron', vi: 'sắt', color: '#ffc58a' },
    CH: { sym: 'CH', name: 'Gốc CH', vi: 'phân tử', color: '#ffcf8a' },
    TiO: { sym: 'TiO', name: 'Titanium oxide', vi: 'phân tử', color: '#ff9f7a' },
    O2: { sym: 'O₂', name: 'Oxygen phân tử', vi: 'khí quyển Trái Đất', color: '#9aa7b8' },
  };

  // ---------- Sao đôi quang phổ (hai bộ vạch, chế độ “Sao đôi” của thí nghiệm Đọc phổ sao) ----------
  // Thông số quỹ đạo lấy nguyên từ nguồn ghi ở src (A là sao chính theo quy ước của bài báo):
  //  P chu kỳ (ngày) · e tâm sai · w góc cận tinh ω của sao A (độ) · K biên độ vận tốc xuyên tâm của A, B (km/s)
  //  g vận tốc khối tâm γ (km/s) · i góc nghiêng quỹ đạo (độ) · M khối lượng công bố (M☉) để đối chiếu
  //  R bán kính (R☉), null nếu nguồn không cho · T nhiệt độ hiệu dụng (K) dùng vẽ phổ liên tục
  //  ci vị trí trên thang O…M (0…6) chỉ dùng chọn độ sâu vạch (minh họa) · line vạch mặc định trong ô phóng to
  const binaries = {
    mizar: {
      sym: 'Mizar', name: 'Mizar A', vi: 'ζ¹ Ursae Majoris, chòm Đại Hùng', P: 20.5385, e: 0.5415, w: 105.21, K: [66.479, 66.012], g: -7.342, i: 60.5,
      M: [2.2224, 2.2381], R: null, T: [9000, 9000], ci: [2, 2], cls: ['A', 'A'], line: 'MgII-448.1',
      blurb: 'Hai sao lùn loại A gần giống hệt nhau, quỹ đạo rất dẹt (e ≈ 0,54). Đây là sao đôi quang phổ đầu tiên được phát hiện: năm 1889, E. C. Pickering thấy vạch K của nó lúc đơn, lúc tách đôi theo chu kỳ.',
      tnote: 'Nguồn chỉ cho loại quang phổ (hai sao lùn loại A sớm), nên nhiệt độ 9 000 K là giá trị đại diện của loại A.',
      src: 'Behr và cs. (2011): P, e, ω, K, γ và khối lượng; Hummel và cs. (1998): góc nghiêng i đo bằng giao thoa kế; Pickering (1890).',
    },
    spica: {
      sym: 'Spica', name: 'Spica', vi: 'α Virginis, chòm Xử Nữ', P: 4.0145, e: 0.133, w: 255.6, K: [123.7, 196.1], g: -0.5, i: 63.1,
      M: [11.43, 7.21], R: [7.47, 3.74], T: [25300, 20585], ci: [1, 1], cls: ['B', 'B'], line: 'He-447.1',
      blurb: 'Hai sao loại B rất nóng, nặng gấp khoảng 11 và 7 lần Mặt Trời, quay quanh nhau chỉ trong 4 ngày. Sao B nhẹ hơn nên chạy nhanh hơn: vạch của nó dao động mạnh hơn.',
      src: 'Tkachenko và cs. (2016): P, e, ω, K, γ, i, khối lượng, bán kính và nhiệt độ.',
    },
    capella: {
      sym: 'Capella', name: 'Capella', vi: 'α Aurigae, chòm Ngự Phu', P: 104.02128, e: 0.00089, w: 342.6, K: [25.9611, 26.86], g: 29.9387, i: 137.156,
      M: [2.5687, 2.4828], R: [11.98, 8.83], T: [4970, 5730], ci: [4.8, 4], cls: ['G8 III', 'G0 III'], line: 'Fe-438.4',
      blurb: 'Hai sao khổng lồ màu vàng, quỹ đạo gần như tròn (e ≈ 0,001), chu kỳ 104 ngày. Cả hệ đang lùi xa ta khoảng 30 km/s, nên hai đường cong dao động quanh γ chứ không quanh 0.',
      src: 'Torres và cs. (2015): P, e, ω, K, γ, i, khối lượng, bán kính và nhiệt độ.',
    },
    // sao đôi che khuất: eb = người học tự tìm i từ đường cong ánh sáng; ld = hệ số tối rìa bậc hai [u, v] của A, B
    betaaur: {
      sym: 'β Aur', name: 'β Aurigae', vi: 'Menkalinan, chòm Ngự Phu', P: 3.96004673, e: 0.00183, w: 90.47, K: [107.46, 111.49], g: -17.06, i: 76.8,
      M: [2.376, 2.291], R: [2.762, 2.568], T: [9350, 9200], ci: [2, 2], cls: ['A1m IV', 'A1m IV'], line: 'MgII-448.1',
      eb: true, ld: [[0.21, 0.248], [0.187, 0.277]],
      blurb: 'Hai sao loại A gần giống nhau, quay quanh nhau trong 4 ngày. Mặt quỹ đạo nghiêng gần ngang tầm nhìn nên hai sao che nhau một phần: mỗi vòng độ sáng tụt nhẹ hai lần. Từ đường cong ánh sáng ta tìm được góc nghiêng i, nên cân được khối lượng thật của từng sao.',
      src: 'Southworth và cs. (2007): P, e, ω, i, bán kính, khối lượng, hệ số tối rìa và nhiệt độ; K và γ theo quỹ đạo của Smith (1948), lấy qua Southworth và cs. (2007) và Behr và cs. (2011).',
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
      sym: 'τ Boo', name: 'τ Boötis b', star: 'τ Boötis', vi: 'chòm Mục Phu, cách 15,6 pc', P: 3.312463, K: 461.1, Ms: 1.35, d: 15.6, sig: 62, T: 6387, ci: 3.6,
      Msini: 4.13, a: 0.0481,
      blurb: 'Hành tinh khí khổng lồ nặng ít nhất 4 lần Sao Mộc, quay sát sao trong 3,3 ngày. Sao lắc tới gần 0,5 km/s, nên đây là mục tiêu dễ săn nhất.',
      src: 'Butler và cs. (2006): P, K, r.m.s. của số đo (bảng 3), khối lượng, nhiệt độ và khoảng cách của sao (bảng 2).',
    },
    peg51: {
      sym: '51 Peg', name: '51 Pegasi b', star: '51 Pegasi', vi: 'chòm Phi Mã, cách 15,4 pc', P: 4.230785, K: 55.94, Ms: 1.09, d: 15.36, sig: 7.0, T: 5787, ci: 4.1,
      Msini: 0.472, a: 0.0527,
      blurb: 'Hành tinh đầu tiên được tìm thấy quanh một ngôi sao giống Mặt Trời (Mayor và Queloz, 1995; giải Nobel Vật lý 2019). Sao chỉ lắc khoảng 56 m/s, chậm hơn một chiếc xe đua.',
      src: 'Butler và cs. (2006): P, K, r.m.s. của số đo (bảng 3), khối lượng, nhiệt độ và khoảng cách của sao (bảng 2); phát hiện: Mayor và Queloz (1995).',
    },
    hd209458: {
      sym: 'HD 209458', name: 'HD 209458 b', star: 'HD 209458', vi: 'chòm Phi Mã, cách 47 pc', P: 3.524746, K: 84.67, Ms: 1.119, Rs: 1.155, d: 47.1, sig: 5.0, T: 6065, ci: 3.9,
      Mp: 0.685, Rp: 1.359, rho: 0.338, a: 0.04707,
      tr: { k: 0.12086, aR: 8.76, i: 86.71 },
      blurb: 'Hành tinh đầu tiên được thấy đi qua trước sao chủ (Charbonneau và cs., 2000). Mỗi 3,5 ngày độ sáng sao giảm khoảng 1,5%, nên ngoài khối lượng ta còn đo được cả kích thước của nó.',
      src: 'Torres, Winn và Holman (2008): P, K, Rp/R⋆, a/R⋆, i, khối lượng, bán kính và nhiệt độ sao, khối lượng, bán kính và mật độ hành tinh (bảng 1, 2, 3, 5); r.m.s. của số đo theo Butler và cs. (2006); khoảng cách theo Butler và cs. (2006).',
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
    m81: { sym: 'M81', name: 'M81 (NGC 3031)', vi: 'thiên hà xoắn ốc, chòm Đại Hùng', v: -34, D: 3.55, how: 'cepheid', frame: 'helio', kind: 'spiral' },
    m100: { sym: 'M100', name: 'M100 (NGC 4321)', vi: 'thiên hà xoắn ốc trong cụm Xử Nữ', v: 1571, D: 14.32, how: 'cepheid', frame: 'helio', kind: 'spiral' },
    n1365: { sym: 'NGC 1365', name: 'NGC 1365', vi: 'thiên hà xoắn ốc có thanh, cụm Thiên Lò', v: 1636, D: 17.22, how: 'cepheid', frame: 'helio', kind: 'spiral' },
    uma: { sym: 'UMa', name: 'Nhóm Đại Hùng', vi: 'nhóm thiên hà Ursa Major', v: 1088, D: 19.8, how: 'tf', frame: 'cmb', kind: 'cluster' },
    hydra: { sym: 'Hydra', name: 'Cụm Trường Xà', vi: 'cụm thiên hà Hydra', v: 4061, D: 58.3, how: 'tf', frame: 'cmb', kind: 'cluster' },
    coma: { sym: 'Coma', name: 'Cụm Hậu Phát', vi: 'cụm thiên hà Coma', v: 7143, D: 85.6, how: 'tf', frame: 'cmb', kind: 'cluster' },
    a2634: { sym: 'A2634', name: 'Abell 2634', vi: 'cụm thiên hà trong chòm Phi Mã', v: 8930, D: 114.9, how: 'tf', frame: 'cmb', kind: 'cluster' },
    sn90af: { sym: '1990af', name: 'Thiên hà chủ của SN 1990af', vi: 'nơi một siêu tân tinh loại Ia bùng nổ năm 1990', v: 15055, D: 198.6, how: 'sn', frame: 'cmb', kind: 'host' },
    sn92ae: { sym: '1992ae', name: 'Thiên hà chủ của SN 1992ae', vi: 'nơi một siêu tân tinh loại Ia bùng nổ năm 1992', v: 22426, D: 274.6, how: 'sn', frame: 'cmb', kind: 'host' },
    sn92aq: { sym: '1992aq', name: 'Thiên hà chủ của SN 1992aq', vi: 'nơi một siêu tân tinh loại Ia bùng nổ năm 1992', v: 30253, D: 467.0, how: 'sn', frame: 'cmb', kind: 'host' },
  };
  const GAL_ORDER = Object.keys(galaxies);

  // ---------- Đường cong quay (chế độ “Đường cong quay”) ----------
  // Cơ sở dữ liệu SPARC (Lelli, McGaugh & Schombert, 2016): khoảng cách D (Mpc), góc nghiêng inc (độ), độ sáng ở 3,6 µm L và
  // khối lượng hydrogen trung hòa MHI (10⁹ lần Mặt Trời), thang dài đĩa sao Rd (kpc).
  // rc: từng điểm đo [R (kpc), V đo được, sai số, V do khí, V do sao khi Υ⋆ = 1 M☉/L☉] (km/s); V khí đã nhân 1,33 để kể cả helium.
  const rotgals = {
    n3198: { sym: 'NGC 3198', name: 'NGC 3198', vi: 'thiên hà xoắn ốc, chòm Đại Hùng', D: 13.8, inc: 73, L: 38.279, MHI: 10.869, Rd: 3.14, color: '#9fd0ff',
      orig: 'Daigle và cs. (2006); Begeman và cs. (1991)',
      rc: [[0.32,24.4,35.9,0,63.28],[0.64,43.3,16.3,0,73.66],[0.96,45.5,16.1,0,78.98],[1.28,58.5,15.4,0.35,82.7],[1.61,68.8,7.61,0.15,84.22],[1.93,76.9,10.3,-0.05,83.17],[2.24,82,8.09,-0.47,87.04],[2.57,86.9,7.6,-0.95,88.91],[2.89,97.6,3.03,-1.43,88.98],[3.21,100,5.31,-1.14,93.81],[3.54,107,7.51,-0.39,101.22],[3.85,113,7.32,0.36,108.53],[4.17,117,5.21,1.52,115.51],[4.5,119,5.67,3.07,120.51],[4.82,127,5.39,4.63,125.42],[5.15,132,4.34,6.02,129.4],[5.46,134,2.36,7.16,133.15],[5.78,137,0.89,8.31,136.45],[6.1,140,2.84,9.46,139.41],[6.43,142,0.88,10.61,141.85],[6.74,144,1.23,11.77,142.32],[7.06,146,1.57,12.87,140.94],[8.04,147,3,16.39,135.68],[9.04,148,3,20.03,130.79],[10.04,152,2,23.68,128.1],[11.04,155,2,27.08,126.67],[12.05,156,2,30.11,124.98],[14.05,157,2,34.48,118.12],[16.07,153,2,36.43,108.22],[18.13,153,2,37.76,101.1],[20.05,154,2,39.83,96.4],[22.12,153,2,40.92,91.56],[24.03,150,2,41.77,87.03],[26.1,149,2,43.71,82.67],[28.16,148,2,45.41,79.06],[30.08,146,2,45.29,76.07],[32.14,147,2,44.56,73.27],[34.06,148,2,44.81,70.91],[36.12,148,2,45.9,68.62],[38.19,149,2,46.75,66.59],[40.1,150,2,47.48,64.84],[42.17,150,3,48.93,63.1],[44.08,149,3,47.84,61.63]] },
    n2403: { sym: 'NGC 2403', name: 'NGC 2403', vi: 'thiên hà xoắn ốc, chòm Lộc Báo', D: 3.16, inc: 63, L: 10.041, MHI: 3.199, Rd: 1.39, color: '#8fe3d0',
      orig: 'Daigle và cs. (2006); Fraternali và cs. (2002)',
      rc: [[0.16,24.5,2.83,0,23.21],[0.26,35.3,2.46,0,35.33],[0.36,43.2,1.12,1.92,46.97],[0.46,52,1.25,2.29,56.68],[0.56,60.9,2.93,2.64,63.77],[0.66,65.8,1.25,3,67.56],[0.76,71.7,1.25,3.34,70.83],[0.86,74.6,1.6,3.68,72.8],[0.96,74.6,1.03,4.02,74.87],[1.06,76.6,1.12,4.37,77.12],[1.16,78.5,1.6,4.75,79.47],[1.27,83.4,1.8,5.15,82.18],[1.36,86.4,1.6,5.51,85.19],[1.47,87.4,1.41,5.76,87.94],[1.57,90.3,1.41,5.98,90.77],[1.67,93.3,1.6,6.21,93.98],[1.77,93.3,1.41,6.42,96.86],[1.87,95.2,1.25,6.61,99.21],[1.97,97.2,1.6,6.81,101.42],[2.08,99.1,2.02,7.01,103.79],[2.18,98.2,2.02,7.27,106.07],[2.28,98.2,1.6,7.54,106.73],[2.37,98.2,1,7.81,106.19],[2.47,97.2,1.12,8.25,105.57],[2.57,98.2,1.41,8.77,105.08],[2.68,98.2,1.12,9.31,104.39],[2.78,98.2,1.6,9.95,103.8],[2.88,99.1,2.69,10.97,103.16],[2.98,100,2.69,11.96,102.68],[3.08,102,3.16,13.06,102.46],[3.19,101,3.4,14.06,102.29],[3.29,101,3.4,15.05,102.51],[3.39,103,2.93,16.15,102.82],[3.49,107,2.46,17.15,103.06],[3.59,110,2.46,18.14,102.95],[3.69,112,3.4,19.24,103.12],[3.79,114,5.1,20.24,102.93],[3.9,118,5.1,21.03,102.5],[3.99,118,4.85,21.83,101.99],[4.47,118,5.36,25.72,99.49],[4.97,121,2.57,27.81,97.06],[5.47,124,0.22,29.41,94.4],[5.96,125,0.88,30.7,91.13],[6.46,126,0.45,31.7,87.9],[6.96,126,0.55,33.29,84.95],[7.45,126,0.45,34.99,81.98],[7.95,126,0.24,36.58,79.11],[8.45,127,1.45,38.38,76.42],[8.94,128,1.12,39.97,74.09],[9.44,128,1.68,41.47,71.75],[9.94,127,2.56,42.57,69.58],[10.43,127,1.24,43.96,67.61],[10.93,128,0.21,45.06,65.75],[11.43,130,1.13,45.76,64.12],[11.92,130,2.23,46.15,62.55],[12.42,132,2.68,46.65,61.06],[12.92,133,2.68,46.95,59.67],[13.42,133,3.37,46.75,58.37],[13.91,133,3.81,46.25,57.26],[14.41,133,2.56,45.95,56.12],[14.91,134,0.56,45.66,55.05],[15.4,134,0.79,45.26,54.06],[15.9,133,0.67,44.76,53.11],[16.4,134,2.35,44.16,52.26],[16.89,134,4.13,43.36,51.43],[17.39,136,3.91,42.67,50.61],[17.89,136,6.38,41.87,49.84],[18.38,135,8.39,41.07,49.16],[18.88,133,7.83,40.27,48.46],[19.38,134,6.26,39.87,47.78],[19.87,136,5.6,39.87,47.15],[20.37,135,5.24,39.87,46.52],[20.87,134,3.12,39.87,45.97]] },
    n6503: { sym: 'NGC 6503', name: 'NGC 6503', vi: 'thiên hà xoắn ốc nhỏ, chòm Thiên Long', D: 6.26, inc: 74, L: 12.845, MHI: 1.744, Rd: 2.16, color: '#ffd08a',
      orig: 'Begeman và cs. (1991)',
      rc: [[0.76,77,10,4.04,70.72],[1.52,100,5,7.62,123.17],[2.28,110,2,9.72,142.64],[3.04,118,2,12.42,134.42],[3.79,121,2,13.35,121.97],[4.55,121,2,14.78,111.53],[5.31,117,2,17.55,103.23],[6.07,116,2,19.2,96.65],[6.83,116,2,20.33,91.96],[7.59,116,2,21.66,87.62],[8.35,115,1,22.79,83.25],[9.11,115,1,23.92,79.58],[9.86,116,1,24.84,76.81],[10.64,117,1,25.46,74.18],[11.38,117,1,26.38,71.5],[12.12,118,1,27.2,69.18],[12.86,117,1,28.13,67.04],[13.7,116,1,28.74,64.84],[14.44,115,1,28.64,63.05],[15.18,117,1,28.33,61.39],[15.91,116,1,28.13,59.88],[16.65,115,2,28.33,58.45],[17.49,115,2,28.23,56.93],[18.23,115,2,27.82,55.71],[18.97,114,2,27.2,54.55],[19.71,115,2,26.9,53.46],[20.45,114,2,26.69,52.44],[21.29,116,2,26.49,51.35],[22.03,115,3,26.18,50.44],[22.76,118,4,25.87,49.61],[23.5,115,10,25.46,48.79]] },
    d154: { sym: 'DDO 154', name: 'DDO 154', vi: 'thiên hà lùn giàu khí, chòm Lạp Khuyển', D: 4.04, inc: 64, L: 0.053, MHI: 0.275, Rd: 0.37, color: '#d6a6ff',
      orig: 'Begeman và cs. (1991); Carignan & Beaulieu (1989)',
      rc: [[0.49,13.8,1.6,3.74,12.31],[0.99,21.6,0.8,7.46,14.55],[1.48,28.9,0.7,10.87,12.95],[1.97,34.3,0.5,13.32,11.54],[2.47,38.2,0.4,14.77,10.18],[2.96,42,0.2,16.2,9.16],[3.46,44.6,0.2,17.6,8.37],[3.95,46.3,0.2,17.91,7.77],[4.44,47.4,0.3,17.48,7.29],[4.94,48.2,0.6,16.93,6.89],[5.43,47.4,0.7,16.28,6.55],[5.92,45.5,1.3,15.64,6.26]] },
  };
  const ROT_ORDER = Object.keys(rotgals);

  const terms = {
    photon: 'Hạt ánh sáng: một “gói” năng lượng $E = \\dfrac{hc}{\\lambda}$. Bước sóng λ quyết định màu.',
    electron: 'Hạt mang điện âm ở lớp vỏ nguyên tử; chỉ được ở những mức năng lượng nhất định.',
    level: 'Các giá trị năng lượng được phép của electron trong nguyên tử; năng lượng bị lượng tử hóa nên electron không thể có giá trị nằm giữa hai mức.',
    ground: 'Mức năng lượng thấp nhất, trạng thái bền của nguyên tử.',
    excited: 'Electron ở mức cao hơn mức cơ bản sau khi nhận năng lượng; trạng thái này không bền.',
    eV: 'Electronvolt, đơn vị năng lượng rất nhỏ: $1\\ \\mathrm{eV} = 1{,}602 \\times 10^{-19}\\ \\mathrm{J}$.',
    keV: 'Kilo-electronvolt = 1000 eV, cỡ năng lượng của electron lao vào khí quyển tạo cực quang.',
    wavelength: 'Khoảng cách giữa hai đỉnh sóng ánh sáng. Mắt người thấy được khoảng 380–780 nm.',
    meta: 'Trạng thái kích thích có thời gian sống dài hơn hẳn bình thường (từ cỡ micro-giây ở Sr, Ba tới hơn hai phút ở oxygen) do chuyển mức về trạng thái thấp hơn bị quy tắc chọn lọc hạn chế; vạch phát ra gọi là vạch cấm.',
    uv: 'Tử ngoại (UV): ánh sáng có λ < 380 nm, mắt người không thấy.',
    ir: 'Hồng ngoại (IR): ánh sáng có λ > 780 nm, mắt người không thấy.',
    solarwind: 'Dòng plasma (chủ yếu proton và electron) thổi liên tục từ Mặt Trời, tốc độ thường khoảng 300–800 km/s. Nó không lao thẳng xuống khí quyển mà “nạp” năng lượng cho từ quyển.',
    magnetosphere: 'Vùng không gian quanh Trái Đất do từ trường Trái Đất chi phối. Nó chắn phần lớn gió Mặt Trời và tích trữ năng lượng; electron gây cực quang chủ yếu xuất phát từ đây.',
    fieldline: 'Đường sức từ: hạt mang điện bị “dẫn” đi dọc theo nó, và các đường sức hội tụ về hai cực.',
    thermosphere: 'Tầng khí quyển từ khoảng 85–90 km trở lên, rất loãng. Phần lớn cực quang sáng lên ở độ cao khoảng 90–300 km.',
    kp: 'Chỉ số Kp (0–9) cho biết từ trường Trái Đất bị xáo động mạnh đến đâu trong mỗi khoảng 3 giờ, tính từ nhiều đài từ kế trên mặt đất. Kp càng cao, vành cực quang càng sáng và lan xa về phía xích đạo.',
    quench: 'Va chạm làm nguyên tử bị kích thích mất năng lượng trước khi kịp phát sáng (dập tắt do va chạm).',
    spectroscope: 'Kính phân quang: dụng cụ dùng lăng kính hoặc cách tử để tách ánh sáng thành các vạch theo bước sóng.',
    band: 'Phân tử (như CaOH, SrOH) có thêm nhiều mức dao động, nên phát ra cả một dải màu rộng thay vì vạch mảnh.',
    aas: 'Phổ hấp thụ nguyên tử (AAS): chiếu ánh sáng đúng bước sóng của nguyên tố qua đám hơi nguyên tử và đo phần ánh sáng bị hấp thụ.',
    aes: 'Phổ phát xạ nguyên tử (AES): đo ánh sáng do các nguyên tử bị kích thích tự phát ra. Với ngọn lửa, cách này còn gọi là quang kế ngọn lửa.',
    absorbance: 'Độ hấp thụ $A = \\log_{10}(I_0/I)$, với $I_0$ và $I$ là cường độ ánh sáng trước và sau đám hơi. A = 1 nghĩa là chỉ còn 10% ánh sáng đi qua.',
    linespec: 'Quang phổ vạch: tập hợp các vạch sáng rời rạc, là “dấu vân tay” riêng của mỗi nguyên tố.',
    nr: 'Chuyển mức không bức xạ: năng lượng bị lấy đi qua va chạm, không tạo ra photon.',
    absorption: 'Vạch hấp thụ: vạch tối trên nền phổ liên tục. Khí lạnh hơn nằm giữa nguồn sáng và người quan sát hấp thụ photon ở đúng những bước sóng mà nguyên tử của nó có thể phát ra.',
    blackbody: 'Vật đen: vật lý tưởng hấp thụ mọi bức xạ chiếu tới; phổ nó phát ra chỉ phụ thuộc nhiệt độ. Bề mặt sao phát sáng gần giống một vật đen.',
    wien: 'Định luật Wien: bước sóng tại đỉnh bức xạ λmax ≈ 2 898 000 nm·K chia cho nhiệt độ T. Vật càng nóng, đỉnh càng lệch về phía bước sóng ngắn.',
    spectralclass: 'Loại quang phổ: cách xếp sao theo các vạch nổi bật trong phổ. Thứ tự O, B, A, F, G, K, M cũng là thứ tự nhiệt độ bề mặt giảm dần.',
    doppler: 'Hiệu ứng Doppler: nguồn sáng tiến lại gần thì bước sóng ta nhận được ngắn đi (dịch về phía xanh), lùi ra xa thì dài ra (dịch về phía đỏ). Độ dịch Δλ = λ · v / c.',
    radialvel: 'Vận tốc xuyên tâm: phần vận tốc của sao dọc theo đường nhìn từ Trái Đất. Quy ước: âm là đang tiến lại gần, dương là đang lùi ra xa.',
    telluric: 'Vạch của khí quyển Trái Đất: oxygen (O₂) trong không khí hấp thụ quanh 686,7 và 759,4 nm. Các vạch này không dịch chuyển theo chuyển động của sao.',
    fraunhofer: 'Năm 1814, Joseph von Fraunhofer ghi lại hơn 570 vạch tối trong phổ Mặt Trời và đặt tên các vạch đậm nhất bằng chữ cái A, B, C, D…',
    sb2: 'Sao đôi quang phổ: hai sao quá gần nhau, kính thiên văn không tách được, nhưng quang phổ cho thấy hai bộ vạch dịch Doppler ngược chiều nhau theo chu kỳ.',
    barycenter: 'Khối tâm: điểm cân bằng của hai sao. Cả hai cùng quay quanh điểm này; sao nặng hơn ở gần khối tâm hơn và chuyển động chậm hơn.',
    semiamp: 'Biên độ vận tốc K: nửa khoảng chênh giữa vận tốc xuyên tâm lớn nhất và nhỏ nhất của một sao. Với sao đôi, K của hai sao tỉ lệ nghịch với khối lượng của chúng.',
    rvcurve: 'Đường cong vận tốc xuyên tâm: đồ thị vận tốc xuyên tâm đo được theo thời gian. Với sao đôi, hai đường cong lặp lại sau mỗi chu kỳ P và luôn ngược pha nhau.',
    inclination: 'Góc nghiêng i của quỹ đạo: góc giữa trục quỹ đạo và hướng nhìn từ Trái Đất. i = 90° là nhìn ngang mặt quỹ đạo; i gần 0° là nhìn thẳng xuống, khi đó vận tốc xuyên tâm gần như bằng 0.',
    eclipsing: 'Sao đôi che khuất: hệ sao đôi có mặt quỹ đạo gần như ngang tầm nhìn từ Trái Đất, nên mỗi vòng hai sao lần lượt che nhau và độ sáng chung tụt xuống hai lần.',
    lightcurve: 'Đường cong ánh sáng: đồ thị độ sáng của một thiên thể theo thời gian. Với sao đôi che khuất, độ sâu và hình dạng các lần tụt sáng cho biết góc nghiêng i và kích thước hai sao.',
    limbdark: 'Tối rìa: đĩa sao sáng nhất ở giữa và tối dần ra mép, vì ở mép ta chỉ nhìn thấy lớp khí ngoài, lạnh hơn. Hiệu ứng này làm đáy của lần che khuất tròn lại thay vì phẳng.',
    exoplanet: 'Ngoại hành tinh: hành tinh quay quanh một ngôi sao khác ngoài Mặt Trời. Hành tinh đầu tiên quanh một sao giống Mặt Trời, 51 Pegasi b, được Mayor và Queloz công bố năm 1995.',
    rvmethod: 'Phương pháp vận tốc xuyên tâm: hành tinh và sao cùng quay quanh khối tâm chung nên sao lắc nhẹ. Quang phổ ghi lại độ dịch Doppler rất nhỏ của sao, lặp lại theo chu kỳ quỹ đạo của hành tinh.',
    periodogram: 'Chu kỳ đồ: đồ thị cho biết một đường sin với mỗi chu kỳ thử khớp với các số đo tốt đến đâu. Đỉnh cao nhất thường là chu kỳ thật.',
    alias: 'Chu kỳ ảo (alias): đỉnh giả trên chu kỳ đồ do số đo cách đều nhau, ví dụ mỗi đêm một lần. Nếu tần số thật là f lần mỗi ngày thì đỉnh ảo nằm ở 1 − f.',
    transit: 'Lần đi qua (transit): hành tinh đi ngang trước đĩa sao và che một phần nhỏ ánh sáng. Độ sâu lần tụt sáng xấp xỉ (Rp/R⋆)², nên cho ra bán kính hành tinh.',
    hotjupiter: 'Sao Mộc nóng: hành tinh khí khổng lồ cỡ Sao Mộc nhưng quay rất sát sao chủ, một vòng chỉ vài ngày. 51 Pegasi b ở gần sao chủ hơn khoảng 7 lần so với Sao Thủy ở gần Mặt Trời.',
    redshift: 'Dịch chuyển đỏ z: độ dịch tương đối của vạch phổ, z = (λ quan sát − λ phòng thí nghiệm) / λ phòng thí nghiệm. Với z nhỏ, vận tốc lùi xa v ≈ c · z.',
    hubblelaw: 'Định luật Hubble: thiên hà càng xa thì lùi ra xa càng nhanh, v = H₀ · D. Đây là bằng chứng vũ trụ đang giãn nở.',
    hubbleconst: 'Hằng số Hubble H₀: tốc độ giãn nở của vũ trụ hiện nay, tính bằng km/s cho mỗi megaparsec khoảng cách (1 Mpc ≈ 3,26 triệu năm ánh sáng).',
    standardcandle: 'Ngọn nến chuẩn: thiên thể biết trước độ sáng thật, như sao biến quang Cepheid hay siêu tân tinh loại Ia. So độ sáng thật với độ sáng nhìn thấy, ta suy ra khoảng cách mà không cần tới dịch chuyển đỏ.',
    rotcurve: 'Đường cong quay: đồ thị vận tốc quay của sao và khí theo khoảng cách tới tâm thiên hà.',
    darkmatter: 'Vật chất tối: thành phần không phát ra, cũng không hấp thụ ánh sáng, chỉ được nhận ra qua lực hấp dẫn. Bản chất của nó đến nay vẫn chưa rõ.',
    line21: 'Vạch 21 cm: sóng vô tuyến bước sóng 21,106 cm do nguyên tử hydrogen trung hòa phát ra khi spin của electron đảo chiều so với proton. Nhờ nó, ta thấy được khí lạnh ở rất xa phía ngoài đĩa sao.',
    masslight: 'Tỉ số khối lượng trên độ sáng Υ⋆: mỗi đơn vị độ sáng (tính theo Mặt Trời) ứng với bao nhiêu lần khối lượng Mặt Trời. Ở bước sóng 3,6 µm, các mô hình sao cho Υ⋆ khoảng 0,5.',
    halo: 'Quầng vật chất tối: vùng gần như hình cầu, rộng hơn nhiều so với đĩa sao, bao quanh thiên hà.',
    ovation: 'OVATION: mô hình của NOAA ước lượng khả năng nhìn thấy cực quang ở từng nơi, tính từ số đo gió Mặt Trời của vệ tinh nằm giữa Trái Đất và Mặt Trời.',
    bz: 'Bz: thành phần bắc – nam của từ trường trong gió Mặt Trời. Khi Bz âm (hướng về phía nam), nó nối được với từ trường Trái Đất nên năng lượng dễ truyền vào từ quyển.',
  };

  const quiz = {
    atom: [
      { q: 'Khi electron chuyển từ mức năng lượng cao về mức thấp hơn, nguyên tử sẽ…',
        a: ['hấp thụ một photon', 'phát ra một photon', 'mất đi một proton', 'biến thành nguyên tố khác'], c: 1,
        why: 'Phần năng lượng chênh lệch ΔE được mang đi bởi một photon có $\\lambda = \\dfrac{hc}{\\Delta E}$.' },
      { q: 'Hiệu năng lượng ΔE của chuyển mức càng lớn thì photon phát ra có bước sóng…',
        a: ['ngắn hơn (về phía tím, tử ngoại)', 'dài hơn (về phía đỏ, hồng ngoại)', 'không thay đổi', 'bằng 0'], c: 0,
        why: '$\\lambda = \\dfrac{hc}{\\Delta E}$: năng lượng và bước sóng tỉ lệ nghịch.' },
      { q: 'Vạch vàng 589 nm của sodium ứng với ΔE khoảng bao nhiêu?',
        a: ['1,0 eV', '2,1 eV', '3,5 eV', '13,6 eV'], c: 1,
        why: '$\\Delta E \\approx \\dfrac{1240}{589} \\approx 2{,}1\\ \\mathrm{eV}$, đúng bằng khoảng cách giữa mức 3p và 3s.' },
    ],
    aurora: [
      { q: 'Màu xanh lục phổ biến nhất của cực quang do chất nào phát ra?',
        a: ['Oxygen nguyên tử (557,7 nm)', 'Nitrogen phân tử', 'Hydrogen', 'Sodium'], c: 0,
        why: 'Nguyên tử O chuyển từ trạng thái ¹S về ¹D và phát vạch 557,7 nm, chủ yếu ở độ cao 100–150 km.' },
      { q: 'Khi các electron lao vào khí quyển có năng lượng cao hơn, dải cực quang…',
        a: ['xuống thấp hơn', 'lên cao hơn', 'giữ nguyên độ cao', 'biến mất'], c: 0,
        why: 'Electron càng nhiều năng lượng càng đi sâu vào lớp khí dày đặc hơn trước khi dừng lại, nên vùng phát sáng nằm thấp hơn.' },
      { q: 'Vì sao vạch đỏ 630 nm chỉ xuất hiện ở trên cao (> 200 km)?',
        a: ['Vì trên cao nhiệt độ cao hơn', 'Vì trạng thái ¹D phải chờ hơn 2 phút (~134 s); ở thấp nó bị va chạm làm mất năng lượng trước khi kịp phát sáng', 'Vì Mặt Trời có màu đỏ', 'Vì ở dưới thấp không có oxygen'], c: 1,
        why: 'Ở thấp, không khí dày nên nguyên tử bị va chạm liên tục: vạch đỏ bị “dập tắt”. Chỉ ở trên cao, nơi rất loãng, nó mới kịp phát sáng.' },
    ],
    flame: [
      { q: 'Ngọn lửa màu vàng cam rực thường cho thấy có nguyên tố nào?',
        a: ['Sodium (Na)', 'Copper (Cu)', 'Potassium (K)', 'Barium (Ba)'], c: 0,
        why: 'Vạch đôi D 589,0 / 589,6 nm của sodium rất mạnh, chỉ cần một chút muối ăn là lửa đã vàng.' },
      { q: 'Lithium và strontium đều cho lửa màu đỏ. Làm sao phân biệt chắc chắn?',
        a: ['Nhìn kỹ hơn bằng mắt thường', 'Đốt lâu hơn', 'Dùng kính phân quang để so sánh các vạch phổ', 'Đổi sang muối khác'], c: 2,
        why: 'Lithium có một vạch đỏ 670,8 nm gần như đứng một mình; strontium có dải đỏ rộng 640–690 nm kèm vạch lam 460,7 nm.' },
      { q: 'Vì sao mỗi nguyên tố có “dấu vân tay ánh sáng” riêng?',
        a: ['Vì ngọn lửa có nhiều màu', 'Vì mỗi nguyên tố có một bộ mức năng lượng riêng', 'Vì kính phân quang tự tô màu', 'Vì các muối có vị khác nhau'], c: 1,
        why: 'Các khoảng cách ΔE giữa những mức năng lượng là riêng cho từng nguyên tố, nên bộ bước sóng $\\lambda = \\dfrac{hc}{\\Delta E}$ cũng riêng.' },
    ],
    star: [
      { q: 'Các vạch TỐI trong quang phổ của một ngôi sao hình thành như thế nào?',
        a: ['Bụi trong kính thiên văn che bớt ánh sáng', 'Khí lạnh hơn ở lớp ngoài của sao hấp thụ ánh sáng ở những bước sóng riêng', 'Ngôi sao tắt sáng ở một số màu', 'Mắt người không nhìn thấy các màu đó'], c: 1,
        why: 'Bề mặt nóng phát ra phổ liên tục. Khí lạnh hơn phía ngoài hấp thụ photon đúng ở các bước sóng mà nguyên tử của nó phát ra, để lại vạch tối: đó là “dấu vân tay” của các nguyên tố trong sao.' },
      { q: 'Sao loại M có màu đỏ, sao loại B có màu lam trắng. Sao nào nóng hơn?',
        a: ['Sao loại M', 'Sao loại B', 'Hai sao nóng như nhau', 'Không thể biết từ màu sắc'], c: 1,
        why: 'Theo định luật Wien, vật càng nóng thì đỉnh bức xạ càng lệch về phía bước sóng ngắn (lam, tím). Sao loại B nóng 10 000–30 000 K, sao loại M chỉ khoảng 2 400–3 700 K.' },
      { q: 'Mọi vạch tối của một ngôi sao đều lệch về phía ĐỎ so với bước sóng đo trong phòng thí nghiệm. Điều đó cho biết gì?',
        a: ['Ngôi sao đang lùi ra xa chúng ta', 'Ngôi sao đang tiến lại gần', 'Ngôi sao đang nguội đi', 'Ngôi sao có nhiều hydrogen hơn'], c: 0,
        why: 'Hiệu ứng Doppler: nguồn lùi xa thì bước sóng nhận được dài ra, Δλ = λ · v / c. Với v = 30 km/s, vạch Hα 656,3 nm chỉ dịch khoảng 0,07 nm, nhưng máy quang phổ hiện đại đo được độ dịch còn nhỏ hơn thế rất nhiều.' },
    ],
    binary: [
      { q: 'Trong phổ của một sao đôi quang phổ, mỗi vạch tối lúc tách đôi, lúc chập lại theo chu kỳ. Vì sao?',
        a: ['Hai sao luân phiên nóng lên và nguội đi', 'Khi sao này tiến lại gần thì sao kia lùi ra xa, nên vạch của chúng dịch Doppler ngược chiều nhau', 'Khí quyển Trái Đất làm các vạch rung lên', 'Kính phân quang bị lệch theo thời gian'], c: 1,
        why: 'Hai sao quay quanh khối tâm chung, luôn ở hai phía của nó. Lúc một sao tiến lại thì sao kia lùi ra, vạch của hai sao dịch ngược chiều nên tách đôi; khi cả hai chuyển động ngang so với hướng nhìn, vạch chập lại.' },
      { q: 'Biên độ vận tốc của sao A là 120 km/s, của sao B là 40 km/s. Sao nào nặng hơn?',
        a: ['Sao A, nặng gấp 3 lần sao B', 'Sao B, nặng gấp 3 lần sao A', 'Hai sao nặng bằng nhau', 'Không thể biết nếu chưa có chu kỳ'], c: 1,
        why: 'Hai sao quay cùng chu kỳ quanh khối tâm; sao nặng hơn ở gần khối tâm hơn nên chạy chậm hơn: M_A / M_B = K_B / K_A = 40 / 120, tức sao B nặng gấp 3 lần sao A.' },
      { q: 'Vì sao chỉ dùng quang phổ thì thường mới tính được M · sin³i, chưa ra khối lượng thật?',
        a: ['Vì quang phổ chỉ đo được phần vận tốc dọc theo hướng nhìn, phần này phụ thuộc góc nghiêng i của quỹ đạo', 'Vì sao ở quá xa', 'Vì khí quyển Trái Đất hấp thụ ánh sáng sao', 'Vì hai sao có màu khác nhau'], c: 0,
        why: 'Hiệu ứng Doppler chỉ cho thành phần vận tốc dọc đường nhìn, bằng vận tốc thật nhân với sin i. Cần thêm quan sát khác, như giao thoa kế hay hai sao che khuất nhau, để biết i rồi mới cân được từng sao.' },
      { q: 'Đường cong ánh sáng của một sao đôi che khuất có lần tụt sáng càng sâu khi nào?',
        a: ['Khi mặt quỹ đạo càng gần ngang tầm nhìn (i càng gần 90°), hai sao che nhau càng nhiều', 'Khi hai sao càng ở xa Trái Đất', 'Khi chu kỳ quỹ đạo càng dài', 'Khi hai sao càng nặng'], c: 0,
        why: 'Lúc hai sao thẳng hàng với Trái Đất, khoảng cách giữa hai tâm trên bầu trời bằng a · cos i. i càng gần 90° thì khoảng cách này càng nhỏ, phần đĩa sao bị che càng lớn và độ sáng tụt càng sâu. Vì vậy độ sâu lần che khuất cho biết i.' },
    ],
    exoplanet: [
      { q: 'Phương pháp vận tốc xuyên tâm phát hiện hành tinh bằng cách nào?',
        a: ['Đo vạch phổ của sao dịch Doppler rất nhẹ, lặp lại theo chu kỳ quỹ đạo của hành tinh', 'Chụp trực tiếp ánh sáng của hành tinh', 'Đo nhiệt độ của sao tăng lên', 'Đếm số vạch tối trong phổ sao'], c: 0,
        why: 'Hành tinh và sao cùng quay quanh khối tâm chung. Sao nặng hơn rất nhiều nên chỉ lắc nhẹ, vài chục m/s với một hành tinh cỡ Sao Mộc ở gần, nhưng độ dịch Doppler đó lặp lại đều đặn theo chu kỳ.' },
      { q: 'Vì sao trên chu kỳ đồ thường có một đỉnh phụ ở chu kỳ khác chu kỳ thật?',
        a: ['Vì chỉ đo được vào ban đêm, các số đo cách nhau khoảng một ngày nên sinh ra chu kỳ ảo (alias)', 'Vì sao luôn có hai hành tinh', 'Vì máy quang phổ bị lệch', 'Vì khí quyển Trái Đất làm dịch vạch'], c: 0,
        why: 'Khi số đo cách đều nhau khoảng một ngày, một đường sin tần số f và một đường sin tần số 1 − f (lần mỗi ngày) đi qua gần như cùng các điểm đo. Đo vài lần trong một đêm, hoặc ở nhiều đài thiên văn, giúp loại chu kỳ ảo.' },
      { q: 'Vì sao phương pháp vận tốc xuyên tâm thường chỉ cho khối lượng tối thiểu Mp · sin i của hành tinh?',
        a: ['Vì quang phổ chỉ đo được phần vận tốc của sao dọc theo hướng nhìn, phần này phụ thuộc góc nghiêng i của quỹ đạo', 'Vì hành tinh quá tối', 'Vì sao ở quá xa', 'Vì hành tinh quay quá nhanh'], c: 0,
        why: 'Biên độ K đo được bằng vận tốc thật của sao nhân với sin i. Nếu hành tinh còn đi qua trước sao thì i gần 90°, sin i ≈ 1, và ta có khối lượng thật.' },
      { q: 'Một hành tinh đi qua trước sao làm độ sáng giảm 1%. Bán kính hành tinh bằng khoảng bao nhiêu lần bán kính sao?',
        a: ['0,1 lần', '0,01 lần', '0,5 lần', 'Bằng bán kính sao'], c: 0,
        why: 'Phần ánh sáng bị che xấp xỉ tỉ số diện tích hai đĩa, (Rp/R⋆)². Vậy Rp/R⋆ ≈ √0,01 = 0,1. Với một sao cỡ Mặt Trời, đó là cỡ Sao Mộc.' },
    ],
    hubble: [
      { q: 'Vạch Ca II K (393,4 nm) của một thiên hà được đo ở 400,0 nm. Thiên hà đó lùi xa với vận tốc khoảng bao nhiêu?',
        a: ['Khoảng 5 000 km/s', 'Khoảng 500 km/s', 'Khoảng 50 000 km/s', 'Nó đang tiến lại gần'], c: 0,
        why: 'z = (400,0 − 393,4) / 393,4 ≈ 0,0168, nên v ≈ c · z ≈ 300 000 km/s × 0,0168 ≈ 5 000 km/s.' },
      { q: 'Thiên hà M81 chỉ cách 3,6 Mpc và vạch của nó lại dịch nhẹ về phía xanh. Vì sao?',
        a: ['Ở gần, chuyển động riêng (do hấp dẫn giữa các thiên hà lân cận, cộng chuyển động của Mặt Trời trong Ngân Hà) lấn át vận tốc giãn nở', 'Vì định luật Hubble sai', 'Vì vũ trụ đang co lại', 'Vì ánh sáng của M81 bị bụi hấp thụ'], c: 0,
        why: 'Ở 3,6 Mpc, giãn nở chỉ góp khoảng 70 × 3,6 ≈ 250 km/s, cùng cỡ với các chuyển động riêng vài trăm km/s. Ở xa hơn, vận tốc giãn nở áp đảo nên các điểm đo bám sát đường thẳng v = H₀ · D.' },
      { q: 'Với H₀ ≈ 70 km/s/Mpc, đại lượng 1/H₀ cho ta ước lượng gì?',
        a: ['Tuổi của vũ trụ, cỡ 14 tỉ năm', 'Khoảng cách tới thiên hà xa nhất', 'Tuổi của Mặt Trời', 'Tốc độ ánh sáng'], c: 0,
        why: '1/H₀ là thời gian để các thiên hà đi tới khoảng cách hiện nay nếu vũ trụ luôn giãn nở với tốc độ này: 977,8 / 70 ≈ 14 tỉ năm, gần với tuổi 13,8 tỉ năm tính từ bức xạ nền vi sóng.' },
    ],
    rotation: [
      { q: 'Nếu hầu hết khối lượng thiên hà nằm ở vùng sáng gần tâm, vận tốc quay ở rất xa tâm phải thế nào?',
        a: ['Giảm dần theo khoảng cách, giống các hành tinh quanh Mặt Trời', 'Tăng mãi theo khoảng cách', 'Bằng 0', 'Không đổi'], c: 0,
        why: 'Ở ngoài vùng chứa gần hết khối lượng, V = √(GM/R) với M gần như không đổi, nên V giảm khi R tăng. Sao Hải Vương quay chậm hơn Trái Đất cũng vì vậy.' },
      { q: 'Ở rìa một thiên hà, vận tốc quay không đổi khi R tăng gấp đôi. Khối lượng nằm trong bán kính R thay đổi thế nào?',
        a: ['Tăng gấp đôi', 'Không đổi', 'Giảm một nửa', 'Tăng gấp bốn'], c: 0,
        why: 'M(R) ≈ V²R/G: V không đổi thì M tỉ lệ thuận với R. Ánh sáng ở ngoài đó gần như đã hết, nên phần khối lượng tăng thêm là thứ ta không nhìn thấy.' },
      { q: 'Đĩa thiên hà nghiêng i = 73°. Vạch 21 cm ở hai bên tâm lệch nhau ứng với 2 × 143 km/s. Vận tốc quay thật khoảng bao nhiêu?',
        a: ['Khoảng 150 km/s', 'Khoảng 143 km/s', 'Khoảng 286 km/s', 'Khoảng 42 km/s'], c: 0,
        why: 'Hiệu ứng Doppler chỉ đo phần vận tốc dọc hướng nhìn: V · sin i = 143 km/s, nên V = 143 / sin 73° ≈ 150 km/s.' },
    ],
  };

  quiz.analysis = [
    { q: 'Vì sao AAS dùng đèn cathode rỗng làm bằng chính nguyên tố cần đo?',
      a: ['Vì đèn phát đúng những vạch hẹp mà nguyên tử đó hấp thụ', 'Vì đèn này làm ngọn lửa nóng hơn', 'Vì đèn này rẻ hơn đèn trắng', 'Vì đèn đổi màu ngọn lửa'], c: 0,
      why: 'Nguyên tử chỉ hấp thụ trong một khoảng bước sóng rất hẹp. Đèn cùng nguyên tố phát đúng vạch đó, nên gần như chỉ nguyên tố cần đo mới làm yếu chùm sáng.' },
    { q: 'Độ hấp thụ của mẫu cao hơn điểm chuẩn đậm nhất. Nên làm gì?',
      a: ['Kéo dài đường chuẩn để đọc', 'Pha loãng mẫu rồi đo lại', 'Bỏ điểm chuẩn đậm nhất', 'Giảm nhiệt độ ngọn lửa'], c: 1,
      why: 'Ngoài dãy chuẩn, tín hiệu có thể không còn tỉ lệ với nồng độ. Pha loãng để tín hiệu nằm trong dãy, rồi nhân kết quả với hệ số pha loãng.' },
    { q: 'Vạch Zn 213,9 nm cho tín hiệu AAS tốt nhưng gần như không đo được bằng phát xạ của ngọn lửa. Vì sao?',
      a: ['Zn không có electron hóa trị', 'Cần 5,8 eV để kích thích nên gần như mọi nguyên tử Zn vẫn ở trạng thái cơ bản', 'Zn không bay hơi trong lửa', 'Ánh sáng tử ngoại không đi qua được không khí'], c: 1,
      why: 'Theo phân bố Boltzmann, ΔE càng lớn thì càng ít nguyên tử bị kích thích. AAS đo nguyên tử ở trạng thái cơ bản nên không bị ảnh hưởng.' },
  ];

  const tips = {
    analysis: [
      'Đo dãy chuẩn trước. Không có đường chuẩn thì một con số tín hiệu chưa nói lên nồng độ.',
      'Đo cùng một nguyên tố bằng AAS rồi AES. Na và K hợp với cả hai, còn Zn thì khác hẳn.',
      'Mẫu số 2 đậm hơn dãy chuẩn. Hãy pha loãng, và nhớ nhân lại hệ số pha loãng.',
      'Ở AES, kéo nhiệt độ từ 2500 lên 3000 K rồi đo lại Cu: tín hiệu tăng rất nhiều.',
    ],
    atom: [
      'Bấm trực tiếp vào một mức trên sơ đồ để kích thích electron lên đúng mức đó.',
      'Bật “Tự động” để quang phổ được ghi nhận liên tục.',
      'Với oxygen, electron chuyển mức hai lần liên tiếp, phát ra cả photon xanh lục lẫn đỏ.',
      'Photon tử ngoại (UV) và hồng ngoại (IR) được ghi nhận ở hai ô hai đầu thanh phổ, ngoài vùng khả kiến.',
    ],
    aurora: [
      'Giảm năng lượng hạt: hạt dừng lại ở độ cao lớn, nơi oxygen phát vạch đỏ 630 nm.',
      'Bấm vào một dải sáng để xem vạch phổ của nó.',
      'Chuyển sang “Từ mặt đất” để xem cực quang như khi đứng ngắm thật.',
      'Gió Mặt Trời mạnh hơn sẽ ép từ quyển lại gần Trái Đất hơn.',
      'Chuyển sang “Ngay lúc này” ở đầu bảng điều khiển để xem vành cực quang thật theo số liệu NOAA.',
    ],
    flame: [
      'Kéo lăng kính lên tia sáng, hoặc bấm “Qua kính phân quang”.',
      'Lithium và strontium cùng cho ngọn lửa đỏ nhưng quang phổ khác hẳn. Hãy so sánh.',
      'Thử phân tích “Mẫu chưa biết” để rèn kỹ năng nhận diện quang phổ.',
    ],
    star: [
      'Đi lần lượt từ O đến M và để ý vạch hydrogen: nó đậm nhất ở sao loại A rồi yếu dần ở hai phía.',
      'Kéo thanh “Vận tốc xuyên tâm” rồi nhìn ô phóng to: vạch của sao dịch đi, còn vạch O₂ của khí quyển Trái Đất thì đứng yên.',
      'Sao loại M có những dải TiO rộng với mép sắc ở phía xanh, rất dễ nhận ra.',
      'Bấm vào một vạch tối trên thanh phổ để biết nó do nguyên tố nào hấp thụ.',
    ],
    binary: [
      'Bấm “Chụp phổ” lúc hai vạch tách xa nhất: khi đó một sao đang lao về phía ta nhanh nhất, sao kia lùi ra xa nhanh nhất.',
      'Tạm dừng rồi kéo trên đồ thị vận tốc để tới đúng đỉnh và đáy: đo K chính xác thì khối lượng mới chính xác.',
      'Kéo góc nghiêng i về gần 0°: quỹ đạo gần như nằm phẳng trên bầu trời, vạch gần như không tách. Vì thế nhiều sao đôi rất khó phát hiện.',
      'Thử Spica: sao B nhẹ hơn nên chạy nhanh hơn, vạch của nó dao động mạnh hơn vạch của sao A.',
      'Chọn β Aurigae và để thời gian chạy hết một vòng: độ sáng tụt hai lần, đúng lúc hai vạch chập vào nhau. Kéo “i của mô hình” cho nét đứt trùng các điểm đo.',
      'Mở “Nhìn từ Trái Đất” trong khung 3D lúc độ sáng tụt xuống: bạn sẽ thấy một sao đang che một phần sao kia.',
    ],
    exoplanet: [
      'Bật “Tự động mỗi đêm một lần” và để thời gian chạy 15–20 đêm: càng nhiều số đo, đỉnh trên chu kỳ đồ càng rõ.',
      'Ban ngày không quan sát được. Nhìn chu kỳ đồ: ngoài đỉnh thật còn có đỉnh ảo (alias) ở tần số 1 − f, do số đo cách nhau khoảng một ngày.',
      'Bắt đầu với τ Boötis: hành tinh rất nặng nên sao lắc tới 461 m/s, dễ thấy. 51 Pegasi chỉ lắc 56 m/s.',
      'Chọn HD 209458 và để thời gian chạy: độ sáng giảm khoảng 1,5% mỗi 3,5 ngày, đúng lúc hành tinh đi qua trước sao.',
    ],
    hubble: [
      'Kéo “Vận tốc thử” cho các vạch mẫu (nét đứt) trùng vạch tối trên thanh phổ, rồi kéo ngang trong ô phóng to để chỉnh tinh.',
      'Cặp vạch Ca II H và K ở rìa tím là dấu hiệu dễ nhận nhất: với thiên hà xa nhất, chúng trượt tới khoảng 433–437 nm.',
      'Vạch O₂ của khí quyển Trái Đất (686,7 và 759,4 nm) không dịch theo thiên hà: đừng khớp nhầm vào chúng.',
      'Đo cả thiên hà gần (M81) lẫn rất xa: ở gần, chuyển động riêng làm điểm đo lệch khỏi đường thẳng v = H₀ · D.',
    ],
    rotation: [
      'Kéo vị trí khe đo từ tâm ra rìa và nhìn ô vạch 21 cm: hai bên tâm dịch ngược chiều nhau vì một bên tiến lại, một bên lùi xa.',
      'Đo cả vùng rất xa tâm, nơi gần như không còn sao: đó là chỗ đường cong quay gây bất ngờ nhất.',
      'Thử kéo Υ⋆ lên cao để chỉ dùng sao và khí: vùng trong vọt quá số đo mà vùng ngoài vẫn thiếu.',
      'Bật quầng vật chất tối, chỉnh V∞ cho khớp vùng ngoài trước, rồi chỉnh Rc cho khớp vùng trong.',
    ],
  };

  // ---------- Tài liệu tham khảo (dùng chung cho USACodex, thẻ giải thích và mục Tài liệu) ----------
  // kind: 'data' cơ sở dữ liệu · 'book' sách, giáo trình · 'paper' bài báo khoa học · 'web' trang của cơ quan khoa học
  const refs = {
    nist:      { kind: 'data',  au: 'Kramida, A., Ralchenko, Yu., Reader, J., & NIST ASD Team', y: '2024', t: 'NIST Atomic Spectra Database (phiên bản 5.12)', src: 'National Institute of Standards and Technology, Gaithersburg, MD', doi: '10.18434/T4W30F', url: 'https://physics.nist.gov/asd', use: 'Bước sóng vạch, mức năng lượng và thời gian sống của nguyên tử.' },
    codata:    { kind: 'paper', au: 'Tiesinga, E., Mohr, P. J., Newell, D. B., & Taylor, B. N.', y: '2021', t: 'CODATA recommended values of the fundamental physical constants: 2018', src: 'Reviews of Modern Physics, 93(2), 025010', doi: '10.1103/RevModPhys.93.025010', use: 'Giá trị h, c, 1 eV và hc ≈ 1239,84 eV·nm.' },
    cie:       { kind: 'book',  au: 'Commission Internationale de l’Éclairage (CIE)', y: '2004', t: 'Colorimetry (CIE 15:2004, tái bản lần 3)', src: 'CIE Central Bureau, Vienna', use: 'Vùng khả kiến 380–780 nm và độ nhạy sáng của mắt.' },
    upv3:      { kind: 'book',  au: 'Ling, S. J., Sanny, J., & Moebs, W.', y: '2016', t: 'University Physics, Volume 3. Chương 6: Photons and Matter Waves', src: 'OpenStax, Rice University (miễn phí)', url: 'https://openstax.org/books/university-physics-volume-3/pages/6-introduction', use: 'Photon, E = hc/λ, mô hình Bohr và các dãy phổ hydrogen.' },
    chem2e:    { kind: 'book',  au: 'Flowers, P., Theopold, K., Langley, R., & Robinson, W. R.', y: '2019', t: 'Chemistry 2e. Chương 6: Electronic Structure and Periodic Properties of Elements', src: 'OpenStax, Rice University (miễn phí)', url: 'https://openstax.org/books/chemistry-2e/pages/6-introduction', use: 'Lượng tử hóa năng lượng, quang phổ vạch, màu ngọn lửa.' },
    astro2e:   { kind: 'book',  au: 'Fraknoi, A., Morrison, D., & Wolff, S. C.', y: '2022', t: 'Astronomy 2e. Chương 5: Radiation and Spectra', src: 'OpenStax, Rice University (miễn phí)', url: 'https://openstax.org/books/astronomy-2e/pages/5-introduction', use: 'Ba loại quang phổ, định luật Kirchhoff, quang phổ học thiên văn.' },
    griffiths: { kind: 'book',  au: 'Griffiths, D. J.', y: '2017', t: 'Introduction to Electrodynamics (tái bản lần 4). Chương 9: Electromagnetic Waves', src: 'Cambridge University Press', doi: '10.1017/9781108333511', use: 'Sóng điện từ phẳng: E vuông góc B, cùng pha, lan truyền với tốc độ c.' },
    conkling:  { kind: 'book',  au: 'Conkling, J. A., & Mocella, C. J.', y: '2011', t: 'Chemistry of Pyrotechnics: Basic Principles and Theory (tái bản lần 2)', src: 'CRC Press, Boca Raton', doi: '10.1201/9781420018097' },
    steinhauser:{ kind: 'paper', au: 'Steinhauser, G., & Klapötke, T. M.', y: '2008', t: '“Green” pyrotechnics: A chemists’ challenge', src: 'Angewandte Chemie International Edition, 47(18), 3330–3347', doi: '10.1002/anie.200704510' },
    mayor:     { kind: 'paper', au: 'Mayor, M., & Queloz, D.', y: '1995', t: 'A Jupiter-mass companion to a solar-type star', src: 'Nature, 378, 355–359', doi: '10.1038/378355a0' },
    bohr:      { kind: 'paper', au: 'Bohr, N.', y: '1913', t: 'On the constitution of atoms and molecules', src: 'Philosophical Magazine, 26(151), 1–25', doi: '10.1080/14786441308634955', use: 'Bài báo gốc về mô hình mức năng lượng của nguyên tử hydrogen.' },
    kirchhoff: { kind: 'paper', au: 'Kirchhoff, G., & Bunsen, R.', y: '1860', t: 'Chemische Analyse durch Spectralbeobachtungen', src: 'Annalen der Physik, 186(6), 161–189', doi: '10.1002/andp.18601860602', use: 'Công trình khai sinh phép phân tích nguyên tố bằng quang phổ ngọn lửa.' },
    gaydon:    { kind: 'book',  au: 'Gaydon, A. G.', y: '1974', t: 'The Spectroscopy of Flames (tái bản lần 2)', src: 'Chapman and Hall, London', doi: '10.1007/978-94-009-5720-6', use: 'Dải phân tử CaOH, SrOH, BaOH, CuCl, CH và C₂ (dải Swan) trong ngọn lửa.' },
    lofthus:   { kind: 'paper', au: 'Lofthus, A., & Krupenie, P. H.', y: '1977', t: 'The spectrum of molecular nitrogen', src: 'Journal of Physical and Chemical Reference Data, 6(1), 113–307', doi: '10.1063/1.555546', use: 'Hệ dải âm thứ nhất của N₂⁺ (391,4 và 427,8 nm) và dải dương thứ nhất của N₂.' },
    slanger:   { kind: 'paper', au: 'Slanger, T. G., & Copeland, R. A.', y: '2003', t: 'Energetic oxygen in the upper atmosphere and the laboratory', src: 'Chemical Reviews, 103(12), 4731–4766', doi: '10.1021/cr0205311', use: 'Trạng thái O(¹D), O(¹S), vạch 557,7 / 630,0 nm và quá trình dập tắt.' },
    solomon:   { kind: 'paper', au: 'Solomon, S. C., Hays, P. B., & Abreu, V. J.', y: '1988', t: 'The auroral 6300 Å emission: Observations and modeling', src: 'Journal of Geophysical Research: Space Physics, 93(A9), 9867–9882', doi: '10.1029/JA093iA09p09867', use: 'Vì sao vạch đỏ 630 nm chỉ sáng ở trên cao.' },
    fang:      { kind: 'paper', au: 'Fang, X., Randall, C. E., Lummerzheim, D., Wang, W., Lu, G., Solomon, S. C., & Frahm, R. A.', y: '2010', t: 'Parameterization of monoenergetic electron impact ionization', src: 'Geophysical Research Letters, 37(22), L22106', doi: '10.1029/2010GL045406', use: 'Độ cao electron dừng lại theo năng lượng (cơ sở cho thanh trượt keV).' },
    rees:      { kind: 'book',  au: 'Rees, M. H.', y: '1989', t: 'Physics and Chemistry of the Upper Atmosphere', src: 'Cambridge University Press', doi: '10.1017/CBO9780511573118', use: 'Cấu trúc nhiệt quyển, va chạm và phát xạ cực quang.' },
    paschmann: { kind: 'book',  au: 'Paschmann, G., Haaland, S., & Treumann, R. (chủ biên)', y: '2003', t: 'Auroral Plasma Physics', src: 'Springer (Space Sciences Series of ISSI, tập 15)', doi: '10.1007/978-94-007-1086-3', use: 'Nguồn gốc và cơ chế gia tốc electron cực quang trong từ quyển.' },
    baumjohann:{ kind: 'book',  au: 'Baumjohann, W., & Treumann, R. A.', y: '2012', t: 'Basic Space Plasma Physics (bản hiệu đính)', src: 'Imperial College Press, London', doi: '10.1142/P850', use: 'Lực Lorentz, chuyển động xoắn của hạt quanh đường sức từ.' },
    swpcAurora:{ kind: 'web',   au: 'NOAA Space Weather Prediction Center', y: 'truy cập 11/2026', t: 'Aurora', src: 'swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/phenomena/aurora', use: 'Kiến thức phổ thông về cực quang và dự báo cực quang.' },
    swpcKp:    { kind: 'web',   au: 'NOAA Space Weather Prediction Center', y: 'truy cập 11/2026', t: 'Planetary K-index', src: 'swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/products/planetary-k-index', use: 'Định nghĩa và thang đo chỉ số Kp.' },
    astro17:   { kind: 'book',  au: 'Fraknoi, A., Morrison, D., & Wolff, S. C.', y: '2022', t: 'Astronomy 2e. Chương 17: Analyzing Starlight', src: 'OpenStax, Rice University (miễn phí)', url: 'https://openstax.org/books/astronomy-2e/pages/17-introduction', use: 'Bảy loại quang phổ O–M: nhiệt độ, màu và vạch đặc trưng (bảng 17.2); đo chuyển động của sao từ quang phổ.' },
    gray:      { kind: 'book',  au: 'Gray, R. O., & Corbally, C. J.', y: '2009', t: 'Stellar Spectral Classification', src: 'Princeton University Press', use: 'Tiêu chí phân loại quang phổ: He II, He I, Mg II 448,1 nm, Ca II H và K, dải G, dải TiO.' },
    iauB3:     { kind: 'paper', au: 'Prša, A., Harmanec, P., Torres, G., và cs.', y: '2016', t: 'Nominal values for selected solar and planetary quantities: IAU 2015 Resolution B3', src: 'The Astronomical Journal, 152(2), 41', doi: '10.3847/0004-6256/152/2/41', use: 'Nhiệt độ hiệu dụng danh định của Mặt Trời: 5 772 K; GM của Mặt Trời và Sao Mộc, bán kính Mặt Trời và Sao Mộc.' },
    behr2011:  { kind: 'paper', au: 'Behr, B. B., Cenko, A. T., Hajian, A. R., McMillan, R. S., Murison, M., Meade, J., & Hindsley, R.', y: '2011', t: 'Stellar astrophysics with a dispersed Fourier transform spectrograph. II. Orbits of double-lined spectroscopic binaries', src: 'The Astronomical Journal, 142(1), 6', doi: '10.1088/0004-6256/142/1/6', use: 'Quỹ đạo và khối lượng hai sao của Mizar A (bảng 8); quỹ đạo của Smith (1948) cho β Aurigae (bảng 7).' },
    hummel1998:{ kind: 'paper', au: 'Hummel, C. A., Mozurkewich, D., Armstrong, J. T., Hajian, A. R., Elias, N. M., II, & Hutter, D. J.', y: '1998', t: 'Navy Prototype Optical Interferometer observations of the double stars Mizar A and Matar', src: 'The Astronomical Journal, 116(5), 2536–2548', doi: '10.1086/300602', use: 'Góc nghiêng quỹ đạo của Mizar A, i = 60,5°, đo bằng giao thoa kế.' },
    pickering1890:{ kind: 'paper', au: 'Pickering, E. C.', y: '1890', t: 'On the spectrum of ζ Ursae Majoris', src: 'American Journal of Science, 3rd series, 39, 46–47', use: 'Phát hiện sao đôi quang phổ đầu tiên: vạch K của Mizar tách đôi theo chu kỳ.' },
    tkachenko2016:{ kind: 'paper', au: 'Tkachenko, A., Matthews, J. M., Aerts, C., và cs.', y: '2016', t: 'Stellar modelling of Spica, a high-mass spectroscopic binary with a β Cep variable primary component', src: 'Monthly Notices of the Royal Astronomical Society, 458(2), 1964–1976', doi: '10.1093/mnras/stw255', use: 'Quỹ đạo, khối lượng, bán kính và nhiệt độ hai sao của Spica.' },
    torres2015:{ kind: 'paper', au: 'Torres, G., Claret, A., Pavlovski, K., & Dotter, A.', y: '2015', t: 'Capella (α Aurigae) revisited: New binary orbit, physical properties, and evolutionary state', src: 'The Astrophysical Journal, 807(1), 26', doi: '10.1088/0004-637X/807/1/26', use: 'Quỹ đạo, khối lượng, bán kính và nhiệt độ hai sao của Capella.' },
    southworth2007:{ kind: 'paper', au: 'Southworth, J., Bruntt, H., & Buzasi, D. L.', y: '2007', t: 'Eclipsing binaries observed with the WIRE satellite. II. β Aurigae and non-linear limb darkening in light curves', src: 'Astronomy & Astrophysics, 467(3), 1215–1226', doi: '10.1051/0004-6361:20077184', use: 'Đường cong ánh sáng của β Aurigae: góc nghiêng i, bán kính, khối lượng và hệ số tối rìa hai sao.' },
    butler2006:{ kind: 'paper', au: 'Butler, R. P., Wright, J. T., Marcy, G. W., Fischer, D. A., Vogt, S. S., và cs.', y: '2006', t: 'Catalog of nearby exoplanets', src: 'The Astrophysical Journal, 646(1), 505–522', doi: '10.1086/504701', use: 'Quỹ đạo của τ Boötis b và 51 Pegasi b, độ lệch r.m.s. của số đo (bảng 3); khối lượng, nhiệt độ, khoảng cách sao chủ (bảng 2).' },
    torres2008:{ kind: 'paper', au: 'Torres, G., Winn, J. N., & Holman, M. J.', y: '2008', t: 'Improved parameters for extrasolar transiting planets', src: 'The Astrophysical Journal, 677(2), 1324–1342', url: 'https://arxiv.org/abs/0801.1841', use: 'HD 209458 b: K, Rp/R⋆, a/R⋆, góc nghiêng i, thông số sao chủ, khối lượng, bán kính và mật độ hành tinh.' },
    charbonneau2000:{ kind: 'paper', au: 'Charbonneau, D., Brown, T. M., Latham, D. W., & Mayor, M.', y: '2000', t: 'Detection of planetary transits across a Sun-like star', src: 'The Astrophysical Journal, 529(1), L45–L48', doi: '10.1086/312457', use: 'Lần đầu thấy một hành tinh (HD 209458 b) đi qua trước sao chủ.' },
    hubble1929:{ kind: 'paper', au: 'Hubble, E.', y: '1929', t: 'A relation between distance and radial velocity among extra-galactic nebulae', src: 'Proceedings of the National Academy of Sciences, 15(3), 168–173', doi: '10.1073/pnas.15.3.168', use: 'Bài báo gốc về quan hệ vận tốc – khoảng cách của các thiên hà.' },
    freedman2001:{ kind: 'paper', au: 'Freedman, W. L., Madore, B. F., Gibson, B. K., và cs.', y: '2001', t: 'Final results from the Hubble Space Telescope Key Project to measure the Hubble constant', src: 'The Astrophysical Journal, 553(1), 47–72', doi: '10.1086/320638', use: 'Khoảng cách Cepheid (bảng 4), vận tốc (bảng 5), siêu tân tinh loại Ia (bảng 6), cụm thiên hà Tully–Fisher (bảng 7); H₀ = 72 ± 8 km/s/Mpc.' },
    planck2018:{ kind: 'paper', au: 'Planck Collaboration: Aghanim, N., Akrami, Y., Ashdown, M., và cs.', y: '2020', t: 'Planck 2018 results. VI. Cosmological parameters', src: 'Astronomy & Astrophysics, 641, A6', doi: '10.1051/0004-6361/201833910', use: 'Tuổi vũ trụ khoảng 13,8 tỉ năm, tính từ bức xạ nền vi sóng.' },
    lelli2016: { kind: 'data', au: 'Lelli, F., McGaugh, S. S., & Schombert, J. M.', y: '2016', t: 'SPARC: Mass models for 175 disk galaxies with Spitzer photometry and accurate rotation curves', src: 'The Astronomical Journal, 152(6), 157', doi: '10.3847/0004-6256/152/6/157', use: 'Số liệu đường cong quay, độ sáng 3,6 µm, khối lượng khí của NGC 3198, NGC 2403, NGC 6503 và DDO 154.' },
    walter2008:{ kind: 'data', au: 'Walter, F., Brinks, E., de Blok, W. J. G., Bigiel, F., Kennicutt, R. C., Jr., Thornley, M. D., & Leroy, A.', y: '2008', t: 'THINGS: The H I Nearby Galaxy Survey', src: 'The Astronomical Journal, 136(6), 2563–2647', doi: '10.1088/0004-6256/136/6/2563', use: 'Bản đồ khí hydrogen và trường vận tốc (kính vô tuyến VLA) dựng nên khung 3D của NGC 3198, NGC 2403 và DDO 154.' },
    begeman1991:{ kind: 'paper', au: 'Begeman, K. G., Broeils, A. H., & Sanders, R. H.', y: '1991', t: 'Extended rotation curves of spiral galaxies: Dark haloes and modified dynamics', src: 'Monthly Notices of the Royal Astronomical Society, 249(3), 523–537', doi: '10.1093/mnras/249.3.523', use: 'Đường cong quay đo bằng vạch 21 cm và mô hình quầng vật chất tối đẳng nhiệt.' },
    rubin1970:{ kind: 'paper', au: 'Rubin, V. C., & Ford, W. K., Jr.', y: '1970', t: 'Rotation of the Andromeda Nebula from a spectroscopic survey of emission regions', src: 'The Astrophysical Journal, 159, 379', doi: '10.1086/150317', use: 'Đo vận tốc quay của thiên hà Tiên Nữ bằng quang phổ.' },
    milgrom1983:{ kind: 'paper', au: 'Milgrom, M.', y: '1983', t: 'A modification of the Newtonian dynamics as a possible alternative to the hidden mass hypothesis', src: 'The Astrophysical Journal, 270, 365', doi: '10.1086/161130', use: 'Một hướng giải thích khác: sửa định luật động lực học thay vì thêm vật chất tối.' },
    newell2014:{ kind: 'paper', au: 'Newell, P. T., Liou, K., Zhang, Y., Sotirelis, T., Paxton, L. J., & Mitchell, E. J.', y: '2014', t: 'OVATION Prime-2013: Extension of auroral precipitation model to higher disturbance levels', src: 'Space Weather, 12(6), 368–379', doi: '10.1002/2014SW001056', use: 'Mô hình vành cực quang OVATION.' },
    swpcData:{ kind: 'data', au: 'NOAA Space Weather Prediction Center', y: 'truy cập 12/2026', t: 'Aurora – 30 Minute Forecast; Planetary K-index; Real Time Solar Wind (dữ liệu JSON)', src: 'services.swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/products/aurora-30-minute-forecast', use: 'Số liệu thời gian thực của chế độ “Ngay lúc này”.' },
    swpcTips:{ kind: 'web', au: 'NOAA Space Weather Prediction Center', y: 'truy cập 12/2026', t: 'Tips on viewing the aurora', src: 'swpc.noaa.gov', url: 'https://www.swpc.noaa.gov/content/tips-viewing-aurora', use: 'Quan hệ gần đúng giữa Kp và vĩ độ địa từ của mép vành cực quang.' },
    sansonetti2005:{ kind: 'data', au: 'Sansonetti, J. E., & Martin, W. C.', y: '2005', t: 'Handbook of Basic Atomic Spectroscopic Data', src: 'Journal of Physical and Chemical Reference Data, 34(4), 1559–2259', doi: '10.1063/1.1800011', url: 'https://www.nist.gov/pml/handbook-basic-atomic-spectroscopic-data', use: 'Cấu hình electron, năng lượng ion hóa, mức năng lượng và vạch phổ của 99 nguyên tố trong bảng tuần hoàn.' },
    agilent2010:{ kind: 'book', au: 'Agilent Technologies', y: '2010', t: 'Flame Atomic Absorption Spectrometry: Analytical Methods (ấn bản 8)', src: 'Agilent Technologies, Mulgrave', url: 'https://diverdi.colostate.edu/C433/experiments/iron%20analysis/references/aas%20methods%20-%20agilent.pdf', use: 'Khoảng làm việc của 8 vạch đo trong chế độ Phân tích nồng độ.' },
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
      if (ln.mol) Object.assign(base, { mol: ln.mol, name: 'dải phân tử ' + ln.mol, d: ln.d || 'Dải phát xạ của phân tử ' + ln.mol + ' hình thành trong ngọn lửa.', src: '≈' });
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
