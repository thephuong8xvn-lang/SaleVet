import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function SalesTeamPage() {
  const { perms } = await requireSession();
  if (!can(perms, "sales_team", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Đội sale / KPI"
      description="Chỉ tiêu, hoa hồng tự động, hiệu suất theo sale."
      phase={2}
    />
  );
}
