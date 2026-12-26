import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileSpreadsheet } from "lucide-react";
import FileUpload from "../components/FileUpload";
import Notice from "../components/Notice";
import { useDataset } from "../context/DatasetContext";
import { uploadFile, approveCleaning } from "../api/client";
import { formatSize } from "../utils/format";

const ALLOWED = [".csv", ".xlsx", ".xls", ".json"];

export default function UploadPage() {
  const navigate = useNavigate();
  const { dataset, saveDataset, markDecided } = useDataset();
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | uploading | done | error
  const [message, setMessage] = useState("");

  async function handleFile(f) {
    const ext = "." + f.name.split(".").pop().toLowerCase();
    if (!ALLOWED.includes(ext)) {
      setStatus("error");
      setMessage("Unsupported file type. Please upload CSV, XLSX, XLS or JSON.");
      return;
    }
    setFile(f);
    setProgress(0);
    setStatus("uploading");
    setMessage("");
    try {
      const data = await uploadFile(f, setProgress);
      saveDataset({
        sessionId: data.session_id,
        fileName: f.name,
        fileSize: f.size,
        issues: data.issues,
      });
      if (data.issues.length === 0) {
        await approveCleaning(data.session_id, false); // nothing to clean
        markDecided(false);
      }
      setStatus("done");
      setMessage("Upload complete. Opening the data review...");
      setTimeout(() => navigate("/review"), 800);
    } catch (e) {
      setStatus("error");
      setMessage(e.message);
    }
  }

  const label =
    status === "uploading"
      ? progress < 100
        ? `Uploading ${progress}%`
        : "Analyzing..."
      : status === "done"
      ? "Uploaded"
      : status === "error"
      ? "Failed"
      : "";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Upload your data</h1>
        <p className="text-sm text-slate-500">
          We check it for issues before you ask anything.
        </p>
      </div>

      {dataset && !file && (
        <p className="text-sm text-slate-500">
          Current file: <strong>{dataset.fileName}</strong>. Uploading a new file replaces it.
        </p>
      )}
      {status === "error" && (
        <Notice type="error" onClose={() => setStatus("idle")}>
          {message}
        </Notice>
      )}
      {status === "done" && <Notice>{message}</Notice>}

      <FileUpload onFile={handleFile} disabled={status === "uploading"} />

      {file && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-lavender-100 text-brand-600">
              <FileSpreadsheet size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{file.name}</p>
              <p className="text-xs text-slate-500">{formatSize(file.size)}</p>
            </div>
            <span className="text-xs font-medium text-slate-600">{label}</span>
          </div>
          {status === "uploading" && (
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}