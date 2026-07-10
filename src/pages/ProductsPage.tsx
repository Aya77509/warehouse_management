import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Product, NewProduct, UpdateProduct, Category, Supplier } from "../types";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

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
    setName(""); setSku(""); setPurchasePrice(""); setSellingPrice("");
    setMinimumStock("0"); setCategoryId(""); setSupplierId("");
    setHasExpiration(false); setExpirationDate("");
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
    window.scrollTo({ top: 0, behavior: "smooth" });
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
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleDelete(id: number) {
    setError(null);
    try {
      await invoke("delete_product", { productId: id });
      await loadProducts();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div>
      <h1>Products</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      <form onSubmit={handleSubmit} style={{ marginBottom: "2rem" }}>
        <h3>{editingId !== null ? `Editing Product #${editingId}` : "Add Product"}</h3>
        <div><input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div><input placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} required /></div>
        <div><input placeholder="Purchase Price" type="number" step="0.01" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} required /></div>
        <div><input placeholder="Selling Price" type="number" step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} required /></div>
        <div><input placeholder="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} /></div>
        <div><input placeholder="Minimum Stock" type="number" value={minimumStock} onChange={(e) => setMinimumStock(e.target.value)} /></div>
        <div>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">No supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.company_name}</option>)}
          </select>
        </div>
        <div>
          <label>
            <input type="checkbox" checked={hasExpiration} onChange={(e) => setHasExpiration(e.target.checked)} /> This product expires
          </label>
        </div>
        {hasExpiration && (
          <div><input type="date" value={expirationDate} onChange={(e) => setExpirationDate(e.target.value)} required /></div>
        )}
        <button type="submit">{editingId !== null ? "Save Changes" : "Add Product"}</button>
        {editingId !== null && (
          <button type="button" onClick={resetForm} style={{ marginLeft: "8px" }}>
            Cancel
          </button>
        )}
      </form>

      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>SKU</th><th>Purchase Price</th><th>Selling Price</th>
            <th>Unit</th><th>Min Stock</th><th>Category</th><th>Supplier</th><th>Expires</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td><td>{p.name}</td><td>{p.sku}</td><td>{p.purchase_price}</td>
              <td>{p.selling_price}</td><td>{p.unit}</td><td>{p.minimum_stock}</td>
              <td>{categories.find((c) => c.id === p.category_id)?.name ?? "-"}</td>
              <td>{suppliers.find((s) => s.id === p.supplier_id)?.company_name ?? "-"}</td>
              <td>{p.has_expiration ? (p.expiration_date ?? "no date set") : "N/A"}</td>
              <td>
                <button onClick={() => startEdit(p)}>Edit</button>{" "}
                <button onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}