import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Product, NewProduct, Category, NewCategory, Supplier, NewSupplier } from "./types";

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  // Product form state
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [unit, setUnit] = useState("piece");
  const [minimumStock, setMinimumStock] = useState("0");
  const [categoryId, setCategoryId] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string>("");

  // Category form state
  const [categoryName, setCategoryName] = useState("");

  // Supplier form state
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [error, setError] = useState<string | null>(null);

  async function loadProducts() {
    try {
      setProducts(await invoke<Product[]>("get_products"));
    } catch (err) {
      setError(String(err));
    }
  }

  async function loadCategories() {
    try {
      setCategories(await invoke<Category[]>("get_categories"));
    } catch (err) {
      setError(String(err));
    }
  }

  async function loadSuppliers() {
    try {
      setSuppliers(await invoke<Supplier[]>("get_suppliers"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadSuppliers();
  }, []);

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const newProduct: NewProduct = {
      name,
      sku,
      barcode: null,
      category_id: categoryId ? parseInt(categoryId) : null,
      description: null,
      purchase_price: parseFloat(purchasePrice),
      selling_price: parseFloat(sellingPrice),
      unit,
      minimum_stock: parseInt(minimumStock),
      has_expiration: false,
      supplier_id: supplierId ? parseInt(supplierId) : null,
    };

    try {
      await invoke("add_product", { product: newProduct });
      setName("");
      setSku("");
      setPurchasePrice("");
      setSellingPrice("");
      setMinimumStock("0");
      setCategoryId("");
      setSupplierId("");
      await loadProducts();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const newCategory: NewCategory = { name: categoryName };
    try {
      await invoke("add_category", { category: newCategory });
      setCategoryName("");
      await loadCategories();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleAddSupplier(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const newSupplier: NewSupplier = {
      company_name: companyName,
      contact_person: contactPerson || null,
      phone: phone || null,
      email: email || null,
      address: null,
    };
    try {
      await invoke("add_supplier", { supplier: newSupplier });
      setCompanyName("");
      setContactPerson("");
      setPhone("");
      setEmail("");
      await loadSuppliers();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Warehouse ERP</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {/* CATEGORY */}
      <h2>Categories</h2>
      <form onSubmit={handleAddCategory} style={{ marginBottom: "1rem" }}>
        <input
          placeholder="Category name"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          required
        />
        <button type="submit">Add Category</button>
      </form>
      <ul>
        {categories.map((c) => (
          <li key={c.id}>{c.name}</li>
        ))}
      </ul>

      {/* SUPPLIER */}
      <h2>Suppliers</h2>
      <form onSubmit={handleAddSupplier} style={{ marginBottom: "1rem" }}>
        <input
          placeholder="Company Name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          required
        />
        <input
          placeholder="Contact Person"
          value={contactPerson}
          onChange={(e) => setContactPerson(e.target.value)}
        />
        <input
          placeholder="Phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit">Add Supplier</button>
      </form>
      <ul>
        {suppliers.map((s) => (
          <li key={s.id}>{s.company_name} {s.contact_person && `— ${s.contact_person}`}</li>
        ))}
      </ul>

      {/* PRODUCT */}
      <h2>Add Product</h2>
      <form onSubmit={handleAddProduct} style={{ marginBottom: "2rem" }}>
        <div>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <input placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} required />
        </div>
        <div>
          <input placeholder="Purchase Price" type="number" step="0.01" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} required />
        </div>
        <div>
          <input placeholder="Selling Price" type="number" step="0.01" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} required />
        </div>
        <div>
          <input placeholder="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} />
        </div>
        <div>
          <input placeholder="Minimum Stock" type="number" value={minimumStock} onChange={(e) => setMinimumStock(e.target.value)} />
        </div>
        <div>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">No supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.company_name}</option>
            ))}
          </select>
        </div>
        <button type="submit">Add Product</button>
      </form>

      <h2>Product List</h2>
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>SKU</th><th>Purchase Price</th>
            <th>Selling Price</th><th>Unit</th><th>Min Stock</th>
            <th>Category</th><th>Supplier</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.sku}</td>
              <td>{p.purchase_price}</td>
              <td>{p.selling_price}</td>
              <td>{p.unit}</td>
              <td>{p.minimum_stock}</td>
              <td>{categories.find((c) => c.id === p.category_id)?.name ?? "-"}</td>
              <td>{suppliers.find((s) => s.id === p.supplier_id)?.name ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;