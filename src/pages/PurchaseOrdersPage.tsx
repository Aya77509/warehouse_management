import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { PurchaseOrder, NewPurchaseOrder, Supplier, Product } from "../types";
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
import { Plus, PackageCheck } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PENDING: "bg-warning-soft text-warning-foreground",
  RECEIVED: "bg-success-soft text-success",
  SHIPPED: "bg-success-soft text-success",
  CANCELLED: "bg-destructive-soft text-destructive",
};

export default function PurchaseOrdersPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [poSupplierId, setPoSupplierId] = useState("");
  const [poProductId, setPoProductId] = useState("");
  const [poQuantity, setPoQuantity] = useState("");
  const [poUnitPrice, setPoUnitPrice] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadPurchaseOrders() {
    try {
      setPurchaseOrders(await invoke<PurchaseOrder[]>("get_purchase_orders"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadPurchaseOrders();
    invoke<Supplier[]>("get_suppliers").then(setSuppliers).catch(console.error);
    invoke<Product[]>("get_products").then(setProducts).catch(console.error);
  }, []);

  // When product changes, set the unit price default from product cost
  function handleProductChange(prodId: string) {
    setPoProductId(prodId);
    if (!prodId) {
      setPoUnitPrice("");
      return;
    }
    const prod = products.find((p) => p.id === parseInt(prodId));
    if (prod) {
      setPoUnitPrice(prod.purchase_price.toString());
    }
  }

  async function handleCreatePurchaseOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const newPo: NewPurchaseOrder = {
      supplier_id: parseInt(poSupplierId),
      product_id: parseInt(poProductId),
      quantity: parseInt(poQuantity),
      unit_price: parseFloat(poUnitPrice),
    };
    try {
      await invoke("create_purchase_order", { po: newPo });
      toast.success("Successfully created purchase order");
      setPoSupplierId("");
      setPoProductId("");
      setPoQuantity("");
      setPoUnitPrice("");
      setIsFormOpen(false);
      await loadPurchaseOrders();
    } catch (err) {
      setError(String(err));
      toast.error(`Failed to create PO: ${err}`);
    }
  }

  async function handleReceivePurchaseOrder(poId: number) {
    setError(null);
    try {
      await invoke("receive_purchase_order", { poId });
      toast.success("Successfully marked purchase order as RECEIVED");
      await loadPurchaseOrders();
    } catch (err) {
      setError(String(err));
      toast.error(`Failed to receive PO: ${err}`);
    }
  }

  const pendingCount = purchaseOrders.filter((po) => po.status === "PENDING").length;

  return (
    <>
      <TopBar
        title="Purchase Orders"
        subtitle={`${purchaseOrders.length} orders · ${pendingCount} pending`}
        action={
          <Button
            size="sm"
            onClick={() => {
              setError(null);
              setIsFormOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> New PO
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <Panel title="All purchase orders" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">PO ID</th>
                  <th className="text-left font-medium px-4 py-2">Supplier</th>
                  <th className="text-left font-medium px-4 py-2">Product</th>
                  <th className="text-right font-medium px-4 py-2">Qty</th>
                  <th className="text-right font-medium px-4 py-2">Unit Cost</th>
                  <th className="text-right font-medium px-4 py-2">Total Amount</th>
                  <th className="text-left font-medium px-4 py-2">Created</th>
                  <th className="text-left font-medium px-4 py-2">Received</th>
                  <th className="text-left font-medium px-4 py-2">Status</th>
                  <th className="text-right font-medium px-4 py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">PO-{po.id}</td>
                    <td className="px-4 py-2 font-medium">{po.supplier_name}</td>
                    <td className="px-4 py-2 text-muted-foreground">{po.product_name}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{po.quantity}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">${po.unit_price.toFixed(2)}</td>
                    <td className="px-4 py-2 text-right tabular-nums font-semibold">${po.total_amount.toFixed(2)}</td>
                    <td className="px-4 py-2 text-muted-foreground">{po.created_at.replace("T", " ").slice(0, 10)}</td>
                    <td className="px-4 py-2 text-muted-foreground">{po.received_at ? po.received_at.replace("T", " ").slice(0, 10) : "—"}</td>
                    <td className="px-4 py-2">
                      <StatusPill className={statusColors[po.status] || "bg-muted text-muted-foreground"}>{po.status}</StatusPill>
                    </td>
                    <td className="px-4 py-2 pr-4 text-right">
                      {po.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() => handleReceivePurchaseOrder(po.id)}
                          className="h-6 text-[11px] gap-1 bg-success hover:bg-success/90 text-success-foreground"
                        >
                          <PackageCheck className="h-3 w-3" /> Receive
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
                {purchaseOrders.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      No purchase orders found.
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
            setPoSupplierId("");
            setPoProductId("");
            setPoQuantity("");
            setPoUnitPrice("");
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px]">
          <form onSubmit={handleCreatePurchaseOrder}>
            <DialogHeader>
              <DialogTitle>Create Purchase Order</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="poSupplier" className="text-right text-[13px]">
                  Supplier
                </Label>
                <select
                  id="poSupplier"
                  value={poSupplierId}
                  onChange={(e) => setPoSupplierId(e.target.value)}
                  className="col-span-3 h-8 px-2 rounded-md border border-input bg-background text-[13px]"
                  required
                >
                  <option value="">Select supplier...</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.company_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="poProduct" className="text-right text-[13px]">
                  Product
                </Label>
                <select
                  id="poProduct"
                  value={poProductId}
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
                <Label htmlFor="poQuantity" className="text-right text-[13px]">
                  Quantity
                </Label>
                <Input
                  id="poQuantity"
                  type="number"
                  placeholder="Order quantity"
                  value={poQuantity}
                  onChange={(e) => setPoQuantity(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="poUnitPrice" className="text-right text-[13px]">
                  Unit Cost ($)
                </Label>
                <Input
                  id="poUnitPrice"
                  type="number"
                  step="0.01"
                  placeholder="Cost price"
                  value={poUnitPrice}
                  onChange={(e) => setPoUnitPrice(e.target.value)}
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
                Create PO
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}