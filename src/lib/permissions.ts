import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./supabase/database.types";

/**
 * Phân quyền theo module — KHỚP với hàm SQL `can(module, action)` trong 0001_init.sql.
 *
 * ⚠️ Lưu ý kiến trúc (AGENTS.md mục 4): RLS ở Postgres là lớp bảo vệ THẬT.
 *    Helper này CHỈ dùng để ẩn/hiện nút trên UI cho đúng trải nghiệm.
 *    Không bao giờ coi việc ẩn nút là đã phân quyền — dữ liệu vẫn do RLS chặn.
 *
 *    Precedence (giống hàm `can`): admin -> true; nếu không, lấy override theo
 *    người (user_module_overrides) trước; không có thì lấy mặc định theo vai trò
 *    (role_permissions); không có nữa -> false.
 */

export const MODULE_KEYS = [
  "products",
  "customers",
  "orders",
  "sales_team",
  "competitors",
  "marketing",
  "reports",
] as const;

export type ModuleKey = (typeof MODULE_KEYS)[number];
export type Action = "view" | "create" | "edit" | "delete";

export type ModulePerms = {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
};

export type PermissionMatrix = Record<ModuleKey, ModulePerms>;

const EMPTY: ModulePerms = {
  view: false,
  create: false,
  edit: false,
  delete: false,
};

function emptyMatrix(): PermissionMatrix {
  return Object.fromEntries(
    MODULE_KEYS.map((k) => [k, { ...EMPTY }]),
  ) as PermissionMatrix;
}

function fullMatrix(): PermissionMatrix {
  return Object.fromEntries(
    MODULE_KEYS.map((k) => [
      k,
      { view: true, create: true, edit: true, delete: true },
    ]),
  ) as PermissionMatrix;
}

type Client = SupabaseClient<Database>;

/**
 * Lấy ma trận quyền hiệu lực cho 1 vai trò + user (để render UI).
 * Đọc role_permissions + user_module_overrides (RLS cho phép mọi user đọc).
 */
export async function getPermissionMatrix(
  supabase: Client,
  userId: string,
  role: string,
): Promise<PermissionMatrix> {
  // Admin toàn quyền — khớp is_admin()/can().
  if (role === "admin") return fullMatrix();

  const matrix = emptyMatrix();

  const [{ data: rolePerms }, { data: overrides }] = await Promise.all([
    supabase
      .from("role_permissions")
      .select("module_key, can_view, can_create, can_edit, can_delete")
      .eq("role", role),
    supabase
      .from("user_module_overrides")
      .select("module_key, can_view, can_create, can_edit, can_delete")
      .eq("user_id", userId),
  ]);

  for (const r of rolePerms ?? []) {
    if (!isModuleKey(r.module_key)) continue;
    matrix[r.module_key] = {
      view: r.can_view,
      create: r.can_create,
      edit: r.can_edit,
      delete: r.can_delete,
    };
  }

  // Override theo người ghi đè lên mặc định (chỉ khi khác null).
  for (const o of overrides ?? []) {
    if (!isModuleKey(o.module_key)) continue;
    const cur = matrix[o.module_key];
    matrix[o.module_key] = {
      view: o.can_view ?? cur.view,
      create: o.can_create ?? cur.create,
      edit: o.can_edit ?? cur.edit,
      delete: o.can_delete ?? cur.delete,
    };
  }

  return matrix;
}

export function isModuleKey(value: string): value is ModuleKey {
  return (MODULE_KEYS as readonly string[]).includes(value);
}

/** Kiểm tra 1 quyền từ ma trận đã lấy. */
export function can(
  matrix: PermissionMatrix,
  module: ModuleKey,
  action: Action,
): boolean {
  return matrix[module]?.[action] ?? false;
}
