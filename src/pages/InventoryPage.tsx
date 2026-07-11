import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Product } from "../types";
import { TopBar } from "@/components/warehouse/TopBar";
import { Panel, StatusPill } from "@/components/warehouse/Panel";
import { StatCard } from "@/components/warehouse/StatCard";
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
import { Boxes, AlertTriangle, PackageX, Warehouse, Plus } from "lucide-react";
import { toast } from "sonner";

interface InventoryView {
  product_id: number;
  product_name: string;
  sku: string;
  current_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryView[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Adjustment form states
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);
  const [adjustProductId, setAdjustProductId] = useState("");
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState("ADJUSTMENT");
  const [adjustReason, setAdjustReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function loadInventory() {
    try {
      setInventory(await invoke<InventoryView[]>("get_inventory"));
    } catch (err) {
      setError(String(err));
    }
  }
  async function loadProducts() {
    try {
      setProducts(await invoke<Product[]>("get_products"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadInventory();
    loadProducts();
  }, []);

  async function handleAdjustStock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!adjustProductId || !adjustAmount) return;
    try {
      const delta = parseInt(adjustAmount);
      await invoke("adjust_stock", {
        productId: parseInt(adjustProductId),
        delta: delta,
        movementType: adjustType,
        reason: adjustReason || null,
      });
      toast.success(`Successfully adjusted stock by ${delta > 0 ? "+" : ""}${delta}`);
      setAdjustProductId("");
      setAdjustAmount("");
      setAdjustReason("");
      setIsAdjustOpen(false);
      await loadInventory();
    } catch (err) {
      setError(String(err));
      toast.error(`Adjustment failed: ${err}`);
    }
  }

  // Stat computations
  const totalUnits = inventory.reduce((sum, i) => sum + i.current_quantity, 0);
  const totalAvailable = inventory.reduce((sum, i) => sum + i.available_quantity, 0);
  
  const lowStockCount = inventory.filter((inv) => {
    const prod = products.find((p) => p.id === inv.product_id);
    return prod && inv.current_quantity > 0 && inv.current_quantity < prod.minimum_stock;
  }).length;

  const outOfStockCount = inventory.filter((inv) => inv.current_quantity === 0).length;

  function getStockState(inv: InventoryView) {
    const prod = products.find((p) => p.id === inv.product_id);
    const min = prod ? prod.minimum_stock : 0;
    if (inv.current_quantity === 0) return { label: "OUT", cls: "bg-destructive-soft text-destructive" };
    if (inv.current_quantity < min) return { label: "LOW", cls: "bg-warning-soft text-warning-foreground" };
    return { label: "OK", cls: "bg-success-soft text-success" };
  }

  return (
    <>
      <TopBar
        title="Inventory"
        subtitle="On-hand across all locations"
        action={
          <Button
            size="sm"
            onClick={() => {
              setError(null);
              setIsAdjustOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> Adjust Stock
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 space-y-5 overflow-y-auto">
        {error && (
          <div className="p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard icon={Boxes} label="Total Units" value={totalUnits.toLocaleString()} tone="primary" />
          <StatCard icon={Warehouse} label="Available Units" value={totalAvailable.toLocaleString()} hint={`${totalUnits - totalAvailable} reserved`} tone="success" />
          <StatCard icon={AlertTriangle} label="Low Stock SKUs" value={String(lowStockCount)} tone="warning" />
          <StatCard icon={PackageX} label="Out of Stock SKUs" value={String(outOfStockCount)} tone="destructive" />
        </div>

        <Panel title="Inventory Ledger" subtitle="Per SKU on-hand status" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">SKU</th>
                  <th className="text-left font-medium px-4 py-2">Product Name</th>
                  <th className="text-right font-medium px-4 py-2">Current Qty</th>
                  <th className="text-right font-medium px-4 py-2">Reserved Qty</th>
                  <th className="text-right font-medium px-4 py-2">Available Qty</th>
                  <th className="text-right font-medium px-4 py-2">Min Alert Threshold</th>
                  <th className="text-left font-medium px-4 py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((inv) => {
                  const s = getStockState(inv);
                  const prod = products.find((p) => p.id === inv.product_id);
                  return (
                    <tr key={inv.product_id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">{inv.sku}</td>
                      <td className="px-4 py-2 font-medium">{inv.product_name}</td>
                      <td className="px-4 py-2 text-right tabular-nums font-semibold">{inv.current_quantity}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">{inv.reserved_quantity}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-success font-medium">{inv.available_quantity}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">{prod ? prod.minimum_stock : 0}</td>
                      <td className="px-4 py-2 pr-4">
                        <StatusPill className={s.cls}>{s.label}</StatusPill>
                      </td>
                    </tr>
                  );
                })}
                {inventory.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No stock records found in the inventory ledger.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      </main>

      {/* ADJUSTMENT DIALOG */}
      <Dialog
        open={isAdjustOpen}
        onOpenChange={(open) => {
          setIsAdjustOpen(open);
          if (!open) {
            setAdjustProductId("");
            setAdjustAmount("");
            setAdjustReason("");
          }
        }}
      >
        <DialogContent className="sm:max-w-[440px]">
          <form onSubmit={handleAdjustStock}>
            <DialogHeader>
              <DialogTitle>Adjust Stock Level</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="adjustProduct" className="text-right text-[13px]">
                  Product
                </Label>
                <select
                  id="adjustProduct"
                  value={adjustProductId}
                  onChange={(e) => setAdjustProductId(e.target.value)}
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
                <Label htmlFor="adjustAmount" className="text-right text-[13px]">
                  Amount
                </Label>
                <Input
                  id="adjustAmount"
                  type="number"
                  placeholder="e.g. +50 or -15"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="adjustType" className="text-right text-[13px]">
                  Type
                </Label>
                <select
                  id="adjustType"
                  value={adjustType}
                  onChange={(e) => setAdjustType(e.target.value)}
                  className="col-span-3 h-8 px-2 rounded-md border border-input bg-background text-[13px]"
                >
                  <option value="ADJUSTMENT">ADJUSTMENT</option>
                  <option value="IN">IN (Purchase/Return)</option>
                  <option value="OUT">OUT (Shrinkage/Damage)</option>
                </select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="adjustReason" className="text-right text-[13px]">
                  Reason
                </Label>
                <Input
                  id="adjustReason"
                  placeholder="e.g. damaged stock, manual count"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAdjustOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Apply Adjustment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}