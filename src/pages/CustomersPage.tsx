import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Customer, NewCustomer, UpdateCustomer, SalesOrder } from "../types";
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

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    try {
      setCustomers(await invoke<Customer[]>("get_customers"));
      setSalesOrders(await invoke<SalesOrder[]>("get_sales_orders"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setCustomerAddress("");
    setError(null);
  }

  function startEdit(c: Customer) {
    setEditingId(c.id);
    setCustomerName(c.name);
    setCustomerEmail(c.email ?? "");
    setCustomerPhone(c.phone ?? "");
    setCustomerAddress(c.address ?? "");
    setIsFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const basePayload = {
      name: customerName,
      email: customerEmail || null,
      phone: customerPhone || null,
      address: customerAddress || null,
    };

    try {
      if (editingId !== null) {
        const updated: UpdateCustomer = { id: editingId, ...basePayload };
        await invoke("update_customer", { customer: updated });
        toast.success(`Updated customer "${customerName}"`);
      } else {
        const created: NewCustomer = basePayload;
        await invoke("add_customer", { customer: created });
        toast.success(`Added customer "${customerName}"`);
      }
      setIsFormOpen(false);
      resetForm();
      await loadData();
    } catch (err) {
      setError(String(err));
      toast.error(`Error: ${err}`);
    }
  }

  async function handleDelete(c: Customer) {
    const hasOrders = salesOrders.some((so) => so.customer_id === c.id);

    if (hasOrders) {
      toast.error(`Cannot delete "${c.name}"`, {
        description: `This customer has sales orders associated with them.`,
      });
      return;
    }

    if (!confirm(`Are you sure you want to delete customer "${c.name}"?`)) return;
    setError(null);
    try {
      await invoke("delete_customer", { customerId: c.id });
      toast.success(`Deleted customer "${c.name}"`);
      await loadData();
    } catch (err) {
      setError(String(err));
      toast.error(`Error deleting customer: ${err}`);
    }
  }

  return (
    <>
      <TopBar
        title="Customers"
        subtitle={`${customers.length} customers`}
        action={
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> New Customer
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <Panel title="All customers" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">Name</th>
                  <th className="text-left font-medium px-4 py-2">Email</th>
                  <th className="text-left font-medium px-4 py-2">Phone</th>
                  <th className="text-left font-medium px-4 py-2">Address</th>
                  <th className="text-right font-medium px-4 py-2">Total Orders</th>
                  <th className="text-right font-medium px-4 py-2">Open SOs</th>
                  <th className="text-right font-medium px-4 py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => {
                  const ordersCount = salesOrders.filter((so) => so.customer_id === c.id).length;
                  const openSOsCount = salesOrders.filter(
                    (so) => so.customer_id === c.id && so.status === "PENDING"
                  ).length;

                  return (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-medium">{c.name}</td>
                      <td className="px-4 py-2 text-muted-foreground">{c.email ?? "—"}</td>
                      <td className="px-4 py-2 text-muted-foreground font-mono text-[11.5px]">{c.phone ?? "—"}</td>
                      <td className="px-4 py-2 text-muted-foreground">{c.address ?? "—"}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{ordersCount}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{openSOsCount}</td>
                      <td className="px-4 py-2 pr-4 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-foreground"
                            onClick={() => startEdit(c)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(c)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      No customers found.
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
              <DialogTitle>{editingId !== null ? "Edit Customer" : "Add Customer"}</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customerName" className="text-right text-[13px]">
                  Name
                </Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customerEmail" className="text-right text-[13px]">
                  Email
                </Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customerPhone" className="text-right text-[13px]">
                  Phone
                </Label>
                <Input
                  id="customerPhone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customerAddress" className="text-right text-[13px]">
                  Address
                </Label>
                <Input
                  id="customerAddress"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="col-span-3 h-8 text-[13px]"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" size="sm" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                {editingId !== null ? "Save Changes" : "Add Customer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}