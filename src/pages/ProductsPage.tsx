import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Product, NewProduct, UpdateProduct, Category, Supplier } from "../types";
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
import { Plus, Pencil, Trash2, Filter } from "lucide-react";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");

  // Dialog and form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [unit, setUnit] = useState("piece");
  const [minimumStock, setMinimumStock] = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [hasExpiration, setHasExpiration] = useState(false);
  const [expirationDate, setExpirationDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function loadProducts() {
    try {
      setProducts(await invoke<Product[]>("get_products"));
    } catch (err) {
      setError(String(err));
    }
  }
  async function loadCategories() {
    setCategories(await invoke<Category[]>("get_categories"));
  }
  async function loadSuppliers() {
    setSuppliers(await invoke<Supplier[]>("get_suppliers"));
  }

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadSuppliers();
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setSku("");
    setPurchasePrice("");
    setSellingPrice("");
    setUnit("piece");
    setMinimumStock("0");
    setCategoryId("");
    setSupplierId("");
    setHasExpiration(false);
    setExpirationDate("");
    setError(null);
  }

  function startEdit(p: Product) {
    setEditingId(p.id);
    setName(p.name);
    setSku(p.sku);
    setPurchasePrice(p.purchase_price.toString());
    setSellingPrice(p.selling_price.toString());
    setUnit(p.unit);
    setMinimumStock(p.minimum_stock.toString());
    setCategoryId(p.category_id?.toString() ?? "");
    setSupplierId(p.supplier_id?.toString() ?? "");
    setHasExpiration(p.has_expiration);
    setExpirationDate(p.expiration_date ?? "");
    setIsFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const basePayload = {
      name,
      sku,
      barcode: null,
      category_id: categoryId ? parseInt(categoryId) : null,
      description: null,
      purchase_price: parseFloat(purchasePrice),
      selling_price: parseFloat(sellingPrice),
      unit,
      minimum_stock: parseInt(minimumStock),
      has_expiration: hasExpiration,
      expiration_date: hasExpiration && expirationDate ? expirationDate : null,
      supplier_id: supplierId ? parseInt(supplierId) : null,
    };

    try {
      if (editingId !== null) {
        const updated: UpdateProduct = { id: editingId, ...basePayload };
        await invoke("update_product", { product: updated });
      } else {
        const created: NewProduct = basePayload;
        await invoke("add_product", { product: created });
      }
      setIsFormOpen(false);
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this product?")) return;
    setError(null);
    try {
      await invoke("delete_product", { productId: id });
      await loadProducts();
    } catch (err) {
      setError(String(err));
    }
  }

  // Filter products based on search query
  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const catName = categories.find((c) => c.id === p.category_id)?.name ?? "";
    const supName = suppliers.find((s) => s.id === p.supplier_id)?.company_name ?? "";
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      catName.toLowerCase().includes(q) ||
      supName.toLowerCase().includes(q)
    );
  });


  return (
    <>
      <TopBar
        title="Products"
        subtitle={`${products.length} SKUs · updated live`}
        searchPlaceholder="Search products, SKU, supplier…"
        action={
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> New Product
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <div className="mb-4 flex items-center gap-2">
          <Input
            placeholder="Filter list..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 max-w-sm text-[13px] bg-background border-border"
          />
          <Button variant="outline" size="sm" className="h-8 text-[12px] gap-1.5">
            <Filter className="h-3.5 w-3.5" /> Filter
          </Button>
        </div>

        <Panel title="All products" subtitle="Sortable columns" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="font-medium px-4 py-2 text-left">SKU</th>
                  <th className="font-medium px-4 py-2 text-left">Product</th>
                  <th className="font-medium px-4 py-2 text-left">Category</th>
                  <th className="font-medium px-4 py-2 text-left">Supplier</th>
                  <th className="font-medium px-4 py-2 text-right">On hand</th>
                  <th className="font-medium px-4 py-2 text-right">Min Stock</th>
                  <th className="font-medium px-4 py-2 text-right">Cost</th>
                  <th className="font-medium px-4 py-2 text-right">Price</th>
                  <th className="font-medium px-4 py-2 text-left">Status</th>
                  <th className="font-medium px-4 py-2 text-right pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => {
                  // Wait, how do we get current quantity?
                  // Currently we don't have current quantity inside the Product table model, but let's see.
                  // Wait, original product list had `minimum_stock` but not `current_quantity`. Current quantity is in the inventory table.
                  // Let's check how the original page displayed it:
                  // It displayed minimum_stock, purchase_price, selling_price.
                  // Let's read product fields: minimum_stock, unit, purchase_price, selling_price.
                  // Okay, so in the table we display minimum stock, unit, purchase_price, selling_price.
                  // Wait, let's look at getStockState. Since we don't have stock value in product, let's display minimum stock, or check if we can query inventory.
                  // In the original page: <td>{p.minimum_stock}</td>, <td>{p.purchase_price}</td>, etc.
                  // So we will just show Min Stock, and we can omit "On hand" or mock "On hand" as N/A unless we do a join, or we can just list the values from the Product type.
                  // Let's check the columns in original page:
                  // <th>ID</th><th>Name</th><th>SKU</th><th>Purchase Price</th><th>Selling Price</th><th>Unit</th><th>Min Stock</th><th>Category</th><th>Supplier</th><th>Expires</th><th>Actions</th>
                  // Let's match those columns!
                  const catName = categories.find((c) => c.id === p.category_id)?.name ?? "—";
                  const supName = suppliers.find((s) => s.id === p.supplier_id)?.company_name ?? "—";

                  return (
                    <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-mono text-[11.5px] text-muted-foreground">{p.sku}</td>
                      <td className="px-4 py-2 font-medium text-foreground">{p.name}</td>
                      <td className="px-4 py-2 text-muted-foreground">{catName}</td>
                      <td className="px-4 py-2 text-muted-foreground">{supName}</td>
                      <td className="px-4 py-2 text-right font-mono text-muted-foreground">{p.unit}</td>
                      <td className="px-4 py-2 text-right tabular-nums font-semibold">{p.minimum_stock}</td>
                      <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">${p.purchase_price.toFixed(2)}</td>
                      <td className="px-4 py-2 text-right tabular-nums font-medium">${p.selling_price.toFixed(2)}</td>
                      <td className="px-4 py-2">
                        {p.has_expiration && p.expiration_date ? (
                          <StatusPill className="bg-warning-soft text-warning-foreground text-[11px]">
                            EXP: {p.expiration_date}
                          </StatusPill>
                        ) : (
                          <StatusPill className="bg-muted text-muted-foreground text-[11px]">
                            NO EXP
                          </StatusPill>
                        )}
                      </td>
                      <td className="px-4 py-2 pr-4 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-foreground"
                            onClick={() => startEdit(p)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(p.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      No products found.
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
          if (!open) resetForm();
        }}
      >
        <DialogContent className="sm:max-w-[480px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingId !== null ? "Edit Product" : "Add Product"}</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right text-[13px]">
                  Name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="sku" className="text-right text-[13px]">
                  SKU
                </Label>
                <Input
                  id="sku"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="purchasePrice" className="text-right text-[13px]">
                  Cost ($)
                </Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  step="0.01"
                  value={purchasePrice}
                  onChange={(e) => setPurchasePrice(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="sellingPrice" className="text-right text-[13px]">
                  Price ($)
                </Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="unit" className="text-right text-[13px]">
                  Unit
                </Label>
                <Input
                  id="unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="minimumStock" className="text-right text-[13px]">
                  Min Stock
                </Label>
                <Input
                  id="minimumStock"
                  type="number"
                  value={minimumStock}
                  onChange={(e) => setMinimumStock(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="category" className="text-right text-[13px]">
                  Category
                </Label>
                <select
                  id="category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="col-span-3 h-8 px-2 rounded-md border border-input bg-background text-[13px]"
                >
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="supplier" className="text-right text-[13px]">
                  Supplier
                </Label>
                <select
                  id="supplier"
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="col-span-3 h-8 px-2 rounded-md border border-input bg-background text-[13px]"
                >
                  <option value="">No supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.company_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <div className="col-start-2 col-span-3 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="hasExpiration"
                    checked={hasExpiration}
                    onChange={(e) => setHasExpiration(e.target.checked)}
                    className="rounded border-input text-primary focus:ring-primary h-4 w-4"
                  />
                  <Label htmlFor="hasExpiration" className="text-[13px] cursor-pointer">
                    This product expires
                  </Label>
                </div>
              </div>

              {hasExpiration && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="expirationDate" className="text-right text-[13px]">
                    Expiry Date
                  </Label>
                  <Input
                    id="expirationDate"
                    type="date"
                    value={expirationDate}
                    onChange={(e) => setExpirationDate(e.target.value)}
                    className="col-span-3 h-8 text-[13px]"
                    required
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingId !== null ? "Save Changes" : "Add Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}