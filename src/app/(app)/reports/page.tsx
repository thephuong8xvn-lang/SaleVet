import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function ReportsPage() {
  const { perms } = await requireSession();
  if (!can(perms, "reports", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Báo cáo"
      description="Doanh số theo sale / sản phẩm / vùng / thời gian."
      phase={1}
    />
  );
}
