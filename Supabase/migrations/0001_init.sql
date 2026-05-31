-- =============================================================
-- VET CRM — Migration 0001: Khởi tạo MVP (Sản phẩm · Khách hàng · Đơn hàng)
-- Stack: Supabase (Postgres). Bao gồm hệ thống phân quyền + RLS 2 lớp.
-- Quy ước: snake_case, mọi bảng có RLS bật. KHÔNG sửa file này sau khi
-- đã chạy — thay đổi về sau tạo migration mới (0002_*, 0003_*...).
-- =============================================================

-- ----- EXTENSIONS -----
create extension if not exists "pgcrypto";   -- gen_random_uuid()

-- =============================================================
-- 1) TỔ CHỨC & PHÂN QUYỀN
-- =============================================================

-- Vùng địa lý tự định nghĩa của công ty (phân cấp được)
create table public.regions (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  parent_id   uuid references public.regions(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Hồ sơ nhân sự, ánh xạ 1-1 với auth.users của Supabase
-- role là vai trò NỀN; quyền chi tiết nằm ở ma trận role_permissions.
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  role        text not null default 'sales'
              check (role in ('admin','manager','sales','marketing','accountant','customer')),
  region_id   uuid references public.regions(id) on delete set null,
  manager_id  uuid references public.profiles(id) on delete set null,
  phone       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
create index idx_profiles_manager on public.profiles(manager_id);
create index idx_profiles_region  on public.profiles(region_id);

-- Danh mục module của hệ thống (để phân quyền theo module)
create table public.modules (
  key   text primary key,
  name  text not null,
  sort  int  not null default 0
);

-- Ma trận quyền MẶC ĐỊNH theo vai trò: vai trò × module × hành động
create table public.role_permissions (
  role         text not null,
  module_key   text not null references public.modules(key) on delete cascade,
  can_view     boolean not null default false,
  can_create   boolean not null default false,
  can_edit     boolean not null default false,
  can_delete   boolean not null default false,
  primary key (role, module_key)
);

-- Ghi đè quyền theo TỪNG NGƯỜI (admin bật/tắt module cho cá nhân)
create table public.user_module_overrides (
  user_id      uuid not null references public.profiles(id) on delete cascade,
  module_key   text not null references public.modules(key) on delete cascade,
  can_view     boolean,
  can_create   boolean,
  can_edit     boolean,
  can_delete   boolean,
  primary key (user_id, module_key)
);

-- =============================================================
-- 2) HÀM HỖ TRỢ PHÂN QUYỀN (dùng trong mọi policy RLS)
-- =============================================================

create or replace function public.auth_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

-- current user có quản lý 'target' không (theo chuỗi manager_id, đệ quy)
create or replace function public.manages_user(target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  with recursive chain as (
    select id, manager_id from public.profiles where id = target
    union all
    select p.id, p.manager_id
    from public.profiles p
    join chain c on p.id = c.manager_id
  )
  select exists (select 1 from chain where manager_id = auth.uid());
$$;

-- Kiểm tra quyền: override theo người -> mặc định theo vai trò -> false
create or replace function public.can(p_module text, p_action text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  v_role text;
  v_val  boolean;
begin
  select role into v_role from public.profiles where id = auth.uid();
  if v_role is null then return false; end if;
  if v_role = 'admin' then return true; end if;

  select case p_action
           when 'view'   then can_view
           when 'create' then can_create
           when 'edit'   then can_edit
           when 'delete' then can_delete
         end
    into v_val
  from public.user_module_overrides
  where user_id = auth.uid() and module_key = p_module;
  if v_val is not null then return v_val; end if;

  select case p_action
           when 'view'   then can_view
           when 'create' then can_create
           when 'edit'   then can_edit
           when 'delete' then can_delete
         end
    into v_val
  from public.role_permissions
  where role = v_role and module_key = p_module;

  return coalesce(v_val, false);
end;
$$;

-- =============================================================
-- 3) NHÀ SẢN XUẤT · NHÀ CUNG CẤP · DANH MỤC SẢN PHẨM
-- =============================================================

create table public.manufacturers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  country     text,
  created_at  timestamptz not null default now()
);

create table public.suppliers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  contact     text,
  phone       text,
  email       text,
  created_at  timestamptz not null default now()
);

