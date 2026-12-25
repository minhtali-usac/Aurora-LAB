# Thông báo về thành phần bên thứ ba · Third-party notices

Aurora-LAB dùng dữ liệu, thư viện và hình ảnh của các nguồn dưới đây. Các thành phần này giữ nguyên giấy phép gốc; thông báo bản quyền trong `LICENSE` không áp dụng cho chúng.

*Aurora-LAB uses the data, libraries and images listed below. They keep their original licenses; the copyright notice in `LICENSE` does not apply to them.*

## Thư viện · Libraries

| Thành phần · Component | Dùng ở đâu · Used for | Giấy phép · License |
|---|---|---|
| [Three.js](https://threejs.org/) r160 | Sóng điện từ 3D, khung Mặt Trời – Trái Đất 3D, linh vật 3D · 3D views and mascot | MIT |
| [KaTeX](https://katex.org/) 0.16 | Hiển thị công thức · Equation rendering | MIT |
| Ảnh bề mặt Trái Đất `earth_atmos_2048.jpg` trong bộ ví dụ của three.js · Earth texture from the three.js examples | Trái Đất trong các mô phỏng · The Earth in the simulations | Theo kho three.js (MIT) · As distributed in the three.js repository (MIT) |
| [Be Vietnam Pro](https://fonts.google.com/specimen/Be+Vietnam+Pro), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) qua Google Fonts | Phông chữ · Typography | SIL Open Font License 1.1 |

Các thư viện và phông chữ được tải từ CDN (cdn.jsdelivr.net, fonts.googleapis.com), không được sao chép vào kho mã này.
*Libraries and fonts are loaded from CDNs and are not redistributed in this repository.*

## Ảnh minh họa · Images (Wikimedia Commons)

Hiển thị trong thẻ “Quang phổ phát xạ dùng để làm gì?” của USACodex, tải trực tiếp từ Wikimedia Commons.
*Shown in the USACodex “What is emission spectroscopy used for?” cards, loaded directly from Wikimedia Commons.*

| Ảnh · File | Tác giả · Author | Giấy phép · License |
|---|---|---|
| [Fraunhofer lines.svg](https://commons.wikimedia.org/wiki/File:Fraunhofer_lines.svg) | phái sinh từ ảnh của nl:Gebruiker:MaureenV · derived from work by nl:Gebruiker:MaureenV | Public domain |
| [Fireworks 2.jpg](https://commons.wikimedia.org/wiki/File:Fireworks_2.jpg) | lorenzolollo | CC BY-SA 3.0 |
| [Flametest--Na.swn.jpg](https://commons.wikimedia.org/wiki/File:Flametest--Na.swn.jpg) | Søren Wedel Nielsen | CC BY-SA 3.0 |
| [Flametest--Cu.swn.jpg](https://commons.wikimedia.org/wiki/File:Flametest--Cu.swn.jpg) | Søren Wedel Nielsen | CC BY-SA 3.0 |
| [LPS Lamp 35W running.jpg](https://commons.wikimedia.org/wiki/File:LPS_Lamp_35W_running.jpg) | Proton02 | Public domain |

## Ảnh thiên hà · Galaxy images (Legacy Surveys, SDSS)

Mười ảnh trong `assets/img/gal/` (chế độ *Định luật Hubble*), mỗi ảnh 512 × 512 điểm ảnh, cắt bằng dịch vụ [jpeg-cutout của Legacy Surveys](https://www.legacysurvey.org/viewer); phía bắc ở trên, phía đông bên trái. Tọa độ tâm ảnh lấy từ [NED](https://ned.ipac.caltech.edu/). Nguồn được ghi ngay trên ảnh trong ứng dụng và có liên kết trong bảng điều khiển.
*Ten images in `assets/img/gal/` (the Hubble's-law mode), 512 × 512 pixels each, cut with the Legacy Surveys jpeg-cutout service; north up, east left. Centre coordinates from NED. The credit is shown on the image in the app and linked from the control panel.*

| Tệp · File | Nội dung · Shows | Tâm RA, Dec (J2000, độ · deg) | Dữ liệu · Layer | ″/điểm ảnh · ″/px |
|---|---|---|---|---|
| `m81.jpg` | M81 | 148.88822, +69.06529 | SDSS | 4,2 |
| `m100.jpg` | M100 | 185.72859, +15.82164 | Legacy Surveys DR9 | 1,4 |
| `n1365.jpg` | NGC 1365 | 53.40170, −36.14019 | Legacy Surveys DR10 | 1,9 |
| `uma.jpg` | M109 (NGC 3992), nhóm Đại Hùng · Ursa Major group | 179.39985, +53.37471 | SDSS | 1,4 |
| `hydra.jpg` | Trung tâm cụm Hydra · Hydra Cluster core | 159.16000, −27.52200 | Legacy Surveys DR10 | 1,4 |
| `coma.jpg` | Trung tâm cụm Coma · Coma Cluster core | 194.96600, +27.96800 | Legacy Surveys DR9 | 2,3 |
| `a2634.jpg` | Abell 2634 (NGC 7720) | 354.62243, +27.03146 | Legacy Surveys DR9 | 1,4 |
| `sn90af.jpg` | Vị trí SN 1990af · SN 1990af field | 323.74752, −62.73709 | Legacy Surveys DR10 | 0,35 |
| `sn92ae.jpg` | Vị trí SN 1992ae · SN 1992ae field | 322.07476, −61.55038 | Legacy Surveys DR10 | 0,35 |
| `sn92aq.jpg` | Vị trí SN 1992aq · SN 1992aq field | 346.14726, −37.34532 | Legacy Surveys DR10 | 0,45 |

- Lớp Legacy Surveys · Legacy Surveys layers: **Legacy Surveys / D. Lang (Perimeter Institute)**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ([legacysurvey.org/acknowledgment](https://www.legacysurvey.org/acknowledgment/)).
- Lớp SDSS · SDSS layer: **Sloan Digital Sky Survey**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ([sdss.org image use policy](https://www.sdss.org/collaboration/image-use-policy/)); ảnh được dựng bởi Legacy Surveys / D. Lang (Perimeter Institute) · rendered by the Legacy Surveys viewer.

## Bản đồ thiên hà 3D · 3D galaxy maps (THINGS, SDSS, Legacy Surveys)

Các tệp trong `assets/img/rot/` (chế độ *Đường cong quay*) do `tools/build-rot-maps.py` dựng lại: chiếu ảnh nghiêng về mặt đĩa, bỏ bớt sao nền của Ngân Hà, nén thang độ sáng.
*The files in `assets/img/rot/` (the rotation-curve mode) are derived by `tools/build-rot-maps.py`: deprojected to face-on, foreground stars suppressed, brightness compressed.*

- `*-hi.jpg` (NGC 3198, NGC 2403, DDO 154): bản đồ moment 0 và moment 1 của vạch 21 cm · 21 cm moment 0 and moment 1 maps. This work made use of THINGS, "The HI Nearby Galaxy Survey" (Walter et al. 2008), doi:10.1088/0004-6256/136/6/2563 ([dữ liệu · data](https://www2.mpia-hd.mpg.de/THINGS/Data.html)).
- `n3198-star.jpg`, `n2403-star.jpg`, `d154-star.jpg`: **Sloan Digital Sky Survey**, dựng ảnh · rendered by Legacy Surveys / D. Lang (Perimeter Institute), CC BY 4.0.
- `n6503-star.jpg`: **Legacy Surveys / D. Lang (Perimeter Institute)**, DR9, CC BY 4.0; màu tô lại và làm đối xứng · re-tinted and symmetrised.

## Dữ liệu trực tiếp · Live data (NOAA SWPC)

Chế độ *Cực quang ngay lúc này* tải dữ liệu JSON công khai từ services.swpc.noaa.gov (OVATION, chỉ số Kp, gió Mặt Trời). Sản phẩm của cơ quan liên bang Hoa Kỳ, thuộc phạm vi công cộng; NOAA không bảo trợ dự án này.
*The Aurora-right-now mode loads public JSON data from services.swpc.noaa.gov. Works of the US federal government, in the public domain; NOAA does not endorse this project.*

## Dữ liệu khoa học · Scientific data

Số liệu khoa học là dữ kiện công khai; Aurora-LAB trích dẫn nguồn như sau. Danh sách đầy đủ có trong mục *USACodex → Ứng dụng & tài liệu tham khảo* (`assets/js/data.js`).
*Scientific values are public facts; Aurora-LAB cites them as follows. The full list is in USACodex → References (`assets/js/data.js`).*

- Kramida, A., Ralchenko, Yu., Reader, J., & NIST ASD Team (2024). *NIST Atomic Spectra Database* (ver. 5.12). National Institute of Standards and Technology. doi:10.18434/T4W30F. Bước sóng, mức năng lượng, thời gian sống · Wavelengths, energy levels, lifetimes.
- Sansonetti, J. E., & Martin, W. C. (2005). Handbook of Basic Atomic Spectroscopic Data. *Journal of Physical and Chemical Reference Data, 34*(4), 1559–2259. doi:10.1063/1.1800011. Dữ liệu 99 nguyên tố trong `assets/data/elements.js` · Data for the 99 elements in `assets/data/elements.js`.
- Tiesinga, E., Mohr, P. J., Newell, D. B., & Taylor, B. N. (2021). CODATA recommended values of the fundamental physical constants: 2018. *Reviews of Modern Physics*, 93, 025010. doi:10.1103/RevModPhys.93.025010.
- Gaydon, A. G. (1974). *The Spectroscopy of Flames* (2nd ed.). Chapman and Hall. doi:10.1007/978-94-009-5720-6. Dải phân tử trong ngọn lửa · Molecular flame bands.
- Lofthus, A., & Krupenie, P. H. (1977). The spectrum of molecular nitrogen. *J. Phys. Chem. Ref. Data*, 6, 113–307. doi:10.1063/1.555546.
- Slanger, T. G., & Copeland, R. A. (2003). Energetic oxygen in the upper atmosphere and the laboratory. *Chemical Reviews*, 103, 4731–4766. doi:10.1021/cr0205311.
- Solomon, S. C., Hays, P. B., & Abreu, V. J. (1988). The auroral 6300 Å emission: Observations and modeling. *J. Geophys. Res.*, 93(A9), 9867–9882. doi:10.1029/JA093iA09p09867.
- Fang, X., et al. (2010). Parameterization of monoenergetic electron impact ionization. *Geophys. Res. Lett.*, 37, L22106. doi:10.1029/2010GL045406.
- Lelli, F., McGaugh, S. S., & Schombert, J. M. (2016). SPARC: Mass models for 175 disk galaxies. *The Astronomical Journal*, 152, 157. doi:10.3847/0004-6256/152/6/157. Đường cong quay · Rotation curves.
- Newell, P. T., et al. (2014). OVATION Prime-2013. *Space Weather*, 12, 368–379. doi:10.1002/2014SW001056.
- NOAA Space Weather Prediction Center: *Aurora*; *Planetary K-index* (swpc.noaa.gov).
- OpenStax: *University Physics, Volume 3*; *Chemistry 2e*; *Astronomy 2e* (CC BY 4.0, openstax.org) — dùng làm tài liệu tham khảo, không sao chép nội dung · cited as references, no text reproduced.
