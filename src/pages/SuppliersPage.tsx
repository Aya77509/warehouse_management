import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Supplier, NewSupplier } from "../types";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function loadSuppliers() {
    try {
      setSuppliers(await invoke<Supplier[]>("get_suppliers"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, []);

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
      setCompanyName(""); setContactPerson(""); setPhone(""); setEmail("");
      await loadSuppliers();
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div>
      <h1>Suppliers</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleAddSupplier} style={{ marginBottom: "1rem" }}>
        <input placeholder="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
        <input placeholder="Contact Person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} />
        <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit">Add Supplier</button>
      </form>
      <table border={1} cellPadding={8}>
        <thead>
          <tr><th>ID</th><th>Company</th><th>Contact</th><th>Phone</th><th>Email</th></tr>
        </thead>
        <tbody>
          {suppliers.map((s) => (
            <tr key={s.id}>
              <td>{s.id}</td><td>{s.company_name}</td><td>{s.contact_person ?? "-"}</td>
              <td>{s.phone ?? "-"}</td><td>{s.email ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}