create table public.product_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  parent_id   uuid references public.product_categories(id) on delete set null
);

-- =============================================================
-- 4) SẢN PHẨM (hàng nghìn -> cần index tìm kiếm)
-- =============================================================

create table public.products (
  id                 uuid primary key default gen_random_uuid(),
  sku                text unique not null,
  name               text not null,
  category_id        uuid references public.product_categories(id) on delete set null,
  manufacturer_id    uuid references public.manufacturers(id) on delete set null,
  active_ingredients text,                 -- hoạt chất / thành phần (quan trọng)
  indications        text,                 -- chỉ định
  contraindications  text,                 -- chống chỉ định
  dosage             text,                 -- liều dùng
  species            text[] not null default '{}',  -- chó, mèo, heo, gà...
  unit               text not null default 'cái',
  registration_no    text,                 -- số đăng ký lưu hành
  description        text,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now()
);
create index idx_products_name on public.products using gin (to_tsvector('simple', name));
create index idx_products_sku  on public.products(sku);
create index idx_products_cat  on public.products(category_id);

-- GIÁ VỐN tách riêng — NHẠY CẢM, chỉ admin đọc (RLS riêng)
create table public.product_costs (
  product_id  uuid primary key references public.products(id) on delete cascade,
  cost_price  numeric(14,2) not null default 0,
  updated_at  timestamptz not null default now()
);

create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  url         text not null,
  is_primary  boolean not null default false,
  sort        int not null default 0
);
create index idx_product_images_product on public.product_images(product_id);

create table public.product_documents (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  name        text not null,
  url         text not null
);

create table public.product_suppliers (
  product_id  uuid not null references public.products(id) on delete cascade,
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  primary key (product_id, supplier_id)
);

-- Tồn kho theo lô + hạn dùng (1 kho chung cho online & offline)
create table public.inventory_lots (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products(id) on delete cascade,
  lot_number    text not null,
  expiry_date   date,
  quantity      numeric(14,2) not null default 0,
  received_at   timestamptz not null default now()
);
create index idx_lots_product on public.inventory_lots(product_id);
create index idx_lots_expiry  on public.inventory_lots(expiry_date);

-- Bảng giá: nhiều mức (sỉ/lẻ/online...) dùng chung 1 kho
create table public.price_lists (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  kind        text not null default 'retail'
              check (kind in ('wholesale','retail','online','custom')),
  is_active   boolean not null default true
);

create table public.price_list_items (
  price_list_id uuid not null references public.price_lists(id) on delete cascade,
  product_id    uuid not null references public.products(id) on delete cascade,
  price         numeric(14,2) not null default 0,
  primary key (price_list_id, product_id)
);

-- =============================================================
-- 5) KHÁCH HÀNG
-- =============================================================

create table public.customers (
  id                 uuid primary key default gen_random_uuid(),
  code               text unique not null,
  name               text not null,
  type               text not null default 'clinic'
                     check (type in ('clinic','petshop','farm','other')),
  region_id          uuid references public.regions(id) on delete set null,
  tier               text not null default 'normal'
                     check (tier in ('vip','normal','potential')),
  address            text,
  tax_code           text,
  lead_source        text,                  -- nguồn khách
  loyalty_points     int not null default 0,
  credit_limit       numeric(14,2) not null default 0,
  debt_amount        numeric(14,2) not null default 0,  -- công nợ hiện tại
  notes              text,
  professional_notes text,                  -- ghi chú chuyên môn
  is_active          boolean not null default true,
  created_by         uuid references public.profiles(id) on delete set null,
  created_at         timestamptz not null default now()
);
create index idx_customers_region on public.customers(region_id);
create index idx_customers_type   on public.customers(type);
create index idx_customers_name   on public.customers using gin (to_tsvector('simple', name));

