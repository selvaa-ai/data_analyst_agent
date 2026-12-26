import { useMemo, useState } from "react";
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Download } from "lucide-react";

const PAGE_SIZE = 10;
const BTN =
  "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40";

function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const csvCell = (v) => {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export default function DataTable({ columns, rows, truncated }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ col: null, dir: "asc" });
  const [page, setPage] = useState(0);

  const processed = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = q
      ? rows.filter((r) => r.some((c) => String(c ?? "").toLowerCase().includes(q)))
      : rows;
    if (sort.col !== null) {
      out = [...out].sort((a, b) => {
        const x = a[sort.col];
        const y = b[sort.col];
        if (x === null || x === undefined) return 1; // empty values last
        if (y === null || y === undefined) return -1;
        const cmp =
          typeof x === "number" && typeof y === "number"
            ? x - y
            : String(x).localeCompare(String(y));
        return sort.dir === "asc" ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, query, sort]);

  const pages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = processed.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  function toggleSort(i) {
    setSort((s) =>
      s.col !== i
        ? { col: i, dir: "asc" }
        : s.dir === "asc"
        ? { col: i, dir: "desc" }
        : { col: null, dir: "asc" }
    );
  }

  const exportCsv = () =>
    download(
      "dataset.csv",
      [columns.map(csvCell).join(","), ...processed.map((r) => r.map(csvCell).join(","))].join("\n"),
      "text/csv"
    );
  const exportJson = () =>
    download(
      "dataset.json",
      JSON.stringify(
        processed.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i]]))),
        null,
        2
      ),
      "application/json"
    );

  const from = processed.length ? current * PAGE_SIZE + 1 : 0;
  const to = Math.min((current + 1) * PAGE_SIZE, processed.length);

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-semibold">Dataset preview</h3>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search rows..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-indigo-100 sm:w-56"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={exportCsv} className={BTN}>
              <Download size={14} /> CSV
            </button>
            <button onClick={exportJson} className={BTN}>
              <Download size={14} /> JSON
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((c, i) => (
                <th key={c} className="whitespace-nowrap px-4 py-3">
                  <button onClick={() => toggleSort(i)} className="flex items-center gap-1 font-semibold uppercase">
                    {c}
                    {sort.col === i &&
                      (sort.dir === "asc" ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-400">
                  No matching rows
                </td>
              </tr>
            ) : (
              visible.map((r, ri) => (
                <tr key={ri} className="hover:bg-lavender-50">
                  {r.map((v, ci) => (
                    <td key={ci} className="max-w-[220px] truncate whitespace-nowrap px-4 py-3">
                      {v === null || v === undefined ? (
                        <span className="text-slate-300">-</span>
                      ) : (
                        String(v)
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm text-slate-500 sm:flex-row">
        <span>
          {from}-{to} of {processed.length.toLocaleString()} rows
          {truncated ? " (first 500 rows only)" : ""}
        </span>
        <div className="flex items-center gap-2">
          <button className={BTN} disabled={current === 0} onClick={() => setPage(current - 1)}>
            <ChevronLeft size={16} />
          </button>
          <span>
            Page {current + 1} / {pages}
          </span>
          <button className={BTN} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}