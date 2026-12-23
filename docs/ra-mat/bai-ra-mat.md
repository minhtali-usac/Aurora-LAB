# Bản nháp: bài ra mắt chính thức Aurora-LAB

> Viết theo giọng bài giới thiệu AstroSphere: lời kể ngôi thứ nhất, gần gũi, ít emoji, cuối bài mời góp ý.
> Phần giữa hai đường kẻ là nội dung bài, chép thẳng lên Facebook được. Ảnh đính kèm ở cuối tệp; danh mục đầy đủ ở [`danh-muc-anh.md`](danh-muc-anh.md).

---

Một phòng thí nghiệm ảo được mình cùng các thành viên USAC (nhóm dự án STELLAR) thiết kế nhằm phục vụ mục đích giáo dục, giúp những khái niệm về ánh sáng và quang phổ vốn khó hình dung, như electron nhảy giữa các mức năng lượng, vì sao cực quang có nhiều màu, hay làm sao biết một ngôi sao cách hàng nghìn năm ánh sáng được làm từ gì, trở nên trực quan và dễ hiểu hơn. Sau một thời gian phát triển và thử nghiệm, hôm nay tụi mình chính thức ra mắt hệ thống mang tên Aurora-LAB.

Là một sinh viên ngành Hoá, mình hay được hỏi: học Hoá thì liên quan gì tới thiên văn? Thật ra là nhiều hơn mọi người nghĩ. Thử màu ngọn lửa, quang phổ phát xạ, cấu hình electron, các mức năng lượng: những thứ dân Hoá học trên lớp cũng chính là công cụ để các nhà thiên văn "đọc" các vì sao. Khoảng năm 1860, nhà hoá học Robert Bunsen cùng nhà vật lý Gustav Kirchhoff đưa muối vào ngọn lửa, soi qua lăng kính và tìm ra hai nguyên tố mới là caesium và rubidium; cũng bằng cách đó, Kirchhoff chỉ ra trong Mặt Trời có sodium. Helium thậm chí được thấy trong quang phổ Mặt Trời từ năm 1868, gần 30 năm trước khi người ta tách được nó trên Trái Đất.

Với mình, liên ngành Hoá – Thiên văn là đem những gì quen thuộc trong phòng thí nghiệm hoá lên bầu trời: hiểu vì sao oxygen ở tầng cao phát màu xanh lục và đỏ (trạng thái giả bền và dập tắt do va chạm, vốn là kiến thức hoá lý), vì sao phổ sao lạnh có dải phân tử TiO, hay vì sao vạch sodium giúp người ta lần đầu phát hiện khí quyển của một hành tinh ngoài Hệ Mặt Trời (HD 209458 b, cũng là một hành tinh có trong Aurora-LAB). Hoá học cho ta cách đọc, còn vũ trụ là phòng thí nghiệm lớn nhất mà ta không bao giờ bước vào được. Đó cũng là lý do Aurora-LAB bắt đầu từ nguyên tử và ngọn lửa, những thứ rất "Hoá", rồi mới đi dần lên cực quang, các vì sao và thiên hà. Mình mong các bạn học Hoá, Lý hay bất kỳ ngành nào cũng thấy thiên văn không hề xa, và kiến thức của mình hoàn toàn có thể góp phần vào đó.