-- Một khách có nhiều người liên hệ
create table public.customer_contacts (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  name        text not null,
  position    text,                          -- chủ, bác sĩ, kế toán...
  phone       text,
  email       text,
  is_primary  boolean not null default false
);
create index idx_contacts_customer on public.customer_contacts(customer_id);

-- Gán khách <-> sale (nhiều-nhiều: 1 khách nhiều sale cùng chăm)
create table public.customer_assignments (
  customer_id uuid not null references public.customers(id) on delete cascade,
  sales_id    uuid not null references public.profiles(id) on delete cascade,
  is_primary  boolean not null default false,
  assigned_by uuid references public.profiles(id) on delete set null,
  assigned_at timestamptz not null default now(),
  primary key (customer_id, sales_id)
);
create index idx_assign_sales on public.customer_assignments(sales_id);

-- current user có được gán cho khách này không
create or replace function public.is_assigned_customer(p_customer uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.customer_assignments
    where customer_id = p_customer and sales_id = auth.uid()
  );
$$;

-- Lịch sử tương tác (gọi / thăm / nhắn) + check-in GPS
create table public.customer_activities (
  id           uuid primary key default gen_random_uuid(),
  customer_id  uuid not null references public.customers(id) on delete cascade,
  sales_id     uuid not null references public.profiles(id) on delete set null,
  type         text not null default 'visit'
               check (type in ('call','visit','message','other')),
  note         text,
  checkin_lat  double precision,
  checkin_lng  double precision,
  occurred_at  timestamptz not null default now()
);
create index idx_activities_customer on public.customer_activities(customer_id);

-- Giá riêng theo từng khách (ưu tiên cao nhất khi tạo đơn)
create table public.customer_prices (
  customer_id uuid not null references public.customers(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete cascade,
  price       numeric(14,2) not null,
  primary key (customer_id, product_id)
);

-- =============================================================
-- 6) BÁO GIÁ · ĐƠN HÀNG · THANH TOÁN
-- =============================================================

create table public.quotes (
  id           uuid primary key default gen_random_uuid(),
  code         text unique not null,
  customer_id  uuid not null references public.customers(id) on delete restrict,
  sales_id     uuid references public.profiles(id) on delete set null,
  status       text not null default 'draft'
               check (status in ('draft','sent','accepted','rejected','expired')),
  subtotal     numeric(14,2) not null default 0,
  discount     numeric(14,2) not null default 0,
  total        numeric(14,2) not null default 0,
  valid_until  date,
  created_at   timestamptz not null default now()
);

create table public.quote_items (
  id          uuid primary key default gen_random_uuid(),
  quote_id    uuid not null references public.quotes(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete restrict,
  qty         numeric(14,2) not null default 1,
  unit_price  numeric(14,2) not null default 0,
  discount    numeric(14,2) not null default 0,
  line_total  numeric(14,2) not null default 0
);

create table public.orders (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,
  customer_id    uuid not null references public.customers(id) on delete restrict,
  sales_id       uuid references public.profiles(id) on delete set null,
  quote_id       uuid references public.quotes(id) on delete set null,
  channel        text not null default 'offline'
                 check (channel in ('offline','web','marketplace')),
  price_list_id  uuid references public.price_lists(id) on delete set null,
  status         text not null default 'draft'
                 check (status in ('draft','confirmed','delivering','delivered','paid','cancelled')),
  subtotal       numeric(14,2) not null default 0,
  discount       numeric(14,2) not null default 0,
  total          numeric(14,2) not null default 0,
  payment_method text check (payment_method in ('cash','transfer','debt')),
  payment_status text not null default 'unpaid'
                 check (payment_status in ('unpaid','partial','paid')),
  created_at     timestamptz not null default now()
);
create index idx_orders_customer on public.orders(customer_id);
create index idx_orders_sales    on public.orders(sales_id);
create index idx_orders_status   on public.orders(status);

create table public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid not null references public.products(id) on delete restrict,
  lot_id      uuid references public.inventory_lots(id) on delete set null,
  qty         numeric(14,2) not null default 1,
  unit_price  numeric(14,2) not null default 0,
  discount    numeric(14,2) not null default 0,
  line_total  numeric(14,2) not null default 0
);
create index idx_order_items_order on public.order_items(order_id);

