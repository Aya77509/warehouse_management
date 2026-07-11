import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  Truck,
  Users,
  Warehouse,
  ArrowLeftRight,
  ClipboardList,
  ShoppingCart,
  Sparkles,
  Boxes,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CURRENT_USER } from "@/lib/warehouse-data";

type Item = { to: string; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>> };

const groups: { label: string; items: Item[] }[] = [
  {
    label: "Overview",
    items: [{ to: "/", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Catalog",
    items: [
      { to: "/products", label: "Products", icon: Package },
      { to: "/categories", label: "Categories", icon: Tags },
      { to: "/suppliers", label: "Suppliers", icon: Truck },
      { to: "/customers", label: "Customers", icon: Users },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/inventory", label: "Inventory", icon: Warehouse },
      { to: "/movements", label: "Stock Movements", icon: ArrowLeftRight },
      { to: "/purchase-orders", label: "Purchase Orders", icon: ClipboardList },
      { to: "/sales-orders", label: "Sales Orders", icon: ShoppingCart },
    ],
  },
  {
    label: "Intelligence",
    items: [{ to: "/assistant", label: "AI Assistant", icon: Sparkles }],
  },
];

export function AppSidebar() {
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <aside className="hidden md:flex w-[248px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-2.5 px-5 h-14 border-b border-sidebar-border">
        <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
          <Boxes className="h-4.5 w-4.5" strokeWidth={2.25} />
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-semibold text-sidebar-foreground">WarehouseOS</div>
          <div className="text-[11px] text-muted-foreground">v1.4 · Örebro DC</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((g) => (
          <div key={g.label}>
            <div className="px-2 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted-foreground">
              {g.label}
            </div>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = pathname === it.to;
                const Icon = it.icon;
                return (
                  <li key={it.to}>
                    <Link
                      to={it.to}
                      className={cn(
                        "flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13.5px] font-medium transition-colors",
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground hover:bg-muted/60",
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4",
                          active ? "text-sidebar-accent-foreground" : "text-muted-foreground",
                        )}
                      />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-md">
          <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[12px] font-semibold">
            {CURRENT_USER.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-sidebar-foreground truncate">
              {CURRENT_USER.name}
            </div>
            <div className="text-[11px] text-muted-foreground truncate">
              {CURRENT_USER.role} · online
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
