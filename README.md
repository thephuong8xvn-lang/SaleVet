# Vet CRM

CRM + bán hàng + marketing cho ngành **thú y** (thú cưng & chăn nuôi), kênh online lẫn offline.

> **Trước khi code, đọc [Agents/AGENTS.md](Agents/AGENTS.md)** (luật dự án, phân quyền 2 lớp RLS, quy tắc migration). Nghiệp vụ: [Doc/business-spec.md](Doc/business-spec.md). Sơ đồ DB: [Supabase/database-schema.md](Supabase/database-schema.md). Lộ trình: [roadmap.md](roadmap.md).

## Stack
- **Frontend:** Next.js 16 (App Router) + TypeScript + Tailwind v4 + shadcn/ui
- **Backend/DB:** Supabase (Postgres + Auth + Storage + RLS)
- **Deploy:** Vercel (auto-deploy khi push GitHub)

> Next.js 16 đổi tên *Middleware* → **Proxy** (`src/proxy.ts`); `cookies()` là **async**.

## Cấu trúc
```
src/
├── app/
│   ├── login/            # đăng nhập (server action + form)
│   └── (app)/            # khu vực nội bộ (có proxy bảo vệ)
│       ├── layout.tsx    # shell: sidebar lọc theo quyền + user menu
│       ├── page.tsx      # tổng quan
│       └── <module>/     # products, customers, orders, reports, ...
├── components/           # UI tái sử dụng (shadcn ở components/ui)
├── lib/
│   ├── supabase/         # client.ts, server.ts, proxy.ts, database.types.ts
│   ├── auth.ts           # getSession / requireSession
│   ├── permissions.ts    # ma trận quyền cho UI (khớp hàm SQL can())
│   └── nav.ts            # cấu hình điều hướng
└── proxy.ts              # Next 16 Proxy: refresh session + chặn route
Supabase/
├── config.toml           # cấu hình Supabase CLI
└── migrations/           # 0001_init.sql ... (KHÔNG sửa file đã chạy)
```

## Cài đặt Phase 0 (làm 1 lần)

1. **Cài deps**
   ```bash
   npm install
   ```

2. **Tạo project Supabase** (supabase.com) rồi điền `.env.local`
   (xem `.env.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. **Chạy migration** lên database:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push        # đẩy Supabase/migrations/ lên cloud
   ```
   (Hoặc dán nội dung `Supabase/migrations/0001_init.sql` vào SQL Editor.)

4. **Sinh lại TypeScript types từ DB thật** (thay file viết tay tạm):
   ```bash
   npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
   ```

5. **Tạo tài khoản admin đầu tiên**: tạo user trong Supabase Auth, rồi trong
   SQL Editor:
   ```sql
   insert into public.profiles (id, full_name, role)
   values ('<auth-user-uuid>', 'Quản trị viên', 'admin')
   on conflict (id) do update set role = 'admin';
   ```

6. **Chạy dev**
   ```bash
   npm run dev
   ```
   Mở http://localhost:3000 → sẽ chuyển tới `/login`.

## Kiểm thử phân quyền (bài test nền tảng)
Tạo thêm 1 user `role='sales'` và xác nhận:
- Sale **không** thấy giá vốn (`product_costs` chỉ admin).
- Sale **không** xóa được khách (chỉ admin/manager).
- Nút trên UI ẩn theo quyền **và** RLS chặn ở database (khóa 2 lớp).

## Scripts
| Lệnh | Tác dụng |
|------|----------|
| `npm run dev` | Chạy dev server |
| `npm run build` | Build production |
| `npm run lint` | ESLint |
