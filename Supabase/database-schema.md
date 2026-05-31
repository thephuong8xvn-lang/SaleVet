# Sơ đồ database — Vet CRM

Toàn bộ bảng của migration `0001_init.sql` (MVP) cộng các bảng giai đoạn sau (đánh dấu *Phase 2/3*). Sơ đồ dùng Mermaid — GitHub và hầu hết trình xem Markdown render trực tiếp.

## 1. Phân quyền & tổ chức

```mermaid
erDiagram
    auth_users ||--|| profiles : "1-1"
    regions ||--o{ profiles : "thuộc vùng"
    regions ||--o{ regions : "vùng cha-con"
    profiles ||--o{ profiles : "quản lý (manager_id)"
    modules ||--o{ role_permissions : "phân quyền theo module"
    modules ||--o{ user_module_overrides : "ghi đè theo người"
    profiles ||--o{ user_module_overrides : "có override"

    profiles {
        uuid id PK
        text role "admin|manager|sales|marketing|accountant|customer"
        uuid region_id FK
        uuid manager_id FK
    }
    role_permissions {
        text role
        text module_key
        bool can_view
        bool can_create
        bool can_edit
        bool can_delete
    }
```

**Cách phân quyền vận hành:** hàm `can(module, action)` đọc `user_module_overrides` trước (admin chỉnh riêng từng người), không có thì lấy mặc định từ `role_permissions` theo vai trò; admin luôn `true`. Mọi policy RLS gọi hàm này nên logic quyền chỉ nằm 1 chỗ.

## 2. Hàng hóa

```mermaid
erDiagram
    product_categories ||--o{ products : "phân loại"
    manufacturers ||--o{ products : "sản xuất"
    products ||--|| product_costs : "giá vốn (chỉ admin)"
    products ||--o{ product_images : "nhiều ảnh"
    products ||--o{ product_documents : "tài liệu PDF"
    products ||--o{ product_suppliers : ""
    suppliers ||--o{ product_suppliers : "cung cấp"
    products ||--o{ inventory_lots : "tồn theo lô + HSD"
    products ||--o{ price_list_items : ""
    price_lists ||--o{ price_list_items : "nhiều bảng giá"

    products {
        uuid id PK
        text sku UK
        text name
        text active_ingredients "hoạt chất"
        text indications "chỉ định"
        text contraindications "chống chỉ định"
        text dosage "liều dùng"
        text_array species "loài áp dụng"
    }
    inventory_lots {
        uuid id PK
        text lot_number
        date expiry_date
        numeric quantity
    }
```

## 3. Khách hàng

```mermaid
erDiagram
    regions ||--o{ customers : "thuộc vùng"
    customers ||--o{ customer_contacts : "nhiều người liên hệ"
    customers ||--o{ customer_assignments : ""
    profiles ||--o{ customer_assignments : "sale phụ trách (n-n)"
    customers ||--o{ customer_activities : "lịch sử tương tác"
    customers ||--o{ customer_prices : "giá riêng theo khách"

    customers {
        uuid id PK
        text code UK
        text type "clinic|petshop|farm"
        text tier "vip|normal|potential"
        numeric credit_limit "hạn mức"
        numeric debt_amount "công nợ"
        text lead_source "nguồn khách"
        int loyalty_points "điểm thân thiết"
        text professional_notes "ghi chú chuyên môn"
    }
    customer_activities {
        text type "call|visit|message"
        float checkin_lat "GPS"
        float checkin_lng "GPS"
    }
```

## 4. Báo giá · Đơn hàng · Thanh toán

```mermaid
erDiagram
    customers ||--o{ quotes : ""
    quotes ||--o{ quote_items : ""
    quotes ||--o{ orders : "báo giá -> đơn"
    customers ||--o{ orders : ""
    profiles ||--o{ orders : "sale tạo"
    price_lists ||--o{ orders : "áp bảng giá"
    orders ||--o{ order_items : ""
    products ||--o{ order_items : ""
    inventory_lots ||--o{ order_items : "xuất theo lô"
    orders ||--o{ payments : "thu tiền"

    orders {
        uuid id PK
        text code UK
        text channel "offline|web|marketplace"
        text status "draft->confirmed->delivering->delivered->paid"
        text payment_method "cash|transfer|debt"
        numeric discount "chiết khấu"
    }
```

## 5. Bảng giai đoạn sau (chưa có trong 0001)
Sẽ thêm bằng các migration mới khi tới giai đoạn tương ứng (xem `roadmap.md`):

- **Hoa hồng (Phase 2):** `commission_rules` (% theo nhóm sản phẩm), view tính hoa hồng theo sale/kỳ từ `orders`.
- **KPI (Phase 2):** `sales_targets` (chỉ tiêu doanh số/số đơn theo sale theo tháng).
- **Đối thủ (Phase 2):** `competitors`, `competitor_products`, `competitor_price_history` + cảnh báo khi giảm giá/ra SP mới.
- **Marketing (Phase 2):** `campaigns` (kênh, ngân sách, kết quả), `loyalty_tiers`.
- **Website/online (Phase 3):** mở rộng vai trò `customer`, giỏ hàng, đồng bộ đơn từ sàn TMĐT.
- **Offline-first (Phase 3):** đồng bộ dữ liệu khi mất mạng (phức tạp nhất).

## Ghi chú thiết kế quan trọng
- **Cột nhạy cảm tách bảng riêng**: giá vốn nằm ở `product_costs` (RLS chỉ admin), không để chung `products`. Lý do: RLS của Postgres khóa theo *hàng*, không theo *cột* — muốn ẩn cột theo vai trò thì tách bảng là cách an toàn nhất.
- **Quan hệ nhiều-nhiều sale↔khách** qua `customer_assignments`, cờ `is_primary` đánh dấu sale chính (để tính hoa hồng/KPI sau này).
- **Audit** ghi tự động qua trigger trên `customers`, `orders`, `products`; mở rộng sang bảng khác bằng cách gắn thêm trigger `fn_audit()`.
