import { AlertTriangle } from "lucide-react";

const LABELS = {
  missing_values: "Missing values",
  duplicate_rows: "Duplicate rows",
  date_as_text: "Date stored as text",
};
const FIXES = {
  missing_values: "Fill with the median (numbers) or the most common value (text)",
  duplicate_rows: "Remove duplicate rows",
  date_as_text: "Convert to a real date type",
};

export default function IssuesPanel({ issues, onDecision, disabled }) {
  return (
    <section className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600">
          <AlertTriangle size={20} />
        </div>
        <div>
          <h2 className="text-lg font-semibold">
            {issues.length} data issue{issues.length > 1 ? "s" : ""} found
          </h2>
          <p className="text-sm text-slate-500">Nothing is changed until you approve.</p>
        </div>
      </div>

      <ul className="mt-4 grid gap-3">
        {issues.map((issue, i) => (
          <li
            key={i}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="font-medium">
                {LABELS[issue.type] || issue.type}
                {issue.column && (
                  <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">
                    {issue.column}
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500">Fix: {FIXES[issue.type]}</p>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
              {issue.count}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          disabled={disabled}
          onClick={() => onDecision(true)}
          className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          Clean data
        </button>
        <button
          disabled={disabled}
          onClick={() => onDecision(false)}
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Skip cleaning
        </button>
      </div>
    </section>
  );
}
