import { useState, useRef, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { TopBar } from "@/components/warehouse/TopBar";
import { Panel } from "@/components/warehouse/Panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Send, TrendingUp, PackageSearch, AlertTriangle } from "lucide-react";

interface ChatMessage {
  sender: "user" | "assistant";
  text: string;
}

const suggestions = [
  { icon: TrendingUp, label: "What are my top selling products this week?" },
  { icon: PackageSearch, label: "Which SKUs are below reorder point?" },
  { icon: AlertTriangle, label: "Summarize pending purchase orders" },
];

export default function AssistantPage() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "assistant",
      text: "Good morning, Alex. Your local llama3.1 assistant is online. Ask me anything about inventory levels, orders, or stock adjustments.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleAsk(textToSend: string) {
    if (!textToSend.trim()) return;
    setError(null);
    setLoading(true);

    const userMsg: ChatMessage = { sender: "user", text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");

    try {
      const result = await invoke<string>("ask_assistant", { question: textToSend });
      const assistantMsg: ChatMessage = { sender: "assistant", text: result };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(String(err));
      const errorMsg: ChatMessage = {
        sender: "assistant",
        text: `Sorry, I encountered an error: ${err}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TopBar title="AI Assistant" subtitle="Local · llama3.1 via Ollama" />
      <main className="flex-1 px-6 py-5 overflow-y-auto">
        <div className="max-w-3xl mx-auto space-y-5 flex flex-col h-[calc(100vh-10rem)]">
          {error && (
            <div className="p-3 bg-destructive-soft text-destructive text-[13px] rounded-md font-medium shrink-0">
              Error: {error}
            </div>
          )}

          <Panel
            title="Conversation"
            subtitle="Ask about inventory, orders, or trends"
            className="flex-1 overflow-hidden flex flex-col"
            bodyClassName="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {messages.map((m, idx) => (
              <div key={idx} className="flex gap-3">
                <div
                  className={`h-7 w-7 rounded-md flex items-center justify-center shrink-0 ${
                    m.sender === "assistant"
                      ? "bg-primary/10 text-primary"
                      : "bg-success-soft text-success"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="text-[13px] leading-relaxed text-foreground whitespace-pre-wrap">
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="h-7 w-7 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0 animate-pulse">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <div className="text-[13px] text-muted-foreground italic animate-pulse">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </Panel>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0">
            {suggestions.map((s) => (
              <button
                key={s.label}
                disabled={loading}
                onClick={() => handleAsk(s.label)}
                className="text-left rounded-lg border border-border bg-card px-3 py-2.5 hover:border-primary/40 hover:bg-primary-soft/40 transition-colors disabled:opacity-50"
              >
                <s.icon className="h-4 w-4 text-primary mb-1.5" />
                <div className="text-[12.5px] font-medium text-foreground">{s.label}</div>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(question);
            }}
            className="relative shrink-0"
          >
            <Input
              placeholder="Ask anything about your warehouse…"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={loading}
              className="h-11 pr-24 text-[13.5px] bg-card"
            />
            <Button
              type="submit"
              disabled={loading}
              size="sm"
              className="absolute right-1.5 top-1.5 h-8 gap-1.5 text-[12.5px]"
            >
              Send <Send className="h-3 w-3" />
            </Button>
          </form>
        </div>
      </main>
    </>
  );
}