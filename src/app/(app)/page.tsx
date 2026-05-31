import Link from "next/link";

import { requireSession } from "@/lib/auth";
import { NAV_ITEMS, ROLE_LABELS } from "@/lib/nav";
import { can } from "@/lib/permissions";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function DashboardPage() {
  const { profile, perms } = await requireSession();

  const modules = NAV_ITEMS.filter(
    (item) => item.module !== null && can(perms, item.module, "view"),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Xin chào{profile.full_name ? `, ${profile.full_name}` : ""}
        </h1>
        <p className="text-muted-foreground">
          Vai trò: {ROLE_LABELS[profile.role] ?? profile.role}. Chọn một module
          để bắt đầu.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="h-full transition-colors hover:border-primary">
              <CardHeader>
                <CardTitle className="text-base">{item.label}</CardTitle>
                <CardDescription>
                  {item.phase > 1 ? `Phase ${item.phase}` : "Phase 1 — MVP"}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
