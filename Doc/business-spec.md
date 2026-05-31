# Đặc tả nghiệp vụ — Vet CRM

Tổng hợp từ 63 câu hỏi khảo sát. Đây là "nguồn sự thật" về nghiệp vụ; AI và người phát triển bám theo file này.

## 1. Bối cảnh
- Lĩnh vực: bán hàng & marketing **thú y**, cả thú cưng (chó/mèo) lẫn chăn nuôi (gia súc/gia cầm).
- Kênh: online + offline. Hiện chưa có hệ thống, bắt đầu từ con số 0, nhập liệu dần.
- Người dùng: chủ DN, quản lý/giám sát vùng, sale (>20 người, có phân cấp), marketing, kế toán; về sau thêm khách hàng (website).
- Ngôn ngữ: tiếng Việt 100%.
- Triển khai: **theo giai đoạn**, MVP trước.

## 2. Hàng hóa
- Quy mô: **hàng nghìn** sản phẩm → bắt buộc tìm kiếm/lọc/phân trang tốt.
- Nhiều nhóm (thuốc, vaccine, thức ăn...), áp dụng cho nhiều loài.
- Lưu **đầy đủ chuyên môn**: hoạt chất/thành phần (rất quan trọng), liều dùng, chỉ định, chống chỉ định, số đăng ký.
- **Tồn kho theo lô + hạn sử dụng**.
- **Nhiều bảng giá** (sỉ/lẻ/online) + **giá riêng theo từng khách**. Dùng **1 kho chung**.
- Theo dõi cả **nhà cung cấp lẫn nhà sản xuất**.
- Mỗi sản phẩm: **nhiều ảnh + tài liệu PDF** đính kèm.
- **Giá vốn/lợi nhuận là dữ liệu nhạy cảm — chỉ admin.**

## 3. Khách hàng
- Loại hình: phòng khám thú y, pet shop, trang trại — cả ba.
- Thông tin đầy đủ + **ghi chú chuyên môn**; mã số thuế cho xuất hóa đơn.
- **Nhiều người liên hệ / 1 khách** (chủ, bác sĩ, kế toán...).
- Phân loại theo **loại hình + vùng + giá trị (VIP/thường)**.
- Lưu **cả lịch sử mua hàng và lịch sử tương tác** (gọi/thăm/nhắn).
- **Công nợ + hạn mức tín dụng**, cần **cảnh báo quá hạn**. Công nợ mọi vai trò xem được.
- **1 khách có thể do nhiều sale cùng chăm** (quan hệ nhiều-nhiều).
- Theo dõi **nguồn khách (lead source)** và **tích điểm/hạng thân thiết**.
- Phân vùng địa lý: **tự định nghĩa vùng riêng của công ty** (phân cấp được).

## 4. Đội sale
- **Có phân cấp**: giám sát vùng → sale.
- Theo dõi **KPI: doanh số + số đơn**.
- **Check-in GPS** khi ghé thăm khách.
- **Hoa hồng tính tự động**, **% khác nhau theo nhóm sản phẩm**.

## 5. Phân quyền (đã chốt — xem chi tiết trong AGENTS.md mục 4)
- **Phân quyền theo module**: ma trận vai trò × module × hành động (`role_permissions`) + admin bật/tắt riêng từng người (`user_module_overrides`).
- Sale **xem mọi khách**; **sửa** chỉ khách của mình; **xóa** chỉ admin/manager.
- Giá vốn/lợi nhuận: chỉ admin. Chuyển khách: admin + manager.
- Marketing: toàn bộ khách + chiến dịch, không thấy lợi nhuận.
- **Khóa 2 lớp: RLS (database) + ẩn nút (UI).**
- **Audit log**: ghi lại ai sửa/xóa gì.
- Dữ liệu khách nhạy cảm → bảo mật chặt chẽ.

## 6. Bán hàng & đơn hàng
- Quy trình: **báo giá → đơn → giao → thu tiền**.
- **Chiết khấu theo từng dòng/đơn**.
- In **hóa đơn + phiếu giao hàng (PDF)**.
- Thanh toán: **tiền mặt, chuyển khoản, công nợ**.
- **Đơn online tự chảy vào hệ thống**.

## 7. Online
- Có cả **website riêng** (do app tạo) lẫn **sàn TMĐT bên ngoài** (Shopee/Lazada...).
- Tài khoản khách: **sale tạo hộ + khách tự đăng ký** (cả hai).
- *Lưu ý kỹ thuật:* tích hợp sàn TMĐT là phần phức tạp → để giai đoạn sau.

## 8. Đối thủ
- Theo dõi: sản phẩm, giá, khuyến mãi, **điểm mạnh/yếu, thị phần**.
- Cập nhật bởi **cả sale (đi thị trường) lẫn marketing/admin**.
- **Cảnh báo khi đối thủ giảm giá / ra sản phẩm mới**.

## 9. Marketing
- **Đa kênh**: Zalo, Facebook, email, web, hội thảo.
- Quản lý chiến dịch: **ngân sách + kết quả**.
- **Không** gửi tin hàng loạt từ app (dùng công cụ ngoài).
- Tích điểm/khách thân thiết; theo dõi nguồn khách.

## 10. Báo cáo
- **Dashboard tổng hợp**: doanh số theo sale / sản phẩm / vùng / thời gian.

## 11. Nền tảng & kỹ thuật
- Dùng cả **web (desktop) và điện thoại** ngang nhau → responsive/PWA.
- Sale cần dùng **offline**: xem + tạo đơn/ghi chú khi mất mạng, **tự đồng bộ khi có mạng** (phần khó nhất, làm giai đoạn sau).
