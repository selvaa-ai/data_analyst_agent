export default function IssuesPanel({ issues, onDecision, disabled }) {
  return (
    <div>
      <h3>Data issues found</h3>
      <ul>
        {issues.map((issue, i) => (
          <li key={i}>
            {issue.type.replace(/_/g, " ")}
            {issue.column ? ` - ${issue.column}` : ""} ({issue.count})
          </li>
        ))}
      </ul>
      <button disabled={disabled} onClick={() => onDecision(true)}>Clean data</button>
      <button disabled={disabled} onClick={() => onDecision(false)}>Skip</button>
    </div>
  );
}