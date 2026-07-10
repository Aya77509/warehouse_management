import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { PurchaseOrder, NewPurchaseOrder, Supplier, Product } from "../types";

export default function PurchaseOrdersPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [poSupplierId, setPoSupplierId] = useState("");
  const [poProductId, setPoProductId] = useState("");
  const [poQuantity, setPoQuantity] = useState("");
  const [poUnitPrice, setPoUnitPrice] = useState("");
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
    invoke<Supplier[]>("get_suppliers").then(setSuppliers);
    invoke<Product[]>("get_products").then(setProducts);
  }, []);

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
      setPoSupplierId(""); setPoProductId(""); setPoQuantity(""); setPoUnitPrice("");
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
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div>
      <h1>Purchase Orders</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleCreatePurchaseOrder} style={{ marginBottom: "1rem" }}>
        <select value={poSupplierId} onChange={(e) => setPoSupplierId(e.target.value)} required>
          <option value="">Select supplier</option>
          {suppliers.map((s) => <option key={s.id} value={s.id}>{s.company_name}</option>)}
        </select>
        <select value={poProductId} onChange={(e) => setPoProductId(e.target.value)} required>
          <option value="">Select product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input placeholder="Quantity" type="number" value={poQuantity} onChange={(e) => setPoQuantity(e.target.value)} required />
        <input placeholder="Unit Price" type="number" step="0.01" value={poUnitPrice} onChange={(e) => setPoUnitPrice(e.target.value)} required />
        <button type="submit">Create Purchase Order</button>
      </form>
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th><th>Supplier</th><th>Product</th><th>Qty</th><th>Unit Price</th>
            <th>Total</th><th>Status</th><th>Created</th><th>Received</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {purchaseOrders.map((po) => (
            <tr key={po.id}>
              <td>{po.id}</td><td>{po.supplier_name}</td><td>{po.product_name}</td>
              <td>{po.quantity}</td><td>{po.unit_price}</td><td>{po.total_amount.toFixed(2)}</td>
              <td>{po.status}</td><td>{po.created_at}</td><td>{po.received_at ?? "-"}</td>
              <td>
                {po.status === "PENDING" && (
                  <button onClick={() => handleReceivePurchaseOrder(po.id)}>Mark as Received</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}