<div align="center">

<img src="assets/img/icon-192.png" alt="Logo CLB Thiên văn USAC" width="96"> <img src="assets/img/logo-stellar.png" alt="Logo nhóm dự án STELLAR" width="96">

# Aurora-LAB

**Tiếng Việt** · [English](README.en.md)

**Phòng thí nghiệm ảo về ánh sáng của nguyên tử và cực quang**

Tự tay “cấp năng lượng” cho electron, đổi năng lượng của dòng hạt đổ xuống khí quyển, đưa muối kim loại vào ngọn lửa, tách ánh sáng của các vì sao, và nhìn quang phổ hình thành ngay trước mắt.

[![Dùng thử](https://img.shields.io/badge/D%C3%B9ng%20th%E1%BB%AD-auroralab.clbtvusac.com-E4925A?style=for-the-badge)](https://auroralab.clbtvusac.com)

[![Bản quyền: CLB Thiên văn USAC](https://img.shields.io/badge/b%E1%BA%A3n%20quy%E1%BB%81n-CLB%20Thi%C3%AAn%20v%C4%83n%20USAC-lightgrey)](LICENSE)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![KaTeX](https://img.shields.io/badge/KaTeX-329894?logo=latex&logoColor=white)

<img src="docs/ra-mat/anh/03-cuc-quang-xanh-luc.png" alt="Aurora-LAB, thí nghiệm Cực quang: dải sáng xanh lục 557,7 nm ở độ cao khoảng 122 km" width="100%">

</div>

## Giới thiệu

Hầu hết những gì loài người biết về vũ trụ đều đến từ ánh sáng. Một ngôi sao cách hàng nghìn năm ánh sáng không thể đem vào phòng thí nghiệm, nhưng ánh sáng của nó thì có thể: tách ánh sáng ấy thành quang phổ, ta đọc được ngôi sao làm từ gì, nóng bao nhiêu, đang tiến lại hay lùi xa.

**Aurora-LAB** do **Nhóm Dự án Giáo dục Thiên văn và Khoa học Thực nghiệm (STELLAR), CLB Thiên văn USAC** (Trường ĐH Khoa học Tự nhiên – ĐHQG-HCM) phát triển, để người học tự mình hiểu cách “đọc” ánh sáng. Đây là một trang web tĩnh: không cần cài đặt, không cần đăng nhập, mở trình duyệt là dùng được.

Năm thí nghiệm của Aurora-LAB cùng xoay quanh một ý tưởng nền tảng: **mỗi nguyên tố có một “dấu vân tay ánh sáng” riêng.**

1. **Nguyên tử phát photon.** Electron chỉ được ở những mức năng lượng xác định. Khi rơi từ mức cao xuống mức thấp, nó phát ra một photon mang đúng phần năng lượng chênh lệch $\Delta E$, với bước sóng $\lambda = hc/\Delta E$. Vì sao mỗi nguyên tố lại có bộ màu riêng?
2. **Cực quang theo độ cao.** Electron được gia tốc trong từ quyển lao xuống tầng cao khí quyển và kích thích oxygen, nitrogen. Vì sao cực quang xanh lục ở khoảng 100–150 km, đỏ ở trên 200 km và tím hồng ở rìa dưới?
3. **Ngọn lửa → kính phân quang.** Lithium và strontium đều cho lửa đỏ, nhưng quang phổ thì khác hẳn. Làm thế nào nhận ra nguyên tố chỉ từ ánh sáng của nó?
4. **Đọc phổ sao.** Mặt Trời màu vàng, Rigel lam trắng, Betelgeuse đỏ. Các vạch tối trong ánh sáng sao cho biết nó nóng bao nhiêu, làm từ gì, và đang tiến lại gần hay lùi xa chúng ta như thế nào? Và khi một “ngôi sao” thật ra là hai sao quay quanh nhau, làm sao cân được từng sao chỉ bằng quang phổ?
5. **Thiên hà.** Vì sao các thiên hà xa đều lùi ra xa chúng ta? Và vì sao rìa một thiên hà quay nhanh đến mức sao và khí nhìn thấy được không đủ sức giữ nó lại?

## Tính năng

| | |
|---|---|
| ⚛️ **Nguyên tử phát photon** | 10 chất chọn nhanh (H, O, Na, Li, K, Ca, Sr, Ba, Cu, N₂⁺) và **bảng tuần hoàn quang phổ** với 98 nguyên tố chạy được mô phỏng: sơ đồ mức năng lượng, mô hình Bohr, mỗi chuyển mức tạo một vạch trên thanh phổ. Photon tử ngoại và hồng ngoại được ghi nhận riêng. |
| 🌌 **Cực quang theo độ cao** | Kéo năng lượng electron (0,1–30 keV) để thấy dải sáng lên cao, xuống thấp và đổi màu. Xem theo mặt cắt khí quyển hoặc từ mặt đất. |
| 📡 **Cực quang ngay lúc này** | Số liệu trực tiếp của NOAA: vành cực quang theo mô hình OVATION, chỉ số Kp, tốc độ gió Mặt Trời và từ trường Bz, trên bản đồ vùng cực hoặc trên Trái Đất 3D. Chỉ tải khi bạn bấm; mất mạng thì hiện bản đã lưu kèm giờ tải. |
| 🌍 **Mặt Trời – Trái Đất 3D** | Gió Mặt Trời, sóng xung kích, từ quyển và vành cực quang trong không gian 3D; Trái Đất quay quanh Mặt Trời; kéo để xoay, cuộn để phóng to. |
| 🧪 **Phân tích nồng độ (AAS, AES)** | Trong thẻ Ngọn lửa: đo dãy chuẩn, dựng đường chuẩn, đo mẫu chưa biết, pha loãng và tính nồng độ của 8 nguyên tố; so sánh hấp thụ với phát xạ khi đổi nhiệt độ ngọn lửa. |
| 🔥 **Ngọn lửa và kính phân quang** | 13 mẫu (Na, Cu, Sr, Ba, K, Li, Ca, Rb, Cs, In, Tl, Pb, B). Ảnh qua thị kính có nhiều lớp: màu mắt thấy, đồ thị cường độ, vạch thật kèm nguồn gốc (nguyên tử hay phân tử) và năng lượng photon. |
| ⭐ **Đọc phổ sao** | 7 loại quang phổ O, B, A, F, G, K, M. Phổ liên tục theo đường cong vật đen kèm đỉnh Wien, các vạch hấp thụ đặc trưng (Ca II H và K, dãy Balmer, He I, He II, Mg, Na D, dải TiO) và vạch O₂ của khí quyển Trái Đất. Kéo vận tốc xuyên tâm (±300 km/s) để thấy các vạch dịch chuyển Doppler trong ô phóng to. |
| 🌗 **Sao đôi quang phổ** | Bốn hệ sao đôi có thật (Mizar A, Spica, Capella, β Aurigae) chạy theo quỹ đạo công bố. Chụp phổ để đo vận tốc của hai sao, vẽ hai đường cong vận tốc xuyên tâm, rồi từ biên độ vận tốc và chu kỳ tính ra khối lượng từng sao. Đổi góc nghiêng $i$ của quỹ đạo để thấy vì sao nhiều sao đôi rất khó phát hiện. Hai sao của β Aurigae che khuất nhau: đường cong ánh sáng (độ sáng theo thời gian) hiện ngay dưới đồ thị vận tốc, người học kéo góc $i$ của mô hình cho khớp các điểm đo để tự tìm ra $i$, rồi cân khối lượng thật của từng sao. Khung 3D (three.js) cho thấy quỹ đạo, hướng nhìn từ Trái Đất, góc $i$ và mũi tên vận tốc; bấm một nút để xem hệ sao đúng như từ Trái Đất. |
| 🪐 **Săn ngoại hành tinh** | Ba hành tinh có thật quanh τ Boötis, 51 Pegasi và HD 209458. Chụp phổ mỗi đêm để đo vận tốc xuyên tâm của sao chủ (sai số theo số đo thật), bấm đỉnh trên chu kỳ đồ để tìm chu kỳ (coi chừng chu kỳ ảo do chỉ đo được ban đêm), kéo biên độ $K$ cho đường sin khớp các điểm đã gấp, rồi tính khối lượng tối thiểu $M_p \sin i$ và bán trục lớn. HD 209458 b còn đi qua trước sao: khớp độ sâu lần tụt sáng để ra bán kính, khối lượng thật và mật độ của hành tinh. Khung 3D cho thấy sao và hành tinh quay quanh khối tâm chung, hướng nhìn từ Trái Đất, góc $i$ và vận tốc của sao; bấm “Nhìn từ Trái Đất” để thấy HD 209458 b lướt qua đĩa sao theo đúng tỉ lệ. |
| 🌀 **Định luật Hubble** | Mười thiên hà và cụm thiên hà cách từ 3,6 đến 467 Mpc, khoảng cách đo bằng sao biến quang Cepheid, quan hệ Tully–Fisher và siêu tân tinh loại Ia. Kéo vận tốc thử cho cặp vạch mẫu Ca II H và K trùng vạch quan sát để đo dịch chuyển đỏ, ghi từng thiên hà lên đồ thị Hubble, rồi kéo $H_0$ cho đường thẳng $v = H_0 D$ khớp các điểm và ước lượng thời gian Hubble $1/H_0$. Bản đồ 3D đặt các thiên hà đúng hướng trên bầu trời và đúng khoảng cách quanh Ngân Hà; hoạt cảnh giãn nở cho thấy dù đứng ở Ngân Hà hay ở thiên hà nào, mọi thiên hà khác đều lùi xa, càng xa lùi càng nhanh. |
| 🌠 **Đường cong quay và vật chất tối** | Bốn thiên hà có thật (NGC 3198, NGC 2403, NGC 6503, DDO 154) với số đo của SPARC. Đo vận tốc quay bằng vạch 21 cm từ tâm ra rìa, thử giải thích bằng sao và khí, rồi thêm quầng vật chất tối cho khớp. Khung 3D dựng từ bản đồ khí hydrogen và trường vận tốc thật của kính vô tuyến VLA (khảo sát THINGS) cùng ảnh bầu trời SDSS và Legacy Surveys; vật chất quay theo đúng đường cong đo được. |
| 🎯 **Thử thách** | Bắt đủ 4 vạch Balmer, đổi màu cực quang, xác định 3 mẫu muối chưa biết, loại quang phổ của 3 ngôi sao bí ẩn chỉ bằng quang phổ, cân khối lượng một hệ sao đôi với sai số dưới 5%, rồi tự tìm góc nghiêng $i$ của β Aurigae từ đường cong ánh sáng để cân khối lượng thật của hai sao, tìm 51 Pegasi b và đo khối lượng thật, bán kính của HD 209458 b với sai số dưới 10%, tìm $H_0$ từ ít nhất 6 thiên hà với sai số dưới 3%, và tìm mô hình khớp đường cong quay với độ lệch trung bình dưới 6%. |
| ❔ **Hướng dẫn thao tác** | Nút “Hướng dẫn” cạnh nút đổi ngôn ngữ: từng bước cho cả chín chế độ thí nghiệm, kèm thao tác mẫu, trong đó con trỏ tự bấm và kéo trên giao diện thật. Chỉ mở khi người học bấm. |
| 📓 **Sổ tay phòng lab** | Thử thách đã hoàn thành được lưu ngay trên máy của người học. Mỗi chế độ có đường dẫn riêng để chia sẻ. |
| 📄 **Phiếu thực hành** | 8 phiếu khổ A4, tải thẳng tệp PDF về máy, kèm gợi ý đáp án cho giáo viên; số liệu mỗi thí nghiệm tải về dạng CSV, màn hình tải về dạng ảnh. |
| 📖 **USACodex** | 8 bài học có mô phỏng riêng; mỗi bài có “Thử ngay”, “Hiểu lầm thường gặp” và mục mở rộng “Tìm hiểu chuyên sâu” có dẫn nguồn. Kèm bảng dữ liệu vạch phổ, máy tính năng lượng photon và bài tập có đáp án. |
| 🧑‍🚀 **Sên phi hành gia** | Linh vật 3D đi cùng người học: gợi ý bước tiếp theo, giải thích điều đang thấy, chạy tới chỗ vừa có sự kiện, mừng khi bạn hoàn thành thử thách. |
| ∑ **Công thức chuẩn** | Mọi công thức và ký hiệu hiển thị bằng LaTeX (KaTeX). |
| 🎚️ **Hai chế độ** | *Cơ bản* gọn cho người mới; *Đầy đủ* thêm số liệu năng lượng, bảng chuyển mức, biểu đồ cường độ theo độ cao. |
| 📱 **Mọi thiết bị** | Giao diện co giãn cho máy tính, máy tính bảng và điện thoại; phím tắt `1`–`5`, `Space`, `?`. |
| 📶 **Dùng khi không có mạng** | Sau lần mở đầu tiên, cả bản tiếng Việt và tiếng Anh được lưu vào máy và chạy khi mất kết nối. Có thể cài như một ứng dụng trên máy tính và điện thoại. |

## Hình ảnh

| Nguyên tử phát photon | Cực quang theo độ cao |
|---|---|
| ![Hydrogen: electron rơi từ n = 3 về n = 1, phát photon tử ngoại 102,6 nm](docs/ra-mat/anh/01-nguyen-tu-hydrogen.png) | ![Electron 22,6 keV xuống tới khoảng 96 km: viền tím lam của ion N₂⁺ dưới dải xanh lục 557,7 nm](docs/ra-mat/anh/05-cuc-quang-tim-vien-duoi.png) |
| **Mặt Trời – Trái Đất 3D** | **Cực quang ngay lúc này** |
| ![Gió Mặt Trời, sóng xung kích, từ quyển và vành cực quang quanh Trái Đất trong 3D](docs/ra-mat/anh/07-mat-troi-trai-dat-3d.png) | ![Số liệu NOAA trực tiếp: chỉ số Kp, gió Mặt Trời, từ trường Bz và vành cực quang vùng Bắc cực](docs/ra-mat/anh/09-cuc-quang-ngay-luc-nay.png) |
| **Ngọn lửa qua kính phân quang** | **Sao đôi quang phổ** |
| ![Strontium qua kính phân quang: vạch 460,7 nm của nguyên tử và dải phân tử SrOH, SrCl](docs/ra-mat/anh/11-ngon-lua-strontium.png) | ![β Aurigae: hai đường cong vận tốc ngược chiều và đường cong ánh sáng có hai lần che khuất, khớp góc nghiêng i = 76,8°](docs/ra-mat/anh/14-sao-doi-beta-aurigae.png) |
| **Săn ngoại hành tinh** | **Định luật Hubble** |
| ![51 Pegasi b: vận tốc sao gấp theo chu kỳ, chu kỳ đồ có đỉnh tại P = 4,234 ngày và khung 3D sao cùng hành tinh](docs/ra-mat/anh/16-san-ngoai-hanh-tinh-51-pegasi.png) | ![Đồ thị Hubble đủ 10 thiên hà, H₀ = 70,5 km/s/Mpc, bên cạnh ảnh thật của thiên hà chủ SN 1992aq](docs/ra-mat/anh/17-dinh-luat-hubble.png) |
| **Bản đồ 3D các thiên hà** | **Thiên hà 3D và vật chất tối** |
| ![Các thiên hà đặt đúng hướng trên bầu trời và đúng khoảng cách quanh Ngân Hà](docs/ra-mat/anh/18-ban-do-thien-ha-3d.png) | ![NGC 3198 dựng 3D từ bản đồ khí hydrogen của kính vô tuyến VLA: đỏ là phía lùi xa, lam là phía tiến lại](docs/ra-mat/anh/20-thien-ha-3d-ngc3198.png) |

<details>
<summary>Xem thêm ảnh</summary>

| Hướng dẫn có thao tác mẫu | USACodex |
|---|---|
| ![Thao tác mẫu: con trỏ tự bấm “Qua kính phân quang” trên giao diện thật](docs/ra-mat/anh/24-thao-tac-mau.png) | ![USACodex: bài Trạng thái giả bền và dập tắt do va chạm](docs/ra-mat/anh/25-usacodex-bai-hoc.png) |
| **Sổ tay phòng lab** | **Phiếu thực hành** |
| ![Sổ tay phòng lab: các thử thách đã hoàn thành kèm ngày](docs/ra-mat/anh/30-so-tay-phong-lab.png) | ![Phiếu thực hành khổ A4, tải PDF, có gợi ý đáp án cho giáo viên](docs/ra-mat/anh/32-phieu-thuc-hanh.png) |
| **Nhìn từ Trái Đất: HD 209458 b đi qua đĩa sao** | **Vũ trụ giãn nở, nhìn từ một thiên hà khác** |
| ![Nhìn từ Trái Đất, ta nhìn quỹ đạo gần như từ mép (i = 86,7°): hành tinh đi ngang đĩa sao, độ sáng sao còn 98,42%](docs/gioi-thieu/anh/13-di-qua-dia-sao.png) | ![Đứng ở Abell 2634, mọi khoảng cách nhân 1,36: thiên hà nào cũng lùi xa, càng xa càng nhanh](docs/gioi-thieu/anh/15-vu-tru-gian-no.png) |

<p align="center">
<img src="docs/ra-mat/anh/34-dien-thoai-cuc-quang.png" alt="Cực quang trên điện thoại" width="24%"> <img src="docs/ra-mat/anh/36-dien-thoai-ngon-lua.png" alt="Ngọn lửa strontium trên điện thoại" width="24%"> <img src="docs/ra-mat/anh/37-dien-thoai-ngoai-hanh-tinh.png" alt="Săn ngoại hành tinh trên điện thoại" width="24%"> <img src="docs/ra-mat/anh/38-dien-thoai-thien-ha.png" alt="Đường cong quay NGC 3198 trên điện thoại" width="24%">
</p>

</details>

## Khoa học phía sau

**Photon và mức năng lượng.** Năng lượng của photon và bước sóng liên hệ qua

$$E = hf = \frac{hc}{\lambda}, \qquad hc \approx 1239{,}84\ \mathrm{eV\cdot nm},$$

nên một cách tính nhanh là $\lambda\,(\mathrm{nm}) \approx 1240 / \Delta E\,(\mathrm{eV})$. Với hydrogen, $E_n = -13{,}6\ \mathrm{eV}/n^2$; các chuyển mức về $n = 2$ tạo dãy Balmer nhìn thấy được (656,3 · 486,1 · 434,0 · 410,2 nm).

**Vì sao cực quang có nhiều màu.** Hai màu chính đến từ oxygen nguyên tử, và đều là *vạch cấm*: trạng thái ¹S (phát 557,7 nm) phải “chờ” khoảng 0,75 s, còn trạng thái ¹D (phát 630,0 nm) chờ khoảng 134 s. Ở thấp, không khí dày nên nguyên tử bị va chạm và mất năng lượng trước khi kịp phát sáng (*dập tắt do va chạm*). Vì vậy vạch đỏ chỉ sáng ở tầng rất loãng trên 200 km, còn vạch xanh lục chiếm ưu thế ở khoảng 100–150 km. Electron năng lượng càng cao càng đi sâu xuống, nơi ion N₂⁺ phát màu tím lam 391,4 / 427,8 nm.

**Vạch nguyên tử và dải phân tử.** Trong ngọn lửa, calcium, strontium, barium và copper tạo ra các phân tử nhỏ như CaOH, SrOH, BaCl, CuCl. Phân tử còn dao động và quay, nên thay vì một vạch mảnh, nó phát ra cả một dải. Nhìn qua kính phân quang, đó là cách phân biệt strontium (dải đỏ rộng 640–690 nm kèm vạch lam 460,7 nm) với lithium (gần như chỉ một vạch đỏ 670,8 nm).

**Phổ sao và hiệu ứng Doppler.** Bề mặt nóng của sao phát phổ liên tục gần giống vật đen, với đỉnh phổ theo định luật Wien

$$\lambda_{\max} \approx \frac{b}{T}, \qquad b \approx 2{,}898 \times 10^{6}\ \mathrm{nm\cdot K},$$

nên sao loại O (trên 30 000 K) có đỉnh ở tử ngoại còn sao loại M (2 400–3 700 K) có đỉnh ở hồng ngoại. Lớp khí lạnh hơn bên ngoài hấp thụ đúng những bước sóng mà nguyên tử của nó phát ra, để lại vạch tối. Nhiệt độ quyết định nguyên tử nào được kích thích hay bị ion hóa, nên mỗi loại sao có một bộ vạch riêng: He II chỉ có ở sao O, hydrogen đậm nhất ở sao A, Ca II H và K đậm ở sao G–K, dải TiO đặc trưng cho sao M. Khi sao chuyển động dọc hướng nhìn với vận tốc $v$, mọi vạch của nó dịch một đoạn $\Delta\lambda = \lambda\, v / c$; với $v = 30\ \mathrm{km/s}$, vạch Hα 656,3 nm chỉ dịch khoảng 0,066 nm. Vạch O₂ của khí quyển Trái Đất thì đứng yên.

**Cân sao bằng quang phổ.** Hai sao trong một hệ sao đôi cùng quay quanh khối tâm chung, luôn ở hai phía của nó, nên vạch của chúng dịch Doppler ngược chiều nhau. Vận tốc xuyên tâm của sao A theo thời gian là

$$v_A = \gamma + K_A\left[\cos(\nu + \omega) + e\cos\omega\right],$$

với $\gamma$ là vận tốc khối tâm, $\nu$ là góc dị thường thật tính từ phương trình Kepler, $e$ là tâm sai và $\omega$ là góc cận tinh; sao B có dấu ngược lại và biên độ $K_B$. Sao nặng hơn ở gần khối tâm hơn nên chạy chậm hơn: $M_A / M_B = K_B / K_A$. Thêm chu kỳ $P$, định luật Kepler thứ ba cho

$$M_A \sin^3 i = 1{,}0361 \times 10^{-7}\,(1 - e^2)^{3/2}\,(K_A + K_B)^2\,K_B\,P \quad (M_\odot),$$

với $K$ tính bằng km/s và $P$ bằng ngày; $M_B$ thì đổi $K_B$ thành $K_A$. Quang phổ chỉ đo được phần vận tốc dọc hướng nhìn, nên phải biết góc nghiêng $i$ từ phép đo khác (giao thoa kế, hoặc hai sao che khuất nhau) mới ra khối lượng thật.

**Sao đôi che khuất.** Khoảng cách giữa hai tâm sao trên bầu trời là $d = r\sqrt{\cos^2\theta + \sin^2\theta\,\cos^2 i}$, với $r$ là khoảng cách hai sao và $\theta = \nu + \omega$. Lúc hai sao thẳng hàng với Trái Đất, $d = r\cos i$; nếu $d < R_A + R_B$ thì sao trước che một phần sao sau và độ sáng chung tụt xuống, mỗi vòng hai lần. $i$ càng gần $90^\circ$ thì phần bị che càng lớn, nên độ sâu lần che khuất cho biết $i$. Phần ánh sáng bị che được tính bằng cách chia đĩa sao thành các vành mỏng, với luật tối rìa bậc hai $I(\mu) = 1 - u(1-\mu) - v(1-\mu)^2$ ($\mu$ là cosin của góc giữa pháp tuyến bề mặt sao và hướng nhìn). Với β Aurigae, mỗi lần che khuất làm độ sáng giảm khoảng 6–7%.

**Ngoại hành tinh.** Với quỹ đạo tròn, vận tốc của sao chủ là $v = -K\sin\left[2\pi(t - t_0)/P\right]$. Với mỗi tần số thử, chu kỳ đồ khớp đường sin $a\sin\omega t + b\cos\omega t + c$ theo bình phương tối thiểu và vẽ phần phương sai của số đo mà đường sin đó giải thích được. Từ $K$, $P$ và khối lượng sao $M_\star$:

$$M_p \sin i = K\left(\frac{P}{2\pi G}\right)^{1/3}(M_\star + M_p)^{2/3},$$

giải bằng cách lặp; bán trục lớn $a = \left[G(M_\star + M_p)P^2/4\pi^2\right]^{1/3}$. Khi hành tinh đi qua trước sao, khoảng cách hai tâm tính theo bán kính sao là $d = (a/R_\star)\sqrt{\sin^2\theta + \cos^2\theta\,\cos^2 i}$ ($\theta = 0$ lúc hành tinh ở giữa sao và Trái Đất); phần ánh sáng bị che tính như với sao đôi che khuất, có tối rìa, và độ sâu xấp xỉ $(R_p/R_\star)^2$.

Sao và hành tinh cùng quay quanh khối tâm; bán kính quỹ đạo của sao chỉ là $a_\star = a\,M_p/(M_\star + M_p)$. Với HD 209458 b, $a_\star \approx 4\,100$ km, khoảng 0,5% bán kính sao, nên khung 3D phải phóng đại vòng quay này 86 lần mới thấy được. Hành tinh chỉ đi qua trước sao khi tham số va chạm $b = (a/R_\star)\cos i$ nhỏ hơn $1 + R_p/R_\star$; với HD 209458 b, $b = 8{,}76 \times \cos 86{,}71^\circ \approx 0{,}50$, nên hành tinh cắt ngang đĩa sao cách tâm khoảng nửa bán kính, như khi bấm “Nhìn từ Trái Đất”. Nếu hướng quỹ đạo ngẫu nhiên, xác suất thấy lần đi qua chỉ khoảng $R_\star/a \approx 11\%$.

**Định luật Hubble.** Dịch chuyển đỏ $z = (\lambda_\text{quan sát} - \lambda_0)/\lambda_0$; cả phổ liên tục lẫn vạch của thiên hà dịch theo thừa số $1 + z$, và với $z$ nhỏ, vận tốc lùi xa $v \approx cz$. Đường thẳng qua gốc khớp tốt nhất (bình phương tối thiểu) có độ dốc $H_0 = \sum v_k D_k / \sum D_k^2$; với cả mười thiên hà, giá trị này khoảng 70,5 km/s/Mpc. Thời gian Hubble $1/H_0 = 977{,}8/H_0$ tỉ năm, với $H_0$ tính bằng km/s/Mpc.

Bản đồ 3D đổi xích kinh, xích vĩ (J2000) sang tọa độ thiên hà bằng ma trận quay chuẩn, rồi đặt mỗi thiên hà ở khoảng cách $D$ theo cùng một thang. Định luật Hubble không chỉ ra một tâm: nếu từ Ngân Hà mọi thiên hà có $\vec v = H_0\vec r$, thì từ thiên hà A, thiên hà B lùi xa với $\vec v_B - \vec v_A = H_0(\vec r_B - \vec r_A)$, đúng định luật ấy với cùng $H_0$. Hoạt cảnh giãn nở nhân mọi khoảng cách với cùng một hệ số $a(t)$, nên đứng ở thiên hà nào cũng thấy các thiên hà khác lùi xa theo cùng quy luật.

**Đường cong quay và vật chất tối.** Trên quỹ đạo tròn bán kính $R$, lực hấp dẫn của khối lượng $M(<R)$ bên trong giữ vật chất lại: $V^2 = G M(<R)/R$. Các thành phần cộng theo bình phương vận tốc:

$$V^2 = V_\text{khí}|V_\text{khí}| + \Upsilon_\star V_\text{sao}^2 + V_\text{quầng}^2, \qquad V_\text{quầng}^2 = V_\infty^2\left[1 - \frac{R_c}{R}\arctan\frac{R}{R_c}\right],$$

với $\Upsilon_\star$ là tỉ số khối lượng trên độ sáng của sao ở 3,6 µm. Nếu chỉ có sao và khí, $V$ phải giảm dần ở rìa; số đo thì gần như phẳng. Với NGC 3198 ở $R = 44{,}08$ kpc, $V = 149$ km/s cho $M \approx 2{,}3 \times 10^{11}\,M_\odot$, nhiều gấp khoảng bảy lần khối lượng sao và khí cộng lại.

## Độ chính xác

- Bước sóng, mức năng lượng và thời gian sống của nguyên tử lấy từ **NIST Atomic Spectra Database** (Kramida và cs., 2024). Vạch dưới 200 nm là bước sóng trong chân không, còn lại là bước sóng trong không khí.
- Bảng tuần hoàn dùng **Handbook of Basic Atomic Spectroscopic Data** của NIST (Sansonetti & Martin, 2005), chuyển thành `assets/data/elements.js` bằng `tools/build-elements.py`. Cường độ vạch là giá trị tương đối trong nguồn phóng điện, không phải màu ngọn lửa. Các mức J của cùng một số hạng được gộp khi cách nhau dưới 0,15 eV. At và các nguyên tố từ Z = 100 chưa đủ dữ liệu.
- Phân tích nồng độ: độ nhạy suy từ khoảng làm việc trong *Flame Atomic Absorption Spectrometry: Analytical Methods* (Agilent, 2010), giới hạn trên ứng với độ hấp thụ khoảng 0,9; tỉ lệ nguyên tử bị kích thích tính theo Boltzmann với xác suất phát xạ của NIST. Nhiễu của máy là mô phỏng; mô hình bỏ qua ion hóa và nhiễu hóa học.
- Hằng số vật lý theo **CODATA 2018**. Dải phân tử trong ngọn lửa ghi vị trí đỉnh dải theo Gaydon, *The Spectroscopy of Flames* (1974); riêng dải BO₂ (452–580 nm) theo bằng sáng chế US 4,204,895. Cường độ tương đối trong ngọn lửa là giá trị minh họa.
- Kiến thức về cực quang đối chiếu với các bài báo có bình duyệt (Slanger & Copeland 2003; Solomon và cs. 1988; Fang và cs. 2010) và tài liệu của **NOAA Space Weather Prediction Center**.
- Khoảng nhiệt độ, màu và vạch đặc trưng của bảy loại quang phổ theo OpenStax ***Astronomy 2e***, bảng 17.2 (Fraknoi và cs., 2022) và Gray & Corbally, *Stellar Spectral Classification* (2009). Nhiệt độ hiệu dụng của Mặt Trời 5 772 K theo nghị quyết **IAU 2015 B3**. Phổ liên tục được vẽ theo vật đen ở một nhiệt độ đại diện cho mỗi loại; đây là phép gần đúng, vì phổ sao thật còn có bước nhảy Balmer và rất nhiều vạch nhỏ chồng lên nhau.
- Quỹ đạo, khối lượng, bán kính và nhiệt độ của bốn hệ sao đôi lấy từ các bài báo có bình duyệt: Mizar A theo Behr và cs. (2011), góc nghiêng $i$ theo Hummel và cs. (1998); Spica theo Tkachenko và cs. (2016); Capella theo Torres và cs. (2015); β Aurigae (góc nghiêng, bán kính, khối lượng, hệ số tối rìa) theo Southworth và cs. (2007), riêng $K$ và $\gamma$ theo quỹ đạo của Smith (1948), lấy qua bảng 7 của Behr và cs. (2011). Sự kiện phát hiện sao đôi quang phổ đầu tiên theo Pickering (1890). Hằng số trong công thức khối lượng tính từ $GM_\odot$ danh định của nghị quyết **IAU 2015 B3**. Ứng dụng so khối lượng người học đo được với giá trị công bố.
- Ngoại hành tinh: τ Boötis b và 51 Pegasi b theo Butler và cs. (2006) (chu kỳ, $K$, độ lệch r.m.s. của số đo, khối lượng, nhiệt độ và khoảng cách sao chủ); HD 209458 b theo Torres, Winn & Holman (2008), riêng r.m.s. và khoảng cách theo Butler và cs. (2006). Sự kiện phát hiện theo Mayor & Queloz (1995) và Charbonneau và cs. (2000). $GM$ và bán kính của Mặt Trời và Sao Mộc theo **IAU 2015 B3**. Ứng dụng tự tính lại $M_p \sin i$ từ $K$, $P$ và $M_\star$ rồi so với giá trị công bố.
- Thiên hà: Freedman và cs. (2001), khoảng cách theo bảng 4 (Cepheid, cột $D_0$), bảng 6 (siêu tân tinh loại Ia) và bảng 7 (Tully–Fisher); vận tốc theo bảng 5 (nhật tâm) cho ba thiên hà Cepheid, theo bảng 6 và 7 (so với bức xạ nền vi sóng) cho các cụm và thiên hà chủ của siêu tân tinh. Quan hệ gốc theo Hubble (1929); tuổi vũ trụ 13,8 tỉ năm theo Planck (2020). Ảnh thiên hà là ảnh chụp thật từ Legacy Surveys (DR9, DR10) và SDSS (giấy phép CC BY 4.0, ghi nguồn ngay trên ảnh), tâm ảnh và vị trí các siêu tân tinh theo NED, có thước đo góc theo đúng tỉ lệ; chi tiết trong [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
- Đường cong quay, độ sáng 3,6 µm và khối lượng khí theo **SPARC** (Lelli, McGaugh & Schombert 2016). Bản đồ khí và vận tốc theo **THINGS** (Walter và cs. 2008). Mặt đĩa được dựng lại từ ảnh nghiêng theo góc nghiêng và phương trục dài, giả sử đĩa mỏng và tròn; phía nào của đĩa gần Trái Đất hơn là giả định suy từ chiều cuộn của nhánh xoắn (riêng DDO 154 không xác định được). NGC 6503 không có trong THINGS nên phần khí là mô hình tròn đều, màu sao được tô lại.
- Cực quang ngay lúc này theo dữ liệu mở của **NOAA SWPC**; vành cực quang theo mô hình OVATION Prime (Newell và cs. 2014).
- Mỗi bài trong USACodex ghi nguồn riêng; danh sách đầy đủ ở mục *USACodex → Ứng dụng & tài liệu tham khảo*.
- **Những gì là minh họa:** độ dày đĩa, khối cầu sao và quầng sao, kích thước hạt và tốc độ thời gian trong khung thiên hà 3D, bề rộng vạch 21 cm, tỉ lệ cường độ trong hoạt cảnh, tốc độ chuyển động, hình dạng dải cực quang, độ đậm và bề rộng các vạch hấp thụ trong phổ sao, sóng ánh sáng quanh sao, kích thước và khoảng cách trong khung 3D Mặt Trời – Trái Đất (Trái Đất quay một vòng quanh Mặt Trời trong khoảng 80 giây thay vì một năm), thời gian trong thí nghiệm sao đôi (một vòng quỹ đạo tua còn 6–24 giây), cỡ hai sao của Mizar A (nguồn không cho bán kính) và nhiệt độ 9 000 K của chúng (giá trị đại diện cho loại A, vì nguồn chỉ cho loại quang phổ). Đường cong ánh sáng tính ở một bước sóng 550 nm, bỏ qua méo dạng do thủy triều và ánh sáng phản xạ giữa hai sao, và số đo độ sáng không có nhiễu; hệ số tối rìa của các hệ ngoài β Aurigae là giá trị minh họa. Quỹ đạo sao đôi trong khung 3D theo đúng tỉ lệ; cỡ sao của Spica và Capella cũng theo tỉ lệ thật. Trong Săn ngoại hành tinh, quỹ đạo coi là tròn; việc chỉ đo được trong 40% đầu mỗi ngày, nhiễu độ sáng 0,2% và hệ số tối rìa của HD 209458 là minh họa; vòng quay của sao quanh khối tâm được phóng đại (trên hình phẳng và trong khung 3D); τ Boötis b và 51 Pegasi b chưa biết góc nghiêng nên khung 3D vẽ $i = 60°$, cỡ sao và hành tinh là minh họa, còn với HD 209458 cỡ sao, hành tinh và quỹ đạo theo tỉ lệ thật. Trong Định luật Hubble, phổ thiên hà là phổ của một sao 5 000 K với vạch kiểu sao G–K được mở rộng, và vận tốc được chấp nhận khi lệch dưới 80 km/s; trên bản đồ 3D, cỡ Ngân Hà và các thiên hà được phóng to rất nhiều để nhìn thấy, và hoạt cảnh giãn nở là giãn nở đều minh họa, bỏ qua chuyển động riêng của từng thiên hà. Các chỗ đơn giản hóa đều được ghi chú ngay trên giao diện.

## Chạy trên máy của bạn

Aurora-LAB là trang tĩnh, không cần đóng gói. Chỉ cần một máy chủ web đơn giản (vì trình duyệt không cho tải module JavaScript từ `file://`).

```bash
git clone https://github.com/minhtali-usac/minhtali-usac.github.io.git aurora-lab
```

```bash
cd aurora-lab
```

```bash
python -m http.server 8765
```

Mở <http://localhost:8765>. Lần đầu cần kết nối mạng để tải phông chữ, three.js và KaTeX từ CDN; sau đó service worker lưu chúng lại. Trên `localhost`, service worker luôn lấy mã mới từ máy chủ trước, nên sửa mã là thấy ngay.

Sau khi sửa nội dung, chạy lại hai script dưới đây (workflow triển khai cũng tự chạy chúng):

```bash
node tools/build-en.mjs
```

```bash
node tools/build-sw.mjs
```

Khi sửa `phieu-thuc-hanh.html`, chạy thêm `node tools/build-pdf.mjs` (cần Chrome hoặc Edge) để dựng lại các tệp PDF trong `assets/pdf/`; workflow triển khai không làm bước này.

`build-sw.mjs` ghi danh sách tệp và mã phiên bản vào `sw.js`; khi nội dung đổi, trình duyệt của người dùng sẽ tự tải bản mới.

## Cấu trúc mã nguồn

```
en/                   Bản tiếng Anh, TỰ SINH bởi tools/build-en.mjs (đừng sửa tay)
tools/                Từ điển dịch (en.json), script sinh bản tiếng Anh và script cập nhật sw.js
phieu-thuc-hanh.html  Phiếu thực hành in A4 và gợi ý đáp án
index.html            Khung trang, các hộp thoại (USACodex, Hướng dẫn, Giới thiệu, Kiểm tra nhanh)
manifest.webmanifest  Thông tin để cài Aurora-LAB như một ứng dụng
sw.js                 Service worker: lưu trang vào máy để dùng khi không có mạng
assets/css/style.css  Toàn bộ giao diện
assets/img/gal/       Ảnh thật của 10 thiên hà và cụm thiên hà (Legacy Surveys, SDSS) cho chế độ Định luật Hubble
assets/img/rot/       Bản đồ mặt đĩa 4 thiên hà (THINGS, SDSS, Legacy Surveys), dựng bởi tools/build-rot-maps.py
assets/js/
  data.js           Cơ sở dữ liệu duy nhất: nguyên tố, mức năng lượng, vạch phổ, loại sao, thuật ngữ, câu hỏi, tài liệu tham khảo
  core.js           Định dạng số kiểu Việt Nam, màu theo bước sóng, store trạng thái chung, KaTeX, vẽ Trái Đất
  spectrum.js       Thanh phổ 380–780 nm dùng chung cho năm thí nghiệm (phổ phát xạ và phổ hấp thụ)
  ptable.js         Bảng tuần hoàn quang phổ, ghép 99 nguyên tố của NIST vào dữ liệu chung
  sim-atom.js       Thí nghiệm Nguyên tử phát photon
  sim-aurora.js     Thí nghiệm Cực quang theo độ cao
  aurora-live.js    Chế độ Cực quang ngay lúc này: số liệu NOAA, bản đồ vùng cực
  sunearth3d.js     Khung 3D Mặt Trời – gió Mặt Trời – từ quyển (three.js, tải khi cần)
  sim-flame.js      Thí nghiệm Ngọn lửa và kính phân quang
  sim-analysis.js   Thẻ Ngọn lửa, chế độ Phân tích nồng độ (AAS, AES)
  sim-star.js       Thí nghiệm Đọc phổ sao: loại quang phổ O–M, vật đen, hiệu ứng Doppler
  sim-binary.js     Chế độ Sao đôi quang phổ: quỹ đạo Kepler, đường cong vận tốc, đường cong ánh sáng, cân khối lượng
  sim-exo.js        Chế độ Săn ngoại hành tinh: vận tốc xuyên tâm, chu kỳ đồ, lần đi qua
  sim-hubble.js     Chế độ Định luật Hubble: dịch chuyển đỏ của thiên hà, đồ thị Hubble, H₀
  sim-gal.js        Tab Thiên hà: ghép chế độ Định luật Hubble và Đường cong quay
  sim-rot.js        Chế độ Đường cong quay: vạch 21 cm, sao, khí và quầng vật chất tối
  rot3d.js          Thiên hà 3D từ bản đồ quan sát thật (three.js, tải khi cần)
  binary3d.js       Khung 3D quỹ đạo sao đôi, hướng nhìn và góc nghiêng (three.js, tải khi cần)
  exo3d.js          Khung 3D sao và ngoại hành tinh quanh khối tâm, nhìn từ Trái Đất (three.js, tải khi cần)
  hubble3d.js       Bản đồ 3D các thiên hà và hoạt cảnh vũ trụ giãn nở (three.js, tải khi cần)
  codex.js          USACodex: 8 bài mô phỏng khái niệm, trích dẫn tài liệu
  codex-deep.js     Nội dung “Thử ngay”, “Hiểu lầm thường gặp”, “Tìm hiểu chuyên sâu”
  wave3d.js         Sóng điện từ 3D (bài 1 của USACodex)
  app.js            Điều phối: tab, bảng điều khiển, thử thách, kiểm tra nhanh, phím tắt
  progress.js       Sổ tay phòng lab: lưu thử thách đã hoàn thành trên máy
  guide.js          Hướng dẫn từng bước và thao tác mẫu trên giao diện thật
  export.js         Xuất số liệu CSV và ảnh màn hình
  buddy.js          Sên phi hành gia: menu, phản ứng theo ngữ cảnh, di chuyển
  mascot3d.js       Mô hình 3D của Sên phi hành gia
  fx.js             Hiệu ứng pháo giấy khi hoàn thành thử thách
  pwa.js            Đăng ký service worker, nút “Cài ứng dụng”, thông báo khi có bản mới
docs/gioi-thieu/      Ảnh chụp màn hình bản trước (vài ảnh vẫn dùng trong README)
docs/ra-mat/          Ảnh chụp màn hình (anh/, anh-en/) dùng trong README, bản nháp bài ra mắt
```

## Góp ý

Mọi góp ý, báo lỗi khoa học hay đề xuất bài học mới đều được hoan nghênh: mở [Issue](https://github.com/minhtali-usac/minhtali-usac.github.io/issues) hoặc gửi email tới minhvo.091003.nckh@gmail.com hoặc clb.usac@gmail.com. Với nội dung khoa học, xin kèm nguồn tham khảo để nhóm có thể kiểm chứng.

## Tài trợ, hợp tác

Aurora-LAB miễn phí cho mọi người học. Xem cách ủng hộ và liên hệ tài trợ, hợp tác tại [`DONATE.md`](DONATE.md).

## Bản quyền

© 2026 CLB Thiên văn USAC. **Giữ toàn bộ bản quyền** đối với mã nguồn, nội dung, thiết kế, hình ảnh, tên và logo CLB, linh vật Sên phi hành gia.

Mã nguồn được công khai để tham khảo và minh bạch, không phải giấy phép mở. Bạn được tự do **dùng Aurora-LAB để học tập và giảng dạy**, chia sẻ đường dẫn, trích dẫn ngắn hoặc chụp màn hình kèm ghi công «Aurora-LAB – CLB Thiên văn USAC». Mọi việc sao chép, chỉnh sửa, phân phối lại mã nguồn hay nội dung đều cần sự đồng ý bằng văn bản của CLB (liên hệ: minhvo.091003.nckh@gmail.com hoặc clb.usac@gmail.com). Chi tiết: [`LICENSE`](LICENSE).

Thư viện, phông chữ, dữ liệu và ảnh của bên thứ ba giữ giấy phép gốc, xem [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).

## Liên hệ

<div align="center">

**CLB THIÊN VĂN USAC** · LAN TỎA THIÊN VĂN ĐẾN CỘNG ĐỒNG

[Fanpage](https://www.facebook.com/clbusac) · [minhvo.091003.nckh@gmail.com](mailto:minhvo.091003.nckh@gmail.com) · [clb.usac@gmail.com](mailto:clb.usac@gmail.com) · [web.clbtvusac.com](https://web.clbtvusac.com) · [auroralab.clbtvusac.com](https://auroralab.clbtvusac.com) · [Bản tiếng Anh](https://auroralab.clbtvusac.com/en/)

</div>
