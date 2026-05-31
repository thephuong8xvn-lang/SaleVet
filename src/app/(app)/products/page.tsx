import { requireSession } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { AccessDenied } from "@/components/access-denied";
import { ModulePlaceholder } from "@/components/module-placeholder";

export default async function ProductsPage() {
  const { perms } = await requireSession();
  if (!can(perms, "products", "view")) return <AccessDenied />;

  return (
    <ModulePlaceholder
      title="Hàng hóa"
      description="Sản phẩm, hoạt chất, lô + HSD, bảng giá, tồn kho."
      phase={1}
    />
  );
}
