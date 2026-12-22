import { useState } from "react";
import { uploadFile, approveCleaning } from "./api/client";
import FileUpload from "./components/FileUpload";
import IssuesPanel from "./components/IssuesPanel";
import ChatBox from "./components/ChatBox";

const STEPS = [
  { id: "upload", label: "1. Upload" },
  { id: "review", label: "2. Review" },
  { id: "chat", label: "3. Ask" },
];

export default function App() {
  const [sessionId, setSessionId] = useState(null);
  const [issues, setIssues] = useState([]);
  const [fileName, setFileName] = useState("");
  const [stage, setStage] = useState("upload"); // upload | review | chat
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const currentIndex = STEPS.findIndex((s) => s.id === stage);

  function reset() {
    setSessionId(null);
    setIssues([]);
    setFileName("");
    setStage("upload");
    setError("");
  }

  async function handleUpload(file) {
    setLoading(true);
    setError("");
    try {
      const data = await uploadFile(file);
      setSessionId(data.session_id);
      setIssues(data.issues);
      setFileName(file.name);
      if (data.issues.length === 0) {
        await approveCleaning(data.session_id, false); // nothing to clean
        setStage("chat");
      } else {
        setStage("review");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDecision(approved) {
    setLoading(true);
    setError("");
    try {
      await approveCleaning(sessionId, approved);
      setStage("chat");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="logo">📊</div>
          Data Analyst Agent
        </div>
        <div className="steps">
          {STEPS.map((s, i) => (
            <span
              key={s.id}
              className={`step ${i === currentIndex ? "active" : i < currentIndex ? "done" : ""}`}
            >
              {s.label}
            </span>
          ))}
        </div>
      </header>

      {fileName && (
        <p className="muted">
          File: <strong>{fileName}</strong>{" "}
          <button className="btn secondary" onClick={reset} disabled={loading}>New file</button>
        </p>
      )}
      {error && <div className="error">{error}</div>}
      {loading && stage !== "chat" && <p className="loading">Working...</p>}

      {stage === "upload" && <FileUpload onUpload={handleUpload} loading={loading} />}
      {stage === "review" && (
        <IssuesPanel issues={issues} onDecision={handleDecision} disabled={loading} />
      )}
      {stage === "chat" && <ChatBox key={sessionId} sessionId={sessionId} />}
    </div>
  );
}