import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function CustomersPage() {
  const { perms } = await requireSession();
  if (!can(perms, "customers", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Khách hàng"
      description="Phòng khám, pet shop, trang trại — liên hệ, công nợ, tương tác."
      phase={1}
    />
  );
}
