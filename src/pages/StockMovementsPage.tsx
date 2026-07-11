import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { StockMovement, Product } from "../types";
import { TopBar } from "@/components/warehouse/TopBar";
import { Panel } from "@/components/warehouse/Panel";
import { cn } from "@/lib/utils";

const typeStyles: Record<string, string> = {
  RECEIPT: "bg-success-soft text-success",
  IN: "bg-success-soft text-success",
  SHIPMENT: "bg-primary-soft text-primary",
  OUT: "bg-destructive-soft text-destructive",
  ADJUSTMENT: "bg-warning-soft text-warning-foreground",
  TRANSFER: "bg-accent text-accent-foreground",
};

export default function StockMovementsPage() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<StockMovement[]>("get_stock_movements")
      .then(setMovements)
      .catch((err) => setError(String(err)));
    invoke<Product[]>("get_products")
      .then(setProducts)
      .catch(console.error);
  }, []);

  return (
    <>
      <TopBar
        title="Stock Movements"
        subtitle="Full audit trail of all warehouse transactions"
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <Panel title="Movement log" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">Timestamp</th>
                  <th className="text-left font-medium px-4 py-2">Type</th>
                  <th className="text-left font-medium px-4 py-2">SKU</th>
                  <th className="text-left font-medium px-4 py-2">Product</th>
                  <th className="text-right font-medium px-4 py-2">Qty Change</th>
                  <th className="text-left font-medium px-4 py-2 pr-4">Reason / Reference</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => {
                  const displayType = m.movement_type;
                  const isPositive = m.change_amount > 0;
                  const prod = products.find((p) => p.id === m.product_id);
                  const sku = prod ? prod.sku : "—";

                  return (
                    <tr key={m.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">
                        {m.created_at.replace("T", " ").slice(0, 19)}
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={cn(
                            "inline-flex rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold uppercase",
                            typeStyles[displayType] || "bg-muted text-muted-foreground"
                          )}
                        >
                          {displayType}
                        </span>
                      </td>
                      <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">{sku}</td>
                      <td className="px-4 py-2 font-medium">{m.product_name}</td>
                      <td
                        className={cn(
                          "px-4 py-2 text-right tabular-nums font-semibold",
                          isPositive ? "text-success" : "text-destructive"
                        )}
                      >
                        {isPositive ? "+" : ""}
                        {m.change_amount}
                      </td>
                      <td className="px-4 py-2 pr-4 text-muted-foreground">{m.reason ?? "—"}</td>
                    </tr>
                  );
                })}
                {movements.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No stock movements recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </main>
    </>
  );
}