import { redirect } from "next/navigation";

import { createClient } from "./supabase/server";
import { getPermissionMatrix, type PermissionMatrix } from "./permissions";
import type { Tables } from "./supabase/database.types";

export type Profile = Tables<"profiles">;

export type SessionContext = {
  user: { id: string; email: string | null };
  profile: Profile;
  perms: PermissionMatrix;
};

/**
 * Lấy user + profile + ma trận quyền cho request hiện tại (Server Component / Action).
 * Trả về null nếu chưa đăng nhập hoặc chưa có profile.
 */
export async function getSession(): Promise<SessionContext | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!profile) return null;

  const perms = await getPermissionMatrix(supabase, user.id, profile.role);

  return {
    user: { id: user.id, email: user.email ?? null },
    profile,
    perms,
  };
}

/**
 * Như getSession nhưng redirect về /login nếu chưa đăng nhập.
 * Dùng ở đầu các trang/layout nội bộ.
 */
export async function requireSession(): Promise<SessionContext> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
