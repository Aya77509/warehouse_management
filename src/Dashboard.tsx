import { useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { Product, Category, PurchaseOrder, SalesOrder, StockMovement } from "./types";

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

const CATEGORY_COLORS = ["#2969ED", "#73A6FA", "#26AD80", "#F29926", "#8055CC", "#EE6B6B"];

export default function Dashboard({
  products, categories, inventory, movements, purchaseOrders, salesOrders,
}: DashboardProps) {
  // ---- Top row stats ----
  const totalProducts = products.length;
  const stockOnHand = inventory.reduce((sum, i) => sum + i.current_quantity, 0);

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
    for (const m of movements) {
      const date = m.created_at.slice(0, 10); // YYYY-MM-DD
      if (!byDate[date]) byDate[date] = { date, in: 0, out: 0 };
      if (m.change_amount > 0) byDate[date].in += m.change_amount;
      else byDate[date].out += Math.abs(m.change_amount);
    }
    return Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)).slice(-14);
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

  const totalCategoryValue = categoryData.reduce((s, c) => s + c.value, 0);

  const recentMovements = movements.slice(0, 5);

  return (
    <div style={{ marginBottom: "2rem" }}>
      <h2>Dashboard</h2>

      {/* TOP ROW: stat cards */}
      <div style={{ display: "flex", gap: "14px", marginBottom: "20px", flexWrap: "wrap" }}>
        <StatCard label="Total Products" value={totalProducts.toString()} sub="catalog" subColor="#6b7280" />
        <StatCard label="Stock on Hand" value={stockOnHand.toLocaleString()} sub="units" subColor="#6b7280" />
        <StatCard
          label="Low Stock Items"
          value={lowStockItems.length.toString()}
          sub="below minimum"
          subColor="#b91c1c"
        />
        <StatCard
          label="Pending Purchase Orders"
          value={pendingPOs.length.toString()}
          sub="awaiting receipt"
          subColor="#92600d"
        />
        <StatCard
          label="Pending Sales Orders"
          value={pendingSOs.length.toString()}
          sub="ready to ship"
          subColor="#166534"
        />
      </div>

      {/* MIDDLE ROW: charts */}
      <div style={{ display: "flex", gap: "14px", marginBottom: "20px", flexWrap: "wrap" }}>
        {/* Inbound vs Outbound */}
        <div style={cardStyle(560)}>
          <h3 style={{ margin: 0 }}>Inbound vs Outbound</h3>
          <p style={{ margin: "2px 0 12px", color: "#6b7280", fontSize: 12 }}>
            From Stock Movement history
          </p>
          {trendData.length === 0 ? (
            <EmptyState text="No stock movements recorded yet" />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="in" name="IN (received)" stroke="#2969ED" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="out" name="OUT (shipped)" stroke="#F29926" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Stock by Category */}
        <div style={cardStyle(540)}>
          <h3 style={{ margin: 0 }}>Stock Value by Category</h3>
          <p style={{ margin: "2px 0 12px", color: "#6b7280", fontSize: 12 }}>
            Quantity × purchase price, grouped by category
          </p>
          {categoryData.length === 0 ? (
            <EmptyState text="No products with stock and category assigned yet" />
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1 }}>
                {categoryData.map((c, i) => (
                  <div
                    key={c.name}
                    style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13 }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          width: 8, height: 8, borderRadius: "50%",
                          background: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                          display: "inline-block",
                        }}
                      />
                      {c.name}
                    </span>
                    <strong>${c.value.toLocaleString()}</strong>
                  </div>
                ))}
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid #eee", fontSize: 13 }}>
                  Total: <strong>${totalCategoryValue.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM ROW: lists */}
      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
        <ListCard title="Low-Stock Alerts" sub="current < minimum">
          {lowStockItems.length === 0 ? (
            <EmptyState text="Nothing below minimum stock" />
          ) : (
            lowStockItems.slice(0, 5).map((inv) => (
              <ListRow
                key={inv.product_id}
                left={inv.product_name}
                right={`${inv.current_quantity} / ${products.find((p) => p.id === inv.product_id)?.minimum_stock ?? "?"}`}
                rightColor="#b91c1c"
                sub={inv.sku}
              />
            ))
          )}
        </ListCard>

        <ListCard title="Recent Stock Movements" sub="latest entries">
          {recentMovements.length === 0 ? (
            <EmptyState text="No movements yet" />
          ) : (
            recentMovements.map((m) => (
              <ListRow
                key={m.id}
                left={m.product_name}
                right={m.change_amount > 0 ? `+${m.change_amount}` : `${m.change_amount}`}
                rightColor={m.change_amount > 0 ? "#166534" : "#b91c1c"}
                sub={`${m.movement_type}${m.reason ? " · " + m.reason : ""}`}
              />
            ))
          )}
        </ListCard>

        <ListCard title="Pending Purchase Orders" sub="status = PENDING">
          {pendingPOs.length === 0 ? (
            <EmptyState text="No pending purchase orders" />
          ) : (
            pendingPOs.slice(0, 5).map((po) => (
              <ListRow
                key={po.id}
                left={`PO #${po.id} — ${po.supplier_name}`}
                right={`${po.quantity} units`}
                rightColor="#6b7280"
                sub={po.created_at}
              />
            ))
          )}
        </ListCard>

        <ListCard title="Pending Sales Orders" sub="status = PENDING">
          {pendingSOs.length === 0 ? (
            <EmptyState text="No pending sales orders" />
          ) : (
            pendingSOs.slice(0, 5).map((so) => (
              <ListRow
                key={so.id}
                left={`SO #${so.id} — ${so.customer_name}`}
                right={`${so.quantity} units`}
                rightColor="#6b7280"
                sub={so.created_at}
              />
            ))
          )}
        </ListCard>
      </div>
    </div>
  );
}

function cardStyle(width: number): React.CSSProperties {
  return {
    width,
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: "18px 20px",
  };
}

function StatCard({
  label, value, sub, subColor,
}: { label: string; value: string; sub: string; subColor: string }) {
  return (
    <div style={cardStyle(208)}>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: 12, color: "#6b7280", margin: "2px 0 8px" }}>{label}</div>
      <div style={{ fontSize: 11, color: subColor, fontWeight: 600 }}>{sub}</div>
    </div>
  );
}

function ListCard({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div style={cardStyle(266)}>
      <h4 style={{ margin: 0 }}>{title}</h4>
      <p style={{ margin: "2px 0 10px", color: "#6b7280", fontSize: 11 }}>{sub}</p>
      {children}
    </div>
  );
}

function ListRow({
  left, right, rightColor, sub,
}: { left: string; right: string; rightColor: string; sub: string }) {
  return (
    <div style={{ borderBottom: "1px solid #f0f0f0", padding: "8px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
        <span>{left}</span>
        <strong style={{ color: rightColor }}>{right}</strong>
      </div>
      <div style={{ fontSize: 11, color: "#9ca3af" }}>{sub}</div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p style={{ color: "#9ca3af", fontSize: 12, padding: "20px 0" }}>{text}</p>;
}