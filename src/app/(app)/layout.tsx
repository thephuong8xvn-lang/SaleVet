import { requireSession } from "@/lib/auth";
import { NAV_ITEMS, ROLE_LABELS } from "@/lib/nav";
import { can } from "@/lib/permissions";
import { SidebarNav } from "@/components/sidebar-nav";
import { UserMenu } from "@/components/user-menu";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile, perms } = await requireSession();

  // Lọc nav theo quyền `view` của từng module (RLS vẫn chặn dữ liệu thật).
  const items = NAV_ITEMS.filter(
    (item) => item.module === null || can(perms, item.module, "view"),
  );

  return (
    <div className="flex flex-1 flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full flex-col border-b bg-card p-4 md:w-64 md:border-b-0 md:border-r">
        <div className="mb-6 px-2">
          <div className="text-lg font-bold">Vet CRM</div>
          <div className="text-xs text-muted-foreground">Quản lý thú y</div>
        </div>
        <SidebarNav items={items} />
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-card px-6">
          <div />
          <UserMenu
            name={profile.full_name}
            email={user.email}
            roleLabel={ROLE_LABELS[profile.role] ?? profile.role}
          />
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
