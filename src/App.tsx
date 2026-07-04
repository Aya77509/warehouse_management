import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  Product,
  NewProduct,
  Category,
  NewCategory,
  Supplier,
  NewSupplier,
  StockMovement,
  PurchaseOrder,
  NewPurchaseOrder,
  SalesOrder,
  NewSalesOrder,
} from "./types";

interface InventoryView {
  product_id: number;
  product_name: string;
  sku: string;
  current_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [inventory, setInventory] = useState<InventoryView[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);

  // Product form state
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [unit, setUnit] = useState("piece");
  const [minimumStock, setMinimumStock] = useState("0");
  const [categoryId, setCategoryId] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string>("");
  const [hasExpiration, setHasExpiration] = useState(false);
  const [expirationDate, setExpirationDate] = useState("");

  // Category form state
  const [categoryName, setCategoryName] = useState("");

  // Supplier form state
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  // Stock adjustment state
  const [adjustProductId, setAdjustProductId] = useState<string>("");
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustType, setAdjustType] = useState("ADJUSTMENT");
  const [adjustReason, setAdjustReason] = useState("");

  // Purchase order form state
  const [poSupplierId, setPoSupplierId] = useState("");
  const [poProductId, setPoProductId] = useState("");
  const [poQuantity, setPoQuantity] = useState("");
  const [poUnitPrice, setPoUnitPrice] = useState("");

  // Sales order form state
  const [soCustomerName, setSoCustomerName] = useState("");
  const [soProductId, setSoProductId] = useState("");
  const [soQuantity, setSoQuantity] = useState("");
  const [soUnitPrice, setSoUnitPrice] = useState("");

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

  async function loadInventory() {
    try {
      setInventory(await invoke<InventoryView[]>("get_inventory"));
    } catch (err) {
      setError(String(err));
    }
  }

  async function loadMovements() {
    try {
      setMovements(await invoke<StockMovement[]>("get_stock_movements"));
    } catch (err) {
      setError(String(err));
    }
  }

  async function loadPurchaseOrders() {
    try {
      setPurchaseOrders(await invoke<PurchaseOrder[]>("get_purchase_orders"));
    } catch (err) {
      setError(String(err));
    }
  }

  async function loadSalesOrders() {
    try {
      setSalesOrders(await invoke<SalesOrder[]>("get_sales_orders"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadProducts();
    loadCategories();
    loadSuppliers();
    loadInventory();
    loadMovements();
    loadPurchaseOrders();
    loadSalesOrders();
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
      has_expiration: hasExpiration,
      expiration_date: hasExpiration && expirationDate ? expirationDate : null,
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
      setHasExpiration(false);
      setExpirationDate("");
      await loadProducts();
      await loadInventory();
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

  async function handleAdjustStock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!adjustProductId || !adjustAmount) return;

    try {
      await invoke("adjust_stock", {
        productId: parseInt(adjustProductId),
        delta: parseInt(adjustAmount),
        movementType: adjustType,
        reason: adjustReason || null,
      });
      setAdjustProductId("");
      setAdjustAmount("");
      setAdjustReason("");
      await loadInventory();
      await loadMovements();
    } catch (err) {
      setError(String(err));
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
      setPoSupplierId("");
      setPoProductId("");
      setPoQuantity("");
      setPoUnitPrice("");
      await loadPurchaseOrders();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleReceivePurchaseOrder(poId: number) {
    setError(null);
    try {
      await invoke("receive_purchase_order", { poId });
      await loadPurchaseOrders();
      await loadInventory();
      await loadMovements();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleCreateSalesOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const newSo: NewSalesOrder = {
      customer_name: soCustomerName,
      product_id: parseInt(soProductId),
      quantity: parseInt(soQuantity),
      unit_price: parseFloat(soUnitPrice),
    };

    try {
      await invoke("create_sales_order", { so: newSo });
      setSoCustomerName("");
      setSoProductId("");
      setSoQuantity("");
      setSoUnitPrice("");
      await loadSalesOrders();
    } catch (err) {
      setError(String(err));
    }
  }

  async function handleShipSalesOrder(soId: number) {
    setError(null);
    try {
      await invoke("ship_sales_order", { soId });
      await loadSalesOrders();
      await loadInventory();
      await loadMovements();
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
          <li key={s.id}>
            {s.company_name} {s.contact_person && `— ${s.contact_person}`}
          </li>
        ))}
      </ul>

      {/* PRODUCT */}
      <h2>Add Product</h2>
      <form onSubmit={handleAddProduct} style={{ marginBottom: "2rem" }}>
        <div>
          <input
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <input
            placeholder="SKU"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            required
          />
        </div>
        <div>
          <input
            placeholder="Purchase Price"
            type="number"
            step="0.01"
            value={purchasePrice}
            onChange={(e) => setPurchasePrice(e.target.value)}
            required
          />
        </div>
        <div>
          <input
            placeholder="Selling Price"
            type="number"
            step="0.01"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            required
          />
        </div>
        <div>
          <input
            placeholder="Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
        </div>
        <div>
          <input
            placeholder="Minimum Stock"
            type="number"
            value={minimumStock}
            onChange={(e) => setMinimumStock(e.target.value)}
          />
        </div>
        <div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
          >
            <option value="">No supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.company_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label>
            <input
              type="checkbox"
              checked={hasExpiration}
              onChange={(e) => setHasExpiration(e.target.checked)}
            />{" "}
            This product expires
          </label>
        </div>
        {hasExpiration && (
          <div>
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              required
            />
          </div>
        )}
        <button type="submit">Add Product</button>
      </form>

      <h2>Product List</h2>
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>SKU</th>
            <th>Purchase Price</th>
            <th>Selling Price</th>
            <th>Unit</th>
            <th>Min Stock</th>
            <th>Category</th>
            <th>Supplier</th>
            <th>Expires</th>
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
              <td>{suppliers.find((s) => s.id === p.supplier_id)?.company_name ?? "-"}</td>
              <td>{p.has_expiration ? (p.expiration_date ?? "no date set") : "N/A"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* INVENTORY */}
      <h2>Inventory</h2>
      <form onSubmit={handleAdjustStock} style={{ marginBottom: "1rem" }}>
        <select
          value={adjustProductId}
          onChange={(e) => setAdjustProductId(e.target.value)}
          required
        >
          <option value="">Select product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Amount (+50 or -5)"
          type="number"
          value={adjustAmount}
          onChange={(e) => setAdjustAmount(e.target.value)}
          required
        />
        <select value={adjustType} onChange={(e) => setAdjustType(e.target.value)}>
          <option value="IN">IN</option>
          <option value="OUT">OUT</option>
          <option value="ADJUSTMENT">ADJUSTMENT</option>
        </select>
        <input
          placeholder="Reason (optional)"
          value={adjustReason}
          onChange={(e) => setAdjustReason(e.target.value)}
        />
        <button type="submit">Adjust Stock</button>
      </form>

      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>Product</th>
            <th>SKU</th>
            <th>Current Qty</th>
            <th>Reserved Qty</th>
            <th>Available Qty</th>
          </tr>
        </thead>
        <tbody>
          {inventory.map((inv) => (
            <tr key={inv.product_id}>
              <td>{inv.product_name}</td>
              <td>{inv.sku}</td>
              <td>{inv.current_quantity}</td>
              <td>{inv.reserved_quantity}</td>
              <td>{inv.available_quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* STOCK MOVEMENT HISTORY */}
      <h2>Stock Movement History</h2>
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Product</th>
            <th>Type</th>
            <th>Change</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td>{m.created_at}</td>
              <td>{m.product_name}</td>
              <td>{m.movement_type}</td>
              <td>{m.change_amount > 0 ? `+${m.change_amount}` : m.change_amount}</td>
              <td>{m.reason ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* PURCHASE ORDERS */}
      <h2>Purchase Orders</h2>
      <form onSubmit={handleCreatePurchaseOrder} style={{ marginBottom: "1rem" }}>
        <select
          value={poSupplierId}
          onChange={(e) => setPoSupplierId(e.target.value)}
          required
        >
          <option value="">Select supplier</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>{s.company_name}</option>
          ))}
        </select>
        <select
          value={poProductId}
          onChange={(e) => setPoProductId(e.target.value)}
          required
        >
          <option value="">Select product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <input
          placeholder="Quantity"
          type="number"
          value={poQuantity}
          onChange={(e) => setPoQuantity(e.target.value)}
          required
        />
        <input
          placeholder="Unit Price"
          type="number"
          step="0.01"
          value={poUnitPrice}
          onChange={(e) => setPoUnitPrice(e.target.value)}
          required
        />
        <button type="submit">Create Purchase Order</button>
      </form>

      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Supplier</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Status</th>
            <th>Created</th>
            <th>Received</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {purchaseOrders.map((po) => (
            <tr key={po.id}>
              <td>{po.id}</td>
              <td>{po.supplier_name}</td>
              <td>{po.product_name}</td>
              <td>{po.quantity}</td>
              <td>{po.unit_price}</td>
              <td>{po.total_amount.toFixed(2)}</td>
              <td>{po.status}</td>
              <td>{po.created_at}</td>
              <td>{po.received_at ?? "-"}</td>
              <td>
                {po.status === "PENDING" && (
                  <button onClick={() => handleReceivePurchaseOrder(po.id)}>
                    Mark as Received
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* SALES ORDERS */}
      <h2>Sales Orders</h2>
      <form onSubmit={handleCreateSalesOrder} style={{ marginBottom: "1rem" }}>
        <input
          placeholder="Customer Name"
          value={soCustomerName}
          onChange={(e) => setSoCustomerName(e.target.value)}
          required
        />
        <select
          value={soProductId}
          onChange={(e) => setSoProductId(e.target.value)}
          required
        >
          <option value="">Select product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <input
          placeholder="Quantity"
          type="number"
          value={soQuantity}
          onChange={(e) => setSoQuantity(e.target.value)}
          required
        />
        <input
          placeholder="Unit Price"
          type="number"
          step="0.01"
          value={soUnitPrice}
          onChange={(e) => setSoUnitPrice(e.target.value)}
          required
        />
        <button type="submit">Create Sales Order</button>
      </form>

      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
            <th>Status</th>
            <th>Created</th>
            <th>Shipped</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {salesOrders.map((so) => (
            <tr key={so.id}>
              <td>{so.id}</td>
              <td>{so.customer_name}</td>
              <td>{so.product_name}</td>
              <td>{so.quantity}</td>
              <td>{so.unit_price}</td>
              <td>{so.total_amount.toFixed(2)}</td>
              <td>{so.status}</td>
              <td>{so.created_at}</td>
              <td>{so.shipped_at ?? "-"}</td>
              <td>
                {so.status === "PENDING" && (
                  <button onClick={() => handleShipSalesOrder(so.id)}>
                    Mark as Shipped
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;