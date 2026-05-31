import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function CompetitorsPage() {
  const { perms } = await requireSession();
  if (!can(perms, "competitors", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Đối thủ"
      description="Sản phẩm, giá, khuyến mãi của đối thủ và cảnh báo biến động."
      phase={2}
    />
  );
}
