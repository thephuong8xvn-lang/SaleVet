# HƯỚNG DẪN — dán đầu mỗi yêu cầu (Vet CRM)

> Đọc xong khối này rồi mới làm. Mục tiêu: vào việc đúng hướng, **không quét cả repo**, không đoán, tiết kiệm token.

## 1. Đọc gì trước khi làm (theo NHU CẦU, đừng đọc hết)
- **Luật bắt buộc:** `Agents/AGENTS.md` — stack, phân quyền 2 lớp RLS, quy tắc migration. **Luôn theo file này.**
- **Nghiệp vụ:** `Doc/business-spec.md` — chỉ mở phần liên quan tính năng đang làm.
- **Database:** `Supabase/migrations/0001_init.sql` (schema thật) + `Supabase/database-schema.md` (sơ đồ). Cần tên cột → tra `src/lib/supabase/database.types.ts`, **không tự đoán**.
- **Lộ trình:** `roadmap.md` — làm theo Phase, không nhảy cóc.

## 2. Trạng thái hiện tại
- **Phase 0 (nền móng): XONG.** Đã có Next.js 16 + TS + Tailwind v4 + shadcn/ui + Supabase client + phân quyền + đăng nhập + shell theo quyền. Build & lint sạch.
- **Đang vào Phase 1 (MVP):** Sản phẩm · Khách hàng · Đơn hàng. Hiện 3 module này mới là khung (`ModulePlaceholder`).
- Còn chờ người dùng: tạo project Supabase thật, điền `.env.local`, `db push`, sinh lại types, tạo admin (xem `README.md`).

## 3. Stack — KHÔNG đổi
Next.js 16 App Router · TypeScript · Tailwind v4 · **shadcn/ui** · **Supabase** (Postgres+Auth+Storage+RLS) · deploy Vercel · **1 repo**. Muốn thêm thư viện → **hỏi trước**.

### Lưu ý Next.js 16 (khác bản cũ — hay sai)
- Middleware đổi tên thành **Proxy**: dùng `src/proxy.ts` (đã có), không tạo `middleware.ts`.
- `cookies()`, `searchParams`, `params` là **async** → phải `await`.
- Client/Server Supabase đã có sẵn ở `src/lib/supabase/` — **tái dùng**, đừng tạo mới.

## 4. Vị trí code (tái dùng, đừng viết lại)
```
src/lib/supabase/   client.ts | server.ts | proxy.ts | database.types.ts
src/lib/            auth.ts (getSession/requireSession) · permissions.ts (can()) · nav.ts
src/app/(app)/      khu vực nội bộ (proxy bảo vệ) — thêm module mới ở đây
src/components/ui/  shadcn — thêm component: npx shadcn@latest add <tên>
Supabase/migrations/  mỗi thay đổi DB = 1 file 0002_*.sql mới
```

## 5. Quy tắc vàng (vi phạm = phải sửa lại)
1. **Đổi DB = migration mới** (`0002_*.sql`...), KHÔNG sửa file đã chạy, KHÔNG sửa tay trên dashboard. Sau đó **sinh lại types** ngay.
2. **Bảng mới phải bật RLS** + viết policy qua các hàm sẵn có: `is_admin()`, `auth_role()`, `can(module,action)`, `manages_user()`, `is_assigned_customer()`. **Không viết lại logic quyền trong JS.**
3. **Khóa 2 lớp:** RLS (database) là lớp thật; ẩn nút UI qua `can()` chỉ là trải nghiệm. Không bao giờ chỉ ẩn UI rồi coi là đã phân quyền.
4. Giá vốn/lợi nhuận: **chỉ admin** (`product_costs`). Cột nhạy cảm mới → tách bảng riêng + RLS riêng.
5. Sale xem mọi khách, **sửa** chỉ khách của mình, **xóa** chỉ admin/manager. Chuyển khách: admin/manager.
6. UI **tiếng Việt 100%**, tiền **VND**, ngày **dd/MM/yyyy**.
7. Làm **từng tính năng nhỏ**, commit thường xuyên. Sai thì revert, đừng sửa vòng vo.
8. Lỗi: đọc đúng file liên quan, **không quét cả repo**. Lỗi RLS → sửa policy, **không tắt RLS**. Lỗi type → chạy lại `gen types`, không ép `any`. Không chắc → **hỏi 1 câu ngắn**.

## 6. "Xong" một tính năng nghĩa là
Có migration (nếu đụng DB) + đã sinh lại types + RLS phủ bảng mới + UI ẩn nút theo `can()` + thử với **1 tài khoản sale và 1 admin** để chắc quyền đúng.

---
**YÊU CẦU CỦA TÔI:**
<!-- viết yêu cầu cụ thể bên dưới dòng này -->
