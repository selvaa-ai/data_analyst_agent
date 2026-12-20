import { useState } from "react";
import { uploadFile, approveCleaning } from "./api/client";
import FileUpload from "./components/FileUpload";
import IssuesPanel from "./components/IssuesPanel";
import ChatBox from "./components/ChatBox";

export default function App() {
  const [sessionId, setSessionId] = useState(null);
  const [issues, setIssues] = useState([]);
  const [stage, setStage] = useState("upload"); // upload | review | chat
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleUpload(file) {
    setLoading(true);
    setError("");
    try {
      const data = await uploadFile(file);
      setSessionId(data.session_id);
      setIssues(data.issues);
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
    <div style={{ maxWidth: 800, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Data Analyst Agent</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {loading && <p>Working...</p>}

      {stage === "upload" && <FileUpload onUpload={handleUpload} loading={loading} />}
      {stage === "review" && (
        <IssuesPanel issues={issues} onDecision={handleDecision} disabled={loading} />
      )}
            {stage === "chat" && <ChatBox sessionId={sessionId} />}
    </div>
  );
}