create table public.payments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  amount      numeric(14,2) not null,
  method      text not null check (method in ('cash','transfer','debt')),
  paid_at     timestamptz not null default now()
);

-- =============================================================
-- 7) NHẬT KÝ THAO TÁC (audit log)
-- =============================================================

create table public.audit_logs (
  id          bigserial primary key,
  user_id     uuid,
  table_name  text not null,
  record_id   text,
  action      text not null,        -- INSERT / UPDATE / DELETE
  old_data    jsonb,
  new_data    jsonb,
  at          timestamptz not null default now()
);
create index idx_audit_table on public.audit_logs(table_name);

create or replace function public.fn_audit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.audit_logs(user_id, table_name, record_id, action, old_data, new_data)
  values (
    auth.uid(),
    tg_table_name,
    coalesce((to_jsonb(new)->>'id'), (to_jsonb(old)->>'id')),
    tg_op,
    case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

create trigger trg_audit_customers
  after insert or update or delete on public.customers
  for each row execute function public.fn_audit();
create trigger trg_audit_orders
  after insert or update or delete on public.orders
  for each row execute function public.fn_audit();
create trigger trg_audit_products
  after insert or update or delete on public.products
  for each row execute function public.fn_audit();

-- =============================================================
-- 8) BẬT RLS TRÊN MỌI BẢNG
-- =============================================================
alter table public.regions               enable row level security;
alter table public.profiles               enable row level security;
alter table public.modules                enable row level security;
alter table public.role_permissions       enable row level security;
alter table public.user_module_overrides  enable row level security;
alter table public.manufacturers          enable row level security;
alter table public.suppliers              enable row level security;
alter table public.product_categories     enable row level security;
alter table public.products               enable row level security;
alter table public.product_costs          enable row level security;
alter table public.product_images         enable row level security;
alter table public.product_documents      enable row level security;
alter table public.product_suppliers      enable row level security;
alter table public.inventory_lots         enable row level security;
alter table public.price_lists            enable row level security;
alter table public.price_list_items       enable row level security;
alter table public.customers              enable row level security;
alter table public.customer_contacts      enable row level security;
alter table public.customer_assignments   enable row level security;
alter table public.customer_activities    enable row level security;
alter table public.customer_prices        enable row level security;
alter table public.quotes                 enable row level security;
alter table public.quote_items            enable row level security;
alter table public.orders                 enable row level security;
alter table public.order_items            enable row level security;
alter table public.payments               enable row level security;
alter table public.audit_logs             enable row level security;

-- =============================================================
-- 9) CHÍNH SÁCH RLS
--    Nguyên tắc: Sale XEM được mọi khách (theo yêu cầu), nhưng chỉ
--    SỬA khách được gán cho mình; XÓA chỉ admin/manager. Giá vốn chỉ admin.
-- =============================================================

-- profiles: ai cũng xem được hồ sơ nội bộ; tự sửa hồ sơ mình; admin toàn quyền
create policy profiles_select on public.profiles for select using (auth.uid() is not null);
create policy profiles_update_self on public.profiles for update using (id = auth.uid());
create policy profiles_admin_all on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- Bảng cấu hình quyền: chỉ admin sửa, mọi người đọc (để app biết quyền)
create policy modules_read on public.modules for select using (auth.uid() is not null);
create policy modules_admin on public.modules for all using (public.is_admin()) with check (public.is_admin());
create policy roleperm_read on public.role_permissions for select using (auth.uid() is not null);
create policy roleperm_admin on public.role_permissions for all using (public.is_admin()) with check (public.is_admin());
create policy override_read on public.user_module_overrides for select using (auth.uid() is not null);
create policy override_admin on public.user_module_overrides for all using (public.is_admin()) with check (public.is_admin());

-- regions
create policy regions_read on public.regions for select using (auth.uid() is not null);
create policy regions_write on public.regions for all
  using (public.auth_role() in ('admin','manager'))
  with check (public.auth_role() in ('admin','manager'));

