import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Product } from "../types";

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
    setProducts(await invoke<Product[]>("get_products"));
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
      await invoke("adjust_stock", {
        productId: parseInt(adjustProductId),
        delta: parseInt(adjustAmount),
        movementType: adjustType,
        reason: adjustReason || null,
      });
      setAdjustProductId(""); setAdjustAmount(""); setAdjustReason("");
      await loadInventory();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div>
      <h1>Inventory</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleAdjustStock} style={{ marginBottom: "1rem" }}>
        <select value={adjustProductId} onChange={(e) => setAdjustProductId(e.target.value)} required>
          <option value="">Select product</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input placeholder="Amount (+50 or -5)" type="number" value={adjustAmount} onChange={(e) => setAdjustAmount(e.target.value)} required />
        <select value={adjustType} onChange={(e) => setAdjustType(e.target.value)}>
          <option value="IN">IN</option>
          <option value="OUT">OUT</option>
          <option value="ADJUSTMENT">ADJUSTMENT</option>
        </select>
        <input placeholder="Reason (optional)" value={adjustReason} onChange={(e) => setAdjustReason(e.target.value)} />
        <button type="submit">Adjust Stock</button>
      </form>
      <table border={1} cellPadding={8}>
        <thead>
          <tr><th>Product</th><th>SKU</th><th>Current Qty</th><th>Reserved Qty</th><th>Available Qty</th></tr>
        </thead>
        <tbody>
          {inventory.map((inv) => (
            <tr key={inv.product_id}>
              <td>{inv.product_name}</td><td>{inv.sku}</td><td>{inv.current_quantity}</td>
              <td>{inv.reserved_quantity}</td><td>{inv.available_quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}