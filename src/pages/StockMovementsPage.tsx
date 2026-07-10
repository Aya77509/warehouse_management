import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { StockMovement } from "../types";

export default function StockMovementsPage() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<StockMovement[]>("get_stock_movements")
      .then(setMovements)
      .catch((err) => setError(String(err)));
  }, []);

  return (
    <div>
      <h1>Stock Movement History</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <table border={1} cellPadding={8}>
        <thead>
          <tr><th>Date</th><th>Product</th><th>Type</th><th>Change</th><th>Reason</th></tr>
        </thead>
        <tbody>
          {movements.map((m) => (
            <tr key={m.id}>
              <td>{m.created_at}</td><td>{m.product_name}</td><td>{m.movement_type}</td>
              <td>{m.change_amount > 0 ? `+${m.change_amount}` : m.change_amount}</td>
              <td>{m.reason ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}