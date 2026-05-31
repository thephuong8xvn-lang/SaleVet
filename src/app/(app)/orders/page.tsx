import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function OrdersPage() {
  const { perms } = await requireSession();
  if (!can(perms, "orders", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Đơn hàng"
      description="Báo giá → đơn → giao → thu tiền; chiết khấu, in PDF."
      phase={1}
    />
  );
}
