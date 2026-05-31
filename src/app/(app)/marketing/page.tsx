import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function MarketingPage() {
  const { perms } = await requireSession();
  if (!can(perms, "marketing", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Marketing"
      description="Chiến dịch đa kênh, ngân sách + kết quả, tích điểm thân thiết."
      phase={2}
    />
  );
}
