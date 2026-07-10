import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Customer, NewCustomer } from "../types";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function loadCustomers() {
    try {
      setCustomers(await invoke<Customer[]>("get_customers"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  async function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const newCustomer: NewCustomer = {
      name: customerName,
      email: customerEmail || null,
      phone: customerPhone || null,
      address: customerAddress || null,
    };
    try {
      await invoke("add_customer", { customer: newCustomer });
      setCustomerName(""); setCustomerEmail(""); setCustomerPhone(""); setCustomerAddress("");
      await loadCustomers();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div>
      <h1>Customers</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleAddCustomer} style={{ marginBottom: "1rem" }}>
        <input placeholder="Customer Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
        <input placeholder="Email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
        <input placeholder="Phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
        <input placeholder="Address" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} />
        <button type="submit">Add Customer</button>
      </form>
      <table border={1} cellPadding={8}>
        <thead>
          <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th></tr>
        </thead>
        <tbody>
          {customers.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td><td>{c.name}</td><td>{c.email ?? "-"}</td>
              <td>{c.phone ?? "-"}</td><td>{c.address ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}