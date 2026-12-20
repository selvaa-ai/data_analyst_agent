import { useState } from "react";
import { askQuestion } from "../api/client";
import ChartView from "./ChartView";

export default function ChatBox({ sessionId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send() {
    const question = input.trim();
    if (!question || loading) return;
    setInput("");
    setLoading(true);
    setMessages((m) => [...m, { role: "user", text: question }]);
    try {
      const res = await askQuestion(sessionId, question);
      setMessages((m) => [
        ...m,
        { role: "assistant", text: res.answer, chart: res.chart, code: res.code },
      ]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", text: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {messages.map((m, i) => (
        <div key={i} style={{ margin: "1rem 0" }}>
          <strong>{m.role === "user" ? "You" : "Agent"}</strong>
          <p style={{ whiteSpace: "pre-wrap" }}>{m.text}</p>
          <ChartView chart={m.chart} />
          {m.code && (
            <details>
              <summary>Show code</summary>
              <pre>{m.code}</pre>
            </details>
          )}
        </div>
      ))}
      {loading && <p>Thinking...</p>}
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && send()}
        placeholder="Ask a question about your data"
        style={{ width: "75%" }}
        disabled={loading}
      />
      <button onClick={send} disabled={loading}>Send</button>
    </div>
  );
}