import { useMemo } from "react";
import { StatCard } from "@/components/warehouse/StatCard";
import { Panel, StatusPill } from "@/components/warehouse/Panel";
import { Button } from "@/components/ui/button";
import {
  Boxes,
  DollarSign,
  AlertTriangle,
  ClipboardList,
  ArrowRight,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Product, Category, PurchaseOrder, SalesOrder, StockMovement } from "./types";
import { Link } from "react-router-dom";

interface InventoryView {
  product_id: number;
  product_name: string;
  sku: string;
  current_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
}

interface DashboardProps {
  products: Product[];
  categories: Category[];
  inventory: InventoryView[];
  movements: StockMovement[];
  purchaseOrders: PurchaseOrder[];
  salesOrders: SalesOrder[];
}

const CHART_COLORS = [
  "oklch(0.55 0.19 258)",
  "oklch(0.62 0.15 150)",
  "oklch(0.75 0.15 75)",
  "oklch(0.6 0.22 25)",
  "oklch(0.55 0.15 300)",
  "oklch(0.7 0.12 200)",
];

function ChartTooltip({ active, payload, label, suffix = "" }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-popover px-2.5 py-1.5 shadow-md text-[12px]">
      {label ? <div className="font-medium text-foreground">{label}</div> : null}
      {payload.map((p: any) => (
        <div key={p.name ?? p.dataKey} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-sm" style={{ background: p.color ?? p.payload?.fill }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ml-auto font-semibold tabular-nums text-foreground">
            {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
            {suffix}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({
  products, categories, inventory, movements, purchaseOrders, salesOrders,
}: DashboardProps) {
  const totalProducts = products.length;
  const stockOnHand = inventory.reduce((sum, i) => sum + i.current_quantity, 0);
  const inventoryValue = products.reduce((sum, p) => {
    const inv = inventory.find((i) => i.product_id === p.id);
    return sum + (inv ? inv.current_quantity : 0) * p.purchase_price;
  }, 0);

  const lowStockItems = useMemo(() => {
    return inventory.filter((inv) => {
      const product = products.find((p) => p.id === inv.product_id);
      return product && inv.current_quantity < product.minimum_stock;
    });
  }, [inventory, products]);

  const pendingPOs = purchaseOrders.filter((po) => po.status === "PENDING");
  const pendingSOs = salesOrders.filter((so) => so.status === "PENDING");

  // ---- Inbound vs Outbound trend (grouped by date) ----
  const trendData = useMemo(() => {
    const byDate: Record<string, { date: string; in: number; out: number }> = {};
    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(5, 10); // MM-DD
      dates.push(key);
      byDate[key] = { date: key, in: 0, out: 0 };
    }

    for (const m of movements) {
      const date = m.created_at.slice(5, 10); // MM-DD
      if (byDate[date] !== undefined) {
        if (m.change_amount > 0) {
          byDate[date].in += m.change_amount;
        } else {
          byDate[date].out += Math.abs(m.change_amount);
        }
      }
    }
    return dates.map((d) => byDate[d]);
  }, [movements]);

  // ---- Stock value by category ----
  const categoryData = useMemo(() => {
    const byCategory: Record<string, number> = {};
    for (const p of products) {
      const inv = inventory.find((i) => i.product_id === p.id);
      if (!inv) continue;
      const catName = categories.find((c) => c.id === p.category_id)?.name ?? "Uncategorized";
      const value = inv.current_quantity * p.purchase_price;
      byCategory[catName] = (byCategory[catName] ?? 0) + value;
    }
    return Object.entries(byCategory)
      .map(([name, value]) => ({ name, value }))
      .filter((c) => c.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [products, inventory, categories]);

  const recentMovements = movements.slice(0, 6);

  return (
    <div className="space-y-5">
      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Boxes}
          label="Total Products"
          value={totalProducts.toLocaleString()}
          hint={`Across ${categories.length} categories`}
          tone="primary"
        />
        <StatCard
          icon={DollarSign}
          label="Inventory Value"
          value={`$${(inventoryValue / 1000).toFixed(1)}k`}
          hint={`Total stock: ${stockOnHand.toLocaleString()} units`}
          tone="success"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low / Out of Stock"
          value={String(lowStockItems.length)}
          hint={`${lowStockItems.filter((i) => i.current_quantity === 0).length} out of stock`}
          tone="warning"
        />
        <StatCard
          icon={ClipboardList}
          label="Open Orders"
          value={String(pendingPOs.length + pendingSOs.length)}
          hint={`${pendingPOs.length} purchase · ${pendingSOs.length} sales`}
          tone="primary"
        />
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Panel
          title="Stock Inbound vs Outbound"
          subtitle="Last 7 days"
          className="xl:col-span-2"
          action={
            <div className="flex items-center gap-1 text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" /> Inbound
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground ml-3">
                <span className="h-2 w-2 rounded-full bg-success" /> Outbound
              </span>
            </div>
          }
          bodyClassName="pt-2"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="in" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.55 0.19 258)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="oklch(0.55 0.19 258)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="out" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.62 0.15 150)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="oklch(0.62 0.15 150)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.008 250)" vertical={false} />
                <XAxis dataKey="date" stroke="oklch(0.55 0.02 260)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="oklch(0.55 0.02 260)" fontSize={11} tickLine={false} axisLine={false} width={40} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="in"
                  name="Inbound"
                  stroke="oklch(0.55 0.19 258)"
                  strokeWidth={2}
                  fill="url(#in)"
                />
                <Area
                  type="monotone"
                  dataKey="out"
                  name="Outbound"
                  stroke="oklch(0.62 0.15 150)"
                  strokeWidth={2}
                  fill="url(#out)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Stock by Category" subtitle="Value on hand">
          <div className="h-56">
            {categoryData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-[12px]">No data</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip suffix="" />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <ul className="mt-2 space-y-1 overflow-y-auto max-h-36">
            {categoryData.map((s, i) => (
              <li key={s.name} className="flex items-center gap-2 text-[12px]">
                <span
                  className="h-2 w-2 rounded-sm"
                  style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                />
                <span className="text-muted-foreground truncate max-w-[150px]">{s.name}</span>
                <span className="ml-auto font-semibold tabular-nums text-foreground">
                  ${s.value.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* LOWER ROW */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Panel
          title="Low stock alerts"
          subtitle={`${lowStockItems.length} items at or below minimum stock`}
          className="xl:col-span-2"
          action={
            <Link to="/products">
              <Button variant="ghost" size="sm" className="h-7 text-[12px] gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          }
          bodyClassName="p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">SKU</th>
                  <th className="text-left font-medium px-4 py-2">Product</th>
                  <th className="text-right font-medium px-4 py-2">On hand</th>
                  <th className="text-right font-medium px-4 py-2">Minimum</th>
                  <th className="text-right font-medium px-4 py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockItems.slice(0, 5).map((inv) => {
                  const prod = products.find((p) => p.id === inv.product_id);
                  const isOut = inv.current_quantity === 0;
                  return (
                    <tr key={inv.product_id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">
                        {inv.sku}
                      </td>
                      <td className="px-4 py-2 font-medium text-foreground">{inv.product_name}</td>
                      <td className="px-4 py-2 text-right tabular-nums font-semibold text-destructive">{inv.current_quantity}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">
                        {prod?.minimum_stock ?? 0}
                      </td>
                      <td className="px-4 py-2 pr-4 text-right">
                        <StatusPill className={isOut ? "bg-destructive-soft text-destructive" : "bg-warning-soft text-warning"}>
                          {isOut ? "OUT OF STOCK" : "LOW STOCK"}
                        </StatusPill>
                      </td>
                    </tr>
                  );
                })}
                {lowStockItems.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      All products are well stocked.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Recent movements" subtitle="Latest warehouse logs">
          <ul className="divide-y divide-border -my-2">
            {recentMovements.map((m) => {
              const positive = m.change_amount > 0;
              return (
                <li key={m.id} className="flex items-center gap-3 py-2">
                  <div
                    className={
                      "h-8 w-8 rounded-md flex items-center justify-center text-[11px] font-semibold " +
                      (positive
                        ? "bg-success-soft text-success"
                        : m.movement_type === "TRANSFER"
                          ? "bg-primary-soft text-primary"
                          : "bg-destructive-soft text-destructive")
                    }
                  >
                    {positive ? "+" : ""}
                    {m.change_amount}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-medium text-foreground truncate">
                      {m.product_name}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {m.movement_type} {m.reason ? `· ${m.reason}` : ""}
                    </div>
                  </div>
                  <div className="text-[11px] text-muted-foreground tabular-nums">
                    {m.created_at.slice(11, 16)}
                  </div>
                </li>
              );
            })}
            {recentMovements.length === 0 && (
              <li className="py-8 text-center text-muted-foreground text-[12px]">
                No movements recorded yet.
              </li>
            )}
          </ul>
        </Panel>
      </div>
    </div>
  );
}