import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { SalesOrder, NewSalesOrder, Customer, Product } from "../types";
import { TopBar } from "@/components/warehouse/TopBar";
import { Panel, StatusPill } from "@/components/warehouse/Panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Plus, Send } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PENDING: "bg-warning-soft text-warning-foreground",
  RECEIVED: "bg-success-soft text-success",
  SHIPPED: "bg-success-soft text-success",
  CANCELLED: "bg-destructive-soft text-destructive",
};

export default function SalesOrdersPage() {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [soCustomerId, setSoCustomerId] = useState("");
  const [soProductId, setSoProductId] = useState("");
  const [soQuantity, setSoQuantity] = useState("");
  const [soUnitPrice, setSoUnitPrice] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadSalesOrders() {
    try {
      setSalesOrders(await invoke<SalesOrder[]>("get_sales_orders"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadSalesOrders();
    invoke<Customer[]>("get_customers").then(setCustomers).catch(console.error);
    invoke<Product[]>("get_products").then(setProducts).catch(console.error);
  }, []);

  // When product changes, set the unit price default from product selling price
  function handleProductChange(prodId: string) {
    setSoProductId(prodId);
    if (!prodId) {
      setSoUnitPrice("");
      return;
    }
    const prod = products.find((p) => p.id === parseInt(prodId));
    if (prod) {
      setSoUnitPrice(prod.selling_price.toString());
    }
  }

  async function handleCreateSalesOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const newSo: NewSalesOrder = {
      customer_id: parseInt(soCustomerId),
      product_id: parseInt(soProductId),
      quantity: parseInt(soQuantity),
      unit_price: parseFloat(soUnitPrice),
    };
    try {
      await invoke("create_sales_order", { so: newSo });
      toast.success("Successfully created sales order");
      setSoCustomerId("");
      setSoProductId("");
      setSoQuantity("");
      setSoUnitPrice("");
      setIsFormOpen(false);
      await loadSalesOrders();
    } catch (err) {
      setError(String(err));
      toast.error(`Failed to create SO: ${err}`);
    }
  }

  async function handleShipSalesOrder(soId: number) {
    setError(null);
    try {
      await invoke("ship_sales_order", { soId });
      toast.success("Successfully shipped sales order");
      await loadSalesOrders();
    } catch (err) {
      setError(String(err));
      toast.error(`Failed to ship SO: ${err}`);
    }
  }

  const pendingCount = salesOrders.filter((so) => so.status === "PENDING").length;

  return (
    <>
      <TopBar
        title="Sales Orders"
        subtitle={`${salesOrders.length} orders · ${pendingCount} pending`}
        action={
          <Button
            size="sm"
            onClick={() => {
              setError(null);
              setIsFormOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> New SO
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <Panel title="All sales orders" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">SO ID</th>
                  <th className="text-left font-medium px-4 py-2">Customer</th>
                  <th className="text-left font-medium px-4 py-2">Product</th>
                  <th className="text-right font-medium px-4 py-2">Qty</th>
                  <th className="text-right font-medium px-4 py-2">Unit Price</th>
                  <th className="text-right font-medium px-4 py-2">Total Amount</th>
                  <th className="text-left font-medium px-4 py-2">Created</th>
                  <th className="text-left font-medium px-4 py-2">Shipped</th>
                  <th className="text-left font-medium px-4 py-2">Status</th>
                  <th className="text-right font-medium px-4 py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {salesOrders.map((so) => (
                  <tr key={so.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">SO-{so.id}</td>
                    <td className="px-4 py-2 font-medium">{so.customer_name}</td>
                    <td className="px-4 py-2 text-muted-foreground">{so.product_name}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{so.quantity}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">${so.unit_price.toFixed(2)}</td>
                    <td className="px-4 py-2 text-right tabular-nums font-semibold">${so.total_amount.toFixed(2)}</td>
                    <td className="px-4 py-2 text-muted-foreground">{so.created_at.replace("T", " ").slice(0, 10)}</td>
                    <td className="px-4 py-2 text-muted-foreground">{so.shipped_at ? so.shipped_at.replace("T", " ").slice(0, 10) : "—"}</td>
                    <td className="px-4 py-2">
                      <StatusPill className={statusColors[so.status] || "bg-muted text-muted-foreground"}>{so.status}</StatusPill>
                    </td>
                    <td className="px-4 py-2 pr-4 text-right">
                      {so.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() => handleShipSalesOrder(so.id)}
                          className="h-6 text-[11px] gap-1"
                        >
                          <Send className="h-3 w-3" /> Ship
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {salesOrders.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      No sales orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </main>

      {/* FORM DIALOG */}
      <Dialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) {
            setSoCustomerId("");
            setSoProductId("");
            setSoQuantity("");
            setSoUnitPrice("");
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px]">
          <form onSubmit={handleCreateSalesOrder}>
            <DialogHeader>
              <DialogTitle>Create Sales Order</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="soCustomer" className="text-right text-[13px]">
                  Customer
                </Label>
                <select
                  id="soCustomer"
                  value={soCustomerId}
                  onChange={(e) => setSoCustomerId(e.target.value)}
                  className="col-span-3 h-8 px-2 rounded-md border border-input bg-background text-[13px]"
                  required
                >
                  <option value="">Select customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="soProduct" className="text-right text-[13px]">
                  Product
                </Label>
                <select
                  id="soProduct"
                  value={soProductId}
                  onChange={(e) => handleProductChange(e.target.value)}
                  className="col-span-3 h-8 px-2 rounded-md border border-input bg-background text-[13px]"
                  required
                >
                  <option value="">Select product...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="soQuantity" className="text-right text-[13px]">
                  Quantity
                </Label>
                <Input
                  id="soQuantity"
                  type="number"
                  placeholder="Order quantity"
                  value={soQuantity}
                  onChange={(e) => setSoQuantity(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="soUnitPrice" className="text-right text-[13px]">
                  Unit Price ($)
                </Label>
                <Input
                  id="soUnitPrice"
                  type="number"
                  step="0.01"
                  placeholder="Selling price"
                  value={soUnitPrice}
                  onChange={(e) => setSoUnitPrice(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Create SO
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}