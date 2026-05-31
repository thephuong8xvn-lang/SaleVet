import type { ModuleKey } from "./permissions";

export type NavItem = {
  /** Module quyết định hiển thị (cần quyền `view`). `null` = luôn hiện. */
  module: ModuleKey | null;
  href: string;
  label: string;
  /** Giai đoạn triển khai — để gắn nhãn trên UI. */
  phase: 1 | 2 | 3;
};

/** Thanh điều hướng chính, lọc theo quyền `view` của từng module. */
export const NAV_ITEMS: NavItem[] = [
  { module: null, href: "/", label: "Tổng quan", phase: 1 },
  { module: "products", href: "/products", label: "Hàng hóa", phase: 1 },
  { module: "customers", href: "/customers", label: "Khách hàng", phase: 1 },
  { module: "orders", href: "/orders", label: "Đơn hàng", phase: 1 },
  { module: "reports", href: "/reports", label: "Báo cáo", phase: 1 },
  { module: "sales_team", href: "/sales-team", label: "Đội sale / KPI", phase: 2 },
  { module: "competitors", href: "/competitors", label: "Đối thủ", phase: 2 },
  { module: "marketing", href: "/marketing", label: "Marketing", phase: 2 },
];

export const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị",
  manager: "Quản lý vùng",
  sales: "Nhân viên sale",
  marketing: "Marketing",
  accountant: "Kế toán",
  customer: "Khách hàng",
};
