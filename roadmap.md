# Lộ trình phát triển — Vet CRM

Triển khai theo giai đoạn (đã chốt). Mỗi giai đoạn nên chạy được, deploy được, rồi mới sang giai đoạn sau. Đừng làm tất cả cùng lúc — đó là cách tiết kiệm token và tránh đống lỗi chồng chéo.

## Phase 0 — Nền móng (1 lần, làm trước tất cả)
- Tạo 1 repo trên GitHub, kết nối Vercel (auto-deploy).
- Khởi tạo Next.js + TypeScript + Tailwind + shadcn/ui.
- Tạo project Supabase, chạy `supabase/migrations/0001_init.sql`.
- Sinh types: `supabase gen types typescript --local > src/lib/supabase/database.types.ts`.
- Đăng nhập Supabase Auth; tạo 1 tài khoản admin đầu tiên (set `role='admin'` trong `profiles`).
- **Kiểm thử quyền ngay:** tạo thêm 1 tài khoản sale, xác nhận sale không xem được giá vốn, không xóa được khách. Đây là bài test nền tảng.

## Phase 1 — MVP: Sản phẩm · Khách hàng · Đơn hàng (ưu tiên cao nhất)
Đúng 3 module bạn chọn làm đầu tiên. Schema đã sẵn trong 0001.
- **Sản phẩm:** danh sách có tìm kiếm/lọc/phân trang (vì hàng nghìn SP), trang chi tiết (hoạt chất, liều, chỉ định...), upload nhiều ảnh + PDF (Supabase Storage), quản lý lô + HSD, nhiều bảng giá + giá riêng theo khách. Giá vốn chỉ admin thấy.
- **Khách hàng:** CRUD, nhiều người liên hệ, gán sale (n-n), lịch sử tương tác + check-in GPS, công nợ + cảnh báo quá hạn, nguồn khách, hạng/điểm.
- **Đơn hàng:** báo giá → đơn → giao → thu tiền; chiết khấu theo dòng/đơn; xuất PDF hóa đơn + phiếu giao; thanh toán tiền mặt/CK/công nợ.
- **Phân quyền UI:** ẩn/hiện nút theo `can()`; RLS đã lo phần dữ liệu.
- **Dashboard cơ bản:** doanh số theo sale/sản phẩm/thời gian.

## Phase 2 — Đội sale nâng cao + Đối thủ + Marketing
- Migration mới cho: `sales_targets` (KPI), `commission_rules` + tính hoa hồng tự động (% theo nhóm SP), `competitors` + cảnh báo biến động, `campaigns` (ngân sách + kết quả), `loyalty_tiers`.
- Dashboard mở rộng: theo vùng, KPI vs thực đạt, hiệu quả chiến dịch.

## Phase 3 — Online & Offline (phức tạp, làm sau cùng)
- **Website đặt hàng:** vai trò `customer`, đăng ký/đăng nhập, giỏ hàng, đơn web tự vào hệ thống.
- **Tích hợp sàn TMĐT** (Shopee/Lazada...): đồng bộ đơn — phần tốn công nhất, cân nhắc dùng dịch vụ trung gian.
- **Offline-first cho sale:** xem + tạo đơn/ghi chú khi mất mạng, đồng bộ khi có mạng. Đây là hạng mục kỹ thuật khó nhất toàn dự án — chỉ làm khi 3 module lõi đã ổn định.

## Nguyên tắc xuyên suốt
1. Mỗi thay đổi DB = 1 migration mới, sinh lại types ngay.
2. Mỗi tính năng xong là commit + để Vercel tạo preview, kiểm thử với cả tài khoản sale và admin.
3. Không nhảy cóc sang Phase sau khi Phase trước chưa chạy ổn.
