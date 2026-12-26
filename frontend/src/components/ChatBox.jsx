import { useEffect, useRef, useState } from "react";
import { Bot, User, Send, Sparkles, Trash2 } from "lucide-react";
import { askQuestion } from "../api/client";
import { useDataset } from "../context/DatasetContext";
import ChartView from "./ChartView";

const SUGGESTIONS = [
  "What are the data issues?",
  "Summarize this dataset",
  "Which column has the most missing values?",
  "Show a chart of the main numeric column",
];

const Avatar = ({ ai, children }) => (
  <div
    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-white ${
      ai ? "bg-brand-600" : "bg-navy-800"
    }`}
  >
    {children}
  </div>
);

function MiniTable({ table }) {
  return (
    <details className="mt-3 text-xs">
      <summary className="cursor-pointer text-slate-500">View data table</summary>
      <div className="mt-2 overflow-x-auto rounded-lg border border-slate-100">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              {table.columns.map((c) => (
                <th key={c} className="whitespace-nowrap px-3 py-2 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.data.slice(0, 10).map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j} className="whitespace-nowrap px-3 py-2">
                    {v === null ? "-" : String(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function ChatBox({ sessionId, fileName }) {
  const { messages, setMessages } = useDataset();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text) {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setInput("");
    setLoading(true);
    setMessages((m) => [...m, { role: "user", text: q }]);
    try {
      const res = await askQuestion(sessionId, q);
      setMessages((m) => [
        ...m,
        { role: "ai", text: res.answer, chart: res.chart, table: res.table, code: res.code },
      ]);
    } catch (e) {
      setMessages((m) => [...m, { role: "ai", text: e.message, isError: true }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100dvh-8rem)] flex-col overflow-hidden rounded-2xl bg-white shadow-sm md:h-[calc(100dvh-4rem)]">
      <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h1 className="font-semibold">AI Analyst</h1>
          <p className="truncate text-xs text-slate-500">{fileName}</p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"
          >
            <Trash2 size={14} /> Clear
          </button>
        )}
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto bg-lavender-50 px-4 py-5 sm:px-6">
        {messages.length === 0 && (
          <div className="mx-auto max-w-lg pt-6 text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-lavender-100 text-brand-600">
              <Sparkles size={26} />
            </div>
            <h2 className="text-lg font-semibold">Ask anything about your data</h2>
            <p className="mt-1 text-sm text-slate-500">English or Tamil. Try one of these:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-indigo-200 bg-white px-4 py-2 text-sm text-slate-700 transition hover:border-brand-500 hover:text-brand-600"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="flex items-end justify-end gap-2">
              <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand-600 px-4 py-3 text-sm text-white">
                {m.text}
              </div>
              <Avatar>
                <User size={18} />
              </Avatar>
            </div>
          ) : (
            <div key={i} className="flex items-start gap-2">
              <Avatar ai>
                <Bot size={18} />
              </Avatar>
              <div
                className={`min-w-0 flex-1 rounded-2xl rounded-tl-md p-4 text-sm shadow-sm sm:max-w-[90%] sm:flex-none ${
                  m.isError ? "border border-red-200 bg-red-50 text-red-800" : "bg-white"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <ChartView chart={m.chart} />
                {m.table && <MiniTable table={m.table} />}
                {m.code && (
                  <details className="mt-3 text-xs">
                    <summary className="cursor-pointer text-slate-500">Show code</summary>
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-3 text-slate-100">
                      {m.code}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex items-start gap-2">
            <Avatar ai>
              <Bot size={18} />
            </Avatar>
            <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-white px-4 py-4 shadow-sm">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 animate-bounce rounded-full bg-slate-400"
                  style={{ animationDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <footer className="border-t border-slate-100 p-3 sm:p-4">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask a question about your data..."
            disabled={loading}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
          />
          <button
            onClick={() => send()}
            disabled={loading || !input.trim()}
            aria-label="Send"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </div>
      </footer>
    </div>
  );
}