import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Rows3, Columns3, CircleSlash, Copy, MessageSquare } from "lucide-react";
import { useDataset } from "../context/DatasetContext";
import { approveCleaning, getReview } from "../api/client";
import { formatSize } from "../utils/format";
import SummaryCard from "../components/SummaryCard";
import IssuesPanel from "../components/IssuesPanel";
import InsightsList from "../components/InsightsList";
import DataTable from "../components/DataTable";
import Notice from "../components/Notice";
import EmptyState from "../components/EmptyState";
import { BarCard, LineCard, DonutCard } from "../components/ReviewCharts";

export default function ReviewPage() {
  const { dataset, markDecided } = useDataset();
  const sessionId = dataset?.sessionId;
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deciding, setDeciding] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setReview(await getReview(sessionId));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionId) load();
  }, [sessionId, load]);

  async function decide(approved) {
    setDeciding(true);
    setError("");
    try {
      await approveCleaning(sessionId, approved);
      markDecided(approved);
      setNotice(
        approved
          ? "Data cleaned. Metrics and charts are updated."
          : "Cleaning skipped. Your original data is unchanged."
      );
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setDeciding(false);
    }
  }

  if (!dataset) {
    return (
      <EmptyState
        title="No dataset yet"
        text="Upload a CSV, Excel or JSON file to see its review."
        to="/upload"
        action="Upload a file"
      />
    );
  }

  const chatButton = "inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">Data review</h1>
          <p className="truncate text-sm text-slate-500">
            {dataset.fileName} - {formatSize(dataset.fileSize)}
          </p>
        </div>
        {dataset.decided ? (
          <Link to="/chat" className={`${chatButton} bg-brand-600 text-white hover:bg-indigo-700`}>
            <MessageSquare size={16} /> Ask the agent
          </Link>
        ) : (
          <span className={`${chatButton} cursor-not-allowed bg-slate-200 text-slate-500`}>
            <MessageSquare size={16} /> Decide on cleaning first
          </span>
        )}
      </div>

      {error && (
        <Notice type="error" onClose={() => setError("")}>
          {error}
        </Notice>
      )}
      {notice && <Notice onClose={() => setNotice("")}>{notice}</Notice>}

      {!dataset.decided && dataset.issues.length > 0 && (
        <IssuesPanel issues={dataset.issues} onDecision={decide} disabled={deciding} />
      )}

      {loading && !review && <p className="text-slate-500">Analyzing your data...</p>}

      {review && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard label="Total rows" value={review.rows.toLocaleString()} icon={Rows3} tone="indigo" />
            <SummaryCard label="Columns" value={review.columns} icon={Columns3} tone="purple" />
            <SummaryCard label="Missing values" value={review.missing.toLocaleString()} icon={CircleSlash} tone="amber" />
            <SummaryCard label="Duplicates" value={review.duplicates.toLocaleString()} icon={Copy} tone="rose" />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <BarCard chart={review.charts.bar} />
            <LineCard chart={review.charts.line} />
            <DonutCard chart={review.charts.donut} />
          </div>

          <InsightsList insights={review.insights} />
          <DataTable
            columns={review.preview.columns}
            rows={review.preview.data}
            truncated={review.preview_truncated}
          />
        </>
      )}
    </div>
  );
}