Ý tưởng xuyên suốt của Aurora-LAB là: mỗi nguyên tố có một "dấu vân tay ánh sáng" riêng, và biết đọc dấu vân tay ấy thì ta đọc được cả vũ trụ. Mọi người có thể tự tay thao tác ngay trên trình duyệt (kéo thanh trượt, bấm chụp phổ, xoay các khung 3D) và trải nghiệm:
- Nguyên tử phát photon: cấp năng lượng cho electron của 10 chất khác nhau và nhìn từng vạch phổ hiện ra, thử bắt đủ 4 vạch Balmer của hydrogen.
- Cực quang: kéo năng lượng của dòng electron để thấy cực quang đổi màu theo độ cao (đỏ ở trên 200 km, xanh lục ở khoảng 120 km, viền tím phía dưới), xem gió Mặt Trời và từ quyển Trái Đất trong không gian 3D, và theo dõi cực quang ngay lúc này bằng số liệu trực tiếp của NOAA.
- Ngọn lửa và kính phân quang: đưa 7 loại muối kim loại vào ngọn lửa rồi nhìn qua kính phân quang, để phân biệt những chất cùng cho lửa đỏ như lithium và strontium.
- Phổ sao: đọc nhiệt độ và chuyển động của 7 loại sao từ O đến M, tự cân khối lượng các hệ sao đôi có thật, và đi săn ngoại hành tinh, trong đó có 51 Pegasi b, phát hiện được trao giải Nobel Vật lý 2019.
- Thiên hà: đo dịch chuyển đỏ của 10 thiên hà thật để tự tìm ra hằng số Hubble, đo đường cong quay để thấy dấu vết của vật chất tối, và xem thiên hà NGC 3198 dựng 3D từ dữ liệu kính thiên văn vô tuyến.
- Đi kèm là phần Hướng dẫn có thao tác mẫu (con trỏ tự bấm, tự kéo để mọi người làm theo), thư viện bài học USACodex, 11 thử thách, phiếu thực hành PDF cho thầy cô, bản tiếng Anh, chạy được trên điện thoại và cả khi không có mạng.

Aurora-LAB được tụi mình tâm huyết xây dựng với mong muốn tạo ra một công cụ hỗ trợ các bạn học sinh, sinh viên, thầy cô và những người yêu thiên văn tiếp cận kiến thức theo cách thực hành: tự làm, tự đo và tự rút ra kết luận. Số liệu trong hệ thống được lấy từ các nguồn khoa học như NIST, NOAA và các bài báo có bình duyệt; chỗ nào mô phỏng phải đơn giản hóa đều có ghi chú ngay trên giao diện.

Dù đã ra mắt chính thức, Aurora-LAB vẫn sẽ tiếp tục được hoàn thiện, nên mình rất mong mọi người ghé vào trải nghiệm và cho tụi mình xin nhận xét: từ giao diện, tính năng cho đến độ chính xác của các thông số. Mọi ý kiến khen chê đều là cơ sở quý báu để team USAC nâng cấp Aurora-LAB tốt hơn nữa!

Trải nghiệm ngay Aurora-LAB tại: https://auroralab.clbtvusac.com/

Dùng thử xong mọi người có thể để lại bình luận ở post này hoặc inbox trực tiếp cho mình những cảm nhận và đề xuất nha. Cảm ơn mọi người rất nhiều!

---

## Ảnh đính kèm (theo thứ tự đăng)

Bài gọn nên 8 ảnh là vừa, mỗi ảnh ứng với một ý trong bài. Ảnh nằm trong [`anh/`](anh/).

| # | Tệp | Ứng với ý |
|---|---|---|
| 1 | `03-cuc-quang-xanh-luc.png` | Ảnh bìa: cực quang xanh lục 557,7 nm ở khoảng 122 km |
| 2 | `07-mat-troi-trai-dat-3d.png` | Gió Mặt Trời và từ quyển trong 3D |
| 3 | `01-nguyen-tu-hydrogen.png` | Nguyên tử phát photon |
| 4 | `11-ngon-lua-strontium.png` | Ngọn lửa strontium qua kính phân quang |
| 5 | `16-san-ngoai-hanh-tinh-51-pegasi.png` | Săn ngoại hành tinh 51 Pegasi b |
| 6 | `20-thien-ha-3d-ngc3198.png` | Thiên hà NGC 3198 dựng 3D |
| 7 | `24-thao-tac-mau.png` | Hướng dẫn có thao tác mẫu |
| 8 | `34-dien-thoai-cuc-quang.png` | Chạy trên điện thoại |

Ảnh thay thế: `17-dinh-luat-hubble.png` (hằng số Hubble), `13-pho-sao-loai-M-doppler.png` (phổ sao), `25-usacodex-bai-hoc.png` (USACodex), `32-phieu-thuc-hanh.png` (phiếu thực hành).
