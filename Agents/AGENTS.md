# AGENTS.md — Luật cho AI khi làm việc trên dự án này

> File này dành cho AI agent (Antigravity, Claude Code, Cursor...). **Đọc kỹ trước khi viết bất kỳ dòng code nào.** Mục tiêu: nghiệp vụ chuẩn, ít lỗi vặt, tiết kiệm token, không đi lòng vòng.

## 1. Dự án là gì
CRM + bán hàng + marketing cho ngành **thú y** (cả thú cưng và chăn nuôi), dùng cho cả kênh **online và offline**. Người dùng nội bộ: chủ DN, quản lý/giám sát vùng, sale (>20 người), marketing, kế toán. Về sau có thêm khách hàng đặt qua website.

## 2. Stack — KHÔNG được tự ý đổi
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind + **shadcn/ui**.
- **Backend/DB:** **Supabase** (Postgres + Auth + Storage + RLS). Không dựng server backend riêng.
- **Deploy:** Vercel (auto-deploy khi push lên GitHub).
- **1 repo duy nhất** (monorepo). Không tách nhiều repo.
- Nếu muốn dùng thư viện mới: **hỏi trước**, không tự thêm.

## 3. Quy tắc vàng để tránh lỗi & tiết kiệm token
1. **Mọi thay đổi database = một file migration mới** trong `supabase/migrations/` (đặt tên `0002_*.sql`, `0003_*.sql`...). **Tuyệt đối không sửa migration cũ đã chạy**, không sửa schema bằng tay trên dashboard.
2. **Luôn sinh lại TypeScript types từ DB** sau mỗi migration: `supabase gen types typescript --local > src/lib/supabase/database.types.ts`. Code phải dùng types này, không tự đoán tên cột.
3. **Làm từng tính năng nhỏ, commit thường xuyên.** Sai thì revert git, đừng sửa vòng vo.
4. Khi sửa lỗi: chỉ đọc đúng file liên quan đến lỗi, **không quét cả repo**.
5. Không viết lại thứ đã có. Tìm component/hàm sẵn trong `src/components` và `src/lib` trước.
6. Giao diện tiếng Việt 100%. Tiền tệ VND, ngày dd/MM/yyyy.

## 4. PHÂN QUYỀN — phần dễ sai nhất, đọc kỹ
Đây là chỗ AI hay làm hỏng. Luật bắt buộc:
- **Khóa 2 lớp:** (a) RLS ở Postgres là lớp thật sự bảo vệ dữ liệu; (b) ẩn/hiện nút ở UI chỉ là trải nghiệm. **Không bao giờ chỉ ẩn ở UI rồi coi là đã phân quyền.**
- Mọi bảng phải `enable row level security`. Bảng mới mà quên bật RLS = lỗi nghiêm trọng.
- Dùng các hàm có sẵn trong migration 0001: `is_admin()`, `auth_role()`, `can(module, action)`, `manages_user(uuid)`, `is_assigned_customer(uuid)`. **Không viết lại logic quyền trong JS** — gọi qua RLS.
- Quy tắc dữ liệu đã chốt:
  - Sale **xem được mọi khách**, nhưng chỉ **sửa** khách được gán cho mình (hoặc quản lý cấp trên/admin). **Xóa** khách chỉ admin/manager.
  - **Giá vốn/lợi nhuận**: chỉ admin (bảng `product_costs` RLS riêng).
  - **Công nợ**: mọi vai trò nội bộ xem được.
  - **Chuyển/giao khách**: chỉ admin và manager.
  - **Marketing**: xem toàn bộ khách + chiến dịch, KHÔNG thấy giá vốn/lợi nhuận.
  - Phân quyền theo module qua bảng `role_permissions` (mặc định theo vai trò) + `user_module_overrides` (admin chỉnh riêng từng người).
- Khi thêm bảng nhạy cảm mới: tách cột nhạy cảm sang bảng riêng + RLS riêng (mẫu như `product_costs`).

## 5. Cấu trúc thư mục
```
/                      # gốc repo
├── AGENTS.md
├── docs/              # business-spec, database-schema, roadmap
├── supabase/migrations/   # các file .sql, chạy theo thứ tự
└── src/
    ├── app/           # route theo module: products, customers, orders, ...
    ├── components/    # UI tái sử dụng (shadcn)
    └── lib/supabase/  # client + database.types.ts
```

## 6. Khi gặp lỗi
- Đọc thông báo lỗi cụ thể trước. Tái hiện lỗi nhỏ nhất có thể.
- Lỗi RLS thường là "row-level security policy" → kiểm tra policy + hàm quyền, **không** tắt RLS để "cho chạy".
- Lỗi type → chạy lại `gen types`, đừng ép kiểu `any`.
- Không chắc → hỏi người dùng 1 câu ngắn, đừng đoán rồi làm sai cả loạt.

## 7. Định nghĩa "xong" cho một tính năng
Có migration (nếu đụng DB) + types đã sinh lại + RLS phủ bảng mới + UI ẩn nút theo quyền + test thử với 1 tài khoản sale và 1 admin để chắc quyền đúng.
