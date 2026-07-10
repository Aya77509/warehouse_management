import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Category, NewCategory } from "../types";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryName, setCategoryName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function loadCategories() {
    try {
      setCategories(await invoke<Category[]>("get_categories"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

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

  return (
    <div>
      <h1>Categories</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleAddCategory} style={{ marginBottom: "1rem" }}>
        <input
          placeholder="Category name"
          value={categoryName}
          onChange={(e) => setCategoryName(e.target.value)}
          required
        />
        <button type="submit">Add Category</button>
      </form>
      <table border={1} cellPadding={8}>
        <thead>
          <tr><th>ID</th><th>Name</th></tr>
        </thead>
        <tbody>
          {categories.map((c) => (
            <tr key={c.id}><td>{c.id}</td><td>{c.name}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}