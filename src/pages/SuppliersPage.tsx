import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Supplier, NewSupplier, UpdateSupplier, Product, PurchaseOrder } from "../types";
import { TopBar } from "@/components/warehouse/TopBar";
import { Panel } from "@/components/warehouse/Panel";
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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    try {
      setSuppliers(await invoke<Supplier[]>("get_suppliers"));
      setProducts(await invoke<Product[]>("get_products"));
      setPurchaseOrders(await invoke<PurchaseOrder[]>("get_purchase_orders"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setCompanyName("");
    setContactPerson("");
    setPhone("");
    setEmail("");
    setAddress("");
    setError(null);
  }

  function startEdit(s: Supplier) {
    setEditingId(s.id);
    setCompanyName(s.company_name);
    setContactPerson(s.contact_person ?? "");
    setPhone(s.phone ?? "");
    setEmail(s.email ?? "");
    setAddress(s.address ?? "");
    setIsFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const basePayload = {
      company_name: companyName,
      contact_person: contactPerson || null,
      phone: phone || null,
      email: email || null,
      address: address || null,
    };

    try {
      if (editingId !== null) {
        const updated: UpdateSupplier = { id: editingId, ...basePayload };
        await invoke("update_supplier", { supplier: updated });
        toast.success(`Updated supplier "${companyName}"`);
      } else {
        const created: NewSupplier = basePayload;
        await invoke("add_supplier", { supplier: created });
        toast.success(`Added supplier "${companyName}"`);
      }
      setIsFormOpen(false);
      resetForm();
      await loadData();
    } catch (err) {
      setError(String(err));
      toast.error(`Error: ${err}`);
    }
  }

  async function handleDelete(s: Supplier) {
    const hasProducts = products.some((p) => p.supplier_id === s.id);
    const hasOrders = purchaseOrders.some((po) => po.supplier_id === s.id);

    if (hasProducts || hasOrders) {
      toast.error(`Cannot delete "${s.company_name}"`, {
        description: `This supplier still has products or purchase orders linked to it.`,
      });
      return;
    }

    if (!confirm(`Are you sure you want to delete supplier "${s.company_name}"?`)) return;
    setError(null);
    try {
      await invoke("delete_supplier", { supplierId: s.id });
      toast.success(`Deleted supplier "${s.company_name}"`);
      await loadData();
    } catch (err) {
      setError(String(err));
      toast.error(`Error deleting supplier: ${err}`);
    }
  }

  return (
    <>
      <TopBar
        title="Suppliers"
        subtitle={`${suppliers.length} suppliers`}
        action={
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> New Supplier
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <Panel title="All suppliers" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">Company Name</th>
                  <th className="text-left font-medium px-4 py-2">Contact Person</th>
                  <th className="text-left font-medium px-4 py-2">Email</th>
                  <th className="text-left font-medium px-4 py-2">Phone</th>
                  <th className="text-right font-medium px-4 py-2">Products</th>
                  <th className="text-right font-medium px-4 py-2">Open POs</th>
                  <th className="text-right font-medium px-4 py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => {
                  const productsCount = products.filter((p) => p.supplier_id === s.id).length;
                  const openPOsCount = purchaseOrders.filter(
                    (po) => po.supplier_id === s.id && po.status === "PENDING"
                  ).length;

                  return (
                    <tr key={s.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-medium">{s.company_name}</td>
                      <td className="px-4 py-2 text-muted-foreground">{s.contact_person ?? "—"}</td>
                      <td className="px-4 py-2 text-muted-foreground">{s.email ?? "—"}</td>
                      <td className="px-4 py-2 text-muted-foreground font-mono text-[11.5px]">{s.phone ?? "—"}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{productsCount}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{openPOsCount}</td>
                      <td className="px-4 py-2 pr-4 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-foreground"
                            onClick={() => startEdit(s)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(s)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {suppliers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No suppliers found.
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
              <DialogTitle>{editingId !== null ? "Edit Supplier" : "Add Supplier"}</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="companyName" className="text-right text-[13px]">
                  Company Name
                </Label>
                <Input
                  id="companyName"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="contactPerson" className="text-right text-[13px]">
                  Contact Person
                </Label>
                <Input
                  id="contactPerson"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right text-[13px]">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right text-[13px]">
                  Phone
                </Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-right text-[13px]">
                  Address
                </Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingId !== null ? "Save Changes" : "Add Supplier"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}