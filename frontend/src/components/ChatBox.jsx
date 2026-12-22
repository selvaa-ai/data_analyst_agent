import { useEffect, useRef, useState } from "react";
import { askQuestion } from "../api/client";
import ChartView from "./ChartView";

const SUGGESTIONS = [
  "What are the data issues?",
  "Give a quick summary of this data",
  "Which column has the most missing values?",
];

export default function ChatBox({ sessionId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text) {
    const question = (text ?? input).trim();
    if (!question || loading) return;
    setInput("");
    setLoading(true);
    setMessages((m) => [...m, { role: "user", text: question }]);
    try {
      const res = await askQuestion(sessionId, question);
      setMessages((m) => [...m, { role: "agent", text: res.answer, chart: res.chart, code: res.code }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "agent", text: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card chat">
      {messages.length === 0 && (
        <div>
          <h2>Ask anything about your data</h2>
          <p className="muted">English or Tamil. Try one of these:</p>
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} className="chip" onClick={() => send(s)}>{s}</button>
            ))}
          </div>
        </div>
      )}

      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="bubble">{m.text}</div>
            <ChartView chart={m.chart} />
            {m.code && (
              <details>
                <summary>Show code</summary>
                <pre>{m.code}</pre>
              </details>
            )}
          </div>
        ))}
        {loading && (
          <div className="msg agent">
            <div className="bubble typing"><span /><span /><span /></div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="composer">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a question about your data..."
          disabled={loading}
        />
        <button className="btn" onClick={() => send()} disabled={loading}>Send</button>
      </div>
    </div>
  );
}