-- Danh mục sản phẩm dùng chung 1 quyền module 'products'
create policy mfr_view on public.manufacturers for select using (public.can('products','view'));
create policy mfr_cud  on public.manufacturers for all
  using (public.can('products','edit')) with check (public.can('products','edit'));
create policy sup_view on public.suppliers for select using (public.can('products','view'));
create policy sup_cud  on public.suppliers for all
  using (public.can('products','edit')) with check (public.can('products','edit'));
create policy cat_view on public.product_categories for select using (public.can('products','view'));
create policy cat_cud  on public.product_categories for all
  using (public.can('products','edit')) with check (public.can('products','edit'));

-- products
create policy products_view   on public.products for select using (public.can('products','view'));
create policy products_create on public.products for insert with check (public.can('products','create'));
create policy products_edit   on public.products for update using (public.can('products','edit')) with check (public.can('products','edit'));
create policy products_delete on public.products for delete using (public.can('products','delete'));

-- GIÁ VỐN: chỉ admin (lớp database)
create policy costs_admin_only on public.product_costs for all
  using (public.is_admin()) with check (public.is_admin());

-- ảnh / tài liệu / NCC của sản phẩm: theo quyền 'products'
create policy pimg_view on public.product_images for select using (public.can('products','view'));
create policy pimg_cud  on public.product_images for all using (public.can('products','edit')) with check (public.can('products','edit'));
create policy pdoc_view on public.product_documents for select using (public.can('products','view'));
create policy pdoc_cud  on public.product_documents for all using (public.can('products','edit')) with check (public.can('products','edit'));
create policy psup_view on public.product_suppliers for select using (public.can('products','view'));
create policy psup_cud  on public.product_suppliers for all using (public.can('products','edit')) with check (public.can('products','edit'));

-- tồn kho & bảng giá
create policy lots_view on public.inventory_lots for select using (public.can('products','view'));
create policy lots_cud  on public.inventory_lots for all using (public.can('products','edit')) with check (public.can('products','edit'));
create policy pl_view on public.price_lists for select using (public.can('products','view'));
create policy pl_cud  on public.price_lists for all using (public.can('products','edit')) with check (public.can('products','edit'));
create policy pli_view on public.price_list_items for select using (public.can('products','view'));
create policy pli_cud  on public.price_list_items for all using (public.can('products','edit')) with check (public.can('products','edit'));

-- customers: XEM = mọi người có quyền view; SỬA = được gán/quản lý/admin; XÓA = admin/manager
create policy customers_view on public.customers for select
  using (public.can('customers','view'));
create policy customers_create on public.customers for insert
  with check (public.can('customers','create'));
create policy customers_edit on public.customers for update
  using (
    public.can('customers','edit') and (
      public.is_admin()
      or public.is_assigned_customer(id)
      or exists (
        select 1 from public.customer_assignments ca
        where ca.customer_id = id and public.manages_user(ca.sales_id)
      )
    )
  )
  with check (public.can('customers','edit'));
create policy customers_delete on public.customers for delete
  using (public.auth_role() in ('admin','manager') and public.can('customers','delete'));

-- liên hệ / hoạt động / giá riêng của khách: theo quyền 'customers'
create policy contacts_view on public.customer_contacts for select using (public.can('customers','view'));
create policy contacts_cud  on public.customer_contacts for all using (public.can('customers','edit')) with check (public.can('customers','edit'));

create policy assign_view on public.customer_assignments for select using (public.can('customers','view'));
-- Chỉ admin/manager được gán & chuyển khách
create policy assign_cud on public.customer_assignments for all
  using (public.auth_role() in ('admin','manager'))
  with check (public.auth_role() in ('admin','manager'));

create policy act_view on public.customer_activities for select using (public.can('customers','view'));
create policy act_create on public.customer_activities for insert with check (public.can('customers','create'));
create policy act_edit on public.customer_activities for update
  using (sales_id = auth.uid() or public.is_admin()) with check (true);
