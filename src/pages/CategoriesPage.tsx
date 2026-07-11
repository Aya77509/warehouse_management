import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Category, NewCategory, UpdateCategory, Product } from "../types";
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

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadData() {
    try {
      const cats = await invoke<Category[]>("get_categories");
      const prods = await invoke<Product[]>("get_products");
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setEditingId(null);
    setCategoryName("");
    setError(null);
  }

  function startEdit(c: Category) {
    setEditingId(c.id);
    setCategoryName(c.name);
    setIsFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId !== null) {
        const updated: UpdateCategory = { id: editingId, name: categoryName };
        await invoke("update_category", { category: updated });
        toast.success(`Updated category to "${categoryName}"`);
      } else {
        const created: NewCategory = { name: categoryName };
        await invoke("add_category", { category: created });
        toast.success(`Created category "${categoryName}"`);
      }
      setIsFormOpen(false);
      resetForm();
      await loadData();
    } catch (err) {
      setError(String(err));
      toast.error(`Error: ${err}`);
    }
  }

  async function handleDelete(c: Category) {
    const productCount = products.filter((p) => p.category_id === c.id).length;
    if (productCount > 0) {
      toast.error(`Cannot delete "${c.name}"`, {
        description: `${productCount} product${productCount === 1 ? "" : "s"} still use this category. Reassign or remove them first.`,
      });
      return;
    }

    if (!confirm(`Are you sure you want to delete category "${c.name}"?`)) return;
    setError(null);
    try {
      await invoke("delete_category", { categoryId: c.id });
      toast.success(`Deleted category "${c.name}"`);
      await loadData();
    } catch (err) {
      setError(String(err));
      toast.error(`Error deleting category: ${err}`);
    }
  }

  return (
    <>
      <TopBar
        title="Categories"
        subtitle={`${categories.length} categories`}
        action={
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setIsFormOpen(true);
            }}
            className="h-8 text-[12.5px] gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" /> New Category
          </Button>
        }
      />

      <main className="flex-1 px-6 py-5 overflow-y-auto">
        {error && (
          <div className="mb-4 p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium">
            Error: {error}
          </div>
        )}

        <Panel title="All categories" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead className="text-[11px] uppercase text-muted-foreground tracking-wide bg-muted/40">
                <tr className="border-b border-border">
                  <th className="text-left font-medium px-4 py-2">ID</th>
                  <th className="text-left font-medium px-4 py-2">Name</th>
                  <th className="text-right font-medium px-4 py-2">Products Count</th>
                  <th className="text-right font-medium px-4 py-2 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => {
                  const productCount = products.filter((p) => p.category_id === c.id).length;
                  return (
                    <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/40">
                      <td className="px-4 py-2 font-mono text-muted-foreground">#{c.id}</td>
                      <td className="px-4 py-2 font-medium">{c.name}</td>
                      <td className="px-4 py-2 text-right tabular-nums font-semibold">{productCount}</td>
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
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                      No categories found.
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
        <DialogContent className="sm:max-w-[420px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingId !== null ? "Edit Category" : "Add Category"}</DialogTitle>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="categoryName" className="text-right text-[13px]">
                  Name
                </Label>
                <Input
                  id="categoryName"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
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
                {editingId !== null ? "Save Changes" : "Add Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}