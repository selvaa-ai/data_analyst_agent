const LABELS = {
  missing_values: "Missing values",
  duplicate_rows: "Duplicate rows",
  date_as_text: "Date stored as text",
};
const FIXES = {
  missing_values: "Fill with median (numbers) or most common value (text)",
  duplicate_rows: "Remove duplicate rows",
  date_as_text: "Convert to a real date type",
};

export default function IssuesPanel({ issues, onDecision, disabled }) {
  return (
    <div className="card">
      <h2>We found {issues.length} data issue{issues.length > 1 ? "s" : ""}</h2>
      <p className="muted">Nothing is changed until you approve.</p>
      <ul className="issue-list">
        {issues.map((issue, i) => (
          <li key={i} className="issue">
            <div>
              <strong>{LABELS[issue.type] || issue.type}</strong>
              {issue.column && <span className="badge">{issue.column}</span>}
              <div className="muted small">Fix: {FIXES[issue.type]}</div>
            </div>
            <span className="count">{issue.count}</span>
          </li>
        ))}
      </ul>
      <div className="actions">
        <button className="btn" disabled={disabled} onClick={() => onDecision(true)}>Clean data</button>
        <button className="btn secondary" disabled={disabled} onClick={() => onDecision(false)}>Skip cleaning</button>
      </div>
    </div>
  );
}