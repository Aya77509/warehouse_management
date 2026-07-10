import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { SalesOrder, NewSalesOrder, Customer, Product } from "../types";

export default function SalesOrdersPage() {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [soCustomerId, setSoCustomerId] = useState("");
  const [soProductId, setSoProductId] = useState("");
  const [soQuantity, setSoQuantity] = useState("");
  const [soUnitPrice, setSoUnitPrice] = useState("");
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
    invoke<Customer[]>("get_customers").then(setCustomers);
    invoke<Product[]>("get_products").then(setProducts);
  }, []);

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
      setSoCustomerId(""); setSoProductId(""); setSoQuantity(""); setSoUnitPrice("");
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
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div>
      <h1>Sales Orders</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleCreateSalesOrder} style={{ marginBottom: "1rem" }}>
        <select value={soCustomerId} onChange={(e) => setSoCustomerId(e.target.value)} required>
          <option value="">Select customer</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={soProductId} onChange={(e) => setSoProductId(e.target.value)} required>
          <option value="">Select product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input placeholder="Quantity" type="number" value={soQuantity} onChange={(e) => setSoQuantity(e.target.value)} required />
        <input placeholder="Unit Price" type="number" step="0.01" value={soUnitPrice} onChange={(e) => setSoUnitPrice(e.target.value)} required />
        <button type="submit">Create Sales Order</button>
      </form>
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th><th>Customer</th><th>Product</th><th>Qty</th><th>Unit Price</th>
            <th>Total</th><th>Status</th><th>Created</th><th>Shipped</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {salesOrders.map((so) => (
            <tr key={so.id}>
              <td>{so.id}</td><td>{so.customer_name}</td><td>{so.product_name}</td>
              <td>{so.quantity}</td><td>{so.unit_price}</td><td>{so.total_amount.toFixed(2)}</td>
              <td>{so.status}</td><td>{so.created_at}</td><td>{so.shipped_at ?? "-"}</td>
              <td>
                {so.status === "PENDING" && (
                  <button onClick={() => handleShipSalesOrder(so.id)}>Mark as Shipped</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}