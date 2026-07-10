import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export default function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAnswer("");
    setLoading(true);
    try {
      const result = await invoke<string>("ask_assistant", { question });
      setAnswer(result);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>AI Assistant</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <form onSubmit={handleAsk} style={{ marginBottom: "1rem" }}>
        <input
          placeholder="e.g. Which products are below minimum stock?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          style={{ width: "400px" }}
          required
        />
        <button type="submit" disabled={loading}>{loading ? "Thinking..." : "Ask"}</button>
      </form>
      {answer && (
        <div style={{ background: "#f0f0f0", padding: "1rem", whiteSpace: "pre-wrap" }}>
          {answer}
        </div>
      )}
    </div>
  );
}