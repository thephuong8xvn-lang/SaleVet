import { type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 Proxy (trước đây là Middleware). Làm mới session Supabase
 * và chặn truy cập route nội bộ khi chưa đăng nhập.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Áp cho mọi route trừ:
     * - _next/static, _next/image (asset build)
     * - favicon, file ảnh tĩnh
     * - route handler auth (nếu có) tự xử lý
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