create policy act_delete on public.customer_activities for delete using (public.auth_role() in ('admin','manager'));

create policy cprice_view on public.customer_prices for select using (public.can('customers','view'));
create policy cprice_cud on public.customer_prices for all
  using (public.auth_role() in ('admin','manager')) with check (public.auth_role() in ('admin','manager'));

-- quotes / orders / items / payments: theo quyền module 'orders'
create policy quotes_view on public.quotes for select using (public.can('orders','view'));
create policy quotes_create on public.quotes for insert with check (public.can('orders','create'));
create policy quotes_edit on public.quotes for update using (public.can('orders','edit')) with check (public.can('orders','edit'));
create policy quotes_delete on public.quotes for delete using (public.auth_role() in ('admin','manager'));
create policy qitems_view on public.quote_items for select using (public.can('orders','view'));
create policy qitems_cud on public.quote_items for all using (public.can('orders','edit')) with check (public.can('orders','edit'));

create policy orders_view on public.orders for select using (public.can('orders','view'));
create policy orders_create on public.orders for insert with check (public.can('orders','create'));
create policy orders_edit on public.orders for update using (public.can('orders','edit')) with check (public.can('orders','edit'));
create policy orders_delete on public.orders for delete using (public.auth_role() in ('admin','manager'));
create policy oitems_view on public.order_items for select using (public.can('orders','view'));
create policy oitems_cud on public.order_items for all using (public.can('orders','edit')) with check (public.can('orders','edit'));

create policy pay_view on public.payments for select using (public.can('orders','view'));
create policy pay_cud on public.payments for all
  using (public.auth_role() in ('admin','manager','accountant'))
  with check (public.auth_role() in ('admin','manager','accountant'));

-- audit_logs: chỉ admin/manager đọc; ghi qua trigger (security definer)
create policy audit_read on public.audit_logs for select
  using (public.auth_role() in ('admin','manager'));

-- =============================================================
-- 10) SEED — module & quyền mặc định theo vai trò
-- =============================================================
insert into public.modules(key, name, sort) values
  ('products',    'Hàng hóa',     1),
  ('customers',   'Khách hàng',   2),
  ('orders',      'Đơn hàng',     3),
  ('sales_team',  'Đội sale/KPI', 4),
  ('competitors', 'Đối thủ',      5),
  ('marketing',   'Marketing',    6),
  ('reports',     'Báo cáo',      7);

-- manager: xem & sửa hầu hết, không xóa sản phẩm
insert into public.role_permissions(role, module_key, can_view, can_create, can_edit, can_delete) values
  ('manager','products',    true,true,true,false),
  ('manager','customers',   true,true,true,true),
  ('manager','orders',      true,true,true,true),
  ('manager','sales_team',  true,true,true,false),
  ('manager','competitors', true,true,true,true),
  ('manager','marketing',   true,true,true,false),
  ('manager','reports',     true,false,false,false),
  -- sales: xem sản phẩm/khách, tạo & sửa đơn, không xóa
  ('sales','products',    true,false,false,false),
  ('sales','customers',   true,true,true,false),
  ('sales','orders',      true,true,true,false),
  ('sales','competitors', true,true,false,false),
  ('sales','reports',     true,false,false,false),
  -- marketing: xem khách & sản phẩm, toàn quyền marketing, KHÔNG đụng đơn/giá vốn
  ('marketing','products',    true,false,false,false),
  ('marketing','customers',   true,false,false,false),
  ('marketing','competitors', true,true,true,false),
  ('marketing','marketing',   true,true,true,true),
  ('marketing','reports',     true,false,false,false),
  -- accountant: xem khách & đơn để đối soát công nợ
  ('accountant','customers', true,false,false,false),
  ('accountant','orders',    true,false,true,false),
  ('accountant','reports',   true,false,false,false),
  -- customer (website): chỉ xem sản phẩm & tạo đơn online của chính mình (xử lý thêm ở phase web)
  ('customer','products', true,false,false,false),
  ('customer','orders',   true,true,false,false);
-- admin không cần seed: hàm can() và is_admin() luôn trả true.
